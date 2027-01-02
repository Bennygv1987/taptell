// Werbe-Wächter: Gründe, Schlüssel und Wege passen zwischen Dashboard, Datenbank und Versand zusammen
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { appSrc } from './_app-src.mjs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const sql = read('supabase/werbe-waechter.sql'), fn = read('supabase/functions/waechter/index.ts');
const ctx = vm.createContext({ esc: String, fmtNum: String, I: () => '' });
vm.runInContext(read('src/app/54-werbe-waechter.js'), ctx);
const w = (x) => Object.assign({ active: true, calc: { state: 'ok', last: new Date().toISOString(), n48: 3 } }, x);

test('Gründe sind in Dashboard und Datenbank dieselben', () => {
  const keys = /p_reason not in \(([^)]+)\)/.exec(sql)[1].split(',').map((x) => x.trim().replace(/'/g, '')).sort();
  assert.deepEqual([...ctx.WWT_WHY].map((x) => x[0]).sort(), keys);
});
test('Stand in Worten', () => {
  assert.equal(ctx.wwtState(w({}))[1], 'Läuft');
  assert.equal(ctx.wwtState(w({ alarm: 'none' }))[0], 'bad');
  assert.match(ctx.wwtState(w({ alarm: 'low' }))[2], /^3 in den letzten 48/);
  assert.equal(ctx.wwtState(w({ paused_at: 'x' }))[1], 'Werbung pausiert');
  assert.equal(ctx.wwtState(w({ active: false }))[0], 'idle');
  assert.match(ctx.wwtState(w({ calc: { state: 'ok', learn: true } }))[2], /Noch kein Besucher/);
});
test('Nur der Admin, nur über Funktionen', () => {
  for (const f of ['watch_list', 'watch_save', 'watch_reason']) assert.match(sql, new RegExp(`function public\\.${f}\\([\\s\\S]*?is_admin\\(\\)`));
  assert.match(sql, /revoke all on public\.ad_watch from anon, authenticated/);
  assert.match(sql, /watch_reason\(text, text, text\), public\.ad_src\(text\) from public, anon, authenticated/);
});
test('Mitteilung, Mail und Link führen ins Fenster', () => {
  assert.match(fn, /'watch=' \+ encodeURIComponent\(ads\)/); assert.match(fn, /watch: ads/);
  assert.match(read('sw.js'), /watch:data\.watch/);
  assert.ok(appSrc.includes("/^watch=/.test(h)") && appSrc.includes('m.watch'));
});
test('Werbe-Besuche: eigene Kennungen von Meta ja, Website und Direkt nein', () => {
  const re = new RegExp(/~ '(\(\^meta[^']+)'/.exec(sql)[1]);
  for (const s of ['meta', 'fb', 'ig', 'an', 'facebook', 'm.facebook.com', 'google', 'tiktok']) assert.ok(re.test(s), s);
  for (const s of ['direkt', 'taptell.de', 'holz-gehlen.de', 'google.de', 'newsletter', 'qr', '']) assert.ok(!re.test(s), s);
});
