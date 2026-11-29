/* TapTell – Schrift-Proxy für Google Fonts als Vercel Edge Function.
   Funnels und Dashboard laden Google-Schriften über taptell.de statt direkt bei Google:
   Die IP-Adresse der Besucher geht so nicht an Google (DSGVO), und der Browser spart
   die Verbindung zu zwei fremden Servern (schneller).
   /gf/css2?family=…   → Stylesheet von fonts.googleapis.com, Schrift-Adressen umgeschrieben auf /gf/s/…
   /gf/s/<pfad>.woff2   → Schriftdatei von fonts.gstatic.com, dauerhaft gecacht (Google versioniert die Pfade)
   Nur diese beiden Wege und nur gültige Schriftnamen/-pfade – kein offener Proxy. */
export const config = {runtime: 'edge'};

/* Moderner Browser-Kennung: Google liefert dann woff2 mit unicode-range (kleinste Dateien) */
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
const FAMILY = /^[A-Za-z0-9 +]{1,60}(:[a-z,@]{1,20}[0-9;.,@]{0,200})?$/;
const FILE = /^s\/[a-z0-9]+\/v\d+\/[A-Za-z0-9_.-]{1,200}\.(woff2|woff|ttf|otf)$/;
const CSS_CACHE = 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=2592000, stale-if-error=2592000';
const FILE_CACHE = 'public, max-age=31536000, immutable';
const TYPES = {woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf'};
const CORS = {'Access-Control-Allow-Origin': '*'};

const fail = (status, msg) => new Response(msg, {status, headers: {...CORS, 'Cache-Control': 'public, max-age=0, s-maxage=60'}});

async function css(url) {
  const api = url.searchParams.get('api') === 'css' ? 'css' : 'css2';
  const fams = url.searchParams.getAll('family');
  if (!fams.length || fams.length > 10 || !fams.every(f => FAMILY.test(f))) return fail(400, 'Ungültige Schrift');
  const q = new URLSearchParams();
  fams.forEach(f => q.append('family', f));
  const disp = url.searchParams.get('display');
  q.set('display', /^(swap|block|fallback|optional|auto)$/.test(disp || '') ? disp : 'swap');
  let r;
  try { r = await fetch('https://fonts.googleapis.com/' + api + '?' + q.toString(), {headers: {'User-Agent': UA}}); }
  catch (e) { return fail(502, 'Schriftdienst nicht erreichbar'); }
  if (!r.ok) return fail(r.status === 400 ? 400 : 502, 'Schrift nicht gefunden');
  /* Root-relativ: löst sich gegen die Adresse des Stylesheets auf, klappt also auch beim Einbetten auf fremden Seiten */
  const body = (await r.text()).replace(/https:\/\/fonts\.gstatic\.com\/s\//g, '/gf/s/');
  return new Response(body, {headers: {...CORS, 'Content-Type': 'text/css; charset=utf-8', 'Cache-Control': CSS_CACHE, 'X-Content-Type-Options': 'nosniff'}});
}

async function file(p) {
  if (!FILE.test(p)) return fail(404, 'Nicht gefunden');
  let r;
  try { r = await fetch('https://fonts.gstatic.com/' + p, {headers: {'User-Agent': UA}}); }
  catch (e) { return fail(502, 'Schriftdienst nicht erreichbar'); }
  if (!r.ok) return fail(404, 'Nicht gefunden');
  return new Response(r.body, {headers: {...CORS, 'Content-Type': TYPES[p.split('.').pop()], 'Cache-Control': FILE_CACHE}});
}

export default async function handler(req) {
  const url = new URL(req.url);
  const p = url.searchParams.get('p');
  return p ? file(p) : css(url);
}
