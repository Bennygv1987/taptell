// Supabase Edge Function „lead-notify“
// Wird bei jedem neuen Lead per Datenbank-Trigger aufgerufen (siehe supabase/automation.sql)
// und vom Dashboard für Testversand (nur Admins).
//
// Aufgaben: E-Mail an den Betrieb (inkl. Empfängerlisten & Regeln), Bestätigung an den
// Interessenten, Webhooks mit HMAC-Signatur und Wiederholung, Protokoll in „deliveries“,
// Nachfass-Mails zu offenen Anfragen (supabase/nachfassen.sql).
//
// Secrets (supabase secrets set …):
//   RESEND_API_KEY        – API-Key von resend.com (ohne: E-Mails werden als „skipped“ protokolliert)
//   MAIL_FROM             – z. B. "TapTell <anfragen@taptell.de>"
//   LEAD_NOTIFY_SECRET    – gleicher Wert wie im Vault „lead_notify_secret“
//   APP_URL               – z. B. https://app.taptell.de (für Bilder & Dashboard-Link)
//   VAPID_PUBLIC_KEY      – Push-Mitteilungen (npx web-push generate-vapid-keys), siehe supabase/push.sql
//   VAPID_PRIVATE_KEY     – dazu der private Schlüssel
//   VAPID_SUBJECT         – z. B. mailto:anfragen@taptell.de
// Meta Conversions API braucht keine Secrets hier: Pixel-ID und Zugriffsschlüssel stehen pro Funnel
// in settings.pixel bzw. settings.automation.meta (siehe _shared/meta-capi.mjs).
// Deploy: supabase functions deploy lead-notify --no-verify-jwt
import { automationMessage, leadCardFmt, notifyOpts, briefNamed, briefCard, sampleLead, varsFor, renderText, wantsLeadLink, withLeadLink, kindText, confirmSender, senderError, followMail, followConfig, followSamples } from '../_shared/automation-mail.mjs';
import { funnelKind, monthBefore, monthKey, reportData, reportMail } from '../_shared/report.mjs';
import { buildLeadEvent, capiSkip, sendLeadEvent } from '../_shared/meta-capi.mjs';
import { ticketMail, ticketPush } from '../_shared/ticket-mail.mjs';
import { dealAdminMail, dealBuyerMail, dealMail, dealPush } from '../_shared/deal-mail.mjs';
import { clientMail, msgClean, msgCount, msgError, msgNeedsOpen, msgOpen, msgSalute } from '../_shared/client-mail.mjs';
import { BUNDLE, bundlePush, stageEvent, statusPush } from '../_shared/status-push.mjs';
import { createClient } from 'npm:@supabase/supabase-js@2.119.0';
import webpush from 'npm:web-push@3.6.7';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-taptell-secret',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

type Field = { key: string; label: string; value: string; type?: string; inputType?: string; image?: string };
type Rule = { id?: string; field: string; op: 'lte' | 'gte' | 'eq' | 'contains' | 'any'; value?: string; to?: string; lists?: string[]; label?: string };
type Hook = { id: string; url: string; secret?: string; active?: boolean; events?: string[]; name?: string };
type MailOptions = {
  enabled?: boolean; subject?: string; body?: string; html?: string;
  format?: 'html' | 'plain' | 'card' | 'brief' | 'bild'; plainBody?: string;
  fields?: boolean; total?: boolean; customLayout?: boolean; layoutHtml?: string;
  headingText?: string; footerText?: string; showLogo?: boolean;
};
type Automation = {
  notify?: MailOptions & { to?: string; lists?: string[]; ruleSubject?: boolean; buttonText?: string };
  confirm?: MailOptions & { replyTo?: string; delay?: number | string };
  rules?: Rule[];
  webhooks?: Hook[];
  meta?: { token?: string; testCode?: string };
};

const env = (k: string) => Deno.env.get(k) ?? '';
const splitMails = (s?: string) => String(s ?? '').split(/[\s,;]+/).map((x) => x.trim().toLowerCase()).filter((x) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x));
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------- E-Mail-Versand ----------
async function sendMail(to: string[], subject: string, message: { text: string } | { html: string }, replyTo?: string, from?: string) {
  const key = env('RESEND_API_KEY');
  if (!key) return { status: 'skipped' as const, error: 'RESEND_API_KEY fehlt' };
  // Netzfehler wie eine Absage behandeln: protokollieren (löst die Meldung an den Admin aus) statt den Rest abzubrechen
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: from || env('MAIL_FROM') || 'TapTell <anfragen@taptell.de>', to, subject, ...message, ...(replyTo ? { reply_to: replyTo } : {}) }),
      signal: AbortSignal.timeout(20000),
    });
    return r.ok ? { status: 'ok' as const, http: r.status } : { status: 'failed' as const, http: r.status, error: (await r.text()).slice(0, 500) };
  } catch (e) { return { status: 'failed' as const, error: 'Mailversand nicht erreichbar: ' + String((e as Error)?.message ?? e).slice(0, 200) }; }
}

// ---------- Regeln ----------
function ruleMatches(rule: Rule, vars: Record<string, string>, lead: any): boolean {
  const raw = rule.field === 'total' ? String(lead.total ?? '') : (vars[rule.field] ?? '');
  if (rule.op === 'any') return raw !== '';
  const num = parseFloat(String(raw).replace(/\./g, '').replace(',', '.').match(/-?\d+(\.\d+)?/)?.[0] ?? 'NaN');
  const cmp = parseFloat(String(rule.value ?? '').replace(',', '.'));
  if (rule.op === 'lte') return !isNaN(num) && num <= cmp;
  if (rule.op === 'gte') return !isNaN(num) && num >= cmp;
  if (rule.op === 'eq') return String(raw).trim().toLowerCase() === String(rule.value ?? '').trim().toLowerCase();
  if (rule.op === 'contains') return String(raw).toLowerCase().includes(String(rule.value ?? '').trim().toLowerCase());
  return false;
}

// ---------- Webhooks ----------
async function hmac(secret: string, msg: string) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function sendHook(h: Hook, event: string, payload: unknown) {
  const body = JSON.stringify(payload), ts = Math.floor(Date.now() / 1000).toString();
  const headers: Record<string, string> = { 'Content-Type': 'application/json', 'User-Agent': 'TapTell-Webhooks/1.0', 'X-TapTell-Event': event };
  if (h.secret) headers['X-TapTell-Signature'] = `t=${ts},v1=${await hmac(h.secret, ts + '.' + body)}`;
  let last: { status: 'ok' | 'failed'; http?: number; error?: string; attempts: number } = { status: 'failed', attempts: 0 };
  for (let i = 1; i <= 3; i++) {
    try {
      const r = await fetch(h.url, { method: 'POST', headers, body, signal: AbortSignal.timeout(8000) });
      last = r.ok ? { status: 'ok', http: r.status, attempts: i } : { status: 'failed', http: r.status, error: (await r.text()).slice(0, 300), attempts: i };
      if (r.ok || r.status < 500) break; // 4xx: nicht wiederholen
    } catch (e) { last = { status: 'failed', error: String((e as Error).message ?? e), attempts: i }; }
    await sleep(i === 1 ? 500 : 2000);
  }
  return last;
}


// ---------- Push-Mitteilungen ----------
const KIND_TITLE: Record<string, string> = { anfrage: 'Neue Anfrage', feedback: 'Neues Feedback', bericht: 'Neuer Bericht', bewerbung: 'Neue Bewerbung' };
const money = (n: number) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
function pushPayload(lead: any, funnel: any, clientName: string) {
  const fields: Field[] = lead.data?.fields ?? [];
  const kind = funnelKind(funnel);
  const rf = fields.find((f) => f.type === 'rating');
  const m = rf ? String(rf.value).match(/^\s*(\d+(?:[.,]\d+)?)\s*\/\s*(\d+)/) : null;
  let stars = '';
  if (m) { const v = Math.round(parseFloat(m[1].replace(',', '.'))), max = +m[2]; stars = max <= 7 ? '★'.repeat(v) + '☆'.repeat(Math.max(0, max - v)) : `${m[1]}/${max}`; }
  const note = fields.find((f) => f.inputType === 'textarea' && f.value)?.value ?? '';
  const name = lead.name || lead.email || (kind === 'feedback' ? 'Anonym' : 'Ohne Namen');
  const title = [KIND_TITLE[kind], clientName].filter(Boolean).join(' · ') + (stars ? ' ' + stars : '');
  const body = kind === 'feedback' && note
    ? `„${String(note).slice(0, 90)}${String(note).length > 90 ? '…' : ''}“ – ${name}`
    : [name, funnel.name, +lead.total ? money(+lead.total) : ''].filter(Boolean).join(' · ');
  return { title, body, url: `/app#lead=${lead.id}`, lead: lead.id, tag: `tt-${lead.id}`, ts: Date.parse(lead.created_at) || Date.now() };
}
function pushReady() {
  if (!env('VAPID_PUBLIC_KEY') || !env('VAPID_PRIVATE_KEY')) return false;
  webpush.setVapidDetails(env('VAPID_SUBJECT') || 'mailto:anfragen@taptell.de', env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'));
  return true;
}
// app: Geräte melden sich für Dashboard („dash“) und Marktplatz („markt“) getrennt an
async function pushTo(admin: any, userIds: string[], payload: (uid: string) => unknown, app: 'dash' | 'markt' = 'dash') {
  if (!userIds.length || !pushReady()) return { sent: 0, failed: 0, devices: 0 };
  const { data: subs } = await admin.from('push_subscriptions').select('*').in('user_id', userIds).eq(app, true);
  let sent = 0, failed = 0;
  await Promise.all((subs ?? []).map(async (s: any) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload(s.user_id)), { TTL: 86400, urgency: 'high' });
      sent++; await admin.from('push_subscriptions').update({ last_ok: new Date().toISOString() }).eq('id', s.id);
    } catch (e) {
      const code = (e as any)?.statusCode;
      if (code !== 404 && code !== 410) failed++; // abgemeldete Geräte sind keine Störung
      else await admin.from('push_subscriptions').delete().eq('id', s.id); // Gerät abgemeldet
    }
  }));
  return { sent, failed, devices: (subs ?? []).length };
}
// Wer bekommt eine Mitteilung? Admins (außer der Kunde ist bei ihnen stumm geschaltet) und die Nutzer des Kunden, wenn der Funnel für ihn freigegeben ist.
async function pushLead(admin: any, lead: any, funnel: any) {
  const cid = funnel.client_id || null;
  const { data: profs } = await admin.from('profiles').select('id, role, client_id, push_prefs');
  const admins = (profs ?? []).filter((p: any) => p.role === 'admin' && !p.push_prefs?.mute?.[cid ?? '_none']).map((p: any) => p.id);
  const clients = (profs ?? []).filter((p: any) => p.role !== 'admin' && cid && funnel.shared && p.client_id === cid && !p.push_prefs?.off).map((p: any) => p.id);
  let clientName = '';
  if (cid) { const { data: c } = await admin.from('clients').select('name').eq('id', cid).maybeSingle(); clientName = c?.name ?? ''; }
  const forAdmin = pushPayload(lead, funnel, clientName), forClient = pushPayload(lead, funnel, '');
  return pushTo(admin, [...admins, ...clients], (uid) => (admins.includes(uid) ? forAdmin : forClient));
}

// ---------- Statusänderungen durch Kunden an die Admins (supabase/status-push.sql) ----------
async function sendStage(admin: any) {
  const { data, error } = await admin.rpc('lead_watch_claim');
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as any[]; let sent = 0; if (!rows.length) return { sent };
  const { data: admins, error: e1 } = await admin.from('profiles').select('id, push_prefs').eq('role', 'admin');
  if (e1) throw new Error(e1.message);
  // Geht ein Kunde viele Eingänge am Stück durch (TapTell Swipe), kommt je Admin eine Mitteilung statt vieler
  const groups = new Map<string, any[]>(); for (const x of rows) groups.set(x.client_id ?? '', [...(groups.get(x.client_id ?? '') ?? []), x]);
  const big = new Map<string, { ids: string[]; bad: boolean }>();
  for (const [cid, xs] of groups) {
    const lists = new Map((admins ?? []).map((p: any) => [p.id, xs.map((x) => [x, stageEvent(x, p.push_prefs)]).filter(([, e]) => e)]).filter(([, l]: any) => l.length >= BUNDLE) as [string, any[]][]);
    if (!lists.size) continue;
    const r = await pushTo(admin, [...lists.keys()], (uid) => bundlePush(lists.get(uid)!)); sent += r.sent;
    big.set(cid, { ids: [...lists.keys()], bad: !!r.failed && !r.sent });
  }
  for (const x of rows) {
    const b = big.get(x.client_id ?? ''), ev = new Map((admins ?? []).filter((p: any) => !b?.ids.includes(p.id)).map((p: any) => [p.id, stageEvent(x, p.push_prefs)]).filter(([, e]: any) => e) as [string, string][]);
    const r = await pushTo(admin, [...ev.keys()], (uid) => statusPush(x, ev.get(uid)));
    sent += r.sent;
    if (!r.sent && (b ? b.bad : r.failed)) continue; // nichts angekommen: in 10 Minuten noch einmal
    await admin.rpc('lead_watch_done', { p_lead: x.lead, p_claimed: x.claimed_at });
  }
  return { sent };
}

// ---------- TapTell Leads: neues Angebot an passende Käufer ----------
// Gleiche Liste wie in src/markt/markt.js (ein Test vergleicht beide)
const REGION: Record<string, string> = {'01':'Dresden','02':'Görlitz','03':'Cottbus','04':'Leipzig','06':'Halle','07':'Gera','08':'Zwickau','09':'Chemnitz',10:'Berlin',12:'Berlin',13:'Berlin',14:'Potsdam',15:'Frankfurt (Oder)',16:'Oranienburg',17:'Neubrandenburg',18:'Rostock',19:'Schwerin',20:'Hamburg',21:'Lüneburg',22:'Hamburg',23:'Lübeck',24:'Kiel',25:'Husum',26:'Oldenburg',27:'Bremerhaven',28:'Bremen',29:'Celle',30:'Hannover',31:'Hildesheim',32:'Herford',33:'Bielefeld',34:'Kassel',35:'Gießen',36:'Fulda',37:'Göttingen',38:'Braunschweig',39:'Magdeburg',40:'Düsseldorf',41:'Mönchengladbach',42:'Wuppertal',44:'Dortmund',45:'Essen',46:'Oberhausen',47:'Duisburg',48:'Münster',49:'Osnabrück',50:'Köln',51:'Köln',52:'Aachen',53:'Bonn',54:'Trier',55:'Mainz',56:'Koblenz',57:'Siegen',58:'Hagen',59:'Hamm',60:'Frankfurt',61:'Bad Homburg',63:'Offenbach',64:'Darmstadt',65:'Wiesbaden',66:'Saarbrücken',67:'Ludwigshafen',68:'Mannheim',69:'Heidelberg',70:'Stuttgart',71:'Ludwigsburg',72:'Tübingen',73:'Esslingen',74:'Heilbronn',75:'Pforzheim',76:'Karlsruhe',77:'Offenburg',78:'Villingen-Schwenningen',79:'Freiburg',80:'München',81:'München',82:'Starnberg',83:'Rosenheim',84:'Landshut',85:'Ingolstadt',86:'Augsburg',87:'Kempten',88:'Ravensburg',89:'Ulm',90:'Nürnberg',91:'Erlangen',92:'Amberg',93:'Regensburg',94:'Passau',95:'Bayreuth',96:'Bamberg',97:'Würzburg',98:'Suhl',99:'Erfurt'};
async function pushMarket(admin: any, offerId: string) {
  const { data, error } = await admin.rpc('market_push_targets', { p_offer: offerId });
  if (error) throw new Error(error.message);
  const by = new Map((data ?? []).map((t: any) => [t.user, t]));
  return pushTo(admin, [...by.keys()] as string[], (uid) => {
    const t: any = by.get(uid), place = REGION[t.zip];
    return {
      title: t.branch + (place ? ' · Raum ' + place : ''),
      body: [t.event ? new Date(t.event + 'T12:00:00Z').toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'long' }) : '', `Score ${t.score}`, money(t.price / 100), t.max === 1 ? 'nur für dich' : '', t.callback ? `Rückruf: ${t.callback}` : ''].filter(Boolean).join(' · '),
      url: `/leads#angebot=${offerId}`, offer: offerId, tag: `markt-${offerId}`, ts: Date.now(),
    };
  }, 'markt');
}

// ---------- TapTell Leads: neue Reklamation als Ticket an die Admins ----------
async function sendTicket(admin: any, saleId: string) {
  const { data: t, error } = await admin.rpc('market_ticket_json', { p_sale: saleId });
  if (error) throw new Error(error.message);
  if (!t || t.claim !== 'open') return { skipped: 'Kein offenes Ticket' };
  const { data: profs } = await admin.from('profiles').select('id, email').eq('role', 'admin');
  const ids = (profs ?? []).map((p: any) => p.id), to = splitMails((profs ?? []).map((p: any) => p.email).join(',')), m = ticketMail(t, 'https://taptell.de');
  const mail = to.length ? await sendMail(to, m.subject, { html: m.html }) : { status: 'skipped' };
  let push = await pushTo(admin, ids, () => ticketPush(t));
  if (!push.devices) push = await pushTo(admin, ids, () => ticketPush(t), 'markt'); // nur der Marktplatz ist als App eingerichtet
  return { mail: mail.status, push };
}

// ---------- TapTell Leads: Angebote per Mail zum Direktkauf (supabase/leadmarkt-mail.sql) ----------
// Legt je Empfänger einen eigenen Link an. Antworten landen beim Admin, der das Angebot verschickt.
async function sendDeals(admin: any, caller: any, body: any, replyTo: string) {
  const { data: d, error } = await caller.rpc('deal_prepare', { p_offer: String(body.offer_id || ''), p_contacts: body.contacts ?? [], p_price: body.price, p_tax: body.tax, p_hours: body.hours });
  if (error) return { error: error.message };
  let sent = 0, failed = 0;
  for (const [i, t] of (d.to as any[]).entries()) {
    if (i) await sleep(550); // Resend erlaubt nur wenige Mails pro Sekunde
    const { token, token_hash } = await randomToken();
    const { error: e } = await admin.from('deal_invites').update({ token_hash }).eq('id', t.invite);
    if (e) { failed++; continue; }
    const m = dealMail({ offer: d.offer, to: t, place: REGION[String(d.offer.zip).slice(0, 2)] || '', origin: 'https://taptell.de', token });
    const r: any = await sendMail([t.email], m.subject, { html: m.html }, replyTo);
    await admin.from('deal_invites').update(r.status === 'ok' ? { sent_at: new Date().toISOString(), error: null } : { error: String(r.error || 'Versand fehlgeschlagen').slice(0, 300) }).eq('id', t.invite);
    if (r.status === 'ok') sent++; else failed++;
  }
  return { sent, failed };
}
// Nach dem Kauf: Kontaktdaten an den Käufer, Rechnungsdaten an den Admin
async function sendSold(admin: any, saleId: string) {
  const { data: s, error } = await admin.rpc('deal_sale_json', { p_sale: saleId });
  if (error) throw new Error(error.message);
  if (!s || s.state === 'storniert') return { skipped: 'Kein Kauf' };
  const { data: profs } = await admin.from('profiles').select('id, email').eq('role', 'admin');
  const ids = (profs ?? []).map((p: any) => p.id), to = splitMails((profs ?? []).map((p: any) => p.email).join(',')), place = REGION[String(s.zip).slice(0, 2)] || '';
  const b = dealBuyerMail({ sale: s, place, origin: 'https://taptell.de' }), a = dealAdminMail({ sale: s, place, origin: 'https://taptell.de' });
  const buyer = await sendMail([s.buyer.email], b.subject, { html: b.html }, to[0]);
  const mail = to.length ? await sendMail(to, a.subject, { html: a.html }, s.buyer.email) : { status: 'skipped' };
  if (buyer.status !== 'ok') await admin.rpc('raise_alert', { p_key: 'deal-mail', p_title: 'Mail an einen Lead-Käufer nicht zugestellt', p_body: `${s.buyer.company} hat die Kontaktdaten auf der Seite gesehen, die Mail dazu kam aber nicht raus.` }).then(() => {}, () => {});
  let push = await pushTo(admin, ids, () => dealPush(s));
  if (!push.devices) push = await pushTo(admin, ids, () => dealPush(s), 'markt');
  return { buyer: buyer.status, mail: mail.status, push };
}

// ---------- Nachrichten an Kunden (supabase/nachrichten.sql, Seite „Nachrichten“) ----------
// Offene Anfragen und Bewerbungen eines Kunden, wie er sie im Dashboard sieht (ohne Feedback und Testeingänge)
async function openOf(admin: any, clientId: string) {
  const { data: fs, error } = await admin.from('funnels').select('id, name, settings').eq('client_id', clientId).eq('shared', true).is('deleted_at', null);
  if (error) throw new Error(error.message);
  const n = { a: 0, b: 0 };
  for (const f of (fs ?? []) as any[]) {
    const k = funnelKind(f); if (k === 'feedback') continue;
    const { count, error: e } = await admin.from('leads').select('id', { count: 'exact', head: true }).eq('funnel_id', f.id).eq('status', 'neu').or('data->>test.is.null,data->>test.neq.true');
    if (e) throw new Error(e.message);
    n[k === 'bewerbung' ? 'b' : 'a'] += count ?? 0;
  }
  return n;
}
async function msgVars(admin: any, c: any, content: any) { return { kunde: c.name || '', offen: msgOpen(msgCount(await openOf(admin, c.id), content)) }; }
// Eine Nachricht hat eine feste Kennung aus dem Dashboard: Ein zweiter Klick legt nichts doppelt an, sondern schickt nur, was noch nicht raus ist
async function sendMsg(admin: any, body: any, me: any, userId: string) {
  const id = String(body.id || ''), origin = 'https://taptell.de', { data: old } = await admin.from('client_msgs').select('*').eq('id', id).maybeSingle();
  let m = old;
  if (!m) {
    const content = { ...msgClean(body.content), reply: splitMails(body.reply)[0] || me.email }, popup = !!body.popup, mail = !!body.mail, bad = msgError(body.kind, content, popup, mail);
    if (bad) return { error: bad };
    const ids = [...new Set((body.clients ?? []).map(String))].slice(0, 300), { data: cs, error } = await admin.from('clients').select('id, name, contact, data').in('id', ids);
    if (error) return { error: error.message };
    const { data: ps } = await admin.from('profiles').select('email, client_id').in('client_id', ids).neq('role', 'admin');
    const to: any[] = [], mails: any[] = [], had = new Set<string>();
    for (const c of (cs ?? []) as any[]) {
      if (msgNeedsOpen(body.kind, content) && !(await msgVars(admin, c, content)).offen) continue; // nichts offen: keine Erinnerung
      const logins = (ps ?? []).filter((p: any) => p.client_id === c.id).map((p: any) => p.email), adr = mail ? (splitMails(c.contact).length ? splitMails(c.contact) : splitMails(logins.join(','))).filter((x) => !had.has(x)) : [];
      if (!(popup && logins.length) && !adr.length) continue;
      to.push({ msg_id: id, client_id: c.id }); adr.forEach((email) => { had.add(email); mails.push({ msg_id: id, email, client_id: c.id }); });
    }
    if (!to.length) return { error: 'Diese Nachricht würde niemanden erreichen. Prüfe Logins, E-Mail-Adressen und offene Eingänge.' };
    const days = Math.min(90, Math.max(1, Math.round(Number(body.days) || 14)));
    const ins = await admin.from('client_msgs').insert({ id, kind: body.kind, content, popup: false, mail, until: new Date(Date.now() + days * 864e5).toISOString(), created_by: userId }).select('*').single();
    if (ins.error) return { error: ins.error.message };
    const e1 = (await admin.from('client_msg_to').insert(to)).error, e2 = mails.length ? (await admin.from('client_msg_mail').insert(mails)).error : null;
    if (e1 || e2) { await admin.from('client_msgs').delete().eq('id', id); return { error: (e1 || e2).message }; }
    // Das Popup erst freigeben, wenn alle Empfänger feststehen
    if (popup) await admin.from('client_msgs').update({ popup: true }).eq('id', id);
    m = ins.data;
  }
  // „versucht“ bleibt stehen, wenn der Versand mittendrin abbricht: Ob die Mail ankam, ist dann unklar, sie geht nie von selbst noch einmal raus
  const { data: rows, error: re } = await admin.from('client_msg_mail').select('*, clients(id, name, data)').eq('msg_id', id).in('status', ['offen', 'failed']).limit(120);
  if (re) return { error: re.message };
  const { data: off } = await admin.from('client_msg_off').select('email').in('email', (rows ?? []).map((r: any) => r.email)), stop = new Set((off ?? []).map((x: any) => x.email)), vars: Record<string, any> = {};
  let sent = 0, failed = 0, skipped = 0;
  for (const r of (rows ?? []) as any[]) {
    const set = (v: any) => admin.from('client_msg_mail').update(v).eq('msg_id', id).eq('email', r.email);
    if (m.kind !== 'termin' && stop.has(r.email)) { await set({ status: 'abgemeldet' }); skipped++; continue; }
    const got = await admin.from('client_msg_mail').update({ status: 'versucht', error: null }).eq('msg_id', id).eq('email', r.email).eq('status', r.status).select('email');
    if (!got.data?.length) continue;
    const v = { ...(vars[r.client_id] ??= await msgVars(admin, r.clients, m.content)), anrede: msgSalute(r.clients, { mail: r.email }) };
    // TapTell Swipe: jeder Empfänger bekommt seinen eigenen Schlüssel, in der Datenbank steht nur die Prüfsumme (supabase/swipe.sql)
    if (m.content.go === 'swipe') {
      const k = await admin.rpc('swipe_make', { p_client: r.client_id, p_msg: id, p_bw: !!m.content.bw });
      if (k.error || !k.data) { await set({ status: 'failed', error: 'Link konnte nicht erstellt werden' }); failed++; continue; }
      v.swipe = k.data;
    }
    const x = clientMail({ kind: m.kind, content: m.content, vars: v, origin, unsub: m.kind === 'termin' ? '' : `${origin}/abmelden#${r.token}` });
    if (sent + failed) await sleep(550); // Resend erlaubt nur wenige Mails pro Sekunde
    const a: any = await sendMail([r.email], x.subject, { html: x.html }, m.content.reply);
    await set(a.status === 'ok' ? { status: 'ok', sent_at: new Date().toISOString() } : { status: a.http || a.status === 'skipped' ? 'failed' : 'versucht', error: String(a.error || 'Versand fehlgeschlagen').slice(0, 300) });
    if (a.status === 'ok') sent++; else failed++;
  }
  return { ok: true, sent, failed, skipped };
}
// Dieselbe Mail nur an die eigene Adresse, mit den Angaben des gewählten Kunden. Der Abmelde-Link darin führt ins Leere
async function testMsg(admin: any, body: any, me: any) {
  const content = msgClean(body.content), bad = msgError(body.kind, content, false, true); if (bad) return { error: bad };
  const { data: c } = await admin.from('clients').select('id, name, contact, data').eq('id', String(body.client_id || '')).maybeSingle();
  const { data: p } = c ? await admin.from('profiles').select('email').eq('client_id', c.id).neq('role', 'admin').limit(1).maybeSingle() : { data: null };
  const v: any = c ? { ...await msgVars(admin, c, content), anrede: msgSalute(c, { mail: splitMails(c.contact)[0] || p?.email || '' }) } : { kunde: 'Musterbetrieb', anrede: 'Team Muster', offen: '' }; if (!v.offen) v.offen = msgOpen({ a: 3 });
  const x = clientMail({ kind: body.kind, content, vars: v, origin: 'https://taptell.de', unsub: body.kind === 'termin' ? '' : 'https://taptell.de/abmelden#test' });
  const r: any = await sendMail([me.email], 'Test: ' + x.subject, { html: x.html }, splitMails(body.reply)[0] || me.email);
  return r.status === 'ok' ? { ok: true, to: me.email } : { error: r.error || 'Versand fehlgeschlagen' };
}

// ---------- Ablauf ----------
// Minuten bis zur Bestätigungsmail (0 = sofort, höchstens ein Tag)
const confirmDelay = (a: Automation) => Math.min(1440, Math.max(0, Math.round(Number(a.confirm?.delay) || 0)));

// Bestätigung im Namen des Betriebs: mit bestätigter Domain von seiner eigenen Adresse, sonst mit seinem Namen über die TapTell-Adresse.
// Sagt Resend die eigene Domain ab (Einträge entfernt), geht die Mail trotzdem raus, dann über TapTell.
async function sendConfirm(admin: any, a: Automation, vars: any, fields: Field[], funnel: any, target: string, log: (k: 'email', t: string, r: any) => Promise<void>) {
  const art = funnelKind(funnel), subject = renderText(kindText(a.confirm?.subject, 'confirmSubject', art), vars);
  const { data: c } = funnel.client_id ? await admin.from('clients').select('id, name, contact, data').eq('id', funnel.client_id).maybeSingle() : { data: null };
  const { data: p } = c ? await admin.from('profiles').select('email').eq('client_id', c.id).neq('role', 'admin').limit(1).maybeSingle() : { data: null };
  const s = confirmSender(c, a.confirm, p?.email), base = (env('MAIL_FROM') || 'TapTell <anfragen@taptell.de>').match(/<([^>]+)>/)?.[1] || 'anfragen@taptell.de';
  const go = (own: boolean) => sendMail([target], subject, automationMessage({ config:a.confirm, vars, kind:'confirm', fields, funnel, origin:env('APP_URL'), subject, art, sender:{ ...s, own } }) as any, s.reply || undefined, s.name ? `"${s.name}" <${own ? s.from : base}>` : undefined);
  let r: any = await go(s.own);
  if (s.own && r.status === 'failed' && r.http === 403) { r = await go(false); if (r.status === 'ok') r.error = `${s.from} ist nicht mehr bestätigt, über TapTell verschickt`; }
  await log('email', target, r);
}

// Eigene Absender-Domain eines Kunden bei Resend anlegen, prüfen, entfernen (nur Admins). Braucht einen Schlüssel mit Vollzugriff.
async function resend(path: string, method = 'GET', body?: unknown) {
  const r = await fetch('https://api.resend.com' + path, { method, headers: { Authorization: `Bearer ${env('RESEND_API_KEY')}`, 'Content-Type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(20000) });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.name === 'restricted_api_key' || r.status === 401 ? 'Der Resend-Schlüssel darf nur Mails senden. Für eigene Adressen braucht TapTell einen Schlüssel mit „Full access“.' : 'Resend: ' + (j.message || r.status));
  return j;
}
const domainOf = (d: any) => ({ id: d.id, domain: d.name, status: d.status, records: (d.records ?? []).filter((x: any) => x.record !== 'Tracking').map((x: any) => ({ type: x.type, name: x.name, value: x.value, status: x.status, ...(x.priority != null ? { priority: x.priority } : {}) })) });
async function senderDomain(admin: any, body: any) {
  try {
    if (body.action === 'sender-add') {
      const from = String(body.from ?? '').trim().toLowerCase(), bad = senderError(from), name = from.split('@')[1];
      if (bad) return { error: bad };
      const have = ((await resend('/domains?limit=100')).data ?? []).find((d: any) => d.name === name);
      const id = have?.id ?? (await resend('/domains', 'POST', { name, region: 'eu-west-1' })).id;
      return { ok: true, domain: domainOf(await resend('/domains/' + id)) };
    }
    const id = encodeURIComponent(String(body.id ?? '')); if (!id) return { error: 'Keine Domain angegeben' };
    let d = await resend('/domains/' + id);
    if (senderError('info@' + d.name)) return { error: 'Diese Domain gehört TapTell' };
    if (body.action === 'sender-check') {
      if (d.status !== 'verified') { await resend(`/domains/${id}/verify`, 'POST'); await sleep(4000); d = await resend('/domains/' + id); }
      return { ok: true, domain: domainOf(d) };
    }
    // Nutzt ein anderer Kunde dieselbe Domain, bleibt sie bei Resend stehen
    const { data: cs } = await admin.from('clients').select('id, sender:data->sender');
    if (!(cs ?? []).some((c: any) => c.id !== body.client_id && c.sender?.id === d.id)) await resend('/domains/' + id, 'DELETE');
    return { ok: true };
  } catch (e) { return { error: String((e as Error)?.message ?? e) }; }
}

// Fällige verzögerte Bestätigungen senden (Aufruf jede Minute durch pg_cron, nur wenn etwas fällig ist)
async function sendDue(admin: any) {
  const { data: rows, error } = await admin.rpc('claim_due_mails', { p_limit: 50 });
  if (error) throw new Error(error.message);
  const out: any[] = [];
  for (const q of rows ?? []) {
    let err: string | null = null;
    try {
      const { data: lead } = await admin.from('leads').select('*').eq('id', q.lead_id).maybeSingle();
      const { data: funnel } = lead ? await admin.from('funnels').select('*').eq('id', lead.funnel_id).maybeSingle() : { data: null };
      const a: Automation = funnel?.settings?.automation ?? {};
      if (!lead || !funnel) err = 'Kontakt oder Funnel nicht mehr da';
      else if (!a.confirm?.enabled) err = 'Bestätigung inzwischen ausgeschaltet';
      else if (!lead.email) err = 'Keine E-Mail-Adresse';
      else {
        const log = async (kind: 'email', target: string, r: any) => {
          if (r.status !== 'ok') err = r.error || 'Versand fehlgeschlagen';
          await admin.from('deliveries').insert({ lead_id: lead.id, funnel_id: funnel.id, kind, target, status: r.status, http_status: r.http ?? null, error: r.error ?? null, attempts: r.attempts ?? 1 });
        };
        await sendConfirm(admin, a, varsFor(lead, funnel, env('APP_URL')), lead.data?.fields ?? [], funnel, lead.email, log);
      }
    } catch (e) { err = String((e as Error)?.message ?? e); }
    await admin.from('mail_queue').update({ sent_at: new Date().toISOString(), error: err }).eq('id', q.id);
    out.push({ id: q.id, ok: !err, error: err });
  }
  return out;
}

// Monatsbericht: Anfragen und Feedback eines Kunden aus seinen freigegebenen Funnels (supabase/monatsbericht.sql)
async function reportFor(admin: any, client: any, month: string) {
  const { data: funnels, error: e1 } = await admin.from('funnels').select('id, name, settings, pages').eq('client_id', client.id).eq('shared', true);
  if (e1) throw new Error(e1.message);
  const ids = (funnels ?? []).map((f: any) => f.id), from = new Date(Date.parse(monthBefore(month) + '-01T00:00:00Z') - 864e5).toISOString(), leads: any[] = [];
  for (let i = 0; ids.length; i += 1000) {
    const { data, error } = await admin.from('leads').select('id, funnel_id, created_at, data').in('funnel_id', ids).gte('created_at', from).order('created_at').order('id').range(i, i + 999);
    if (error) throw new Error(error.message);
    leads.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  return reportMail({ client: client.name, data: reportData({ funnels: funnels ?? [], leads, month }), url: env('APP_URL') || 'https://taptell.de/app' });
}
async function sendMonthly(admin: any) {
  const month = monthBefore(monthKey(Date.now())), out: any[] = [];
  const { data: clients, error } = await admin.from('clients').select('id, name, contact, data');
  if (error) throw new Error(error.message);
  for (const c of (clients ?? []).filter((x: any) => x.data?.report?.on === true)) {
    const to = splitMails(c.data.report.to || c.contact);
    if (!to.length) { out.push({ client: c.id, status: 'kein Empfänger' }); continue; }
    // Vormerken verhindert doppelte Mails; scheitert der Versand, wird die Vormerkung wieder gelöscht
    const claim = await admin.from('report_log').insert({ client_id: c.id, month, target: to.join(', ') });
    if (claim.error) { out.push({ client: c.id, status: claim.error.code === '23505' ? 'schon gesendet' : claim.error.message }); continue; }
    let status = '';
    try {
      const m = await reportFor(admin, c, month);
      if (m.empty) status = 'empty';
      else { const r: any = await sendMail(to, m.subject, { html: m.html }); if (r.status === 'ok') status = 'ok'; else throw new Error(r.error || 'Versand fehlgeschlagen'); }
    } catch (e) {
      const why = String((e as Error)?.message ?? e); out.push({ client: c.id, status: why });
      await admin.rpc('raise_alert', { p_key: 'bericht:' + c.id, p_title: 'Monatsbericht nicht zugestellt', p_body: `Kunde: ${c.name}\nZiel: ${to.join(', ')}\nGrund: ${why}` });
    }
    if (status) { await admin.from('report_log').update({ status }).eq('client_id', c.id).eq('month', month); out.push({ client: c.id, status }); }
    else await admin.from('report_log').delete().eq('client_id', c.id).eq('month', month);
  }
  return out;
}

// Schlüssel für „Lead öffnen“ / „Als gelesen markieren“ ohne Login: in der Mail im Klartext, in der Datenbank nur die Prüfsumme.
// Klappt das Anlegen nicht (SQL fehlt), geht die Mail ohne diese Buttons raus.
// Avatar-Stil für die Kartenansicht: Stil des Kunden, sonst Standard des Admins (avSvg im Dashboard, api/avatar.js)
async function avatarStyle(admin: any, funnel: any) {
  try {
    if (funnel?.client_id) { const { data: c } = await admin.from('clients').select('data').eq('id', funnel.client_id).maybeSingle(); if (c?.data?.avatar) return c.data.avatar; }
    const { data: s } = await admin.from('app_settings').select('data').eq('id', 1).maybeSingle(); return s?.data?.avatar || '';
  } catch { return ''; }
}
async function leadToken(admin: any, config: any, lead: any, test: boolean) {
  if (!wantsLeadLink(config)) return '';
  if (test) return 'demo';
  return newToken(admin, { lead_id: lead.id });
}
async function randomToken() {
  const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  return { token, token_hash: hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)))) };
}
async function newToken(admin: any, row: Record<string, unknown>) {
  const { token, token_hash } = await randomToken();
  const { error } = await admin.from('lead_links').insert({ token_hash, ...row });
  if (error) { console.error('Lead-Link nicht angelegt:', error.message); return ''; }
  return token;
}

// Admin = Login mit Rolle admin oder eine seiner weiteren Adressen (Meine Daten → profiles.extra_mails)
async function adminMails(admin: any): Promise<Set<string>> {
  let { data: ads, error } = await admin.from('profiles').select('email, extra_mails').eq('role', 'admin');
  if (error) ({ data: ads } = await admin.from('profiles').select('email').eq('role', 'admin'));
  return new Set((ads ?? []).flatMap((p: any) => [p.email, ...splitMails(p.extra_mails)]).map((x: any) => String(x || '').toLowerCase()).filter(Boolean));
}

// Nachfassen: offene Anfragen, deren Stand sich länger nicht geändert hat (supabase/nachfassen.sql).
// Was fällig ist, entscheidet die Datenbank mit dem aktuellen Status. Scheitert der Versand, gibt follow_release die Anfragen wieder frei.
async function sendFollow(admin: any) {
  const { data: groups, error } = await admin.rpc('follow_claim');
  if (error) throw new Error(error.message);
  const out: any[] = [], adm = (groups ?? []).length ? await adminMails(admin) : new Set<string>();
  for (const g of groups ?? []) {
    const c = followConfig(g.cfg), failed: string[] = [];
    let problem = '';
    try {
      const { data: client } = g.client_id ? await admin.from('clients').select('name, contact, stages:data->stages').eq('id', g.client_id).maybeSingle() : { data: null };
      const to = [...new Set(splitMails(c.to || client?.contact))];
      if (!to.length) throw new Error('kein Empfänger');
      const { data: leads, error: e1 } = await admin.from('leads').select('*').in('id', g.leads.map((x: any) => x.id));
      if (e1) throw new Error(e1.message);
      const { data: funnels, error: e2 } = await admin.from('funnels').select('id, name, theme, settings, pages').in('id', [...new Set((leads ?? []).map((l: any) => l.funnel_id))]);
      if (e2) throw new Error(e2.message);
      const items: any[] = [];
      for (const x of g.leads) {
        const lead = (leads ?? []).find((l: any) => l.id === x.id), funnel = lead && (funnels ?? []).find((f: any) => f.id === lead.funnel_id);
        if (!funnel) continue;
        funnel.client_stages = client?.stages;
        const token = await newToken(admin, { lead_id: lead.id, manual: true, expires_at: new Date(Date.now() + 30 * 864e5).toISOString() });
        if (token) items.push({ lead, funnel, art: funnelKind(funnel), days: x.days, last: x.last, token }); else failed.push(lead.id);
      }
      for (const part of c.digest === false ? items.map((x) => [x]) : items.length ? [items] : []) {
        let sent = 0;
        for (const group of [to.filter((x) => !adm.has(x)), to.filter((x) => adm.has(x))]) {
          if (!group.length) continue;
          const m = followMail({ config: c, items: part, client: client?.name ?? '', origin: env('APP_URL'), adminCopy: adm.has(group[0]) });
          const r: any = await sendMail(group, m.subject, { html: m.html });
          if (r.status === 'ok') sent++;
          await admin.from('deliveries').insert({ lead_id: part.length === 1 ? part[0].lead.id : null, funnel_id: part[0].funnel.id, kind: 'email', target: 'Nachfassen: ' + group.join(', '), status: r.status, http_status: r.http ?? null, error: r.error ?? null, attempts: 1 });
        }
        if (!sent) failed.push(...part.map((x: any) => x.lead.id));
      }
    } catch (e) { problem = String((e as Error)?.message ?? e); failed.splice(0, failed.length, ...g.leads.map((x: any) => x.id)); }
    if (failed.length) await admin.rpc('follow_release', { p_key: g.key, p_leads: failed });
    out.push({ key: g.key, leads: g.leads.length, failed: failed.length, ...(problem ? { error: problem } : {}) });
  }
  return out;
}

// Foto eines Mitarbeiters: die Adresse ist die Prüfsumme des Bildes, ausgeliefert von api/team.js (member_pic rechnet gleich)
async function memberPic(pic: string) {
  const sum = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pic)));
  return `${new URL(env('APP_URL')).origin}/mb/${Array.from(sum, (b) => b.toString(16).padStart(2, '0')).join('')}.jpg`;
}

// „Name im Brief zeigen“: nur Inhalt und Schlüssel ablegen, das Bild zeichnet api/brief.js erst beim Abruf. Klappt es nicht, kommt der Brief ohne Namen.
async function briefLink(admin: any, cfg: any, lead: any, funnel: any, art: string, fields: Field[], test: boolean) {
  try {
    const o = notifyOpts(cfg, funnel, art, fields), card = briefNamed(cfg, o.pic) ? briefCard(lead, funnel, art) : null;
    if (!card) return null;
    const { token, token_hash } = await randomToken(), url = `${new URL(env('APP_URL')).origin}/nb/${token}-${o.pic}-${o.tone}`;
    const { error } = await admin.from('brief_cards').insert({ token_hash, lead_id: test ? null : lead.id, card });
    if (error) throw new Error(error.message);
    return { gif: url + '.gif', still: url + '-s.gif' };
  } catch (e) { console.error('Name im Brief:', (e as Error)?.message); return null; }
}

// Mail an den Betrieb: beim Eingang, als Test und beim Nachsenden derselbe Weg
async function sendNotify(admin: any, cfg: any, lead: any, funnel: any, to: string[], log: (k: 'email', t: string, r: any) => Promise<void>, test = false, suffix = '') {
  const vars = varsFor(lead, funnel, env('APP_URL')), fields: Field[] = lead.data?.fields ?? [];
  const art = funnelKind(funnel), subject = renderText(kindText(cfg?.subject, 'subject', art), vars) + suffix;
  if (leadCardFmt(cfg) && funnel.client_id) {
    const { data: c } = await admin.from('clients').select('stages:data->stages, team:data->team, priv:data->bwPrivate').eq('id', funnel.client_id).maybeSingle();
    funnel.client_private = !c || c.priv === true; // im Zweifel ohne Namen
    funnel.client_stages = c?.stages; funnel.client_team = Array.isArray(c?.team) ? c.team.filter((x: any) => !x?.k || x.k === (art === 'bewerbung' ? 'b' : 'a')).map((x: any) => ({ id: x.id, n: x.n, pic: x.pic })) : [];
    for (const x of funnel.client_team) { const p = x.pic; delete x.pic; if (p) x.img = await memberPic(p); } // nie das Bild selbst in die Mail, nur seine Adresse
  }
  if (leadCardFmt(cfg)) funnel.avatar_style = await avatarStyle(admin, funnel);
  const namePic = await briefLink(admin, cfg, lead, funnel, art, fields, test);
  // Admins bekommen eine eigene Mail: Ihr „Lead öffnen“ markiert nicht als gelesen (nur das des Betriebs)
  const token = await leadToken(admin, cfg, lead, test);
  const adm = await adminMails(admin);
  for (const group of [to.filter((x) => !adm.has(x)), to.filter((x) => adm.has(x))]) {
    if (!group.length) continue;
    const message = automationMessage({ config:cfg, vars:withLeadLink(vars, cfg, env('APP_URL'), token, adm.has(group[0])), kind:'notify', fields, funnel, origin:env('APP_URL'), subject, lead, art, namePic });
    await log('email', group.join(', '), await sendMail(group, subject, message, lead.email || undefined));
  }
}

// Nachsenden aus dem Dashboard (Aktion „resend“, nur Admins): genau eine Mail, ohne Push, Webhook, Meta und Regeln.
// Betreff und Text kommen aus der Vorschau, die Bestätigung geht nur an die Adresse aus dem Eingang.
async function resendMail(admin: any, body: any) {
  const kind = body.kind === 'confirm' ? 'confirm' : body.kind === 'notify' ? 'notify' : '';
  if (!kind || !body.config || typeof body.config !== 'object') return { error: 'Unvollständige Angaben' };
  const { data: lead } = await admin.from('leads').select('*').eq('id', String(body.lead_id || '')).maybeSingle();
  if (!lead) return { error: 'Eingang nicht gefunden' };
  if (lead.data?.test) return { error: 'Testeingänge verschicken keine Mails' };
  const { data: funnel } = await admin.from('funnels').select('*').eq('id', lead.funnel_id).maybeSingle();
  if (!funnel) return { error: 'Funnel nicht gefunden' };
  const own = String(lead.email || '').trim().toLowerCase();
  const to = kind === 'confirm' ? splitMails(own).slice(0, 1) : [...new Set(splitMails(body.to))].filter((x) => x !== own).slice(0, 20);
  if (!to.length) return { error: kind === 'confirm' ? 'Im Eingang steht keine gültige E-Mail-Adresse' : 'Bitte mindestens einen Empfänger eintragen' };
  const results: any[] = [];
  const log = async (_k: 'email', target: string, r: any) => {
    results.push(r);
    await admin.from('deliveries').insert({ lead_id: lead.id, funnel_id: funnel.id, kind: 'email', target, status: r.status, http_status: r.http ?? null, error: r.error ?? null, attempts: 1 });
  };
  if (kind === 'confirm') await sendConfirm(admin, { confirm: body.config }, varsFor(lead, funnel, env('APP_URL')), lead.data?.fields ?? [], funnel, to[0], log);
  else await sendNotify(admin, body.config, lead, funnel, to, log);
  const bad = results.find((r) => r.status !== 'ok');
  return bad ? { error: bad.error || 'Versand fehlgeschlagen', partly: results.some((r) => r.status === 'ok') } : { ok: true, to };
}

async function processLead(admin: any, lead: any, funnel: any, only?: { kind: string; hookId?: string; to?: string[] }) {
  const a: Automation = funnel.settings?.automation ?? {};
  const vars = varsFor(lead, funnel, env('APP_URL'));
  const fields: Field[] = lead.data?.fields ?? [];
  const results: any[] = [];
  const log = async (kind: 'email' | 'webhook' | 'push', target: string, r: any) => {
    const status = only ? 'test' : r.status;
    results.push({ kind, target, ...r });
    await admin.from('deliveries').insert({ lead_id: lead.id && !only ? lead.id : null, funnel_id: funnel.id, kind, target: only ? 'Test: ' + target : target, status: r.status === 'ok' ? status : r.status, http_status: r.http ?? null, error: r.error ?? null, attempts: r.attempts ?? 1 });
  };

  // 1) Betrieb benachrichtigen (+ Regeln)
  if (!only || only.kind === 'email') {
    const lists: Record<string, string[]> = {};
    const { data: ls } = await admin.from('recipient_lists').select('id, emails');
    (ls ?? []).forEach((l: any) => { lists[l.id] = l.emails ?? []; });
    const fromLists = (ids?: string[]) => (ids ?? []).flatMap((id) => lists[id] ?? []);
    let to = only?.to?.length ? only.to : (a.notify?.enabled ? [...splitMails(a.notify.to), ...fromLists(a.notify.lists)] : []);
    const ruleHits: string[] = [];
    if (!only) (a.rules ?? []).forEach((r) => { if (ruleMatches(r, vars, lead)) { to = to.concat(splitMails(r.to), fromLists(r.lists)); ruleHits.push(r.label || r.field); } });
    to = [...new Set(to.map((x) => x.toLowerCase()))];
    if (to.length) {
      await sendNotify(admin, a.notify, lead, funnel, to, log, !!only, ruleHits.length && a.notify?.ruleSubject !== false ? ' · ' + ruleHits.join(', ') : '');
    }
  }

  // 2) Bestätigung an den Interessenten (auf Wunsch verzögert über mail_queue, Testmails immer sofort)
  if ((!only && a.confirm?.enabled && lead.email) || only?.kind === 'confirm') {
    const target = only?.to?.[0] || lead.email;
    const delay = only ? 0 : confirmDelay(a);
    let queued = false;
    if (delay > 0) {
      const { error } = await admin.from('mail_queue').insert({ lead_id: lead.id, funnel_id: funnel.id, kind: 'confirm', send_at: new Date(Date.now() + delay * 60000).toISOString() });
      if (!error) { queued = true; results.push({ kind: 'email', target, status: 'scheduled', delay }); }
      // Warteschlange fehlt (SQL noch nicht ausgeführt): lieber sofort senden als gar nicht
    }
    if (!queued) await sendConfirm(admin, a, vars, fields, funnel, target, log);
  }

  // 3) Webhooks
  if (!only || only.kind === 'webhook') {
    // Onepage-kompatibel: die beim Absenden berechnete Onepage-Struktur unverändert senden
    const onepage = funnel.settings?.webhookFormat === 'onepage' && lead.data?.onepage
      ? { ...lead.data.onepage, data: { ...lead.data.onepage.data, id: lead.data.onepage.data?.id || lead.id, source: { ...(lead.data.onepage.data?.source ?? {}), page: { ...(lead.data.onepage.data?.source?.page ?? {}), slug: '/' + (funnel.slug ?? '') } } } }
      : null;
    const payload = onepage ?? { event: 'lead.created', test: !!only, created_at: lead.created_at, funnel: { id: funnel.id, name: funnel.name, slug: funnel.slug },
      lead: { id: lead.id, name: lead.name, email: lead.email, phone: lead.phone, total: +lead.total || 0, status: lead.status, fields, values: lead.data?.values ?? {}, answers: lead.data?.answers ?? {}, items: lead.data?.items ?? [], utm: lead.data?.utm ?? {} } };
    for (const h of (a.webhooks ?? []).filter((h) => h.url && h.active !== false && (!only?.hookId || h.id === only.hookId))) {
      if (h.events && h.events.length && !h.events.includes('lead.created')) continue;
      await log('webhook', h.url, await sendHook(h, 'lead.created', payload));
    }
  }

  // 4) Meta Conversions API: dasselbe „Lead“-Event wie das Pixel, vom Server aus (Event-ID verhindert Doppelzählung).
  //    Ohne Pixel-ID oder Schlüssel still überspringen; ohne Einwilligung protokollieren, aber nichts senden.
  if (!only || only.kind === 'meta') {
    const skip = capiSkip(lead, funnel);
    const target = 'Meta Conversions API';
    if (skip === 'keine Einwilligung in Marketing') await log('webhook', target, { status: 'skipped', error: skip });
    else if (!skip) {
      const event = await buildLeadEvent(lead, funnel, { origin: env('APP_URL') || 'https://taptell.de' });
      await log('webhook', target, await sendLeadEvent(event, funnel, { testCode: only ? a.meta?.testCode : '' }));
    } else if (only) results.push({ kind: 'webhook', target, status: 'skipped', error: skip });
  }

  // 5) Push-Mitteilungen an die Geräte von Admins und Kunde
  if (!only) {
    try {
      const p = await pushLead(admin, lead, funnel);
      if (p.devices) await log('push', `${p.devices} ${p.devices === 1 ? 'Gerät' : 'Geräte'}`, p.failed && !p.sent ? { status: 'failed', error: `${p.failed} nicht erreicht` } : { status: 'ok' });
    } catch (e) { results.push({ kind: 'push', status: 'failed', error: String((e as Error)?.message ?? e) }); }
  }
  return results;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const url = env('SUPABASE_URL'), service = env('SUPABASE_SERVICE_ROLE_KEY'), anon = env('SUPABASE_ANON_KEY');
    const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
    const body = await req.json().catch(() => ({}));

    // a) Aufruf durch den Datenbank-Trigger
    const secret = req.headers.get('x-taptell-secret');
    if (secret) {
      if (!env('LEAD_NOTIFY_SECRET') || secret !== env('LEAD_NOTIFY_SECRET')) return json({ error: 'Ungültig' }, 401);
      if (body.action === 'due') return json({ ok: true, sent: await sendDue(admin) });
      if (body.action === 'monthly') return json({ ok: true, reports: await sendMonthly(admin) });
      if (body.action === 'follow') return json({ ok: true, follow: await sendFollow(admin) });
      // Darf der Resend-Schlüssel Domains verwalten? Liest nur, legt nichts an
      if (body.action === 'sender-ready') { try { return json({ ok: true, domains: ((await resend('/domains?limit=100')).data ?? []).length }); } catch (e) { return json({ error: String((e as Error)?.message ?? e) }); } }
      if (body.action === 'stage') return json({ ok: true, ...(await sendStage(admin)) });
      if (body.action === 'market') return json({ ok: true, ...(await pushMarket(admin, String(body.offer_id || ''))) });
      if (body.action === 'market-ticket') return json({ ok: true, ...(await sendTicket(admin, String(body.sale_id || ''))) });
      if (body.action === 'deal-sold') return json({ ok: true, ...(await sendSold(admin, String(body.sale_id || ''))) });
      const { data: lead } = await admin.from('leads').select('*').eq('id', body.lead_id).single();
      if (!lead) return json({ error: 'Lead nicht gefunden' }, 404);
      // Haken für den Wächter (supabase/sicherheit.sql): fehlt er nach 10 Minuten, bekommt der Admin eine Meldung
      const done = () => admin.from('lead_jobs').update({ done_at: new Date().toISOString() }).eq('lead_id', lead.id);
      // quiet: vom Admin von Hand eingetragen, ausdrücklich ohne Mails und Webhook
      if (lead.data?.test || lead.data?.quiet) { await done(); return json({ ok: true, skipped: lead.data.test ? 'Testlead' : 'ohne Versand eingetragen' }); }
      const { data: funnel } = await admin.from('funnels').select('*').eq('id', lead.funnel_id).single();
      if (!funnel) return json({ error: 'Funnel nicht gefunden' }, 404);
      const results = await processLead(admin, lead, funnel);
      await done();
      return json({ ok: true, results });
    }

    // Öffentlicher Push-Schlüssel für das Dashboard (darf jeder kennen)
    if (body.action === 'push-key') return json({ key: env('VAPID_PUBLIC_KEY') || null });

    // b) Testversand aus dem Dashboard (nur Admins)
    const caller = createClient(url, anon, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
    const { data: { user } } = await caller.auth.getUser();
    if (!user) return json({ error: 'Nicht angemeldet' }, 401);

    // Test-Mitteilung an die eigenen Geräte (jede angemeldete Person)
    if (body.action === 'push-test') {
      if (!pushReady()) return json({ error: 'Push ist noch nicht eingerichtet (VAPID-Schlüssel fehlen).' }, 400);
      const r = body.app === 'markt'
        ? await pushTo(admin, [user.id], () => ({ title: 'TapTell Leads', body: 'So meldet sich ein neuer Lead aus deinem Gebiet.', url: '/leads', tag: 'markt-test' }), 'markt')
        : await pushTo(admin, [user.id], () => ({ title: 'TapTell', body: 'So sieht eine Mitteilung zu einem neuen Eingang aus.', url: '/app#home', tag: 'tt-test' }));
      return json({ ok: true, ...r });
    }
    const { data: me } = await admin.from('profiles').select('role, email').eq('id', user.id).single();
    if (me?.role !== 'admin') return json({ error: 'Keine Berechtigung' }, 403);
    if (body.action === 'resend') return json(await resendMail(admin, body));
    if (['sender-add', 'sender-check', 'sender-del'].includes(body.action)) return json(await senderDomain(admin, body));
    if (body.action === 'deal-send') return json(await sendDeals(admin, caller, body, me.email));
    if (body.action === 'msg-send') return json(await sendMsg(admin, body, me, user.id));
    if (body.action === 'msg-test') return json(await testMsg(admin, body, me));
    // Monatsbericht als Testmail an die eigene Adresse
    if (body.action === 'report-test') {
      const { data: c } = await admin.from('clients').select('id, name').eq('id', body.client_id).maybeSingle();
      if (!c) return json({ error: 'Kunde nicht gefunden' }, 404);
      const m = await reportFor(admin, c, /^\d{4}-(0[1-9]|1[0-2])$/.test(body.month) ? body.month : monthBefore(monthKey(Date.now())));
      const r: any = await sendMail([me.email], 'Test: ' + m.subject, { html: m.html });
      return r.status === 'ok' ? json({ ok: true }) : json({ error: r.error || 'Versand fehlgeschlagen' }, 502);
    }
    // Nachfassen als Testmail an die eigene Adresse, Beispieldaten und Testansicht statt echter Anfragen
    if (body.action === 'follow-test') {
      const { data: c } = body.client_id ? await admin.from('clients').select('id, name, stages:data->stages').eq('id', body.client_id).maybeSingle() : { data: null };
      const q = admin.from('funnels').select('id, name, theme, settings, pages'), { data: fs } = body.funnel_id ? await q.eq('id', body.funnel_id) : await q.eq('client_id', body.client_id).eq('shared', true).is('deleted_at', null);
      const list = (fs ?? []).filter((f: any) => funnelKind(f) !== 'feedback');
      if (c) for (const f of list as any[]) f.client_stages = c.stages;
      if (!list.length) return json({ error: 'Kein passender Funnel gefunden' }, 404);
      const m = followMail({ config: body.config ?? {}, items: followSamples(list, funnelKind, body.config), client: c?.name ?? '', origin: env('APP_URL'), adminCopy: true });
      const r: any = await sendMail([me.email], 'Test: ' + m.subject, { html: m.html });
      return r.status === 'ok' ? json({ ok: true }) : json({ error: r.error || 'Versand fehlgeschlagen' }, 502);
    }
    const { data: funnel } = await admin.from('funnels').select('*').eq('id', body.funnel_id).single();
    if (!funnel) return json({ error: 'Funnel nicht gefunden – erst speichern' }, 404);
    if (body.automation) funnel.settings = { ...(funnel.settings ?? {}), automation: body.automation }; // ungespeicherte Änderungen testen
    if (typeof body.pixel === 'string') funnel.settings = { ...(funnel.settings ?? {}), pixel: body.pixel };
    const to = splitMails(body.to || me.email);
    const sample: any = sampleLead(funnel);
    // Meta-Test: wie eine echte Anfrage mit Einwilligung, Browser-Kennung vom Dashboard
    if (body.test === 'meta') sample.data = { ...sample.data, meta: { eid: 'test-' + crypto.randomUUID(), ua: req.headers.get('user-agent') ?? '' }, consent: { mkt: true } };
    const results = await processLead(admin, sample, funnel, { kind: body.test, hookId: body.webhook_id, to });
    return json({ ok: true, results });
  } catch (e) {
    return json({ error: String((e as Error)?.message ?? e) }, 500);
  }
});
