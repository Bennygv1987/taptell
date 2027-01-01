import test from 'node:test';
import assert from 'node:assert/strict';
import {automationMessage, varsFor, withLeadLink} from '../supabase/functions/_shared/automation-mail.mjs';
const F = {id:'f', name:'Tisch', pages:[], theme:{}, settings:{}, client_team:[{id:'a', n:'Anna Berg'}, {id:'b', n:'Anna Koch'}, {id:'c', n:'Ben Lang'}]};
const L = {name:'Sabine Kramer', email:'s@beispiel.de', phone:'+49 170 1234567', status:'neu', data:{}};
const fields = [{key:'a', label:'Holzart', value:'Eiche'}, {key:'t', label:'Deine Nummer', value:'+49 170 1234567', inputType:'tel'}, {key:'m', label:'Zweite Adresse', value:'x@beispiel.de', inputType:'email'}];
const mail = (config, lead = L, art = 'anfrage') => ['card', 'brief'].map((format) => { const c = {format, leadLink:true, confirmBtn:true, ...config}; return automationMessage({config:c, vars:withLeadLink(varsFor(lead, F, 'https://taptell.de/app'), c, 'https://taptell.de', 'demo'), kind:'notify', fields, funnel:F, origin:'https://taptell.de', subject:'x', lead, art}).html; });
const big = (h) => [...h.matchAll(/padding:13px 22px[^>]*>([^<]*)</g)].map((m) => m[1]);
test('Genau ein Button, der Rest klein am Ende', () => {
  for (const h of mail({})) { assert.deepEqual(big(h), ['Anfrage öffnen']); assert.ok(h.indexOf('Als gelesen markieren') > h.indexOf('Antworten')); assert.ok(h.indexOf('Im Dashboard öffnen') > h.indexOf('Antworten')); }
  for (const h of mail({leadLink:false})) assert.deepEqual(big(h), ['Im Dashboard öffnen']);
  for (const h of mail({leadLink:false, buttonText:''})) assert.deepEqual(big(h), ['Als gelesen markieren']);
  for (const h of mail({leadLink:false, confirmBtn:false, buttonText:''})) assert.deepEqual(big(h), []);
});
test('Status: vier Schritte in der Leiste, Verloren daneben', () => {
  for (const h of mail({})) { assert.equal(h.match(/#demo\.s-/g).length, 4); assert.match(h, /\.s-verloren"[^>]*>Als verloren markieren/); }
  for (const h of mail({}, {...L, status:'verloren'})) { assert.equal(h.match(/#demo\.s-/g).length, 4); assert.doesNotMatch(h, /s-verloren"/); }
  for (const h of mail({}, L, 'bewerbung')) assert.match(h, /Als Absage markieren/);
  for (const h of mail({}, L, 'feedback')) { assert.equal(h.match(/#demo\.s-/g).length, 2); assert.doesNotMatch(h, /markieren<\/a><\/td>/); }
});
test('Kontakt steht oben und nicht doppelt, gleiche Vornamen sind unterscheidbar', () => {
  for (const h of mail({})) { assert.doesNotMatch(h, /Deine Nummer/); assert.match(h, /Zweite Adresse/); assert.match(h, /tel:\+491701234567/); assert.match(h, /wa\.me\/491701234567/); assert.match(h, /Anna B\./); assert.match(h, /Anna K\./); assert.match(h, /&nbsp; Ben</); }
});
test('Logo aus: auch kein Name oben, der Funnel steht weiter unter der Person', () => {
  const G = {...F, theme:{logoText:'Oben GmbH'}}, go = (format, showLogo) => { const c = {format, showLogo, leadLink:true}; return automationMessage({config:c, vars:withLeadLink(varsFor(L, G, 'https://taptell.de/app'), c, 'https://taptell.de', 'demo'), kind:'notify', fields, funnel:G, origin:'https://taptell.de', subject:'x', lead:L, art:'anfrage'}).html; };
  for (const format of ['card', 'brief']) { assert.match(go(format, true), /Oben GmbH/); assert.doesNotMatch(go(format, false), /Oben GmbH/); assert.match(go(format, false), />Tisch</); }
});
