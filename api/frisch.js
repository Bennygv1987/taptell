/* TapTell – Veröffentlichen ohne Wartezeit (Vercel Function, Node).
   Bewusst nicht „edge“: Die Schnittstelle zum Löschen gibt es nur in der Node-Umgebung.
   Das Dashboard meldet nach dem Speichern, welcher Funnel sich geändert hat. Diese Funktion löscht genau dessen
   Seiten weltweit aus dem CDN (Marken „fn-<id>“ und „fs-<adresse>“, gesetzt in api/f.js): Der nächste Aufruf
   bekommt sofort den neuen Stand. Klappt das nicht, gilt der kurze Zwischenspeicher wie bisher.
   Nur für angemeldete Konten, die den Funnel sehen dürfen – das prüft Supabase mit dem mitgeschickten Anmelde-Token. */
import TPL from './_f-template.js';

const CFG = (() => { const m = TPL.match(/window\.FS_CONFIG=(\{[^<]*?\});/); try { return JSON.parse(m[1]); } catch (e) { return {}; } })();
const json = (o, s) => new Response(JSON.stringify(o), {status: s || 200, headers: {'Content-Type': 'application/json', 'Cache-Control': 'no-store'}});
/* Dieselbe Schnittstelle, die auch das Paket @vercel/functions nutzt (dangerouslyDeleteByTag) */
const purgeApi = () => { const c = globalThis[Symbol.for('@vercel/request-context')]; return c && c.get && (c.get() || {}).purge; };

/* Status ohne Anmeldung: Steht die Lösch-Funktion bereit? */
export function GET() { return json({cdn: !!purgeApi()}); }

export async function POST(req) {
  const auth = req.headers.get('authorization') || '';
  let id = '';
  try { id = String((await req.json()).id || ''); } catch (e) {}
  if (!/^Bearer \S{20,}$/.test(auth) || !/^[\w-]{1,64}$/.test(id)) return json({ok: false}, 400);
  try {
    /* Admins lesen die Tabelle, Kunden nur ihre Sicht (sie dürfen Preise aus einem Angebot übernehmen) */
    let row = null;
    for (const t of ['funnels', 'client_funnels']) {
      const r = await fetch(CFG.supabaseUrl + '/rest/v1/' + t + '?select=id,slug&id=eq.' + id, {headers: {apikey: CFG.supabaseAnonKey, Authorization: auth}});
      row = r.ok ? (await r.json())[0] : null;
      if (row) break;
    }
    if (!row) return json({ok: false}, 403);
    const api = purgeApi();
    if (!api) return json({ok: false, grund: 'kein CDN'});
    await api.dangerouslyDeleteByTag(['fn-' + row.id].concat(row.slug ? ['fs-' + row.slug] : []));
    return json({ok: true});
  } catch (e) { return json({ok: false}, 502); }
}
