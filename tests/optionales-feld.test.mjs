// Optionales Feld (zugeklappt) und Paare mit halber Breite „zur Mitte“
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
const { FP } = vm.runInNewContext(readFileSync(new URL('../src/player.js', import.meta.url), 'utf8') + '\nwindow', { window: {} });
const tel = (o) => ({ id: 't', type: 'input', props: { key: 'tel', inputType: 'tel', label: 'Telefonnummer', placeholder: 'Deine Telefonnummer', fold: true, ...o } });
const f = (blocks) => ({ theme: {}, settings: {}, pages: [{ id: 'p', blocks }] });
const html = (b, answers = {}) => { FP.foldOpen = {}; return FP.renderBlock(b, { f: f([b]), answers }); };

test('startet zugeklappt, Feld ist nicht ansteuerbar, Beschriftung für Vorleser bleibt', () => {
  const h = html(tel());
  assert.match(h, /aria-expanded="false"/); assert.match(h, /class="fp-foldw" id="fold-t" inert/);
  assert.match(h, />Telefonnummer hinzufügen</); assert.match(h, /aria-label="Telefonnummer"/);
});
test('mit vorhandener Eingabe offen, Pflichtfelder klappen nie ein', () => {
  assert.match(html(tel(), { tel: '0170' }), /aria-expanded="true"/);
  assert.doesNotMatch(html(tel({ required: true })), /fp-fold/);
  assert.doesNotMatch(html(tel({ fold: false })), /fp-fold/);
});
test('Farbe und Text können das HTML nicht aufbrechen', () => {
  assert.doesNotMatch(html(tel({ foldColor: '"><img src=x>', foldText: '<img src=x>', foldSize: 'x"', foldRad: 'x"' })), /<img/);
});
const t = (id, o) => ({ id, type: 'text', props: { text: id, half: true, ...o } });
const page = (bl) => FP.renderPage(f(bl), 0, { noAnim: true, answers: {} });
test('Paar rückt nur auf Wunsch zusammen, Abstand einstellbar', () => {
  assert.doesNotMatch(page([t('a'), t('b')]), /fp-pair/);
  assert.match(page([t('a', { halfPos: 'mid', halfGap: 30 }), t('b')]), /<div class="fp-pair" style="--hgp:30px">/);
  assert.equal(page([t('a', { halfPos: 'mid' }), t('b'), t('c', { halfPos: 'mid' }), t('d')]).match(/fp-pair/g).length, 2);
  assert.doesNotMatch(page([t('a', { halfPos: 'mid' }), { id: 'x', type: 'text', props: { text: 'x' } }]), /fp-pair/);
});
test('Partner in der Zeile wird richtig gefunden', () => {
  const bl = [{ id: 'x', type: 'text', props: {} }, t('a'), t('b'), t('c'), t('d')];
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => FP.halfPartner(bl, i)?.id), [undefined, 'b', 'a', 'd', 'c']);
});
