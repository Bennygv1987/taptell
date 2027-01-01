/* ---------- Ansicht eines Eingangs: Leiste rechts oder groß ----------
   Beides ist dasselbe Fenster (.drw.ld aus openLead), „groß“ nur die Klasse lfull: füllt den Bereich neben dem Menü, eigene Adresse #eingang/<id>.
   Die zuletzt gewählte Ansicht merkt sich der Browser (tt-ldv). Bis 900 px Breite gibt es nur die Leiste, dort füllt sie den Bildschirm. */
function ldWide(){ return window.innerWidth > 900; }
function ldPref(){ try{ return localStorage.getItem('tt-ldv') === 'full'; }catch(e){ return false; } }
function ldNow(){ return $('.drw.ld:not(.out)'); }
function ldFull(){ var d = ldNow(); return d && d.classList.contains('lfull') && ldWide() ? d : null; }
/* Wozu das offene Fenster gehört: wechselt Bereich, Kunde oder Login, muss es zu sein */
function ldCtx(){ return [S.user && S.user.id, S.as || '', S.view, S.scope || ''].join('|'); }
function ldViewOf(l){ return isFb(l) ? 'feedback' : isBw(l) ? 'bewerber' : 'contacts'; }
function ldBackTxt(){ return {contacts:'Anfragen', bewerber:'Bewerber', feedback:'Feedback', home:'Übersicht'}[S.view] || 'Zurück'; }
function ldPlace(){
  var d = ldFull(), m = $('#main'); if(!m) return;
  m.inert = !!d; if(!d) return;
  var r = m.getBoundingClientRect(), bar = m.querySelector('.asbar');
  d.style.setProperty('--ldx', r.left + 'px'); d.style.setProperty('--ldy', (r.top + (bar ? bar.offsetHeight : 0)) + 'px');
}
/* Zeile der offenen Anfrage in der Liste dahinter hervorheben */
function ldMark(){ var d = ldNow(), id = d && d.dataset.id; $$('#main tr[data-a="lead"]').forEach(function(r){ r.classList.toggle('ldon', !!id && r.dataset.id === id); }); }
function ldUrl(push){
  var d = ldFull(); if(!d) return; var h = '#eingang/' + d.dataset.id; if(location.hash === h) return;
  try{ if(push){ history.pushState(null, '', h); S.ldPush = true; } else history.replaceState(null, '', h); }catch(e){}
}
/* Adresse der großen Ansicht wieder verlassen: „Zurück“ im Browser führt danach nicht noch einmal hinein */
function ldBack(){
  if(S.ldPush){ S.ldPush = false; history.back(); return; }
  if(/^#eingang\//.test(location.hash)) try{ history.replaceState(null, '', '#' + S.view); }catch(e){}
}
function ldMode(full, push){
  var d = ldNow(); if(!d || d.classList.contains('lfull') === full) return;
  var w = d.offsetWidth; d.classList.remove('swap'); d.classList.toggle('lfull', full); d.classList.add('lmode');
  try{ localStorage.setItem('tt-ldv', full ? 'full' : 'side'); }catch(e){}
  ldPlace(); if(full) ldUrl(push !== false); else { ldBack(); ldMark(); }
  if(full && d.animate){
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    d.animate(calm ? [{opacity:0}, {opacity:1}] : [{clipPath:'inset(0 0 0 ' + Math.max(0, d.offsetWidth - w) + 'px)'}, {clipPath:'inset(0)'}], {duration:calm ? 160 : 280, easing:'cubic-bezier(.32,.72,0,1)'});
  }
  d.focus({preventScroll:true});
}
/* Sofort weg, ohne Bewegung: beim Wechsel in einen anderen Bereich */
function ldDrop(){ S.ldPush = false; $$('.drw.ld,.drwbg').forEach(function(x){ x.remove(); }); var m = $('#main'); if(m) m.inert = false; }
function ldGuard(){ var d = ldNow(); if(d && (d.dataset.ctx !== ldCtx() || !S.user)) ldDrop(); }
/* Liste dahinter neu zeichnen, ohne dass sie nach oben springt */
function ldRefresh(){
  if(!S.ldDirty || ['contacts', 'bewerber', 'feedback', 'home'].indexOf(S.view) < 0) return;
  S.ldDirty = false; var m = $('#main'), y = m ? m.scrollTop : 0; render(); m = $('#main'); if(m) m.scrollTop = y;
}
/* Browser vor und zurück. true = erledigt, sonst geht es normal weiter */
function ldHashNav(){
  var m = /^#eingang\/(.+)$/.exec(location.hash), d = ldNow();
  if(!m){ if(ldFull()){ S.ldPush = false; closeLead(); } return false; }
  if(!S.user || !db.leads.some(function(l){ return l.id === m[1]; })) return false;
  if(!d) openLead(m[1], false, {full:true, push:false});
  else { if(d.dataset.id !== m[1]) openLead(m[1], true); ldMode(true, false); }
  return true;
}
/* Score als eine Zeile, die Aufschlüsselung klappt auf und bleibt beim Blättern offen */
function ldScore(l){
  var s = anyScore(l); if(!s) return '';
  var tip = isBw(l) && !s.marks && realAdmin() && !S.as ? '<p class="hint">Tipp: Markiere im Editor bei Auswahlfragen, welche Antworten gut passen. Dann zählt auch die Passung zur Stelle.</p>' : '';
  return '<details class="ldsd"'+(S.ldSc ? ' open' : '')+'><summary>'
    + (fxOn('ring') ? '<span class="hvs t-'+s.tone+'"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="t"/><circle cx="18" cy="18" r="15" class="f" style="--o:'+(94.25 * (1 - s.v / 100)).toFixed(1)+'"/></svg><i>'+s.v+'</i></span>'
      + '<span class="ldsx"><b>'+s.label+(s.tone === 'top' ? lsStar() : '')+'</b><small>'+(isBw(l) ? 'Bewerber-Score' : 'Anfragen-Score')+', '+s.v+' von 100</small></span>'
      : '<div class="ldsx"><small>'+(isBw(l) ? 'Bewerber-Score' : 'Anfragen-Score')+'</small>'+scoreBar(s)+'</div>')+I('chevDown', 16)+'</summary>'
    + '<div class="ldsb">'+scoreDetail(s)+tip+'</div></details>';
}
window.addEventListener('resize', ldPlace);
/* Klick auf eine freie Stelle neben der Leiste schließt sie, alles Bedienbare in der Liste geht normal weiter */
document.addEventListener('click', function(e){
  var d = ldNow(); if(!d || !ldWide() || ldFull() || !e.target.closest || !e.target.closest('#main')) return;
  if(e.target.closest('a,button,input,select,textarea,label,summary,[data-a],[tabindex]') || String(getSelection() || '')) return;
  closeLead();
});
