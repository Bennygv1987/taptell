// Datei aus einem Funnel hochladen (z. B. Lebenslauf), ohne Anmeldung.
//   POST multipart/form-data: slug, file  →  {path} · {error:'gross'|'typ'|'voll'|'aus'}
// Nur für veröffentlichte Funnels mit Upload-Feld, höchstens 10 MB, nur PDF, Bilder und Word,
// höchstens 500 Dateien je Funnel und Tag. Der Speicher „lead-files“ ist privat (supabase/lead-files.sql).
//
// Einrichten:  supabase functions deploy lead-file --no-verify-jwt
import { createClient } from 'npm:@supabase/supabase-js@2.119.0';

const env = (k: string) => Deno.env.get(k) ?? '';
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const MAX = 10 * 1024 * 1024, PER_DAY = 500;
const TYPES: Record<string, string> = {
  'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'image/heif': 'heif',
  'application/msword': 'doc', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
};
// Manche Handys schicken keinen Typ mit: dann nach Endung
const BY_EXT: Record<string, string> = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'aus' }, 405);
  try {
    if (+(req.headers.get('content-length') ?? 0) > MAX + 64 * 1024) return json({ error: 'gross' }, 413);
    const form = await req.formData().catch(() => null);
    const slug = String(form?.get('slug') ?? ''), file = form?.get('file');
    if (!/^[a-z0-9-]{1,80}$/.test(slug) || !(file instanceof File)) return json({ error: 'aus' }, 400);
    if (file.size > MAX) return json({ error: 'gross' }, 413);
    if (!file.size) return json({ error: 'typ' }, 400);
    const ext0 = (file.name.split('.').pop() ?? '').toLowerCase();
    const type = TYPES[file.type] ? file.type : BY_EXT[ext0] ?? '';
    if (!type) return json({ error: 'typ' }, 415);

    const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: f } = await admin.from('funnels').select('id, pages').eq('slug', slug).eq('status', 'live').is('deleted_at', null).maybeSingle();
    if (!f || !JSON.stringify(f.pages ?? []).includes('"type":"upload"')) return json({ error: 'aus' }, 404);
    const { data: n } = await admin.rpc('lead_file_count', { p_fid: f.id });
    if ((n ?? 0) >= PER_DAY) return json({ error: 'voll' }, 429);

    const path = `${f.id}/${crypto.randomUUID()}.${TYPES[type]}`;
    const { error } = await admin.storage.from('lead-files').upload(path, file, { contentType: type, upsert: false });
    if (error) throw new Error(error.message);
    return json({ path });
  } catch (e) {
    console.error(e);
    return json({ error: 'aus' }, 500);
  }
});
