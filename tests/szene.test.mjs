import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const FP = vm.runInNewContext(readFileSync('src/player.js', 'utf8') + '\nwindow', { window: {} }).FP;
const opt = (id, sc) => ({ id, label: id, sc });
const f = (extra = {}) => ({
  theme: {}, settings: { scene: { id: 'solar', roof: 'dach', use: 'kwh', batt: 'sp', car: 'auto', per: 400 } }, ...extra,
  pages: [
    { id: 'p0', sc: 'start', blocks: [] },
    { id: 'p1', sc: 'roof', blocks: [{ id: 'd', type: 'choice', props: { key: 'dach', options: [opt('s', 'sattel'), opt('f', 'flach')] } }] },
    { id: 'p2', sc: 'use', blocks: [{ id: 'k', type: 'slider', props: { key: 'kwh', min: 2000, max: 8000, def: 4400 } }] },
    { id: 'p3', sc: 'batt', blocks: [{ id: 'b', type: 'choice', props: { key: 'sp', options: [opt('ja', 'ja'), opt('nein')] } }] },
    { id: 'p4', sc: 'car', blocks: [{ id: 'c', type: 'choice', props: { key: 'auto', options: [opt('ja', 'ja'), opt('nein')] } }] },
    { id: 'p5', sc: 'end', blocks: [] },
    { id: 'p6', blocks: [] }
  ]
});

test('Szene folgt den Antworten', () => {
  const x = f(), s = (i, a) => FP.scState(x, i, a);
  assert.equal(s(1, { dach: 'f' }).roof, 'flach'); assert.equal(s(1, {}).p, 0);
  assert.equal(s(2, { kwh: 2000 }).p, 5); assert.equal(s(2, { kwh: 8000 }).p, 20); assert.equal(s(2, { kwh: 99999 }).p, 20); assert.equal(s(2, {}).p, 11);
  assert.deepEqual([s(3, { sp: 'ja' }).b, s(3, { sp: 'ja' }).l, s(3, { sp: 'nein' }).l, s(3, {}).n], [1, 1, 0, 1]);
  assert.equal(s(3, { auto: 'ja' }).c, 0); assert.equal(s(4, { auto: 'ja' }).c, 1); assert.equal(s(5, { sp: 'ja' }).n, 0);
});

test('Nur Seiten mit Szene zeigen sie, abends mit hellem Text', () => {
  const x = f();
  assert.match(FP.renderPage(x, 2, {}), /data-sc="solar"[\s\S]*data-scn>11</);
  assert.doesNotMatch(FP.renderPage(x, 2, {}), /sc-n/); assert.match(FP.renderPage(x, 3, {}), /class="fp has-sc sc-n[\s\S]*--tx:#fff/);
  assert.doesNotMatch(FP.renderPage(x, 6, {}), /has-sc/);
  assert.doesNotMatch(FP.renderPage(f({ settings: {} }), 2, {}), /has-sc/);
  assert.doesNotMatch(FP.renderPage(x, 2, { edit: true }), /<canvas/);
});

test('Alle Bilder der Szene liegen bereit', () => {
  const dir = 'assets/scenes/solar/', two = i => String(i).padStart(2, '0'), miss = [];
  const need = ['bd', 'bn', 'cd', 'cn', 'cl', 'w1', 'w2', 'w1h', 'w2h', 'sh', 'shn', 'ray', 's-start', 's-roof', 's-use', 's-batt', 's-car', 's-night'];
  for (const r of ['sattel', 'pult', 'flach']) {
    for (let i = 0; i <= 20; i++) { need.push(`d-${r}-${two(i)}`, `ld-${r}-${two(i)}`); if (i >= 5) need.push(`n-${r}-${two(i)}`); }
    for (let i = 0; i < 3; i++) need.push(`l-${r}-${i}`);
  }
  need.forEach(n => { if (!existsSync(dir + n + '.webp')) miss.push(n); });
  assert.deepEqual(miss, []);
  assert.equal(readdirSync(dir).filter(n => n.endsWith('.webp')).length, need.length);
});

test('Standbild zeigt schon den richtigen Himmel', () => {
  const x = f(), start = FP.renderPage(x, 0, {}), abend = FP.renderPage(x, 3, {});
  assert.match(start, /<i class="b" style="opacity:1\.000"/); assert.match(abend, /<i class="c" style="opacity:1\.000"/);
  assert.equal(FP.scTop(FP.scState(x, 3, {})), '#0f1533'); assert.equal(FP.scTop(FP.scState(x, 1, {})), '#b9cef5');
});
