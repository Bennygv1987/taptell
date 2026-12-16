// Vergleich zweier Zeiträume: gleich lange Fenster, Grenzen, Urteil
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const player = readFileSync(new URL('../src/player.js', import.meta.url), 'utf8');
const src = readFileSync(new URL('../src/app/19-vergleich.js', import.meta.url), 'utf8');
const ctx = { document: { createElement: () => ({ style: {} }), head: { appendChild() {} }, querySelector: () => null }, navigator: { userAgent: '' }, location: { hostname: 'localhost', search: '' }, isAdmin: () => true, chLog: (f) => f.log || [] };
ctx.window = ctx; ctx.self = ctx; vm.createContext(ctx); vm.runInContext(player, ctx); vm.runInContext(src, ctx);
const H = 36e5, D = 24 * H, t = (s) => new Date(s).getTime();

test('davor ist genauso lang wie danach, auf die Minute ab der Änderung', () => {
  const r = ctx.cmpRange({ m: 'chg', at: '2026-12-15T15:30', span: 0 }, t('2026-12-18T15:30'));
  assert.equal(r.b[0], t('2026-12-15T15:30')); assert.equal(r.a[1], r.b[0]); assert.equal(r.a[1] - r.a[0], 3 * D); assert.equal(r.b[1] - r.b[0], 3 * D);
});
test('feste Länge: läuft sie noch, schrumpfen beide Zeiträume gleich', () => {
  const r = ctx.cmpRange({ m: 'chg', at: '2026-12-15T15:30', span: 7 }, t('2026-12-17T15:30'));
  assert.equal(r.open, true); assert.equal(r.a[1] - r.a[0], 2 * D);
  const z = ctx.cmpRange({ m: 'chg', at: '2026-12-01T10:00', span: 7 }, t('2026-12-17T15:30'));
  assert.equal(z.open, false); assert.equal(z.b[1], t('2026-12-08T10:00'));
});
test('ungültige Eingaben geben einen Hinweis statt Zahlen', () => {
  const now = t('2026-12-17T15:30');
  assert.ok(ctx.cmpRange({ m: 'chg', at: '', span: 0 }, now).err); assert.ok(ctx.cmpRange({ m: 'chg', at: '2027-01-01T00:00', span: 0 }, now).err);
  assert.ok(ctx.cmpRange({ m: 'free', a1: '2026-12-03T00:00', a2: '2026-12-01T00:00', b1: '2026-12-05T00:00', b2: '2026-12-06T00:00' }, now).err);
  assert.equal(ctx.cmpRange({ m: 'free', a1: '2026-12-01T00:00', a2: '2026-12-06T00:00', b1: '2026-12-05T00:00', b2: '2026-12-07T00:00' }, now).over, true);
});
test('Urteil: kleine Zahlen nie als Ergebnis verkaufen', () => {
  assert.equal(ctx.cmpVerdict({ n: 20, c: 1 }, { n: 20, c: 6 }).t, 'Zu wenig Daten');
  assert.equal(ctx.cmpVerdict({ n: 300, c: 15 }, { n: 300, c: 45 }).t, 'Besser');
  assert.equal(ctx.cmpVerdict({ n: 300, c: 45 }, { n: 300, c: 15 }).t, 'Schlechter');
  assert.equal(ctx.cmpDiffTxt(ctx.cmpDiff({ n: 100, c: 5 }, { n: 100, c: 8 })), '+3 Pkt.');
});
test('mehrere Veröffentlichungen kurz nacheinander sind eine Änderung', () => {
  const n = Date.now(), f = { _pubs: [n - 5 * H, n - 5.2 * H, n - 5.4 * H, n - 30 * H], log: [] };
  const m = ctx.cmpMarks(f); assert.equal(m.length, 2); assert.equal(m[0].t, n - 5 * H);
});
