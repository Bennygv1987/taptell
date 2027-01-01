// Eingänge nach Google Sheets: Google-Konto verbinden, Tabelle anlegen, abgleichen (src/app/53-sheets.js, supabase/google-sheets.sql, Logik in _shared/sheets.mjs).
// Supabase-Secrets: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET (Google Cloud → OAuth-Client „Webanwendung“, Weiterleitung https://taptell.de/app), LEAD_NOTIFY_SECRET.
// Berechtigung nur drive.file: TapTell sieht in Google Drive ausschließlich die Tabellen, die es selbst angelegt hat.
import { createClient } from 'npm:@supabase/supabase-js@2.119.0';
import { createBook, SheetError, sheetPlan, sheetsApi, SHEET_KINDS, syncBook } from '../_shared/sheets.mjs';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const env = (k: string) => (Deno.env.get(k) ?? '').trim();
const BACK = 'https://taptell.de/app', SCOPE = 'https://www.googleapis.com/auth/drive.file';
const ready = () => !!(env('GOOGLE_CLIENT_ID') && env('GOOGLE_CLIENT_SECRET'));
// deno-lint-ignore no-explicit-any
type Any = any;

// ---------- Schlüssel ----------
const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)), un64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function aes() {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('taptell-sheets:' + env('GOOGLE_CLIENT_SECRET')));
  return crypto.subtle.importKey('raw', h, 'AES-GCM', false, ['encrypt', 'decrypt']);
}
async function seal(text: string) { const iv = crypto.getRandomValues(new Uint8Array(12)); return b64(iv) + '.' + b64(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(), new TextEncoder().encode(text)))); }
async function unseal(s: string) { const [iv, d] = s.split('.'); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(iv) }, await aes(), un64(d))); }

async function google(params: Record<string, string>): Promise<Any> {
  let r: Response;
  try { r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', signal: AbortSignal.timeout(20000), body: new URLSearchParams({ client_id: env('GOOGLE_CLIENT_ID'), client_secret: env('GOOGLE_CLIENT_SECRET'), ...params }) }); } catch (_e) { throw new SheetError('spaeter', 'Google antwortet gerade nicht.'); }
  const d = await r.json().catch(() => ({})); if (r.ok) return d;
  if (d.error === 'invalid_grant') throw new SheetError('getrennt', 'Google hat den Zugriff beendet. Bitte neu verbinden.');
  if (r.status >= 500 || r.status === 429) throw new SheetError('spaeter', 'Google ist gerade ausgelastet.');
  throw new SheetError('fehler', d.error === 'invalid_client' ? 'Google kennt die hinterlegte Client-ID oder das Secret nicht.' : d.error === 'redirect_uri_mismatch' ? `Im Google-Projekt fehlt die Weiterleitungs-Adresse ${BACK}.` : 'Google meldet: ' + String(d.error_description || d.error || r.status).slice(0, 200));
}
async function apiFor(acc: Any) {
  let token = ''; try { token = await unseal(acc.token); } catch (_e) { throw new SheetError('getrennt', 'Bitte das Google-Konto neu verbinden.'); }
  return sheetsApi((await google({ grant_type: 'refresh_token', refresh_token: token })).access_token);
}

// ---------- Daten ----------
const must = <T>(r: { data: T; error: Any }) => { if (r.error) throw new Error(r.error.message); return r.data as NonNullable<T>; };
// Immer vollständig oder mit Fehler: eine halbe Liste würde Zeilen aus der Tabelle löschen
async function loadAll(admin: Any) {
  const funnels = must<Any[]>(await admin.from('funnels').select('id,name,client_id,shared,pages,settings,deleted_at'));
  const clients = must<Any[]>(await admin.from('clients').select('id,name,data')), leads: Any[] = [];
  for (let last = ''; ;) {
    const d = must<Any[]>(await admin.from('leads').select('id,nr,funnel_id,funnel_name,name,email,phone,total,status,notes,created_at,stage_at,follow_on,lost_reason,assignee,fields:data->fields,utm:data->utm,src:data->src,userAgent:data->userAgent,test:data->test').gt('id', last).order('id').limit(500));
    for (const { fields, utm, src, userAgent, test, ...l } of d) leads.push({ ...l, data: { fields, utm, src, userAgent, test } });
    if (d.length < 500) break; last = d[d.length - 1].id;
  }
  return { leads, funnels, clients };
}
// Was dieser Login darf: Admin alles, Kunde nur den eigenen Betrieb und nur mit Schalter
async function access(admin: Any, user: string) {
  const me = must<Any[]>(await admin.from('profiles').select('role,client_id').eq('id', user))[0];
  if (me?.role === 'admin') return { admin: true, client: null };
  const c = me?.client_id && must<Any[]>(await admin.from('clients').select('id,data').eq('id', me.client_id))[0];
  return c?.data?.sheets === true ? { admin: false, client: c.id as string } : null;
}

async function syncLink(admin: Any, link: Any, all: Any, fresh = false) {
  const set = (v: Any) => admin.from('sheet_links').update(v).eq('id', link.id);
  try {
    const who = await access(admin, link.user_id);
    if (!who || (!who.admin && link.client_id !== who.client)) throw new SheetError('gesperrt', 'Die Verbindung ist für diesen Zugang nicht freigeschaltet.');
    const acc = must<Any[]>(await admin.from('sheet_accounts').select('*').eq('user_id', link.user_id))[0];
    if (!acc || acc.broken) throw new SheetError('getrennt', 'Bitte das Google-Konto neu verbinden.');
    const plan = sheetPlan({ ...(await all()), kind: link.kind, clientId: link.client_id, perFunnel: link.per_funnel, sharedOnly: !who.admin });
    const r = await syncBook(await apiFor(acc), link.book, plan, link.state ?? {}, fresh || !link.synced_at);
    must(await set({ state: r.state, synced_at: new Date().toISOString(), busy_until: null, code: null, error: null }));
    return { ok: true, rows: plan.tabs[0].rows.length, added: r.added, removed: r.removed };
  } catch (e) {
    const code = e instanceof SheetError ? e.code : 'fehler', text = e instanceof SheetError ? e.message : 'Der Abgleich hat nicht geklappt.';
    if (!(e instanceof SheetError)) console.error('sheets', link.id, String((e as Error)?.message ?? e));
    if (code === 'getrennt') await admin.from('sheet_accounts').update({ broken: true }).eq('user_id', link.user_id);
    await set({ code, error: text.slice(0, 300), dirty: code === 'spaeter', busy_until: code === 'spaeter' ? new Date(Date.now() + 5 * 60000).toISOString() : null });
    return { error: text, code };
  }
}
const once = (admin: Any) => { let p: Promise<Any> | null = null; return () => (p ??= loadAll(admin)); };
const show = (l: Any) => ({ id: l.id, client_id: l.client_id, kind: l.kind, per_funnel: l.per_funnel, title: l.title, url: l.url, synced_at: l.synced_at, code: l.code, error: l.error });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const admin: Any = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false, autoRefreshToken: false } });
    const body = await req.json().catch(() => ({}));

    // a) Datenbank, jede Minute wenn sich etwas geändert hat
    const secret = req.headers.get('x-taptell-secret');
    if (secret) {
      if (!env('LEAD_NOTIFY_SECRET') || secret !== env('LEAD_NOTIFY_SECRET')) return json({ error: 'Ungültig' }, 401);
      if (!ready()) return json({ ok: true, skipped: 'nicht eingerichtet' });
      const links = must<Any[]>(await admin.rpc('sheet_claim')), all = once(admin); let ok = 0;
      for (const l of links) if ((await syncLink(admin, l, all)).ok) ok++;
      return json({ ok: true, links: links.length, synced: ok });
    }

    // b) Dashboard
    const caller = createClient(env('SUPABASE_URL'), env('SUPABASE_ANON_KEY'), { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
    const { data: { user } } = await caller.auth.getUser();
    if (!user) return json({ error: 'Nicht angemeldet' }, 401);
    const who = await access(admin, user.id);
    if (!who) return json({ error: 'Google Sheets ist für deinen Zugang nicht freigeschaltet.' }, 403);
    const account = async () => must<Any[]>(await admin.from('sheet_accounts').select('*').eq('user_id', user.id))[0];
    const mine = async () => must<Any[]>(await admin.from('sheet_links').select('*').eq('user_id', user.id).order('created_at'));
    const status = async () => { const a = await account(); return { ready: ready(), account: a ? { email: a.email, broken: a.broken } : null, links: a ? (await mine()).map(show) : [] }; };

    if (body.action === 'status') return json(await status());
    if (!ready()) return json({ error: 'Google ist noch nicht eingerichtet.' }, 400);
    if (body.action === 'start') {
      if (!/^[a-z0-9]{24,64}$/i.test(String(body.state ?? ''))) return json({ error: 'Ungültig' }, 400);
      return json({ url: 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: env('GOOGLE_CLIENT_ID'), redirect_uri: BACK, response_type: 'code', scope: `openid email ${SCOPE}`, access_type: 'offline', prompt: 'consent select_account', state: body.state }) });
    }
    if (body.action === 'connect') {
      const t = await google({ grant_type: 'authorization_code', code: String(body.code ?? '').slice(0, 2000), redirect_uri: BACK });
      if (!String(t.scope ?? '').split(' ').includes(SCOPE)) return json({ error: 'Bei Google fehlte das Häkchen für Google Drive. Bitte noch einmal verbinden und es setzen.' }, 400);
      if (!t.refresh_token) return json({ error: 'Google hat keinen dauerhaften Zugriff erlaubt. Bitte noch einmal verbinden.' }, 400);
      // Kommt direkt von Google über TLS, nur zur Anzeige
      let email = ''; try { email = JSON.parse(new TextDecoder().decode(un64(String(t.id_token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))).email ?? ''; } catch (_e) { /* ohne Adresse geht es auch */ }
      const was = await account();
      must(await admin.from('sheet_accounts').upsert({ user_id: user.id, email, token: await seal(t.refresh_token), broken: false }));
      // Gleiches Konto: bestehende Tabellen laufen weiter. Anderes Konto: TapTell kommt an die alten Dateien nicht mehr heran.
      if (was && was.email !== email) must(await admin.from('sheet_links').delete().eq('user_id', user.id));
      else if (was) must(await admin.from('sheet_links').update({ code: null, error: null, dirty: true, busy_until: null }).eq('user_id', user.id).in('code', ['getrennt', 'gesperrt']));
      return json(await status());
    }
    const acc = await account();
    if (!acc) return json({ error: 'Bitte zuerst mit Google verbinden.' }, 400);
    if (body.action === 'create') {
      const kind = String(body.kind ?? ''), client = who.admin ? (body.client_id ? String(body.client_id) : null) : who.client;
      if (!Object.hasOwn(SHEET_KINDS, kind)) return json({ error: 'Ungültig' }, 400);
      if ((await mine()).length >= 20) return json({ error: 'Mehr als 20 Tabellen gehen nicht. Trenne zuerst eine alte.' }, 400);
      const c = client ? must<Any[]>(await admin.from('clients').select('id,name').eq('id', client))[0] : null;
      if (client && !c) return json({ error: 'Diesen Kunden gibt es nicht.' }, 400);
      const title = `${(SHEET_KINDS as Any)[kind]} · ${c ? c.name : 'TapTell'}`;
      let book: Any;
      try { book = await createBook(await apiFor(acc), title, (SHEET_KINDS as Any)[kind]); }
      catch (e) { if (e instanceof SheetError) { if (e.code === 'getrennt') await admin.from('sheet_accounts').update({ broken: true }).eq('user_id', user.id); return json({ error: e.message, code: e.code }, 400); } throw e; }
      const link = must<Any[]>(await admin.from('sheet_links').insert({ user_id: user.id, client_id: client, kind, per_funnel: body.per_funnel === true, title, book: book.id, url: book.url, dirty: false, busy_until: new Date(Date.now() + 4 * 60000).toISOString() }).select())[0];
      const r = await syncLink(admin, link, once(admin), true);
      return json({ ...(await status()), id: link.id, result: r });
    }
    if (body.action === 'disconnect') {
      let token = ''; try { token = await unseal(acc.token); } catch (_e) { /* dann gibt es nichts zu widerrufen */ }
      must(await admin.from('sheet_accounts').delete().eq('user_id', user.id)); // Tabellen-Verbindungen gehen mit, die Dateien bleiben in Google Drive
      if (token) await fetch('https://oauth2.googleapis.com/revoke', { method: 'POST', signal: AbortSignal.timeout(10000), body: new URLSearchParams({ token }) }).catch(() => null);
      return json(await status());
    }
    const link = (await mine()).find((l) => l.id === body.id);
    if (!link) return json({ error: 'Diese Tabelle ist nicht mehr verbunden.' }, 404);
    if (body.action === 'remove') { must(await admin.from('sheet_links').delete().eq('id', link.id)); return json(await status()); }
    if (body.action === 'sync') {
      const l = must<Any[]>(await admin.rpc('sheet_claim', { p_link: link.id }))[0];
      const r = l ? await syncLink(admin, l, once(admin)) : { ok: true, busy: true };
      return json({ ...(await status()), id: link.id, result: r });
    }
    return json({ error: 'Unbekannt' }, 400);
  } catch (e) {
    console.error('sheets', String((e as Error)?.message ?? e));
    return e instanceof SheetError ? json({ error: e.message, code: e.code }, 400) : json({ error: 'Das hat nicht geklappt. Bitte gleich noch einmal versuchen.' }, 500);
  }
});
