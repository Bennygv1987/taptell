// Bewegte Grafiken: jede Zeichnung liegt als SVG für den Funnel und als Bilder für die Mail vor, der Player gibt sie sicher aus
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { CF_ARTS, CF_GROUPS, CF_TONES, confirmOpts } from '../supabase/functions/_shared/automation-mail.mjs';
const rd = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('je Thema mindestens vier Motive, keine doppelten Namen', () => {
  assert.equal(new Set(CF_ARTS.map(a => a[0])).size, CF_ARTS.length);
  for (const [g, n] of CF_GROUPS) assert.ok(CF_ARTS.filter(a => a[2] === g).length >= 4, n);
  for (const a of CF_ARTS) assert.ok(CF_GROUPS.some(g => g[0] === a[2]), a[0]);
});
test('jede SVG-Datei ist vollständig, klein und nur für sich gestaltet', () => {
  for (const [k] of CF_ARTS) {
    const s = rd(`assets/grafik/${k}.svg`), css = /<style>([\s\S]*?)<\/style>/.exec(s)[1];
    assert.match(s, /^<svg xmlns/); assert.ok(s.length < 9000, k + ' ' + s.length); assert.doesNotMatch(s, /<script|on\w+=|https?:\/\/(?!www\.w3\.org)|undefined|NaN/);
    assert.match(css, /prefers-reduced-motion/);
    for (const [, sel] of css.replace(/@keyframes \w+\{(?:[^{}]*\{[^{}]*\})+\s*\}/g, '').replace(/@media[^{]*\{/g, '').matchAll(/([^{}]+)\{/g)) for (const x of sel.split(',')) assert.ok(x.trim().startsWith('.ttg-' + k), k + ': ' + x);
    for (const [, n] of css.matchAll(/\b(ttg\w+) \d/g)) assert.ok(css.includes('@keyframes ' + n + '{'), k + ' ' + n);
    for (const [, v] of css.matchAll(/var\((--[\w-]+)\)/g)) assert.ok(s.includes(v + ':'), k + ' ' + v);
  }
  assert.equal(readdirSync(new URL('../assets/grafik', import.meta.url)).length, CF_ARTS.length);
});
test('Mailbilder und Farbtöne passen zum Player', () => {
  for (const [k] of CF_ARTS) for (const [t, , hex] of CF_TONES) { for (const x of ['gif', 'png']) assert.ok(existsSync(new URL(`../assets/mail/cf-${k}-${t}.${x}`, import.meta.url)), k + t + x); assert.ok(rd('src/player.js').includes(`${t}:'${hex}'`), t); }
  assert.equal(confirmOpts({ pic: 'smileys' }, {}, 'feedback').pic, 'smileys');
});
