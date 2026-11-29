// Schrift-Proxy api/gf.js: Google-Schriften über taptell.de, ohne Besucher-IP an Google
import test from 'node:test';
import assert from 'node:assert/strict';

const CSS = "@font-face{font-family:'Onest';src:url(https://fonts.gstatic.com/s/onest/v8/abc-DEF_1.woff2) format('woff2');unicode-range:U+0000-00FF}";
let calls = [];
globalThis.fetch = async (u, o) => {
  calls.push({u, ua: o && o.headers && o.headers['User-Agent']});
  if (u.startsWith('https://fonts.googleapis.com/css2?family=Nope')) return new Response('bad', {status: 400});
  if (u.startsWith('https://fonts.googleapis.com/')) return new Response(CSS, {headers: {'Content-Type': 'text/css'}});
  if (u.startsWith('https://fonts.gstatic.com/')) return new Response(new Uint8Array([1, 2, 3]));
  throw new Error('unerwartet: ' + u);
};
const {default: handler} = await import('../api/gf.js');
const get = u => handler(new Request(u));

test('Stylesheet kommt über den Proxy, Schriftadressen zeigen auf /gf/s/', async () => {
  calls = [];
  const r = await get('https://taptell.de/api/gf?api=css2&family=Onest:wght@400;600&family=Inter+Tight&display=swap');
  const t = await r.text();
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /text\/css/);
  assert.match(r.headers.get('cache-control'), /s-maxage=86400/);
  assert.equal(r.headers.get('access-control-allow-origin'), '*');
  assert.ok(!t.includes('fonts.gstatic.com'));
  assert.match(t, /url\(\/gf\/s\/onest\/v8\/abc-DEF_1\.woff2\)/);
  const u = new URL(calls[0].u);
  assert.deepEqual(u.searchParams.getAll('family'), ['Onest:wght@400;600', 'Inter Tight']);
  assert.match(calls[0].ua, /Chrome/);
});

test('Schriftdatei wird dauerhaft gecacht ausgeliefert', async () => {
  const r = await get('https://taptell.de/api/gf?p=s/onest/v8/abc-DEF_1.woff2');
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('content-type'), 'font/woff2');
  assert.match(r.headers.get('cache-control'), /immutable/);
  assert.equal((await r.arrayBuffer()).byteLength, 3);
});

test('kein offener Proxy: fremde Pfade und Namen werden abgelehnt', async () => {
  calls = [];
  assert.equal((await get('https://taptell.de/api/gf?p=../etc/passwd')).status, 404);
  assert.equal((await get('https://taptell.de/api/gf?p=s/x/v1/a.js')).status, 404);
  assert.equal((await get('https://taptell.de/api/gf?p=https://evil.example/a.woff2')).status, 404);
  assert.equal((await get('https://taptell.de/api/gf?family=%3Cscript%3E')).status, 400);
  assert.equal((await get('https://taptell.de/api/gf')).status, 400);
  assert.equal(calls.length, 0);
  assert.equal((await get('https://taptell.de/api/gf?family=Nope')).status, 400);
});
