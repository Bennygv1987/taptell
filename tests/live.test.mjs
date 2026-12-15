// Automatische Aktualisierung: neue Eingänge übernehmen, ohne eigene Änderungen zu überschreiben
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { appSrc } from './_app-src.mjs';
const part = (a, b) => appSrc.slice(appSrc.indexOf(a), appSrc.indexOf(b, appSrc.indexOf(a)));
const ctx = { db: { leads: [] }, SNAP: { leads: {} }, JSON, Object, Date, String };
vm.createContext(ctx);
vm.runInContext("var rowToLead=function(r){return {id:r.id,status:r.status,notes:r.notes,createdAt:r.at};}, leadToRow=function(l){return {id:l.id,status:l.status,notes:l.notes,at:l.createdAt};};" + part('function liveMerge', 'function liveQuiet') + part('function findNorm', 'function findGroups') + part('function errClean', 'function errReport'), ctx);
const row = (id, status, at = 1) => ({ id, status, notes: '', at }), key = (r) => JSON.stringify(r);
const start = (...rows) => { ctx.db.leads = rows.map((r) => ({ id: r.id, status: r.status, notes: r.notes, createdAt: r.at })); ctx.SNAP.leads = Object.fromEntries(rows.map((r) => [r.id, key(r)])); return { ...ctx.SNAP.leads }; };

test('Neuer Eingang kommt dazu, der neueste zuerst', () => {
  const had = start(row('a', 'neu'));
  const m = ctx.liveMerge([row('b', 'neu', 5), row('a', 'neu')], had);
  assert.equal(m.fresh.length, 1); assert.equal(m.changed, 0);
  assert.deepEqual(Array.from(ctx.db.leads, (l) => l.id), ['b', 'a']); assert.ok(ctx.SNAP.leads.b);
});
test('Woanders geänderter Status wird übernommen, eigene ungespeicherte Änderung bleibt', () => {
  const had = start(row('a', 'neu'), row('b', 'neu'));
  ctx.db.leads[1].status = 'verloren';
  const m = ctx.liveMerge([row('a', 'erledigt'), row('b', 'erledigt')], had);
  assert.equal(m.changed, 1); assert.equal(ctx.db.leads[0].status, 'erledigt'); assert.equal(ctx.db.leads[1].status, 'verloren');
});
test('Gelöschtes kommt nicht zurück, während der Abfrage Gespeichertes bleibt', () => {
  let had = start(row('a', 'neu')); ctx.db.leads = [];
  ctx.liveMerge([row('a', 'neu')], had); assert.equal(ctx.db.leads.length, 0); // hier gelöscht, noch nicht gespeichert
  delete ctx.SNAP.leads.a; ctx.liveMerge([row('a', 'neu')], had); assert.equal(ctx.db.leads.length, 0); // inzwischen gespeichert
  had = start(row('a', 'neu')); ctx.db.leads[0].status = 'erledigt'; ctx.SNAP.leads.a = key(row('a', 'erledigt'));
  ctx.liveMerge([row('a', 'neu')], had); assert.equal(ctx.db.leads[0].status, 'erledigt');
});
test('Schnellsuche: Umlaute, mehrere Wörter, Anfang zählt mehr', () => {
  assert.ok(ctx.findScore('mull', 'Anna Müller', '')); assert.ok(ctx.findScore('gehlen feed', 'Gehlen Feedback', ''));
  assert.equal(ctx.findScore('gehlen xyz', 'Gehlen Feedback', ''), 0);
  assert.ok(ctx.findScore('an', 'Anna', '') > ctx.findScore('an', 'Hanna', ''));
});
test('Fehlermeldungen enthalten keine Adressen und Schlüssel', () => {
  const s = ctx.errClean('bei max@firma.de https://x.de/#access_token=geheim123&a=1 eyJhbGciOi.abc.def', 300);
  assert.ok(!/max@|geheim123|eyJ/.test(s), s);
  assert.ok(ctx.errSkip('Failed to fetch', '')); assert.ok(!ctx.errSkip('x is not a function', 'app.js:1'));
});
