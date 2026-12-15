// Eigene Geräte: Link schaltet um, der Stand bleibt im Browser, gesperrter Speicher bricht nichts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/player.js', import.meta.url), 'utf8');
function load(localStorage) {
  const ctx = { window: {}, localStorage, document: { createElement: () => ({ style: {} }), head: { appendChild() {} }, querySelector: () => null }, navigator: { userAgent: '' }, location: { hostname: 'localhost', search: '' }, matchMedia: () => ({ matches: false }) };
  ctx.window = ctx; ctx.self = ctx; vm.createContext(ctx); vm.runInContext(source, ctx); return ctx.FP;
}
const store = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; };
const q = (s) => new URLSearchParams(s);

test('ohne Schalter wird gezählt, Link schaltet dauerhaft ab und wieder an', () => {
  const FP = load(store());
  assert.equal(FP.ownDevice(q('')).on, false);
  assert.equal(FP.ownDevice(q('tt-intern=1')).on, true);
  assert.equal(FP.ownDevice(q('')).on, true);
  assert.equal(FP.ownDevice(q('tt-intern=0')).on, false);
  assert.equal(FP.ownDevice(q('tt-intern=x')).asked, false);
});

test('gesperrter Browser-Speicher: Link gilt für diesen Aufruf', () => {
  const no = () => { throw new Error('gesperrt'); };
  const FP = load({ getItem: no, setItem: no, removeItem: no });
  assert.equal(FP.ownDevice(q('')).on, false);
  assert.equal(FP.ownDevice(q('tt-intern=1')).on, true);
});
