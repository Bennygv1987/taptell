// Google-Jobsuche: nur vollständige, bestätigte, gültige Stellen und nur auf der einen gültigen Adresse
import test from 'node:test';
import assert from 'node:assert/strict';
import {jobLd, jobLive, jobKey, jobMissing} from '../api/_job.js';

const J = {on: true, sure: true, title: 'Tischler (m/w/d)', org: 'Muster GmbH', zip: '41515', city: 'Grevenbroich', type: ['FULL_TIME', 'PART_TIME'], min: '2.800', max: '3.600', unit: 'MONTH', posted: '2026-12-01', until: '2099-01-31',
  desc: 'Du baust Möbel nach Maß und montierst sie beim Kunden.\n\n- Unbefristet\n- 30 Tage Urlaub <b>\n\nMelde dich einfach, wir freuen uns auf dich.'};
let F = {id: 'f1', name: 'Tischler', theme: {}, settings: {job: J}, pages: [{id: 'p', blocks: []}]};
globalThis.fetch = async (u) => new Response(JSON.stringify(u.endsWith('/rpc/resolve_domain') ? 'tischler' : F));
const {default: handler} = await import('../api/f.js');
const get = async (u) => (await handler(new Request(u))).text();
const ld = (h) => { const m = h.match(/<script type="application\/ld\+json">(.*?)<\/script>/); return m && JSON.parse(m[1]); };

test('Pflichtangaben, Gehalt und Liste', () => {
  const o = jobLd(F, 'https://taptell.de/tischler');
  assert.equal(o.title, 'Tischler'); assert.deepEqual(o.employmentType, ['FULL_TIME', 'PART_TIME']);
  assert.deepEqual([o.baseSalary.value.minValue, o.baseSalary.value.maxValue], [2800, 3600]);
  assert.match(o.description, /<ul><li>Unbefristet<\/li><li>30 Tage Urlaub &lt;b&gt;<\/li><\/ul>/);
  assert.equal(o.validThrough, '2099-01-31T23:59');
});
test('ohne Bestätigung, unvollständig oder abgelaufen: nichts', () => {
  for (const x of [{sure: false}, {on: false}, {zip: ''}, {desc: 'kurz'}, {until: '2020-01-01'}]) assert.equal(jobLive({...J, ...x}), false);
  assert.deepEqual(jobMissing(J), []);
});
test('gleiche Stelle wird erkannt', () => {
  assert.equal(jobKey(J), jobKey({...J, title: 'tischler (w/m/d)', org: 'Muster  GmbH'}));
  assert.notEqual(jobKey(J), jobKey({...J, zip: '50667'}));
});
test('markiert nur auf der gültigen Adresse', async () => {
  const h = await get('https://taptell.de/api/f?slug=tischler');
  assert.equal(ld(h).url, 'https://taptell.de/tischler'); assert.match(h, /rel="canonical" href="https:\/\/taptell\.de\/tischler"/);
  F = {...F, settings: {job: J, domain: {hostname: 'jobs.muster.de', status: 'active'}}};
  const a = await get('https://taptell.de/api/f?slug=tischler'), b = await get('https://jobs.muster.de/api/f?slug=tischler');
  assert.equal(ld(a), null); assert.match(a, /canonical" href="https:\/\/jobs\.muster\.de\/"/); assert.equal(ld(b).url, 'https://jobs.muster.de/');
  F = {...F, settings: {}};
  assert.ok(!/canonical|ld\+json/.test(await get('https://taptell.de/api/f?slug=tischler')));
});
