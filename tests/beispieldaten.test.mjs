// Platzhalter zeigen im Editor Beispielantworten, im Funnel weiter nur echte Eingaben
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
const { FP } = vm.runInNewContext(readFileSync(new URL('../src/player.js', import.meta.url), 'utf8') + '\nwindow', { window: {} });
const ch = (key, labels, multi) => ({ id: 'b' + key, type: 'choice', props: { key, multi, options: labels.map((l, i) => ({ id: key + i, label: l })) } });
const f = { theme: {}, settings: {}, pages: [
  { id: 'p1', name: 'Form', blocks: [ch('form', ['Eckig', 'Oval', 'noch offen'])] },
  { id: 'p2', name: 'Öl', blocks: [ch('oel', ['Natur', 'Weiß', 'Ich bin noch unsicher'], true)] },
  { id: 'p3', name: 'Kontakt', blocks: [
    { id: 'n', type: 'input', props: { key: 'name', placeholder: 'Dein Name' } },
    { id: 'm', type: 'input', props: { key: 'email2', inputType: 'email' } },
    { id: 's', type: 'slider', props: { key: 'len', min: 100, max: 300, step: 10, unit: 'cm' } }] }] };
const block = { id: 't', type: 'text', props: { text: 'Tisch {{form|offen}}, {{oel}}, {{len}} für {{vorname}} ({{gibtsnicht}})' } };
const txt = h => h.replace(/<[^>]+>/g, '');

test('Editor zeigt echte Antworten als Beispiel, nie „noch offen“', () => {
  for (let s = 0; s < 60; s++) {
    FP.SEED = s;
    assert.match(txt(FP.renderBlock(block, { f, edit: true })), /^Tisch (Eckig|Oval), (Natur|Weiß), \d{3} cm für (Anna|Lukas|Marie|Jonas) \(gibtsnicht\)$/);
  }
});
test('gleiche Sitzung, gleiche Beispiele; andere Sitzung kann abweichen', () => {
  assert.deepEqual(FP.sampleAnswers(f, 7), FP.sampleAnswers(f, 7));
  assert.ok(new Set([...Array(40).keys()].map(s => FP.sampleAnswers(f, s).form)).size > 1);
});
test('unbekannte Variable bleibt rot markiert', () => {
  assert.match(FP.renderBlock(block, { f, edit: true }), /class="fp-var miss"[^>]*>gibtsnicht</);
});
test('im Funnel keine Beispieldaten', () => {
  const h = FP.renderBlock({ id: 't', type: 'text', props: { text: 'Form {{form|offen}}' } }, { f, answers: {} });
  assert.equal(txt(h), 'Form offen'); assert.ok(!h.includes('fp-var'));
});
test('Vorschau ab Seite 3 füllt nur die übersprungenen Seiten', () => {
  assert.deepEqual(Object.keys(FP.sampleAnswers(f, 1, 2)), ['form', 'oel']);
});
test('„Vor- und Nachname“ ergibt den ganzen Namen', () => {
  const g = { pages: [{ id: 'a', blocks: [{ id: 'n', type: 'input', props: { key: 'name', label: 'Vor- und Nachname' } }] }] };
  assert.match(FP.sampleAnswers(g, 3).name, /^\S+ \S+$/);
});
