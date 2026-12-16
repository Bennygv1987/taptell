// Zeitleiste: alte und neue Schritte, Status, Ansichten
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
const { FP } = vm.runInNewContext(readFileSync(new URL('../src/player.js', import.meta.url), 'utf8') + '\nwindow', { window: {} });
const alt = ['Anfrage da | Gerade eben', 'Rückruf | In 24 Stunden', 'Angebot'];
const html = (p) => { const b = { id: 'z', type: 'steps', props: { items: alt, ...p } }; return FP.renderBlock(b, { f: { theme: {}, settings: {}, pages: [{ id: 'p', blocks: [b] }] }, answers: {} }); };
const st = (h) => [...h.matchAll(/<li class="(\w*)/g)].map((m) => m[1]);

test('bestehende Zeitleisten behalten Inhalt und Status', () => {
  const h = html({});
  assert.deepEqual(st(h), ['done', 'now', 'next']); assert.match(h, /<b>Rückruf<\/b>/); assert.match(h, /<small>In 24 Stunden<\/small>/);
  assert.match(h, /tv-line mk-status/);
});
test('Status: ohne, eigener Schritt, alles erledigt', () => {
  assert.deepEqual(st(html({ now: 'none' })), ['', '', '']); assert.match(html({ now: 'none' }), /mk-num flat/);
  assert.deepEqual(st(html({ now: '1' })), ['now', 'next', 'next']);
  assert.deepEqual(st(html({ now: 'all' })), ['done', 'done', 'done']);
});
test('Zum Antippen: genau ein Schritt offen, ohne Beschreibung kein Knopf', () => {
  FP.tlOpen = {}; const h = html({ view: 'tap' });
  assert.equal(h.match(/class="tb"/g).length, 2); assert.equal(h.match(/aria-expanded="true"/g).length, 1); assert.equal(h.match(/class="tw" inert/g).length, 1);
});
test('unbekannte Werte und HTML in Texten sind harmlos', () => {
  const h = html({ view: '"><img>', marker: '"><img>', line: '"><img>', mSize: '"><img>', items: [{ t: '<img src=x>', s: '<img src=x>', tag: '<img src=x>', icon: '<img>' }] });
  assert.doesNotMatch(h, /<img/);
});
