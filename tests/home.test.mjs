// Startseite api/home.js: liefert die im Dashboard gewählte Variante A oder B
import test from 'node:test';
import assert from 'node:assert/strict';

let mode = 'b', calls = [];
globalThis.fetch = async (u) => {
  u = String(u); calls.push(u);
  if (u.endsWith('/rpc/site_settings')) {
    if (mode === 'down') throw new Error('offline');
    if (mode === 'missing') return new Response('{"message":"not found"}', {status: 404});
    return new Response(JSON.stringify({landing: mode}));
  }
  if (u.endsWith('/landing/index-b.html')) return mode === 'b-missing' ? new Response('', {status: 404}) : new Response('<h1>B</h1>');
  if (u.endsWith('/landing/index.html')) return new Response('<h1>A</h1>');
  throw new Error('unerwartet: ' + u);
};
const {default: handler} = await import('../api/home.js');
const get = async () => { const r = await handler(new Request('https://taptell.de/')); return {r, h: await r.text()}; };

test('Variante B, wenn im Dashboard gewählt', async () => {
  mode = 'b'; calls = [];
  const {r, h} = await get();
  assert.equal(h, '<h1>B</h1>');
  assert.equal(r.headers.get('x-tt-landing'), 'b');
  assert.match(r.headers.get('cache-control'), /s-maxage=60/);
  assert.ok(calls.some(u => u === 'https://taptell.de/landing/index-b.html'));
});

test('Variante A als Standard', async () => {
  mode = 'a';
  assert.equal((await get()).h, '<h1>A</h1>');
});

test('Supabase aus oder Funktion fehlt: Variante A', async () => {
  for (const m of ['down', 'missing']) { mode = m; assert.equal((await get()).h, '<h1>A</h1>'); }
});
