/* Google-Jobsuche: Angaben zur Stelle → JobPosting-Markierung (schema.org).
   Genutzt von api/f.js (Ausgabe) und vom Dashboard (Prüfung, der Build bettet die Datei als TTJob ein).
   Regeln von Google: eine Stelle je Seite, alles Markierte muss auf der Seite sichtbar sein (FP.jobInfo im Player),
   abgelaufene Stellen verschwinden. Doppelte Anzeigen verhindert der Betrieb mit seiner Bestätigung (job.sure). */
export const JOB_TYPES = {FULL_TIME: 'Vollzeit', PART_TIME: 'Teilzeit', INTERN: 'Ausbildung oder Praktikum', TEMPORARY: 'Befristet', CONTRACTOR: 'Freie Mitarbeit', OTHER: 'Minijob oder andere'};
export const JOB_UNITS = {HOUR: 'pro Stunde', MONTH: 'pro Monat', YEAR: 'pro Jahr'};
const txt = (v) => String(v == null ? '' : v).trim();
const day = (v) => /^\d{4}-\d\d-\d\d$/.test(txt(v)) ? txt(v) : '';
/* „2.800“, „15,50“ und „15.50“ */
const num = (v) => { const s = txt(v), n = parseFloat(s.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s); return n > 0 ? n : 0; };

/* Was fehlt noch? Leere Liste = vollständig */
export function jobMissing(j) {
  j = j || {};
  return [!txt(j.title) && 'Berufsbezeichnung', !txt(j.org) && 'Betrieb', !/^\d{5}$/.test(txt(j.zip)) && 'PLZ', !txt(j.city) && 'Ort',
    txt(j.desc).length < 80 && 'Beschreibung (mindestens 80 Zeichen)', !day(j.until) && 'Ablaufdatum'].filter(Boolean);
}
export function jobLive(j, now) {
  return !!(j && j.on && j.sure && !jobMissing(j).length && day(j.until) >= new Date(now || Date.now()).toISOString().slice(0, 10));
}
/* Dieselbe Stelle zweimal? Vergleicht Beruf, Betrieb und Ort ohne Groß/klein, Satzzeichen und (m/w/d) */
export function jobKey(j) {
  const n = (v) => txt(v).toLowerCase().replace(/\((?:[mwdfxi*]\s*[/|,]?\s*)+\)/g, '').replace(/[^a-z0-9äöüß]/g, '');
  return n(j && j.title) + '|' + n(j && j.org) + '|' + txt(j && j.zip);
}
export function jobLd(F, url, now) {
  const j = ((F && F.settings) || {}).job; if (!jobLive(j, now)) return null;
  const h = (s) => txt(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const desc = txt(j.desc).split(/\n{2,}/).map((p) => {
    const L = p.split('\n').map(txt).filter(Boolean), li = L.filter((x) => /^[-•*]\s+/.test(x));
    return li.length && li.length === L.length ? '<ul>' + L.map((x) => '<li>' + h(x.replace(/^[-•*]\s+/, '')) + '</li>').join('') + '</ul>' : L.length ? '<p>' + L.map(h).join('<br>') + '</p>' : '';
  }).join('');
  const o = {'@context': 'https://schema.org/', '@type': 'JobPosting', title: txt(j.title).replace(/\s*\((?:[mwdfxi*]\s*[/|,]?\s*)+\)/gi, ''), description: desc,
    identifier: {'@type': 'PropertyValue', name: txt(j.org), value: 'taptell-' + F.id}, datePosted: day(j.posted) || new Date(now || Date.now()).toISOString().slice(0, 10),
    validThrough: day(j.until) + 'T23:59', hiringOrganization: {'@type': 'Organization', name: txt(j.org)},
    jobLocation: {'@type': 'Place', address: {'@type': 'PostalAddress', postalCode: txt(j.zip), addressLocality: txt(j.city), addressCountry: 'DE'}}, directApply: true, url};
  if (txt(j.street)) o.jobLocation.address.streetAddress = txt(j.street);
  if (/^https?:\/\//.test(txt(j.site))) o.hiringOrganization.sameAs = txt(j.site);
  const ty = (Array.isArray(j.type) ? j.type : [j.type]).filter((x) => JOB_TYPES[x]); if (ty.length) o.employmentType = ty;
  const a = num(j.min), b = num(j.max);
  if ((a || b) && JOB_UNITS[j.unit]) o.baseSalary = {'@type': 'MonetaryAmount', currency: 'EUR', value: Object.assign({'@type': 'QuantitativeValue', unitText: j.unit}, a && b && b > a ? {minValue: a, maxValue: b} : {value: a || b})};
  return o;
}
