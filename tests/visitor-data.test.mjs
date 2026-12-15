// Besucherdaten: Gerät, ungefährer Ort (ohne IP), Zeit pro Seite
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import handler from '../api/ort.js';

const ctx = { document: { createElement: () => ({ style: {} }), head: { appendChild() {} }, querySelector: () => null }, navigator: { userAgent: '' }, location: { hostname: 'localhost', search: '' }, matchMedia: () => ({ matches: false }), calls: [] };
ctx.window = ctx; ctx.self = ctx;
ctx.fetch = (u) => { ctx.calls.push(u); return Promise.resolve({ ok: true, json: () => Promise.resolve({ city: 'Nürnberg', region: 'Bayern', country: 'DE', ip: '1.2.3.4' }) }); };
vm.createContext(ctx); vm.runInContext(readFileSync(new URL('../src/player.js', import.meta.url), 'utf8'), ctx);
const FP = ctx.FP, ua = (s) => ({ ...FP.uaInfo(s) });

test('Ort: nur Stadt, Region, Land, nie die IP, nie im Zwischenspeicher', async () => {
  const r = handler(new Request('https://taptell.de/api/ort', { headers: { 'x-forwarded-for': '1.2.3.4', 'x-real-ip': '1.2.3.4', 'x-vercel-ip-city': 'N%C3%BCrnberg', 'x-vercel-ip-country-region': 'BY', 'x-vercel-ip-country': 'DE' } }));
  const t = await r.text();
  assert.deepEqual(JSON.parse(t), { city: 'Nürnberg', region: 'Bayern', country: 'DE' });
  assert.ok(!t.includes('1.2.3.4'));
  assert.equal(r.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await handler(new Request('https://taptell.de/api/ort', { headers: { 'x-vercel-ip-city': '%E0%A4%A' } })).json(), {});
});

test('Ort wird nur abgefragt, wenn der Funnel es eingeschaltet hat, und nur einmal', async () => {
  const off = FP.placeFor({ settings: {} }, '/'); off.ask(); assert.equal(ctx.calls.length, 0); assert.equal(off.get(), null);
  const on = FP.placeFor({ settings: { geo: true } }, 'https://taptell.de/'); on.ask(); on.ask();
  await new Promise((r) => setTimeout(r, 5));
  assert.deepEqual([...ctx.calls], ['https://taptell.de/api/ort']);
  assert.deepEqual({ ...on.get() }, { city: 'Nürnberg', region: 'Bayern', country: 'DE' });
});

test('Gerät und Browser aus der Browser-Kennung', () => {
  assert.equal(FP.uaInfo(''), null);
  assert.deepEqual(ua('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile/15E148 Safari/604.1'), { dev: 'Handy', os: 'iPhone', br: 'Safari' });
  assert.deepEqual(ua('Mozilla/5.0 (Linux; Android 15; SM-S921B) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36'), { dev: 'Handy', os: 'Android', br: 'Chrome' });
  assert.deepEqual(ua('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/22B83 Instagram 360.0'), { dev: 'Handy', os: 'iPhone', br: 'Instagram-App' });
  assert.deepEqual(ua('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36 Edg/131.0'), { dev: 'Desktop', os: 'Windows', br: 'Edge' });
});
