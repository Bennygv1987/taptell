import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const FP = vm.runInNewContext(readFileSync('src/player.js', 'utf8') + '\nwindow', { window: {} }).FP;
const T = vm.runInNewContext(readFileSync('src/templates.js', 'utf8') + '\nwindow', { window: { FP }, FP }).FS_T.newFunnel('terrasse-3d');
const page = n => T.pages.findIndex(p => p.name === n), q = k => FP.allBlocks(T).find(b => b.props.key === k);
const ans = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v.map(i => q(k).props.options[i].id) : q(k).type === 'choice' ? q(k).props.options[v].id : v]));
const at = (n, o = {}) => FP.scState(T, page(n), ans(o));

test('Terrasse: jede Antwort ändert das Bild', () => {
  for (const p of T.pages) { assert.ok(p.sc && FP.scStates(T).some(x => x[0] === p.sc), p.name);
    for (const b of p.blocks.filter(b => b.type === 'choice')) { const l = b.props.options.map(o => JSON.stringify(FP.scState(T, T.pages.indexOf(p), { [b.props.key]: o.id }))); assert.equal(new Set(l).size, l.length, p.name); } }
  assert.deepEqual([15, 24, 30, 36].map(v => at('Größe', { flaeche: v }).f), [1, 2, 3, 4]); assert.deepEqual([15, 24, 35, 50, 80].map(v => at('Größe', { flaeche: v }).p), [11, 17, 25, 27, 28]);
  assert.deepEqual([40, 50].map(v => at('Größe', { flaeche: v }).pe), [0, 1]);
  assert.equal(at('Größe', { flaeche: 15 }).g, 'k'); assert.equal(at('Größe', {}).g, 'g');
  const x = at('Extras', { extras: [0, 2], belag: 1 }); assert.deepEqual([x.si, x.st, x.li, x.n, x.m], [1, 0, 1, 1, 'dunkel']);
  assert.equal(FP.SC.terrasse.state('glas', { num: () => 24, pick: () => '', all: () => [] }, {}).d, 'glas');
  assert.equal(at('Belag', { belag: 3 }).m, 'mix'); assert.equal(at('Dach', { belag: 3 }).m, 'hell');
  assert.deepEqual([at('Zeitpunkt', { zeitpunkt: 1 }).p, at('Zeitpunkt', { zeitpunkt: 1 }).s, at('Zeitpunkt', { zeitpunkt: 0 }).x], [0, 17, 1]);
});
test('Terrasse: Schätzung in Ergebnis und Anfrage', () => {
  const a = ans({ flaeche: 24 }), c = FP.scCalc(T, a); assert.deepEqual([c.flaeche, c.dielen, c.unterbau], ['24', '175', '55']); assert.equal(FP.scCalc(T, {}), null);
  assert.match(FP.readable(T, a).find(x => x.key === 'anlage').value, /^rund 175 m Dielen, 55 m/); assert.match(FP.renderPage(T, page('Ergebnis'), { answers: a }), />175</);
  assert.equal(q('telefon').props.required, true); assert.match(FP.renderPage(T, page('Größe'), {}), /data-sc="terrasse"[\s\S]*data-scn>175</); assert.match(FP.renderPage(T, page('Extras'), {}), /sc-n/);
});
test('Terrasse: alle Bilder liegen bereit, keins zu viel', () => {
  const need = ['b-d', 'b-n', 'alt', 'neu', 'wiese', 'uk', 'l1', 'l2', 's-start', 's-glas', 's-tbo', 's-tgr', 's-tex'];
  for (const t of 'dn') { for (const q of ['deck', 'front', 'stufe']) for (const m of ['hell', 'dunkel', 'wpc']) need.push(`${q}-${m}-${t}`);
    for (const n of ['m1', 'm2', 'm3', 'm4', 'glas-k', 'glas-g', 'sicht-k', 'sicht-g', 'schirm', 'laternen', 'montage', 'monteur', 'palette', 'leut1', 'leut2']) need.push(n + '-' + t); }
  for (const g of 'kg') need.push(`lam-${g}0-d`, `lam-${g}1-d`, `lam-${g}2-d`, `lam-${g}2-n`);
  assert.deepEqual(readdirSync('assets/scenes/terrasse').filter(n => n.endsWith('.webp')).map(n => n.slice(0, -5)).sort(), need.sort());
  for (const n of need) if (!/^(b-|s-|l\d)/.test(n)) assert.equal(FP.SC.terrasse.pts.box[n]?.length, 4, n);
});
