// Angebote: Summen in Cent, Rabatt, MwSt. und die drei Vorlagen
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src = readFileSync(new URL('../src/app/42-angebot.js', import.meta.url), 'utf8');
const env = new Function('db', `var location={origin:'https://x'},REMOTE=false,I=function(){return ''},isBw=function(){return false},notFb=function(){return true};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})},getF=function(){return {theme:{primary:'#2f4a3c'},pages:[]}},toHex=function(x){return x},FP={allBlocks:function(){return []}},leadClient=function(){return db.c},whoOf=function(){return null};
${src}; return {offerSum,ofNum,offerHtml,offerFootDef,offerOn};`)({c: {name: 'Muster & Sohn', data: {offer: {on: true}, street: 'Weg 1', zip: '41515', city: 'Ort'}}});

test('Zahlen aus deutscher Eingabe', () => {
  assert.deepEqual(['2.480', '2.480,50', '15,5', '15.5', '1.234.567', ''].map(env.ofNum), [2480, 2480.5, 15.5, 15.5, 1234567, 0]);
});
test('Brutto mit 15 % Rabatt', () => {
  const s = env.offerSum({pos: [{p: '3.890', q: '1'}, {p: '370', q: '2'}], disc: '15', vat: '19'});
  assert.deepEqual([s.sub, s.off, s.total, s.tax, s.old], [4630, 694.5, 3935.5, 628.36, 4630]);
  assert.ok(Math.abs(s.net + s.tax - s.total) < 1e-9);
});
test('Netto-Preise bekommen die Steuer obendrauf, Kleinunternehmer keine', () => {
  const s = env.offerSum({pos: [{p: '3.890', q: ''}], vat: '19', net: true});
  assert.deepEqual([s.net, s.tax, s.total], [3890, 739.1, 4629.1]);
  assert.equal(env.offerSum({pos: [{p: '100', q: '1'}], vat: '0'}).tax, 0);
});
test('alle drei Vorlagen: Rabatt sichtbar, Eingaben maskiert, kein Annehmen', () => {
  for (const style of ['klar', 'buehne', 'karten']) {
    const h = env.offerHtml({funnelId: 'f'}, {style, title: 'Tisch <script>', name: 'Eva', pos: [{t: 'Tisch', p: '1000', q: '1'}], disc: '15', discT: 'Winterrabatt', vat: '19', ctaT: 'Beratung bei uns vor Ort', cond: 'A\nB', foot: 'x\n\ny', intro: 'Guten Tag {{name}},'});
    assert.match(h, /15 % Winterrabatt/); assert.match(h, /850,00/); assert.match(h, /Guten Tag Eva,/); assert.match(h, /Beratung bei uns vor Ort/);
    assert.ok(!h.includes('<script>') && !/annehmen/i.test(h));
  }
});
