// Änderungs-Notizen (Vergleich davor/danach) und Angleichen der Schreibweise
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const src = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
const pick = (n) => { const i = src.indexOf(`function ${n}(`); assert.ok(i >= 0, n); const m = src.slice(i).match(/^[^\n]*\}\n|^[\s\S]*?\n\}\n/); return m[0]; };
const ctx = { funnel: { id: 'f', blocks: [{ type: 'choice', key: 'kante', props: { options: [{ id: 'a', label: 'Schweizer Kante' }, { id: 'b', label: '30 cm' }] } }] } };
ctx.getF = () => ctx.funnel; ctx.FP = { allBlocks: (f) => f.blocks, keyOf: (b) => b.key };
vm.createContext(ctx);
vm.runInContext(src.match(/var dayKey = .*/)[0] + '\n' + ['fSig', 'chLog', 'chSet', 'chDay', 'chEffect', 'nearText', 'spellFixes', 'spellApply'].map(pick).join('\n'), ctx);

test('Notizen machen einen Live-Funnel nicht „geändert“', () => {
  const a = { theme: {}, settings: { x: 1 }, pages: [] }, b = { theme: {}, settings: { x: 1 }, pages: [] };
  ctx.chSet(b, [{ id: '1', d: '2026-12-01', t: 'alt' }, { id: '2', d: '2026-12-15', t: 'neu' }]);
  assert.equal(ctx.chLog(b)[0].t, 'neu'); assert.equal(ctx.fSig(a), ctx.fSig(b));
  b.settings.automation.notify = { enabled: true }; assert.notEqual(ctx.fSig(a), ctx.fSig(b));
});
test('Vergleich: gleich viele volle Tage, ohne Änderungstag und heute', () => {
  assert.equal(ctx.chEffect({}, '2026-12-15', '2026-12-15').wait, '2026-12-17');
  const d = { '2026-12-08': { v: 9, l: 9 }, '2026-12-09': { v: 10, l: 1 }, '2026-12-10': { v: 10, l: 1 }, '2026-12-11': { v: 99, l: 99 }, '2026-12-12': { v: 20, l: 4 }, '2026-12-13': { v: 20, l: 4 }, '2026-12-14': { v: 99, l: 99 } };
  const e = ctx.chEffect(d, '2026-12-11', '2026-12-14');
  assert.equal(JSON.stringify(e), '{"n":2,"a":{"v":20,"l":2},"b":{"v":40,"l":8}}');
  assert.equal(ctx.chEffect({}, '2026-01-01', '2026-12-14'), null);
});
test('Schreibweise: nur Tippfehler derselben Antwort', () => {
  const lead = (id, value) => ({ funnelId: 'f', status: 'neu', answers: { kante: id }, fields: [{ key: 'kante', type: 'choice', value }], values: { kante: value } });
  const ls = [lead('a', 'Schweitzer Kante'), lead('a', 'Schweizer Kante'), lead('a', 'Naturbaumkante'), lead('b', '20 cm')];
  const x = ctx.spellFixes(ls); assert.equal(x.length, 1); assert.equal(x[0].ls.length, 1);
  ctx.spellApply(x[0]); assert.equal(ls[0].fields[0].value, 'Schweizer Kante'); assert.equal(ls[0].values.kante, 'Schweizer Kante'); assert.equal(ls[0].status, 'neu');
  assert.equal(ls[2].fields[0].value, 'Naturbaumkante'); assert.equal(ctx.spellFixes(ls).length, 0);
});
