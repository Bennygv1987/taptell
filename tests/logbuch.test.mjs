import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const js = readFileSync(new URL('../src/app/49-logbuch.js', import.meta.url), 'utf8');
const sql = readFileSync(new URL('../supabase/logbuch.sql', import.meta.url), 'utf8');
const rahmen = readFileSync(new URL('../src/app/04-rahmen.js', import.meta.url), 'utf8');
const K = new Function(js.match(/var LBK_K = \{[\s\S]*?\n\};/)[0] + 'return LBK_K;')();
const G = new Function(js.match(/LBK_G = (\[\[.*?\]\]);/)[0].replace('LBK_G', 'var LBK_G') + 'return LBK_G;')();

test('jede Art aus der Datenbank hat einen Text und eine Gruppe', () => {
  const kinds = new Set([...sql.matchAll(/act_log\('(\w+)'/g)].map(m => m[1]));
  for (const m of sql.matchAll(/act_log\(case when [^)]*? then '(\w+)' else '(\w+)' end/g)) { kinds.add(m[1]); kinds.add(m[2]); }
  for (const m of sql.matchAll(/values \('(login|besuch)'/g)) kinds.add(m[1]);
  assert.ok(kinds.size > 15);
  for (const k of [...kinds, 'login', 'besuch', 'gelesen', 'ungelesen', 'zurueck', 'endgueltig']) assert.ok(K[k], k);
  for (const k in K) assert.ok(G.some(g => g[0] === K[k][0]), k);
});
test('nur Admins lesen, niemand schreibt direkt', () => {
  assert.match(sql, /revoke all on public\.activity from anon, authenticated;\ngrant select on public\.activity to authenticated;/);
  assert.match(sql, /for select using \(\(select public\.is_admin\(\)\)\)/);
  assert.doesNotMatch(sql, /grant (insert|update|delete|all)/i);
  assert.match(rahmen, /ADMIN_VIEWS = \[[^\]]*'log'/);
});
test('ein Fehler im Logbuch hält weder Anmeldung noch Speichern auf', () => {
  for (const f of ['act_leads', 'act_trash', 'act_funnels', 'act_clients', 'act_profiles', 'act_login']) {
    const body = sql.split(`function public.${f}()`)[1].split('end $$;')[0];
    assert.match(body, /exception when others then/, f);
  }
});
test('keine Namen, Kontaktdaten, Notiztexte oder IP-Adressen von Interessenten', () => {
  const b = sql.split('function public.act_leads()')[1].split('end $$;')[0];
  assert.doesNotMatch(b, /jsonb_build_object\([^)]*(new|old|l)\.(name|email|phone|notes)/);
  assert.doesNotMatch(sql, /\b(new|s)\.ip\b/);
});
test('die Suche lässt nur Buchstaben und Ziffern durch', () => {
  const q = new Function(js.match(/function lbkQ[^\n]*/)[0] + 'return lbkQ;')();
  assert.equal(q('g15%38,a)'), 'G1538A'); assert.equal(q(null), '');
});
