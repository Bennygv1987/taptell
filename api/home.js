/* TapTell – Startseite taptell.de/ als Vercel Edge Function.
   Liefert Variante A (landing/index.html) oder B (landing/index-b.html), je nachdem,
   was der Admin im Dashboard unter Einstellungen → Startseite gewählt hat (app_settings.landing,
   öffentlich lesbar über die RPC site_settings). Fällt Supabase aus oder fehlt die Funktion: Variante A.
   Eigene Headline/Subheadline (app_settings.landingHero) ersetzen den Inhalt von #heroT / #heroL. */
import TPL from './_f-template.js';

export const config = {runtime: 'edge'};

const CFG = (() => { const m = TPL.match(/window\.FS_CONFIG=(\{[^<]*?\});/); try { return JSON.parse(m[1]); } catch (e) { return {}; } })();
/* kurz im CDN, danach sofort den alten Stand und im Hintergrund erneuern */
const CACHE = 'public, max-age=0, s-maxage=60, stale-while-revalidate=86400, stale-if-error=86400';

async function settings() {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 1500);
  try {
    const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/site_settings', {
      method: 'POST', signal: ctl.signal,
      headers: {apikey: CFG.supabaseAnonKey, 'Content-Type': 'application/json'}, body: '{}'
    });
    if (!r.ok) return {v: 'a'};
    const d = await r.json() || {};
    return {v: d.landing === 'b' ? 'b' : 'a', hero: d.hero && typeof d.hero === 'object' ? d.hero : null};
  } catch (e) { return {v: 'a'}; } finally { clearTimeout(t); }
}

const page = (origin, v) => fetch(new URL(v === 'b' ? '/landing/index-b.html' : '/landing/index.html', origin));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const swap = (html, id, tag, txt) => typeof txt === 'string' && txt.trim()
  ? html.replace(new RegExp('(<' + tag + '[^>]*\\bid="' + id + '"[^>]*>)[\\s\\S]*?(</' + tag + '>)'), (m, a, b) => a + esc(txt.trim().slice(0, tag === 'h1' ? 90 : 320)) + b)
  : html;

export default async function handler(req) {
  const origin = new URL(req.url).origin;
  const s = await settings();
  let v = s.v, r = await page(origin, v);
  if (!r.ok && v === 'b') { v = 'a'; r = await page(origin, v); }
  const head = {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': CACHE, 'X-Content-Type-Options': 'nosniff', 'X-TT-Landing': v};
  if (!r.ok || !s.hero || !(s.hero.h1 || s.hero.lead)) return new Response(r.body, {status: r.status, headers: head});
  let html = await r.text();
  html = swap(html, 'heroT', 'h1', s.hero.h1);
  html = swap(html, 'heroL', 'p', s.hero.lead);
  return new Response(html, {status: 200, headers: head});
}
