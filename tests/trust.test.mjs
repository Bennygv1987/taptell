// Vertrauens-Elemente: Bewertungs-Abzeichen mit Logo, Kundenstimmen, Siegel, Ansprechpartner, Zahlen
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { document: { createElement: () => ({ style: {} }), head: { appendChild() {} }, querySelector: () => null }, navigator: { userAgent: '' }, location: { hostname: 'localhost', search: '' }, matchMedia: () => ({ matches: false }) };
ctx.window = ctx; ctx.self = ctx; vm.createContext(ctx);
for (const f of ['player', 'templates']) vm.runInContext(readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8'), ctx);
const FP = ctx.FP, DEF = ctx.FS_T.DEF;
const html = (type, props) => FP.renderPage({ id: 'f', name: 'T', theme: {}, settings: {}, pages: [{ id: 'a', name: 'a', blocks: [{ id: 'x', type, props }] }, { id: 'b', name: 'b', blocks: [] }] }, 0, { answers: {} });

test('Bewertungs-Abzeichen: alte Einstellungen wie bisher, ohne Logo', () => {
  const h = html('reviews', { score: 4.9, count: 127, source: 'Google', variant: '' });
  assert.match(h, /127 Bewertungen auf Google/); assert.match(h, /<b>4,9<\/b>/); assert.doesNotMatch(h, /class="rl"/);
});
test('Nur Google-Logo und Sterne, ohne Anzahl und Note', () => {
  const h = html('reviews', { score: 5, logo: 'google', rcMode: 'none', showScore: false, source: 'Google' });
  assert.match(h, /class="rl"><svg class="bi-g"/); assert.doesNotMatch(h, /Bewertungen|class="rc"|<b>5,0/);
  assert.match(html('reviews', { logo: 'google', rcMode: 'src', source: 'Google' }), /Google-Bewertungen/);
  assert.doesNotMatch(html('reviews', { url: 'javascript:alert(1)' }), /href="javascript/);
});
test('Kundenstimmen, Siegel, Ansprechpartner und Zahlen', () => {
  const v = html('voices', DEF.voices());
  assert.equal((v.match(/class="fp-testi"/g) || []).length, 3); assert.match(v, /fp-voices vo-sw/);
  assert.doesNotMatch(html('voices', { items: [{ quote: 'a', name: 'b' }] }), /fp-voices vo-sw/);
  assert.doesNotMatch(html('voices', { items: [{ quote: '<img src=x onerror=1>', name: '<b>x' }] }), /<img src=x|<b>x/);
  assert.equal((html('seals', DEF.seals()).match(/class="fp-seal"/g) || []).length, 4);
  const p = html('person', { name: 'Max Muster', phone: '0911 / 123-45', mail: 'a@b.de' });
  assert.match(p, /href="tel:091112345"/); assert.match(p, /mailto:a@b\.de/); assert.doesNotMatch(p, /WhatsApp/);
  assert.equal((html('facts', DEF.facts()).match(/<b>/g) || []).length, 3);
});

test('Bewertungs-Abzeichen: Größe und Abrundung einstellbar, ohne Angabe unverändert', () => {
  assert.doesNotMatch(html('reviews', { variant: 'pill' }), /--rk|--rr/);
  assert.match(html('reviews', { variant: 'pill', rvSize: 70, rvRad: 0 }), /class="fp-rev rv-pill" style="--rk:0\.7;--rr:0px"/);
  assert.match(html('reviews', { rvSize: 5 }), /--rk:0\.5;/);
  assert.doesNotMatch(html('reviews', { rvRad: 'x"onload' }), /onload/);
});
