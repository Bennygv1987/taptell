// Startseite api/home.js: liefert die im Dashboard gewählte Variante Neu, A oder B
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';

let mode = 'b', calls = [], hero = null, neuWeg = false;
globalThis.fetch = async (u) => {
  u = String(u); calls.push(u);
  if (u.endsWith('/rpc/site_settings')) {
    if (mode === 'down') throw new Error('offline');
    if (mode === 'missing') return new Response('{"message":"not found"}', {status: 404});
    return new Response(JSON.stringify({landing: mode, hero}));
  }
  if (u.endsWith('/landing/index-b.html')) return mode === 'b-missing' ? new Response('', {status: 404}) : new Response('<h1>B</h1>');
  if (u.endsWith('/landing/index-neu.html')) return neuWeg ? new Response('', {status: 404}) : new Response('<h1 id="heroT">N</h1><p class="ld" id="heroL">n</p>');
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

test('Variante A, wenn gewählt', async () => {
  mode = 'a';
  assert.equal((await get()).h, '<h1>A</h1>');
});

test('Neu: gewählt, bei Supabase-Ausfall und als Ersatz', async () => {
  for (const m of ['neu', 'down', 'missing']) { mode = m; const {r, h} = await get(); assert.match(h, />N</); assert.equal(r.headers.get('x-tt-landing'), 'neu'); }
});

test('Neu: eigene Headline bricht nach dem ersten Satz um, fehlt die Datei, kommt A', async () => {
  mode = 'neu'; hero = {h1: 'Eins. Zwei <b>', lead: 'Unterzeile'};
  assert.equal((await get()).h, '<h1 id="heroT">Eins.<br>Zwei &lt;b&gt;</h1><p class="ld" id="heroL">Unterzeile</p>');
  hero = null; neuWeg = true; assert.equal((await get()).h, '<h1>A</h1>'); neuWeg = false;
});

test('Neue Startseite: Formular, Rechtliches, Sprungziele und Bilder vollständig, nichts direkt von Google', () => {
  const R = new URL('..', import.meta.url).pathname, s = readFileSync(R + 'landing/index-neu.html', 'utf8');
  for (const id of ['heroT', 'heroL', 'dmForm', 'vorteile', 'funktionen', 'dashboard', 'faq', 'konfigurator', 'bewerbung', 'feedback', 'ablauf']) assert.equal(s.split(`id="${id}"`).length, 2, id);
  for (const h of ['/impressum', '/datenschutz', '/immersive-funnels', '/mitarbeiter-gewinnen', '/fuer/handwerk']) assert.ok(s.includes(`href="${h}"`), h);
  for (const [, p] of s.matchAll(/(?:src|href)="(\/assets\/[^"$]+)"/g)) assert.ok(existsSync(R + p.slice(1)), p);
  for (const [, l] of s.matchAll(/\['([kbz]\d)',/g)) assert.ok(existsSync(`${R}assets/start/${l}.webp`), l);
  assert.doesNotMatch(s, /rel="stylesheet" href="https/); assert.match(s, /p_slug:DEMO_SLUG/);
});
