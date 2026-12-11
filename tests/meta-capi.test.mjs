import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {buildLeadEvent, capiSkip, normPhone, normEmail, sendLeadEvent, GRAPH_VERSION} from '../supabase/functions/_shared/meta-capi.mjs';

const sha = (v) => createHash('sha256').update(v).digest('hex');
const funnel = {name:'Konfigurator', slug:'konfi', settings:{pixel:'1234 5678 9012 345', currency:'EUR', automation:{meta:{token:'EAAtest'}}}};
const lead = {id:'abc', name:'Max  Mustermann', email:' Max@Beispiel.DE ', phone:'0170 1234567', total:'2490', created_at:new Date().toISOString(),
  data:{page:'https://taptell.de/konfi?fbclid=XYZ', utm:{fbclid:'XYZ'}, userAgent:'UA kurz', meta:{eid:'e1', fbp:'fb.1.1.2', ua:'UA lang'}}};

test('Normalisierung nach Meta-Vorgaben', () => {
  assert.equal(normEmail(' Max@Beispiel.DE '), 'max@beispiel.de');
  assert.equal(normEmail('kein-mail'), '');
  assert.equal(normPhone('0170 1234567'), '491701234567');
  assert.equal(normPhone('+43 660 1234567'), '436601234567');
  assert.equal(normPhone('0041 79 123 45 67'), '41791234567');
  assert.equal(normPhone('123'), '');
});

test('Lead-Event: gehashte Daten, gleiche Event-ID wie das Pixel, fbc aus fbclid', async () => {
  const e = await buildLeadEvent(lead, funnel);
  assert.equal(e.event_name, 'Lead');
  assert.equal(e.event_id, 'e1');
  assert.equal(e.action_source, 'website');
  assert.equal(e.event_source_url, lead.data.page);
  assert.deepEqual(e.user_data.em, [sha('max@beispiel.de')]);
  assert.deepEqual(e.user_data.ph, [sha('491701234567')]);
  assert.deepEqual(e.user_data.fn, [sha('max')]);
  assert.deepEqual(e.user_data.ln, [sha('mustermann')]);
  assert.equal(e.user_data.fbp, 'fb.1.1.2');
  assert.match(e.user_data.fbc, /^fb\.1\.\d+\.XYZ$/);
  assert.equal(e.user_data.client_user_agent, 'UA lang');
  assert.deepEqual(e.custom_data, {value:2490, currency:'EUR', content_name:'Konfigurator'});
  assert.ok(!JSON.stringify(e).includes('Beispiel'), 'keine Klartext-Daten');
});

test('Senden nur mit Pixel, Schlüssel und Einwilligung', () => {
  const ok = {...lead, data:{...lead.data, consent:{mkt:true}}};
  assert.equal(capiSkip(ok, funnel), '');
  assert.equal(capiSkip({...ok, data:{...ok.data, meta:undefined}}, funnel), 'keine Einwilligung in Marketing');
  /* Mit Pixel ist das Banner immer aktiv: ohne gespeicherte Einwilligung nichts senden, auch wenn ccOn aus ist */
  assert.equal(capiSkip({...lead, data:{...lead.data, consent:undefined}}, funnel), 'keine Einwilligung in Marketing');
  assert.equal(capiSkip({...lead, data:{...lead.data, consent:{mkt:false}}}, {...funnel, settings:{...funnel.settings, ccOn:true}}), 'keine Einwilligung in Marketing');
  assert.equal(capiSkip(ok, {...funnel, settings:{...funnel.settings, automation:{}}}), 'kein Zugriffsschlüssel');
  assert.equal(capiSkip(ok, {...funnel, settings:{...funnel.settings, pixel:''}}), 'keine Pixel-ID');
});

test('Versand: Schlüssel im Body, Test-Code nur auf Wunsch, 4xx ohne Wiederholung', async () => {
  const calls = [];
  const ok = async (url, o) => { calls.push({url, body:JSON.parse(o.body)}); return {ok:true, status:200, json:async () => ({events_received:1})}; };
  const r = await sendLeadEvent({event_name:'Lead'}, funnel, {fetchImpl:ok, testCode:'TEST1'});
  assert.equal(r.status, 'ok');
  assert.equal(calls[0].url, `https://graph.facebook.com/${GRAPH_VERSION}/123456789012345/events`);
  assert.equal(calls[0].body.access_token, 'EAAtest');
  assert.equal(calls[0].body.test_event_code, 'TEST1');
  await sendLeadEvent({event_name:'Lead'}, funnel, {fetchImpl:ok});
  assert.equal(calls[1].body.test_event_code, undefined);
  let n = 0;
  const bad = async () => { n++; return {ok:false, status:400, json:async () => ({error:{message:'Invalid OAuth access token'}})}; };
  const r2 = await sendLeadEvent({}, funnel, {fetchImpl:bad, sleep:async () => {}});
  assert.equal(n, 1);
  assert.equal(r2.status, 'failed');
  assert.match(r2.error, /OAuth/);
  n = 0;
  const down = async () => { n++; return {ok:false, status:503, json:async () => ({})}; };
  await sendLeadEvent({}, funnel, {fetchImpl:down, sleep:async () => {}});
  assert.equal(n, 3);
});
