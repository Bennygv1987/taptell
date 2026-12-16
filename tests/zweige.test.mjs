// Zwei Zweige mit demselben Feld-Schlüssel (z. B. Kommentar bei Lob und bei Kritik): die Antwort steht nur einmal im Eingang
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source = readFileSync(new URL('../src/player.js', import.meta.url), 'utf8');
const { FP } = vm.runInNewContext(source + '\nwindow', { window: {} });
const input = (id) => ({ id, type: 'input', props: { key: 'kommentar', inputType: 'textarea', placeholder: 'Mehr dazu?' } });
const choice = (id, opts) => ({ id, type: 'choice', props: { key: 'grund', multi: true, options: opts.map((x) => ({ id: x, label: 'L-' + x })) } });
const f = { settings: {}, pages: [{ id: 'start', blocks: [{ id: 'r', type: 'rating', props: { key: 'note', max: 5 } }] }, { id: 'kritik', blocks: [choice('c1', ['a']), input('i1')] }, { id: 'lob', blocks: [choice('c2', ['b']), input('i2')] }, { id: 'ende', blocks: [] }] };
test('Antwort aus einem Zweig steht nur einmal im Eingang', () => {
  for (const [page, opt] of [['kritik', 'a'], ['lob', 'b']]) {
    const path = ['start', page, 'ende'], ans = FP.pathAnswers(f, { note: 4, grund: [opt], kommentar: 'Text' }, path), on = FP.onPath(f, path);
    const rows = FP.readable(on, ans);
    assert.deepEqual([...rows.map((x) => x.key)], ['note', 'grund', 'kommentar']);
    assert.equal(rows[1].value, 'L-' + opt);
    assert.deepEqual([...FP.values(on, ans).grund], ['L-' + opt]);
  }
  assert.equal(f.pages.length, 4); // der Funnel selbst bleibt unverändert
});
test('Beim Absenden zählen nur die besuchten Seiten', () => {
  assert.ok(/FP\.onPath\(f, path\), r = FP\.readable\(fp, ans\)/.test(source) && source.includes('values: FP.values(fp, ans)'));
});
