/* ---------- Namen im Lead-Fenster korrigieren (nur Admin) ----------
   Der angegebene Name bleibt in l.nameOrig ('' = keiner angegeben) und lässt sich zurückholen.
   Die Scores rechnen über givenName() immer mit dem Original, damit eine Korrektur sie nicht hebt. */
function givenName(l){ return l.nameOrig != null ? l.nameOrig : l.name; }
/* Anonymes Feedback bleibt anonym */
function canName(l){ return realAdmin() && !S.as && !(isFb(l) && !l.name && l.nameOrig == null); }
function nameHead(l){
  var ed = canName(l);
  return '<div class="ldnm"><h2>'+leadNameH(l)+(ed ? '<button type="button" class="btn ghost sm ic ldpen" data-nmed title="Namen bearbeiten" aria-label="Namen bearbeiten">'+I('edit', 14)+'</button>' : '')
    + (l.test ? ' <span class="tag a">Test</span>' : '')+(l.demo ? ' <span class="tag">Demo</span>' : '')+readMark(l)+'</h2>'
    + (ed && l.nameOrig != null ? '<p class="ldorig"><span>'+(l.nameOrig ? 'Angegeben: '+esc(l.nameOrig) : 'Kein Name angegeben')+'</span><button type="button" data-nmre>Zurücksetzen</button></p>' : '')+'</div>';
}
function setName(l, v){
  v = String(v || '').replace(/\s+/g, ' ').trim();
  var orig = givenName(l) || '';
  if(v === (l.name || '')) return false;
  if(!v || v === orig){ l.name = orig || null; delete l.nameOrig; }
  else { l.nameOrig = orig; l.name = v; }
  return true;
}
function nameBind(d, l){
  var box = d.querySelector('.ldnm'), pen = box && box.querySelector('[data-nmed]'), re = box && box.querySelector('[data-nmre]');
  if(!pen) return;
  var paint = function(){
    box.outerHTML = nameHead(l); nameBind(d, l);
    var b = d.querySelector('[data-nmed]'); if(b) b.focus({preventScroll:true});
  };
  var put = function(v){
    if(setName(l, v)){
      save(); S.ldDirty = true;
      var av = d.querySelector('.ldhero .avw') || d.querySelector('.ldhero .avc'); if(av) av.outerHTML = leadAv(l);
      var sx = d.querySelector('.sxp'); if(sx){ sx.outerHTML = sexPick(l); sexBind(d, l); }
      d.setAttribute('aria-label', 'Eingang von '+leadName(l));
    }
    paint();
  };
  if(re) re.onclick = function(){ put(''); };
  pen.onclick = function(){
    d.classList.add('sxon'); /* Auswahl des Profilbilds erst hier zeigen */
    box.innerHTML = '<form class="ldnf"><input class="inp" maxlength="120" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="Name" placeholder="Vor- und Nachname"><button class="btn pri ic" type="submit" title="Speichern (Enter)" aria-label="Speichern">'+I('check', 15)+'</button><button class="btn ghost ic" type="button" data-nmx title="Abbrechen (Esc)" aria-label="Abbrechen">'+I('x', 15)+'</button></form>';
    var i = box.querySelector('input'); i.value = l.name || ''; i.focus({preventScroll:true}); i.select();
    i.onkeydown = function(e){ if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); paint(); } };
    box.querySelector('form').onsubmit = function(e){ e.preventDefault(); put(i.value); };
    box.querySelector('[data-nmx]').onclick = paint;
  };
}
