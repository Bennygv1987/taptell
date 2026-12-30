// Social Media: jeder Beitrag höchstens einmal, nur auf der bestätigten Seite, nach unklaren Fehlern keine Wiederholung
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { access, send, igPrepare, graph } from '../supabase/functions/_shared/social.mjs';

const PAGE = '1234567890', IG = '999888777', TOKEN = 'EAAB' + 'x'.repeat(40);
/* Nachgebautes Meta: merkt sich jeden Aufruf, over(aufruf) kann eine Antwort oder einen Fehler vorgeben */
function meta(over = () => null) {
  const calls = []; let n = 0;
  const f = async (url, o) => {
    const u = new URL(url), c = { method: o.method, path: u.pathname.replace('/v27.0/', ''), p: Object.fromEntries(o.body ? new URLSearchParams(o.body) : u.searchParams), auth: o.headers.Authorization }; calls.push(c);
    const x = over(c, calls); if (x instanceof Error) throw x;
    const [status, d] = x || [200, c.path === PAGE ? { id: PAGE, name: 'TapTell', access_token: 'SEITE', instagram_business_account: { id: IG, username: 'taptell.de' } }
      : c.method === 'GET' ? { status_code: 'FINISHED' } : { id: 'neu' + ++n }];
    return { ok: status < 400, status, json: async () => d };
  };
  return { f, calls, posts: (e) => calls.filter((c) => c.method === 'POST' && c.path.endsWith(e)) };
}
const post = (n = 1, more = {}) => ({ id: 'a', caption: 'Hallo & „Welt“', channels: ['instagram', 'facebook'], images: Array.from({ length: n }, (_, i) => ({ url: `https://x.de/${i}.jpg`, alt: 'Alt ' + i })), result: {}, ...more });
const login = (m, confirmed) => access({ token: TOKEN, pageId: PAGE, confirmed }, { fetch: m.f });
const go = async (m, p) => { const saved = []; return { ...(await send(await login(m), p, async (r) => { saved.push(structuredClone(r)); }, { wait: 1 })), saved }; };

test('Einzelbild: ein Beitrag je Kanal, mit Text und Alternativtext', async () => {
  const m = meta(), r = await go(m, post());
  assert.equal(r.status, 'fertig'); assert.equal(m.posts('media_publish').length, 1); assert.equal(m.posts('/photos').length, 1); assert.equal(m.posts('/feed').length, 0);
  assert.equal(m.posts('/media')[0].p.alt_text, 'Alt 0'); assert.equal(m.posts('/photos')[0].p.caption, 'Hallo & „Welt“');
  assert.ok(m.calls.slice(1).every((c) => c.auth === 'Bearer SEITE'), 'nach dem Login zählt nur das Seiten-Token');
});
test('Karussell: Reihenfolge bleibt, Text nur am Karussell, Facebook-Fotos erst unveröffentlicht', async () => {
  const m = meta(), r = await go(m, post(3)); assert.equal(r.status, 'fertig');
  const md = m.posts('/media'), kids = md.filter((c) => c.p.is_carousel_item), car = md.find((c) => c.p.media_type === 'CAROUSEL');
  assert.equal(kids.length, 3); assert.ok(kids.every((c) => !c.p.caption)); assert.equal(car.p.children.split(',').length, 3); assert.ok(car.p.caption);
  assert.ok(m.posts('/photos').every((c) => c.p.published === 'false')); const feed = m.posts('/feed'); assert.equal(feed.length, 1); assert.ok(feed[0].p['attached_media[2]']);
});
test('vor dem Veröffentlichen wird der Stand gespeichert', async () => {
  const r = await go(meta(), post()); assert.equal(r.saved[0].instagram.state, 'sendet'); assert.ok(r.saved[0].instagram.container);
});
test('Zeitüberschreitung beim Veröffentlichen: unklar, kein zweiter Versuch, Facebook läuft trotzdem', async () => {
  const m = meta((c) => (c.path.endsWith('media_publish') ? new Error('timeout') : null)), r = await go(m, post());
  assert.equal(r.status, 'unklar'); assert.equal(r.result.instagram.state, 'unklar'); assert.equal(r.result.facebook.state, 'fertig'); assert.equal(m.posts('media_publish').length, 1);
});
test('Antwort verloren, aber Meta meldet PUBLISHED: gilt als veröffentlicht', async () => {
  let sent = false; const m = meta((c) => { if (c.path.endsWith('media_publish')) { sent = true; return new Error('timeout'); } return sent && c.method === 'GET' ? [200, { status_code: 'PUBLISHED' }] : null; });
  assert.equal((await go(m, post())).result.instagram.state, 'fertig'); assert.equal(m.posts('media_publish').length, 1);
});
test('Serverfehler und „vorübergehend“ sind unklar, klare Ablehnung ist ein Fehler', async () => {
  for (const [st, err, want] of [[500, { message: 'x' }, 'unklar'], [400, { message: 'x', is_transient: true }, 'unklar'], [400, { message: 'x', code: 2 }, 'unklar'], [400, { message: 'Text zu lang', code: 100 }, 'fehler']])
    assert.equal((await go(meta((c) => (c.path.endsWith('media_publish') ? [st, { error: err }] : null)), post(1, { channels: ['instagram'] }))).status, want);
});
test('Bild wird abgelehnt: nichts veröffentlicht', async () => {
  const m = meta((c) => (c.method === 'GET' && c.p.fields?.startsWith('status_code') ? [200, { status_code: 'ERROR', status: 'kaputt' }] : null)), r = await go(m, post(1, { channels: ['instagram'] }));
  assert.equal(r.status, 'fehler'); assert.equal(m.posts('media_publish').length, 0);
});
test('was schon steht oder offen ist, geht nie ein zweites Mal raus', async () => {
  for (const state of ['fertig', 'unklar', 'sendet', 'fehler']) { const m = meta(); await go(m, post(1, { result: { instagram: { state } } })); assert.equal(m.posts('/media').length + m.posts('media_publish').length, 0, state); }
});
test('ohne Token oder Seiten-Nummer kein einziger Aufruf', async () => {
  const m = meta(); for (const x of [{ token: '', pageId: PAGE }, { token: TOKEN, pageId: '' }, { token: TOKEN, pageId: 'me' }]) await assert.rejects(access(x, { fetch: m.f })); assert.equal(m.calls.length, 0);
});
test('andere Seite oder anderes Instagram-Konto als bestätigt: Abbruch', async () => {
  await assert.rejects(login(meta(), { page_id: '555', ig_id: IG }), /Nicht bestätigt/); await assert.rejects(login(meta(), { page_id: PAGE, ig_id: '555' }), /Nicht bestätigt/);
  assert.equal((await login(meta(), { page_id: PAGE, ig_id: IG })).page.name, 'TapTell');
});
test('Speichern klappt nicht: es wird nicht veröffentlicht', async () => {
  const m = meta(); await assert.rejects(send(await login(m), post(), async () => { throw new Error('Speichern'); }, { wait: 1 })); assert.equal(m.posts('media_publish').length, 0);
});
test('Probe veröffentlicht nichts', async () => { const m = meta(); await igPrepare(await login(m), post(3), { wait: 1 }); assert.equal(m.posts('media_publish').length + m.posts('/feed').length, 0); });
test('Token steht nie in Fehlertexten', async () => {
  const m = meta(() => [400, { error: { message: `Bad token ${TOKEN} access_token=${TOKEN}` } }]); await assert.rejects(graph(TOKEN, { fetch: m.f })('GET', 'x'), (e) => !e.message.includes(TOKEN));
});
test('SQL: aus als Standard, belegen vor dem Senden, 6 Stunden, nur Admins lesen', () => {
  const s = readFileSync(new URL('../supabase/social.sql', import.meta.url), 'utf8');
  assert.match(s, /"on"\s+boolean not null default false/); assert.match(s, /for update skip locked/); assert.match(s, /interval '6 hours'/); assert.match(s, /using \(public\.is_admin\(\)\)/); assert.doesNotMatch(s, /grant (insert|update|all)[^;]*authenticated/);
});

test('Reel: Video mit Titelbild, auf beiden Kanälen genau einmal', async () => {
  const m = meta(), a = await access({ token: TOKEN, pageId: PAGE }, { fetch: m.f }), p = post(1, { video_url: 'https://x.de/reel.mp4' });
  const r = await send(a, p, async () => {}, { wait: 0 });
  assert.equal(r.status, 'fertig');
  const [ig] = m.posts('/media'); assert.equal(m.posts('/media').length, 1);
  assert.deepEqual([ig.p.media_type, ig.p.video_url, ig.p.cover_url, ig.p.caption], ['REELS', 'https://x.de/reel.mp4', 'https://x.de/0.jpg', p.caption]);
  assert.equal(m.posts('/media_publish').length, 1); assert.equal(m.posts('/photos').length, 0);
  assert.deepEqual(m.posts('/videos').map((c) => [c.path, c.p.file_url, c.p.description]), [[PAGE + '/videos', 'https://x.de/reel.mp4', p.caption]]);
});
test('Reel: Fehler beim Verarbeiten veröffentlicht nichts auf Instagram', async () => {
  const m = meta((c) => c.method === 'GET' && c.path !== PAGE ? [200, { status_code: 'ERROR', status: 'Format' }] : null), a = await access({ token: TOKEN, pageId: PAGE }, { fetch: m.f });
  const r = await send(a, post(1, { video_url: 'https://x.de/reel.mp4', channels: ['instagram'] }), async () => {}, { wait: 0 });
  assert.equal(r.status, 'fehler'); assert.equal(m.posts('/media_publish').length, 0);
});

test('SQL: ohne Freigabe geht nichts raus, geänderter Inhalt verliert sie, freigeben kann nur ein Admin', () => {
  const s = readFileSync(new URL('../supabase/social.sql', import.meta.url), 'utf8');
  assert.match(s, /where status = 'geplant' and approved_at is not null and plan_at <= now\(\) order by/);
  assert.match(s, /approved_at = case when \(x\.caption, x\.images, x\.channels, coalesce\(x\.video, ''\)\) = /);
  assert.match(s, /function public\.social_approve[\s\S]{0,260}if not public\.is_admin\(\) then raise/); assert.match(s, /x\.updated_at = w\.v and x\.status = 'geplant'/);
  assert.match(s, /revoke all on function [^;]*social_approve[^;]*from public, anon, authenticated/);
});
