/* Standort eines Leads auf einer hellen Karte, mit Entfernung zum Kunden.
   Angegeben = PLZ oder Ort aus den Antworten (genau). Geschätzt = Ort aus den Verbindungsdaten (api/ort), mit Hinweis.
   Daten liegen bei TapTell in assets/geo/ (Quellen in QUELLE.txt) und werden erst beim Öffnen geladen. */
var GEO = {p:{}, o:{}, k:null};
var GEO_BASE = '/assets/geo/';
function geoTxt(name){ return fetch(GEO_BASE + name, {credentials:'omit'}).then(function(r){ if(!r.ok) throw 0; return r.text(); }); }
function geoParse(txt, into){ txt.split('|').forEach(function(r){ var a = r.split(','); if(a.length === 3) into[a[0]] = [+a[1] / 100, +a[2] / 100]; }); }
function geoNorm(s){ return String(s || '').toLowerCase().replace(/\s*\(.*?\)\s*/g, ' ').replace(/[|,]/g, ' ').replace(/\s+/g, ' ').trim(); }
/* PLZ → [lat, lon] */
function geoPlz(plz){
  plz = String(plz || '').replace(/\D/g, ''); if(plz.length !== 5) return Promise.resolve(null);
  var d = plz[0], ld = function(){ return GEO.p[plz] || null; };
  if(GEO.p['_' + d]) return Promise.resolve(ld());
  return geoTxt('p' + d + '.txt').then(function(t){ geoParse(t, GEO.p); GEO.p['_' + d] = 1; return ld(); }).catch(function(){ return null; });
}
/* Ortsname → [lat, lon] */
function geoOrt(name){
  var k = geoNorm(name); if(!k) return Promise.resolve(null);
  var b = k.normalize('NFD')[0]; b = b >= 'a' && b <= 'z' ? b : '_';
  var ld = function(){ return GEO.o[k] || GEO.o[k.split(/[ -]/)[0]] || null; };
  if(GEO.o['_' + b]) return Promise.resolve(ld());
  return geoTxt('o' + b + '.txt').then(function(t){ geoParse(t, GEO.o); GEO.o['_' + b] = 1; return ld(); }).catch(function(){ return null; });
}
function geoKreise(){
  if(GEO.k) return Promise.resolve(GEO.k);
  return fetch(GEO_BASE + 'kreise.json', {credentials:'omit'}).then(function(r){ return r.json(); }).then(function(js){
    GEO.k = js.map(function(k){ return {n:k.n, d:k.d.map(function(a){ var pts = [], b = [1e9, 1e9, -1e9, -1e9]; for(var i = 0; i < a.length; i += 2){ var lo = a[i] / 100, la = a[i + 1] / 100; pts.push([lo, la]); b[0] = Math.min(b[0], lo); b[1] = Math.min(b[1], la); b[2] = Math.max(b[2], lo); b[3] = Math.max(b[3], la); } return {pts:pts, b:b}; })}; });
    return GEO.k;
  }).catch(function(){ return []; });
}
function geoKm(a, b){ var R = 6371, r = Math.PI / 180, dl = (b[0] - a[0]) * r, dn = (b[1] - a[1]) * r, x = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dn / 2) * Math.sin(dn / 2); return 2 * R * Math.asin(Math.sqrt(x)); }

/* Wo kommt der Lead her? Zuerst die Antworten, sonst die Verbindungsdaten */
function leadLoc(l){
  var fl = l.fields || [], plz = '', ort = '';
  fl.forEach(function(x){
    var k = (x.key || '') + ' ' + (x.label || ''), v = String(x.value || '').trim();
    if(!plz && /plz|postleitzahl|zip|postcode/i.test(k)){ var m = v.match(/\b\d{5}\b/); if(m) plz = m[0]; var rest = v.replace(/\b\d{5}\b/, '').trim(); if(rest && !ort) ort = rest; }
    else if(!ort && /\b(ort|stadt|wohnort|city|gemeinde)\b/i.test(k) && v && v.length < 60 && !/\d{6,}/.test(v)){ var m2 = v.match(/^(\d{5})\s+(.+)$/); if(m2){ plz = plz || m2[1]; ort = m2[2]; } else ort = v; }
  });
  if(plz || ort) return {kind:'given', plz:plz, ort:ort, text:[plz, ort].filter(Boolean).join(' ')};
  var g = l.geo || {};
  if(g.city && (!g.country || g.country === 'DE')) return {kind:'est', ort:g.city, text:leadPlace(l)};
  if(leadPlace(l)) return {kind:'est', text:leadPlace(l), none:true};
  return null;
}
function clientLoc(l){
  var f = getF(l.funnelId), c = f && f.clientId ? clientById(f.clientId) : null;
  var d = (c && c.data) || {}, zip = String(d.zip || (c && c.zip) || '').trim(), city = String(d.city || (c && c.city) || '').trim();
  if(!c || !(zip || city)) return null;
  return {name:c.name, plz:zip, ort:city, text:[zip, city].filter(Boolean).join(' ')};
}
function locCoords(x){ if(!x) return Promise.resolve(null); return geoPlz(x.plz).then(function(p){ return p || (x.ort ? geoOrt(x.ort) : null); }); }

/* Geschätzter Ort: seit 23.12.2026 nur für den Admin, er hat Kunden irritiert. Wieder für alle zeigen: true (gilt auch für die Lead-Seite).
   Solange er aus ist, zählt er auch nicht im Score, damit Kunde und Admin dieselbe Zahl sehen. */
var GEO_EST_ALL = false;
function estOk(){ return GEO_EST_ALL || isAdmin(); }
function locShow(l){ var x = leadLoc(l); return x && x.kind === 'est' && !estOk() ? null : x; }

var GEO_HINT = 'Der Ort ist nur geschätzt. Er zeigt oft einen Knotenpunkt des Internetanbieters, nicht den Wohnort. Vor allem im Mobilfunk kann er weit daneben liegen. Frag im Gespräch am besten kurz nach der PLZ.';
function geoInfo(){ return '<span class="gio" tabindex="0" role="note" aria-label="'+esc(GEO_HINT)+'">'+I('info', 13)+'<span class="giot" aria-hidden="true">'+esc(GEO_HINT)+'</span></span>'; }

/* Karte zeichnen: Landkreise im Ausschnitt, Lead, Kunde, Linie mit Entfernung */
function geoMapSvg(A, B, est, K, nA, nB){
  var W = 640, H = 340, pts = [A].concat(B ? [B] : []);
  var la0 = pts.reduce(function(s, p){ return s + p[0]; }, 0) / pts.length, lo0 = pts.reduce(function(s, p){ return s + p[1]; }, 0) / pts.length, cs = Math.cos(la0 * Math.PI / 180);
  var spanKm = Math.max(B ? geoKm(A, B) * 1.7 : 0, est ? 60 : 36), kmPx = Math.min(W, H * 1.6) / spanKm;
  var P = function(lo, la){ return [W / 2 + (lo - lo0) * cs * 111.32 * kmPx, H / 2 - (la - la0) * 110.57 * kmPx]; };
  var dLo = (W / 2) / (cs * 111.32 * kmPx) + .1, dLa = (H / 2) / (110.57 * kmPx) + .1;
  var inV = function(b){ return b[2] > lo0 - dLo && b[0] < lo0 + dLo && b[3] > la0 - dLa && b[1] < la0 + dLa; };
  var inside = function(pt, poly){ var c = false; for(var i = 0, j = poly.length - 1; i < poly.length; j = i++){ var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1]; if(((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi)) c = !c; } return c; };
  var paths = '', own = '';
  (K || []).forEach(function(k){ k.d.forEach(function(r){ if(!inV(r.b)) return; var d = 'M' + r.pts.map(function(p){ var q = P(p[0], p[1]); return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z'; if(inside([A[1], A[0]], r.pts)) own += '<path class="gk on" d="'+d+'"/>'; else paths += '<path class="gk" d="'+d+'"/>'; }); });
  var a = P(A[1], A[0]), b = B ? P(B[1], B[0]) : null;
  var line = '';
  if(b){ var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, bend = Math.min(60, len * .18), cx = mx - dy / len * bend, cy = my + dx / len * bend;
    line = '<path class="gl" pathLength="1" d="M'+a[0].toFixed(1)+' '+a[1].toFixed(1)+'Q'+cx.toFixed(1)+' '+cy.toFixed(1)+' '+b[0].toFixed(1)+' '+b[1].toFixed(1)+'"/>'; }
  /* Maßstab: runde Kilometerzahl, etwa ein Sechstel der Breite */
  var sk = [1, 2, 5, 10, 20, 50, 100, 200].filter(function(v){ return v * kmPx <= W / 5; }).pop() || 1, sw = sk * kmPx;
  var pin = function(p, cls, inner){ return '<g class="gp '+cls+'" transform="translate('+p[0].toFixed(1)+' '+p[1].toFixed(1)+')"><g class="gpi">'+inner+'</g></g>'; };
  return '<svg class="gmap" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Karte mit dem Standort'+(B ? ' und dem Kunden' : '')+'"><rect class="gbg" width="'+W+'" height="'+H+'"/>'+paths+own
    + (est ? '<circle class="gest" cx="'+a[0].toFixed(1)+'" cy="'+a[1].toFixed(1)+'" r="'+Math.max(26, 8 * kmPx).toFixed(1)+'"/>' : '')
    + line
    + (b ? pin(b, 'c', '<circle r="15" class="gpb"/><path class="gph" d="M-6 1.5L0-4.5 6 1.5V7H-6Z"/>') : '')
    + pin(a, 'l', '<circle r="22" class="gpr"/><circle r="15" class="gpb"/><circle r="5.5" class="gpd"/>')
    + (nA ? '<text class="gn" x="'+a[0].toFixed(1)+'" y="'+(a[1] + 36).toFixed(1)+'">'+esc(nA)+'</text>' : '')
    + (b && nB && Math.hypot(b[0] - a[0], b[1] - a[1]) > 60 ? '<text class="gn" x="'+b[0].toFixed(1)+'" y="'+(b[1] + 30).toFixed(1)+'">'+esc(nB)+'</text>' : '')
    + '<g class="gsc" transform="translate(16 '+(H - 18)+')"><path d="M0 0H'+sw.toFixed(1)+'M0 -4V0M'+sw.toFixed(1)+' -4V0"/><text x="'+(sw + 8).toFixed(1)+'" y="4">'+sk+' km</text></g>'
    + '</svg>';
}
function fmtKm(km){ return km < 1 ? 'unter 1 km' : km < 10 ? 'ca. ' + km.toFixed(1).replace('.', ',') + ' km' : 'ca. ' + Math.round(km) + ' km'; }

function openGeo(l){
  var L = locShow(l); if(!L) return;
  var C = clientLoc(l), est = L.kind === 'est';
  var row = function(cls, ic, lb, val, tag){ return '<div class="gr '+cls+'"><span class="gri">'+ic+'</span><div><small>'+lb+'</small><b>'+esc(val)+'</b></div>'+(tag || '')+'</div>'; };
  var body = '<div class="gwrap"><div class="gcard is-load"><div class="gload"><span></span>Karte wird geladen …</div></div>'
    + '<div class="ginfo">'
    + row('l', '<i class="gdot"></i>', est ? 'Standort der Anfrage, geschätzt' : 'Standort der Anfrage, angegeben', L.text, est ? geoInfo() : '<span class="gtag">Angegeben</span>')
    + (C ? row('c', I('folder', 14), C.name, C.text) : '<p class="gnoc">'+(isAdmin() ? 'Trag beim Kunden eine Anschrift ein, dann siehst du hier die Entfernung.' : 'Mit einer Anschrift im Konto siehst du hier die Entfernung.')+'</p>')
    + '<div class="gdist" hidden><span class="gkm"></span><small>Luftlinie'+(est ? ', geschätzt' : '')+'</small></div>'
    + '</div></div>';
  modal({title:'Standort', sub:l.name || l.email || '', size:'mid gmod', body:body, onOpen:function(bg){
    Promise.all([L.none ? null : locCoords(L), locCoords(C), geoKreise()]).then(function(r){
      var card = bg.querySelector('.gcard'); if(!card) return;
      if(!r[0]){ card.classList.remove('is-load'); card.innerHTML = '<div class="gload none">'+I('info', 16)+'Für diesen Ort gibt es keine Kartendaten.</div>'; return; }
      card.innerHTML = geoMapSvg(r[0], r[1], est, r[2], L.ort || L.text, C && (C.ort || C.text)); card.classList.remove('is-load');
      if(r[1]){ var d = bg.querySelector('.gdist'); d.hidden = false; d.querySelector('.gkm').textContent = fmtKm(geoKm(r[0], r[1])); }
    });
  }});
}
