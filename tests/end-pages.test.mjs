// Mehrere Ende-Seiten: Fortschritt, Weiter-Button und Erkennung im Player
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/player.js', import.meta.url), 'utf8');
const ctx = { window: {}, document: { createElement: () => ({ style: {} }), head: { appendChild() {} }, querySelector: () => null }, navigator: { userAgent: '' }, location: { hostname: 'localhost', search: '' }, matchMedia: () => ({ matches: false }) };
ctx.window = ctx; ctx.self = ctx;
vm.createContext(ctx);
vm.runInContext(source, ctx);
const FP = ctx.FP;

const page = (name, extra = {}) => ({ id: name, name, blocks: [{ id: name + 'h', type: 'heading', props: { text: name } }], ...extra });
const funnel = (pages) => ({ id: 'f', name: 'Test', theme: { progress: 'bar' }, settings: {}, pages });

test('letzte Seite ist immer ein Ende, markierte Seiten ebenso', () => {
  const f = funnel([page('a'), page('b'), page('gut', { end: true }), page('schlecht')]);
  assert.equal(FP.isEnd(f, 1), false);
  assert.equal(FP.isEnd(f, 2), true);
  assert.equal(FP.isEnd(f, 3), true);
  assert.equal(FP.endStart(f), 2);
});

test('ohne markierte Seiten beginnt das Ende bei der letzten Seite', () => {
  const f = funnel([page('a'), page('b'), page('danke')]);
  assert.equal(FP.endStart(f), 2);
});

test('Ende-Seiten zeigen keinen Weiter-Button, alle Ende-Seiten stehen auf 100 %', () => {
  const f = funnel([page('a'), page('b'), page('gut', { end: true }), page('schlecht')]);
  const pct = (h) => +(h.match(/aria-valuenow="(\d+)"/) || [])[1];
  const b = FP.renderPage(f, 1, { answers: {} }), gut = FP.renderPage(f, 2, { answers: {} }), schlecht = FP.renderPage(f, 3, { answers: {} });
  assert.match(b, /fp-auto/);
  assert.doesNotMatch(gut, /fp-auto/);
  assert.equal(pct(gut), 100);
  assert.equal(pct(schlecht), 100);
  assert.equal(pct(b), 50);
});
