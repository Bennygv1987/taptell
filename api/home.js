/* TapTell – Startseite taptell.de/ als Vercel Edge Function.
   Liefert Variante A (landing/index.html) oder B (landing/index-b.html), je nachdem,
   was der Admin im Dashboard unter Einstellungen → Startseite gewählt hat (app_settings.landing,
   öffentlich lesbar über die RPC site_settings). Fällt Supabase aus oder fehlt die Funktion: Variante A. */
import TPL from './_f-template.js';

export const config = {runtime: 'edge'};

const CFG = (() => { const m = TPL.match(/window\.FS_CONFIG=(\{[^<]*?\});/); try { return JSON.parse(m[1]); } catch (e) { return {}; } })();
/* kurz im CDN, danach sofort den alten Stand und im Hintergrund erneuern */
const CACHE = 'public, max-age=0, s-maxage=60, stale-while-revalidate=86400, stale-if-error=86400';

async function variant() {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 1500);
  try {
    const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/site_settings', {
      method: 'POST', signal: ctl.signal,
      headers: {apikey: CFG.supabaseAnonKey, 'Content-Type': 'application/json'}, body: '{}'
    });
    if (!r.ok) return 'a';
    const d = await r.json();
    return d && d.landing === 'b' ? 'b' : 'a';
  } catch (e) { return 'a'; } finally { clearTimeout(t); }
}

const page = (origin, v) => fetch(new URL(v === 'b' ? '/landing/index-b.html' : '/landing/index.html', origin));

export default async function handler(req) {
  const origin = new URL(req.url).origin;
  let v = await variant(), r = await page(origin, v);
  if (!r.ok && v === 'b') { v = 'a'; r = await page(origin, v); }
  return new Response(r.body, {status: r.status, headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': CACHE, 'X-Content-Type-Options': 'nosniff', 'X-TT-Landing': v}});
}
