// Nummer je Eingang und „Problem melden“
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const make = (o) => { const c = vm.createContext({ REMOTE: false, BTR: { alerts: [] }, isAdmin: () => false, I: () => '', esc: String, fmtRel: () => 'eben', leadClient: () => ({ name: 'Holz Gehlen' }), leadKind: (l) => l.kind, ...o }); vm.runInContext(read('src/app/48-meldung.js'), c); return c; };

test('Kürzel: eingetragen, sonst aus dem Namen', () => {
  const { nrCode } = make();
  const n = (name, code) => nrCode({ name, data: { code } });
  assert.deepEqual([n('Holz Gehlen'), n('Kölner Zoo'), n('Elektro Birbaum'), n('Ölmühle'), n('Holz'), n('Holz Gehlen', 'hg'), n('Holz Gehlen', '12')], ['G', 'K', 'B', 'O', 'H', 'HG', 'G']);
  assert.equal(nrCode(null), 'T');
});
test('Nummer: aus der Datenbank, in der Demo gerechnet', () => {
  const c = make();
  assert.match(c.leadNo({ id: 'abc', kind: 'anfrage' }), /^G\d{4}A$/);
  assert.match(c.leadNo({ id: 'abc', kind: 'bewerbung' }), /^G\d{4}B$/);
  assert.match(c.leadNo({ id: 'abc', kind: 'feedback' }), /^G\d{4}F$/);
  assert.equal(c.leadNo({ id: 'abc', nr: 'G1538A' }), 'G1538A');
  assert.equal(make({ REMOTE: true }).leadNo({ id: 'abc', kind: 'anfrage' }), '');
});
test('Meldung steht beim Eingang, nur für den Admin', async () => {
  const c = make(); await c.repSend({ id: 'x', kind: 'anfrage', nr: 'G1538A' }, 'Spam oder Scherz', 'Zeile 1\nZeile 2');
  assert.equal(c.repHtml({ id: 'x' }, () => ''), '');
  c.isAdmin = () => true;
  assert.match(c.repHtml({ id: 'x' }, () => ''), /Spam oder Scherz: Zeile 1 \/ Zeile 2/);
  assert.equal(c.repHtml({ id: 'y' }, () => ''), '');
});
test('Allgemeine Wörter in Dashboard und Datenbank gleich', () => {
  const w = (s) => s.match(/holz\|elektro\|[a-z|]+/)[0];
  assert.equal(w(read('src/app/48-meldung.js')), w(read('supabase/nummern.sql')));
});
test('Interne Funktionen bleiben gesperrt', () => {
  assert.match(read('supabase/meldungen.sql'), /revoke all on function public\.lead_report_add[^;]*from public, anon, authenticated;/);
  assert.match(read('supabase/nummern.sql'), /revoke all on function public\.lead_nr_new[^;]*from public, anon, authenticated;/);
});
