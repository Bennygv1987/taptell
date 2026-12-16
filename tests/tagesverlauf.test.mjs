// Tagesverlauf: Summen, stärkste Stunde und Grenzen der Datumswahl
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { appSrc } from './_app-src.mjs';
const ctx = { S: {} }; vm.createContext(ctx);
vm.runInContext(appSrc.match(/var dayKey = .*/)[0] + '\n' + readFileSync(new URL('../src/app/19-tagesverlauf.js', import.meta.url), 'utf8'), ctx);
test('Summe über alle Stunden samt Herkunft', () => {
  const t = ctx.daySum({ 8: { v: 2, s: 1, l: 0, src: { direkt: 2 } }, 15: { v: 5, s: 3, l: 1, src: { meta: 4, direkt: 1 } } });
  assert.equal([t.v, t.s, t.l, t.top].join(), '7,4,1,15'); assert.equal(t.src.direkt, 3); assert.equal(t.src.meta, 4);
});
test('Zukunft und ungültige Tage fallen auf heute zurück', () => {
  const today = ctx.dayKey(Date.now());
  for (const k of ['2099-01-01', '', null, '0002-12-16']) { ctx.S.aday = k; assert.equal(ctx.dayCur(), today); }
  ctx.S.aday = '2026-12-14'; assert.equal(ctx.dayCur(), today < '2026-12-14' ? today : '2026-12-14');
});
