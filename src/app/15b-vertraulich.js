/* ---------- Bewerbungen vertraulich ----------
   Pro Kunde zuschaltbar (c.data.bwPrivate, Kundenfenster → Dashboard, Standard aus). Dann sieht der Kunde ein Schloss im Menü,
   eine Zeile über den Bewerbern und in jeder Bewerbung und einmal pro Gerät das Hinweisfenster.
   Das ist ein Hinweis, kein Zugriffsschutz: Alle mit dem Login sehen weiter alles. */
var BWP = {seen:{}, m:null, fn:null};
function bwpOn(){ var c = !isAdmin() && clientById(myClientId()); return !!(c && c.data && c.data.bwPrivate); }
function bwpKey(){ return 'tt-bwp-' + myClientId(); }
function bwpNeed(){
  if(!bwpOn() || BWP.seen[bwpKey()]) return false;
  if(S.as) return true; /* Ansicht des Admins: nichts dauerhaft merken */
  try{ return localStorage.getItem(bwpKey()) !== '1'; }catch(e){ return true; }
}
function bwpDone(){ BWP.seen[bwpKey()] = 1; if(!S.as) try{ localStorage.setItem(bwpKey(), '1'); }catch(e){} }
function bwpLine(){ return '<p class="bwpl">' + I('lock', 13) + '<span>Vertraulich. Nur für Personen, die an der Auswahl beteiligt sind.</span></p>'; }
/* Unterlagen mit Schloss: gezeichnet, damit es auf jedem Bildschirm scharf ist */
function bwpArt(){
  return '<div class="bwpa" aria-hidden="true"><svg viewBox="0 0 320 168"><defs><filter id="bwpS" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-opacity=".12"/></filter></defs>'
    + '<g class="s s1"><rect x="92" y="34" width="92" height="118" rx="12" transform="rotate(-9 138 93)" filter="url(#bwpS)"/></g>'
    + '<g class="s s2"><rect x="136" y="34" width="92" height="118" rx="12" transform="rotate(9 182 93)" filter="url(#bwpS)"/></g>'
    + '<g class="s s3"><rect x="109" y="22" width="102" height="130" rx="13" filter="url(#bwpS)"/><circle class="a" cx="134" cy="48" r="13"/><circle class="p" cx="134" cy="44.500" r="4.500"/><path class="p" d="M125.500 56.500a8.500 7 0 0117 0a13 13 0 01-17 0z"/>'
    + '<path class="l d" d="M156 43h38M156 53h24"/><path class="l" d="M124 78h72M124 91h72M124 104h52M124 122h38"/></g>'
    + '<g class="k"><rect class="kb" x="180" y="96" width="56" height="56" rx="17" filter="url(#bwpS)"/><path class="kh" d="M201 122v-5a7 7 0 0114 0v5"/><rect class="kk" x="197" y="121" width="22" height="16" rx="4.500"/></g></svg></div>';
}
/* Gesetz dahinter, sinngemäß und mit Link zum Wortlaut (geprüft am 30.12.2026). Ändert sich etwas, hier nachziehen */
function bwpLaw(){
  var row = function(url, name, txt){ return '<a href="' + url + '" target="_blank" rel="noopener noreferrer"><b>' + name + '</b><span>' + txt + '</span>' + I('ext', 13) + '</a>'; };
  return '<div class="bwpw"><small>Gesetzlich geregelt</small>'
    + row('https://www.gesetze-im-internet.de/bdsg_2018/__26.html', '§ 26 BDSG', 'Bewerberdaten nur nutzen, soweit es für die Einstellung nötig ist.')
    + row('https://eur-lex.europa.eu/eli/reg/2016/679/oj/deu', 'Art. 5 DSGVO', 'Persönliche Daten vor unbefugtem Zugriff schützen.') + '</div>';
}
function bwpBox(preview){
  var ok = false;
  return modal({title:'Vertrauliche Bewerbungen', size:'bwpm', body:bwpArt()
      + '<h2>Vertrauliche Bewerbungen</h2><p>Bewerbungen enthalten persönliche Daten und unterliegen dem Datenschutz. Bitte geh sorgfältig damit um.</p>'
      + '<ul><li>' + I('user', 16) + '<span>Öffne sie nur, wenn du an der Auswahl beteiligt bist.</span></li><li>' + I('shield', 16) + '<span>Gib Kontaktdaten und Unterlagen nicht weiter.</span></li><li>' + I('trash', 16) + '<span>Lösche heruntergeladene Dateien, sobald du sie nicht mehr brauchst.</span></li></ul>' + bwpLaw(),
    foot:'<button class="btn" data-close>' + (preview ? 'Schließen' : 'Zurück') + '</button><button class="btn pri" data-ok>Verstanden</button>',
    onOpen:function(el, close){ el.classList.add('bwpg'); var b = el.querySelector('[data-ok]'); b.onclick = function(){ ok = true; close(); }; },
    onClose:function(){
      if(preview) return;
      var fn = BWP.fn; BWP.m = BWP.fn = null;
      if(ok){ bwpDone(); if(fn) fn(); }
      else if(S.user && (S.view === 'bewerber' || /^#eingang\//.test(location.hash))) go('home');
    }});
}
/* fn: läuft nach „Verstanden“ (Bewerbung öffnen) */
function bwpAsk(fn){ if(fn) BWP.fn = fn; if(!BWP.m) BWP.m = bwpBox(); }
/* nach jedem Zeichnen: auf der Seite „Bewerber“ fragen, beim Wegnavigieren das Fenster schließen */
function bwpSync(){
  if(S.view === 'bewerber'){ if(bwpNeed()) bwpAsk(); }
  else if(BWP.m && !BWP.fn) BWP.m.close();
}
function bwpCard(c, tg){
  /* Schalter immer zeigen: Ohne Bewerbungs-Funnel sagt er, warum beim Kunden noch nichts zu sehen ist */
  var on = !!(c.data || {}).bwPrivate, has = (db.funnels || []).some(function(f){ return f.clientId === c.id && isBwF(f); });
  return tg('bwp', on, 'Bewerbungen als vertraulich kennzeichnen', 'Schloss im Menü, ein Satz über den Bewerbungen und einmal pro Gerät ein Hinweis zum Datenschutz. Der Zugriff bleibt für alle mit dem Login gleich.' + (has ? '' : ' <b>Dieser Kunde hat gerade keinen Bewerbungs-Funnel, deshalb sieht er davon noch nichts.</b>'))
    + '<button type="button" class="btn sm" data-bwpv style="margin:0 0 8px">' + I('eye', 13) + 'Hinweis ansehen</button>';
}
document.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('[data-bwpv]')) bwpBox(true); });
