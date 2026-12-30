import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const js = readFileSync(new URL('../src/app/13-neu-status.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/app.css', import.meta.url), 'utf8');
const neu = readFileSync(new URL('../src/app-neu.css', import.meta.url), 'utf8');

test('Kosten pro Anfrage sind aus, für alle', () => {
  assert.match(js, /var COST_ON = false;/);
  assert.match(js, /function costVisible\(cs\)\{\s*if\(!COST_ON\) return false;/);
  assert.match(js, /!COST_ON \? '' : tg\('cost'/);
  assert.match(js, /!COST_ON \? '' : '<div class="dsec">Werbeausgaben/);
});
test('Kennzahlen der Übersicht stehen am Handy im Raster und dürfen umbrechen', () => {
  assert.match(neu, /\.ttn \.home\.v3>\.hks\{display:grid/);
  assert.match(neu, /\.ttn \.v3:not\(\.cts\)>\.hks \.hk \.lb\{white-space:normal/);
});
test('Felder am Handy mit 16 px, sonst zoomt das iPhone', () => {
  assert.match(css, /@media \(pointer:coarse\)\{\n {2}:is\(\.main,\.modal,\.drw,\.dd\) :is\(input[^{]+\{font-size:var\(--fs-16\)\}/);
});
