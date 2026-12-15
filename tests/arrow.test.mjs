// Hinweis-Pfeil: bestehende Pfeile bleiben gleich, neue Optionen kommen dazu
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/player.js', import.meta.url), 'utf8');
const ctx = { window: {}, document: { createElement: () => ({ style: {} }), head: { appendChild() {} }, querySelector: () => null }, navigator: { userAgent: '' }, location: { hostname: 'localhost', search: '' }, matchMedia: () => ({ matches: false }) };
ctx.window = ctx; ctx.self = ctx; vm.createContext(ctx); vm.runInContext(source, ctx);
const FP = ctx.FP;
const html = (props) => FP.renderPage({ id: 'f', name: 'T', theme: {}, settings: {}, pages: [{ id: 'a', name: 'a', blocks: [{ id: 'x', type: 'arrow', props }] }, { id: 'b', name: 'b', blocks: [] }] }, 0, { answers: {} });
const old = { acolor: '', anim: 'bounce', flip: true, hand: true, rotate: 60, size: 80, style: 'curve', text: 'Hier klicken', textSide: 'end', x: 48, y: -278 };

test('Pfeil ohne neue Optionen: gleiche Form, Größe und Lage, keine neuen Werte', () => {
  const h = html(old);
  assert.ok(h.includes('d="M28 10 C 64 12, 92 40, 74 98"'));
  assert.ok(h.includes('viewBox="0 0 120 120" width="80" height="80"'));
  assert.ok(h.includes('style="--ax:48px;--ay:-278px;--asz:80px"'));
  assert.ok(h.indexOf('class="ar"') < h.indexOf('class="at hand"'));
});

test('Textposition, Versatz und Stil', () => {
  const h = html({ ...old, textSide: 'left', tx: -12, ty: 5, tRot: 0, tSize: 22, tW: 120, lw: 6, tBg: '#fff' });
  assert.match(h, /fp-arw a-bounce t-left/);
  assert.match(h, /--alw:6;--atx:-12px;--aty:5px;--atr:0deg;--atw:120px/);
  assert.match(h, /class="at hand bg" style="font-size:calc\(22px\*var\(--sc,1\)\);background:#fff"/);
  assert.doesNotMatch(html({ ...old, textSide: 'none' }), /class="at/);
});

test('alle Formen: gültige Wege, auch gestreckt und mit zwei Spitzen', () => {
  for (const style of Object.keys(FP.ARROWS)) for (const len of [50, 100, 250]) {
    const h = html({ ...old, style, len, head: 'both', dash: 'dot' });
    assert.equal((h.match(/class="ah/g) || []).length, 2, style);
    assert.doesNotMatch(h, /NaN|undefined/, style);
  }
  assert.equal((html({ ...old, head: 'none' }).match(/class="ah/g) || []).length, 0);
});
