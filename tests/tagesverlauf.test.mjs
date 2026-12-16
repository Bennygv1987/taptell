// Zeitraum der Auswertung und Tagesverlauf: Grenzen, Blättern, Summen
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { appSrc } from './_app-src.mjs';
const rd = (n) => readFileSync(new URL('../src/app/' + n, import.meta.url), 'utf8');
const ctx = { S: {} }; vm.createContext(ctx);
vm.runInContext([appSrc.match(/var dayKey = .*/)[0], appSrc.match(/function chDay\(.*/)[0], appSrc.match(/function chDate\(.*/)[0], rd('19-zeitraum.js'), rd('19-tagesverlauf.js')].join('\n'), ctx);
const today = ctx.dayKey(Date.now());
test('Vorgabe 30 Tage bis heute, ein Tag fällt bei Unsinn auf heute', () => {
  ctx.S.rg = null; assert.equal(ctx.rgOf().n, 30); assert.equal(ctx.rgOf().b, today);
  for (const a of ['2099-01-01', '', null, '0002-12-16']) { ctx.S.rg = { k: 'day', a }; assert.equal(ctx.rgOf().a, today); assert.equal(ctx.rgOf().n, 1); }
});
test('freier Zeitraum: vertauscht wird sortiert, höchstens ein Jahr, Zeitumstellung zählt richtig', () => {
  ctx.S.rg = { k: 'free', a: '2026-04-02', b: '2026-03-25' }; const r = ctx.rgOf(); assert.equal(r.a, '2026-03-25'); assert.equal(r.n, 9);
  ctx.S.rg = { k: 'free', a: '2020-01-01', b: '2026-03-25' }; assert.equal(ctx.rgOf().n, 366);
});
test('Blättern: gleiche Länge, nie in die Zukunft', () => {
  ctx.S.rg = { k: '7' }; ctx.rgShift(-1); assert.equal(ctx.rgOf().n, 7); assert.equal(ctx.rgOf().b, ctx.chDay(today, -7));
  ctx.rgShift(1); ctx.rgShift(1); assert.equal(ctx.rgOf().b, today); assert.equal(ctx.rgOf().n, 7);
});
test('Anfragen werden auf den Zeitraum begrenzt', () => {
  ctx.S.rg = { k: 'day', a: '2026-03-10' }; const t = (s) => ({ createdAt: new Date(s).getTime() });
  assert.equal(ctx.rgLeads([t('2026-03-09T23:59:59'), t('2026-03-10T00:00:00'), t('2026-03-10T23:59:59'), t('2026-03-11T00:00:00')]).length, 2);
});
test('Verteilung erhält die Summe, lange Zeiträume laufen wochenweise', () => {
  assert.equal(ctx.rgSpread(37, [1, 0, 3, 2]).reduce((a, b) => a + b, 0), 37);
  ctx.S.rg = { k: 'free', a: '2026-01-01', b: '2026-05-01' }; const d = ctx.rgDays({ '2026-01-02': { v: 3, l: 1 }, '2026-05-01': { v: 2, l: 0 } });
  assert.equal(d.wk, true); assert.equal(d.reduce((a, x) => a + x.v, 0), 5);
});
test('Summe über alle Stunden samt Herkunft', () => {
  const t = ctx.daySum({ 8: { v: 2, s: 1, l: 0, src: { direkt: 2 } }, 15: { v: 5, s: 3, l: 1, src: { meta: 4, direkt: 1 } } });
  assert.equal([t.v, t.s, t.l].join(), '7,4,1'); assert.equal(t.src.direkt, 3);
});
test('Server: Zeitraum wird mitgeschickt, alter Stand bleibt beim Wechsel blass stehen, Fehler werden gemeldet', async () => {
  const calls = []; let reply = { data: { sessions: 5 } }; let painted = 0;
  Object.assign(ctx, { REMOTE: true, render: () => { painted++; }, document: { activeElement: null }, sb: { rpc: (n, q) => { calls.push([n, q]); return Promise.resolve(reply); } } });
  ctx.S = Object.assign(ctx.S, { view: 'analytics', afid: 'f1', asrc: 'meta', rg: { k: 'day', a: '2026-03-10' } });
  const f = { id: 'f1' }, tick = () => new Promise((r) => setTimeout(r, 5));
  assert.equal(ctx.insGet(f).data, null); await tick();
  assert.deepEqual(JSON.parse(JSON.stringify(calls[0])), ['funnel_insights', { p_funnel: 'f1', p_from: '2026-03-10', p_to: '2026-03-10', p_source: 'meta' }]);
  assert.equal(ctx.insGet(f).data.sessions, 5); assert.equal(calls.length, 1); assert.equal(painted, 1);
  reply = { error: { code: 'PGRST202' } }; ctx.rgShift(-1);
  const w = ctx.insGet(f); assert.equal(w.stale, true); assert.equal(w.data.sessions, 5); await tick(); assert.equal(ctx.insGet(f).err, 'missing');
  ctx.S.afid = 'all'; reply = { data: { f1: { v: 3, s: 1, l: 0, daily: {} } } }; ctx.S.rg = { k: '7' };
  ctx.rgAll([f]); await tick(); assert.equal(ctx.rgAll([f]).data.f1.v, 3); assert.equal(calls.at(-1)[0], 'funnels_range');
});
