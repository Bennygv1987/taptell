/* ================= ÜBERSICHT (Startseite) =================
   Erster Blick nach dem Login: was seit dem letzten Besuch reingekommen ist und was wartet.
   Kennzahlen, Eingänge, „Braucht dich“, Verlauf, Herkunft – alles aus echten Daten. */

/* Avatare nach dem Verfahren von Boring Avatars (Variante „Beam“ mit Gesicht, boringavatars.com, MIT-Lizenz) –
   lokal erzeugt, kein Aufruf eines fremden Servers; gleicher Name ergibt immer dasselbe Gesicht. Viele Pastelltöne. */
var BA_COLORS = ['#ffc4b8', '#ffd6b0', '#f6e3c6', '#fdeea0', '#e6f5a6', '#c8efb4', '#b3ecd0', '#aeeee6', '#b4e2f7', '#bdd3ff', '#c8c6ff', '#d9c2ff', '#ecc0f7', '#fcc0e6', '#ffc0d2', '#ffcac4'], baN = 0;
function baNum(s){ var n = 2166136261; for(var i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619) >>> 0; return n % 1000003; }
function baDigit(n, p){ return Math.floor((n / Math.pow(10, p)) % 10); }
function baUnit(n, range, idx){ var v = n % range; return idx && baDigit(n, idx) % 2 === 0 ? -v : v; }
function baBool(n, p){ return !(baDigit(n, p) % 2); }
function boringAvatar(name){
  var n = baNum(String(name || '?')), L = BA_COLORS.length, S0 = 36, id = 'ba' + (++baN);
  var wi = n % L, wc = BA_COLORS[wi], bg = BA_COLORS[(wi + 4 + baDigit(n, 3) % 9) % L];
  var ptx = baUnit(n, 10, 1), wtx = ptx < 5 ? ptx + S0 / 9 : ptx, pty = baUnit(n, 10, 2), wty = pty < 5 ? pty + S0 / 9 : pty;
  var rot = baUnit(n, 360), sc = 1 + baUnit(n, S0 / 12) / 10, open = baBool(n, 2), circle = baBool(n, 1), eye = baUnit(n, 5), mouth = baUnit(n, 3), frot = baUnit(n, 10, 3);
  var ftx = wtx > S0 / 6 ? wtx / 2 : baUnit(n, 8, 1), fty = wty > S0 / 6 ? wty / 2 : baUnit(n, 7, 2), face = '#2b2540';
  return '<svg viewBox="0 0 36 36" aria-hidden="true"><mask id="'+id+'" maskUnits="userSpaceOnUse" x="0" y="0" width="36" height="36"><rect width="36" height="36" rx="72" fill="#fff"/></mask><g mask="url(#'+id+')">'
    + '<rect width="36" height="36" fill="'+bg+'"/><rect x="0" y="0" width="36" height="36" transform="translate('+wtx+' '+wty+') rotate('+rot+' 18 18) scale('+sc+')" fill="'+wc+'" rx="'+(circle ? 36 : 6)+'"/>'
    + '<g transform="translate('+ftx+' '+fty+') rotate('+frot+' 18 18)">'
    + (open ? '<path d="M15 '+(19 + mouth)+'c2 1 4 1 6 0" stroke="'+face+'" fill="none" stroke-linecap="round"/>' : '<path d="M13,'+(19 + mouth)+' a1,0.75 0 0,0 10,0" fill="'+face+'"/>')
    + '<rect x="'+(14 - eye)+'" y="14" width="1.5" height="2" rx="1" fill="'+face+'"/><rect x="'+(20 + eye)+'" y="14" width="1.5" height="2" rx="1" fill="'+face+'"/></g></g></svg>';
}

/* „Personen“: flache Pastell-Figur, Frisur nach Geschlecht. Hautton, Haarfarbe, Frisur, Bart und Ohrringe aus der Namens-Nummer */
var AVP_SKIN = ['#f6d5bd', '#eec3a3', '#e0ab86', '#c48a63', '#9c6845', '#f2cdb0', '#d99f7a', '#7a4f35'];
var AVP_HAIR = ['#2b2540', '#4a3326', '#6b4128', '#3a2a22', '#a86d3c', '#d6ae6e', '#1f1a24', '#8b5a3c'];
var AVP_M = ['M12.8 17c-.4-6 3-9.5 7.4-9.5s7.6 3 7 9.5c-.8-2.6-2.6-4.6-7.2-4.6S13.6 14.4 12.8 17z',
  'M12.6 16.5c-.6-5.6 2.6-9.6 8-9.6 4.2 0 7.4 2.6 6.8 8.8-1.6-2.4-4.2-3.6-7-3.4-2.6.2-5 1.6-7.8 4.2z',
  'M13 15.6c0-4.7 3.1-7.4 7-7.4s7 2.7 7 7.4c-1.8-1.7-4.2-2.5-7-2.5s-5.2.8-7 2.5z',
  'M12.7 16.8c-1-3.4.2-6.6 2.6-7.8 1-2 3.2-2.6 5-1.8 1.8-.9 4.4-.3 5.4 1.8 2.4 1.2 3.4 4.4 2.4 7.8-.8-2-2-3.2-3.4-3.6-1.4.8-3 .8-4.4.2-1.4.6-3 .6-4.4-.2-1.4.4-2.6 1.6-3.2 3.6z'];
var AVP_WB = ['M11 18c0-7 4-11 9-11s9 4 9 11v12c-2 1-4.5 1.5-6 1v-4h-6v4c-1.5.5-4 0-6-1z',
  'M11.2 18c0-6.6 3.8-10.6 8.8-10.6s8.8 4 8.8 10.6v6.5c-1.6.8-3 1-4.2.8V20h-9.2v5.3c-1.2.2-2.6 0-4.2-.8z',
  '',
  'M11.4 17.5c0-6.5 3.8-10.5 8.6-10.5s8.6 4 8.6 10.5c0 5 1.6 8 3 10-3 1.6-6 1.4-8 .4l-.6-4h-6l-.6 4c-2 1-5 1.2-8-.4 1.4-2 3-5 3-10z'];
var AVP_WF = ['M12.8 17.5c0-6 3.2-9.5 7.2-9.5s7.4 3.4 7.2 9.5c-2.6-1-5.4-3.2-6.6-5.6-1.4 2.6-4.4 4.6-7.8 5.6z',
  'M12.6 17c.2-5.8 3.4-9 7.4-9s7.2 3.2 7.4 9c-3-.2-6-1.6-7.4-4-1.4 2.4-4.4 3.8-7.4 4z',
  'M12.8 17c-.2-5.8 3-9 7.2-9s7.4 3.2 7.2 9c-1.4-2.6-4-4.2-7.2-4.2S14.2 14.4 12.8 17z',
  'M12.8 17.5c0-6 3.2-9.5 7.2-9.5s7.4 3.4 7.2 9.5c-1.8-.6-4.6-2.6-5.6-5-1.8 2.6-5.2 4.4-8.8 5z'];
/* „Fotos“: 80 Männer, 80 Frauen (assets/avatars/fotos/m01–m80.jpg, w01–w80.jpg, 160 px). Bild aus der Namens-Nummer, Farbfläche als Platzhalter bis es geladen ist */
function avFoto(name, sex){
  var n = baNum(String(name || '?')), id = 'av' + (++baN), k = String(n % 80 + 1).padStart(2, '0');
  return '<svg viewBox="0 0 40 40" aria-hidden="true"><clipPath id="'+id+'c"><circle cx="20" cy="20" r="20"/></clipPath><g clip-path="url(#'+id+'c)"><rect width="40" height="40" fill="'+AV_G[n % 8][0]+'"/>'
    + '<image href="/assets/avatars/fotos/'+(sex === 'w' ? 'w' : 'm')+k+'.jpg" width="40" height="40" preserveAspectRatio="xMidYMid slice"/></g></svg>';
}
function avPeople(name, sex){
  var n = baNum(String(name || '?')), d = function(p){ return baDigit(n, p); }, id = 'av' + (++baN);
  var bg = AV_G[n % 8][0], shirt = AV_G[(n + 3 + d(2)) % 8][1], skin = AVP_SKIN[d(1) % 8], hair = AVP_HAIR[(d(3) + d(4)) % 8], ink = '#2b2540';
  var k = d(5) % 4, w = sex === 'w', back = w ? AVP_WB[k] : '', front = w ? AVP_WF[k] : AVP_M[k];
  return '<svg viewBox="0 0 40 40" aria-hidden="true"><mask id="'+id+'m" maskUnits="userSpaceOnUse" x="0" y="0" width="40" height="40"><rect width="40" height="40" rx="20" fill="#fff"/></mask><g mask="url(#'+id+'m)">'
    + '<rect width="40" height="40" fill="'+bg+'"/>'
    + (back ? '<path d="'+back+'" fill="'+hair+'"/>' : '')
    + (w && k === 2 ? '<circle cx="20" cy="7.8" r="3.4" fill="'+hair+'"/>' : '')
    + '<path d="M6 40c1-7 6.5-10.5 14-10.5S33 33 34 40z" fill="'+shirt+'"/>'
    + '<path d="M17 23.5h6v5.2c-1 1.2-2 1.8-3 1.8s-2-.6-3-1.8z" fill="'+skin+'"/><path d="M17 25.4c1.8 1.2 4.2 1.2 6 0v-1.9h-6z" fill="'+ink+'" fill-opacity=".12"/>'
    + '<ellipse cx="20" cy="18" rx="7.1" ry="8" fill="'+skin+'"/>'
    + '<circle cx="12.9" cy="19" r="1.3" fill="'+skin+'"/><circle cx="27.1" cy="19" r="1.3" fill="'+skin+'"/>'
    + '<circle cx="17.2" cy="18.6" r=".75" fill="'+ink+'"/><circle cx="22.8" cy="18.6" r=".75" fill="'+ink+'"/>'
    + '<path d="M18.2 22.2c1.1.9 2.5.9 3.6 0" stroke="'+ink+'" stroke-width=".8" fill="none" stroke-linecap="round"/>'
    + '<circle cx="15.6" cy="21" r="1.1" fill="#ff8a8a" fill-opacity=".22"/><circle cx="24.4" cy="21" r="1.1" fill="#ff8a8a" fill-opacity=".22"/>'
    + '<path d="'+front+'" fill="'+hair+'"/>'
    + (!w && d(7) % 3 === 0 ? '<path d="M13.2 19.6c.4 5 3.2 7.5 6.8 7.5s6.4-2.5 6.8-7.5c-1 2-2.6 2.8-3.6 2.8-.8-1-2-1.4-3.2-1.4s-2.4.4-3.2 1.4c-1 0-2.6-.8-3.6-2.8z" fill="'+hair+'" fill-opacity=".9"/><path d="M18.2 22.6c1.1.8 2.5.8 3.6 0" stroke="'+skin+'" stroke-width=".8" fill="none" stroke-linecap="round"/>' : '')
    + (w && d(8) % 2 === 0 ? '<circle cx="12.9" cy="21" r=".7" fill="#f2c14e"/><circle cx="27.1" cy="21" r=".7" fill="#f2c14e"/>' : '')
    + '</g></svg>';
}

/* ---------- Weitere Avatar-Stile, je Kunde wählbar (c.data.avatar, Standard des Admins: app_settings.avatar) ----------
   Alles aus der Namens-Nummer n (baNum), damit api/avatar.js für Mails dasselbe Bild rechnen kann. Reines SVG mit festen
   Farben, damit es auch auf der Lead-Seite (src/lead/) gleich aussieht. Stile: comic, initials, nebel, nebelAnim, geo, silhouette, glass, glassColor */
var AV_STYLES = [['comic', 'Comic'], ['initials', 'Initialen'], ['nebel', 'Farbnebel'], ['nebelAnim', 'Farbnebel, bewegt'], ['geo', 'Geometrie'], ['silhouette', 'Silhouette'], ['glass', 'Glas'], ['glassColor', 'Glas, farbig'], ['people', 'Personen'], ['fotos', 'Fotos']];
var AV_P = [['#ebe7ff', '#5b45e0'], ['#e3f0ff', '#1f6fd1'], ['#e2f6ee', '#0b7a53'], ['#fff0e0', '#a85a0c'], ['#ffe9ef', '#bf2f58'], ['#e4f5f7', '#0f6f7d'], ['#f3ecff', '#7a3fd1'], ['#eef0f4', '#3f3f46']];
var AV_G = [['#c9bfff', '#7b61ff'], ['#bfe0ff', '#3b8df5'], ['#bdeed8', '#14a874'], ['#ffd8ad', '#f59a3c'], ['#ffc2d3', '#f0507a'], ['#cdeef3', '#2aa6b8'], ['#e3d4ff', '#9b6cff'], ['#ffe3c9', '#ff8a5c']];
function avInitials(name){ var p = String(name || '?').replace(/[^\p{L}\p{N}\s'-]/gu, ' ').trim().split(/\s+/).filter(Boolean); if(!p.length) return '?'; if(/@/.test(name) || p.length === 1) return (p[0][0] || '?').toUpperCase(); return (p[0][0] + p[p.length - 1][0]).toUpperCase(); }
function avStill(){ try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){ return false; } }
function avSvg(style, name, sex){
  if(style === 'fotos'){ sex = sex || (typeof sexGuess === 'function' ? sexGuess(name) : null); return sex ? avFoto(name, sex) : avSvg(typeof avAlt === 'function' ? avAlt() : 'glass', name); }
  if(style === 'people'){ sex = sex || (typeof sexGuess === 'function' ? sexGuess(name) : null); return sex ? avPeople(name, sex) : avSvg(typeof avAlt === 'function' ? avAlt() : 'glass', name); }
  if(!style || style === 'comic') return boringAvatar(name);
  var n = baNum(String(name || '?')), id = 'av' + (++baN), P = AV_P[n % 8], d = function(p){ return baDigit(n, p); };
  var head = '<svg viewBox="0 0 40 40" aria-hidden="true"><mask id="'+id+'m" maskUnits="userSpaceOnUse" x="0" y="0" width="40" height="40"><rect width="40" height="40" rx="20" fill="#fff"/></mask><g mask="url(#'+id+'m)">', foot = '</g></svg>';
  var txt = function(fill, op){ var t = avInitials(name); return '<text x="20" y="20" dy=".36em" text-anchor="middle" font-family="Inter,-apple-system,system-ui,sans-serif" font-size="'+(t.length > 1 ? 14.5 : 16)+'" font-weight="650" fill="'+fill+'"'+(op ? ' fill-opacity="'+op+'"' : '')+'>'+t+'</text>'; };
  /* drei weiche Farbflecken, Lage aus den Ziffern von n */
  var blobs = function(cols, blur, anim){
    var b = '<filter id="'+id+'b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="'+blur+'"/></filter>';
    var c1 = [8 + d(1) * 2.4, 8 + d(2) * 2.4], c2 = [8 + d(3) * 2.4, 8 + d(4) * 2.4], c3 = [20 + (d(5) - 4.5) * 2, 20 + (d(6) - 4.5) * 2];
    var g1 = '<circle cx="'+c1[0]+'" cy="'+c1[1]+'" r="14" fill="'+cols[0]+'"/>', g2 = '<circle cx="'+c2[0]+'" cy="'+c2[1]+'" r="12" fill="'+cols[2]+'" fill-opacity=".85"/>', g3 = '<circle cx="'+c3[0]+'" cy="'+c3[1]+'" r="8" fill="'+cols[3]+'" fill-opacity=".7"/>';
    if(anim && !avStill()){
      var dur = 38 + d(1) * 3;
      g1 = '<g>'+g1+'<animateTransform attributeName="transform" type="rotate" from="0 20 20" to="360 20 20" dur="'+dur+'s" repeatCount="indefinite"/></g>';
      g2 = '<g>'+g2+'<animateTransform attributeName="transform" type="rotate" from="360 20 20" to="0 20 20" dur="'+(dur + 17)+'s" repeatCount="indefinite"/></g>';
      g3 = '<g>'+g3+'<animateTransform attributeName="transform" type="translate" values="0 0;'+(d(2) % 2 ? 4 : -4)+' 3;0 0" dur="'+(dur - 9)+'s" repeatCount="indefinite"/></g>';
    }
    return '<defs>'+b+'</defs><rect width="40" height="40" fill="'+cols[1]+'"/><g filter="url(#'+id+'b)">'+g1+g2+g3+'</g>';
  };
  var A = AV_G[n % 8], B = AV_G[Math.floor(n / 8) % 8], C = AV_G[Math.floor(n / 64) % 8];
  if(style === 'initials') return head + '<rect width="40" height="40" fill="'+P[0]+'"/>' + txt(P[1]) + foot;
  if(style === 'nebel' || style === 'nebelAnim') return head + blobs([A[1], B[0], C[1], A[0]], 6, style === 'nebelAnim') + foot;
  if(style === 'silhouette') return head + '<rect width="40" height="40" fill="'+P[0]+'"/><circle cx="20" cy="16" r="6.5" fill="'+P[1]+'" fill-opacity=".5"/><path d="M7 40c1.5-8.5 7-13 13-13s11.5 4.5 13 13z" fill="'+P[1]+'" fill-opacity=".5"/>' + foot;
  if(style === 'geo'){ var Q = AV_P[(n + 3 + d(5)) % 8];
    return head + '<rect width="40" height="40" fill="'+P[0]+'"/><g transform="rotate('+(d(4) % 4) * 90+' 20 20)"><circle cx="28" cy="12" r="10" fill="'+Q[1]+'" fill-opacity=".85"/><rect x="-4" y="22" width="26" height="26" rx="3" fill="'+P[1]+'" fill-opacity=".75" transform="rotate(12 9 35)"/><path d="M40 40L40 18L18 40Z" fill="'+Q[1]+'" fill-opacity=".55"/></g>' + foot; }
  if(style === 'glass' || style === 'glassColor'){
    var col = style === 'glassColor', pane = col ? '#ffffff' : '#ffffff', po = col ? .3 : .55;
    return head + blobs(col ? [A[1], A[0], B[1], C[1]] : [A[1], '#eef0f5', B[0], C[0]], col ? 5 : 6, false)
      + '<defs><linearGradient id="'+id+'s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity=".6"/></linearGradient>'
      + '<linearGradient id="'+id+'h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'
      + '<circle cx="20" cy="20" r="14.5" fill="'+pane+'" fill-opacity="'+po+'" stroke="url(#'+id+'s)" stroke-width="1"/><ellipse cx="20" cy="12.5" rx="10" ry="5" fill="url(#'+id+'h)"/>'
      + txt(col ? '#ffffff' : '#3f3f46', col ? .96 : .85) + foot; }
  return boringAvatar(name);
}

/* Art des Funnels: fest eingestellt (Funnel → Allgemein → „Art“), sonst aus Name und Inhalt abgeleitet. Gleiche Regeln in _shared/report.mjs (funnelKind) */
function fKind(f){ var k0 = f && f.settings && f.settings.kind; if(k0 && HK[k0]) return k0;
  var s = ((f && f.template) || '') + ' ' + ((f && f.name) || '').toLowerCase();
  if(/feedback|restaurant|bewertung|zufrieden|wie war/.test(s)) return 'feedback';
  if(/recruit|azubi|pflege|bewerb|job|karriere/.test(s)) return 'bewerbung';
  if(/montage|abnahme|bericht|protokoll/.test(s)) return 'bericht';
  if(f && f.pages && FP.allBlocks(f).some(function(b){ return b.type === 'rating'; })) return 'feedback';
  return 'anfrage'; }
/* Leads und Feedback laufen getrennt: eigene Ansicht, eigener Status, eigene Zahlen */
function isFbF(f){ return fKind(f) === 'feedback'; }
/* Wie die Eingänge eines Funnels oder einer Gruppe heißen: nur Bewerbungen, nur Feedback, nur Anfragen, gemischt Eingänge */
function inName(fs){ fs = [].concat(fs || []).filter(Boolean); return fs.length && fs.every(isFbF) ? 'Feedbacks' : fs.length && fs.every(isBwF) ? 'Bewerbungen' : fs.some(isBwF) || fs.some(isFbF) ? 'Eingänge' : 'Anfragen'; }
function leadKind(l){ return fKind(getF(l.funnelId) || {name:l.funnelName}); }
function isFb(l){ return leadKind(l) === 'feedback'; }
function notFb(l){ return !isFb(l); }
/* Ohne Namen steht die E-Mail als Titel; die Zeile darunter sagt dann, dass der Name fehlt */
function leadName(l){ return l.name || l.email || (isFb(l) ? 'Anonym' : 'Ohne Namen'); }
function leadNameH(l){ return l.name || !l.email ? esc(leadName(l)) : '<span class="nmail">'+esc(l.email)+'</span>'; }
function leadSub(l, telFirst){ return l.name || !l.email ? (telFirst && l.phone) || l.email || l.phone || '–' : l.phone || (isFb(l) ? 'Anonym' : 'Ohne Namen'); }
var HK = {anfrage:'Anfragen', feedback:'Feedback', bericht:'Berichte', bewerbung:'Bewerbungen'};
function leadSrc(l){ var u = l.utm || {}, s = String(u.utm_source || '').toLowerCase();
  if(u.ref) return 'QR-Codes & NFC';
  if(u.fbclid || /insta|facebook|meta|fb/.test(s)) return 'Social Media';
  if(u.gclid || /google/.test(s)) return 'Google';
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : 'Direkt & Website'; }
function homeSince(){
  if(S.lastSeen == null){ var k = 'tt.seen.' + ((S.user && S.user.id) || 'x'), prev = 0; try{ prev = +localStorage.getItem(k) || 0; localStorage.setItem(k, Date.now()); }catch(e){}
    S.lastSeen = prev && Date.now() - prev < 30 * 864e5 ? prev : Date.now() - 864e5; }
  return S.lastSeen; }
function homePeriod(){ return {heute:1, w:7, m:30, q:90}[S.hp || 'm']; }
function sumDaily(fs, key, from, to){ var t = 0; for(var ts = from; ts <= to; ts += 864e5){ var k = dayKey(ts); fs.forEach(function(f){ t += ((f.stats.daily || {})[k] || {})[key] || 0; }); } return t; }
function trendTxt(cur, prev, unit){ if(!prev && !cur) return ''; if(!prev) return '<b>'+I('trendUp',13)+'neu</b>'; var d = (cur - prev) / prev * 100, up = d >= 0; if(Math.abs(d) < .05) return '<span class="x">unverändert '+unit+'</span>';
  return '<b class="'+(up?'':'dn')+'">'+I(up?'trendUp':'trendDown',13)+(Math.abs(d) >= 10 ? Math.round(Math.abs(d)) : Math.abs(d).toFixed(1).replace('.', ','))+' %</b><span class="x">'+unit+'</span>'; }
/* Design „Neu“: Vergleich als Satz („5 mehr als in den 30 Tagen davor“), pts = Prozentpunkte statt Anzahl */
function cmpTxt(cur, prev, hp, pts){
  if(!prev) return cur && !pts ? '<span class="cx">'+(hp === 'heute' ? 'gestern noch keine' : 'davor noch keine')+'</span>' : '';
  var d = cur - prev, n = pts ? Math.abs(d).toFixed(1).replace('.', ',') : fmtNum(Math.round(Math.abs(d)));
  var than = hp === 'heute' ? 'gestern<i> um diese Zeit</i>' : hp === 'w' ? '<i>in der </i>Vorwoche' : '<i>in den '+(hp === 'q' ? 90 : 30)+' Tagen </i>davor';
  if(pts ? n === '0,0' : !Math.round(d)) return '<span class="cx">gleich wie '+than+'</span>';
  return '<span class="cx"><b'+(d < 0 ? ' class="dn"' : '')+'>'+n+(pts ? ' Punkte' : '')+' '+(d > 0 ? 'mehr' : 'weniger')+'</b> als '+than+'</span>';
}
/* Verlauf passend zum gewählten Zeitraum: 7 Punkte je Tag, sonst 15 (2 bzw. 6 Tage je Punkt). get(von, bis) liefert die Summe */
function perSer(days, from, get){ var n = days === 7 ? 7 : 15, st = days / n * 864e5, out = []; for(var i = 0; i < n; i++) out.push(get(from + i * st, from + (i + 1) * st)); return out; }
function sparkPath(arr){ var mx = Math.max.apply(null, arr.concat([1])), mn = Math.min.apply(null, arr), w = 70, h = 22, pts = arr.map(function(v, i){ return [i * w / (arr.length - 1), h - 2 - (h - 4) * (v - mn) / ((mx - mn) || 1)]; });
  var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1); for(var i = 1; i < pts.length; i++){ var a = pts[i - 1], b = pts[i], cx = (a[0] + b[0]) / 2; d += ' C' + cx.toFixed(1) + ' ' + a[1].toFixed(1) + ' ' + cx.toFixed(1) + ' ' + b[1].toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1); } return d; }

function viewHome(){
  var VF = scopedFunnels(), VL = scopedLeads().slice().sort(function(a, b){ return b.createdAt - a.createdAt; }), since = homeSince(), now = Date.now();
  var days = homePeriod(), from = (S.hp || 'm') !== 'heute' ? now - (days - 1) * 864e5 : new Date().setHours(0, 0, 0, 0), pfrom = from - days * 864e5;
  var inP = function(l, a, b){ return l.createdAt >= a && l.createdAt < b; };
  var nNew = VL.filter(function(l){ return l.createdAt > since; }).length, nOpen = VL.filter(function(l){ return (isFb(l) ? fbSt(l) : l.status) === 'neu'; }).length;
  /* Kennzahlen zählen nur Leads; Feedback hat eine eigene Karte. Gibt es nur Feedback-Funnels, gelten sie für Feedback. */
  var LF = VF.filter(function(f){ return !isFbF(f); }), FF = VF.filter(isFbF), onlyFb = !LF.length && FF.length > 0, both = LF.length > 0 && FF.length > 0;
  var KF = onlyFb ? FF : LF, LL = onlyFb ? VL : VL.filter(notFb), FL = VL.filter(isFb);
  var hp = S.hp || 'm', today = hp === 'heute', longP = hp === 'q', leadsP = LL.filter(function(l){ return inP(l, from, now + 1); }).length;
  /* „Heute“ fair vergleichen: gleicher Zeitraum gestern (00:00 bis jetzt minus 24 Std.) */
  var leadsPP = today ? LL.filter(function(l){ return inP(l, from - 864e5, now - 864e5); }).length : LL.filter(function(l){ return inP(l, pfrom, from); }).length;
  var vP = sumDaily(KF, 'v', from, now), vPP = sumDaily(KF, 'v', pfrom, from - 1), cP = sumDaily(KF, 'l', from, now), cPP = sumDaily(KF, 'l', pfrom, from - 1);
  var conv = vP ? cP / vP * 100 : 0, convP = vPP ? cPP / vPP * 100 : 0;
  var open = LL.filter(function(l){ return l.status !== 'gewonnen' && l.status !== 'verloren'; }), pipe = open.reduce(function(a, l){ return a + (l.total || 0); }, 0);
  var wait = dueList(VL), hasDue = wait.length > 0 || VL.some(function(l){ return leadClient(l) && fuOn(l); }); /* „Heute dran“: 36-nachfassen.js */
  var name = realAdmin() && !S.as ? ((S.user && (S.user.name || S.user.email)) || '').split(/[ @]/)[0] : hiMine(), hr = new Date().getHours();
  var hi = hr < 11 ? 'Guten Morgen' : hr < 18 ? 'Hallo' : 'Guten Abend';
  var pl = {heute:'Heute', w:'7 Tage', m:'30 Tage', q:'90 Tage'}, unit = hp === 'q' ? 'zu den 90 Tagen davor' : hp === 'm' ? 'zu den 30 Tagen davor' : hp === 'w' ? 'zur Vorwoche' : 'zu gestern';
  var lastTxt = new Date(since).toLocaleString('de-DE', {weekday:'long', hour:'2-digit', minute:'2-digit'}).replace(',', ' um');
  var h = '<div class="page home v3">';
  h += '<div class="ph hrv"><div><h1>'+hi+(name ? ', '+esc(name) : '')+waveHtml()+'</h1><p>'+(nNew ? 'Seit deinem letzten Besuch ('+esc(lastTxt)+' Uhr) '+(nNew === 1 ? 'ist <b>ein neuer Eingang</b> da' : 'sind <b>'+nNew+' neue Eingänge</b> da')+(wait.length ? '. '+(wait.length === 1 ? 'Ein Eingang ist' : wait.length+' Eingänge sind')+' heute dran.' : '.') : 'Seit deinem letzten Besuch ist nichts Neues reingekommen.'+(nOpen ? ' <b>'+nOpen+(nOpen === 1 ? ' Eingang' : ' Eingänge')+'</b> '+(nOpen === 1 ? 'steht' : 'stehen')+' noch auf „Neu“.' : ''))+'</p></div><div class="sp"></div>'
    + '<div class="hseg" role="tablist" aria-label="Zeitraum"><i></i>'+['heute','w','m','q'].map(function(k){ return '<button role="tab" class="'+(hp===k?'on':'')+'" data-a="homeP" data-v="'+k+'">'+pl[k]+'</button>'; }).join('')+'</div></div>';
  h += alertsHtml();
  /* Kennzahlen */
  var sv = series14(KF, 'v'), sl = series14(KF, 'l'), sc = sv.map(function(v, i){ return v ? sl[i] / v * 100 : 0; });
  var neu = dsOn(), trend = function(cur, prev, pts){ return neu ? cmpTxt(cur, prev, hp, pts) : trendTxt(cur, prev, unit); };
  if(neu){
    sv = sl = sc = null;
    if(!today){ sl = perSer(days, from, function(a, b){ return LL.filter(function(l){ return inP(l, a, b); }).length; }); sv = perSer(days, from, function(a, b){ return sumDaily(KF, 'v', a, b - 1); });
      var sC = perSer(days, from, function(a, b){ return sumDaily(KF, 'l', a, b - 1); }); sc = sv.map(function(v, i){ return v ? sC[i] / v * 100 : 0; }); }
  }
  var card = function(cls, tone, ic, lb, val, attrs, tr, spark){ return '<div class="card hk '+cls+' hrv"><span class="hic t-'+tone+'">'+I(ic, 20)+'</span><span class="lb">'+lb+'</span><span class="v" '+attrs+'>'+val+'</span><span class="tr">'+tr+'</span>'+(spark ? '<svg class="spk" viewBox="0 0 70 22" preserveAspectRatio="none" aria-hidden="true"><path class="l t-'+tone+'" pathLength="1" d="'+sparkPath(spark)+'"/></svg>' : '')+'</div>'; };
  var costCard = function(){
    var cs = costClients(); if(!costVisible(cs)) return '';
    var lt = from, sl0 = spendIn(cs, 'lead', lt, now), sj = spendIn(cs, 'job', lt, now);
    var nL = VL.filter(function(l){ var k = leadKind(l); return (k === 'anfrage' || k === 'bericht') && inP(l, lt, now + 1); }).length, nJ = VL.filter(function(l){ return leadKind(l) === 'bewerbung' && inP(l, lt, now + 1); }).length;
    var cpl = sl0 && nL ? sl0 / nL : 0, cpa = sj && nJ ? sj / nJ : 0, main = cpl || !cpa;
    var v = main ? cpl : cpa, lb = main ? 'Kosten pro Anfrage' : 'Kosten pro Bewerbung';
    var sub = (main && cpa ? '<b class="cpa">'+fmtEur(cpa)+'</b><span class="x">pro Bewerbung</span>' : '<span class="x">'+(v ? 'aus '+fmtEur(main ? sl0 : sj)+' Werbung' : (main ? sl0 : sj) ? 'noch keine '+(main ? 'Anfragen' : 'Bewerbungen') : 'keine Ausgaben im Zeitraum')+'</span>')
      + (isAdmin() && !S.as && !cs.every(function(c){ return (c.data || {}).showCost; }) ? '<span class="cvis" title="Der Kunde sieht diese Karte nicht">'+I('eyeOff', 12)+'nur du</span>' : '');
    return card('cost', 'apri', 'euro', lb, v ? '0' : '–', v ? 'data-to="'+v.toFixed(2)+'" data-dec="2" data-suf=" €"' : '', sub, null);
  };
  h += '<section class="hks">'
    + card('', 'brand', onlyFb ? 'msg' : 'inbox', onlyFb ? 'Neues Feedback' : both ? 'Neue '+inName(KF.filter(function(x){ return !isFbF(x); })) : 'Neue Eingänge', '0', 'data-to="'+leadsP+'"', trend(leadsP, leadsPP), sl)
    + (both ? (function(){ var n = FL.filter(function(l){ return inP(l, from, now + 1); }), a = fbAvg(n); return card('', 'rose', 'msg', 'Neues Feedback', '0', 'data-to="'+n.length+'"', a ? starsHtml({v:a, max:5}, 'sm')+'<span class="x">Ø '+a.toFixed(1).replace('.', ',')+'</span>' : '<span class="x">'+(today ? 'heute bisher' : 'keine Bewertung')+'</span>', null); })() : '')
    + (both ? '' : card('', 'sky', 'eye', 'Aufrufe', '0', 'data-to="'+vP+'"', today ? '<span class="x">heute bisher</span>' : longP ? '<span class="x">letzte 90 Tage</span>' : trend(vP, vPP), sv))
    + card('', 'mint', 'percent', onlyFb ? 'Abschlussquote' : 'Conversion', '0', 'data-to="'+conv.toFixed(1)+'" data-dec="1" data-suf=" %"', today ? '<span class="x">heute bisher</span>' : longP ? '<span class="x">letzte 90 Tage</span>' : trend(conv, convP, true), sc)
    + (onlyFb ? card('', 'apri', 'star', 'Ø Bewertung', '0', 'data-to="'+fbAvg(FL).toFixed(1)+'" data-dec="1"', starsHtml({v:fbAvg(FL), max:5}, 'sm')+'<span class="x">gesamt</span>', null)
      : costCard())
    + '</section>';
  h += wwtCard(); /* Werbe-Wächter: 54-werbe-waechter.js */
  /* Neue Eingänge + Braucht dich */
  var cnt = {all:0, anfrage:0, feedback:0, bericht:0, bewerbung:0}, rows = VL.slice(0, 40);
  rows.forEach(function(l){ var k = fKind(getF(l.funnelId)); cnt.all++; cnt[k]++; });
  var tab = S.htab || 'all';
  var stt = function(l){ var age = now - l.createdAt; if(l.status === 'neu' && age > 864e5 && (!isFb(l) || fbCrit(l))) return '<span class="hst warte">Wartet '+Math.floor(age / 36e5)+' Std.</span>'; var sid = isFb(l) ? fbSt(l) : l.status, s = stList(l).filter(function(x){ return x[0] === sid; })[0]; return '<span class="hst s-'+esc(sid)+'">'+esc(s ? s[1] : l.status)+'</span>'; };
  var sub = function(l){ if(!isFb(l)) return esc(leadInterest(l).join(' · ')); var f = (l.fields || []).filter(function(x){ return x.type !== 'signature' && x.type !== 'checkbox' && x.inputType !== 'email' && x.inputType !== 'tel' && x.type !== 'upload' && !/name/i.test(x.key || ''); }).slice(0, 2).map(function(x){ var r = rateOf(x); return r ? starsHtml(r, 'sm') : esc(x.value); }).join(' · '); return f; };
  h += '<section class="hrow'+(hasDue ? '' : ' one')+'"><div class="card hin hrv"><div class="hch"><h2>Neue Eingänge</h2><span class="sp"></span><button class="btn sm" data-a="nav" data-v="'+(onlyFb || S.htab === 'feedback' ? 'feedback">Alles Feedback' : S.htab === 'bewerbung' || KF.length && KF.every(isBwF) ? 'bewerber">Alle Bewerbungen' : 'contacts">Alle Anfragen')+'</button></div>'
    + '<div class="htabs" role="tablist"><span class="ul"></span>'+[['all','Alle']].concat(Object.keys(HK).map(function(k){ return [k, HK[k]]; })).filter(function(t){ return t[0] === 'all' || cnt[t[0]]; }).map(function(t){ return '<button role="tab" class="'+(tab===t[0]?'on':'')+'" data-a="homeT" data-v="'+t[0]+'">'+t[1]+'<span>'+cnt[t[0]]+'</span></button>'; }).join('')+'</div>';
  var shown = rows.filter(function(l){ return tab === 'all' || fKind(getF(l.funnelId)) === tab; }).slice(0, 8);
  if(!shown.length) h += '<div class="hempty">'+I('inbox', 22)+'<b>Noch keine Eingänge</b><span>Sobald jemand einen Funnel ausfüllt, erscheint er hier.</span></div>';
  else { LS_CACHE = {}; var hSc = shown.some(function(l){ return !isFb(l); }), hBw = shown.some(isBw), hLd = shown.some(function(l){ return !isFb(l) && !isBw(l); }), hVal = shown.some(function(l){ return +l.total > 0; }), hWho = hasTeam(shown), hMulti = inMulti(shown);
    h += '<div class="hscroll ccq"><table class="htable ctab hom"><thead><tr><th>Name</th>'+ctHeadWide()+'<th class="hm cans">Interesse</th>'+(hVal ? '<th class="cval r">Wert</th>' : '')+(hSc ? '<th class="csc">'+(hBw && hLd ? 'Scoring' : hBw ? 'Bewerber-Score' : 'Anfragen-Score')+'</th>' : '')+(hWho ? '<th class="cwho">Zuständig</th>' : '')+'<th class="cwhen">Eingang</th><th class="cst">Status</th></tr></thead><tbody>'
    + shown.map(function(l){ var age = now - l.createdAt, late = l.status === 'neu' && age > 864e5 && (!isFb(l) || fbCrit(l)); var lv = fxOn('live') && LIVE_NEW[l.id] && now - LIVE_NEW[l.id] < 12000; return '<tr data-a="lead" data-id="'+l.id+'"'+(l.createdAt > since || lv ? ' class="'+(l.createdAt > since ? 'nw' : '')+(lv ? ' lvin' : '')+'"' : '')+'><td><div class="hwho">'+leadAv(l)+'<div><b>'+leadNameH(l)+readMark(l)+hotMark(l)+'</b><small class="em">'+esc(leadSub(l))+'</small></div></div></td>'
      + ctCellsWide(l)
      + inCell(l, sub(l), hMulti)
      + (hVal ? '<td class="cval r">'+(+l.total > 0 ? fmtMoney(l.total) : '<span class="dim">–</span>')+'</td>' : '')
      + (hSc ? '<td class="csc">'+scoreBar(anyScore(l))+'</td>' : '')
      + (hWho ? '<td class="cwho">'+asPick(l)+'</td>' : '')+'<td class="cwhen">'+whenCell(l, late)+'</td><td class="cst">'+stPick(l, isFb(l) ? fbSt(l) : null)+'</td></tr>'; }).join('')
    + '</tbody></table></div>'; }
  h += '</div>';
  h += (hasDue ? dueCard(wait) : '') + '</section>';
  /* Verlauf + Herkunft */
  var src = {}; VL.filter(function(l){ return now - l.createdAt < 30 * 864e5; }).forEach(function(l){ var s = srcOf(l).l; src[s] = (src[s] || 0) + 1; });
  var sk = Object.keys(src).sort(function(a, b){ return src[b] - src[a]; }), tot = sk.reduce(function(a, k){ return a + src[k]; }, 0);
  if(sk.length > 4){ var rest = sk.slice(3).reduce(function(a, k){ return a + src[k]; }, 0); sk = sk.slice(0, 3); src['Sonstige'] = rest; sk.push('Sonstige'); }
  S.homeSrc = sk.map(function(k, i){ return [k, src[k], ['brand','sky','rose','apri'][i]]; });
  h += '<section class="hrow"><div class="card hrv"><div class="hch"><h2>Aufrufe und Eingänge</h2><span class="sp"></span><div class="hleg"><span><i class="t-brand"></i>Aufrufe</span><span><i class="t-rose"></i>Eingänge</span></div></div><div class="hchart" id="hchart"><svg id="hcv" viewBox="0 0 760 240" preserveAspectRatio="none" role="img" aria-label="Aufrufe und Eingänge der letzten 14 Tage"></svg><div class="htip" id="htip"></div></div></div>'
    + '<div class="card hrv"><div class="hch"><h2>Herkunft</h2><span class="sp"></span><p class="hsub0">30 Tage</p></div>'
    + (tot ? '<div class="hdonut"><svg viewBox="0 0 200 200" id="hdv"></svg><div class="mid"><b>'+fmtNum(tot)+'</b><small>Eingänge</small></div></div><ul class="hleg2" id="hleg2">'+S.homeSrc.map(function(s, i){ return '<li data-i="'+i+'"><i class="t-'+s[2]+'"></i>'+esc(s[0])+'<span>'+Math.round(s[1] / tot * 100)+' %</span></li>'; }).join('')+'</ul>' : '<div class="hempty sm">'+I('chart', 20)+'<span>Noch keine Eingänge in den letzten 30 Tagen.</span></div>')
    + '</div></section>';
  /* Bester Funnel für den Wochenvergleich (Top-Funnels und Termine sind nicht mehr auf der Startseite) */
  var top = VF.map(function(f){ var v = f.stats.views || 0; return {f:f, c:v ? f.stats.completes / v * 100 : 0, n:leadsOf(f.id).length}; }).filter(function(x){ return x.f.status === 'live' || x.n; }).sort(function(a, b){ return b.n - a.n || b.c - a.c; }).slice(0, 4), mxc = Math.max.apply(null, top.map(function(x){ return x.c; }).concat([1]));
  var tone = {anfrage:'brand', feedback:'rose', bericht:'mint', bewerbung:'apri'}, kic = {anfrage:'inbox', feedback:'msg', bericht:'clip', bewerbung:'userPlus'};
  /* Wochenvergleich */
  var w1 = VL.filter(function(l){ return now - l.createdAt < 7 * 864e5; }).length, w0 = VL.filter(function(l){ var a = now - l.createdAt; return a >= 7 * 864e5 && a < 14 * 864e5; }).length;
  if(w1 > w0 && w0){ var bestF = top[0] && top[0].f; h += '<div class="card hcheer hrv"><span class="hic t-brand">'+I('star', 20)+'</span><div><b>Stark – '+Math.round((w1 - w0) / w0 * 100)+' % mehr Eingänge als letzte Woche.</b><p>'+(bestF ? '„'+esc(bestF.name)+'“ bringt die meisten. ' : '')+'Weiter so.</p></div><span class="sp"></span><button class="btn sm" data-a="nav" data-v="analytics">Analytics öffnen</button></div>'; }
  return h + '</div>';
}

/* Termine aus Kalender-Antworten der Funnels */
function homeEvents(VL){ var ev = {}; VL.forEach(function(l){ Object.keys(l.answers || {}).forEach(function(k){ var v = l.answers[k]; if(v && typeof v === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(v.date || '')) (ev[v.date] = ev[v.date] || []).push({t:v.time || '', n:l.name || l.email || 'Termin', f:l.funnelName || '', k:fKind(getF(l.funnelId)), id:l.id}); }); });
  Object.keys(ev).forEach(function(d){ ev[d].sort(function(a, b){ return a.t < b.t ? -1 : 1; }); }); return ev; }
function homeCal(VL){
  var ev = homeEvents(VL), base = S.hcal ? new Date(S.hcal) : new Date(); base.setDate(1);
  var y = base.getFullYear(), m = base.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate(), today = dayKey(Date.now());
  var sel = S.hsel || today, tone = {anfrage:'brand', feedback:'rose', bericht:'mint', bewerbung:'apri'};
  var c = '<div class="card hcal hrv"><div class="hch"><h2>Gebuchte Termine</h2></div><div class="hmh"><button class="ic btn ghost sm" data-a="homeCal" data-v="-1" aria-label="Voriger Monat">'+I('left', 15)+'</button><b>'+base.toLocaleString('de-DE', {month:'long', year:'numeric'})+'</b><button class="ic btn ghost sm" data-a="homeCal" data-v="1" aria-label="Nächster Monat">'+I('right', 15)+'</button></div><div class="h7">'
    + ['Mo','Di','Mi','Do','Fr','Sa','So'].map(function(d){ return '<span class="wd">'+d+'</span>'; }).join('');
  for(var i = 0; i < first; i++) c += '<span></span>';
  for(var d = 1; d <= nd; d++){ var k = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0'), e = ev[k] || [];
    c += '<button class="hd'+(k === today ? ' tdy' : '')+(k === sel ? ' sel' : '')+'" data-a="homeDay" data-v="'+k+'">'+d+(e.length ? '<span class="dt">'+e.slice(0, 3).map(function(x){ return '<i class="t-'+tone[x.k]+'"></i>'; }).join('')+'</span>' : '')+'</button>'; }
  var list = ev[sel] || [];
  c += '</div><div class="hev">'+(list.length ? list.map(function(x){ return '<button data-a="lead" data-id="'+x.id+'"><time>'+esc(x.t || '–')+'</time><i class="t-'+tone[x.k]+'"></i><span>'+esc(x.n)+'</span><small>'+esc(x.f)+'</small></button>'; }).join('') : '<p>Keine Termine an diesem Tag.</p>')+'</div></div>';
  return c;
}

/* Nach dem Zeichnen: Markierungen, Zahlen, Diagramm, Ring – mit kurzer, einmaliger Bewegung */
function homeMount(root){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var slide = function(box, on, vertical){ var i = box && box.querySelector(':scope > i, :scope > .ul'); if(!i || !on) return; if(vertical) i.style.transform = 'translateY(' + on.offsetTop + 'px)'; else { i.style.width = on.offsetWidth + 'px'; i.style.transform = 'translateX(' + on.offsetLeft + 'px)'; } };
  slide(root.querySelector('.hseg'), root.querySelector('.hseg .on')); slide(root.querySelector('.htabs'), root.querySelector('.htabs .on'));
  var fmt = function(el, v){ var dec = +el.getAttribute('data-dec') || 0; el.textContent = (dec ? v.toFixed(dec).replace('.', ',') : Math.round(v).toLocaleString('de-DE')) + (el.getAttribute('data-suf') || ''); };
  /* Erster Blick: Einlauf-Animation. Frische Daten aus dem Hintergrund warten so lange (homeAnimUntil, 31-daten.js) */
  var first = !S.homeSeen; S.homeSeen = true; if(first) S.homeAnimUntil = Date.now() + 1800;
  S.kpiLast = S.kpiLast || {};
  root.querySelectorAll('.hk .v[data-to]').forEach(function(el){
    var to = +el.getAttribute('data-to'), card = el.closest('.hk'), key = (S.hp || 'm') + '|' + scopeId() + '|' + ((card.querySelector('.lb') || {}).textContent || ''), prev = S.kpiLast[key]; S.kpiLast[key] = to;
    /* 2: Live-Puls – Zahl ist seit dem letzten Zeichnen gestiegen */
    if(!first && !reduce && fxOn('live') && prev != null && to > prev){ card.classList.add('bump'); var t1 = performance.now(); (function st(t){ var p = Math.min(1, (t - t1) / 700), e = 1 - Math.pow(1 - p, 3); fmt(el, prev + (to - prev) * e); if(p < 1) requestAnimationFrame(st); })(t1); setTimeout(function(){ card.classList.remove('bump'); }, 1400); return; }
    if(reduce || !first){ fmt(el, to); return; } var t0 = performance.now(); (function st(t){ var p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 4); fmt(el, to * e); if(p < 1) requestAnimationFrame(st); })(t0); });
  if(first && fxOn('kpi') && !reduce) root.classList.add('kglow');
  if(first && !reduce){ root.classList.add('hanim'); root.querySelectorAll('.hrv').forEach(function(el, i){ el.style.setProperty('--d', Math.min(i, 8) * 40 + 'ms'); }); requestAnimationFrame(function(){ requestAnimationFrame(function(){ root.classList.add('hin'); }); }); }
  /* Verlauf der letzten 14 Tage */
  var cv = root.querySelector('#hcv'); if(cv){
    var VF = scopedFunnels(), views = series14(VF, 'v'), leads = series14(VF, 'l'), lab = []; for(var i = 13; i >= 0; i--){ var dt = new Date(Date.now() - i * 864e5); lab.push(dt.getDate() + '.' + (dt.getMonth() + 1) + '.'); }
    /* Breite in echten Pixeln, damit Schrift und Kurve nicht gestreckt werden; bei anderer Breite neu zeichnen */
    var W = Math.max(320, Math.round(cv.getBoundingClientRect().width) || 760), H = 240; cv.setAttribute('viewBox', '0 0 ' + W + ' ' + H); cv.removeAttribute('preserveAspectRatio');
    if(window.ResizeObserver && !cv._ro){ var w0 = cv.getBoundingClientRect().width || W, rt; /* gemessene Breite, nicht W: W ist mindestens 320, sonst baut sich die Übersicht am Handy ständig neu auf */ cv._ro = new ResizeObserver(function(en){ var w = en[0].contentRect.width; if(Math.abs(w - w0) < 24) return; w0 = w; clearTimeout(rt); rt = setTimeout(function(){ if(S.view === 'home' && document.body.contains(cv) && !document.querySelector('.drw.ld,.modal')) render(); }, 200); }); cv._ro.observe(cv); }
    var pl = 36, pb = 22, pt = 10, mx = Math.max.apply(null, views.concat([10])) * 1.15, ml = Math.max.apply(null, leads.concat([4])) * 2.4;
    var X = function(i){ return pl + i * (W - pl - 8) / 13; }, Y = function(v){ return pt + (H - pt - pb) * (1 - v / mx); }, YL = function(v){ return pt + (H - pt - pb) * (1 - v / ml); };
    var pts = views.map(function(v, i){ return [X(i), Y(v)]; }), d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for(var j = 1; j < pts.length; j++){ var a = pts[j - 1], b = pts[j], cx = (a[0] + b[0]) / 2; d += ' C' + cx + ' ' + a[1] + ' ' + cx + ' ' + b[1] + ' ' + b[0] + ' ' + b[1]; }
    var g = '<defs><linearGradient id="hga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--brand)" stop-opacity=".2"/><stop offset="1" stop-color="var(--brand)" stop-opacity="0"/></linearGradient></defs><g class="gr">', step = Math.max(1, Math.ceil(mx / 4 / 10) * 10);
    for(var gv = 0; gv <= mx; gv += step) g += '<line x1="'+pl+'" x2="'+(W - 4)+'" y1="'+Y(gv)+'" y2="'+Y(gv)+'"/><text x="0" y="'+(Y(gv) + 4)+'">'+gv+'</text>';
    g += '</g><g class="ax">'; lab.forEach(function(t, i){ if(i % 2 === 1 || i === 13) g += '<text x="'+X(i)+'" y="'+(H - 4)+'" text-anchor="middle">'+t+'</text>'; }); g += '</g>';
    leads.forEach(function(v, i){ g += '<rect class="bar" style="--i:'+i+'" x="'+(X(i) - 5)+'" y="'+YL(v)+'" width="10" height="'+Math.max(0, H - pb - YL(v))+'" rx="3"/>'; });
    g += '<path class="area" d="'+d+' L'+X(13)+' '+(H - pb)+' L'+X(0)+' '+(H - pb)+' Z"/><path class="ln" d="'+d+'"/><line class="cross" y1="'+pt+'" y2="'+(H - pb)+'"/><circle class="hp" r="5"/>';
    cv.innerHTML = g; var ln = cv.querySelector('.ln'); ln.style.setProperty('--len', Math.ceil(ln.getTotalLength()));
    var box = root.querySelector('#hchart'), tip = root.querySelector('#htip'), cr = cv.querySelector('.cross'), hp = cv.querySelector('.hp');
    if(first && !reduce) box.classList.add('anim'); requestAnimationFrame(function(){ box.classList.add('drawn'); });
    cv.addEventListener('pointermove', function(e){ var r = cv.getBoundingClientRect(), k = Math.max(0, Math.min(13, Math.round(((e.clientX - r.left) / r.width * W - pl) / ((W - pl - 8) / 13)))), br = box.getBoundingClientRect();
      cr.setAttribute('x1', X(k)); cr.setAttribute('x2', X(k)); cr.style.opacity = 1; hp.setAttribute('cx', X(k)); hp.setAttribute('cy', Y(views[k])); hp.style.opacity = 1;
      tip.innerHTML = '<b>'+lab[k]+(k === 13 ? ' · heute' : '')+'</b><div><i class="t-brand"></i>Aufrufe<span>'+fmtNum(views[k])+'</span></div><div><i class="t-rose"></i>Eingänge<span>'+fmtNum(leads[k])+'</span></div>';
      tip.style.left = (r.left - br.left + X(k) / W * r.width) + 'px'; tip.style.top = (r.top - br.top + Y(views[k]) / H * r.height) + 'px'; tip.classList.add('on'); });
    cv.addEventListener('pointerleave', function(){ tip.classList.remove('on'); cr.style.opacity = 0; hp.style.opacity = 0; });
  }
  /* Herkunfts-Ring */
  var dv = root.querySelector('#hdv'); if(dv && S.homeSrc){ var R = 80, C = 2 * Math.PI * R, tot = S.homeSrc.reduce(function(a, s){ return a + s[1]; }, 0), acc = 0, gap = S.homeSrc.length > 1 ? 6 : 0, dh = '<circle class="bg" cx="100" cy="100" r="'+R+'"/>';
    S.homeSrc.forEach(function(s, i){ var len = Math.max(1, C * s[1] / tot - gap); dh += '<circle class="sg t-'+s[2]+'" data-i="'+i+'" cx="100" cy="100" r="'+R+'" style="stroke-dasharray:'+len+' '+C+';--c:'+len+';--d:'+(150 + i * 110)+'ms;transform:rotate('+(acc / tot * 360)+'deg)"/>'; acc += s[1]; });
    dv.innerHTML = dh; var dn = dv.parentNode; if(first && !reduce) dn.classList.add('anim'); requestAnimationFrame(function(){ dn.classList.add('drawn'); });
    var lg = root.querySelector('#hleg2'); lg.addEventListener('pointerover', function(e){ var li = e.target.closest('li'); dv.querySelectorAll('.sg').forEach(function(c){ var on = li && c.getAttribute('data-i') === li.getAttribute('data-i'); c.classList.toggle('on', !!on); c.classList.toggle('off', !!li && !on); }); });
    lg.addEventListener('pointerleave', function(){ dv.querySelectorAll('.sg').forEach(function(c){ c.classList.remove('on', 'off'); }); }); }
  root.querySelectorAll('.hpr i').forEach(function(i){ requestAnimationFrame(function(){ i.classList.add('go'); }); });
}

