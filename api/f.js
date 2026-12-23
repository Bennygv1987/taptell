/* TapTell – Funnel-Auslieferung als Vercel Edge Function.
   Statt erst eine leere Seite zu laden und danach die Funnel-Daten bei Supabase abzufragen,
   kommt der Funnel samt Daten in EINER Antwort aus dem CDN (Edge-Cache mit stale-while-revalidate).
   Eingebettete Bilder (data:-URLs) werden herausgelöst und als eigene, dauerhaft cachebare Dateien
   ausgeliefert – das HTML bleibt klein, die Bilder laden parallel.
   Fällt Supabase aus, kommt die normale Seite ohne Daten; der Browser lädt sie dann selbst nach. */
import TPL from './_f-template.js';
import {jobLd} from './_job.js';

export const config = {runtime: 'edge'};

const CFG = (() => { const m = TPL.match(/window\.FS_CONFIG=(\{[^<]*?\});/); try { return JSON.parse(m[1]); } catch (e) { return {}; } })();
const SLUG = /^[a-z0-9][a-z0-9-]{0,80}$/;
const DATA_IMG = /data:image\/(png|jpe?g|webp|gif|svg\+xml|avif);base64,[A-Za-z0-9+/=]+/g;

/* HTML: kurz im CDN, danach sofort den alten Stand ausliefern und im Hintergrund erneuern.
   Beim Veröffentlichen löscht api/frisch.js die Seite gezielt, dann gilt der neue Stand sofort. */
const HTML_CACHE = 'public, max-age=0, s-maxage=30, stale-while-revalidate=604800, stale-if-error=604800';
const IMG_CACHE = 'public, max-age=31536000, immutable';

async function rpc(name, body, ms) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms || 3000);
  try {
    const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/' + name, {
      method: 'POST', signal: ctl.signal,
      headers: {apikey: CFG.supabaseAnonKey, 'Content-Type': 'application/json'},
      body: JSON.stringify(body)
    });
    if (!r.ok) return null;
    const t2 = await r.text();
    return t2 ? JSON.parse(t2) : null;
  } catch (e) { return null; } finally { clearTimeout(t); }
}

async function hash(s) {
  const b = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
}

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const cssColor = s => /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]{3,20})$/i.test(String(s || '')) ? s : '#fff';

/* Alle eingebetteten Bilder durch Adressen ersetzen; liefert JSON-Text und die Liste der ersetzten Bilder */
async function externalize(json, origin, slug) {
  const found = json.match(DATA_IMG) || [], map = new Map();
  for (const d of found) if (!map.has(d) && d.length > 2048) map.set(d, origin + '/i/' + slug + '/' + await hash(d) + (isAnimWebp(d) ? '-a' : '') + '.' + extOf(d));
  let out = json;
  for (const [d, u] of map) out = out.split(d).join(u);
  return {json: out, map};
}
/* Animierte WebP bekommen „-a“ im Namen: so laufen sie am Bild-CDN vorbei (es würde sie zum Standbild machen).
   GIF geht ohnehin nicht über das Bild-CDN. */
const isAnimWebp = d => {
  const m = /^data:image\/webp;base64,([A-Za-z0-9+/]{32})/.exec(d); if (!m) return false;
  const b = atob(m[1]);
  return b.slice(0, 4) === 'RIFF' && b.slice(8, 12) === 'WEBP' && b.slice(12, 16) === 'VP8X' && (b.charCodeAt(20) & 2) === 2;
};
const extOf = d => { const m = d.match(/^data:image\/([a-z+]+)/); const t = m ? m[1] : 'png'; return t === 'jpeg' ? 'jpg' : t === 'svg+xml' ? 'svg' : t; };

/* Bilder der ersten Seite früh anfordern – mit denselben Adressen, die der Player erzeugt (FP.ioImg),
   damit der Browser sie nicht doppelt lädt */
const IO_W = [128, 256, 384, 640, 828, 1080, 1200, 1920];
/* /assets/… liegt als feste Datei im Projekt (lokale Quelle). /i/… erzeugt diese Funktion erst beim Aufruf –
   das Bild-CDN verkleinert solche Bilder nur als entfernte Quelle, darum dort die volle https://taptell.de-Adresse */
const CANON = 'https://taptell.de';
const ioPath = (src, origin) => {
  let x = String(src || '');
  if (/^https:\/\/[^/]+\/i\/[a-z0-9-]+\/[0-9a-f]{16}\.(jpe?g|png|webp|avif)$/i.test(x)) return CANON + x.replace(/^https:\/\/[^/]+/, '');
  if (/^https:\/\/[^/]+\/m\/[0-9a-f]{16}\.(jpe?g|png|webp|avif)$/i.test(x)) return CANON + x.replace(/^https:\/\/[^/]+/, '');
  if (x.indexOf(origin + '/') === 0) x = x.slice(origin.length);
  if (/^\/(i\/[a-z0-9-]+|m)\/[0-9a-f]{16}\.(jpe?g|png|webp|avif)$/i.test(x)) return CANON + x;
  return /^\/assets\/[^?#]+\.(jpe?g|png|webp|avif)$/i.test(x) ? x : '';
};
const ioUrl = (p, w) => '/_vercel/image?url=' + encodeURIComponent(p) + '&w=' + w + '&q=75';
function preloadOne(src, sizes, maxW, origin, io) {
  const p = io ? ioPath(src, origin) : '';
  if (!p) return /^(https?:\/\/|\/)/.test(String(src || '')) ? '<link rel="preload" as="image" href="' + esc(src) + '" fetchpriority="high">' : '';
  const ws = IO_W.filter(x => x <= maxW);
  return '<link rel="preload" as="image" href="' + esc(ioUrl(p, ws[ws.length - 1])) + '" imagesrcset="' + ws.map(x => esc(ioUrl(p, x)) + ' ' + x + 'w').join(', ') + '" imagesizes="' + esc(sizes) + '" fetchpriority="high">';
}
function preloads(F, origin, io) {
  const t = F.theme || {}, out = [], lgH = +t.logoH || 28;
  /* Selbst ausgelieferte Schrift sofort anfordern (Inter ist der Standard, wenn keine Schrift gewählt ist) */
  if ([t.font || 'Inter', t.headingFont || t.font || 'Inter'].indexOf('Inter') >= 0) out.push('<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/inter-latin-var.woff2" crossorigin>');
  if (t.logoImg) out.push(preloadOne(t.logoImg, Math.round(lgH * 5) + 'px', 640, origin, io));
  /* Lebendige Szene: Standbild der ersten Seite (Namen wie in FP.scHtml) */
  const sc = (F.settings || {}).scene, k = ((F.pages || []).filter(p => !p.hidden)[0] || {}).sc;
  if (sc && k && /^[a-z]+$/.test(sc.id + k)) out.push('<link rel="preload" as="image" href="' + (OWN_HOST.test(new URL(origin).hostname) && !/\.vercel\.app$/.test(origin) ? '' : 'https://taptell.de') + '/assets/scenes/' + sc.id + '/s-' + (k === 'end' ? 'start' : k) + '.webp" fetchpriority="high">');
  const imgs = (((F.pages || []).filter(p => !p.hidden)[0] || {}).blocks || []).filter(b => b.type === 'image' && b.props && b.props.src).slice(0, 2);
  imgs.forEach(b => out.push(preloadOne(b.props.src, '(max-width: 640px) 100vw, 640px', 1920, origin, io)));
  return out.filter(Boolean).join('\n');
}

/* Eigene Adressen von TapTell; alles andere ist die Domain eines Kunden */
const OWN_HOST = /(^|\.)taptell\.de$|\.vercel\.app$|^localhost$|^127\.0\.0\.1$/;

async function servePage(req, url) {
  let slug = url.searchParams.get('slug') || '';
  /* Falls die Plattform die Original-Adresse durchreicht: Funnelname aus dem Pfad (/name oder /f/name) */
  if (!slug) { const m = url.pathname.match(/^\/(?:f\/)?([a-z0-9][a-z0-9-]*)\/?$/); if (m && m[1] !== 'api') slug = m[1]; }
  if (!OWN_HOST.test(url.hostname)) {
    /* Eigene Domain eines Kunden (z. B. konfigurator.firma.de): nur dessen Funnel, nie andere über den Pfad */
    const own = await rpc('resolve_domain', {p_host: url.hostname}, 2000) || '';
    if (own && slug && slug !== own) {
      const q = new URLSearchParams(url.search); q.delete('slug'); q.delete('s');
      return new Response(null, {status: 302, headers: {Location: '/' + (q.toString() ? '?' + q : ''), 'Cache-Control': 'public, max-age=0, s-maxage=300'}});
    }
    slug = own;
  }
  if (!SLUG.test(slug)) return html(TPL.replace('<!--TT_HEAD-->\n', '').replace('<!--TT_DATA-->\n', ''), 'public, max-age=0, s-maxage=60');
  const F = await rpc('get_public_funnel', {p_slug: slug}, 3500);
  if (!F) {
    /* Nicht gefunden oder Supabase nicht erreichbar: normale Seite, der Browser versucht es selbst */
    return html(TPL.replace('<!--TT_HEAD-->\n', '').replace('<!--TT_DATA-->\n', '<script>window.__TT_SLUG=' + JSON.stringify(slug) + ';</script>\n'), 'public, max-age=0, s-maxage=5', tags(null, slug));
  }
  const t = F.theme || {}, bg = cssColor(chatBg(F) || t.bg);
  /* Vercels Bild-CDN gibt es nur auf Vercel, nicht beim lokalen Testen */
  const IO = !/^(localhost|127\.0\.0\.1)$/.test(url.hostname);
  const {json} = await externalize(JSON.stringify(F), url.origin, slug);
  const safe = json.replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const head = '<link rel="preconnect" href="' + esc(CFG.supabaseUrl) + '">\n' + preloads(JSON.parse(json), url.origin, IO)
    + '\n<style>html,body{background:' + bg + '}</style>\n' + jobHead(F, url.hostname, slug);
  const out = TPL
    .replace('<title>Funnel</title>', '<title>' + esc(F.name || 'Funnel') + '</title>')
    .replace('<meta name="theme-color" content="#ffffff">', '<meta name="theme-color" content="' + esc(bg) + '">')
    .replace('<!--TT_HEAD-->\n', head)
    .replace('<div id="funnel"><div class="tt-msg">Lädt …</div></div>', '<div id="funnel"></div>')
    .replace('<!--TT_DATA-->\n', '<script>' + (IO ? 'window.__TT_IO=1;' : '') + 'window.__TT_SLUG=' + JSON.stringify(slug) + ';window.__TT_F=' + safe + ';</script>\n');
  return html(out, HTML_CACHE, tags(F.id, slug));
}

/* Stelle für die Google-Jobsuche. Ein Funnel hat mehrere Adressen (/name, /f/name, eigene Domain, Werbe-Links): Markiert wird nur
   die eine gültige, alle anderen zeigen per canonical dorthin. So kann TapTell dieselbe Stelle nie doppelt melden. */
function jobHead(F, host, slug) {
  const dom = F.settings?.domain, own = dom && dom.status === 'active' && /^[a-z0-9.-]+$/i.test(dom.hostname || '') ? dom.hostname.toLowerCase() : '';
  const canon = own ? 'https://' + own + '/' : CANON + '/' + slug, ld = jobLd(F, canon);
  if (!ld) return '';
  const here = own ? host.toLowerCase() === own : host === 'taptell.de' || host === 'www.taptell.de';
  return '<link rel="canonical" href="' + esc(canon) + '">\n' + (here ? '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>\n' : '');
}

async function serveImage(url) {
  const pm = url.pathname.match(/^\/i\/([a-z0-9-]+)\/([0-9a-f]{16})(?:-a)?\.[a-z]+$/);
  const slug = pm ? pm[1] : url.searchParams.get('s') || '', want = pm ? pm[2] : (url.searchParams.get('img') || '').split(/[.-]/)[0];
  if (!SLUG.test(slug) || !/^[0-9a-f]{16}$/.test(want)) return new Response('Nicht gefunden', {status: 404});
  const F = await rpc('get_public_funnel', {p_slug: slug}, 5000);
  if (F) for (const d of JSON.stringify(F).match(DATA_IMG) || []) {
    if (await hash(d) !== want) continue;
    const m = d.match(/^data:([^;]+);base64,(.*)$/), bin = atob(m[2]), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Response(bytes, {headers: {'Content-Type': m[1], 'Cache-Control': IMG_CACHE, 'Access-Control-Allow-Origin': '*'}});
  }
  /* Nach dem Umzug in den Bildspeicher steht das Bild nicht mehr eingebettet im Funnel, liegt aber unter
     demselben Namen dort: ältere Seiten (Cache, Lesezeichen) zeigen es so weiter. */
  const fm = url.pathname.match(/^\/i\/[a-z0-9-]+\/([0-9a-f]{16}(?:-a)?\.(?:jpg|png|webp|gif|avif))$/);
  if (fm) {
    try {
      const r = await fetch(CFG.supabaseUrl + '/storage/v1/object/public/media/' + fm[1]);
      if (r.ok && /^image\//.test(r.headers.get('content-type') || '')) return new Response(r.body, {headers: {'Content-Type': r.headers.get('content-type'), 'Cache-Control': IMG_CACHE, 'Access-Control-Allow-Origin': '*'}});
    } catch (e) {}
  }
  /* Bild gibt es (noch) nicht: kurz cachen, damit ein späteres Veröffentlichen greift */
  return new Response('Nicht gefunden', {status: 404, headers: {'Cache-Control': 'public, max-age=0, s-maxage=30'}});
}

/* Marken fürs CDN: api/frisch.js löscht darüber beim Veröffentlichen genau diesen Funnel */
const tags = (id, slug) => (/^[\w-]{1,64}$/.test(id || '') ? 'fn-' + id + ',' : '') + 'fs-' + slug;
function html(body, cache, tag) {
  return new Response(body, {headers: Object.assign({'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff'}, tag ? {'Vercel-Cache-Tag': tag} : {})});
}

/* Chat-Funnel: Grundfarbe der Farbwelt, damit beim Laden nichts aufblitzt (gleich wie FP.DLG_SKINS, geprüft in tests/chat.test.mjs) */
const CHAT_BG = {aurora: '#f3f8fb', flieder: '#f7f5fb', himmel: '#f2f7fc', minze: '#f3f9f6', pfirsich: '#fdf7f4', pur: '#ffffff'};
const chatBg = (F) => F.settings?.dialog ? F.theme?.dlg_bg || CHAT_BG[F.theme?.dlgSkin] || CHAT_BG.aurora : '';

export default async function handler(req) {
  const url = new URL(req.url);
  if (url.searchParams.has('img') || url.pathname.startsWith('/i/')) return serveImage(url);
  return servePage(req, url);
}
