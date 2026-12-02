// Stockfotos api/stock.js: Pixabay-Suche über taptell.de, Schlüssel bleibt auf dem Server
import test from 'node:test';
import assert from 'node:assert/strict';

let calls = [];
const HIT = {id: 42, imageWidth: 4000, imageHeight: 2667, webformatURL: 'https://pixabay.com/get/abc_640.jpg', webformatWidth: 640, webformatHeight: 427,
  largeImageURL: 'https://pixabay.com/get/abc_1280.jpg', tags: 'tisch, holz', user: 'Anna', pageURL: 'https://pixabay.com/photos/tisch-42/'};
globalThis.fetch = async (u) => {
  calls.push(String(u));
  if (String(u).startsWith('https://pixabay.com/api/')) {
    const p = new URL(u).searchParams;
    if (p.get('q') === 'voll') return new Response('API rate limit exceeded', {status: 429});
    if (p.get('id') === '7') return new Response(JSON.stringify({totalHits: 1, hits: [{...HIT, largeImageURL: 'https://evil.example/x.jpg', webformatURL: ''}]}));
    return new Response(JSON.stringify({total: 9000, totalHits: 500, hits: [HIT]}));
  }
  if (String(u) === HIT.largeImageURL) return new Response(new Uint8Array([255, 216, 255]), {headers: {'Content-Type': 'image/jpeg'}});
  throw new Error('unerwartet: ' + u);
};
process.env.PIXABAY_API_KEY = 'test-key';
const {default: handler} = await import('../api/stock.js');
const get = (u, h = {}) => handler(new Request(u, {headers: h}));

test('Suche liefert gekürzte Treffer, nur Fotos, deutsch, 24 Stunden im CDN', async () => {
  calls = [];
  const r = await get('https://taptell.de/api/stock?q=Holztisch&orientation=horizontal&page=2');
  const d = await r.json();
  assert.equal(r.status, 200);
  assert.match(r.headers.get('cache-control'), /s-maxage=86400/);
  assert.deepEqual(d.hits[0], {id: 42, w: 4000, h: 2667, thumb: HIT.webformatURL, tw: 640, th: 427, tags: 'tisch, holz', user: 'Anna', page: HIT.pageURL});
  assert.equal(d.total, 500);
  const p = new URL(calls[0]).searchParams;
  assert.equal(p.get('key'), 'test-key');
  assert.equal(p.get('image_type'), 'photo');
  assert.equal(p.get('lang'), 'de');
  assert.equal(p.get('safesearch'), 'true');
  assert.equal(p.get('orientation'), 'horizontal');
  assert.equal(p.get('page'), '2');
  assert.ok(!JSON.stringify(d).includes('test-key'), 'Schlüssel darf nie in der Antwort stehen');
});

test('Unbekannte Ausrichtung wird ignoriert, leere Suche abgelehnt', async () => {
  calls = [];
  await get('https://taptell.de/api/stock?q=team&orientation=quer');
  assert.equal(new URL(calls[0]).searchParams.get('orientation'), null);
  assert.equal((await get('https://taptell.de/api/stock?q=%20')).status, 400);
});

test('Download liefert das Bild selbst aus, damit es in die Mediathek kopiert werden kann', async () => {
  const r = await get('https://taptell.de/api/stock?dl=42');
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('content-type'), 'image/jpeg');
  assert.deepEqual([...new Uint8Array(await r.arrayBuffer())], [255, 216, 255]);
});

test('Download lädt nur von Pixabay und nimmt nur Zahlen als ID', async () => {
  assert.equal((await get('https://taptell.de/api/stock?dl=7')).status, 404);
  assert.equal((await get('https://taptell.de/api/stock?dl=../etc')).status, 400);
});

test('Fremde Seiten werden abgewiesen, das eigene Dashboard nicht', async () => {
  assert.equal((await get('https://taptell.de/api/stock?q=tisch', {'sec-fetch-site': 'cross-site'})).status, 403);
  assert.equal((await get('https://taptell.de/api/stock?q=tisch', {'sec-fetch-site': 'same-origin'})).status, 200);
});

test('Zu viele Suchen ergeben eine verständliche Meldung', async () => {
  const r = await get('https://taptell.de/api/stock?q=voll');
  assert.equal(r.status, 429);
  assert.match((await r.json()).error, /Minute/);
});

test('Ohne Schlüssel kommt ein klarer Einrichtungshinweis', async () => {
  delete process.env.PIXABAY_API_KEY;
  const r = await get('https://taptell.de/api/stock?q=tisch');
  const d = await r.json();
  assert.equal(r.status, 503);
  assert.equal(d.setup, true);
  assert.match(d.error, /PIXABAY_API_KEY/);
  process.env.PIXABAY_API_KEY = 'test-key';
});
