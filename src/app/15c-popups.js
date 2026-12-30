/* ================= Popups mit gezeichneter Grafik =================
   Gleicher Stil wie „Vertrauliche Bewerbungen“ (15b-vertraulich.js, Klassen bwpm/bwpg, Grafik .bwpa), jede Grafik erzählt ihre eigene kleine Geschichte.
   Nur für seltene, wichtige Momente: Problem melden, Mitteilungen einrichten, erster Login eines Kunden, Funnel zum ersten Mal live.
   Nicht für Rückfragen, Listen und alles, was täglich aufgeht. Stile: src/grafik.css (auch auf der Lead-Seite). */
function popArt(cls, inner){
  return '<div class="bwpa ' + cls + '" aria-hidden="true"><svg viewBox="0 0 320 168"><defs><filter id="popS" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-opacity=".12"/></filter></defs>' + inner + '</svg></div>';
}
/* repArt:Anfang – wird vom Build auch in die Lead-Seite kopiert, braucht dort popArt und sonst nichts */
/* Problem melden: Eingang mit Nummer und Fragezeichen. Nach dem Absenden (sent) legt er sich ins Fach, der Haken kommt dazu */
function repArt(no, sent){
  var card = '<g class="gc"><rect class="w" x="108" y="24" width="104" height="112" rx="14" filter="url(#popS)"/><circle class="a" cx="130" cy="47" r="11"/><circle class="p" cx="130" cy="44" r="3.800"/><path class="p" d="M122.800 54a7.200 6 0 0114.400 0a11 11 0 01-14.400 0z"/>'
    + (no ? '<text x="149" y="51.500">' + no + '</text>' : '<path class="l d" d="M150 47h42"/>') + '<path class="l" d="M122 74h74M122 88h74M122 102h46"/></g>';
  if(!sent) return popArt('g-rep', card + '<g class="gb"><circle class="kb" cx="212" cy="116" r="21" filter="url(#popS)"/><path class="kh" d="M206.500 111.500a5.500 5.500 0 118 4.900c-1.700.9-2.500 1.900-2.500 3.700"/><circle class="kk" cx="212" cy="125.500" r="2"/></g>');
  return popArt('g-sent', '<rect class="gt" x="78" y="86" width="164" height="70" rx="20"/>' + card
    + '<path class="w" d="M70 108q0-8 8-8h38q7 0 9 7q3 11 14 11h42q11 0 14-11q2-7 9-7h38q8 0 8 8v30q0 20-20 20H90q-20 0-20-20z" filter="url(#popS)"/>'
    + '<g class="gb"><circle class="kb" cx="236" cy="104" r="22" filter="url(#popS)"/><path class="kh gk" pathLength="1" d="M226.500 104.500l6.500 6.500 12.500-13"/></g>');
}
/* repArt:Ende */
/* Mitteilungen: Handy am Sperrbildschirm, die Meldung rutscht herein, das Handy vibriert kurz */
function pushArt(){
  return popArt('g-push', '<defs><linearGradient id="popF" x1="0" y1="0" x2="0" y2="1"><stop class="f0" offset="0"/><stop class="f1" offset=".42"/></linearGradient></defs>'
    + '<g class="gp"><rect class="w" x="100" y="10" width="120" height="190" rx="26" filter="url(#popS)"/><rect class="ge" x="106" y="16" width="108" height="178" rx="21"/><rect class="kb" x="144" y="22" width="32" height="9" rx="4.500"/><text class="t" x="160" y="68" text-anchor="middle">' + new Date().toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'}) + '</text>'
    + '<path class="l d" d="M128 146h64"/></g><rect class="gf" x="60" y="112" width="200" height="120"/>'
    + '<g class="gn"><rect class="w" x="64" y="82" width="192" height="50" rx="16" filter="url(#popS)"/><rect class="kb" x="74" y="92" width="30" height="30" rx="9"/>' + TT_SYM.replace('<svg ', '<svg x="79" y="96" width="20" height="22" ').replace(/ role=.*?>/, '>') + '<text class="h" x="114" y="104">Neue Anfrage</text><path class="l d" d="M117 117h70"/><circle class="gd" cx="240" cy="107" r="4.500"/></g>');
}
/* Willkommen: Im Funnel wird eine Antwort gewählt, daraus wird eine Anfrage im Dashboard */
function hiArt(){
  var row = function(y, c){ return '<g class="' + c + '"><rect class="go" x="70" y="' + y + '" width="66" height="20" rx="7"/><path class="l d" d="M80 ' + (y + 10) + 'h26"/></g>'; };
  return popArt('g-hi', '<g class="g1"><rect class="w" x="58" y="10" width="90" height="146" rx="20" filter="url(#popS)"/><path class="l d" d="M72 34h46"/><path class="l" d="M72 47h60"/>' + row(62, 'r1') + row(88, 'r2') + row(114, 'r3')
    + '<g class="gy"><rect class="kb" x="70" y="88" width="66" height="20" rx="7"/><path class="kh" d="M122 98l2.800 2.800 5-5.500"/><path class="gz" d="M80 98h26"/></g></g>'
    + '<path class="gw" pathLength="1" d="M140 98c22 0 20-20 40-20"/>'
    + '<g class="g2"><rect class="w" x="172" y="46" width="104" height="74" rx="16" filter="url(#popS)"/><circle class="a" cx="194" cy="69" r="11"/><circle class="p" cx="194" cy="66" r="3.800"/><path class="p" d="M186.800 76a7.200 6 0 0114.400 0a11 11 0 01-14.400 0z"/><path class="l d" d="M214 65h44"/><path class="l" d="M214 76h28M186 100h74"/></g>'
    + '<g class="gb"><circle class="kb" cx="274" cy="48" r="14" filter="url(#popS)"/><text class="o" x="274" y="52.500" text-anchor="middle">1</text></g>');
}
/* Live: Der Schalter springt um, der Funnel sendet */
function liveArt(){
  return popArt('g-live', '<circle class="gr r1" cx="160" cy="78" r="62"/><circle class="gr r2" cx="160" cy="78" r="90"/><circle class="gr r3" cx="160" cy="78" r="118"/>'
    + '<g class="g1"><rect class="w" x="117" y="6" width="86" height="136" rx="19" filter="url(#popS)"/><rect class="a" x="125" y="14" width="70" height="46" rx="12"/><path class="p" d="M125 50l17-14 13 10 15-17 25 21v0a10 10 0 01-10 10h-50a10 10 0 01-10-10z"/><path class="l d" d="M130 76h48"/><path class="l" d="M130 88h60M130 100h34"/></g>'
    + '<g class="gb"><rect class="ga" x="126" y="112" width="68" height="38" rx="19" filter="url(#popS)"/><rect class="kb gy" x="126" y="112" width="68" height="38" rx="19"/><circle class="kk gk" cx="175" cy="131" r="14.500"/></g>');
}

/* ---- Erster Login eines Kunden: einmal je Zugang (profiles.push_prefs.hi), nur für Zugänge ab dem 31.12.2026 ---- */
var HI_FROM = Date.parse('2026-12-31T00:00:00+01:00');
function hiNeed(){ return !!(REMOTE && S.user && !realAdmin() && !S.needPw && S.user.createdAt >= HI_FROM && !pushPrefs().hi); }
function hiBox(preview){
  var c = !preview && clientById(myClientId());
  return modal({title:'Willkommen bei TapTell', size:'bwpm', body:hiArt() + '<h2>Willkommen bei TapTell</h2><p>Hier landet alles, was über ' + (c ? 'die Funnels von ' + esc(c.name) : 'deine Funnels') + ' reinkommt. Sofort und an einem Ort.</p>'
      + '<ul><li>' + I('tel', 16) + '<span>Eingang öffnen und direkt anrufen oder schreiben.</span></li><li>' + I('check', 16) + '<span>Status setzen, damit alle im Team wissen, wie es steht.</span></li><li>' + I('bell', 16) + '<span>Mitteilungen einschalten, dann verpasst du nichts.</span></li></ul>',
    foot:'<button class="btn" data-close>' + (preview ? 'Schließen' : 'Umsehen') + '</button><button class="btn pri" data-ok' + (preview ? ' data-close' : '') + '>Mitteilungen</button>',
    onOpen:function(el, close){ el.classList.add('bwpg'); if(!preview) el.querySelector('[data-ok]').onclick = function(){ close(); openPush(); }; },
    onClose:function(){ if(!preview && S.user){ var p = pushPrefs(); p.hi = 1; savePushPrefs(p); } }});
}
/* Nach dem Laden, wenn die Seite steht. Kommt jemand über einen Link direkt zu einem Eingang, wartet das Willkommen bis zum nächsten Mal */
function hiAsk(){ if(hiNeed()) setTimeout(function(){ if(hiNeed() && !$('.mbg') && !$('.drw') && !S.pendingLead) hiBox(); }, 900); }
document.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('[data-hiv]')) hiBox(true); });

/* ---- Funnel zum ersten Mal live (nach dem Check, 28b-startcheck.js) ---- */
function liveBox(f){
  var u = publicUrl(f);
  modal({title:'Dein Funnel ist live', size:'bwpm livem', body:liveArt() + '<h2>Dein Funnel ist live</h2><p>„' + esc(f.name) + '“ ist ab jetzt erreichbar.</p>'
      + '<div class="lvs"><div id="lvqr" class="qrbox sm" role="img" aria-label="QR-Code zum Funnel"></div><div><b>Link und QR-Code</b><span>' + esc(u.replace(/^https?:\/\//, '')) + '</span><div class="lvb"><button class="btn sm" data-cp>' + I('copy', 13) + 'Kopieren</button>' + (REMOTE ? '<a class="btn sm" href="' + esc(u) + '" target="_blank" rel="noopener">' + I('ext', 13) + 'Öffnen</a>' : '') + '</div><div id="lvdl"></div></div></div>',
    foot:'<button class="btn" data-more>Einbinden</button><button class="btn pri" data-close>Fertig</button>',
    onOpen:function(el, close){
      el.classList.add('bwpg'); drawQR(u, '#lvqr', '#lvdl', 132);
      el.querySelector('[data-cp]').onclick = function(){ copyText(u, 'Link kopiert'); };
      el.querySelector('[data-more]').onclick = function(){ close(); publishModal(f); };
    }});
}
