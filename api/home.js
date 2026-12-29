/* TapTell – Startseite taptell.de/ als Vercel Edge Function.
   Liefert Variante „Neu“ (landing/index-neu.html), A (landing/index.html) oder B (landing/index-b.html), je nachdem,
   was der Admin im Dashboard unter Einstellungen → Startseite gewählt hat (app_settings.landing,
   öffentlich lesbar über die RPC site_settings). Fällt Supabase aus oder fehlt die Funktion: DEF.
   Eigene Headline/Subheadline (app_settings.landingHero; „Neu“ hat eigene Felder) ersetzen den Inhalt von #heroT / #heroL. */
import TPL from './_f-template.js';

export const config = {runtime: 'edge'};

const CFG = (() => { const m = TPL.match(/window\.FS_CONFIG=(\{[^<]*?\});/); try { return JSON.parse(m[1]); } catch (e) { return {}; } })();
/* kurz im CDN, danach sofort den alten Stand und im Hintergrund erneuern */
const FILE = {neu: 'index-neu.html', a: 'index.html', b: 'index-b.html'}, DEF = 'neu';
const CACHE = 'public, max-age=0, s-maxage=60, stale-while-revalidate=86400, stale-if-error=86400';

async function settings() {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 1500);
  try {
    const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/site_settings', {
      method: 'POST', signal: ctl.signal,
      headers: {apikey: CFG.supabaseAnonKey, 'Content-Type': 'application/json'}, body: '{}'
    });
    if (!r.ok) return {v: DEF};
    const d = await r.json() || {};
    return {v: FILE[d.landing] ? d.landing : DEF, hero: d.hero && typeof d.hero === 'object' ? d.hero : null};
  } catch (e) { return {v: DEF}; } finally { clearTimeout(t); }
}

const page = (origin, v) => fetch(new URL('/landing/' + FILE[v], origin));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const swap = (html, id, tag, inner) => inner
  ? html.replace(new RegExp('(<' + tag + '[^>]*\\bid="' + id + '"[^>]*>)[\\s\\S]*?(</' + tag + '>)'), (m, a, b) => a + inner + b)
  : html;
/* Headline: „|“ setzt den Umbruch selbst, sonst nach dem ersten Satz. B zeigt Zeile 2 im Farbverlauf wie der Standardtext, „Neu“ nur den Umbruch, A bleibt einzeilig. */
const headline = (txt, v) => {
  const t = String(txt || '').trim().slice(0, 90); if (!t) return '';
  let i = t.indexOf('|'), a, b;
  if (i >= 0) { a = t.slice(0, i); b = t.slice(i + 1).replace(/\|/g, ' '); }
  else { const m = t.match(/^(.+?[.!?:])\s+(\S.*)$/); if (m) { a = m[1]; b = m[2]; } }
  if (a === undefined || !a.trim() || !b.trim()) return esc(t.replace(/\|/g, ' ').replace(/\s+/g, ' ').trim());
  if (v === 'neu') return esc(a.trim()) + '<br>' + esc(b.trim());
  return v === 'b' ? esc(a.trim()) + '<br><span class="grad-t">' + esc(b.trim()) + '</span>' : esc(a.trim() + ' ' + b.trim());
};

export default async function handler(req) {
  const origin = new URL(req.url).origin;
  const s = await settings();
  let v = s.v, r = await page(origin, v);
  if (!r.ok && v !== 'a') { v = 'a'; r = await page(origin, v); }
  const head = {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': CACHE, 'X-Content-Type-Options': 'nosniff', 'X-TT-Landing': v};
  if (!r.ok || !s.hero || !(s.hero.h1 || s.hero.lead)) return new Response(r.body, {status: r.status, headers: head});
  let html = await r.text();
  html = swap(html, 'heroT', 'h1', headline(s.hero.h1, v));
  html = swap(html, 'heroL', 'p', typeof s.hero.lead === 'string' && s.hero.lead.trim() ? esc(s.hero.lead.trim().slice(0, 320)) : '');
  return new Response(html, {status: 200, headers: head});
}
