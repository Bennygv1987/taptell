// Box im Editor: Elemente hinein, heraus und darüber hinweg ziehen hält Reihenfolge und „Enthält“ stimmig
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const src = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
const pick = (n) => { const i = src.indexOf(`function ${n}(`); assert.ok(i >= 0, n); return src.slice(i).match(/^[^\n]*\}\n|^[\s\S]*?\n\}\n/)[0]; };
const ctx = {}; vm.createContext(ctx); vm.runInContext(['boxOf', 'boxLen', 'takeBlock', 'dropBlock'].map(pick).join('\n'), ctx);
const page = () => ({ blocks: ['a', 'BOX', 'k1', 'k2', 'z'].map((id) => ({ id, type: id === 'BOX' ? 'box' : 'text', props: id === 'BOX' ? { count: 2 } : {} })) });
const show = (p) => p.blocks.map((b) => b.id).join(' ') + ' | ' + p.blocks.find((b) => b.id === 'BOX').props.count;
const run = (from, idx, inBox) => { const p = page(); const ok = ctx.dropBlock(p, from, idx, inBox ? p.blocks[1] : null); return (ok ? '' : '= ') + show(p); };

test('Ziehen mit Box', () => {
  assert.equal(run(0, 4, false), 'BOX k1 k2 a z | 2');   // hinter die Box
  assert.equal(run(0, 4, true), 'BOX k1 k2 a z | 3');    // ans Ende in die Box
  assert.equal(run(4, 2, true), 'a BOX z k1 k2 | 3');    // an den Anfang in die Box
  assert.equal(run(2, 4, false), 'a BOX k2 k1 z | 1');   // aus der Box heraus
  assert.equal(run(3, 4, false), 'a BOX k1 k2 z | 1');   // gleiche Stelle, aber außerhalb
  assert.equal(run(2, 4, true), 'a BOX k2 k1 z | 2');    // innerhalb umsortieren
  assert.equal(run(1, 0, false), 'BOX k1 k2 a z | 2');   // Box samt Inhalt nach oben
  assert.equal(run(1, 5, false), 'a z BOX k1 k2 | 2');
  assert.equal(run(1, 3, false), '= a BOX k1 k2 z | 2'); // Box in sich selbst: nichts
  assert.equal(run(2, 2, true), '= a BOX k1 k2 z | 2');
});
