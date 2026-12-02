/* TapTell – Stockfotos aus Pixabay für die Mediathek (Vercel Edge Function).
   Der Schlüssel bleibt hier auf dem Server (Umgebungsvariable PIXABAY_API_KEY), nie im Browser.
   GET /api/stock?q=holztisch&page=1&orientation=horizontal  → Suchergebnisse (gekürzt)
   GET /api/stock?dl=123456                                   → das Bild selbst, damit das Dashboard es
                                                               in die eigene Mediathek kopieren kann.
   Pixabay-Regeln: Suchanfragen 24 Stunden zwischenspeichern (macht das CDN über s-maxage),
   Bilder nicht dauerhaft von Pixabay laden (darum der Download), Quelle bei den Ergebnissen nennen. */
export const config = {runtime: 'edge'};

const API = 'https://pixabay.com/api/';
const DAY = 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400';
const ORIENT = {horizontal: 1, vertical: 1};
const IMG_HOST = /^https:\/\/(cdn\.)?pixabay\.com\//;

const json = (body, status = 200, cache = 'no-store') => new Response(JSON.stringify(body), {
  status, headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff'}
});

async function pixabay(key, params) {
  const u = new URL(API);
  u.searchParams.set('key', key);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(u.toString(), {signal: ctl.signal});
    if (r.status === 429) return {error: 'Zu viele Suchen gerade. Versuch es in einer Minute noch mal.', status: 429};
    if (!r.ok) return {error: 'Pixabay antwortet gerade nicht.', status: 502};
    return {data: await r.json()};
  } catch (e) {
    return {error: 'Pixabay antwortet gerade nicht.', status: 504};
  } finally { clearTimeout(t); }
}

export default async function handler(req) {
  /* Nur das eigene Dashboard darf fragen, nicht fremde Seiten (Browser senden Sec-Fetch-Site mit) */
  const site = req.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin' && site !== 'none') return json({error: 'Nicht erlaubt.'}, 403);
  const key = (typeof process !== 'undefined' && process.env && process.env.PIXABAY_API_KEY) || '';
  if (!key) return json({error: 'Stockfotos sind noch nicht eingerichtet: PIXABAY_API_KEY fehlt in Vercel.', setup: true}, 503);
  const q = new URL(req.url).searchParams;

  const dl = q.get('dl');
  if (dl != null) {
    if (!/^\d{1,12}$/.test(dl)) return json({error: 'Ungültiges Bild.'}, 400);
    const r = await pixabay(key, {id: dl});
    if (r.error) return json({error: r.error}, r.status);
    const hit = r.data && r.data.hits && r.data.hits[0];
    const src = hit && (hit.largeImageURL || hit.webformatURL);
    if (!src || !IMG_HOST.test(src)) return json({error: 'Bild nicht gefunden.'}, 404);
    const img = await fetch(src);
    const type = img.headers.get('content-type') || '';
    if (!img.ok || !/^image\//.test(type)) return json({error: 'Bild konnte nicht geladen werden.'}, 502);
    return new Response(img.body, {headers: {'Content-Type': type, 'Cache-Control': DAY, 'X-Content-Type-Options': 'nosniff'}});
  }

  const term = (q.get('q') || '').trim().slice(0, 100);
  if (!term) return json({error: 'Bitte einen Suchbegriff eingeben.'}, 400);
  const page = Math.min(Math.max(parseInt(q.get('page'), 10) || 1, 1), 20);
  const params = {q: term, lang: 'de', image_type: 'photo', safesearch: 'true', order: 'popular', per_page: '30', page: String(page)};
  const o = q.get('orientation');
  if (ORIENT[o]) params.orientation = o;
  const r = await pixabay(key, params);
  if (r.error) return json({error: r.error}, r.status);
  const hits = (r.data.hits || []).map(h => ({
    id: h.id, w: h.imageWidth, h: h.imageHeight,
    thumb: h.webformatURL, tw: h.webformatWidth, th: h.webformatHeight,
    tags: h.tags || '', user: h.user || '', page: h.pageURL || ''
  }));
  return json({total: r.data.totalHits || 0, page, hits}, 200, DAY);
}
