import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync as r } from 'node:fs';
import vm from 'node:vm';
const lies = p => r(new URL('../' + p, import.meta.url), 'utf8'), plain = x => JSON.parse(JSON.stringify(x));

function env(remote) {
  const log = [], c = vm.createContext({ log, REMOTE: remote, CACHE_R: null, S: { user: { id: 'ich' } }, isAdmin: () => !c.S.as, save: () => log.push('save'), cacheSoon: () => {}, render: () => {}, scopeId: () => '', esc: String, I: () => '',
    toast: (t, l, fn) => { log.push(t); c.undo = fn; }, db: { funnels: ['a', 'b', 'x'].map(id => ({ id, name: 'F' + id, status: id === 'a' ? 'live' : 'draft', theme: {} })) },
    sb: { from: t => ({ update: v => ({ eq: (k, id) => ({ select: () => ({ single: async () => { log.push([t, plain(v), k, id]); return {}; } }) }) }) }) } });
  c.getF = id => c.db.funnels.find(f => f.id === id); vm.runInContext(lies('src/app/11b-ordner.js'), c); return c;
}
test('Ordner: hinein, wieder heraus, Rückgängig; ein Funnel liegt nie in zwei Ordnern', () => {
  const c = env(false); c.db.folders = [{ id: 'o1', n: 'Archiv', f: [] }, { id: 'o2', n: 'Tests', f: ['b'] }];
  const st = () => plain(c.db.folders).map(o => o.f.join());
  c.folderMove('a', 'o1'); assert.deepEqual(st(), ['a', 'b']);
  c.folderMove('a', 'o2'); assert.deepEqual(st(), ['', 'b,a']);
  c.undo(); assert.deepEqual(st(), ['a', 'b']);
  c.folderMove('a', ''); assert.deepEqual(st(), ['', 'b']); c.undo(); assert.deepEqual(st(), ['a', 'b']);
  assert.equal(c.db.funnels[0].status, 'live');
  assert.deepEqual(plain(c.foldClean([{ id: 1, n: 'A', f: ['x', 'x'] }, { id: 2, n: 'B', f: ['x', 'y'] }, { id: 3 }, null])), [{ id: '1', n: 'A', f: ['x'] }, { id: '2', n: 'B', f: ['y'] }]);
});
test('Ordner: Auflösen löscht nie Funnels und lässt sich zurücknehmen', () => {
  const c = env(false); c.db.folders = [{ id: 'o1', n: 'Archiv', f: ['a', 'x'] }]; c.S.folder = 'o1';
  c.folderDrop('o1'); assert.equal(c.db.funnels.length, 3); assert.equal(c.db.folders.length, 0); assert.equal(c.S.folder, '');
  c.undo(); assert.deepEqual(plain(c.db.folders), [{ id: 'o1', n: 'Archiv', f: ['a', 'x'] }]);
});
test('Ordner: gespeichert im eigenen Profil, nie in den allgemeinen Einstellungen', async () => {
  const c = env(true); c.db.folders = [{ id: 'o1', n: 'Archiv', f: [] }]; c.folderPut('a', 'o1'); await c.FOLD.chain;
  assert.deepEqual(plain(c.log), [['profiles', { funnel_folders: [{ id: 'o1', n: 'Archiv', f: ['a'] }] }, 'id', 'ich']]);
  assert.equal(c.foldLoad({ profiles: [{ id: 'ich', funnel_folders: [] }] }).length, 1); /* eigener Stand ist neuer */
  c.S.user = { id: 'du' }; assert.equal(c.foldLoad({ profiles: [{ id: 'du' }] }).length, 0);
  assert.doesNotMatch(lies('src/app/31-daten.js').match(/function settingsPayload.*/)[0], /folder/);
});
test('Mediathek: lädt beim Scrollen nach, ohne Seitenknöpfe', () => {
  const m = lies('src/app/03b-mediathek.js'); assert.match(m, /IntersectionObserver/); assert.doesNotMatch(m, /Weitere (Bilder|Fotos)/);
});
test('Mediathek: Liste ab beliebiger Stelle, Suche maskiert Platzhalter', async () => {
  const calls = [], q = { select: () => q, not: () => q, ilike: (k, v) => (calls.push(v), q), order: () => q, range: (a, b) => (calls.push([a, b]), Promise.resolve({ data: [] })), then: undefined };
  const c = vm.createContext({ TextEncoder, crypto }); vm.runInContext(lies('src/media.js') + ';this.M=TTMedia', c);
  await c.M.list({ from: () => q }, {}, 36, 36, '50%_a'); assert.deepEqual(calls, ['%50\\%\\_a%', [36, 71]]);
});
test('Einstellungen: kein Brand-Kit mehr, nichts überschreibt alle Funnels', () => {
  const s = lies('src/app/18-einstellungen.js') + lies('src/app/90-ereignisse.js'); assert.doesNotMatch(s, /Brand-Kit|brandApply|data-brand/);
});
