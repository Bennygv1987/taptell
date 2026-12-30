import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const src = rd('src/app/37-mitarbeiter.js'), cut = src.slice(src.indexOf('function teamOf('), src.indexOf('function memAv(')) + '\n' + rd('src/app/13-neu-status.js').match(/^function leadClient\(.*$/m)[0];
const TEAM = [{id:'x', n:'Beide'}, {id:'a', n:'Anfragen', k:'a'}, {id:'b', n:'Chef', k:'b'}];
const api = new Function('TEAM', cut + ';function getF(id){ return {clientId:"c", kind:id}; } function clientById(){ return {data:{team:TEAM}}; } function leadKind(l){ return l.funnelId; } return {teamFor:teamFor, whoOf:whoOf};')(TEAM);
const ids = (kind, who) => api.teamFor({funnelId:kind, assignee:who}).map(m => m.id).join('');
test('Mitarbeiter: Auswahl je nach Anfrage oder Bewerbung', () => {
  assert.equal(ids('anfrage'), 'xa'); assert.equal(ids('bewerbung'), 'xb'); assert.equal(ids('bericht'), 'xa');
});
test('Mitarbeiter: wer schon zuständig ist, bleibt sichtbar', () => {
  assert.equal(ids('bewerbung', 'a'), 'xab'); assert.equal(api.whoOf({funnelId:'bewerbung', assignee:'a'}).n, 'Anfragen');
});
test('Mitarbeiter: Server und Mail filtern gleich', () => {
  const link = rd('supabase/lead-link.sql');
  assert.match(link, /'bewerbung' then 'b' else 'a' end\) or x->>'id' = p_now/); assert.equal(link.match(/lead_link_team\(f, l\.assignee\)/g).length, 2);
  assert.match(rd('supabase/mitarbeiter.sql'), /not in \('', 'a', 'b'\)/);
  assert.match(rd('supabase/functions/lead-notify/index.ts'), /x\.k === \(art === 'bewerbung' \? 'b' : 'a'\)/);
});
