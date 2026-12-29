// Beiträge auf Instagram und Facebook veröffentlichen (Edge Function social-post). Ohne eigene Abhängigkeiten, damit es sich testen lässt.
// Meta: developers.facebook.com/documentation/instagram-platform/content-publishing · /docs/graph-api/reference/page/photos
export const API = 'https://graph.facebook.com/v27.0';

/* Fehler mit der Angabe, ob sicher nichts veröffentlicht wurde (clear) oder ob es offen ist */
export class SocialError extends Error { constructor(msg, clear) { super(msg); this.clear = clear; } }

/* Nie Zugangsdaten in Fehlertexte oder ins Protokoll */
const clean = (s) => String(s ?? '').replace(/access_token=[^&\s"]+/g, 'access_token=…').replace(/EA[A-Za-z0-9]{20,}/g, '…').slice(0, 300);

export function graph(token, { fetch: f = fetch, timeout = 40000 } = {}) {
  return async (method, path, params = {}) => {
    const body = new URLSearchParams(); for (const [k, v] of Object.entries(params)) if (v != null && v !== '') body.set(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
    const url = `${API}/${path}${method === 'GET' && [...body].length ? '?' + body : ''}`;
    let r, d;
    try { r = await f(url, { method, headers: { Authorization: 'Bearer ' + token }, body: method === 'GET' ? undefined : body, signal: AbortSignal.timeout(timeout) }); d = await r.json(); }
    catch (e) { throw new SocialError('Keine Antwort von Meta: ' + clean(e?.message), false); }
    if (d?.error || !r.ok) {
      const x = d?.error ?? {}, code = x.code ? ` (${x.code}${x.error_subcode ? '/' + x.error_subcode : ''})` : '';
      // 5xx, „vorübergehend“ und Code 1/2 heißen bei Meta: Der Beitrag kann trotzdem entstanden sein
      throw new SocialError(clean(x.error_user_msg || x.message || 'HTTP ' + r.status) + code, r.status < 500 && !x.is_transient && x.code !== 1 && x.code !== 2);
    }
    return d;
  };
}

/* Zugang prüfen: Seite und Instagram-Konto müssen genau die bestätigten sein. Rät nie eine Seite. */
export async function access({ token, pageId, confirmed }, opt) {
  if (!token || !pageId) throw new SocialError('Zugang fehlt: META_SOCIAL_TOKEN oder META_SOCIAL_PAGE_ID ist nicht gesetzt', true);
  if (!/^\d{5,30}$/.test(pageId)) throw new SocialError('META_SOCIAL_PAGE_ID muss die Nummer der Seite sein', true);
  const p = await graph(token, opt)('GET', pageId, { fields: 'id,name,access_token,instagram_business_account{id,username}' });
  if (String(p.id) !== pageId) throw new SocialError('Meta hat eine andere Seite geliefert', true);
  if (!p.access_token) throw new SocialError('Kein Seiten-Token: Dem Systemnutzer fehlt der Zugriff auf die Seite', true);
  const a = { page: { id: String(p.id), name: p.name }, ig: p.instagram_business_account ? { id: String(p.instagram_business_account.id), name: p.instagram_business_account.username } : null };
  if (confirmed && (confirmed.page_id !== a.page.id || (a.ig && confirmed.ig_id !== a.ig.id))) throw new SocialError(`Nicht bestätigtes Konto: ${a.page.name}${a.ig ? ' / @' + a.ig.name : ''}`, true);
  return { ...a, call: graph(p.access_token, opt) };
}

const nap = (ms) => new Promise((ok) => setTimeout(ok, ms));
/* Alles, was vor dem Veröffentlichen passiert, ist im Fehlerfall sicher nicht online */
const before = async (fn) => { try { return await fn(); } catch (e) { throw new SocialError(e.message, true); } };

/* Container anlegen und warten, bis Meta die Bilder geladen hat. Veröffentlicht nichts. */
export async function igPrepare(a, post, { wait = 3000, tries = 30 } = {}) {
  return before(async () => {
    if (!a.ig) throw new Error('Mit der Seite ist kein Instagram-Konto verbunden');
    const ready = async (id) => {
      for (let i = 0; i < tries; i++) {
        const s = await a.call('GET', id, { fields: 'status_code,status' });
        if (s.status_code === 'FINISHED') return id;
        if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new Error('Instagram nimmt eine Datei nicht an: ' + clean(s.status || s.status_code));
        await nap(wait);
      }
      throw new Error('Instagram ist mit den Dateien nicht fertig geworden');
    };
    if (post.video_url) return ready((await a.call('POST', a.ig.id + '/media', { media_type: 'REELS', video_url: post.video_url, cover_url: post.images[0].url, caption: post.caption, share_to_feed: true })).id);
    if (post.images.length === 1) return ready((await a.call('POST', a.ig.id + '/media', { image_url: post.images[0].url, alt_text: post.images[0].alt, caption: post.caption })).id);
    const kids = await Promise.all(post.images.map(async (x) => ready((await a.call('POST', a.ig.id + '/media', { image_url: x.url, alt_text: x.alt, is_carousel_item: true })).id)));
    return ready((await a.call('POST', a.ig.id + '/media', { media_type: 'CAROUSEL', children: kids.join(','), caption: post.caption })).id);
  });
}
export async function igPublish(a, container) {
  try { return (await a.call('POST', a.ig.id + '/media_publish', { creation_id: container })).id; }
  catch (e) {
    // Unklar? Der Container weiß, ob er veröffentlicht wurde. Nur nachsehen, nie noch einmal senden.
    const s = await a.call('GET', container, { fields: 'status_code' }).catch(() => null);
    if (s?.status_code === 'PUBLISHED') return 'container:' + container;
    throw e;
  }
}
/* Facebook: ein Bild direkt, mehrere erst unveröffentlicht hochladen und dann an einen Beitrag hängen */
export async function fbPrepare(a, post) {
  if (post.video_url || post.images.length === 1) return null;
  return before(() => Promise.all(post.images.map(async (x) => (await a.call('POST', a.page.id + '/photos', { url: x.url, published: false, alt_text_custom: x.alt })).id)));
}
export async function fbPublish(a, post, photos) {
  if (post.video_url) return (await a.call('POST', a.page.id + '/videos', { file_url: post.video_url, description: post.caption })).id;
  if (!photos) { const d = await a.call('POST', a.page.id + '/photos', { url: post.images[0].url, caption: post.caption, alt_text_custom: post.images[0].alt }); return d.post_id || d.id; }
  const p = { message: post.caption }; photos.forEach((id, i) => { p[`attached_media[${i}]`] = { media_fbid: id }; });
  return (await a.call('POST', a.page.id + '/feed', p)).id;
}

/* Einen belegten Beitrag senden. save(result) wird vor und nach jedem Veröffentlichen aufgerufen, damit bei einem Absturz klar ist, wo es stand. */
export async function send(a, post, save, opt) {
  const res = { ...(post.result || {}) }, set = async (c, x) => { res[c] = x; await save({ ...res }); };
  const run = { instagram: async () => { const c = await igPrepare(a, post, opt); await set('instagram', { state: 'sendet', container: c }); return igPublish(a, c); },
    facebook: async () => { const p = await fbPrepare(a, post); await set('facebook', { state: 'sendet' }); return fbPublish(a, post, p); } };
  for (const c of post.channels) {
    if (res[c]?.state) continue; // steht schon oder ist offen: nie ein zweites Mal
    let id; try { id = await run[c](); }
    catch (e) { await set(c, { ...(res[c] || {}), state: e.clear ? 'fehler' : 'unklar', error: clean(e.message) }); continue; }
    await set(c, { state: 'fertig', id: String(id ?? '') });
  }
  const s = post.channels.map((c) => res[c].state);
  return { result: res, status: s.includes('unklar') || s.includes('sendet') ? 'unklar' : s.every((x) => x === 'fertig') ? 'fertig' : s.includes('fertig') ? 'teilweise' : 'fehler' };
}
