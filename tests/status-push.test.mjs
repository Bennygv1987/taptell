import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {since, stageEvent, statusPush} from '../supabase/functions/_shared/status-push.mjs';
import {appSrc} from './_app-src.mjs';
const X = {lead:'l1', name:'Max Muster', client:'Muster GmbH', client_id:'c1', kind:'anfrage', names:{}, status:'gewonnen', read:true, created_at:'2026-12-23T08:00:00Z', at:'2026-12-23T10:00:00Z'};
test('An ist Standard, jeder Schalter wirkt einzeln', () => {
  assert.equal(stageEvent(X, {}), 'gewonnen'); assert.equal(stageEvent(X, null), 'gewonnen');
  assert.equal(stageEvent({...X, status:null}, {}), 'gelesen');
  assert.equal(stageEvent(X, {stage:{off:1}}), '');
  assert.equal(stageEvent(X, {stage:{ev:{gewonnen:1}}}), 'gelesen');
  assert.equal(stageEvent(X, {stage:{ev:{gewonnen:1, gelesen:1}}}), '');
  assert.equal(stageEvent(X, {stage:{cl:{c1:1}}}), ''); assert.equal(stageEvent({...X, client_id:null}, {stage:{cl:{_none:1}}}), '');
});
test('Ohne eigene Auswahl gelten die Kunden der neuen Eingänge', () => {
  assert.equal(stageEvent(X, {mute:{c1:1}}), ''); assert.equal(stageEvent(X, {mute:{c1:1}, stage:{cl:{}}}), 'gewonnen');
});
test('Text: Kunde, Name, Status, Grund, Dauer', () => {
  const p = statusPush(X, 'gewonnen'); assert.equal(p.title, 'Muster GmbH: Max Muster → Gewonnen'); assert.equal(p.body, 'Nach 2 Stunden'); assert.equal(p.url, '/app#lead=l1');
  assert.equal(statusPush({...X, reason:'Zu teuer'}, 'verloren').body, 'Grund: Zu teuer · Nach 2 Stunden');
  assert.match(statusPush({...X, kind:'bewerbung', name:''}, 'angebot').title, /Ohne Namen → Probearbeit$/);
  assert.match(statusPush({...X, names:{angebot:'Aufmaß'}}, 'angebot').title, /→ Aufmaß$/);
  assert.equal(since('2026-12-23T08:00:00Z', '2026-12-23T08:01:00Z'), 'Nach 1 Minute'); assert.equal(since('2026-12-20T08:00:00Z', '2026-12-23T08:00:00Z'), 'Nach 3 Tagen');
});
test('Dashboard: gleiche Regeln, Öffnen durch Kunden wird gemeldet', () => {
  const src = appSrc.match(/function stagePrefs\(p\)\{.*\}/)[0], stagePrefs = new Function(src + ';return stagePrefs')();
  for (const p of [{}, {mute:{c1:1}}, {mute:{c1:1}, stage:{cl:{}}}, {stage:{off:1}}, {stage:{cl:{c1:1}}}]) { const s = stagePrefs(p); assert.equal(!s.off && !s.cl.c1, !!stageEvent(X, p), JSON.stringify(p)); }
  assert.match(appSrc, /openedByClient\(l\);/); assert.match(readFileSync(new URL('../supabase/status-push.sql', import.meta.url), 'utf8'), /function public\.lead_opened/);
});
