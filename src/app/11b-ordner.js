/* ================= Ordner in der Funnel-Übersicht =================
   Nur für den Admin und nur zum Aufräumen: db.folders = [{id, n, f:[Funnel-IDs]}], gespeichert im eigenen Profil
   (profiles.funnel_folders, supabase/funnel-ordner.sql), nie in app_settings (lesen auch Kunden).
   Ein Ordner ändert nichts am Funnel: live bleibt live, Zahlen und Adressen bleiben gleich. */
var FOLD = {own:null, by:'', chain:Promise.resolve()};
function foldClean(v){ var seen = {}; return (Array.isArray(v) ? v : []).filter(function(o){ return o && o.id && o.n; }).map(function(o){ return {id:String(o.id), n:String(o.n).slice(0, 40), f:(o.f || []).filter(function(id){ return !seen[id] && (seen[id] = 1); })}; }); }
/* Beim Laden: Was in dieser Sitzung schon geändert wurde, ist neuer als der gelesene Stand */
function foldLoad(R){ var me = S.user && S.user.id, p = (R.profiles || []).filter(function(x){ return x.id === me; })[0]; return FOLD.own && FOLD.by === me ? FOLD.own : foldClean(p && p.funnel_folders); }
function folders(){ return !isAdmin() ? [] : db.folders || (db.folders = []); }
function folderOf(fid){ return folders().filter(function(o){ return o.f.indexOf(fid) >= 0; })[0] || null; }
function folderBy(id){ return folders().filter(function(o){ return o.id === id; })[0] || null; }
function folderSave(){
  db.folders = foldClean(db.folders); if(!REMOTE) return save(true);
  var me = S.user.id, v = FOLD.own = db.folders; FOLD.by = me;
  if(CACHE_R){ CACHE_R = Object.assign({}, CACHE_R, {profiles:(CACHE_R.profiles || []).map(function(p){ return p.id === me ? Object.assign({}, p, {funnel_folders:v}) : p; })}); cacheSoon(); }
  FOLD.chain = FOLD.chain.then(function(){ return sb.from('profiles').update({funnel_folders:v}).eq('id', me).select('id').single(); }).then(function(r){ if(r.error) throw r.error; }).catch(function(e){ toast('Ordner nicht gespeichert: ' + (e.message || e)); });
}
/* to = Ordner-ID oder '' für die Übersicht */
function folderPut(fid, to){
  folders().forEach(function(o){ o.f = o.f.filter(function(x){ return x !== fid; }); });
  var o = to && folderBy(to); if(o) o.f.push(fid); folderSave();
}
function folderMove(fid, to){
  var f = getF(fid), old = folderOf(fid), o = to && folderBy(to); if(!f || (old ? old.id : '') === (o ? o.id : '')) return;
  folderPut(fid, to); render();
  toast('„' + f.name + '“ ist jetzt ' + (o ? 'in „' + o.n + '“' : 'wieder in der Übersicht'), 'Rückgängig', function(){ folderPut(fid, old && folderBy(old.id) ? old.id : ''); render(); });
}
/* Ordner anlegen oder bearbeiten: Name und Funnels zum Anhaken, damit viele auf einmal gehen */
function folderModal(id, preset){
  var o = id ? folderBy(id) : null, on = {}; (o ? o.f : preset || []).forEach(function(x){ on[x] = 1; });
  var list = db.funnels.slice().sort(function(a, b){ return (on[b.id] || 0) - (on[a.id] || 0) || (a.status === 'live') - (b.status === 'live'); });
  modal({title:o ? 'Ordner bearbeiten' : 'Neuer Ordner', sub:'Nur für deine Übersicht. Live-Funnels laufen im Ordner normal weiter.', body:'<div class="fld"><label for="fon">Name</label><input class="inp" id="fon" maxlength="40" value="'+esc(o ? o.n : '')+'" placeholder="z. B. Archiv, Tests, Vorlagen"></div>'
    + '<div class="fld" style="margin:0"><label>Funnels</label><div class="fopick">'+list.map(function(f){ var c = f.clientId && clientById(f.clientId), w = folderOf(f.id); return '<label><input type="checkbox" value="'+esc(f.id)+'"'+(on[f.id] ? ' checked' : '')+'><span><b>'+esc(f.name)+'</b><small>'+esc([c ? c.name : 'Intern', f.status === 'live' ? 'Live' : 'Entwurf', w && w !== o ? 'in „' + w.n + '“' : ''].filter(Boolean).join(' · '))+'</small></span></label>'; }).join('')+'</div></div>',
    foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-ok>'+(o ? 'Speichern' : 'Anlegen')+'</button>',
    onOpen:function(el, close){
      var i = el.querySelector('#fon'); setTimeout(function(){ i.focus(); }, 30);
      var ok = function(){
        var n = i.value.trim(); if(!n){ i.focus(); return toast('Der Ordner braucht einen Namen.'); }
        var ids = $$('.fopick input:checked', el).map(function(x){ return x.value; }); if(!o){ o = {id:uid(), n:n, f:[]}; folders().push(o); }
        o.n = n; folders().forEach(function(x){ if(x !== o) x.f = x.f.filter(function(y){ return ids.indexOf(y) < 0; }); }); o.f = o.f.filter(function(x){ return ids.indexOf(x) >= 0 || !getF(x); }); ids.forEach(function(x){ if(o.f.indexOf(x) < 0) o.f.push(x); });
        folderSave(); close(); render();
      };
      el.querySelector('[data-ok]').onclick = ok; i.onkeydown = function(e){ if(e.key === 'Enter') ok(); };
    }});
}
function folderDrop(id){
  var o = folderBy(id), at = folders().indexOf(o); if(!o) return;
  db.folders = folders().filter(function(x){ return x !== o; }); if(S.folder === id) S.folder = ''; folderSave(); render();
  toast('Ordner „' + o.n + '“ aufgelöst, die Funnels stehen wieder in der Übersicht', 'Rückgängig', function(){ folders().splice(at, 0, o); folderSave(); render(); });
}
function folderMenu(btn, id){ dropdown(btn, [{k:'e', l:'Umbenennen und füllen', ic:'edit', fn:function(){ folderModal(id); }}, '-', {k:'d', l:'Ordner auflösen', ic:'folder', fn:function(){ folderDrop(id); }}]); }
/* Aus dem Menü einer Karte: der Weg ohne Ziehen */
function folderPick(btn, fid){
  var cur = folderOf(fid); setTimeout(function(){ if(!btn.isConnected) return;
    dropdown(btn, folders().map(function(o){ return {k:o.id, l:o.n, ic:o === cur ? 'check' : 'folder', fn:function(){ folderMove(fid, o.id); }}; }).concat(folders().length ? ['-'] : [], cur ? [{k:'_out', l:'Zurück in die Übersicht', ic:'grid', fn:function(){ folderMove(fid, ''); }}] : [], [{k:'_new', l:'Neuer Ordner', ic:'plus', fn:function(){ folderModal('', [fid]); }}])); }, 0);
}
function foldersHtml(SF){
  var tiles = folders().map(function(o){
    var fs = SF.filter(function(f){ return o.f.indexOf(f.id) >= 0; }), live = fs.filter(function(f){ return f.status === 'live'; }).length; if(!fs.length && scopeId()) return '';
    return '<div class="fotile" data-fold="'+esc(o.id)+'"><button type="button" class="fob" data-a="openFold" data-id="'+esc(o.id)+'"><span class="fofan" aria-hidden="true">'+[0, 1, 2].map(function(i){ var t = fs[i] && fs[i].theme || {}, c = /^#[0-9a-f]{3,8}$/i.test(t.primary || '') ? t.primary : ''; return '<i'+(fs[i] ? '' : ' class="no"')+(c ? ' style="--c:'+c+'"' : '')+'></i>'; }).join('')+'</span><span class="fot"><b>'+esc(o.n)+'</b><small>'+(fs.length ? fs.length+(fs.length === 1 ? ' Funnel' : ' Funnels')+(live ? '<em> · '+live+' live</em>' : '') : 'Leer')+'</small></span></button><button type="button" class="btn ghost sm ic" data-a="foldMenu" data-id="'+esc(o.id)+'" aria-label="Optionen für Ordner '+esc(o.n)+'">'+I('more')+'</button></div>';
  }).join('');
  return '<div class="fogrid">'+tiles+'<button type="button" class="fonew" data-a="newFold">'+I('plus', 15)+'Neuer Ordner</button></div>';
}
