import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const FP = vm.runInNewContext(readFileSync('src/player.js', 'utf8') + '\nwindow', { window: {} }).FP;
const html = (b, ctx = {}) => FP.renderBlock(b, { f: { theme: {}, settings: {}, pages: [{ id: 'p', blocks: [b] }] }, answers: {}, ...ctx });
const opts = [
  { id: 'a', label: 'Eins', tags: 'hell, Holz', img: 'https://x.de/a.jpg' },
  { id: 'b', label: 'Zwei', tags: 'Hell, modern', img: 'https://x.de/b.jpg' },
  { id: 'c', label: 'Drei', tags: 'dunkel', img: 'https://x.de/c.jpg' }
];
const sw = { id: 'w', type: 'choice', props: { question: 'Was gefällt dir?', key: 'fav', layout: 'swipe', multi: true, options: opts } };

test('Wisch-Karten: Stapel, danach Stil aus den Stichworten', () => {
  assert.equal((html(sw).match(/class="sw-c[ "]/g) || []).length, 3);
  assert.equal((html(sw, { hist: [], sw: { w: ['a'] } }).match(/class="sw-c[ "]/g) || []).length, 2);
  const end = html(sw, { hist: [], sw: { w: ['a', 'b', 'c'] }, answers: { fav: ['a', 'b'] } });
  assert.match(end, /hell · Holz · modern/);
  assert.doesNotMatch(end, /Drei/);
  assert.match(html(sw, { hist: [], sw: { w: ['a', 'b', 'c'] } }), /Noch nichts dabei/);
});

test('Wisch-Karten: nach dem Fortsetzen reicht die Antwort, um fertig zu sein', () => {
  assert.equal(FP.swIsDone(sw, null, ['a']), true);
  assert.equal(FP.swIsDone(sw, null, []), false);
  assert.equal(FP.swIsDone(sw, ['a'], ['a']), false);
});

test('Anfrage bekommt Favoriten und Stil', () => {
  const f = { settings: {}, pages: [{ id: 'p', blocks: [sw] }] };
  assert.deepEqual(Array.from(FP.readable(f, { fav: ['a', 'b'] }), x => [x.label, x.value]), [['Was gefällt dir?', 'Eins, Zwei'], ['Stil', 'hell, Holz, modern']]);
});

test('Rubbelkarte: beide Ergebnisse unter der Deckschicht, Weg ohne Rubbeln', () => {
  const h = html({ id: 'r', type: 'lottery', props: { look: 'scratch', winText: 'Gewinn!', winBig: '<b>10 %', loseText: 'Niete' } });
  assert.match(h, /<canvas/); assert.match(h, /Ohne Rubbeln aufdecken/); assert.match(h, /&lt;b&gt;10 %/);
  assert.doesNotMatch(h, /fp-rub[^"]*(won|lost)/);
  assert.match(html({ id: 'r', type: 'lottery', props: {} }), /fp-los/);
});

test('Karten-Slider: leere Karten fallen weg, eine Karte braucht keine Punkte', () => {
  const s = items => html({ id: 's', type: 'slides', props: { items } });
  assert.equal((s([{ t: 'A' }, {}, { t: 'B' }]).match(/class="sl-c/g) || []).length, 2);
  assert.doesNotMatch(s([{ t: 'A' }]), /sl-n/);
});

test('Bildkarten nur mit Schalter als Slider', () => {
  const c = slide => html({ id: 'c', type: 'choice', props: { layout: 'image', slide, options: opts } });
  assert.match(c(true), /data-sltr/); assert.doesNotMatch(c(false), /data-sltr/);
});
