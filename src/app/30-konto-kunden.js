/* ================= TENANTS, AUTH & REMOTE ================= */
var TT_LOGO = '%%TT_LOGO%%', TT_LOGO_W = '%%TT_LOGO_W%%', TT_MARK = '%%TT_MARK%%', TT_SYM = '%%TT_SYM%%'; /* TT_SYM: flaches Symbol für das Design „Neu“ */
function ttnOn(){ return document.documentElement.classList.contains('ttn'); }
var CONFIG = window.FS_CONFIG || null;
var REMOTE = !!(CONFIG && CONFIG.supabaseUrl && CONFIG.supabaseAnonKey);
var sb = null;
function isAdmin(){ return !!(S.user && S.user.role === 'admin' && !S.as); }
function realAdmin(){ return !!(S.user && S.user.role === 'admin'); }
function myClientId(){ return S.as || (S.user && S.user.clientId) || null; }
function clientById(id){ return (db.clients||[]).filter(function(c){ return c.id === id; })[0] || null; }
function visibleFunnels(){ if(isAdmin()) return db.funnels; var c = myClientId(); return db.funnels.filter(function(f){ return c && f.clientId === c && f.shared; }); }
/* Arbeitsbereich (Kunden-Umschalter): '' = alle, '-' = intern, sonst clientId */
function scopeId(){ return isAdmin() ? (S.scope || '') : ''; }
/* Ausgeblendete Kunden (c.data.hide) zählen unter „Alle Kunden“ nicht mit; einzeln gewählt sind sie normal sichtbar. Nur für den Admin. */
function cHidden(id){ var c = id && clientById(id); return !!(c && c.data && c.data.hide); }
function hiddenCount(){ return (db.clients||[]).filter(function(c){ return c.data && c.data.hide; }).length; }
function inScope(f){ var s = scopeId(); return !s ? !(isAdmin() && cHidden(f.clientId)) : (s === '-' ? !f.clientId : f.clientId === s); }
function scopedFunnels(){ return visibleFunnels().filter(inScope); }
function scopedLeads(){ var ids = scopedFunnels().map(function(f){ return f.id; }); return visibleLeads().filter(function(l){ return ids.indexOf(l.funnelId) >= 0; }); }
function scopeLabel(){ var s = scopeId(); return !s ? 'Alle Kunden' : s === '-' ? 'Intern' : ((clientById(s)||{}).name || 'Kunde'); }
function setScope(v){ S.scope = v || ''; S.fclient = ''; S.cf.funnel = 'all'; S.fb = fbNew(); S.afid = null; try{ localStorage.setItem('tt.scope', S.scope); }catch(e){} render(); }
function scopeMenu(btn){
  var items = [{k:'all', ic:!scopeId()?'check':'grid', l:'Alle Kunden', fn:function(){ setScope(''); }}, {k:'int', ic:scopeId()==='-'?'check':'layers', l:'Intern (ohne Kunde)', fn:function(){ setScope('-'); }}];
  if((db.clients||[]).length) items.push('-');
  (db.clients||[]).forEach(function(c){ items.push({k:'c'+c.id, ic:scopeId()===c.id?'check':cHidden(c.id)?'eyeOff':'folder', l:c.name + (cHidden(c.id) ? ' (ausgeblendet)' : ''), fn:function(){ setScope(c.id); }}); });
  items.push('-', {k:'hide', ic:'eyeOff', l:'Kunden ein- und ausblenden', fn:function(){ hideModal(); }}, {k:'new', ic:'plus', l:'Neuer Kunde', fn:function(){ newClient(); }}, {k:'mng', ic:'settings', l:'Kunden verwalten', fn:function(){ go('customers'); }});
  dropdown(btn, items);
}
function hideModal(){
  var cs = db.clients || [];
  modal({title:'Kunden in der Übersicht', sub:'Was unter „Alle Kunden“ mitzählt', body:'<p class="hint" style="margin:0 0 12px">Ausgeblendete Kunden fehlen in Übersicht, Anfragen und Analytics, solange „Alle Kunden“ gewählt ist. Wählst du den Kunden direkt, siehst du alles wie gewohnt. Der Kunde merkt davon nichts.</p>'
      + (cs.length ? cs.map(function(c){ return '<label class="tgl crow" style="margin:0 0 8px"><span style="flex:1;min-width:0"><b>'+esc(c.name)+'</b></span><input type="checkbox" data-hc="'+c.id+'"'+(cHidden(c.id) ? '' : ' checked')+' aria-label="'+esc(c.name)+' zeigen"><span class="sw"></span></label>'; }).join('') : '<div class="empty">Noch keine Kunden.</div>'),
    foot:'<span style="flex:1"></span><button class="btn pri" data-close>Fertig</button>',
    onClose:function(){ render(); },
    onOpen:function(el){ el.addEventListener('change', function(e){ var x = e.target, c = x.hasAttribute('data-hc') && clientById(x.getAttribute('data-hc')); if(!c) return; c.data = c.data || {}; if(x.checked) delete c.data.hide; else c.data.hide = true; save(); }); }});
}
function visibleLeads(){ if(isAdmin()) return db.leads; var ids = visibleFunnels().map(function(f){ return f.id; }); return db.leads.filter(function(l){ return ids.indexOf(l.funnelId) >= 0; }); }
function linkBase(){ return ((CONFIG && CONFIG.publicUrl) || (location.origin + location.pathname.replace(/[^/]*$/, ''))).replace(/\/$/, ''); }
/* Öffentlicher Link: kurz (taptell.de/funnelname); mit publicUrl in config.js die eigene Basis-Domain */
function publicUrl(f){ return linkBase() + '/' + (f.slug || ''); }
/* Wer am Dashboard angemeldet ist, zählt in diesem Browser nicht als Besucher (abschaltbar unter Analytics → Eigene Besuche) */
function markOwnDevice(){ try{ if(localStorage.getItem('tt-own') == null) localStorage.setItem('tt-own', '1'); }catch(e){} }
function ownUrl(f){ return publicUrl(f) + '?tt-intern=1'; }
/* Testlink: Funnel live durchklicken, ohne Aufrufe zu zählen, Anfragen zu speichern oder E-Mails, Pixel und Webhooks auszulösen */
function testUrl(f){ return publicUrl(f) + '?test=' + FP.testKey(f.id); }
function copyTestUrl(f){ copyText(testUrl(f), f.status === 'live' ? 'Testlink kopiert. Damit wird nichts gezählt, gespeichert oder versendet.' : 'Testlink kopiert. Er funktioniert, sobald der Funnel live ist.'); }
function ensureSlug(f){ if(!f.slug) f.slug = slug(f.name).slice(0, 40) + '-' + f.id.slice(0, 5); return f.slug; }
function fixSlugs(){
  var seen = {}, fixed = 0;
  db.funnels.slice().sort(function(a, b){ return (a.createdAt || 0) - (b.createdAt || 0); }).forEach(function(f){
    ensureSlug(f);
    if(seen[f.slug]){ f.slug = uniqueSlug(f.name, f.id); fixed++; }
    seen[f.slug] = 1;
  });
  return fixed;
}

/* ---------- login ---------- */
function renderLogin(){
  var demo = !REMOTE;
  var users = demo ? (db.users||[]) : [];
  $('#app').innerHTML = '<div class="login"><div class="lcard"><div class="lbrand">'+(ttnOn() ? '<span class="ttk">'+TT_SYM+'</span>' : '<img class="lg-m" src="'+TT_MARK+'" alt="" aria-hidden="true"><img class="lg-l" src="'+TT_LOGO+'" alt="TapTell"><img class="lg-d" src="'+TT_LOGO_W+'" alt="" aria-hidden="true">')+'<span>'+(demo?'Demo-Modus':'Mobile Funnels')+'</span></div>'
    + '<h2>Willkommen zurück</h2><p class="lsub">Melde dich mit deinem Zugang an.</p>'
    + '<form id="lform"><div class="fld"><label>E-Mail</label><input class="inp" id="lmail" type="email" autocomplete="username" required></div><div class="fld"><label>Passwort</label><input class="inp" id="lpw" type="password" autocomplete="current-password" required></div>'
    + '<div id="lerr" class="lerr"></div><button class="btn pri" style="width:100%;justify-content:center;height:40px" type="submit">Anmelden</button></form>'
    + (demo ? '' : '<button class="btn ghost sm" data-a="forgot" style="margin:12px auto 0;display:flex">Passwort vergessen?</button>')
    + (demo ? '<div class="ldemo"><div class="flab">Demo-Zugänge (Passwort: demo)</div>' + users.map(function(u){ return '<button class="btn sm" data-a="demoLogin" data-id="'+u.id+'" style="width:100%;justify-content:flex-start;margin-bottom:6px">'+I(u.role==='admin'?'settings':'user',14)+'<span style="flex:1;text-align:left">'+esc(u.email)+'</span><span class="tag'+(u.role==='admin'?' a':'')+'">'+(u.role==='admin'?'Admin':esc((clientById(u.clientId)||{}).name||'Kunde'))+'</span></button>'; }).join('') + '<p class="hint" style="margin-top:8px">Im Demo-Modus liegt alles nur in diesem Browser. Mit Supabase verbunden werden daraus echte Logins.</p></div>' : '')
    + '</div></div>';
  setTimeout(function(){ var m = $('#lmail'); if(m) m.focus(); }, 30);
  $('#lform').onsubmit = function(e){
    e.preventDefault();
    var email = $('#lmail').value.trim().toLowerCase(), pw = $('#lpw').value, err = $('#lerr');
    if(demo){
      var u = (db.users||[]).filter(function(x){ return x.email.toLowerCase() === email && x.password === pw; })[0];
      if(!u){ err.textContent = 'E-Mail oder Passwort falsch.'; return; }
      loginLocal(u);
    } else {
      err.textContent = ''; var btn = e.target.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Anmelden …';
      sb.auth.signInWithPassword({email:email, password:pw}).then(function(r){
        if(r.error){ err.textContent = r.error.message === 'Invalid login credentials' ? 'E-Mail oder Passwort falsch.' : r.error.message; btn.disabled = false; btn.textContent = 'Anmelden'; return; }
        afterLogin(r.data.user);
      });
    }
  };
}
function loginLocal(u){
  S.user = {id:u.id, email:u.email, name:u.name, role:u.role, clientId:u.clientId || null, avatar:u.avatar || ''}; S.as = null;
  try{ sessionStorage.setItem('fs.session', u.id); }catch(e){}
  S.view = 'home'; render();
}
function renderSetPassword(){
  $('#app').innerHTML = '<div class="login"><div class="lcard"><div class="lbrand">'+(ttnOn() ? '<span class="ttk">'+TT_SYM+'</span>' : '<img class="lg-m" src="'+TT_MARK+'" alt="" aria-hidden="true"><img class="lg-l" src="'+TT_LOGO+'" alt="TapTell"><img class="lg-d" src="'+TT_LOGO_W+'" alt="" aria-hidden="true">')+'<span>Zugang einrichten</span></div><h2>Passwort festlegen</h2><p class="lsub">Lege ein Passwort für <b>'+esc(S.user.email)+'</b> fest.</p><form id="pform"><div class="fld"><label>Neues Passwort</label><input class="inp" id="pw1" type="password" minlength="8" autocomplete="new-password" required></div><div class="fld"><label>Wiederholen</label><input class="inp" id="pw2" type="password" minlength="8" autocomplete="new-password" required></div><div id="lerr" class="lerr"></div><button class="btn pri" style="width:100%;justify-content:center;height:40px" type="submit">Speichern & weiter</button></form></div></div>';
  $('#pform').onsubmit = function(e){
    e.preventDefault(); var a = $('#pw1').value, b = $('#pw2').value, err = $('#lerr');
    if(a.length < 8){ err.textContent = 'Mindestens 8 Zeichen.'; return; }
    if(a !== b){ err.textContent = 'Die Passwörter stimmen nicht überein.'; return; }
    sb.auth.updateUser({password:a}).then(function(r){ if(r.error){ err.textContent = r.error.message; return; } S.needPw = false; try{ history.replaceState(null,'','#funnels'); }catch(x){} toast('Passwort gespeichert'); render(); });
  };
}
function logout(){
  S.user = null; S.as = null; S.view = 'home'; S.lastSeen = null; S.homeSeen = false;
  try{ sessionStorage.removeItem('fs.session'); }catch(e){}
  if(REMOTE && sb){ STALE = false; CACHE_R = null; clearTimeout(cacheT); BOOTC.clear(); sb.auth.signOut().then(function(){ db = emptyDb(); render(); }); } else render();
}

/* ---------- client portal ---------- */
function viewPortal(){
  var fs = visibleFunnels(), ls = visibleLeads(), c = clientById(myClientId()) || {};
  var lf = fs.filter(function(f){ return !isFbF(f); }), nFb = ls.filter(isFb).length, cf = lf.length ? lf : fs; if(lf.length) ls = ls.filter(notFb);
  var views = 0, cv = 0, comp = 0; fs.forEach(function(f){ views += f.stats.views || 0; }); cf.forEach(function(f){ cv += f.stats.views || 0; comp += f.stats.completes || 0; });
  var week = ls.filter(function(l){ return l.createdAt > Date.now() - 7*864e5; }).length;
  var h = '<div class="page v3 portal"><div class="ph"><div><h1>Hallo'+(S.user && S.user.name && !S.as ? ', '+esc(S.user.name.split(' ')[0]) : '')+waveHtml()+'</h1><p>Deine Funnels, '+(inName(cf) === 'Feedbacks' ? 'Feedback' : inName(cf))+' und Auswertungen für '+esc(c.name||'dein Unternehmen')+'.</p></div></div>';
  h += kpiRow([kpi('Aktive Funnels', fs.filter(function(f){ return f.status==='live'; }).length + ' / ' + fs.length, 'freigeschaltet', 'funnel'), kpi('Aufrufe', fmtNum(views), dsOn() ? viewsTxt(fs) : 'gesamt', 'eye', dsOn() ? series14(fs, 'v') : null), kpi(inName(cf), fmtNum(ls.length), '<b>+'+week+'</b> in den letzten 7 Tagen'+(lf.length && nFb ? ' · dazu '+fmtNum(nFb)+' Feedbacks' : ''), 'inbox', dsOn() ? series14(cf, 'l') : null), kpi('Ø Conversion', (cv ? comp/cv*100 : 0).toFixed(1).replace('.',',') + ' %', 'Aufruf → Abschluss', 'percent')]);
  if(!fs.length) return h + '<div class="empty">Für dich wurden noch keine Funnels freigeschaltet.</div></div>';
  var solo = dsOn() && fs.length === 1;
  h += (solo ? '<div class="solo">' : '')+'<div class="grid">';
  fs.forEach(function(f){
    var lc = leadsOf(f.id).length, nNew = leadsOf(f.id).filter(function(l){ return l.status==='neu'; }).length;
    h += '<div class="fcard" data-a="portalPreview" data-id="'+f.id+'"><div class="thumb">'+mini(f)+'</div><div class="meta"><div class="nm"><span>'+esc(f.name)+'</span><span class="pill '+(f.status==='live'?'live':'draft')+'" style="flex:none">'+(f.status==='live'?'Live':'Pausiert')+'</span></div>'
      + '<div class="fst"><div><b>'+fmtNum(f.stats.views)+'</b><small>Aufrufe</small></div><div><b>'+lc+'</b><small>'+inName(f)+'</small></div><div><b>'+conv(f).toFixed(1).replace('.',',')+' %</b><small>Conversion</small></div></div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px"><button class="btn sm" data-a="portalLeads" data-id="'+f.id+'">'+(isFbF(f) ? I('msg',13)+'Feedback' : I(isBwF(f) ? 'userPlus' : 'inbox',13)+inName(f))+(nNew?' <span class="pill live nos" style="padding:0 6px">'+nNew+' neu</span>':'')+'</button><button class="btn sm" data-a="portalStats" data-id="'+f.id+'">'+I('chart',13)+'Analytics</button>'+(REMOTE && f.status==='live'?'<button class="btn sm ic" data-a="portalLink" data-id="'+f.id+'" title="Link kopieren">'+I('link',13)+'</button><button class="btn sm ic" data-a="portalQR" data-id="'+f.id+'" title="QR-Code">'+I('grid',13)+'</button>':'')+'</div></div></div>';
  });
  return h + '</div>'+(solo ? soloHtml(fs[0])+'</div>' : '')+'</div>';
}

/* ---------- customers (admin) ---------- */
function viewCustomers(){
  var cs = db.clients || [];
  var h = '<div class="page v3 cus"><div class="ph"><div><h1>Kunden</h1><p>Lege Kunden an, vergib Logins und schalte Funnels inkl. aller Daten frei.</p></div><div class="sp"></div><button class="btn pri" data-a="newClient">'+I('plus')+'Neuer Kunde</button></div>';
  if(!cs.length) return h + '<div class="empty">Noch keine Kunden. Lege deinen ersten Kunden an, um Funnels für ihn freizuschalten.</div></div>';
  var since30 = Date.now() - 30*864e5, mrr = 0, liveC = 0, leads30 = 0;
  cs.forEach(function(c){ mrr += +((c.data||{}).price) || 0; db.funnels.forEach(function(f){ if(f.clientId === c.id && f.status === 'live') liveC++; }); db.leads.forEach(function(l){ var f = getF(l.funnelId); if(f && f.clientId === c.id && l.createdAt > since30) leads30++; }); });
  h += kpiRow([kpi('Kunden', cs.length, cs.filter(function(c){ return (db.users||[]).some(function(u){ return u.clientId === c.id; }); }).length + ' mit eigenem Login', 'folder'), kpi('Live-Funnels', liveC, 'für Kunden veröffentlicht', 'funnel'), kpi('Anfragen', fmtNum(leads30), 'letzte 30 Tage', 'inbox'), kpi('Umsatz / Monat', fmtNum(mrr) + ' €', 'aus hinterlegten Paketen', 'euro')]);
  h += '<div class="card" style="overflow:auto"><table class="t"><thead><tr><th>Kunde</th><th>Paket</th><th>Funnels</th><th>Logins</th><th>Anfragen (30 T.)</th><th>Seit</th><th></th></tr></thead><tbody>';
  cs.forEach(function(c){
    var fs = db.funnels.filter(function(f){ return f.clientId === c.id; }), sh = fs.filter(function(f){ return f.shared; });
    var us = (db.users||[]).filter(function(u){ return u.clientId === c.id; });
    var ls = db.leads.filter(function(l){ return sh.some(function(f){ return f.id === l.funnelId; }); });
    var cd = c.data || {}, live = fs.filter(function(f){ return f.status === 'live'; }).length, l30 = db.leads.filter(function(l){ return l.createdAt > since30 && fs.some(function(f){ return f.id === l.funnelId; }); }).length;
    h += '<tr data-a="openClient" data-id="'+c.id+'"><td><div class="who">'+(c.logo?'<span class="avc" style="background:#fff center/contain no-repeat url(&quot;'+esc(c.logo)+'&quot;);box-shadow:0 0 0 1px var(--line)"></span>':avatar(c.name))+'<div><div class="nm">'+esc(c.name)+'</div><div class="sub">'+esc([cd.industry, cd.city].filter(Boolean).join(' · ') || c.contact || '–')+'</div></div></div></td>'
      + '<td>'+(cd.plan || +cd.price ? '<div class="nm" style="font-weight:500">'+esc(cd.plan||'Individuell')+'</div><div class="sub">'+(+cd.price ? fmtNum(+cd.price)+' € / Monat' : '–')+'</div>' : '<span class="sub">–</span>')+'</td>'
      + '<td>'+(fs.length ? '<span class="pill live nos">'+live+' live</span> <span class="sub">von '+fs.length+'</span>' : '<span class="sub">–</span>')+'</td><td>'+us.length+'</td><td>'+l30+'</td><td class="sub">'+new Date(cd.since || c.createdAt || Date.now()).toLocaleDateString('de-DE')+'</td>'
      + '<td style="text-align:right;white-space:nowrap"><button class="btn sm" data-a="resetClient" data-id="'+c.id+'" title="Einträge und Aufrufe aller Funnels dieses Kunden löschen">'+I('refresh',13)+'Zurücksetzen</button> <button class="btn sm" data-a="viewAs" data-id="'+c.id+'">'+I('eye',13)+'Portal ansehen</button></td></tr>';
  });
  return h + '</tbody></table></div><p class="hint" style="margin-top:12px">„Portal ansehen“ zeigt dir exakt, was der Kunde nach dem Login sieht.</p></div>';
}
function clientModal(id, tab){
  var c = clientById(id); if(!c) return;
  tab = tab || 'funnels'; var umode = 'invite';
  var body = function(){
    var fs = db.funnels.filter(function(f){ return f.clientId === c.id; }), free = db.funnels.filter(function(f){ return !f.clientId; });
    var us = (db.users||[]).filter(function(u){ return u.clientId === c.id; });
    var t = '<div class="tabs2"><button class="'+(tab==='funnels'?'on':'')+'" data-ct="funnels">Funnels</button><button class="'+(tab==='users'?'on':'')+'" data-ct="users">Team ('+(us.length + teamOf(c).length)+')</button><button class="'+(tab==='data'?'on':'')+'" data-ct="data">Stammdaten</button><button class="'+(tab==='dash'?'on':'')+'" data-ct="dash">Dashboard</button><button class="'+(tab==='report'?'on':'')+'" data-ct="report">Bericht</button><button class="'+(tab==='follow'?'on':'')+'" data-ct="follow">Nachfassen</button><button class="'+(tab==='offer'?'on':'')+'" data-ct="offer">Angebote</button>'+(MK.on ? '<button class="'+(tab==='market'?'on':'')+'" data-ct="market">Marktplatz</button>' : '')+'</div>';
    if(tab === 'report') return t + reportTab(c);
    if(tab === 'follow') return t + followTab(c);
    if(tab === 'offer') return t + offerTab(c);
    if(tab === 'market') return t + mkTab();
    if(tab === 'dash') return t + dashTab(c);
    if(tab === 'funnels'){
      t += fs.length ? fs.map(function(f){ return '<div class="crow"><div style="flex:1;min-width:0"><b>'+esc(f.name)+'</b><div class="sub">'+f.pages.length+' Seiten · '+leadsOf(f.id).length+' Anfragen · '+(f.status==='live'?'Live':'Entwurf')+'</div></div><label class="tgl" style="margin:0;gap:10px"><span style="font-size:var(--fs-13);color:var(--ink2)">'+(f.shared?'Freigeschaltet':'Gesperrt')+'</span><input type="checkbox" data-cshare="'+f.id+'"'+(f.shared?' checked':'')+'><span class="sw"></span></label><button class="ibtn" data-cedit="'+f.id+'" title="Bearbeiten">'+I('edit')+'</button><button class="ibtn" data-cunassign="'+f.id+'" title="Zuordnung entfernen">'+I('x')+'</button></div>'; }).join('') : '<p style="color:var(--mut);margin:0 0 12px">Diesem Kunden ist noch kein Funnel zugeordnet.</p>';
      t += '<div style="display:flex;gap:8px;margin-top:14px"><select class="inp" id="cassign"><option value="">Funnel zuordnen …</option>'+free.map(function(f){ return '<option value="'+f.id+'">'+esc(f.name)+'</option>'; }).join('')+'</select><button class="btn" data-cassign>'+I('plus',14)+'Zuordnen</button></div><p class="hint">Nur freigeschaltete Funnels samt Anfragen und Analytics sind im Kundenlogin sichtbar. Bearbeiten kannst nur du als Admin.</p>';
    } else if(tab === 'users'){
      t += '<div class="dsec" style="margin-top:0">Mitarbeiter</div>' + teamHtml(c) + '<div class="dsec">Logins</div>';
      t += us.length ? us.map(function(u){ return '<div class="crow">'+avatar(u.name||u.email, u.avatar)+'<div style="flex:1;min-width:0"><b>'+esc(u.name||'–')+'</b><div class="sub">'+esc(u.email)+(REMOTE?'':' · Passwort: <code>'+esc(u.password)+'</code>')+'</div></div>'+'<button class="btn sm" data-uedit="'+u.id+'">'+I('edit',13)+'Bearbeiten</button>'+(REMOTE?'<button class="btn sm" data-upw="'+u.id+'">Passwort festlegen</button><button class="btn sm" data-ureset="'+u.id+'">Passwort-Link senden</button>':'')+'<button class="ibtn" data-udel="'+u.id+'" title="Zugang löschen">'+I('trash')+'</button></div>'; }).join('') : '<p style="color:var(--mut);margin:0 0 12px">Noch keine Logins für diesen Kunden.</p>';
      var pwm = umode === 'pw';
      t += '<div class="dsec">Neuen Login anlegen</div><div class="seg useg" role="group" aria-label="Art des Zugangs"><button type="button" class="'+(pwm?'':'on')+'" data-umode="invite" aria-pressed="'+!pwm+'">'+(REMOTE?'Per E-Mail einladen':'Passwort erzeugen')+'</button><button type="button" class="'+(pwm?'on':'')+'" data-umode="pw" aria-pressed="'+pwm+'">Passwort selbst festlegen</button></div>'
        + '<div class="row2"><div class="fld"><label>Name</label><input class="inp" id="uname" placeholder="Max Mustermann"></div><div class="fld"><label>E-Mail</label><input class="inp" id="umail" type="email" placeholder="max@kunde.de"></div></div>'
        + (pwm ? '<div class="fld"><label>Passwort</label><div class="upwrow"><input class="inp" id="upass" type="text" autocomplete="new-password" spellcheck="false" minlength="8" value="'+esc(genPw())+'"><button type="button" class="btn" data-upgen title="Neues Passwort vorschlagen">'+I('refresh',14)+'Neu</button><button type="button" class="btn" data-upcopy title="Passwort kopieren">'+I('copy',14)+'</button></div></div>' : '')
        + '<button class="btn pri" data-uadd>'+I(REMOTE && !pwm?'send':'plus',14)+(REMOTE && !pwm?'Einladung senden':'Login anlegen')+'</button><p class="hint">'+(pwm ? 'Mindestens 8 Zeichen. Teile E-Mail und Passwort dem Kunden selbst mit, es geht keine E-Mail raus. Gespeichert wird das Passwort nur verschlüsselt.' : REMOTE?'Der Kunde erhält eine E-Mail und legt beim ersten Login sein Passwort fest.':'Demo-Modus: Es wird ein Passwort erzeugt, das du dem Kunden mitteilst.')+'</p>';
    } else {
      var d = c.data || {}, fi = function(k, label, ph, type){ return '<div class="fld"><label>'+label+'</label><input class="inp" data-cd="'+k+'" value="'+esc(d[k]||'')+'" placeholder="'+esc(ph||'')+'"'+(type?' type="'+type+'"':'')+'></div>'; };
      t += '<div class="dsec" style="margin-top:0">Firma</div><div class="row2"><div class="fld"><label>Firmenname</label><input class="inp" data-cf="name" value="'+esc(c.name)+'"></div><div class="fld"><label>Branche</label><select class="inp" data-cd="industry"><option value="">Bitte wählen</option>'+INDUSTRIES.map(function(x){ return '<option'+(d.industry===x?' selected':'')+'>'+x+'</option>'; }).join('')+'</select></div></div>'
        + '<div class="dsec">Kontakt</div><div class="row2">'+fi('person','Ansprechpartner','Max Mustermann')+'<div class="fld"><label>E-Mail</label><input class="inp" data-cf="contact" type="email" value="'+esc(c.contact||'')+'" placeholder="info@kunde.de"></div></div><div class="row2">'+fi('phone','Telefon','+49 …','tel')+fi('website','Website','https://kunde.de','url')+'</div>'
        + '<div class="dsec">Anschrift</div>'+fi('street','Straße und Hausnummer','Musterstraße 1')+'<div class="row2" style="grid-template-columns:120px minmax(0,1fr)">'+fi('zip','PLZ','12345')+fi('city','Ort','Musterstadt')+'</div>'
        + '<div class="dsec">Vertrag</div><div class="row3"><div class="fld"><label>Paket</label><select class="inp" data-cd="plan"><option value="">–</option>'+PLANS.map(function(x){ return '<option'+(d.plan===x?' selected':'')+'>'+x+'</option>'; }).join('')+'</select></div>'+fi('price','Preis / Monat (€)','0','number')+fi('since','Vertragsbeginn','','date')+'</div>'
        + '<div class="fld"><label>Notizen (nur für dich)</label><textarea class="inp" data-cd="notes" rows="3" placeholder="z. B. Ansprechpartner im Urlaub bis …">'+esc(d.notes||'')+'</textarea></div>'
        + '<div class="fld"><label>'+(dsOn() ? 'Bild (im Kundenportal steht zuerst das Logo aus dem Funnel)' : 'Logo (erscheint im Kundenportal)')+'</label><div class="upl"><div class="pv" style="'+(c.logo?'background:#fff center/contain no-repeat url(&quot;'+esc(c.logo)+'&quot;)':'')+'">'+(c.logo?'':I('image'))+'</div><label class="btn sm">'+I('upload',13)+'Hochladen<input type="file" accept="image/*" data-clogo></label>'+libraryButton()+'</div></div>'
        + '<div style="border-top:1px solid var(--line2);margin-top:18px;padding-top:14px;display:flex;justify-content:space-between;align-items:center"><span class="hint" style="margin:0">Funnels bleiben beim Löschen erhalten, die Zuordnung wird entfernt.</span><button class="btn sm danger" data-cdel>'+I('trash',13)+'Kunde löschen</button></div>';
    }
    return t;
  };
  modal({title:c.name, sub:'Kunde verwalten', size:'mid', body:'<div id="cmb">'+body()+'</div>', foot:'<button class="btn" data-viewas>'+I('eye',14)+'Portal ansehen</button><span style="flex:1"></span><button class="btn pri" data-close>Fertig</button>',
    onClose:function(){ if(S.view === 'customers') render(); },
    onOpen:function(el, close){
      var re = function(){ el.querySelector('#cmb').innerHTML = body(); if(tab === 'report') reportMount(el, c); if(tab === 'follow') followPaint(el, followClient(c)); tabShow(el); if(tab === 'market') mkTabMount(el, c); };
      winWire(el, c);
      offerWire(el, c, function(){ re(); });
      teamWire(el, c, function(){ var tt = el.querySelector('[data-ct="users"]'); if(tt) tt.textContent = 'Team (' + ((db.users || []).filter(function(u){ return u.clientId === c.id; }).length + teamOf(c).length) + ')'; });
      stagesWire(el, function(){ return c.data = c.data || {}; }, function(){ save(); re(); });
      followWire(el, function(){ return followClient(c, true); }, save, re, {client_id:c.id});
      el.addEventListener('click', function(e){
        var x;
        if(e.target.closest('[data-media-pick]')){ mediaModal(function(src){ c.logo=src; save(); re(); }); return; }
        if((x = e.target.closest('[data-rep-test]'))){ reportTest(c, x.getAttribute('data-rep-test'), x); return; }
        if((x = e.target.closest('[data-ct]'))){ tab = x.getAttribute('data-ct'); re(); }
        else if((x = e.target.closest('[data-avs]'))){ c.data = c.data || {}; c.data.avatar = x.getAttribute('data-avs'); save(); avPick(el, c.data.avatar); toast('Profilbilder für '+c.name+': '+AV_STYLES.filter(function(y){ return y[0] === c.data.avatar; })[0][1]); }
        else if((x = e.target.closest('[data-spadd]'))){ c.data = c.data || {}; var spl = c.data.spend || [], m0 = x.getAttribute('data-spadd'); while(spl.some(function(y){ return y.m === m0 && y.t !== 'job'; })){ var dd = new Date(m0 + '-01'); dd.setMonth(dd.getMonth() - 1); m0 = dd.toISOString().slice(0, 7); } c.data.spend = spl.concat([{m:m0, v:null, t:'lead', to:spendTo(m0)}]); save(); re(); var nv = el.querySelectorAll('[data-sp="v"]'); if(nv.length) nv[0].focus(); }
        else if((x = e.target.closest('[data-spdel]'))){ c.data.spend = (c.data.spend || []).filter(function(y, j){ return j !== +x.getAttribute('data-spdel'); }); save(); re(); }
        else if((x = e.target.closest('[data-cedit]'))){ close(); go('editor', x.getAttribute('data-cedit')); }
        else if((x = e.target.closest('[data-cunassign]'))){ var f = getF(x.getAttribute('data-cunassign')); f.clientId = null; f.shared = false; save(); re(); }
        else if(e.target.closest('[data-cassign]')){ var v = el.querySelector('#cassign').value; if(!v) return; var f2 = getF(v); f2.clientId = c.id; f2.shared = true; save(); toast('„'+f2.name+'“ zugeordnet und freigeschaltet'); re(); }
        else if(e.target.closest('[data-viewas]')){ close(); viewAs(c.id); }
        else if((x = e.target.closest('[data-umode]'))){ var nm = el.querySelector('#uname').value, ml = el.querySelector('#umail').value; umode = x.getAttribute('data-umode'); re(); el.querySelector('#uname').value = nm; el.querySelector('#umail').value = ml; }
        else if(e.target.closest('[data-upgen]')){ el.querySelector('#upass').value = genPw(); }
        else if(e.target.closest('[data-upcopy]')){ copyText(el.querySelector('#upass').value, 'Passwort kopiert'); }
        else if((x = e.target.closest('[data-upw]'))){ var pu = (db.users||[]).filter(function(y){ return y.id === x.getAttribute('data-upw'); })[0]; if(pu) setUserPw(pu); }
        else if(e.target.closest('[data-uadd]')){ var upi = el.querySelector('#upass'); addUser(c, el.querySelector('#uname').value.trim(), el.querySelector('#umail').value.trim().toLowerCase(), re, upi ? upi.value : null); }
        else if((x = e.target.closest('[data-uedit]'))){ var eu = (db.users||[]).filter(function(y){ return y.id === x.getAttribute('data-uedit'); })[0]; if(eu) profileModal(eu, re); }
        else if((x = e.target.closest('[data-udel]'))){ var uid_ = x.getAttribute('data-udel'); confirmBox('Login löschen?','Der Zugang wird dauerhaft entfernt.','Löschen',function(){ removeUser(uid_, re); }, true); }
        else if((x = e.target.closest('[data-ureset]'))){ var u = (db.users||[]).filter(function(y){ return y.id === x.getAttribute('data-ureset'); })[0]; sb.auth.resetPasswordForEmail(u.email, {redirectTo:location.origin + location.pathname}).then(function(r){ toast(r.error ? r.error.message : 'Link an '+u.email+' gesendet'); }); }
        else if(e.target.closest('[data-cdel]')){ confirmBox('Kunde löschen?','„'+c.name+'“ und alle Logins dieses Kunden werden gelöscht.','Löschen',function(){ db.funnels.forEach(function(f){ if(f.clientId === c.id){ f.clientId = null; f.shared = false; } }); var users = (db.users||[]).filter(function(u){ return u.clientId === c.id; }); users.forEach(function(u){ removeUser(u.id); }); db.clients = db.clients.filter(function(y){ return y.id !== c.id; }); save(); close(); toast('Kunde gelöscht'); }, true); }
      });
      el.addEventListener('change', function(e){
        var x = e.target;
        if(x.hasAttribute('data-fouse')){ c.data = c.data || {}; if(x.checked) c.data.followUse = true; else delete c.data.followUse; save(); re(); toast(x.checked ? 'Nachfassen an' : 'Nachfassen aus'); }
        if(x.hasAttribute('data-dk')){ c.data = c.data || {}; var dk = x.getAttribute('data-dk'); if(dk === 'flame') c.data.noFlame = !x.checked; else c.data.showCost = x.checked; save(); toast(dk === 'flame' ? (x.checked ? 'Flamme an' : 'Flamme aus') : (x.checked ? 'Kunde sieht die Kosten' : 'Kosten nur für dich')); }
        if(x.hasAttribute('data-drad')){ c.data = c.data || {}; var rv = +x.value || 0; if(rv) c.data.radius = rv; else delete c.data.radius; save(); LS_CACHE = {}; toast(rv ? 'Einzugsgebiet: bis ' + rv + ' km' : 'Entfernung zählt nicht'); }
        if(x.hasAttribute('data-sp')) dashSpend(c, x);
        if(x.hasAttribute('data-cfx')){ c.data = c.data || {}; c.data.fx = Object.assign({}, c.data.fx || {}); c.data.fx[x.getAttribute('data-cfx')] = x.checked; save(); }
        if(x.hasAttribute('data-rep-on')){ reportSet(c, 'on', x.checked); if(x.checked && !((c.data.report.to || c.contact || '').trim())) toast('Bitte noch einen Empfänger eintragen'); }
        if(x.hasAttribute('data-cshare')){ var f = getF(x.getAttribute('data-cshare')); f.shared = x.checked; save(); toast(f.shared ? 'Freigeschaltet' : 'Freigabe entfernt'); re(); }
        if(x.hasAttribute('data-clogo') && x.files[0]) uploadAdminImage(x.files[0], 400, function(url){ c.logo = url; save(); re(); });
      });
      el.addEventListener('input', function(e){ var x = e.target; if(x.hasAttribute('data-rep-to')) reportSet(c, 'to', x.value.trim()); else if(x.hasAttribute('data-cf')){ c[x.getAttribute('data-cf')] = x.value; save(); } else if(x.hasAttribute('data-cd')){ c.data = c.data || {}; c.data[x.getAttribute('data-cd')] = x.value; save(); } });
    }});
}
var INDUSTRIES = ['Schreinerei & Tischlerei','Bau & Ausbau','Garten- & Landschaftsbau','Solar & Energie','Sanitär, Heizung, Klima','Elektro','Möbel & Einrichtung','Immobilien','Gastronomie','Hotellerie','Freizeit & Tourismus','Events & Verleih','Einzelhandel','Gesundheit & Pflege','Beauty & Wellness','Fitness & Sport','Automobil','Dienstleistung','Agentur','Sonstige'];
var PLANS = ['Starter','Business','Premium','Individuell'];
function newClient(){
  modal({title:'Neuer Kunde', sub:'Die übrigen Stammdaten kannst du danach ergänzen.', body:'<div class="fld"><label>Firmenname</label><input class="inp" id="ncn" placeholder="Holz Gehlen GmbH" autofocus></div><div class="fld"><label>Branche</label><select class="inp" id="nci"><option value="">Bitte wählen</option>'+INDUSTRIES.map(function(x){ return '<option>'+x+'</option>'; }).join('')+'</select></div><div class="fld"><label>E-Mail (optional)</label><input class="inp" id="ncm" type="email" placeholder="info@kunde.de"></div>',
    foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-ncok>'+I('plus',14)+'Kunde anlegen</button>',
    onOpen:function(el, close){
      var ok = function(){ var v = el.querySelector('#ncn').value.trim(); if(!v) return toast('Bitte einen Firmennamen eingeben'); var c = {id:uid(), name:v, contact:el.querySelector('#ncm').value.trim(), logo:'', data:{industry:el.querySelector('#nci').value}, createdAt:Date.now()}; db.clients = (db.clients||[]).concat([c]); save(); close(); render(); clientModal(c.id, 'data'); };
      el.querySelector('[data-ncok]').onclick = ok;
      el.querySelector('#ncn').onkeydown = function(e){ if(e.key === 'Enter') ok(); };
      setTimeout(function(){ el.querySelector('#ncn').focus(); }, 30);
    }});
}
function genPw(){ var a = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '', r = new Uint32Array(12); crypto.getRandomValues(r); for(var i=0;i<12;i++) s += a[r[i] % a.length]; return s; }
/* Passwort eines bestehenden Kundenlogins selbst festlegen (Edge Function invite-user, Aktion password) */
function setUserPw(u){
  modal({title:'Passwort festlegen', sub:u.email, body:'<div class="fld"><label>Neues Passwort</label><div class="upwrow"><input class="inp" id="npw" type="text" autocomplete="new-password" spellcheck="false" value="'+esc(genPw())+'"><button type="button" class="btn" data-g title="Neues Passwort vorschlagen">'+I('refresh',14)+'Neu</button><button type="button" class="btn" data-c title="Passwort kopieren">'+I('copy',14)+'</button></div></div><p class="hint">Mindestens 8 Zeichen. Das alte Passwort gilt danach nicht mehr.</p>',
    foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-ok>Speichern</button>',
    onOpen:function(el, close){
      var i = el.querySelector('#npw');
      el.querySelector('[data-g]').onclick = function(){ i.value = genPw(); };
      el.querySelector('[data-c]').onclick = function(){ copyText(i.value, 'Passwort kopiert'); };
      el.querySelector('[data-ok]').onclick = function(){ var v = i.value; if(v.length < 8) return toast('Bitte mindestens 8 Zeichen');
        if(!REMOTE){ u.password = v; save(); close(); toast('Passwort gespeichert'); return; }
        sb.functions.invoke('invite-user', {body:{action:'password', user_id:u.id, password:v}}).then(function(r){ var err = r.error || (r.data && r.data.error); if(err) return toast('Speichern fehlgeschlagen: ' + (err.message || err)); close(); toast('Passwort gespeichert'); }); };
    }});
}
function addUser(c, name, email, cb, pw){
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return toast('Bitte gültige E-Mail eingeben');
  if((db.users||[]).some(function(u){ return u.email.toLowerCase() === email; })) return toast('Diese E-Mail hat bereits einen Zugang');
  if(pw != null && pw.length < 8) return toast('Das Passwort braucht mindestens 8 Zeichen');
  if(!REMOTE){ var u = {id:uid(), email:email, name:name, role:'client', clientId:c.id, password:pw || genPw()}; db.users.push(u); save(); toast('Login angelegt'); if(cb) cb(); return; }
  sb.functions.invoke('invite-user', {body:pw != null ? {action:'create', email:email, name:name, client_id:c.id, password:pw} : {email:email, name:name, client_id:c.id, redirectTo:location.origin + location.pathname}}).then(function(r){
    var err = r.error || (r.data && r.data.error); if(err) return toast((pw != null ? 'Anlegen' : 'Einladung')+' fehlgeschlagen: ' + (err.message || err));
    var p = r.data.profile; db.users.push({id:p.id, email:p.email, name:p.name, role:'client', clientId:p.client_id}); toast(pw != null ? 'Login für '+email+' angelegt' : 'Einladung an '+email+' gesendet'); if(cb) cb();
  });
}
function removeUser(id, cb){
  var done = function(){ db.users = db.users.filter(function(u){ return u.id !== id; }); if(!REMOTE) save(); if(cb) cb(); };
  if(!REMOTE) return done();
  sb.functions.invoke('invite-user', {body:{action:'delete', user_id:id}}).then(function(r){ var err = r.error || (r.data && r.data.error); if(err) return toast('Löschen fehlgeschlagen: ' + (err.message || err)); done(); toast('Login gelöscht'); });
}
function viewAs(cid){ S.as = cid; S.view = 'home'; S.cf = {funnel:'all', status:'all', q:'', code:'all'}; S.fb = fbNew(); S.afid = null; render(); }

