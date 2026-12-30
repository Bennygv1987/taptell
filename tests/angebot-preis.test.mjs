// Preis aus dem Angebot für neue Anfragen übernehmen: Zuordnung zur Antwort im Funnel, Umrechnung, Abgleich mit dem gespeicherten Stand
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = (n) => readFileSync(new URL('../src/' + n, import.meta.url), 'utf8');
globalThis.window = globalThis.window || {};
const src = read('app/42-angebot.js') + read('app/42d-angebot-preis.js'), pl = read('player.js');
const cut = (a, b) => pl.slice(pl.indexOf(a), pl.indexOf(b, pl.indexOf(a)));
const make = () => {
  const W = {f: null, c: {data: {offer: {on: true}}}};
  const env = new Function('W', `var FP={ICONS:{}},SNAP={funnels:{}},S={fid:'f',hist:[],fut:[]},REMOTE=false,db={},I=function(){return ''},esc=String,notFb=function(){return true},isBw=function(){return false},isAdmin=function(){return !!W.admin},leadClient=function(){return W.c},getF=function(){return W.f},save=function(){},whoOf=function(){return null};
${cut('FP.allBlocks = ', 'FP.keyOf')}${cut('FP.computeTotal = ', '/* Preisanzeige')}FP.money=function(n){return n+' €'};
${src}; return {FP,SNAP,S,db,offerPos,offerRefs,offerNext,offerMay,offerPrice,priceApply,pricePut};`)(W);
  return {W, env};
};
const opt = (id, label, x) => ({id, label, ...x}), ch = (key, ...options) => ({id: 'b' + key, type: 'choice', props: {key, options}});
const funnel = () => ({id: 'f', settings: {basePrice: 100}, pages: [{blocks: [ch('gestell', opt('a', 'Stahl', {price: 250}), opt('b', 'Eiche', {price: 400}), opt('c', 'Ohne')), ch('platte', opt('d', 'Eiche geölt', {unitPrice: 80})), {id: 'q', type: 'slider', props: {key: 'qm', isQuantity: true, unit: 'm²'}}]}]});
const lead = (env, f, answers) => ({funnelId: 'f', answers, items: env.FP.computeTotal(f, answers).items, fields: []});

test('Fester Preis, Grundpreis und Preis pro Einheit finden ihre Antwort', () => {
  const {W, env} = make(); W.f = funnel(); const l = lead(env, W.f, {gestell: 'a', platte: 'd', qm: 3}), pos = env.offerPos(l), refs = env.offerRefs(l), at = (t) => pos.find((p) => p.t === t);
  assert.deepEqual(pos.map((p) => [p.t, p.p]), [['Grundpreis', '100'], ['Stahl', '250'], ['Eiche geölt', '240']]);
  for (const p of pos) assert.equal(env.offerNext(l, {}, p, refs), null, 'unverändert: nichts anbieten');
  const nx = (t, x, o = {}) => { const n = env.offerNext(l, o, {...at(t), ...x}, refs); return n && [n.r.kind, n.r.opt, n.r.now, n.v]; };
  assert.deepEqual(nx('Stahl', {p: '280,50'}), ['price', 'a', 250, 280.5]);
  assert.deepEqual(nx('Grundpreis', {p: '120'}), ['base', '', 100, 120]);
  assert.deepEqual(nx('Eiche geölt', {p: '270'}), ['unitPrice', 'd', 80, 90]);
  /* nicht eindeutig: umbenannt, Menge bei „pro Einheit“ geändert, netto statt brutto, leer */
  assert.equal(nx('Stahl', {p: '280', t: 'Stahl schwarz'}), null); assert.equal(nx('Eiche geölt', {p: '90', q: '3'}), null);
  assert.equal(nx('Stahl', {p: '280'}, {net: true}), null); assert.equal(nx('Stahl', {p: ''}), null);
});
test('Zwei Antworten mit gleichem Namen: lieber nichts anbieten', () => {
  const {W, env} = make(); W.f = funnel(); W.f.pages[0].blocks.push(ch('bank', opt('x', 'Stahl', {price: 90})));
  const l = lead(env, W.f, {gestell: 'a', bank: 'x'}); assert.equal(env.offerNext(l, {}, {t: 'Stahl', q: '1', p: '300'}, env.offerRefs(l)), null);
});
test('Antwort ohne Aufpreis bekommt einen Preis, ältere Anfragen behalten „inklusive“', async () => {
  const {W, env} = make(); W.f = funnel(); const l = lead(env, W.f, {gestell: 'c', platte: 'd', qm: 1}); l.fields = [{label: 'Gestell', value: 'Ohne'}];
  const n = env.offerNext(l, {}, {t: 'Ohne', q: '1', p: '50'}, env.offerRefs(l)); assert.deepEqual([n.r.now, n.v], [0, 50]);
  await env.offerPrice(l, n.r, 50); assert.equal(W.f.pages[0].blocks[0].props.options[2].price, 50);
  assert.deepEqual(env.offerPos(l).map((p) => [p.t, p.p]), [['Grundpreis', '100'], ['Ohne', ''], ['Eiche geölt', '80']]);
});
test('Übernehmen ändert Live-Stand, Entwurf und Abgleich-Stand; ein bewusst anderer Entwurfspreis bleibt', async () => {
  const {W, env} = make(), f = W.f = funnel(); f.published = structuredClone({pages: f.pages, settings: f.settings}); env.SNAP.funnels.f = JSON.stringify(f); env.S.hist = [JSON.stringify({pages: f.pages, settings: f.settings})];
  const l = lead(env, f, {gestell: 'a'}), before = structuredClone(l), price = (s) => s.pages[0].blocks[0].props.options[0].price;
  await env.offerPrice(l, env.offerRefs(l).find((r) => r.opt === 'a'), 280);
  assert.deepEqual([price(f), price(f.published), price(JSON.parse(env.SNAP.funnels.f)), price(JSON.parse(env.S.hist[0]))], [280, 280, 280, 280]);
  delete f._dirty; assert.equal(JSON.stringify(f), env.SNAP.funnels.f, 'kein erneutes Speichern nötig'); assert.deepEqual(l, before, 'Anfrage unverändert');
  f.pages[0].blocks[0].props.options[0].price = 999;
  env.priceApply(f, {kind: 'price', key: 'gestell', opt: 'a', from: 280, to: 300}); assert.deepEqual([price(f), price(f.published)], [999, 300]);
});
test('Nur der Admin, der Kunde erst mit Freigabe', () => {
  const {W, env} = make(); assert.equal(env.offerMay({}), false); W.c.data.offer.prices = true; assert.equal(env.offerMay({}), true); W.c.data.offer.prices = false; W.admin = true; assert.equal(env.offerMay({}), true);
});
