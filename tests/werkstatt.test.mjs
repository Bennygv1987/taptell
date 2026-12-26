import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import vm from 'node:vm';

const FP = vm.runInNewContext(readFileSync('src/player.js', 'utf8') + '\nwindow', { window: {} }).FP;
const T = vm.runInNewContext(readFileSync('src/templates.js', 'utf8') + '\nwindow', { window: { FP }, FP }).FS_T.newFunnel('werkstatt-3d');
const page = n => T.pages.findIndex(p => p.name === n), q = k => FP.allBlocks(T).find(b => b.props.key === k);
const ans = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v.map(i => q(k).props.options[i].id) : q(k).props.options[v].id]));
const at = (n, o = {}) => FP.scState(T, page(n), ans(o)), P = FP.SC.werkstatt.pts;

test('Werkstatt: jede Antwort ändert das Bild', () => {
  for (const p of T.pages) { assert.ok(p.sc && FP.scStates(T).some(x => x[0] === p.sc), p.name);
    for (const b of p.blocks.filter(b => b.type === 'choice')) { const l = b.props.options.map(o => JSON.stringify(FP.scState(T, T.pages.indexOf(p), { [b.props.key]: b.props.multi ? [o.id] : o.id }))); assert.equal(new Set(l).size, l.length, p.name); } }
  const w = at('Lieblingsarbeit', { taetigkeiten: [0, 2] }); assert.deepEqual([w.mo, w.kl, w.bo, w.de, w.dl, w.sa], [1, 1, 0, 1, 1, 0]);
  assert.equal(at('Ausbildung').ich, ''); assert.deepEqual([at('Ausbildung', { ausbildung: 1 }).ich, at('Ausbildung', { ausbildung: 1 }).hu], ['handwerk', 'du']);
  assert.equal(at('Erfahrung').ich, 'quer'); assert.equal(at('Erfahrung', { erfahrung: 3 }).ws, 3);
  assert.equal(at('Führerschein', { fuehrerschein: 3 }).fz, 'rad'); assert.equal(at('Start-Termin', { start: 4 }).ka, 4);
  const e = at('Danke', { ausbildung: 0, start: 0 }); assert.deepEqual([e.tm, e.wi, e.ich, e.ka, e.ws], [1, 1, 'schreiner', 0, 4]);
});
test('Werkstatt: weißer Grund, kein Himmel, Statusleiste bleibt', () => {
  const h = FP.renderPage(T, page('Start'), {}); assert.match(h, /fp-sc cl"/); assert.doesNotMatch(h, /sc-sun|sc-moon|sc-n[ "]/); assert.match(h, /s-wst\.webp/);
  assert.match(FP.renderPage(T, page('Kontakt'), {}), /fp-sc cl sm"/); assert.equal(FP.scTop(at('Start')), ''); assert.equal(T.settings.kind, 'bewerbung');
  for (const p of T.pages.filter(p => p.blocks.some(b => b.type === 'choice' && !b.props.multi))) assert.ok(p.hold >= 1000 && p.hold <= 2500, p.name);
});
test('Werkstatt: alle Bilder liegen bereit, keins zu viel', () => {
  const teile = ['boden', 'deck', 'deckf', 'zaun', 'mo1', 'mo2', 'mo3', 'van', 'last', 'schild', 'rad', 'haenger', ...[0, 1, 2, 3, 4].flatMap(i => ['w' + i, 'kal' + i])], outfit = ['schreiner', 'handwerk', 'erfahren', 'quer'];
  const laeufe = ['sa', 'bl', 'dl', 'hs', 'hl', 'kl-k1', 'wi-k1', 'wi-k2', 'wi-k3', ...outfit.flatMap(o => ['kl-' + o, 'gh-' + o, 'wi-' + o])], dir = 'assets/scenes/werkstatt';
  assert.deepEqual(readdirSync(dir).filter(n => !n.startsWith('.')).sort(), ['b', 's-wst', ...teile, ...laeufe].map(n => n + '.webp').sort());
  for (const n of teile) assert.equal(P.box[n]?.length, 4, n); for (const n of laeufe) { assert.equal(P.loops[n]?.length, 6, n); assert.ok(P.loops[n][4] >= 6, n); }
  const kb = l => l.reduce((s, n) => s + statSync(`${dir}/${n}.webp`).size, 0) / 1024; assert.ok(kb(['s-wst', 'b']) < 220); assert.ok(kb([...teile, ...laeufe]) < 1300);
});
