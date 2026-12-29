// Supabase Edge Function „social-post“: veröffentlicht geplante Beiträge auf Instagram und Facebook (supabase/social.sql, _shared/social.mjs).
// Aufruf nur aus der Datenbank mit x-taptell-secret:
//   {action:'run'}          den nächsten fälligen Beitrag senden (pg_cron alle 10 Minuten, höchstens einer)
//   {action:'check'}        Zugang prüfen: Name der Seite, Instagram-Konto, Tageslimit. Ändert nichts.
//   {action:'probe', id}    Bilder und Text bei Instagram vorbereiten, ohne zu veröffentlichen (verfällt nach 24 Stunden)
// Secrets: META_SOCIAL_TOKEN (Token eines Systemnutzers), META_SOCIAL_PAGE_ID (Nummer der TapTell-Seite). Ohne beide passiert nichts.
// Deploy: supabase functions deploy social-post --no-verify-jwt
import { createClient } from 'npm:@supabase/supabase-js@2.119.0';
import { access, igPrepare, send } from '../_shared/social.mjs';

const env = (k: string) => (Deno.env.get(k) ?? '').trim();
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const pub = (path: string) => `${env('SUPABASE_URL')}/storage/v1/object/public/social/${path}`;
const withUrls = (p: any) => ({ ...p, video_url: p.video ? pub(p.video) : null, images: p.images.map((x: any) => ({ ...x, url: pub(x.path) })) });
const LABEL: Record<string, string> = { instagram: 'Instagram', facebook: 'Facebook', fertig: 'veröffentlicht', fehler: 'nicht veröffentlicht', unklar: 'unklar, bitte nachsehen', sendet: 'unklar, bitte nachsehen' };

async function run(db: any) {
  const alert = (key: string, title: string, body: string) => db.rpc('raise_alert', { p_key: key, p_title: title, p_body: body });
  const { data: set, error: e0 } = await db.from('social_settings').select('*').eq('id', 1).single(); if (e0) throw new Error(e0.message);
  if (!set.on) return { skipped: 'ausgeschaltet' };
  // Zugang zuerst: Solange er nicht stimmt, wird kein Beitrag belegt
  let a: any;
  try {
    if (!set.page_id) throw new Error('Seite und Instagram-Konto sind noch nicht bestätigt');
    a = await access({ token: env('META_SOCIAL_TOKEN'), pageId: env('META_SOCIAL_PAGE_ID'), confirmed: set });
  } catch (e) { const why = String((e as Error).message); await alert('social:zugang', 'Social Media: Zugang funktioniert nicht', 'Geplante Beiträge gehen nicht raus.\nGrund: ' + why); return { skipped: why }; }
  const { data: post, error } = await db.rpc('social_claim'); if (error) throw new Error(error.message);
  if (!post) return { skipped: 'nichts fällig' };
  // Speichern muss klappen, bevor veröffentlicht wird: sonst Abbruch, der Beitrag wird „unklar“ und nicht wiederholt
  const save = async (result: any, more: any = {}) => { const { data, error } = await db.from('social_posts').update({ result, updated_at: new Date().toISOString(), ...more }).eq('id', post.id).eq('status', 'sendet').select('id'); if (error || data?.length !== 1) throw new Error('Speichern: ' + (error?.message ?? 'Beitrag ist nicht mehr belegt')); };
  const r = await send(a, withUrls(post), save);
  await save(r.result, { status: r.status, sent_at: r.status === 'fertig' || r.status === 'teilweise' ? new Date().toISOString() : null });
  if (r.status !== 'fertig') await alert('social:' + post.id, 'Social-Media-Beitrag nicht vollständig', ['Beitrag: ' + post.id, ...Object.entries(r.result).map(([c, x]: any) => `${LABEL[c]}: ${LABEL[x.state]}${x.error ? ' – ' + x.error : ''}`), 'TapTell sendet ihn nicht von selbst noch einmal.'].join('\n'));
  return { id: post.id, status: r.status };
}

Deno.serve(async (req) => {
  try {
    if (!env('LEAD_NOTIFY_SECRET') || req.headers.get('x-taptell-secret') !== env('LEAD_NOTIFY_SECRET')) return json({ error: 'Ungültig' }, 401);
    const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false, autoRefreshToken: false } });
    const body = await req.json().catch(() => ({}));
    if (body.action === 'run') return json(await run(db));
    if (body.action === 'check' || body.action === 'probe') {
      const a = await access({ token: env('META_SOCIAL_TOKEN'), pageId: env('META_SOCIAL_PAGE_ID') });
      if (body.action === 'check') {
        const limit = a.ig ? await a.call('GET', a.ig.id + '/content_publishing_limit', { fields: 'quota_usage,config' }).catch((e: Error) => ({ error: e.message })) : null;
        return json({ ok: true, page: a.page, instagram: a.ig, limit });
      }
      const { data: post } = await db.from('social_posts').select('*').eq('id', String(body.id)).maybeSingle(); if (!post) return json({ error: 'Beitrag nicht gefunden' }, 404);
      const container = await igPrepare(a, withUrls(post), { wait: 2500, tries: 40 });
      return json({ ok: true, published: false, container });
    }
    return json({ error: 'Unbekannte Aktion' }, 400);
  } catch (e) { return json({ error: String((e as Error)?.message ?? e).slice(0, 400) }, 500); }
});
