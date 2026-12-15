/* TapTell – ungefährer Ort eines Besuchers als Vercel Edge Function.
   Vercel ermittelt Ort, Region und Land aus der IP-Adresse; zurück geht nur das Ergebnis.
   Die IP-Adresse selbst wird hier weder gelesen noch gespeichert oder weitergegeben.
   Der Player ruft die Adresse nur auf, wenn der Funnel es eingeschaltet hat (settings.geo). */
export const config = {runtime: 'edge'};

const DE = {BW: 'Baden-Württemberg', BY: 'Bayern', BE: 'Berlin', BB: 'Brandenburg', HB: 'Bremen', HH: 'Hamburg', HE: 'Hessen', MV: 'Mecklenburg-Vorpommern',
  NI: 'Niedersachsen', NW: 'Nordrhein-Westfalen', RP: 'Rheinland-Pfalz', SL: 'Saarland', SN: 'Sachsen', ST: 'Sachsen-Anhalt', SH: 'Schleswig-Holstein', TH: 'Thüringen'};
const clean = s => { try { s = decodeURIComponent(s || ''); } catch (e) { s = ''; } return s.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 60); };

export default function handler(req) {
  const h = req.headers, cc = clean(h.get('x-vercel-ip-country')).toUpperCase().slice(0, 2), rc = clean(h.get('x-vercel-ip-country-region'));
  const out = {};
  const city = clean(h.get('x-vercel-ip-city')); if (city) out.city = city;
  if (cc === 'DE' && DE[rc]) out.region = DE[rc];
  if (cc) out.country = cc;
  return new Response(JSON.stringify(out), {headers: {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff'
  }});
}
