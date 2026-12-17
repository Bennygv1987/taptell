/* ================= Entwurf, Live-Stand und Versionen =================
   Autospeichern sichert den Entwurf. Online geht nur, was mit „Veröffentlichen“ als Live-Stand (f.published) übernommen wird.
   Dazu je Funnel wenige Backups (f.versions): bei jedem Veröffentlichen und automatisch alle 10 Minuten beim Bearbeiten. */
var HAS_PUB = !REMOTE_CFG(), HAS_VT = false, OPENED = {}, VSNAP = {}, VSAVED = {}; /* im Demo-Modus immer; mit Supabase erst nach versionen.sql */
function REMOTE_CFG(){ var c = window.FS_CONFIG || {}; return !!(c.supabaseUrl && c.supabaseAnonKey); }
function fState(f){ return {name:f.name, theme:clone(f.theme), settings:clone(f.settings), pages:clone(f.pages)}; }
function fSig(x){ var st = x.settings || {}; if(st.automation && st.automation.log){ st = Object.assign({}, st, {automation:Object.assign({}, st.automation)}); delete st.automation.log; if(!Object.keys(st.automation).length) delete st.automation; } if(st.codes){ st = Object.assign({}, st); delete st.codes; } return JSON.stringify([x.theme, st, (x.pages || []).map(function(p){ if(!p.lg) return p; p = Object.assign({}, p); delete p.lg; return p; })]); } /* lg = Kartenposition im Logik-Builder, für den Live-Stand egal */
function pubDirty(f){ if(!f || f.status !== 'live' || !f.published) return false; if(f._dirty == null) f._dirty = fSig(f.published) !== fSig(f); return f._dirty; }
function addVersion(f, kind, label){
  f.versions = f.versions || [];
  var st = fState(f), last = f.versions[0];
  if(kind === 'auto' && last && fSig(last) === fSig(st)) return;
  f.versions.unshift(Object.assign({id:uid(), at:Date.now(), kind:kind, label:label || ''}, st));
  /* behalten: die 4 letzten Veröffentlichungen und die 8 letzten automatischen Stände */
  var pub = 0, auto = 0; f.versions = f.versions.filter(function(v){ return v.kind === 'publish' ? ++pub <= 4 : ++auto <= 8; });
}
function publishNow(f){
  addVersion(f, 'publish', 'Veröffentlicht');
  f.published = Object.assign({at:Date.now()}, fState(f)); f.status = 'live'; f._dirty = false; f.updatedAt = Date.now(); save(true);
}
function autoVersion(f){ if(!f) return; var now = Date.now(); if(f._av && now - f._av < 10 * 60000) return; f._av = now; addVersion(f, 'auto', 'Automatisch gesichert'); }
function restoreVersion(f, v, msg){
  addVersion(f, 'auto', 'Vor dem Wiederherstellen');
  var log = chLog(f); f.theme = clone(v.theme); f.settings = clone(v.settings); f.pages = clone(v.pages); chSet(f, log); /* Notizen gehören zur Zeitachse, nicht zur Version */ if(v.name) f.name = v.name;
  f._dirty = null; S.hist = []; S.fut = []; S.sel = null; S.pi = Math.min(S.pi, f.pages.length - 1); f.updatedAt = Date.now(); save(true);
  if(S.view === 'editor') renderEditor(); toast(msg || 'Version wiederhergestellt – noch nicht veröffentlicht');
}
function ago(ts){ var m = Math.round((Date.now() - ts) / 60000); if(m < 1) return 'gerade eben'; if(m < 60) return 'vor '+m+' Min.'; var h = Math.round(m / 60); if(h < 24) return 'vor '+h+' Std.'; var d = Math.round(h / 24); return d === 1 ? 'gestern' : 'vor '+d+' Tagen'; }
function fmtTs(ts){ var d = new Date(ts); return d.toLocaleDateString('de-DE', {day:'2-digit', month:'2-digit'})+', '+d.toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'})+' Uhr'; }
function versionsModal(f){
  f = f || F(); if(!f) return;
  var body = function(){
    var vs = f.versions || [], h = '';
    if(f.published) h += '<div class="vrow live"><span class="vi">'+I('rocket',14)+'</span><div class="vt"><b>Aktueller Live-Stand</b><span>Veröffentlicht '+ago(f.published.at)+' · '+fmtTs(f.published.at)+'</span></div>'+(pubDirty(f) ? '<button class="btn sm" data-vlive>Änderungen verwerfen</button>' : '<span class="pill live">Online</span>')+'</div>';
    if(!vs.length) h += '<div class="hint" style="margin:8px 0 0">Noch keine Backups. Sie entstehen beim Veröffentlichen und automatisch alle 10 Minuten, während du arbeitest.</div>';
    h += vs.map(function(v, i){ return '<div class="vrow"><span class="vi '+v.kind+'">'+I(v.kind === 'publish' ? 'rocket' : 'history', 14)+'</span><div class="vt"><b>'+esc(v.label || (v.kind === 'publish' ? 'Veröffentlicht' : 'Automatisch gesichert'))+'</b><span>'+ago(v.at)+' · '+fmtTs(v.at)+' · '+v.pages.length+' Seiten</span></div><button class="btn sm" data-vres="'+i+'">'+I('undo',13)+'Wiederherstellen</button></div>'; }).join('');
    if(REMOTE_CFG() && HAS_PUB && !HAS_VT) h += '<div class="callout" style="margin-top:12px">'+I('info')+'<div>Backups liegen gerade nur in diesem Browser. Einmal <b>supabase/versionen-2.sql</b> in Supabase ausführen, dann werden sie auf dem Server gespeichert – ohne Zeitüberschreitung.</div></div>';
    if(REMOTE_CFG() && !HAS_PUB) h += '<div class="callout" style="margin-top:12px">'+I('info')+'<div>Damit Backups auch auf dem Server liegen und Änderungen erst nach „Veröffentlichen“ online gehen, einmal <b>supabase/versionen.sql</b> in Supabase ausführen. Bis dahin sind Backups nur in diesem Browser.</div></div>';
    return h;
  };
  modal({title:'Versionen', sub:'Backups von „'+f.name+'“. Wiederherstellen ändert nur den Entwurf – online geht es erst mit „Veröffentlichen“.', size:'mid', body:'<div id="vlist">'+(HAS_VT ? '<div class="hint">Backups werden geladen …</div>' : body())+'</div>',
    onOpen:function(el, close){
      if(HAS_VT) loadVersions(f).then(function(){ var vl = el.querySelector('#vlist'); if(vl) vl.innerHTML = body(); }).catch(function(e){ var vl = el.querySelector('#vlist'); if(vl) vl.innerHTML = '<div class="hint">Backups konnten nicht geladen werden: '+esc(e.message || e)+'</div>'; });
      el.addEventListener('click', function(e){
        var r = e.target.closest('[data-vres]'); if(r){ var v = (f.versions || [])[+r.getAttribute('data-vres')]; if(!v) return; confirmBox('Version wiederherstellen?', 'Der Entwurf wird auf den Stand von '+fmtTs(v.at)+' zurückgesetzt. Der jetzige Stand wird vorher gesichert.', 'Wiederherstellen', function(){ restoreVersion(f, v); close(); }); return; }
        if(e.target.closest('[data-vlive]')){ confirmBox('Änderungen verwerfen?', 'Der Entwurf wird auf den Live-Stand zurückgesetzt. Der jetzige Stand wird vorher gesichert.', 'Verwerfen', function(){ restoreVersion(f, f.published, 'Zurück auf dem Live-Stand'); close(); }, true); }
      });
    }});
}
function pubUi(){
  var f = F(); if(!f || S.view !== 'editor') return;
  var d = pubDirty(f), pill = $('.etop .pill'), btn = $('[data-a="publish"]');
  if(pill){ pill.className = 'pill '+(f.status === 'live' ? (d ? 'warn' : 'live') : 'draft'); pill.textContent = f.status === 'live' ? (d ? 'Live · Änderungen offen' : 'Live') : 'Entwurf'; pill.title = d ? 'Deine letzten Änderungen sind gespeichert, aber noch nicht online.' : ''; }
  if(btn) btn.classList.toggle('dirty', d);
  var sp = $('.pubsplit'); if(sp) sp.classList.toggle('dirty', d);
}

/* Ende-Seiten bleiben gesammelt am Schluss (Reihenfolge untereinander bleibt), die aktuelle Seite bleibt ausgewählt */
function endNorm(f){
  if(!f || !f.pages.some(function(p){ return p.end; })) return;
  var cur = f.pages[S.pi] && f.pages[S.pi].id, a = f.pages.filter(function(p){ return !p.end; }), b = f.pages.filter(function(p){ return p.end; });
  if(!a.length) return;
  var ok = a.concat(b).every(function(p, i){ return p === f.pages[i]; }); if(ok) return;
  f.pages.length = 0; Array.prototype.push.apply(f.pages, a.concat(b));
  var ni = f.pages.map(function(p){ return p.id; }).indexOf(cur); if(ni >= 0) S.pi = ni;
}
function isEndPage(f, i){ var p = f.pages[i]; return !!p && (p.end || (i === f.pages.length - 1 && !(flowEdges(f)[i] || []).length)); }
function setPageEnd(i, on){
  var f = F(), p = f.pages[i], n = f.pages.length; if(!p) return;
  if(!on && i === n - 1 && !f.pages.slice(0, -1).some(function(x){ return x.end; })){ toast('Die letzte Seite ist immer ein Ende'); renderRight(); return; }
  snap(true);
  if(on){
    /* Die bisherige letzte Seite war stillschweigend das Ende – das soll sie bleiben, auch wenn sie nicht mehr ganz unten steht */
    var last = f.pages[n - 1]; if(last !== p && !last.end && !(flowEdges(f)[n - 1] || []).length) last.end = true;
    p.end = true;
  } else delete p.end;
  S.pi = i; touch(); renderLeft(); renderCanvas(); renderRight();
  toast(on ? '„'+p.name+'“ ist jetzt eine Ende-Seite' : '„'+p.name+'“ ist keine Ende-Seite mehr');
}
function touch(){ var f = F(); if(f){ endNorm(f); f.updatedAt = Date.now(); if(f.status === 'live') f._dirty = null; autoVersion(f); } save(); pubUi(); }

/* history */
function snap(force){
  var f = F(); if(!f) return;
  var now = Date.now();
  if(!force && now - S.lastSnap < 900) { S.lastSnap = now; return; }
  S.lastSnap = now;
  S.hist.push(JSON.stringify({pages:f.pages, theme:f.theme, settings:f.settings, name:f.name}));
  if(S.hist.length > 80) S.hist.shift();
  S.fut = [];
  updUndo();
}
function restore(json){ var f = F(), o = JSON.parse(json); f.pages = o.pages; f.theme = o.theme; f.settings = o.settings; f.name = o.name; }
function undo(){ var f = F(); if(!S.hist.length) return; S.fut.push(JSON.stringify({pages:f.pages, theme:f.theme, settings:f.settings, name:f.name})); restore(S.hist.pop()); S.lastSnap = 0; fixSel(); touch(); renderEditor(); }
function redo(){ var f = F(); if(!S.fut.length) return; S.hist.push(JSON.stringify({pages:f.pages, theme:f.theme, settings:f.settings, name:f.name})); restore(S.fut.pop()); S.lastSnap = 0; fixSel(); touch(); renderEditor(); }
function updUndo(){ var u = $('[data-a="undo"]'), r = $('[data-a="redo"]'); if(u) u.disabled = !S.hist.length; if(r) r.disabled = !S.fut.length; }
function fixSel(){ var f = F(); if(S.pi >= f.pages.length) S.pi = f.pages.length - 1; if(S.sel && !selBlock()) S.sel = null; }

/* ---------- ui helpers ---------- */
function toast(msg, label, fn){ var w = $('.toasts'); if(!w){ w = document.createElement('div'); w.className = 'toasts'; document.body.appendChild(w); } var t = document.createElement('div'); t.className = 'toast'; t.innerHTML = I('check',15) + esc(msg) + (label ? '<button type="button" class="tact">'+esc(label)+'</button>' : ''); if(label) t.querySelector('.tact').onclick = function(){ if(fn) fn(); t.remove(); }; w.appendChild(t); setTimeout(function(){ t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(function(){ t.remove(); }, 300); }, Math.min(9000, Math.max(label ? 6000 : 2600, String(msg).length * 55))); } /* lange Hinweise bleiben länger stehen */
function closeDD(){ $$('.dd').forEach(function(d){ d.remove(); }); }
function dropdown(anchor, items){
  closeDD();
  var d = document.createElement('div'); d.className = 'dd';
  d.innerHTML = items.map(function(it){ return it === '-' ? '<hr>' : '<button class="'+(it.danger?'danger':'')+'" data-ddi="'+it.k+'">'+I(it.ic)+esc(it.l)+'</button>'; }).join('');
  document.body.appendChild(d);
  var r = anchor.getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight;
  var left = Math.min(window.innerWidth - w - 8, r.right - w), top = r.bottom + 6; if(top + h > window.innerHeight - 8){ top = r.top - h - 6; d.classList.add('up'); }
  d.style.left = Math.max(8,left) + 'px'; d.style.top = top + 'px';
  d.addEventListener('click', function(e){ var b = e.target.closest('[data-ddi]'); if(!b) return; var it = items.filter(function(x){ return x.k === b.getAttribute('data-ddi'); })[0]; closeDD(); if(it && it.fn) it.fn(); });
}
function modal(opts){
  var bg = document.createElement('div'); bg.className = 'mbg';
  bg.innerHTML = '<div class="modal '+(opts.size||'')+'" role="dialog" aria-modal="true" aria-label="'+esc(opts.title)+'" tabindex="-1"><div class="mh"><div><h2>'+esc(opts.title)+'</h2>'+(opts.sub?'<p>'+esc(opts.sub)+'</p>':'')+'</div><button class="btn ghost sm ic x" data-close aria-label="Schließen">'+I('x')+'</button></div><div class="mb">'+opts.body+'</div>'+(opts.foot?'<div class="mf">'+opts.foot+'</div>':'')+'</div>';
  var back = document.activeElement;
  document.body.appendChild(bg);
  var close = function(){ var had = bg.contains(document.activeElement); bg.remove(); document.removeEventListener('keydown', onk); if(opts.onClose) opts.onClose(); if(had && back && back.isConnected) back.focus({preventScroll:true}); };
  var onk = function(e){ if(Array.from(document.querySelectorAll('.mbg')).pop() !== bg) return; if(e.key === 'Escape') close(); else if(e.key === 'Tab' && !e.defaultPrevented) trapTab(bg, e); };
  document.addEventListener('keydown', onk);
  bg.addEventListener('mousedown', function(e){ if(e.target === bg) close(); });
  bg.addEventListener('click', function(e){ if(e.target.closest('[data-close]')) close(); });
  if(opts.onOpen) opts.onOpen(bg, close);
  if(!bg.contains(document.activeElement)) bg.firstChild.focus({preventScroll:true});
  return {el:bg, close:close};
}
function confirmBox(title, text, okLabel, fn, danger){
  modal({title:title, body:'<p style="margin:0;color:var(--ink2)">'+esc(text)+'</p>', foot:'<button class="btn" data-close>Abbrechen</button><button class="btn '+(danger?'dark':'pri')+'" data-ok>'+esc(okLabel)+'</button>',
    onOpen:function(el, close){ el.querySelector('[data-ok]').onclick = function(){ close(); fn(); }; }});
}
function promptBox(title, label, val, fn){
  modal({title:title, body:'<div class="fld"><label>'+esc(label)+'</label><input class="inp" id="pbx" value="'+esc(val)+'"></div>', foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-ok>Speichern</button>',
    onOpen:function(el, close){ var i = el.querySelector('#pbx'); setTimeout(function(){ i.focus(); i.select(); }, 30); var ok = function(){ var v = i.value.trim(); if(!v) return; close(); fn(v); }; el.querySelector('[data-ok]').onclick = ok; i.onkeydown = function(e){ if(e.key === 'Enter') ok(); }; }});
}
function copyText(text, msg){
  var done = function(){ toast(msg || 'In die Zwischenablage kopiert'); };
  try{ navigator.clipboard.writeText(text).then(done, fallback); }catch(e){ fallback(); }
  function fallback(){ var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(x){ toast('Kopieren nicht möglich – bitte manuell markieren'); } ta.remove(); }
}
function fmtNum(n){ return (n||0).toLocaleString('de-DE'); }
function fmtMoney(n){ return FP.money(Math.round(n||0), 'EUR'); }
function fmtRel(ts){ var d = (Date.now()-ts)/1000; if(d < 60) return 'gerade eben'; if(d < 3600) return 'vor '+Math.floor(d/60)+' Min.'; if(d < 86400) return 'vor '+Math.floor(d/3600)+' Std.'; if(d < 86400*7) return 'vor '+Math.floor(d/86400)+' Tag'+(d>=172800?'en':''); return new Date(ts).toLocaleDateString('de-DE'); }
function fmtDT(ts){ return new Date(ts).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}); }
function avatar(name, pic){ return pic ? '<span class="avc pic" title="'+esc(name || '')+'" style="background-image:url(&quot;'+esc(pic)+'&quot;)"></span>' : '<span class="avc ba" title="'+esc(name || '')+'">'+avSvg(avCtx(), name || '?')+'</span>'; }
/* Profilbild eines Eingangs: ohne Namen aus der Kennung, damit nicht alle Anonymen gleich aussehen */
/* Häkchen am Namen: über den Link aus der E-Mail als gelesen markiert (supabase/lead-link.sql) */
/* Avatar-Stil: Admin sieht seinen Standard (app_settings.avatar), Kunden und „Portal ansehen“ den Stil des Kunden */
function avOk(s){ return AV_STYLES.some(function(x){ return x[0] === s; }); }
function avStyleOf(cid){ var c = cid ? clientById(cid) : null, s = c && c.data && c.data.avatar; return avOk(s) ? s : avOk(db.avatar) ? db.avatar : 'comic'; }
function avCtx(){ if(isAdmin() && !S.as) return avOk(db.avatar) ? db.avatar : 'comic'; return avStyleOf(S.as || (S.user && S.user.clientId) || ((db.clients || [])[0] || {}).id); }
var AV_SAMPLE = ['Lena Hoffmann', 'Paul Richter', 'Kim Nguyen'];
function avPicker(cur){
  return '<div class="avpk" role="radiogroup" aria-label="Stil der Profilbilder">' + AV_STYLES.map(function(x){
    return '<button type="button" role="radio" aria-checked="'+(cur === x[0])+'" class="'+(cur === x[0] ? 'on' : '')+'" data-avs="'+x[0]+'"><span class="avst">'+AV_SAMPLE.map(function(nm){ return '<span class="avc ba">'+avSvg(x[0], nm)+'</span>'; }).join('')+'</span><span class="avl">'+x[1]+'</span></button>';
  }).join('') + '</div>';
}
function avPick(box, key){ $$('[data-avs]', box).forEach(function(b){ var on = b.getAttribute('data-avs') === key; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); }
function readMark(l){ return l.confirmedAt ? '<span class="rdm" role="img" aria-label="Als gelesen markiert" title="Als gelesen markiert, '+fmtDT(l.confirmedAt)+'">'+I('check', 11)+'</span>' : ''; }
function leadAv(l){ var n = l.name || l.email; return '<span class="avc ba" title="'+esc(n || 'Anonym')+'">'+avSvg(avCtx(), n || l.id || '?')+'</span>'; }
