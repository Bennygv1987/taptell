/* ================= Schnellsuche (⌘K) und Tastaturbedienung =================
   Von überall zu Funnel, Kontakt, Feedback, Kunde, Bereich oder Aktion. Bewusst ohne Animation: wird ständig per Tastatur benutzt. */
var MOD_KEY = /Mac|iP(hone|ad|od)/.test(navigator.platform || '') ? '⌘' : 'Strg ';
function findNorm(s){ return String(s == null ? '' : s).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, ''); }
/* Alle Wörter müssen vorkommen; Treffer am Anfang des Titels zählen am meisten, im Titel mehr als im Rest. 0 = kein Treffer */
function findScore(q, title, rest){
  var t = findNorm(title), r = findNorm(rest), ws = findNorm(q).split(/\s+/).filter(Boolean), sum = 0;
  if(!ws.length) return 1;
  for(var i = 0; i < ws.length; i++){
    var w = ws[i], p = t.indexOf(w);
    if(p === 0) sum += 12; else if(p > 0) sum += /[\s\-–("„.]/.test(t[p - 1]) ? 8 : 4; else if(r.indexOf(w) >= 0) sum += 2; else return 0;
  }
  return sum;
}
function findGroups(q){
  var adm = isAdmin(), G = [], add = function(name, items, max){
    var hit = items.map(function(x, i){ return {x:x, s:findScore(q, x.t, (x.s || '') + ' ' + (x.k || '')), i:i}; }).filter(function(h){ return h.s; }).sort(function(a, b){ return b.s - a.s || a.i - b.i; }).slice(0, max).map(function(h){ return h.x; });
    if(hit.length) G.push({n:name, items:hit});
  };
  var fs = visibleFunnels(), ls = visibleLeads().slice().sort(function(a, b){ return b.createdAt - a.createdAt; });
  var fbF = fs.some(isFbF), ldF = fs.some(notFbF), views = [['home','Übersicht','grid','start'],['funnels','Funnels','funnel',''],['analytics','Analytics','chart','auswertung statistik zahlen']].concat(adm || ldF || !fbF ? [['contacts','Anfragen','users','leads anfragen']] : [], fs.some(isBwF) ? [['bewerber','Bewerber','userPlus','bewerbungen recruiting lebenslauf']] : [], adm || fbF ? [['feedback','Feedback','msg','bewertungen sterne']] : [], adm ? [['customers','Kunden','folder',''],['media','Mediathek','images','bilder fotos stockfotos logos'],['social','Social Media','calendar','instagram facebook beiträge posting redaktionsplan reel'],['messages','Nachrichten','send','popup mail kunden schreiben'],['log','Logbuch','list','protokoll verlauf logins'],['settings','Einstellungen','settings','farbe design login startseite webhook backup empfängerlisten dunkel']] : []);
  var goTo = views.map(function(v){ return {t:v[1], ic:v[2], k:v[3], fn:function(){ go(v[0]); }}; });
  var acts = (adm ? [{t:'Neuer Funnel', ic:'plus', k:'erstellen anlegen vorlage ki leer', fn:function(){ newFunnelModal(); }},{t:'Neuer Kunde', ic:'userPlus', k:'anlegen', fn:function(){ go('customers'); newClient(); }},{t:'Papierkorb', ic:'trash', k:'gelöscht wiederherstellen', fn:function(){ ACT.trash(); }}] : [])
    .concat([{t:document.documentElement.getAttribute('data-theme') === 'dark' ? 'Helle Ansicht' : 'Dunkle Ansicht', ic:document.documentElement.getAttribute('data-theme') === 'dark' ? 'sun' : 'moon', k:'hell dunkel dark mode', fn:function(){ ACT.theme(); }},{t:'Mitteilungen', ic:'bell', k:'push handy', fn:function(){ openPush(); }},{t:'Meine Daten', ic:'user', k:'profil passwort', fn:function(){ ACT.profile(); }}]);
  var fun = fs.map(function(f){ var c = adm && f.clientId && clientById(f.clientId); return {t:f.name, s:[c ? c.name : '', f.status === 'live' ? 'Live' : 'Entwurf'].filter(Boolean).join(' · '), k:f.slug, ic:'funnel', fn:function(){ if(adm) go('editor', f.id); else { S.afid = f.id; go('analytics'); } }}; });
  var lead = function(l){ var fb = isFb(l), st = fb ? fbStars(l) : 0, cm = fb ? fbCmts(l)[0] || '' : ''; return {t:leadName(l), s:[st ? st + (st === 1 ? ' Stern' : ' Sterne') : '', cm || (l.name && l.email) || l.phone || '', l.funnelName, fmtRel(l.createdAt)].filter(Boolean).join(' · '), k:[l.email, l.phone].join(' '), av:l, fn:function(){ go(fb ? 'feedback' : isBw(l) ? 'bewerber' : 'contacts'); openLead(l.id); }}; };
  if(!q.trim()){ add('Bereiche', goTo, 9); add('Aktionen', acts, 4); add('Funnels', fun, 4); return G; }
  add('Bereiche', goTo, 4); add('Funnels', fun, 6);
  add('Anfragen', ls.filter(function(l){ return notFb(l) && !isBw(l); }).map(lead), 6); add('Bewerbungen', ls.filter(isBw).map(lead), 6); add('Feedback', ls.filter(isFb).map(lead), 6);
  if(adm) add('Kunden', (db.clients || []).map(function(c){ return {t:c.name, s:(c.data && c.data.person) || c.contact || '', ic:'folder', fn:function(){ go('customers'); clientModal(c.id); }}; }), 5);
  add('Aktionen', acts, 4);
  return G;
}
function notFbF(f){ return !isFbF(f); }
function openFind(){
  var old = $('.fnd'); if(old){ old._close(); return; }
  if(!S.user || S.needPw || $('.mbg') || $('.pvw')) return;
  closeDD();
  var back = document.activeElement, pos = 0, flat = [];
  var bg = document.createElement('div'); bg.className = 'fnd';
  bg.innerHTML = '<div class="fndb" role="dialog" aria-modal="true" aria-label="Schnellsuche"><label class="fndi">'+I('search', 18)+'<input type="text" role="combobox" aria-expanded="true" aria-controls="fndl" aria-autocomplete="list" aria-label="Suchen" placeholder="Funnel, Kontakt, Kunde oder Aktion …" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go"><button type="button" class="btn ghost sm ic" data-fx aria-label="Suche schließen">'+I('x')+'</button></label><div class="fndl" id="fndl" role="listbox" aria-label="Treffer"></div><div class="fndf" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> Auswählen</span><span><kbd>↵</kbd> Öffnen</span><span><kbd>Esc</kbd> Schließen</span></div></div>';
  document.body.appendChild(bg);
  var inp = bg.querySelector('input'), box = bg.querySelector('.fndl');
  var close = bg._close = function(keep){ bg.remove(); if(!keep && back && back.isConnected) back.focus(); };
  var mark = function(scroll){ $$('[role=option]', box).forEach(function(o, i){ var on = i === pos; o.classList.toggle('on', on); o.setAttribute('aria-selected', on); if(on){ inp.setAttribute('aria-activedescendant', o.id); if(scroll) o.scrollIntoView({block:'nearest'}); } }); if(!flat.length) inp.removeAttribute('aria-activedescendant'); };
  var paint = function(){
    var G = findGroups(inp.value); flat = []; pos = 0;
    box.innerHTML = G.map(function(g){ return '<div role="group" aria-label="'+g.n+'"><h3 aria-hidden="true">'+g.n+'</h3>'+g.items.map(function(x){ var i = flat.push(x) - 1; return '<div role="option" id="fo'+i+'" data-fi="'+i+'">'+(x.av ? leadAv(x.av) : '<span class="fic">'+I(x.ic, 16)+'</span>')+'<b>'+esc(x.t)+'</b>'+(x.s ? '<small>'+esc(x.s)+'</small>' : '')+'</div>'; }).join('')+'</div>'; }).join('') || '<p class="fnde">Nichts gefunden zu „'+esc(inp.value.trim())+'“.</p>';
    box.scrollTop = 0; mark();
  };
  var run = function(i){ var x = flat[i]; if(!x) return; close(true); x.fn(); };
  inp.oninput = paint;
  bg.addEventListener('keydown', function(e){
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); if(flat.length){ pos = (pos + (e.key === 'ArrowDown' ? 1 : -1) + flat.length) % flat.length; mark(true); } }
    else if(e.key === 'Enter' && !e.isComposing && e.target === inp){ e.preventDefault(); run(pos); }
    else if(e.key === 'Escape'){ e.preventDefault(); close(); }
    else if(e.key === 'Tab') trapTab(bg, e);
    e.stopPropagation();
  });
  bg.addEventListener('mousedown', function(e){ if(e.target === bg) close(); else if(e.target !== inp) e.preventDefault(); });
  box.addEventListener('mousemove', function(e){ var o = e.target.closest('[data-fi]'); if(o && +o.dataset.fi !== pos){ pos = +o.dataset.fi; mark(); } });
  bg.addEventListener('click', function(e){ if(e.target.closest('[data-fx]')) return close(); var o = e.target.closest('[data-fi]'); if(o) run(+o.dataset.fi); });
  paint(); inp.focus();
}
/* Tab bleibt im geöffneten Fenster */
function trapTab(el, e){
  var fs = $$('button,a[href],input,select,textarea,iframe,[tabindex],[contenteditable=true]', el).filter(function(x){ return !x.disabled && x.tabIndex >= 0 && x.getClientRects().length; }); if(!fs.length){ e.preventDefault(); return; }
  var a = document.activeElement, i = fs.indexOf(a);
  if(e.shiftKey ? i <= 0 : i === fs.length - 1 || !el.contains(a)){ e.preventDefault(); fs[e.shiftKey ? fs.length - 1 : 0].focus(); }
}
/* Zeilen und Karten, die man anklicken kann, sind auch per Tab erreichbar (Enter öffnet). Hat die Karte schon einen eigenen Knopf dafür, bleibt es bei dem. */
function rowKeys(root){
  if(root) $$('tr[data-a],li[data-a],article[data-a],div[data-a]', root).forEach(function(r){ if(r.hasAttribute('tabindex') || r.querySelector('button[data-a="'+r.getAttribute('data-a')+'"]')) return; r.tabIndex = 0; });
}
document.addEventListener('keydown', function(e){
  if((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k'){ if(!S.user) return; e.preventDefault(); openFind(); return; }
  var t = e.target;
  if(e.key === 'Enter' && t.matches && t.matches('tr[data-a],li[data-a],article[data-a],div[data-a]')){ e.preventDefault(); t.click(); }
});
