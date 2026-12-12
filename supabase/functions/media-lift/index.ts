// Supabase Edge Function „media-lift“ – einmaliger Umzug eingebetteter Bilder in den Bildspeicher „media“.
// Pro Aufruf genau ein Funnel (?id=…), damit nichts ins Zeitlimit läuft. ?dry=1 zählt nur.
// Ablauf je Funnel: kompletten Stand in funnel_backups sichern → jedes Bild hochladen → prüfen, dass es unter
// taptell.de/m/… wirklich ausgeliefert wird → erst dann ersetzen. Gespeichert wird nur, wenn der Funnel
// seit dem Lesen unverändert ist (updated_at gleich), sonst bleibt er wie er ist.
// Dateiname = erste 16 Hex-Zeichen von SHA-1 über die data:-URL (wie api/f.js), animierte WebP mit „-a“.
// Schutz: Header x-lift-key = Secret MEDIA_LIFT_SECRET. Nach dem Umzug wieder löschen.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SECRET = Deno.env.get('MEDIA_LIFT_SECRET') || '';
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {auth: {persistSession: false}});
const PUBLIC = 'https://taptell.de/m/';
const DATA_IMG = /data:image\/(png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+/=]+/g;
const MIN = 4096;

async function hash(s: string) {
  const b = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
}
const isAnimWebp = (d: string) => {
  const m = /^data:image\/webp;base64,([A-Za-z0-9+/]{32})/.exec(d); if (!m) return false;
  const b = atob(m[1]);
  return b.slice(0, 4) === 'RIFF' && b.slice(8, 12) === 'WEBP' && b.slice(12, 16) === 'VP8X' && (b.charCodeAt(20) & 2) === 2;
};
async function nameOf(d: string) {
  const t = /^data:image\/([a-z+]+)/.exec(d)![1].toLowerCase();
  return await hash(d) + (t === 'webp' && isAnimWebp(d) ? '-a' : '') + '.' + (t === 'jpeg' ? 'jpg' : t);
}
function bytes(d: string) {
  const m = /^data:([^;]+);base64,(.*)$/.exec(d)!, bin = atob(m[2]), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return {type: m[1], u};
}
/* Hochladen und über die öffentliche Adresse prüfen (gleiche Größe, Bild-Typ) */
async function lift(d: string): Promise<string> {
  const name = await nameOf(d), {type, u} = bytes(d);
  const up = await sb.storage.from('media').upload(name, u, {contentType: type, cacheControl: '31536000', upsert: true});
  if (up.error) throw new Error('Upload ' + name + ': ' + up.error.message);
  const r = await fetch(PUBLIC + name, {headers: {'cache-control': 'no-cache'}});
  const got = r.ok ? new Uint8Array(await r.arrayBuffer()) : null;
  if (!got || got.length !== u.length || !/^image\//.test(r.headers.get('content-type') || '')) throw new Error('Prüfung ' + name + ': ' + r.status + ' ' + (got ? got.length : 0) + '/' + u.length);
  return PUBLIC + name;
}

const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), {status, headers: {'Content-Type': 'application/json'}});

Deno.serve(async req => {
  if (!SECRET || req.headers.get('x-lift-key') !== SECRET) return json({error: 'forbidden'}, 403);
  const url = new URL(req.url), dry = url.searchParams.get('dry') === '1', id = url.searchParams.get('id');

  if (url.searchParams.get('list') === '1') {
    const r = await sb.from('funnels').select('id,name');
    return r.error ? json({error: r.error.message}, 500) : json(r.data);
  }
  if (url.searchParams.get('media') === '1') {
    /* Mediathek: Einträge mit eingebettetem Bild auf die Datei-Adresse umstellen */
    const r = await sb.from('media_images').select('id').like('src', 'data:image/%').limit(+(url.searchParams.get('n') || 5));
    if (r.error) return json({error: r.error.message}, 500);
    let done = 0; const errors: string[] = [];
    for (const one of r.data || []) {
      const g = await sb.from('media_images').select('id,src').eq('id', one.id).single();
      if (g.error) { errors.push(g.error.message); continue; }
      const row = g.data;
      if (!new RegExp('^' + DATA_IMG.source + '$').test(row.src) || row.src.length < MIN) continue;
      if (dry) { done++; continue; }
      try { const u = await lift(row.src); const w = await sb.from('media_images').update({src: u}).eq('id', row.id).like('src', 'data:image/%'); if (w.error) throw w.error; done++; }
      catch (e) { errors.push(String((e as Error).message || e)); }
    }
    return json({media: done, left: (r.data || []).length - done, errors});
  }
  if (!id) return json({error: 'id fehlt'}, 400);

  const r = await sb.from('funnels').select('id,name,theme,settings,pages,published,updated_at').eq('id', id).maybeSingle();
  if (r.error || !r.data) return json({error: r.error?.message || 'nicht gefunden'}, 404);
  const row = r.data as Record<string, unknown>;
  const cols = ['theme', 'settings', 'pages', 'published'];
  const text: Record<string, string> = {}, found = new Set<string>();
  for (const c of cols) { text[c] = JSON.stringify(row[c] ?? null); for (const d of text[c].match(DATA_IMG) || []) if (d.length >= MIN) found.add(d); }
  const before = cols.reduce((n, c) => n + text[c].length, 0);
  if (!found.size) return json({id, name: row.name, images: 0, before});
  if (dry) return json({id, name: row.name, images: found.size, before, imageBytes: [...found].reduce((n, d) => n + d.length, 0)});

  const bk = await sb.from('funnel_backups').insert({funnel_id: id, reason: 'media-lift', data: row});
  if (bk.error) return json({error: 'Sicherung fehlgeschlagen: ' + bk.error.message}, 500);

  const map = new Map<string, string>(), errors: string[] = [];
  for (const d of found) { try { map.set(d, await lift(d)); } catch (e) { errors.push(String((e as Error).message || e)); } }

  const patch: Record<string, unknown> = {};
  for (const c of cols) {
    let t = text[c];
    for (const [d, u] of map) t = t.split(d).join(u);
    if (t !== text[c]) patch[c] = JSON.parse(t);
  }
  if (!Object.keys(patch).length) return json({id, name: row.name, images: found.size, lifted: 0, errors});
  const w = await sb.from('funnels').update(patch).eq('id', id).eq('updated_at', row.updated_at as string).select('id');
  if (w.error) return json({error: w.error.message, errors}, 500);
  if (!w.data?.length) return json({id, name: row.name, skipped: 'inzwischen geändert – unverändert gelassen', errors});
  const after = cols.reduce((n, c) => n + (patch[c] !== undefined ? JSON.stringify(patch[c]).length : text[c].length), 0);
  return json({id, name: row.name, images: found.size, lifted: map.size, before, after, errors});
});
