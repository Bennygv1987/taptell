import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appSrc } from './_app-src.mjs';
import vm from 'node:vm';

const source = appSrc;
const functions = source.slice(source.indexOf('async function syncFunnels()'), source.indexOf('async function syncTable('));
test('A rename sends no embedded images or live copy, including on timeout retry', async () => {
  const calls = [], fresh = [];
  let fail = true;
  const previous = {id:'f', name:'Alt', pages:[{img:'data:image/png;base64,abc'}], published:{at:1}};
  const ctx = {
    SNAP:{funnels:{f:JSON.stringify(previous)}}, db:{funnels:[{...previous, name:'Neu'}]},
    funnelToRow: f => f,
    liftImages: async () => 0,
    pubFresh: id => fresh.push(id),
    offerConf: () => ({}), clientById: () => null, priceSync: async () => 0,
    sb:{from:() => ({update: patch => ({eq:() => ({select:() => ({single(){
      calls.push(JSON.parse(JSON.stringify(patch)));
      return {error: fail ? Error('statement timeout') : null};
    }})})})})}
  };
  vm.runInNewContext(functions, ctx);
  await assert.rejects(ctx.syncFunnels(), /timeout/);
  assert.equal(ctx.SNAP.funnels.f, JSON.stringify(previous));
  fail = false;
  await ctx.syncFunnels();
  await ctx.syncFunnels();
  assert.deepEqual(calls, [{name:'Neu'}, {name:'Neu'}]);
  assert.deepEqual(fresh, [], 'Autospeichern löscht nichts aus dem CDN');
  ctx.db.funnels[0].published = {at:2};
  await ctx.syncFunnels();
  assert.deepEqual(fresh, ['f'], 'Veröffentlichen schon');
  assert.deepEqual(calls[2], {published:{at:2}});
});
test('Preis, den ein Kunde inzwischen übernommen hat, wird beim Speichern nicht zurückgeschrieben', async () => {
  const cut = (a, b) => source.slice(source.indexOf(a), source.indexOf(b, source.indexOf(a)));
  const st = (price) => ({pages:[{title:'Alt', blocks:[{id:'b', type:'choice', props:{key:'g', options:[{id:'a', price}]}}]}], settings:{}}), calls = [];
  const f = {id:'f', clientId:'c', ...st(250), published:st(250)}, log = [{id:7, funnel_id:'f', kind:'price', key:'g', opt:'a', p_from:250, p_to:280}], price = (s) => s.pages[0].blocks[0].props.options[0].price;
  const chain = {select:() => chain, gt:(k, v) => { chain.v = v; return chain; }, order:() => chain, limit:async () => ({data:log.filter((x) => x.id > chain.v)})};
  const ctx = {
    SNAP:{funnels:{f:JSON.stringify(f)}}, S:{}, REMOTE:true, realAdmin:() => true, getF:() => f, db:{funnels:[f]}, FP:{allBlocks:(s) => s.pages.flatMap((p) => p.blocks)},
    funnelToRow:({_dirty, ...x}) => x, liftImages:async () => 0, pubFresh:() => {}, offerConf:() => ({on:true}), clientById:() => ({}),
    sb:{from:(t) => t === 'price_log' ? chain : {update:(patch) => ({eq:() => ({select:() => ({single:async () => { calls.push(JSON.parse(JSON.stringify(patch))); return {}; }})})})}}
  };
  vm.runInNewContext(functions + cut('function pricePut(', 'async function offerPrice(') + 'var PRICE_ID = 6, PRICE_COLS = "";' + cut('async function priceSync()', '/* ---- Kundenfenster'), ctx);
  f.pages[0].title = 'Neu';
  await ctx.syncFunnels();
  assert.equal(calls.length, 1); assert.deepEqual(Object.keys(calls[0]), ['pages'], 'Live-Stand bleibt unberührt');
  assert.deepEqual([calls[0].pages[0].title, price(calls[0]), price(f.published)], ['Neu', 280, 280]);
  await ctx.syncFunnels(); assert.equal(calls.length, 1);
});

const lift = source.slice(source.indexOf('var MEDIA_BASE'), source.indexOf('async function syncFunnels()'));
function liftCtx(uploadError, loads = true){
  const uploads = [];
  class Img { set src(u){ this.u = u; setTimeout(() => { this.naturalWidth = loads ? 10 : 0; (loads ? this.onload : this.onerror)(); }, 0); } }
  const ctx = {REMOTE:true, isAdmin:() => true, crypto, TextEncoder, Uint8Array, Blob, atob, Array, Map, Promise, setTimeout, clearTimeout, console:{warn(){}}, Image:Img,
    FP:{animData:() => false},
    sb:{storage:{from:() => ({upload:async (name, blob, o) => { uploads.push([name, o.contentType]); return {error: uploadError}; }})}}};
  vm.runInNewContext(lift, ctx);
  return {ctx, uploads};
}
const big = 'data:image/jpeg;base64,' + 'A'.repeat(6000), small = 'data:image/png;base64,iVBORw0KGgo=';
test('Eingebettete Bilder werden hochgeladen und durch ihre Datei-Adresse ersetzt, kleine bleiben', async () => {
  const {ctx, uploads} = liftCtx(null);
  const f = {theme:{logoImg:big}, settings:{}, pages:[{blocks:[{props:{src:big}}, {props:{src:small}}]}], published:{pages:[{blocks:[{props:{src:big}}]}]}};
  assert.equal(await ctx.liftImages(f), 3);
  assert.match(f.theme.logoImg, /^https:\/\/taptell\.de\/m\/[0-9a-f]{16}\.jpg$/);
  assert.equal(f.pages[0].blocks[0].props.src, f.theme.logoImg);
  assert.equal(f.published.pages[0].blocks[0].props.src, f.theme.logoImg);
  assert.equal(f.pages[0].blocks[1].props.src, small);
  assert.deepEqual(uploads, [[f.theme.logoImg.slice(-20), 'image/jpeg']]);
});
test('Schlägt der Upload oder die Auslieferung fehl, bleibt das Bild eingebettet', async () => {
  for (const [err, loads] of [[{message:'kaputt', statusCode:'500'}, true], [null, false]]) {
    const {ctx} = liftCtx(err, loads);
    const f = {theme:{}, settings:{}, pages:[{blocks:[{props:{src:big}}]}], published:null};
    assert.equal(await ctx.liftImages(f), 0);
    assert.equal(f.pages[0].blocks[0].props.src, big);
  }
});
test('Bereits vorhandene Datei gilt als hochgeladen', async () => {
  const {ctx} = liftCtx({message:'The resource already exists', statusCode:'409'});
  const f = {theme:{}, settings:{}, pages:[{blocks:[{props:{src:big}}]}], published:null};
  assert.equal(await ctx.liftImages(f), 1);
});
