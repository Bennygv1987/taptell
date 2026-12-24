import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const FP = vm.runInNewContext(readFileSync('src/player.js', 'utf8') + '\nwindow', { window: {} }).FP;
const opt = (id, sc) => ({ id, label: id, sc });
const f = (extra = {}) => ({
  theme: {}, settings: { scene: { id: 'solar', roof: 'dach', use: 'kwh', batt: 'sp', car: 'auto', per: 400 } }, ...extra,
  pages: [
    { id: 'p0', sc: 'start', blocks: [] },
    { id: 'p1', sc: 'roof', blocks: [{ id: 'd', type: 'choice', props: { key: 'dach', options: [opt('s', 'sattel'), opt('f', 'flach')] } }] },
    { id: 'p2', sc: 'use', blocks: [{ id: 'k', type: 'slider', props: { key: 'kwh', min: 2000, max: 8000, def: 4400 } }] },
    { id: 'p3', sc: 'batt', blocks: [{ id: 'b', type: 'choice', props: { key: 'sp', options: [opt('ja', 'ja'), opt('nein')] } }] },
    { id: 'p4', sc: 'car', blocks: [{ id: 'c', type: 'choice', props: { key: 'auto', options: [opt('ja', 'ja'), opt('nein')] } }] },
    { id: 'p5', sc: 'end', blocks: [] },
    { id: 'p6', blocks: [] }
  ]
});

test('Szene folgt den Antworten', () => {
  const x = f(), s = (i, a) => FP.scState(x, i, a);
  assert.equal(s(1, { dach: 'f' }).roof, 'flach'); assert.equal(s(1, {}).p, 0);
  assert.equal(s(2, { kwh: 2000 }).p, 5); assert.equal(s(2, { kwh: 8000 }).p, 20); assert.equal(s(2, { kwh: 99999 }).p, 20); assert.equal(s(2, {}).p, 11);
  assert.deepEqual([s(3, { sp: 'ja' }).b, s(3, { sp: 'ja' }).l, s(3, { sp: 'nein' }).l, s(3, {}).n], [1, 1, 0, 1]);
  assert.equal(s(3, { auto: 'ja' }).c, 0); assert.equal(s(4, { auto: 'ja' }).c, 1); assert.equal(s(5, { sp: 'ja' }).n, 0);
});

test('Nur Seiten mit Szene zeigen sie, abends mit hellem Text', () => {
  const x = f();
  assert.match(FP.renderPage(x, 2, {}), /data-sc="solar"[\s\S]*data-scn>11</);
  assert.doesNotMatch(FP.renderPage(x, 2, {}), /sc-n/); assert.match(FP.renderPage(x, 3, {}), /class="fp has-sc sc-n[\s\S]*--tx:#fff/);
  assert.doesNotMatch(FP.renderPage(x, 6, {}), /has-sc/);
  assert.doesNotMatch(FP.renderPage(f({ settings: {} }), 2, {}), /has-sc/);
  assert.doesNotMatch(FP.renderPage(x, 2, { edit: true }), /<canvas/);
});

test('Alle Bilder der Szene liegen bereit', () => {
  const dir = 'assets/scenes/solar/', two = i => String(i).padStart(2, '0'), miss = [];
  const need = ['bd', 'bn', 'cd', 'cn', 'cl', 'w1', 'w2', 'w1h', 'w2h', 'sh', 'shn', 'ray', 's-start', 's-roof', 's-use', 's-batt', 's-car', 's-night'];
  for (const r of ['sattel', 'pult', 'flach']) {
    for (let i = 0; i <= 20; i++) { need.push(`d-${r}-${two(i)}`, `ld-${r}-${two(i)}`); if (i >= 5) need.push(`n-${r}-${two(i)}`); }
    for (let i = 0; i < 3; i++) need.push(`l-${r}-${i}`);
  }
  /* Zusatzteile: Haustypen, Tür, Schlüssel, Wärmepumpe, Bewohner, Gerüst */
  for (const r of ['sattel', 'pult', 'flach']) for (let i = 0; i < 4; i++) need.push(`nb-${r}-${i}`);
  for (const h of ['mfh', 'halle']) for (const x of ['0', '1', 'n', 'l']) need.push(`h-${h}-${x}`);
  need.push('t1', 't2', 't3', 't4', 'wd', 'wn', 'fd', 'fn', 'key');
  for (const p of ['p0', 'p1', 'p2', 'p3', 'p4', 'hund', 'g0', 'g1', 'g2']) need.push(p + '-0', p + '-1');
  for (const n of need) if (/^(nb|t\d|p\d|hund|g\d|w[dn]$)/.test(n)) assert.equal(FP.SC.solar.pts.box[n]?.length, 4, 'Lage fehlt: ' + n);
  need.forEach(n => { if (!existsSync(dir + n + '.webp')) miss.push(n); });
  assert.deepEqual(miss, []);
  assert.equal(readdirSync(dir).filter(n => n.endsWith('.webp')).length, need.length);
});

test('Standbild zeigt schon den richtigen Himmel', () => {
  const x = f(), start = FP.renderPage(x, 0, {}), abend = FP.renderPage(x, 3, {});
  assert.match(start, /<i class="b" style="opacity:1\.000"/); assert.match(abend, /<i class="c" style="opacity:1\.000"/);
  assert.equal(FP.scTop(FP.scState(x, 3, {})), '#0f1533'); assert.equal(FP.scTop(FP.scState(x, 1, {})), '#b9cef5');
});

/* Die Vorlage: Jede Frage hat ihre eigene Reaktion, Kurzwege für Mieter, Mehrfamilienhaus und Gewerbe */
const T = vm.runInNewContext(readFileSync('src/templates.js', 'utf8') + '\nwindow', { window: { FP }, FP }).FS_T.newFunnel('solar-3d');
const page = n => T.pages.findIndex(p => p.name === n), q = k => FP.allBlocks(T).find(b => b.props.key === k);
const ans = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' && q(k).type === 'choice' ? q(k).props.options[v].id : v]));
const at = (n, o) => FP.scState(T, page(n), ans(o));

test('Solar-Vorlage: jede Antwort ändert das Bild', () => {
  for (const p of T.pages) for (const b of p.blocks.filter(b => b.type === 'choice')) {
    const base = JSON.stringify(FP.scState(T, T.pages.indexOf(p), {})), seen = b.props.options.map(o => JSON.stringify(FP.scState(T, T.pages.indexOf(p), { [b.props.key]: o.id })));
    assert.ok(p.sc, p.name + ' ohne Szene'); assert.ok(new Set([base, ...seen]).size >= Math.min(3, b.props.options.length) - (p.name === 'Speicher' ? 1 : 0), p.name);
  }
  assert.equal(at('Haustyp', { haustyp: 2 }).h, 'mfh'); assert.deepEqual([at('Eigentum', {}).y, at('Eigentum', { eigentum: 0 }).y, at('Eigentum', { eigentum: 2 }).y], ['a', 'in', 'weg']);
  assert.deepEqual([2000, 2800, 4400, 8000].map(v => at('Verbrauch', { verbrauch: v }).m), [1, 2, 4, 6]);
  assert.deepEqual([at('Zeitpunkt', { zeitpunkt: 0, verbrauch: 4400 }).g, at('Zeitpunkt', { zeitpunkt: 1 }).p, at('Zeitpunkt', { zeitpunkt: 2 }).g], [3, 0, 0]);
});

test('Solar-Vorlage: Wege und Pflichtfelder', () => {
  const id = n => T.pages[page(n)].id, own = T.pages[page('Eigentum')], when = T.pages[page('Zeitpunkt')];
  assert.equal(FP.routeOf(T, own, ans({ haustyp: 0, eigentum: 0 })), null); assert.equal(FP.routeOf(T, own, ans({ haustyp: 0, eigentum: 2 })), id('Zur Miete')); assert.equal(FP.routeOf(T, own, ans({ haustyp: 2, eigentum: 2 })), id('Zur Miete'));
  assert.equal(FP.routeOf(T, own, ans({ haustyp: 3, eigentum: 0 })), id('Zeitpunkt')); assert.equal(FP.routeOf(T, when, ans({ haustyp: 3, zeitpunkt: 0 })), id('Kontakt')); assert.equal(FP.routeOf(T, when, ans({ haustyp: 1, zeitpunkt: 0 })), null);
  const mi = page('Zur Miete'); assert.equal(FP.isEnd(T, mi), false); assert.ok(!T.pages[mi].submitOnEnter && T.pages[mi].blocks.at(-1).props.action === 'page'); /* Mieter lösen keine Anfrage aus */
  assert.equal(q('telefon').props.required, true); assert.equal(T.pages[page('Kontakt')].blocks.at(-1).props.target, id('Danke'));
});

test('Schätzung: E-Auto und Wärmepumpe zählen mit, für große Gebäude keine Zahl', () => {
  const c = o => FP.scCalc(T, ans(o));
  assert.deepEqual({ ...c({ haustyp: 0, verbrauch: 4400 }) }, { n: 11, module: '11', ertrag: '4.400', kwp: '5' });
  assert.equal(c({ verbrauch: 4400, mitlaufen: 0 }).n, 16); assert.equal(c({ verbrauch: 2000, mitlaufen: 2 }).n, 18); assert.equal(c({ verbrauch: 8000, mitlaufen: 2 }).n, 20);
  assert.equal(c({ haustyp: 2, verbrauch: 4400 }), null); assert.equal(FP.scCalc(T, {}), null);
  assert.match(FP.readable(T, ans({ haustyp: 0, verbrauch: 4400 })).find(x => x.key === 'anlage').value, /^11 Module, 5 kWp, rund 4\.400 kWh/);
});

test('Schnellwahl am Regler', () => {
  const h = FP.renderPage(T, page('Verbrauch'), { answers: { verbrauch: 3700 } });
  assert.equal((h.match(/data-act="mark"/g) || []).length, 5); assert.match(h, /data-v="3600" aria-pressed="true"/);
  assert.equal(FP.marks({}).length, 0); assert.equal(FP.marks({ marks: 'a, b=3' }).length, 1);
});
