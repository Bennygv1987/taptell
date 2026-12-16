// Veröffentlichen ohne Wartezeit: CDN-Marken (api/f.js) und gezieltes Löschen (api/frisch.js)
import test from 'node:test';
import assert from 'node:assert/strict';

let calls = [], rows = [{id: 'f1', slug: 'tisch'}], purged = [];
globalThis.fetch = async (u, o) => {
  calls.push({u, h: o.headers});
  if (u.includes('/rpc/get_public_funnel')) return new Response(JSON.stringify(JSON.parse(o.body).p_slug === 'weg' ? null : {id: 'f1', name: 'T', theme: {}, pages: []}));
  return new Response(JSON.stringify(rows));
};
const ctx = Symbol.for('@vercel/request-context');
const withCdn = () => { globalThis[ctx] = {get: () => ({purge: {dangerouslyDeleteByTag: async t => { purged.push(t); }}})}; };
const {default: page} = await import('../api/f.js');
const {default: frisch} = await import('../api/frisch.js');
const TOKEN = 'Bearer ' + 'x'.repeat(40);
const post = (body, auth = TOKEN) => frisch(new Request('https://taptell.de/api/frisch', {method: 'POST', headers: auth ? {authorization: auth} : {}, body: JSON.stringify(body)}));

test('Funnel-Seiten tragen die Marken für Kennung und Adresse', async () => {
  const r = await page(new Request('https://taptell.de/api/f?slug=tisch'));
  assert.equal(r.headers.get('vercel-cache-tag'), 'fn-f1,fs-tisch');
  const weg = await page(new Request('https://taptell.de/api/f?slug=weg'));
  assert.equal(weg.headers.get('vercel-cache-tag'), 'fs-weg');
});

test('löscht genau diesen Funnel, geprüft mit dem Token des Kontos', async () => {
  withCdn(); calls = []; purged = [];
  const r = await post({id: 'f1'});
  assert.deepEqual(await r.json(), {ok: true});
  assert.deepEqual(purged, [['fn-f1', 'fs-tisch']]);
  assert.equal(calls[0].h.Authorization, TOKEN);
});

test('ohne Anmeldung, ohne Zugriff oder mit falscher Kennung passiert nichts', async () => {
  withCdn(); purged = []; calls = [];
  assert.equal((await post({id: 'f1'}, '')).status, 400);
  assert.equal((await post({id: 'f1&select=*'})).status, 400);
  assert.equal(calls.length, 0);
  rows = []; assert.equal((await post({id: 'f1'})).status, 403); rows = [{id: 'f1', slug: 'tisch'}];
  assert.equal((await frisch(new Request('https://taptell.de/api/frisch'))).status, 405);
  assert.deepEqual(purged, []);
});

test('ohne CDN-Schnittstelle ehrliche Antwort statt Erfolg', async () => {
  delete globalThis[ctx];
  assert.equal((await (await post({id: 'f1'})).json()).ok, false);
});
