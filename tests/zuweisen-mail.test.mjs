import test from 'node:test';
import assert from 'node:assert/strict';
import {automationMessage, varsFor, withLeadLink, sampleLead} from '../supabase/functions/_shared/automation-mail.mjs';
const F = {id:'f', name:'Tisch', pages:[], theme:{}, settings:{}, client_team:[{id:'m1', n:'Mia Holz'}, {id:'m2', n:'Tom <b>'}]};
const mail = (config, funnel = F, art = 'anfrage') => { const lead = sampleLead(funnel), c = {format:'card', ...config}; return automationMessage({config:c, vars:withLeadLink(varsFor(lead, funnel, 'https://taptell.de'), c, 'https://taptell.de', 'demo'), kind:'notify', fields:[], funnel, origin:'https://taptell.de', subject:'x', lead, art}).html; };
test('Mitarbeiter stehen als Knöpfe in der Kartenmail', () => {
  const h = mail({}); assert.match(h, /Wer kümmert sich\?/); assert.match(h, /lead#demo\.w-m1"/); assert.match(h, /Mia Holz/); assert.doesNotMatch(h, /Tom <b>/);
});
test('Ohne Mitarbeiter, abgeschaltet oder bei Feedback erscheint nichts', () => {
  for (const h of [mail({}, {...F, client_team:[]}), mail({teamBtns:false}), mail({}, F, 'feedback')]) assert.doesNotMatch(h, /Wer kümmert sich/);
});
test('Viele Mitarbeiter: acht Knöpfe, der Rest auf der Seite', () => {
  const h = mail({}, {...F, client_team:Array.from({length:12}, (_, i) => ({id:'p' + i, n:'Person ' + i}))}); assert.equal(h.match(/\.w-p/g).length, 8); assert.match(h, /lead#demo\.w"[^>]*>Alle 12 zeigen/);
});
