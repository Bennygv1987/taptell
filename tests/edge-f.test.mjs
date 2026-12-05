// Edge-Funktion api/f.js: Funnel kommt mit Daten in einer Antwort, Bilder werden herausgelöst
import test from 'node:test';
import assert from 'node:assert/strict';

const png = 'data:image/png;base64,' + Buffer.alloc(6000, 7).toString('base64');
const tiny = 'data:image/png;base64,' + Buffer.alloc(30, 1).toString('base64');
/* animierte WebP: RIFF…WEBP, VP8X-Block mit gesetztem Animations-Bit */
const webpHead = (anim) => { const b = Buffer.alloc(5000, 3); b.write('RIFF', 0); b.write('WEBP', 8); b.write('VP8X', 12); b[20] = anim ? 0x12 : 0x10; return b; };
const animWebp = 'data:image/webp;base64,' + webpHead(true).toString('base64');
const stillWebp = 'data:image/webp;base64,' + webpHead(false).toString('base64');
const FUNNEL = {id: 'f1', name: 'Tisch <Konfigurator>', theme: {bg: '#fafafa', logoImg: png},
  pages: [{id: 'p1', blocks: [{type: 'image', props: {src: png}}, {type: 'text', props: {text: '</script><b>x</b>', icon: tiny}}, {type: 'image', props: {src: animWebp}}, {type: 'image', props: {src: stillWebp}}]}]};

let calls = [], mode = 'ok';
globalThis.fetch = async (u, o) => {
  calls.push({u, body: JSON.parse(o.body)});
  if (mode === 'down') throw new Error('offline');
  if (u.endsWith('/rpc/resolve_domain')) return new Response(JSON.stringify('kunde-funnel'));
  if (mode === 'missing') return new Response('null');
  return new Response(JSON.stringify(FUNNEL));
};
const {default: handler} = await import('../api/f.js');
const get = u => handler(new Request(u));

test('liefert Funnel samt Daten und schreibt den Titel', async () => {
  calls = []; mode = 'ok';
  const r = await get('https://taptell.de/api/f?slug=tisch');
  const h = await r.text();
  assert.equal(r.status, 200);
  assert.match(r.headers.get('cache-control'), /s-maxage=30, stale-while-revalidate/);
  assert.match(h, /<title>Tisch &lt;Konfigurator&gt;<\/title>/);
  assert.match(h, /window\.__TT_SLUG="tisch";window\.__TT_F=\{/);
  assert.ok(!h.includes('Lädt …'), 'kein Lade-Text, wenn Daten da sind');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].body.p_slug, 'tisch');
});

test('Skript-Tags im Inhalt können das HTML nicht aufbrechen', async () => {
  mode = 'ok';
  const h = await (await get('https://taptell.de/api/f?slug=tisch')).text();
  const data = h.slice(h.indexOf('window.__TT_F='), h.indexOf(';</script>', h.indexOf('window.__TT_F=')));
  assert.ok(!/<\/script/i.test(data));
  assert.match(data, /\\u003c\/script>/);
});

test('große eingebettete Bilder werden zu eigenen Adressen, kleine bleiben', async () => {
  mode = 'ok';
  const h = await (await get('https://taptell.de/api/f?slug=tisch')).text();
  assert.ok(!h.includes(png.slice(0, 200)), 'großes Bild nicht mehr im HTML');
  assert.ok(h.includes(tiny), 'kleines Bild bleibt eingebettet');
  const m = h.match(/https:\/\/taptell\.de\/i\/tisch\/([0-9a-f]{16})\.png/);
  assert.ok(m, 'Bildadresse im HTML');
  /* Vorladen mit denselben optimierten Adressen wie im Player (Vercel-Bild-CDN) */
  assert.match(h, /<link rel="preload" as="image" href="\/_vercel\/image\?url=https%3A%2F%2Ftaptell\.de%2Fi%2Ftisch%2F[0-9a-f]{16}\.png&amp;w=1920&amp;q=75" imagesrcset="[^"]+ 128w, /);
  assert.match(h, /window\.__TT_IO=1;/);
  assert.match(h, /<link rel="preload" as="font" type="font\/woff2" href="\/assets\/fonts\/inter-latin-var\.woff2" crossorigin>/);
  const img = await get(m[0]);
  assert.equal(img.status, 200);
  assert.equal(img.headers.get('content-type'), 'image/png');
  assert.match(img.headers.get('cache-control'), /immutable/);
  assert.equal(Buffer.from(await img.arrayBuffer()).length, 6000);
});

test('Supabase nicht erreichbar: normale Seite, Browser lädt selbst', async () => {
  mode = 'down';
  const r = await get('https://taptell.de/api/f?slug=tisch');
  const h = await r.text();
  assert.equal(r.status, 200);
  assert.ok(h.includes('Lädt …'));
  assert.ok(!h.includes('window.__TT_F='));
  assert.match(r.headers.get('cache-control'), /s-maxage=5\b/);
});

test('Bild auch über die Pfad-Adresse /i/<funnel>/<datei>', async () => {
  mode = 'ok';
  const h = await (await get('https://taptell.de/api/f?slug=tisch')).text();
  const m = h.match(/https:\/\/taptell\.de\/i\/tisch\/[0-9a-f]{16}\.png/);
  const r = await get(m[0]);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('content-type'), 'image/png');
});

test('lokal kein Bild-CDN (gibt es nur auf Vercel)', async () => {
  mode = 'ok';
  const h = await (await get('http://localhost:8097/api/f?slug=tisch')).text();
  assert.ok(!h.includes('window.__TT_IO=1'));
});

test('ungültige Adresse und unbekanntes Bild', async () => {
  mode = 'ok';
  assert.ok(!(await (await get('https://taptell.de/api/f?slug=..%2Fx')).text()).includes('__TT_F='));
  assert.equal((await get('https://taptell.de/api/f?s=tisch&img=zz')).status, 404);
  assert.equal((await get('https://taptell.de/api/f?s=tisch&img=0000000000000000.png')).status, 404);
});

test('eigene Domain wird über den Hostnamen aufgelöst', async () => {
  calls = []; mode = 'ok';
  const h = await (await get('https://konfigurator.kunde.de/api/f')).text();
  assert.equal(calls[0].u.split('/rpc/')[1], 'resolve_domain');
  assert.match(h, /window\.__TT_SLUG="kunde-funnel"/);
});

test('animierte WebP bekommt eigenen Namen, läuft am Bild-CDN vorbei und wird ausgeliefert', async () => {
  mode = 'ok';
  const h = await (await get('https://taptell.de/api/f?slug=tisch')).text();
  const a = h.match(/https:\/\/taptell\.de\/i\/tisch\/[0-9a-f]{16}-a\.webp/);
  assert.ok(a, 'animierte WebP mit -a im Namen');
  assert.equal(h.match(/\/i\/tisch\/[0-9a-f]{16}\.webp/g).length >= 1, true, 'stehende WebP ohne -a');
  assert.ok(!h.includes(encodeURIComponent(a[0])), 'animierte WebP nie über /_vercel/image');
  for (const u of [a[0], a[0].replace('https://taptell.de/i/tisch/', 'https://taptell.de/api/f?s=tisch&img=')]) {
    const r = await get(u);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('content-type'), 'image/webp');
    assert.equal(Buffer.from(await r.arrayBuffer()).length, 5000);
  }
});

test('eigene Domain zeigt nur den eigenen Funnel, andere Pfade gehen zurück zur Startseite', async () => {
  calls = []; mode = 'ok';
  const r = await get('https://konfigurator.kunde.de/api/f?slug=anderer-kunde&utm_source=x');
  assert.equal(r.status, 302);
  assert.equal(r.headers.get('location'), '/?utm_source=x');
  assert.ok(!calls.some(c => c.body.p_slug === 'anderer-kunde'), 'fremder Funnel wird gar nicht erst geladen');
  const ok = await get('https://konfigurator.kunde.de/api/f?slug=kunde-funnel');
  assert.equal(ok.status, 200);
  assert.match(await ok.text(), /window\.__TT_SLUG="kunde-funnel"/);
});

test('taptell.de liefert weiter jeden Funnel über den Pfad', async () => {
  calls = []; mode = 'ok';
  const h = await (await get('https://taptell.de/api/f?slug=gehlen')).text();
  assert.match(h, /window\.__TT_SLUG="gehlen"/);
  assert.ok(!calls.some(c => c.u.endsWith('/rpc/resolve_domain')), 'kein Domain-Nachschlagen auf taptell.de');
});
