/* TapTell – Foto eines Mitarbeiters für die Mail an den Betrieb. Vercel Edge Function.
   /mb/<prüfsumme>.jpg → das im Dashboard hinterlegte Bild (member_pic in supabase/mitarbeiter-bild.sql). In der Adresse steht nie ein Name.
   Gelöschte Bilder gibt es nach spätestens einer Stunde nicht mehr, die Mail zeigt dann eine neutrale Silhouette. */
import TPL from './_f-template.js';
export const config = {runtime: 'edge'};
const CFG = (() => { const m = TPL.match(/window\.FS_CONFIG=(\{[^<]*?\});/); try { return JSON.parse(m[1]); } catch (e) { return {}; } })();
// Kein Bild (mehr) da: neutrale Silhouette statt eines kaputten Bildsymbols in der Mail
const none = (u) => new Response(null, {status: 302, headers: {Location: u.origin + '/av/3-silhouette.png', 'Cache-Control': 'public, max-age=60, s-maxage=60'}});
export default async function handler(req) {
  const u = new URL(req.url), key = u.searchParams.get('k') || '';
  if (!/^[0-9a-f]{64}$/.test(key)) return none(u);
  try {
    const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/member_pic', {method: 'POST', signal: AbortSignal.timeout(4000), headers: {apikey: CFG.supabaseAnonKey, 'Content-Type': 'application/json'}, body: JSON.stringify({p_key: key})});
    if (!r.ok) return none(u);
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(await r.json() || '');
    if (!m) return none(u);
    return new Response(Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0)), {headers: {'Content-Type': m[1], 'Cache-Control': 'public, max-age=3600, s-maxage=3600', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', 'Content-Security-Policy': "default-src 'none'; sandbox"}});
  } catch (e) { console.error('Mitarbeiterbild:', e && e.message); return none(u); }
}
