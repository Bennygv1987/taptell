import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync as rd, existsSync as ex } from 'node:fs';
const R = new URL('..', import.meta.url).pathname, t = p => rd(R + p, 'utf8');

test('Immersive Funnels: Menüpunkt auf allen Hauptseiten, Adresse geroutet und als Funnel-Name gesperrt', () => {
  for (const f of ['index', 'index-b', 'cases', 'use-cases']) assert.match(t(`landing/${f}.html`), /class="neu" href="\/immersive-funnels"/, f);
  const v = JSON.parse(t('vercel.json'));
  assert.ok(v.rewrites.some(r => r.source === '/immersive-funnels' && r.destination === '/landing/immersive-funnels.html'));
  assert.ok(v.rewrites.some(r => /:slug/.test(r.source) && r.source.includes('immersive-funnels')));
  assert.match(t('src/app/26-funnel-anlegen.js'), /'immersive-funnels'/);
});
test('Immersive Funnels: alle Filmbilder da, Zahl passt zum Skript', () => {
  const js = t('landing/immersive.js');
  for (const k of ['q', 'h']) { const n = +js.match(new RegExp(k + ':\\{n:(\\d+)'))[1]; for (let i = 0; i < n; i++) assert.ok(ex(`${R}assets/immersive/${k}${String(i).padStart(3, '0')}.webp`), k + i); }
});
test('Immersive Funnels: Modulzähler nutzt dieselben Zeitpunkte wie die Kamerafahrt', () => {
  assert.match(t('src/scenes/solar/film.py'), /a=\.175\+i\*\.0098/); assert.match(t('landing/immersive.js'), /\.175 \+ n \* \.0098/);
});
test('Lebendige Szene: nichts Teures läuft dauernd mit, Bilder kommen fertig entpackt', () => {
  const css = t('src/player.css'), js = t('src/player.js'), a = css.indexOf('/* ---------- Lebendige Szene'), sc = css.slice(a, css.indexOf('/* ----------', a + 20) > 0 ? css.indexOf('/* ----------', a + 20) : undefined);
  assert.doesNotMatch(sc, /backdrop-filter|filter:|conic-gradient|stroke-dashoffset:-/); assert.match(js, /FP\.bmp\(FP\.scUrl/);
  for (const n of ['sh', 'shn', 'ray', 'w1h', 'w2h']) assert.ok(ex(`${R}assets/scenes/solar/${n}.webp`), n);
});
