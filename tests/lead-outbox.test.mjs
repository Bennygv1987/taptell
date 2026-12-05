// Anfragen gehen nicht verloren: Zwischenspeicher, erneuter Versand und Kennung gegen Doppelte (FP.outbox)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';

const source = readFileSync(new URL('../src/player.js', import.meta.url), 'utf8');
const ctx = { document: { createElement: () => ({ style: {} }), head: { appendChild() {} }, querySelector: () => null }, navigator: { userAgent: '' }, location: { hostname: 'localhost', search: '' }, matchMedia: () => ({ matches: false }), crypto: webcrypto, setTimeout };
ctx.window = ctx; ctx.self = ctx;
vm.createContext(ctx);
vm.runInContext(source, ctx);
const FP = ctx.FP;
FP.OUTBOX_WAIT = [1, 1, 1, 1];

const memStore = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; }, raw: m }; };
const lead = () => ({ name: 'Max Muster', email: 'max@example.com', answers: { form: 'eckig' } });
// post() mit vorgegebenen Antworten: true = ok, Zahl = HTTP-Status, 0 = kein Netz
const fakePost = (script) => { const calls = []; const fn = (slug, l, keep) => { calls.push({ slug, cid: l.cid, keep }); const r = script.length ? script.shift() : true; return Promise.resolve(r === true ? { ok: true, status: 200 } : { ok: false, status: r }); }; fn.calls = calls; return fn; };

test('erfolgreicher Versand: einmal senden, mit Kennung und keepalive, Speicher danach leer', async () => {
  const store = memStore(), post = fakePost([true]), ob = FP.outbox(post, store), l = lead();
  assert.equal(await ob.submit('gehlen', l), true);
  assert.equal(post.calls.length, 1);
  assert.match(post.calls[0].cid, /^[0-9a-f]{32}$/);
  assert.equal(post.calls[0].keep, true);
  assert.equal(l.cid, undefined, 'das Original bleibt unverändert');
  assert.equal(ob.pending(), 0);
});

test('Netzfehler: erneut senden mit derselben Kennung, keepalive nur beim ersten Versuch', async () => {
  const store = memStore(), post = fakePost([0, 503, true]), ob = FP.outbox(post, store);
  assert.equal(await ob.submit('gehlen', lead()), true);
  assert.equal(post.calls.length, 3);
  assert.equal(new Set(post.calls.map((c) => c.cid)).size, 1);
  assert.deepEqual(post.calls.map((c) => c.keep), [true, false, false]);
  assert.equal(ob.pending(), 0);
});

test('dauerhaft kein Netz: Anfrage bleibt gespeichert und wird beim nächsten Besuch nachgereicht', async () => {
  const store = memStore(), down = fakePost([0, 0, 0, 0, 0, 0]);
  assert.equal(await FP.outbox(down, store).submit('gehlen', lead()), false);
  assert.equal(down.calls.length, 5);
  const saved = JSON.parse(store.raw.tt_outbox);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].lead.email, 'max@example.com');
  const up = fakePost([true]), later = FP.outbox(up, store);
  await later.flush();
  assert.equal(up.calls.length, 1);
  assert.equal(up.calls[0].cid, down.calls[0].cid, 'gleiche Kennung, der Server speichert sie nur einmal');
  assert.equal(up.calls[0].slug, 'gehlen');
  assert.equal(later.pending(), 0);
});

test('Server lehnt ab (400): nicht weiter drängen, aber für später aufheben', async () => {
  const store = memStore(), post = fakePost([400]), ob = FP.outbox(post, store);
  assert.equal(await ob.submit('gehlen', lead()), false);
  assert.equal(post.calls.length, 1);
  assert.equal(ob.pending(), 1);
});

test('429 und 408 gelten als vorübergehend', async () => {
  const post = fakePost([429, 408, true]);
  assert.equal(await FP.outbox(post, memStore()).submit('gehlen', lead()), true);
  assert.equal(post.calls.length, 3);
});

test('Einträge älter als 7 Tage werden verworfen', async () => {
  const store = memStore();
  store.setItem('tt_outbox', JSON.stringify([{ slug: 'alt', cid: 'a'.repeat(32), t: Date.now() - 8 * 864e5, lead: {} }, { slug: 'neu', cid: 'b'.repeat(32), t: Date.now() - 864e5, lead: {} }]));
  const post = fakePost([true]), ob = FP.outbox(post, store);
  await ob.flush();
  assert.deepEqual(post.calls.map((c) => c.slug), ['neu']);
  assert.equal(ob.pending(), 0);
});

test('Speicher voll oder gesperrt: Anfrage geht trotzdem raus', async () => {
  const broken = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('quota'); }, removeItem() { throw new Error('denied'); } };
  const post = fakePost([0, true]);
  assert.equal(await FP.outbox(post, broken).submit('gehlen', lead()), true);
  assert.equal(post.calls.length, 2);
});

test('mehrere offene Anfragen gleichzeitig: jede kommt einmal an', async () => {
  const store = memStore(), post = fakePost([0, 0, true, true, true]), ob = FP.outbox(post, store);
  const r = await Promise.all([ob.submit('a', lead()), ob.submit('b', lead())]);
  assert.deepEqual([...r], [true, true]);
  assert.equal(ob.pending(), 0);
  await ob.flush();
  assert.equal(new Set(post.calls.map((c) => c.cid)).size, 2);
});
