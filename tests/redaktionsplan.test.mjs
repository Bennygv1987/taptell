import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const R = new URL('..', import.meta.url), lies = p => readFileSync(new URL(p, R), 'utf8');
const src = lies('src/app/46-social.js');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ctx = vm.createContext({ esc, I: () => '', srcIcon: () => '', CONFIG: { supabaseUrl: 'https://x.test/' }, REMOTE: true, console, Date, Object, String, Promise });
vm.runInContext(src, ctx);
const p = (id, status, plan_at, mehr) => ({ id, status, plan_at, topic: id, caption: 'Text', images: [{ path: id + '/1.jpg' }], channels: ['instagram'], result: {}, ...mehr });

test('Redaktionsplan: nur der Admin kommt hin, und ändern lässt sich dort nur die Freigabe', () => {
  assert.match(lies('src/app/04-rahmen.js'), /ADMIN_VIEWS = \[[^\]]*'social'/); assert.match(lies('src/app/04-rahmen.js'), /!isAdmin\(\) && ADMIN_VIEWS\.indexOf\(S\.view\) >= 0\) S\.view = 'funnels'/);
  assert.doesNotMatch(src, /\.(insert|update|upsert|delete)\(/); assert.deepEqual([...src.matchAll(/\.rpc\('(\w+)'/g)].map(x => x[1]), ['social_approve']);
  assert.match(lies('supabase/social.sql'), /"admin reads" on public\.social_posts for select to authenticated using \(public\.is_admin\(\)\)/);
});

test('Redaktionsplan: Gruppen, Reihenfolge und nächster Beitrag in deutscher Zeit', () => {
  ctx.SOC.set = { on: true };
  ctx.SOC.rows = [p('spaet', 'geplant', '2027-01-08T17:00:00+00:00', { approved_at: 'x' }), p('feb', 'geplant', '2027-02-08T17:00:00+00:00'), p('offen', 'geplant', '2027-01-01T09:00:00+00:00'), p('entw', 'entwurf', null), p('frueh', 'geplant', '2027-01-02T09:00:00+00:00', { approved_at: 'x' }), p('kaputt', 'fehler', '2026-12-30T17:00:00+00:00'), p('<b>', 'fertig', '2026-12-29T17:00:00+00:00')];
  const h = ctx.socBody(), at = s => { const i = h.indexOf(s); assert.ok(i >= 0, s); return i; };
  assert.match(h, /Als Nächstes: <b>frueh<\/b>, .*um 10:00 Uhr/);
  assert.ok(at('data-id="frueh"') < at('data-id="spaet"') && at('Braucht dich') < at('Januar 2027') && at('data-id="spaet"') < at('Februar 2027') && at('data-id="feb"') < at('Entwürfe') && at('Entwürfe') < at('Veröffentlicht</h3>'));
  assert.doesNotMatch(h, /<b><b>/);
  assert.match(h, /2 Beiträge warten auf deine Freigabe/); assert.equal(h.split('>Wartet auf Freigabe<').length, 3); assert.equal(h.split('data-a="socMonth"').length, 3);
  assert.match(h, /src="https:\/\/x\.test\/storage\/v1\/object\/public\/social\/frueh\/1\.jpg"/);
  ctx.SOC.rows.push(p('werb', 'entwurf', null, { kind: 'anzeige', images: [{ path: 'werb/1.jpg' }, { path: 'werb/story.jpg' }], ad: { titel: 'Titel <i>', zeile: 'Zeile', knopf: 'Mehr dazu', link: 'https://taptell.de/?a=1&b=2', ziel: 'Handwerk' } }));
  const w = ctx.socBody(), an = w.indexOf('Anzeigen für Meta');
  assert.ok(an > w.indexOf('Entwürfe') && w.indexOf('data-id="werb"') > an && w.split('data-id="werb"').length === 2, 'Anzeige steht nur in ihrer eigenen Gruppe');
  const a = ctx.socAd(ctx.SOC.rows.at(-1));
  for (const s of ['Primärer Text', 'Überschrift', 'Beschreibung', 'Website-URL', 'Call to Action', 'Titel &lt;i&gt;', 'werb/story.jpg?download=werb-story.jpg']) assert.ok(a.includes(s), s);
  ctx.SOC.set = { on: false }; assert.match(ctx.socBody(), /Automatik ist aus/);
});

test('Anzeigen lassen sich nie einplanen: Datenbank und Funktion sperren beide', () => {
  const sql = lies('supabase/social.sql');
  assert.match(sql, /kind = 'anzeige' and ad is not null and status = 'entwurf' and plan_at is null/);
  assert.match(sql, /if x\.kind = 'anzeige' then raise exception/);
});

test('Freigabe: schickt den gesehenen Stand mit und gibt nichts frei, was der Server ablehnt', async () => {
  const rufe = []; let ok = ['a'];
  Object.assign(ctx, { sb: { rpc: async (n, a) => { rufe.push([n, a]); return { data: ok }; }, from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { on: true } }) }), then: f => f({ data: ctx.SOC.rows }) }) }) }, toast: t => rufe.push(['toast', t]), $: () => null });
  const a = p('a', 'geplant', '2027-03-01T17:00:00+00:00', { updated_at: 'v1' }), b = p('b', 'geplant', '2027-03-02T17:00:00+00:00', { updated_at: 'v2' }); ctx.SOC.rows = [b, a];
  assert.deepEqual([...ctx.socWaiting()].map(x => x.id), ['a', 'b']);
  assert.equal(await ctx.socSet([a, b], 'ja'), false); assert.equal(JSON.stringify(rufe[0]), JSON.stringify(['social_approve', { p: [{ id: 'a', v: 'v1' }, { id: 'b', v: 'v2' }], p_do: 'ja' }]));
  assert.ok(a.approved_at); assert.ok(!b.approved_at); assert.match(rufe[1][1], /inzwischen geändert/);
  assert.equal(await ctx.socSet([a], 'nein'), true); assert.equal(a.approved_at, null);
});
