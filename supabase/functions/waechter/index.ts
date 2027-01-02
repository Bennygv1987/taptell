// Supabase Edge Function „waechter“: tägliches Backup und Störungsmeldungen an den Admin (supabase/sicherheit.sql).
// Bewusst getrennt von lead-notify: Fällt der Versand dort aus, kommt die Meldung trotzdem an.
// Aufruf nur aus der Datenbank mit x-taptell-secret. Nutzt dieselben Secrets wie lead-notify.
//   {action:'alert', id}            Meldung per Push und Mail an alle Admins
//   {action:'backup', run, whole}   alle Tabellen nacheinander sichern, alte Stände und Papierkorb aufräumen
//   {action:'pages'}                Seiten der überwachten Funnels aufrufen (supabase/werbe-waechter.sql)
//   {action:'table', …}             eine große Tabelle (eigener Aufruf, damit sie ihr eigenes Rechenzeit-Budget hat)
// Deploy: supabase functions deploy waechter --no-verify-jwt
import { createClient } from 'npm:@supabase/supabase-js@2.119.0';
import webpush from 'npm:web-push@3.6.7';

const env = (k: string) => Deno.env.get(k) ?? '';
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const KEEP_DAYS = 14, TRASH_DAYS = 30, BUCKET = 'backups';

// ---------- Meldung ----------
async function sendAlert(admin: any, id: number) {
  const { data: a } = await admin.from('admin_alerts').select('*').eq('id', id).maybeSingle();
  if (!a) return { error: 'Meldung nicht gefunden' };
  let { data: profs, error } = await admin.from('profiles').select('id, email, extra_mails').eq('role', 'admin');
  if (error) throw new Error(error.message);
  const base = (env('APP_URL') || 'https://taptell.de/app').replace(/\/app\/?$/, '').replace(/\/$/, ''), ads = /^besuche:(.+)/.exec(String(a.key))?.[1] /* Werbe-Wächter */, link = `/app#${a.lead_id ? 'lead=' + a.lead_id : ads ? 'watch=' + encodeURIComponent(ads) : 'home'}`;
  const sent: any = { push: 0, mail: '' }, told = String(a.key).startsWith('meldung:'); // vom Kunden gemeldet (supabase/meldungen.sql), keine Störung
  // Push zuerst: Er funktioniert auch, wenn gerade der Mailversand das Problem ist
  if (env('VAPID_PUBLIC_KEY') && env('VAPID_PRIVATE_KEY')) {
    webpush.setVapidDetails(env('VAPID_SUBJECT') || 'mailto:anfragen@taptell.de', env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'));
    const { data: subs } = await admin.from('push_subscriptions').select('*').in('user_id', profs!.map((p: any) => p.id)).eq('dash', true);
    await Promise.all((subs ?? []).map(async (s: any) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title: a.title, body: String(a.body).split('\n').slice(0, 3).join(' · '), url: link, watch: ads, tag: 'alert-' + a.id }), { TTL: 86400, urgency: 'high' });
        sent.push++;
      } catch (e) { console.error('Push', (e as any)?.statusCode ?? e); }
    }));
  }
  const to = [...new Set(profs!.flatMap((p: any) => [p.email, ...String(p.extra_mails ?? '').split(/[\s,;]+/)]).map((x: any) => String(x ?? '').trim().toLowerCase()).filter((x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x)))];
  if (!env('RESEND_API_KEY')) sent.mail = 'RESEND_API_KEY fehlt';
  else if (to.length) {
    try {
      const lines = String(a.body).split('\n').map((l) => { const i = l.indexOf(': '); return i > 0 && i < 20 ? `<tr><td style="padding:4px 16px 4px 0;color:#71717a;vertical-align:top">${esc(l.slice(0, i))}</td><td style="padding:4px 0">${esc(l.slice(i + 2))}</td></tr>` : `<tr><td colspan="2" style="padding:4px 0">${esc(l)}</td></tr>`; }).join('');
      const html = `<div style="font:15px/1.5 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#18181b;max-width:560px;margin:0 auto;padding:24px"><h1 style="font-size:20px;margin:0 0 12px">${esc(a.title)}</h1><table style="border-collapse:collapse;font-size:15px">${lines}</table>${a.count > 1 ? `<p style="color:#71717a;margin:12px 0 0">Schon ${a.count}-mal seit ${esc(new Date(a.first_at).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'short', timeStyle: 'short' }))} Uhr.</p>` : ''}<p style="margin:20px 0"><a href="${esc(base + link)}" style="background:#18181b;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;display:inline-block">${a.lead_id ? 'Eingang öffnen' : ads ? 'Ansehen und Grund angeben' : 'Dashboard öffnen'}</a></p><p style="color:#71717a;font-size:13px;margin:0">${told ? (a.reply_to ? 'Antworte einfach auf diese Mail, dann landet deine Antwort direkt beim Kunden.' : 'Gemeldet über den Link ohne Login. Eine Antwort auf diese Mail erreicht den Kunden nicht.') : ads ? 'Kommen wieder Besucher an, verschwindet die Meldung von selbst.' : 'Dieselbe Störung melden wir höchstens alle 6 Stunden.'}</p></div>`;
      const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${env('RESEND_API_KEY')}`, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({ from: env('MAIL_FROM') || 'TapTell <anfragen@taptell.de>', to, subject: (told || ads ? '' : 'Störung: ') + a.title, html, ...(a.reply_to ? { reply_to: a.reply_to } : {}) }) });
      sent.mail = r.ok ? 'ok' : (await r.text()).slice(0, 200);
    } catch (e) { sent.mail = String((e as Error)?.message ?? e).slice(0, 200); }
  }
  await admin.from('admin_alerts').update({ sent }).eq('id', a.id);
  return { ok: true, sent };
}

// ---------- Werbe-Wächter: Laden die Seiten, auf die Anzeigen zeigen? ----------
// Aufruf wie ein Besucher, ohne Skripte: Es entsteht kein Besuch in der Auswertung. Gemeldet wird erst nach zwei Fehlern hintereinander.
async function checkPages(admin: any) {
  const { data: rows, error } = await admin.from('ad_watch').select('funnel_id, slug').eq('active', true).is('paused_at', null);
  if (error) throw new Error(error.message);
  const base = (env('APP_URL') || 'https://taptell.de/app').replace(/\/app\/?$/, '').replace(/\/$/, ''), res: any = {};
  await Promise.all((rows ?? []).map(async (w: any) => {
    let err: string | null = null;
    try {
      const r = await fetch(`${base}/${encodeURIComponent(w.slug)}`, { headers: { 'User-Agent': 'TapTell-Waechter' }, signal: AbortSignal.timeout(15000) }), t = await r.text();
      if (!r.ok) err = `Die Seite antwortet mit Fehler ${r.status}`;
      else if (!t.includes(`"${w.funnel_id}"`)) err = 'Unter dieser Adresse ist der Funnel nicht mehr zu finden (offline oder Adresse geändert)';
    } catch (e) { err = (e as Error)?.name === 'TimeoutError' ? 'Die Seite antwortet nicht innerhalb von 15 Sekunden' : 'Die Seite ist nicht erreichbar'; }
    res[w.slug] = err ?? 'ok';
    const { error: x } = await admin.rpc('watch_page', { p_funnel: w.funnel_id, p_err: err }); if (x) console.error('watch_page', x.message);
  }));
  return { ok: true, res };
}

// ---------- Backup ----------
// Eine Tabelle als gepackte Zeilen {"t":"leads","r":[…]}. Die Antwort der Datenbank wird ungeparst durchgereicht (spart Rechenzeit).
// Mehrere solcher Dateien hintereinander sind wieder eine gültige .gz-Datei, so entsteht der Download im Dashboard.
async function backupTable(admin: any, folder: string, x: { t: string; pk: string[]; n: number; bytes: number }) {
  const url = env('SUPABASE_URL'), key = env('SUPABASE_SERVICE_ROLE_KEY'), enc = new TextEncoder();
  const page = Math.max(1, Math.min(1000, Math.floor(3e6 / Math.max(1, x.bytes / Math.max(1, x.n)))));
  const order = x.pk.length ? '&order=' + x.pk.map(encodeURIComponent).join(',') : '';
  const gz = new CompressionStream('gzip'), w = gz.writable.getWriter(), blob = new Response(gz.readable).blob();
  let got = 0;
  try {
    while (true) {
      const r = await fetch(`${url}/rest/v1/${encodeURIComponent(x.t)}?select=*${order}&limit=${page}&offset=${got}`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(60000) });
      if (!r.ok) throw new Error(`${x.t}: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
      const m = /^(\d+)-(\d+)\//.exec(r.headers.get('content-range') ?? ''), text = await r.text();
      if (!m) break; // keine Zeilen mehr
      await w.write(enc.encode(`{"t":"${x.t}","r":${text}}\n`));
      got += +m[2] - +m[1] + 1;
    }
  } catch (e) { await w.abort(e).catch(() => {}); await blob.catch(() => {}); throw e; }
  await w.close();
  // Während des Laufs darf sich etwas ändern, aber keine Tabelle halb fehlen
  if (got < Math.floor(x.n * 0.95) - 5 || (x.n > 0 && !got)) throw new Error(`${x.t}: nur ${got} von ${x.n} Zeilen gelesen`);
  const b = await blob;
  const { error } = await admin.storage.from(BUCKET).upload(`${folder}/${x.t}.jsonl.gz`, b, { contentType: 'application/gzip', upsert: true });
  if (error) throw new Error(`${x.t}: ${error.message}`);
  return { rows: got, bytes: b.size };
}
async function tableCall(folder: string, x: any, tries = 0): Promise<any> {
  const r = await fetch(`${env('SUPABASE_URL')}/functions/v1/waechter`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-taptell-secret': env('LEAD_NOTIFY_SECRET') }, body: JSON.stringify({ action: 'table', folder, table: x }) }).catch((e) => e as Error);
  const d = r instanceof Response ? await r.json().catch(() => ({})) : { error: r.message };
  if (r instanceof Response && r.ok && !d.error) return d;
  const why = String(d.error || d.message || `HTTP ${(r as Response).status}`), wait = /Retry after (\d+)ms/.exec(why);
  if (tries >= 2) throw new Error(`${x.t}: ${why}`);
  await new Promise((ok) => setTimeout(ok, wait ? Math.min(+wait[1] + 1000, 65000) : 3000));
  return tableCall(folder, x, tries + 1);
}
async function backup(admin: any, run: number, whole: boolean) {
  const folder = new Date().toISOString().slice(0, 19).replace('T', '_').replace(/:/g, '-');
  let rows = 0, bytes = 0, inline = 0;
  try {
    const { data: tables, error } = await admin.rpc('backup_tables', { p_whole: whole });
    if (error) throw new Error(error.message);
    if (!tables?.length) throw new Error('Keine Tabellen gefunden');
    for (const x of tables) {
      // Kleine Tabellen direkt, nur große in einem eigenen Aufruf: Supabase begrenzt, wie oft eine Funktion sich selbst aufruft
      const small = x.bytes < 1.5e6 && (inline += x.bytes) < 8e6, d = small ? await backupTable(admin, folder, x) : await tableCall(folder, x);
      rows += d.rows; bytes += d.bytes;
    }
    await admin.from('backup_runs').update({ ok: true, finished_at: new Date().toISOString(), folder, n_rows: rows, bytes }).eq('id', run);
    await admin.from('admin_alerts').update({ resolved_at: new Date().toISOString() }).eq('key', 'backup').is('resolved_at', null);
  } catch (e) {
    const why = String((e as Error)?.message ?? e).slice(0, 500);
    await admin.from('backup_runs').update({ ok: false, finished_at: new Date().toISOString(), folder, error: why }).eq('id', run);
    await admin.rpc('raise_alert', { p_key: 'backup', p_title: 'Backup fehlgeschlagen', p_body: 'Grund: ' + why });
    return; // nichts aufräumen, solange der neue Stand nicht steht
  }
  try { await tidy(admin); } catch (e) { console.error('Aufräumen', e); }
}
// Alte Stände nach 14 Tagen löschen, die letzten drei erfolgreichen bleiben immer. Papierkorb nach 30 Tagen samt Dateien leeren.
async function tidy(admin: any) {
  const { data: runs } = await admin.from('backup_runs').select('*').order('started_at', { ascending: false });
  const ok = (runs ?? []).filter((r: any) => r.ok), keep = new Set(ok.slice(0, 3).map((r: any) => r.id)); if (ok.find((r: any) => r.whole)) keep.add(ok.find((r: any) => r.whole).id);
  for (const r of runs ?? []) {
    if (keep.has(r.id) || Date.parse(r.started_at) > Date.now() - KEEP_DAYS * 864e5) continue;
    if (r.folder) {
      const { data: files } = await admin.storage.from(BUCKET).list(r.folder, { limit: 1000 });
      if (files?.length) { const { error } = await admin.storage.from(BUCKET).remove(files.map((f: any) => `${r.folder}/${f.name}`)); if (error) continue; }
    }
    await admin.from('backup_runs').delete().eq('id', r.id);
  }
  const { data: old } = await admin.from('lead_trash').select('id, fields:lead->data->fields').lt('deleted_at', new Date(Date.now() - TRASH_DAYS * 864e5).toISOString()).limit(500);
  if (old?.length) {
    const files = old.flatMap((t: any) => (Array.isArray(t.fields) ? t.fields : []).map((f: any) => f?.file).filter(Boolean));
    if (files.length) { const { error } = await admin.storage.from('lead-files').remove(files); if (error) throw new Error(error.message); }
    await admin.from('lead_trash').delete().in('id', old.map((t: any) => t.id));
  }
}

Deno.serve(async (req) => {
  try {
    const secret = req.headers.get('x-taptell-secret');
    if (!env('LEAD_NOTIFY_SECRET') || secret !== env('LEAD_NOTIFY_SECRET')) return json({ error: 'Ungültig' }, 401);
    const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false, autoRefreshToken: false } });
    const body = await req.json().catch(() => ({}));
    if (body.action === 'alert') return json(await sendAlert(admin, +body.id));
    if (body.action === 'pages') return json(await checkPages(admin));
    if (body.action === 'table') return json(await backupTable(admin, String(body.folder), body.table));
    if (body.action === 'backup') {
      // Sofort antworten, der Lauf geht im Hintergrund weiter (die Datenbank wartet nur 5 Sekunden)
      (globalThis as any).EdgeRuntime.waitUntil(backup(admin, +body.run, !!body.whole));
      return json({ ok: true, started: true }, 202);
    }
    return json({ error: 'Unbekannte Aktion' }, 400);
  } catch (e) { return json({ error: String((e as Error)?.message ?? e) }, 500); }
});
