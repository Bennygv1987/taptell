/* TapTell – der Brief mit Namen in der Mail an den Betrieb. Vercel Edge Function.
   /nb/<schlüssel>-<grafik>-<ton>.gif (-s = Standbild) → Animation mit Name, Avatar und wichtigster Antwort. Gezeichnet wird erst beim Abruf (api/_brief.js),
   gespeichert wird kein Bild. In der Adresse steht nur ein zufälliger Schlüssel; brief_card (supabase/brief-name.sql) gibt dazu den Inhalt heraus, höchstens 30 Tage
   und nur, solange es den Eingang gibt. Danach und bei jedem Fehler kommt der Brief ohne Namen, die Mail hat nie eine Lücke. */
import TPL from './_f-template.js';
import { paint } from './_brief.js';
export const config = {runtime: 'edge'};
const CFG = (() => { const m = TPL.match(/window\.FS_CONFIG=(\{[^<]*?\});/); try { return JSON.parse(m[1]); } catch (e) { return {}; } })();
export default async function handler(req) {
  const u = new URL(req.url), m = /^([0-9a-f]{64})-(brief[23]?)-(lila|blau|gruen|warm|grau)(-s)?$/.exec(u.searchParams.get('f') || '');
  if (!m) return new Response('Nicht gefunden', {status: 404, headers: {'Cache-Control': 'public, s-maxage=60'}});
  const [, token, pic, tone, still] = m;
  try {
    const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/brief_card', {method: 'POST', signal: AbortSignal.timeout(4000), headers: {apikey: CFG.supabaseAnonKey, 'Content-Type': 'application/json'}, body: JSON.stringify({p_token: token})});
    const card = r.ok ? await r.json() : null, gif = card && card.n ? await paint(u.origin, card, pic, tone, !!still) : null;
    if (gif) return new Response(gif, {headers: {'Content-Type': 'image/gif', 'Cache-Control': 'public, max-age=3600, s-maxage=3600', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer'}});
  } catch (e) { console.error('Brief mit Namen:', e && e.message); }
  return new Response(null, {status: 302, headers: {Location: `${u.origin}/assets/mail/cf-${pic}-${tone}.${still ? 'png' : 'gif'}`, 'Cache-Control': 'public, max-age=60, s-maxage=60'}});
}
