/* Bewerber-Score: wie vollständig und erreichbar eine Bewerbung ist und wie gut sie zu dem passt, was der Betrieb sucht.
   Passung kommt aus den Markierungen im Editor: bei Auswahlfragen hat jede Antwort o.fit = 'gut' | 'nein' (leer = neutral).
   Gleiche logarithmische Kurve und Stufen wie der Lead-Score, nie abwertend. Nur im Dashboard. */
var BW_INFO = 'Der Bewerber-Score ist ein interner, logarithmisch gewichteter Algorithmus. Er bewertet jede Bewerbung anhand mehrerer Datenpunkte: Erreichbarkeit, Vollständigkeit, Unterlagen und wie gut die Antworten zu den im Funnel markierten Wünschen passen. Er ersetzt kein Gespräch: Auch Bewerber mit niedrigerem Score können super passen.';
/* Markierte Antworten des Funnels: {key: {label: 'gut'|'nein'}} plus Frage-Text */
function bwMarks(f){
  var m = {}; if(!f || !f.pages) return m;
  f.pages.forEach(function(p){ (p.blocks || []).forEach(function(b){
    if(b.type !== 'choice') return; var pr = b.props || {}, k = String(pr.key || b.id), o = {}, any = false;
    (pr.options || []).forEach(function(x){ if(x.fit === 'gut' || x.fit === 'nein'){ o[String(x.label || '').trim()] = x.fit; any = true; } });
    if(any) m[k] = {o:o, q:pr.question || pr.label || k};
  }); });
  return m;
}
function bwScore(l){
  if(!l || !isBw(l)) return null;
  var ck = 'bw|' + l.id + '|' + (l.updatedAt || '');
  if(LS_CACHE[ck]) return LS_CACHE[ck];
  var parts = [], n = 0, add = function(label, p, m, note){ parts.push({label:label, p:Math.max(0, Math.min(m, Math.round(p))), m:m, note:note}); };
  var fl = l.fields || [], f = getF(l.funnelId);
  var tel = l.phone || (fl.filter(function(x){ return x.inputType === 'tel'; })[0] || {}).value;
  var mail = String(l.email || (fl.filter(function(x){ return x.inputType === 'email'; })[0] || {}).value || '').trim().toLowerCase();
  var t = lsPhone(tel), e = lsMail(mail), nm = lsName(givenName(l));
  n += 3;
  add('Telefon', t >= 2 ? 20 : t === 1.5 ? 17 : t ? 6 : 0, 20, t === 3 ? 'Handynummer, plausibel' : t === 2 ? 'Festnetz, plausibel' : t === 1.5 ? 'Ausländische Nummer' : t ? 'Nummer bitte prüfen' : 'Nicht angegeben');
  add('E-Mail', e === 2 ? 8 : e ? 3 : 0, 8, e === 2 ? 'Adresse plausibel' : e ? 'Adresse bitte prüfen' : 'Nicht angegeben');
  add('Name', nm === 2 ? 6 : nm ? 4 : 0, 6, nm === 2 ? 'Vor- und Nachname' : nm ? 'Nur teilweise' : 'Nicht angegeben');
  /* Vollständigkeit */
  var ans = fl.filter(function(x){ return LS_Q[x.type] && x.type !== 'upload' && x.inputType !== 'email' && x.inputType !== 'tel' && !/name|mail|phone|telefon|plz|zip|^(ort|stadt|wohnort)$/i.test(x.key || ''); });
  var upN = f ? (f.pages || []).reduce(function(c, p){ return c + (p.blocks || []).filter(function(b){ return b.type === 'upload'; }).length; }, 0) : 0;
  var q = Math.max(lsQuestions(f, l) - upN, ans.length);
  if(q){ n++; add('Angaben', 14 * Math.min(1, ans.length / q), 14, ans.length + ' von ' + q + ' Fragen'); }
  /* Unterlagen: nur wenn der Funnel ein Upload-Feld hat */
  var hasUp = f && (f.pages || []).some(function(p){ return (p.blocks || []).some(function(b){ return b.type === 'upload'; }); });
  if(hasUp){ n++; var up = fl.filter(function(x){ return x.type === 'upload' && (x.file || x.value); }).length; add('Unterlagen', up ? 12 : 0, 12, up ? (up > 1 ? up + ' Dateien' : 'Datei angehängt') : 'Keine Datei'); }
  /* Sorgfalt: Zeit und eigene Worte */
  var dur = +l.durationSec, txt = fl.filter(function(x){ return x.type === 'textarea'; }).map(function(x){ return String(x.value || '').trim(); }).filter(Boolean);
  if(dur > 0 || txt.length){ n++; var sp = (dur >= 60 ? 6 : dur >= 25 ? 4 : dur > 0 ? 2 : 3) + (txt.some(function(x){ return x.length >= 40; }) ? 4 : txt.length ? 2 : 0); add('Sorgfalt', sp, 10, (dur > 0 ? (dur >= 60 ? 'In Ruhe ausgefüllt' : dur >= 25 ? 'Zügig ausgefüllt' : 'Sehr schnell ausgefüllt') : 'Ausgefüllt') + (txt.some(function(x){ return x.length >= 40; }) ? ', mit eigenen Worten' : '')); }
  /* Passung zu den markierten Wünschen */
  var mk = bwMarks(f), keys = Object.keys(mk), hit = [], fit = 0, cnt = 0;
  keys.forEach(function(k){
    var a = fl.filter(function(x){ return String(x.key) === k; })[0]; if(!a || !a.value) return;
    var vals = String(a.value).split(/,\s*/).map(function(x){ return x.trim(); }), sc = null;
    vals.forEach(function(v){ var r = mk[k].o[v]; if(r === 'gut') sc = Math.max(sc == null ? 0 : sc, 1); else if(r === 'nein') sc = sc == null ? 0 : sc; else sc = Math.max(sc == null ? 0 : sc, .5); });
    if(sc == null) return; cnt++; fit += sc; hit.push(mk[k].q.replace(/<[^>]+>/g, '') + ': ' + (sc >= 1 ? 'passt' : sc > 0 ? 'neutral' : 'eher nicht'));
  });
  if(cnt){ n += cnt; add('Passung', 30 * fit / cnt, 30, hit.slice(0, 4).join(' · ') + (hit.length > 4 ? ' …' : '')); }
  /* Entfernung zum Betrieb, wenn ein Einzugsgebiet gesetzt ist */
  var gk = typeof leadLoc === 'function' ? LSX.geo[lsGeoKey(l)] : null, cf = f && f.clientId ? clientById(f.clientId) : null, rad = +(((cf && cf.data) || {}).radius || 0);
  if(typeof leadLoc === 'function') lsQueue(l, '');
  if(rad > 0 && gk && gk.km != null && (!gk.est || GEO_EST_ALL)){ n++; var km = gk.km, dm = gk.est ? 6 : 10, dp = km <= rad ? dm : km <= rad * 2 ? dm * (1 - .5 * (km - rad) / rad) : dm * .2;
    add('Entfernung', dp, dm, fmtKm(km) + (km <= rad ? ', im Einzugsgebiet' : ', außerhalb von ' + rad + ' km') + (gk.est ? ' (geschätzt)' : '')); }
  var P = 0, M = 0; parts.forEach(function(x){ P += x.p; M += x.m; });
  var r = M ? P / M : 0, v = Math.round(100 * Math.log(1 + 2 * r) / Math.log(3));
  if(M && (t >= 2 || e === 2) && nm) v = Math.max(v, 50);
  v = Math.max(M ? 20 : 0, Math.min(100, v));
  var tone = LS_TONE.filter(function(x){ return v >= x[0]; })[0];
  var hint = !t && !e ? 'Ohne Kontakt' : t === 1 ? 'Nummer prüfen' : hasUp && !fl.some(function(x){ return x.type === 'upload' && (x.file || x.value); }) ? 'Ohne Unterlagen' : !keys.length ? '' : '';
  return (LS_CACHE[ck] = {v:v, tone:tone[1], label:tone[2], hint:hint, parts:parts, tel:t, mail:e, n:n, bw:true, marks:keys.length,
    sub:'Wie vollständig die Bewerbung ist und wie gut sie zu euren Wünschen passt', info:BW_INFO});
}
/* Ein Score für alles: Lead-Score für Anfragen, Bewerber-Score für Bewerbungen */
function anyScore(l){ return isFb(l) ? null : isBw(l) ? bwScore(l) : leadScore(l); }
