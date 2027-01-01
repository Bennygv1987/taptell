/* ================= Neue Eingänge von selbst =================
   Der Server meldet sich bei jedem neuen Eingang sofort (liveHear, supabase/eingang-live.sql), nur mit einem leeren Zeichen ohne Daten.
   Dazu, falls die Verbindung fehlt: solange das Dashboard sichtbar ist, jede Minute kurz nachsehen; beim Zurückkommen sofort. Eigene, noch nicht
   gespeicherte Änderungen gewinnen immer. Neu aufgebaut wird nur, wenn gerade nichts getippt wird und kein Fenster offen ist. */
var LIVE = {on:false, busy:false, at:0, n:0, statsAt:0, dirty:false, down:false, unseen:0, title:'', want:false, ch:null, topic:''};
/* had = Abgleich-Stand beim Start der Abfrage. Was sich seitdem hier geändert hat (gespeichert, gelöscht), bleibt unberührt. */
function liveMerge(rows, had){
  var by = {}, fresh = [], changed = 0; db.leads.forEach(function(l){ by[l.id] = l; });
  rows.forEach(function(r){
    var l = rowToLead(r), h = JSON.stringify(leadToRow(l)), mine = by[l.id], snap = SNAP.leads[l.id];
    if(had[l.id] !== snap) return;
    if(!mine){ if(snap) return; db.leads.push(l); SNAP.leads[l.id] = h; fresh.push(l); }
    else if((snap !== h || (mine.confirmedAt || 0) !== (l.confirmedAt || 0) || (mine.nr || '') !== (l.nr || '')) && JSON.stringify(leadToRow(mine)) === snap){ Object.keys(mine).forEach(function(k){ delete mine[k]; }); Object.assign(mine, l); SNAP.leads[l.id] = h; changed++; }
  });
  if(fresh.length) db.leads.sort(function(a, b){ return b.createdAt - a.createdAt; });
  return {fresh:fresh, changed:changed};
}
function liveQuiet(){ var a = document.activeElement; return !LIVE.down && !$('.mbg,.drw,.dd,.fnd,.pvw') && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) && !String(getSelection && getSelection() || ''); }
function livePaint(){
  if(!LIVE.dirty || !S.user) return;
  if(['home','funnels','contacts','bewerber','feedback'].indexOf(S.view) < 0){ LIVE.dirty = S.view === 'editor' ? false : LIVE.dirty; return; }
  if(!liveQuiet()){ if($('.drw.ld')) S.ldDirty = true; return; }
  LIVE.dirty = false;
  var m = $('#main'), y = window.scrollY, my = m ? m.scrollTop : 0, f = document.activeElement, key = f && f.dataset && f.dataset.a ? '[data-a="'+f.dataset.a+'"]'+(f.dataset.id ? '[data-id="'+f.dataset.id+'"]' : f.dataset.v ? '[data-v="'+f.dataset.v+'"]' : '') : '';
  render(); window.scrollTo(0, y); if($('#main')) $('#main').scrollTop = my;
  if(key){ var el = $(key); if(el) el.focus({preventScroll:true}); }
}
function liveTitle(){ if(!LIVE.title) LIVE.title = document.title; document.title = (LIVE.unseen ? '(' + LIVE.unseen + ') ' : '') + LIVE.title; }
async function liveTick(full){
  if(!REMOTE || !sb || !S.user || STALE || LIVE.busy || syncing || saveT || lastSaveError || document.hidden && !LIVE.want || navigator.onLine === false) return;
  LIVE.busy = true; LIVE.want = false; LIVE.at = Date.now(); if(Date.now() - BTR.at > 3e5) betriebLoad();
  var owner = S.user, db0 = db, had = Object.assign({}, SNAP.leads), newest = db.leads.reduce(function(m, l){ return Math.max(m, l.createdAt || 0); }, 0);
  try{
    full = full || !newest || ++LIVE.n % 5 === 0; /* jedes fünfte Mal auch Status und Notizen der letzten 200 Einträge */
    var q = sb.from('leads').select('*').order('created_at', {ascending:false}).limit(200);
    var r = await (full ? q : q.gt('created_at', new Date(newest).toISOString()));
    if(r.error || S.user !== owner || db !== db0) return;
    var M = liveMerge(r.data || [], had);
    M.fresh.forEach(function(l){ LIVE_NEW[l.id] = Date.now(); });
    if(M.fresh.length || Date.now() - LIVE.statsAt > 3e5){
      var st = await sb.rpc('funnel_stats'); LIVE.statsAt = Date.now();
      if(!st.error && db === db0) (st.data || []).forEach(function(x){ var f = getF(x.funnel_id); if(f) f.stats = {views:+x.views || 0, starts:+x.starts || 0, completes:+x.completes || 0, pages:x.pages || {}, daily:x.daily || {}}; });
    }
    if(realAdmin() && (db.clients || []).some(function(c){ return offerConf(c).prices; })) await priceSync();
    if(M.fresh.length || M.changed){ LIVE.dirty = true; cacheSoon(); livePaint(); }
    var seen = {}; visibleLeads().forEach(function(l){ seen[l.id] = 1; });
    var mine = M.fresh.filter(function(l){ return seen[l.id]; });
    if(mine.length){
      if(document.hidden || !document.hasFocus()){ LIVE.unseen += mine.length; liveTitle(); }
      popAdd(mine); if(popTry() || document.hidden && mine.every(popFor)) return; /* sonst Hinweis unten, das Popup folgt, sobald nichts mehr stört */
      var l0 = mine.sort(function(a, b){ return b.createdAt - a.createdAt; })[0];
      toast(mine.length === 1 ? (isFb(l0) ? 'Neues Feedback' : 'Neuer Eingang') + (l0.name || l0.email ? ' von ' + leadName(l0) : '') : mine.length + ' neue Eingänge', 'Ansehen', function(){
        if($('.mbg')) return; if(mine.length > 1 || S.view === 'editor') go(isFb(l0) ? 'feedback' : 'contacts'); if(mine.length === 1) openLead(l0.id); });
    }
  }catch(e){ /* offline oder Zeitlimit: beim nächsten Mal wieder */ }
  finally{ LIVE.busy = false; }
}
/* Zuhören: Admin alles, Kunde nur den eigenen Betrieb; wer was hören darf, prüft die Datenbank */
function liveHear(){
  if(!REMOTE || !sb || !sb.channel || !S.user || S.needPw) return;
  var t = realAdmin() ? 'eingang:admin' : S.user.clientId ? 'eingang:k:' + S.user.clientId : '';
  if(t === LIVE.topic) return;
  liveDeaf(); LIVE.topic = t; if(!t) return;
  Promise.resolve(sb.realtime.setAuth()).then(function(){
    if(LIVE.topic !== t) return;
    LIVE.ch = sb.channel(t, {config:{private:true}}).on('broadcast', {event:'neu'}, function(){ LIVE.want = true; setTimeout(liveTick, 300); }).subscribe();
  }, function(){ LIVE.topic = ''; });
}
function liveDeaf(){ if(LIVE.ch) try{ sb.removeChannel(LIVE.ch); }catch(e){} LIVE.ch = null; LIVE.topic = ''; }
function liveStart(){
  liveHear(); if(LIVE.on) return; LIVE.on = true; LIVE.at = LIVE.statsAt = Date.now();
  setInterval(function(){ if(LIVE.want || Date.now() - LIVE.at > 55000) liveTick(); livePaint(); liveHear(); }, 5000);
  var back = function(){ if(document.hidden) return; if(LIVE.unseen){ LIVE.unseen = 0; liveTitle(); } if(Date.now() - LIVE.at > 15000) liveTick(true); popTry(); };
  document.addEventListener('visibilitychange', back); window.addEventListener('focus', back); window.addEventListener('online', back);
  document.addEventListener('pointerdown', function(){ LIVE.down = true; }, true);
  ['pointerup','pointercancel'].forEach(function(n){ document.addEventListener(n, function(){ LIVE.down = false; }, true); });
}
