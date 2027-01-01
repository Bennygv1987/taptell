/* ---------- remote (Supabase) ---------- */
function emptyDb(){ return {version:2, funnels:[], trash:[], leads:[], clients:[], users:[], lists:[], brand:T.theme('clean'), defaults:{webhook:''}, fonts:{google:[], uploaded:[]}}; }
/* supabase-js fest gepinnt: ein neues Release ändert nichts ungeprüft. Beim Aktualisieren URL und Hash gemeinsam tauschen (auch in src/build.py). */
var SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.js', SUPABASE_JS_SRI = 'sha384-uteMfOloLDGt042uDz+xHGF3ym63/WQ6rFq7murQRG8Ih7QrXGEGNtWd8688sb4O';
var FUNNEL_COLS = 'id,name,slug,status,client_id,shared,theme,settings,pages,created_at,updated_at,versions,overview_color', PUB_PENDING = false, HAS_TRASH = null;
/* Papierkorb (supabase/papierkorb.sql): gelöschte Funnels bleiben mit deleted_at erhalten, bis man sie endgültig löscht */
/* Kunden lesen nur die Sicht ohne Automationen (supabase/kunden-sicht.sql), die Tabelle selbst ist Admins vorbehalten */
function funnelSource(){ return sb.from(realAdmin() ? 'funnels' : 'client_funnels'); }
function funnelQuery(){ return funnelSource().select(FUNNEL_COLS + (HAS_TRASH === false ? '' : ',deleted_at,deleted_status')); }
/* Live-Stände im Hintergrund nachladen. Lokal schon gesetzte (gerade veröffentlicht) bleiben; der Abgleich-Stand (SNAP) bekommt
   denselben Wert, damit nur echte Änderungen gespeichert werden. */
/* Nur Kennzahlen neu holen: Aufrufe, Starts, Abschlüsse je Funnel und neue Anfragen. Entwürfe bleiben unangetastet. */
async function refreshStats(){
  RG_ALL = {last:RG_ALL.last}; db.funnels.forEach(rgClear);
  if(!REMOTE || !sb) return;
  var q = await Promise.all([sb.rpc('funnel_stats'), sb.from('leads').select('*').order('created_at', {ascending:false}).limit(500)]);
  q.forEach(function(r){ if(r.error) throw r.error; });
  var stats = {}; (q[0].data || []).forEach(function(r){ stats[r.funnel_id] = {views:+r.views || 0, starts:+r.starts || 0, completes:+r.completes || 0, pages:r.pages || {}, daily:r.daily || {}}; });
  db.funnels.forEach(function(f){ var st = stats[f.id]; f.stats = st ? Object.assign({}, f.stats, st) : {views:0, starts:0, completes:0, pages:{}, daily:{}}; });
  var have = {}; db.leads.forEach(function(l){ have[l.id] = 1; });
  var fresh = (q[1].data || []).filter(function(r){ return !have[r.id]; }).map(rowToLead);
  if(fresh.length){ fresh.forEach(function(l){ SNAP.leads[l.id] = JSON.stringify(leadToRow(l)); }); db.leads = fresh.concat(db.leads).sort(function(a, b){ return b.createdAt - a.createdAt; }); }
  if(CACHE_R){ var fr = (q[1].data || []).filter(function(r){ return !CACHE_R.leads.some(function(x){ return x.id === r.id; }); }); if(fr.length) CACHE_R.leads = fr.concat(CACHE_R.leads); cacheSoon(); }
}
async function loadPublished(){
  if(!PUB_PENDING) return;
  for(var tries = 0; tries < 3; tries++){
    var r = await funnelSource().select('id,published').not('published', 'is', null);
    if(!r.error){
      (r.data || []).forEach(function(row){
        var f = getF(row.id) || (db.trash || []).filter(function(x){ return x.id === row.id; })[0]; if(!f || f.published) return;
        f.published = row.published; f._dirty = null;
        if(SNAP.funnels[f.id]){ var o = JSON.parse(SNAP.funnels[f.id]); o.published = row.published; SNAP.funnels[f.id] = JSON.stringify(o); }
      });
      PUB_PENDING = false;
      if(S.view === 'editor') pubUi();
      return;
    }
    await new Promise(function(res){ setTimeout(res, 1500 * (tries + 1)); });
  }
}
function loadScript(src, sri){ return new Promise(function(res, rej){ var s = document.createElement('script'); s.src = src; if(sri){ s.integrity = sri; s.crossOrigin = 'anonymous'; } s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
var SNAP = {funnels:{}, leads:{}, clients:{}, settings:''}, syncing = false, syncAgain = false;
function funnelToRow(f){ ensureSlug(f); var r = {id:f.id, name:f.name, slug:f.slug, status:f.status, client_id:f.clientId || null, shared:!!f.shared, theme:f.theme, settings:f.settings, pages:f.pages, created_at:new Date(f.createdAt||Date.now()).toISOString(), updated_at:new Date(f.updatedAt||Date.now()).toISOString()}; if(HAS_PUB) r.published = f.published || null; if(HAS_TRASH){ r.deleted_at = f.deletedAt ? new Date(f.deletedAt).toISOString() : null; r.deleted_status = f.deletedStatus || null; } return r; }
function rowToFunnel(r, st){ return {deletedAt:r.deleted_at ? Date.parse(r.deleted_at) : null, deletedStatus:r.deleted_status || null, id:r.id, name:r.name, slug:r.slug, overviewColor:r.overview_color || '', status:r.status, clientId:r.client_id, shared:r.shared, published:r.published || null, versions:HAS_VT ? [] : (r.versions || []), theme:Object.assign({}, T.THEME_BASE, r.theme||{}), settings:r.settings||{}, pages:r.pages||[], createdAt:Date.parse(r.created_at), updatedAt:Date.parse(r.updated_at), stats:st || {views:0, starts:0, completes:0, pages:{}, daily:{}}}; }
var LEAD_COLS = ['id','funnelId','funnelName','name','email','phone','total','status','notes','createdAt','confirmedAt','stageAt','followOn','lostReason','history','assignee','offer','nr'];
var HAS_STAGE = false; /* Spalten aus supabase/nachfassen.sql vorhanden? Erst dann mitspeichern */
function leadToRow(l){ var data = {}; Object.keys(l).forEach(function(k){ if(LEAD_COLS.indexOf(k) < 0) data[k] = l[k]; }); var r = {id:l.id, funnel_id:l.funnelId || null, funnel_name:l.funnelName || '', name:l.name || null, email:l.email || null, phone:l.phone || null, total:l.total || 0, status:l.status || 'neu', notes:l.notes || '', data:data, created_at:new Date(l.createdAt||Date.now()).toISOString()}; if(HAS_STAGE){ r.follow_on = l.followOn || null; r.lost_reason = l.lostReason || null; r.assignee = l.assignee || null; } return r; }
function rowToLead(r){ if(r.follow_on !== undefined) HAS_STAGE = true; return Object.assign({}, r.data || {}, {id:r.id, funnelId:r.funnel_id, funnelName:r.funnel_name, name:r.name, email:r.email, phone:r.phone, total:+r.total || 0, status:r.status, notes:r.notes || '', createdAt:Date.parse(r.created_at), confirmedAt:r.confirmed_at ? Date.parse(r.confirmed_at) : 0, stageAt:r.stage_at ? Date.parse(r.stage_at) : 0, followOn:r.follow_on || '', lostReason:r.lost_reason || '', history:r.history || [], assignee:r.assignee || '', nr:r.nr || ''}, r.offer ? {offer:r.offer} : {}); }
function clientToRow(c){ return {id:c.id, name:c.name, logo:c.logo || null, contact:c.contact || null, data:c.data || {}, created_at:new Date(c.createdAt||Date.now()).toISOString()}; }
function rowToClient(r){ return {id:r.id, name:r.name, logo:r.logo || '', contact:r.contact || '', data:r.data || {}, createdAt:Date.parse(r.created_at)}; }
function settingsPayload(){ var o = {brand:db.brand, defaults:db.defaults, fonts:db.fonts}; if(db.accent) o.accent = db.accent; if(db.landing) o.landing = db.landing; if(db.landingHero) o.landingHero = db.landingHero; if(db.avatar) o.avatar = db.avatar; if(db.avatarAlt) o.avatarAlt = db.avatarAlt; if(db.fx) o.fx = db.fx; if(db.design) o.design = db.design; if(db.funnelOrder) o.funnelOrder = db.funnelOrder.filter(function(id){ return db.funnels.some(function(f){ return f.id === id; }); }); return o; }

/* ---- Sofortstart: letzter Stand aus dem Browser (IndexedDB), danach im Hintergrund frisch laden ----
   Nur für das angemeldete Konto, beim Abmelden gelöscht. Während der frische Stand lädt, wird nichts gespeichert;
   Änderungen in dieser Zeit werden danach übernommen (außer das Gleiche wurde inzwischen woanders geändert). */
var BOOTC = {
  open:function(){ return this.p || (this.p = new Promise(function(res, rej){ var r = indexedDB.open('taptell-boot', 1); r.onupgradeneeded = function(){ r.result.createObjectStore('c'); }; r.onsuccess = function(){ res(r.result); }; r.onerror = function(){ rej(r.error); }; }).catch(function(e){ BOOTC.p = null; throw e; })); },
  get:async function(k){ try{ var d = await this.open(); return await new Promise(function(res){ var g = d.transaction('c').objectStore('c').get(k); g.onsuccess = function(){ res(g.result || null); }; g.onerror = function(){ res(null); }; }); }catch(e){ return null; } },
  put:async function(k, v){ try{ var d = await this.open(); d.transaction('c', 'readwrite').objectStore('c').put(v, k); }catch(e){} },
  clear:async function(){ try{ var d = await this.open(); d.transaction('c', 'readwrite').objectStore('c').clear(); }catch(e){} }
};
var CACHE_R = null, STALE = false, STALE_SAVE = false, cacheT = null;
function cacheKey(){ return S.user ? 'u:' + S.user.id : ''; }
/* Zwischenspeicher auf den aktuellen Stand bringen: gelesene Zeilen + eigene Änderungen (wie sie gespeichert wurden) */
function cacheSoon(){
  if(!REMOTE || !CACHE_R || !S.user || STALE) return;
  clearTimeout(cacheT);
  cacheT = setTimeout(function(){
    if(!CACHE_R || !S.user || STALE) return;
    var merge = function(rows, items, toRow){ var by = {}; rows.forEach(function(r){ by[r.id] = r; }); return items.map(function(x){ return Object.assign({}, by[x.id] || {}, toRow(x)); }); };
    var R = Object.assign({}, CACHE_R, {
      funnels:merge(CACHE_R.funnels, db.funnels.concat(db.trash || []), function(f){ var r = funnelToRow(f); delete r.published; r.overview_color = f.overviewColor || null; if(HAS_VT) delete r.versions; return r; }),
      leads:merge(CACHE_R.leads, db.leads, leadToRow), clients:merge(CACHE_R.clients, db.clients || [], clientToRow), lists:merge(CACHE_R.lists, db.lists || [], listToRow),
      stats:db.funnels.map(function(f){ var st = f.stats || {}; return {funnel_id:f.id, views:st.views || 0, starts:st.starts || 0, completes:st.completes || 0, pages:st.pages || {}, daily:st.daily || {}}; }),
      settings:Object.assign({}, CACHE_R.settings, settingsPayload())
    });
    CACHE_R = R; BOOTC.put(cacheKey(), {v:1, at:Date.now(), user:S.user, R:R});
  }, 1500);
}
/* Änderungen aus der Wartezeit auf den frischen Stand legen */
function mergeStale(prev, prevSnap, settingsChanged, oldR, R){
  var lost = [];
  var same = function(a, b){ return JSON.stringify(a) === JSON.stringify(b); };
  var rowsBy = function(rows){ var m = {}; (rows || []).forEach(function(r){ m[r.id] = r; }); return m; };
  [['funnels', funnelToRow, 'funnels'], ['leads', leadToRow, 'leads'], ['clients', clientToRow, 'clients'], ['lists', listToRow, 'recipient_lists']].forEach(function(c){
    var key = c[0], toRow = c[1], snap = prevSnap[c[2]] || {}, mine = prev[key] || [], o = rowsBy(oldR[key]), n = rowsBy(R[key]);
    var changed = mine.filter(function(x){ return JSON.stringify(toRow(x)) !== snap[x.id]; });
    var gone = Object.keys(snap).filter(function(id){ return !mine.some(function(x){ return x.id === id; }); });
    changed.forEach(function(x){
      if(o[x.id] && !same(o[x.id], n[x.id])){ lost.push(x.name || 'Eintrag'); return; } /* woanders geändert: der neuere Stand gewinnt */
      var list = db[key] || (db[key] = []), i = list.findIndex(function(y){ return y.id === x.id; });
      if(key === 'funnels' && i >= 0){ x.stats = list[i].stats; if(!x.published) x.published = list[i].published; }
      if(i >= 0) list[i] = x; else list.unshift(x);
    });
    gone.forEach(function(id){ if(o[id] && !same(o[id], n[id])) return; db[key] = (db[key] || []).filter(function(y){ return y.id !== id; }); });
  });
  if(settingsChanged && same(oldR.settings, R.settings)) ['brand', 'defaults', 'fonts', 'accent', 'landing', 'landingHero', 'funnelOrder', 'avatar', 'avatarAlt', 'fx', 'design'].forEach(function(k){ if(prev[k] !== undefined) db[k] = prev[k]; });
  if(lost.length) toast('Inzwischen woanders geändert, darum nicht übernommen: ' + lost.slice(0, 3).join(', '));
}
async function afterLogin(u, fromCache){
  clearTimeout(timeoutRetry); timeoutRetry = null; lastSaveError = ''; setSaved(true);
  var C = fromCache ? await BOOTC.get('u:' + u.id) : null;
  if(C && (C.v !== 1 || !C.R || !C.user || Date.now() - C.at > 7 * 864e5)) C = null;
  if(C){
    /* Sofort anzeigen; Speichern wartet, bis der frische Stand da ist */
    S.user = C.user; CACHE_R = C.R; STALE = true;
    try{ applyRemote(C.R); fromHash(); if(S.view === 'editor' && !getF(S.fid)) S.view = 'funnels'; render(); }catch(e){ console.warn('Zwischenspeicher übersprungen:', e); C = null; STALE = false; }
  }
  var pr = await sb.from('profiles').select('*').eq('id', u.id).maybeSingle();
  if(!pr.error && !pr.data || pr.error && !C){ STALE = false; BOOTC.clear(); await sb.auth.signOut(); toast('Für dieses Konto ist kein Zugang eingerichtet.'); S.user = null; db = emptyDb(); return render(); }
  if(pr.data){
    var nu = {id:u.id, email:u.email, name:pr.data.name || '', role:pr.data.role, clientId:pr.data.client_id, avatar:pr.data.avatar || '', pushPrefs:pr.data.push_prefs || {}, popAt:Date.parse(pr.data.pop_at) || 0, createdAt:Date.parse(pr.data.created_at) || 0};
    var roleChanged = C && (C.user.role !== nu.role || C.user.clientId !== nu.clientId);
    if(C){ Object.keys(nu).forEach(function(k){ S.user[k] = nu[k]; }); } else S.user = nu;
    if(roleChanged) S.as = null;
  }
  return finishFresh(u, C);
}
async function finishFresh(u, C){
  /* Laden mit bis zu 3 neuen Versuchen. Scheitert es ganz, keine leere Oberfläche zeigen (dort würde man versehentlich arbeiten), sondern einen klaren Hinweis. */
  var loadErr = null, R = null;
  for(var attempt = 0; attempt < 4; attempt++){
    try{ R = await fetchRemote(); loadErr = null; break; }
    catch(e){ loadErr = e; if(attempt === 3) break; if(!C) $('#app').innerHTML = '<div class="login"><div style="color:var(--mut);text-align:center">Supabase antwortet gerade nicht zuverlässig.<br>Neuer Versuch '+(attempt + 1)+' von 3 …</div></div>'; await new Promise(function(r){ setTimeout(r, [1500, 4000, 8000][attempt]); }); }
  }
  if(loadErr){
    if(C){ if(!C.warned){ C.warned = 1; toast('Keine Verbindung zur Datenbank. Du siehst den letzten Stand, Änderungen werden noch nicht gespeichert.'); } setTimeout(function(){ if(STALE && S.user && S.user.id === u.id) finishFresh(u, C); }, 15000); return; }
    $('#app').innerHTML = '<div class="login"><div class="lcard" style="text-align:center"><h2 style="margin:0 0 8px">Daten konnten nicht geladen werden</h2><p class="hint" style="margin:0 0 16px">Die Datenbank (Supabase) antwortet gerade nicht. Deine Daten sind sicher – bitte gleich noch einmal versuchen.<br><small>'+esc(String(loadErr.message || loadErr).slice(0, 160))+'</small></p><button class="btn pri" onclick="location.reload()">Erneut versuchen</button></div></div>'; return;
  }
  if(STALE && C){
    var prev = db, prevSnap = SNAP, settingsChanged = JSON.stringify(settingsPayload()) !== SNAP.settings;
    applyRemote(R);
    mergeStale(prev, prevSnap, settingsChanged, C.R, R);
  } else applyRemote(R);
  STALE = false; CACHE_R = R;
  BOOTC.put('u:' + u.id, {v:1, at:Date.now(), user:S.user, R:R});
  if(!C){ fromHash(); } /* erst jetzt sind die Funnels da: Editor- und Analytics-Adressen wieder öffnen */
  if(S.view === 'editor' && !getF(S.fid)) S.view = 'funnels';
  /* Im Editor nicht neu aufbauen, wenn sich am offenen Funnel nichts geändert hat (Eingabefeld behält den Fokus) */
  var keepEd = C && S.view === 'editor' && (function(){ var a = (C.R.funnels || []).filter(function(r){ return r.id === S.fid; })[0], b = (R.funnels || []).filter(function(r){ return r.id === S.fid; })[0]; return a && b && JSON.stringify(a) === JSON.stringify(b); })();
  /* Startseite läuft gerade ein: nicht mittendrin neu zeichnen, sondern danach (wie bei neuen Eingängen) */
  var animLeft = S.view === 'home' && C ? (S.homeAnimUntil || 0) - Date.now() : 0;
  if(keepEd) pubUi(); else if(animLeft > 0) setTimeout(function(){ if(S.user && S.user.id === u.id){ LIVE.dirty = true; livePaint(); } }, animLeft); else render();
  if(STALE_SAVE){ STALE_SAVE = false; save(true); }
  loadPublished(); liveStart(); errLoad(); betriebLoad(); lbkVisit(); hiAsk(); shtStart(); popStart(); MSGC.at = 0; setTimeout(msgCheck, 1500);
}
function notesJoin(rows, priv){ var by = {}; priv.forEach(function(p){ by[p.client_id] = p.notes; }); rows.forEach(function(r){ if(by[r.id]) r.data = Object.assign({}, r.data, {notes:by[r.id]}); }); return rows; }
async function fetchRemote(){
  if(realAdmin()) priceMark().catch(function(){}); /* ab hier gelten nur spätere Preisänderungen (42d-angebot-preis.js) */
  /* Ohne Live-Stand (published): der ist so groß wie der Entwurf und wird erst nach dem ersten Anzeigen nachgeladen (loadPublished) */
  var q = await Promise.all([sb.from('clients').select('*'), funnelQuery(), sb.from('leads').select('*').order('created_at', {ascending:false}).limit(10000), sb.rpc('funnel_stats'), sb.from('app_settings').select('data').eq('id', 1).maybeSingle(), realAdmin() ? sb.from('profiles').select('*') : Promise.resolve({data:[]}), realAdmin() ? sb.from('recipient_lists').select('*') : Promise.resolve({data:[]}), funnelSource().select('published').limit(0), sb.from('funnel_versions').select('id').limit(0)]);
  if(q[6].error){ console.warn('recipient_lists:', q[6].error.message); q[6] = {data:[]}; } /* Tabelle erst nach automation.sql vorhanden */
  if(q[1].error && HAS_TRASH !== false && /deleted_/.test(q[1].error.message || '')){ HAS_TRASH = false; q[1] = await funnelQuery(); }
  else if(!q[1].error && HAS_TRASH === null) HAS_TRASH = true;
  q.slice(0, 7).forEach(function(r){ if(r.error) throw r.error; });
  if(realAdmin()){
    /* Notizen „nur für dich“ liegen getrennt (supabase/kundennotizen.sql), Kunden können sie nicht lesen. Beim Speichern trennt die Datenbank sie wieder ab.
       Schlägt nur dieses Laden fehl, nicht mit leeren Notizen weiterarbeiten; fehlt die Tabelle noch, stehen sie in der Kundenzeile. */
    var pv = await sb.from('client_private').select('client_id,notes');
    if(pv.error && !/client_private/.test(pv.error.message || '')) throw pv.error;
    notesJoin(q[0].data || [], pv.data || []);
  }
  return {hasTrash:HAS_TRASH,clients:q[0].data || [], funnels:q[1].data || [], leads:q[2].data || [], stats:q[3].data || [], settings:(q[4].data && q[4].data.data) || {}, profiles:q[5].data || [], lists:q[6].data || [], hasPub:!q[7].error, hasVt:!q[8].error};
}
/* Gelesene Zeilen in den Arbeitsstand übernehmen – gleich ob frisch geladen oder aus dem Zwischenspeicher */
function applyRemote(R){
  markOwnDevice();
  var stats = {}; R.stats.forEach(function(r){ stats[r.funnel_id] = {views:+r.views || 0, starts:+r.starts || 0, completes:+r.completes || 0, pages:r.pages || {}, daily:r.daily || {}}; });
  var set = R.settings || {};
  db = emptyDb();
  HAS_PUB = R.hasPub; HAS_VT = R.hasVt; PUB_PENDING = HAS_PUB;
  db.clients = R.clients.map(rowToClient);
  savedOverviewColors.clear();
  R.funnels.forEach(function(r){ if(r.overview_color) savedOverviewColors.set(r.id, r.overview_color); });
  if(R.hasTrash != null) HAS_TRASH = R.hasTrash;
  db.funnels = R.funnels.filter(function(r){ return !r.deleted_at; }).map(function(r){ return rowToFunnel(r, stats[r.id]); }).sort(function(a, b){ return b.updatedAt - a.updatedAt; });
  db.trash = R.funnels.filter(function(r){ return r.deleted_at; }).map(function(r){ return rowToFunnel(r, stats[r.id]); }).sort(function(a, b){ return b.deletedAt - a.deletedAt; });
  db.leads = R.leads.map(rowToLead);
  if(realAdmin()) db.folders = foldLoad(R);
  db.lists = R.lists.map(rowToList);
  db.users = R.profiles.map(function(p){ return {id:p.id, email:p.email, name:p.name, role:p.role, clientId:p.client_id, avatar:p.avatar || ''}; });
  if(set.brand) db.brand = set.brand; if(set.defaults) db.defaults = set.defaults; if(set.fonts) db.fonts = set.fonts; db.landing = landingV(set.landing); db.landingHero = set.landingHero && typeof set.landingHero === 'object' ? set.landingHero : null; db.avatar = typeof set.avatar === 'string' ? set.avatar : null; db.avatarAlt = typeof set.avatarAlt === 'string' ? set.avatarAlt : null; db.fx = set.fx && typeof set.fx === 'object' ? set.fx : null; db.design = set.design && typeof set.design === 'object' ? set.design : null; db.accent = accentOk(set.accent || ''); applyAccent(db.accent);
  /* Eigene Reihenfolge aus der Übersicht; neue Funnels (noch nicht einsortiert) stehen vorne */
  if(Array.isArray(set.funnelOrder)){ db.funnelOrder = set.funnelOrder; var fo = {}; set.funnelOrder.forEach(function(id, i){ fo[id] = i + 1; }); db.funnels = db.funnels.map(function(f, i){ return [f, fo[f.id] || 0, i]; }).sort(function(a, b){ return a[1] - b[1] || a[2] - b[2]; }).map(function(x){ return x[0]; }); }
  SNAP = {funnels:{}, leads:{}, clients:{}, recipient_lists:{}, settings:JSON.stringify(settingsPayload())};
  db.lists.forEach(function(l){ SNAP.recipient_lists[l.id] = JSON.stringify(listToRow(l)); });
  db.funnels.concat(db.trash || []).forEach(function(f){ SNAP.funnels[f.id] = JSON.stringify(funnelToRow(f)); VSNAP[f.id] = JSON.stringify((f.versions || []).map(function(v){ return v.id; })); });
  db.leads.forEach(function(l){ SNAP.leads[l.id] = JSON.stringify(leadToRow(l)); });
  db.clients.forEach(function(c){ SNAP.clients[c.id] = JSON.stringify(clientToRow(c)); });
  ensureFonts();
}
/* Bestehende Datensätze gezielt aktualisieren: Live-Stand und eingebettete Bilder
   gehören nur in den Request, wenn sich die jeweilige Spalte geändert hat. */
var BIGWARN = {};
/* ---- Bilder als eigene Dateien (Bildspeicher „media“, ausgeliefert unter taptell.de/m/…) ----
   Vor dem Speichern werden eingebettete Bilder hochgeladen und durch ihre Adresse ersetzt. Der Name ist die
   Prüfsumme des Bildes (wie bei api/f.js), gleiche Bilder liegen also nur einmal da. Klappt etwas nicht,
   bleibt das Bild eingebettet – der Funnel funktioniert dann genau wie bisher. */
var MEDIA_BASE = 'https://taptell.de/m/', LIFT_MIN = 4096, LIFTED = new Map(), LIFT_OK = null;
var LIFT_RX = /^data:image\/(png|jpe?g|webp|gif|avif);base64,/i;
async function liftName(d){
  var b = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(d));
  var h = Array.from(new Uint8Array(b)).slice(0, 8).map(function(x){ return x.toString(16).padStart(2, '0'); }).join('');
  var t = LIFT_RX.exec(d)[1].toLowerCase(), ext = t === 'jpeg' ? 'jpg' : t;
  return h + (t === 'webp' && FP.animData(d) ? '-a' : '') + '.' + ext;
}
function liftBlob(d){ var m = /^data:([^;]+);base64,(.*)$/.exec(d), bin = atob(m[2]), u = new Uint8Array(bin.length); for(var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], {type:m[1]}); }
function imgLoads(url){ return new Promise(function(res){ var im = new Image(), t = setTimeout(function(){ res(false); }, 15000); im.onload = function(){ clearTimeout(t); res(im.naturalWidth > 0); }; im.onerror = function(){ clearTimeout(t); res(false); }; im.src = url; }); }
async function liftOne(d){
  if(LIFTED.has(d)) return LIFTED.get(d);
  var name = await liftName(d);
  var up = await sb.storage.from('media').upload(name, liftBlob(d), {contentType:/^data:([^;]+)/.exec(d)[1], cacheControl:'31536000', upsert:false});
  if(up.error && !/exist|duplicate|409/i.test((up.error.message || '') + ' ' + (up.error.statusCode || ''))) throw up.error;
  var url = MEDIA_BASE + name;
  /* Beim ersten Bild einmal prüfen, ob die Adresse wirklich ausgeliefert wird – sonst bleibt alles eingebettet */
  if(LIFT_OK === null){ LIFT_OK = await imgLoads(url); if(!LIFT_OK) throw new Error('Bildadresse nicht erreichbar'); }
  LIFTED.set(d, url);
  return url;
}
async function liftImages(f){
  if(!REMOTE || !sb || !isAdmin() || LIFT_OK === false) return 0;
  var hits = [];
  (function walk(o){
    if(!o || typeof o !== 'object') return;
    Object.keys(o).forEach(function(k){ var v = o[k]; if(typeof v === 'string'){ if(v.length >= LIFT_MIN && LIFT_RX.test(v)) hits.push([o, k, v]); } else walk(v); });
  })([f.theme, f.settings, f.pages, f.published]);
  var n = 0;
  for(var i = 0; i < hits.length; i++){
    try{ var url = await liftOne(hits[i][2]); if(hits[i][0][hits[i][1]] === hits[i][2]){ hits[i][0][hits[i][1]] = url; n++; } }
    catch(e){ console.warn('Bild bleibt eingebettet:', e && e.message || e); if(LIFT_OK === false) break; }
  }
  if(n){ f._dirty = null; }
  return n;
}
/* Neues Bild sofort als Datei ablegen (Upload, Mediathek). Ohne Verbindung: eingebettet wie bisher. */
async function liftSrc(d){
  if(!REMOTE || !sb || !isAdmin() || LIFT_OK === false || typeof d !== 'string' || d.length < LIFT_MIN || !LIFT_RX.test(d)) return d;
  try{ return await liftOne(d); }catch(e){ return d; }
}
/* ---- Sofort live: nach dem Speichern die Funnel-Seite gezielt aus dem CDN löschen (api/frisch.js) ----
   PUB_MSG: Meldung, die erst erscheint, wenn der neue Stand wirklich ausgeliefert wird. */
var PUB_MSG = {};
function pubToast(f, msg){ if(REMOTE) PUB_MSG[f.id] = msg; else toast(msg); }
async function pubFresh(id){
  var msg = PUB_MSG[id], ok = false; delete PUB_MSG[id];
  if(/^https:/.test(location.protocol)) try{
    var s = await sb.auth.getSession(), tk = s.data && s.data.session && s.data.session.access_token;
    var ctl = new AbortController(), t = setTimeout(function(){ ctl.abort(); }, 6000);
    var r = await fetch('/api/frisch', {method:'POST', signal:ctl.signal, headers:{'Content-Type':'application/json', Authorization:'Bearer '+tk}, body:JSON.stringify({id:id})});
    clearTimeout(t); ok = r.ok && (await r.json()).ok === true;
  }catch(e){}
  if(msg) toast(ok ? msg : 'Veröffentlicht. Überall sichtbar in etwa einer Minute.');
}
async function syncFunnels(){
  var snapshots = SNAP.funnels;
  for(var f of db.funnels.concat(db.trash || [])){
    var row = funnelToRow(f), id = row.id, next = JSON.stringify(row);
    if(next === snapshots[id]) continue;
    /* Hat ein Kunde inzwischen einen Preis übernommen, zuerst nachziehen, sonst käme mit diesem Speichern der alte zurück */
    if(offerConf(clientById(f.clientId)).on && await priceSync()){ row = funnelToRow(f); next = JSON.stringify(row); if(next === snapshots[id]) continue; }
    if(await liftImages(f)){ row = funnelToRow(f); next = JSON.stringify(row); if(f.id === S.fid && S.view === 'editor') pubUi(); }
    var result;
    if(snapshots[id]){
      var previous = JSON.parse(snapshots[id]), patch = {};
      Object.keys(row).forEach(function(key){
        if(JSON.stringify(previous[key]) !== JSON.stringify(row[key])) patch[key] = row[key];
      });
      var psize = JSON.stringify(patch).length;
      if(psize > 3e6 && !BIGWARN[id]){ BIGWARN[id] = 1; toast('„'+f.name+'“ ist sehr groß ('+fmtSize(psize)+' pro Speichern) und kann abbrechen. Funnel → Ladezeit → „Bilder verkleinern“.'); }
      result = await sb.from('funnels').update(patch).eq('id', id).select('id').single();
    } else {
      result = await sb.from('funnels').upsert(row);
    }
    if(result.error) throw result.error;
    var known = !!snapshots[id]; snapshots[id] = next;
    /* Nur wenn sich für Besucher etwas ändert, nicht bei jedem Autospeichern */
    if(known ? patch.published !== undefined || patch.status || patch.slug : row.status === 'live') pubFresh(id);
  }
  var seen = new Set(db.funnels.concat(db.trash || []).map(function(f){ return f.id; }));
  var removed = Object.keys(snapshots).filter(function(id){ return !seen.has(id); });
  if(removed.length){
    var deleted = await sb.from('funnels').delete().in('id', removed);
    if(deleted.error) throw deleted.error;
    removed.forEach(function(id){ delete snapshots[id]; delete VSNAP[id]; savedOverviewColors.delete(id); });
  }
}
var VSKIP = {}, VWARN = {}, VMAX = 2.5e6; /* ab ca. 2,5 MB pro Stand überschreitet Supabase das Zeitlimit */
async function syncVersions(){
  if(!HAS_VT) return; /* ohne Tabelle bleiben Backups lokal – kein großes Schreiben mehr in eine Zelle (Timeout) */
  for(var f of db.funnels){
    var fresh = (f.versions || []).filter(function(v){ return !VSAVED[v.id] && !VSKIP[v.id] && !v._remote; });
    if(!fresh.length) continue;
    var rows = fresh.map(function(v){ return {id:v.id, funnel_id:f.id, at:new Date(v.at).toISOString(), kind:v.kind === 'publish' ? 'publish' : 'auto', label:v.label || null, data:{name:v.name, theme:v.theme, settings:v.settings, pages:v.pages}}; });
    /* Zu große Stände (meist eingebettete PNG-Fotos) nicht hochladen: sie laufen in den Timeout und blockieren sonst jedes Speichern.
       Sie bleiben im Browser erhalten; nach „Bilder verkleinern“ klappt das Backup wieder. */
    var tooBig = 0;
    for(var i = 0; i < rows.length; i++){
      var size = JSON.stringify(rows[i].data).length;
      if(size > VMAX){ VSKIP[rows[i].id] = 1; tooBig = Math.max(tooBig, size); continue; }
      var ins = await sb.from('funnel_versions').upsert(rows[i]);
      if(ins.error){ if(ins.error.code === '57014' || /statement timeout/i.test(ins.error.message || '')){ VSKIP[rows[i].id] = 1; tooBig = Math.max(tooBig, size); continue; } throw ins.error; }
      VSAVED[rows[i].id] = 1;
    }
    if(tooBig && !VWARN[f.id]){ VWARN[f.id] = 1; toast('Backup für „'+f.name+'“ übersprungen: '+fmtSize(tooBig)+' zu groß. Funnel → Ladezeit → „Bilder verkleinern“, dann klappt es wieder.'); }
    /* behalten: 4 Veröffentlichungen + 8 automatische Stände */
    var list = await sb.from('funnel_versions').select('id,kind').eq('funnel_id', f.id).order('at', {ascending:false});
    if(list.error) throw list.error;
    var pub = 0, auto = 0, drop = (list.data || []).filter(function(v){ return v.kind === 'publish' ? ++pub > 4 : ++auto > 8; }).map(function(v){ return v.id; });
    if(drop.length){ var del = await sb.from('funnel_versions').delete().in('id', drop); if(del.error) throw del.error; }
  }
}
async function loadVersions(f){
  if(!HAS_VT || !sb) return f.versions || [];
  var r = await sb.from('funnel_versions').select('*').eq('funnel_id', f.id).order('at', {ascending:false}).limit(12);
  if(r.error) throw r.error;
  var remote = (r.data || []).map(function(x){ VSAVED[x.id] = 1; return Object.assign({id:x.id, at:Date.parse(x.at), kind:x.kind, label:x.label || '', _remote:true}, x.data || {}); });
  var local = (f.versions || []).filter(function(v){ return !remote.some(function(x){ return x.id === v.id; }); });
  f.versions = local.concat(remote).sort(function(a, b){ return b.at - a.at; });
  return f.versions;
}
async function syncTable(table, list, toRow, onlyCols){
  var snap = SNAP[table], seen = {}, ups = [], pend = {};
  list.forEach(function(o){ var r = toRow(o), h = JSON.stringify(r); seen[r.id] = 1; if(snap[r.id] !== h){ ups.push(r); pend[r.id] = h; } });
  var dels = onlyCols ? [] : Object.keys(snap).filter(function(id){ return !seen[id]; });
  if(ups.length){
    if(onlyCols){ for(var i=0;i<ups.length;i++){ var patch = {}; onlyCols.forEach(function(k){ patch[k] = ups[i][k]; }); var r1 = await sb.from(table).update(patch).eq('id', ups[i].id); if(r1.error) throw r1.error; } }
    else { var r2 = await sb.from(table).upsert(ups); if(r2.error) throw r2.error; }
    Object.keys(pend).forEach(function(id){ snap[id] = pend[id]; });
  }
  if(dels.length){ var r3 = await sb.from(table).delete().in('id', dels); if(r3.error) throw r3.error; dels.forEach(function(id){ delete snap[id]; }); }
}
/* Separater PATCH: Eine Markierung berührt weder den Entwurf noch den Live-Stand. */
var savedOverviewColors = new Map();
async function syncOverviewColors(){
  for(var f of db.funnels){
    var color = f.overviewColor || '';
    if(color === (savedOverviewColors.get(f.id) || '')) continue;
    var result = await sb.from('funnels').update({overview_color:color || null}).eq('id', f.id).select('id').single();
    if(result.error) throw result.error;
    if(color) savedOverviewColors.set(f.id, color); else savedOverviewColors.delete(f.id);
  }
}
var lastSaveError = '', timeoutRetry = null, netTries = 0;
/* Verbindung wieder da: ausstehende Änderungen sofort speichern */
window.addEventListener('online', function(){ if(sb && S.user && lastSaveError) syncRemote(); });
async function syncRemote(){
  if(!sb || !S.user) return;
  if(STALE){ STALE_SAVE = true; return; } /* frischer Stand lädt noch – danach wird gespeichert */
  if(syncing){ syncAgain = true; return; }
  syncing = true; setSaved(null);
  var stage = 'Anfragen';
  try{
    if(realAdmin()){
      await syncTable('clients', db.clients || [], clientToRow);
      if(fixSlugs()) toast('Doppelte Link-Adresse korrigiert – die Kopie hat jetzt eine eigene Adresse');
      stage = 'Funnel-Entwurf'; await syncFunnels();
      stage = 'App-Einstellungen';
      var sp = JSON.stringify(settingsPayload()); if(sp !== SNAP.settings){ var r = await sb.from('app_settings').upsert({id:1, data:settingsPayload()}); if(r.error) throw r.error; SNAP.settings = sp; }
      stage = 'Anfragen'; await syncTable('leads', db.leads, leadToRow);
      try{ await syncTable('recipient_lists', lists(), listToRow); }catch(e){ console.warn('recipient_lists:', e.message || e); }
      stage = 'Übersichtsfarben'; await syncOverviewColors();
      if(HAS_PUB){ stage = 'Versionsbackup'; await syncVersions(); }
    } else {
      await syncTable('leads', visibleLeads(), leadToRow, HAS_STAGE ? ['status','notes','follow_on','lost_reason','assignee'] : ['status','notes']);
    }
    if(!syncAgain && !saveT) setSaved(true);
    lastSaveError = ''; clearTimeout(timeoutRetry); timeoutRetry = null; netTries = 0;
    cacheSoon();
  }catch(e){
    setSaved(stage === 'Versionsbackup' ? 'backup' : false);
    var message = stage + ': ' + (e.message || e);
    /* Verbindungsabbruch („Failed to fetch“): automatisch erneut versuchen – nach 4, 12 und 30 Sekunden */
    var net = e instanceof TypeError || /failed to fetch|load failed|networkerror|network request failed|abort/i.test(String(e.message || e));
    if(net && netTries < 3 && timeoutRetry === null){
      var wait = [4000, 12000, 30000][netTries++], owner0 = S.user, db0 = db;
      if(netTries === 1) toast('Verbindung unterbrochen – Speichern wird gleich erneut versucht');
      timeoutRetry = setTimeout(function(){ timeoutRetry = null; if(S.user === owner0 && db === db0) syncRemote(); }, wait);
      lastSaveError = message; syncing = false; return;
    }
    if(!net) errReport('Speichern: ' + message, e.stack);
    if(message !== lastSaveError) toast('Speichern fehlgeschlagen – ' + (net ? stage + ': Keine Verbindung zum Server. Deine Änderungen bleiben hier offen, bis es klappt.' : message));
    if((e.code === '57014' || /statement timeout/i.test(e.message)) && timeoutRetry === null){
      var owner = S.user, sessionDb = db;
      timeoutRetry = setTimeout(function(){
        if(S.user === owner && db === sessionDb) syncRemote();
      }, 5000);
    }
    lastSaveError = message;
  }
  syncing = false;
  if(syncAgain){ syncAgain = false; syncRemote(); }
}
async function bootRemote(){
  $('#app').innerHTML = '<div class="login"><div style="color:var(--mut)">Lädt …</div></div>';
  try{ await loadScript(SUPABASE_JS, SUPABASE_JS_SRI); }catch(e){ $('#app').innerHTML = '<div class="login"><div class="lcard">Supabase konnte nicht geladen werden.</div></div>'; return; }
  /* Jede Anfrage bekommt ein Zeitlimit: hängt Supabase, bricht sie ab und wird erneut versucht, statt ewig zu warten */
  var timedFetch = function(url, opts){
    opts = opts || {}; var m = String(opts.method || 'GET').toUpperCase(), ms = m === 'GET' || m === 'HEAD' ? 20000 : 60000;
    if(opts.signal || typeof AbortController === 'undefined') return fetch(url, opts);
    var ac = new AbortController(), t = setTimeout(function(){ ac.abort(); }, ms);
    return fetch(url, Object.assign({}, opts, {signal:ac.signal})).finally(function(){ clearTimeout(t); });
  };
  sb = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey, {global:{fetch:timedFetch}});
  var invite = /type=(invite|recovery|signup)/.test(location.hash + location.search);
  sb.auth.onAuthStateChange(function(ev){ if(ev === 'PASSWORD_RECOVERY'){ S.needPw = true; render(); } });
  var r = await sb.auth.getSession(), session = r.data && r.data.session;
  if(/access_token|type=/.test(location.hash)){ try{ history.replaceState(null, '', location.pathname + '#funnels'); }catch(e){} }
  if(session){ if(invite) S.needPw = true; await afterLogin(session.user, !invite); } else render();
}
window.addEventListener('beforeunload', function(e){ if(REMOTE && (syncing || saveT)){ e.preventDefault(); e.returnValue = ''; } });


