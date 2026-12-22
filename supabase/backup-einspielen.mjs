#!/usr/bin/env node
// Macht aus einem Backup (Dashboard → Einstellungen → Backup → Herunterladen) eine SQL-Datei zum Einspielen.
//   node supabase/backup-einspielen.mjs taptell-backup.jsonl.gz --tabellen leads,funnels [--ids a,b] [--ersetzen] > zurueck.sql
// Danach prüfen und ausführen (SQL-Editor oder supabase db query -f zurueck.sql).
// Standard: nur Fehlendes ergänzen. --ersetzen überschreibt vorhandene Zeilen mit dem Stand aus dem Backup.
// Auslöser sind dabei aus, es gehen also keine Mails raus. Ohne --tabellen zeigt es nur, was im Backup steckt.
import fs from 'node:fs';
import zlib from 'node:zlib';

export function readBackup(buf) {
  const out = {};
  for (const line of zlib.gunzipSync(buf).toString('utf8').split('\n')) if (line) { const x = JSON.parse(line); (out[x.t] ||= []).push(...x.r); }
  return out;
}
// Eltern vor Kindern, damit Verweise passen
const FIRST = ['app_settings', 'clients', 'profiles', 'recipient_lists', 'funnels', 'leads', 'market_settings', 'market_funnels', 'market_buyers', 'market_offers', 'market_sales'];
const PK = { lead_links: ['token_hash'], market_buyers: ['client_id'], market_funnels: ['funnel_id'], lead_follow: ['lead_id'], report_log: ['client_id', 'month'], client_private: ['client_id'], follow_log: ['key', 'day'] };
export function restoreSql(data, { tables, ids, replace } = {}) {
  const rank = (t) => (FIRST.indexOf(t) + 1 || 99), list = [...tables].sort((a, b) => rank(a) - rank(b)), q = (s) => '"' + s.replace(/"/g, '""') + '"';
  let sql = 'begin;\n';
  for (const t of list) {
    if (!data[t]) throw new Error('Nicht im Backup: ' + t);
    const pk = PK[t] ?? ['id'], rows = data[t].filter((r) => !ids?.length || ids.includes(String(r[pk[0]])));
    if (!rows.length) continue;
    const cols = Object.keys(rows[0]), c = cols.map(q).join(', '), set = cols.filter((x) => !pk.includes(x)).map((x) => `${q(x)} = excluded.${q(x)}`).join(', ');
    sql += `alter table public.${q(t)} disable trigger user;\n`;
    if (t === 'leads') sql += `delete from public.lead_trash where id in (${rows.map((r) => `'${String(r.id).replace(/'/g, "''")}'`).join(', ')});\n`;
    for (let i = 0; i < rows.length; i += 200) {
      const body = JSON.stringify(rows.slice(i, i + 200)).replace(/'/g, "''");
      sql += `insert into public.${q(t)} (${c}) overriding system value select ${c} from jsonb_populate_recordset(null::public.${q(t)}, '${body}'::jsonb) on conflict ${replace && set ? `(${pk.map(q).join(', ')}) do update set ${set}` : 'do nothing'};\n`;
    }
    sql += `alter table public.${q(t)} enable trigger user;\n`;
  }
  return sql + 'commit;\n';
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const [file, ...a] = process.argv.slice(2), opt = (n) => { const i = a.indexOf(n); return i < 0 ? '' : a[i + 1] || ''; }, split = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
  if (!file) { console.error('Aufruf: node supabase/backup-einspielen.mjs <datei> --tabellen leads'); process.exit(1); }
  const data = readBackup(fs.readFileSync(file)), tables = split(opt('--tabellen'));
  if (!tables.length) for (const t of Object.keys(data).sort()) console.log(t.padEnd(22), data[t].length);
  else process.stdout.write(restoreSql(data, { tables, ids: split(opt('--ids')), replace: a.includes('--ersetzen') }));
}
