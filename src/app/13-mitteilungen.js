/* ================= App-Installation und Push-Mitteilungen =================
   Service Worker (sw.js) zeigt die Mitteilungen. Abos liegen in push_subscriptions (supabase/push.sql),
   verschickt wird aus der Edge Function lead-notify bei jedem neuen Eingang.
   Admins können pro Kunde stumm schalten (profiles.push_prefs.mute). */
var PUSH = {key:null, bip:null, reg:null};
function pushOk(){ return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
function isIOS(){ return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function isStandalone(){ return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
function b64key(s){ var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(b.length); for(var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
if('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))){
  navigator.serviceWorker.register('/sw.js').then(function(r){ PUSH.reg = r; }).catch(function(){});
  navigator.serviceWorker.addEventListener('message', function(e){
    var m = e.data || {}; if(m.type !== 'tt-open-lead' || !m.lead || !S.user) return;
    if(db.leads.some(function(l){ return l.id === m.lead; })){ if(S.view === 'editor') go('home'); openLead(m.lead); }
    else { location.hash = 'lead=' + m.lead; location.reload(); }
  });
}
window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); PUSH.bip = e; });
window.addEventListener('appinstalled', function(){ PUSH.bip = null; toast('TapTell ist jetzt als App installiert'); });

/* Dieselbe Anmeldung nutzt auch TapTell Leads (src/markt/). tt.push.nur = nur der Marktplatz hat sie auf diesem Gerät eingeschaltet. */
async function pushSub(){ if(!pushOk() || localStorage.getItem('tt.push.nur')) return null; try{ var r = await navigator.serviceWorker.ready; return await r.pushManager.getSubscription(); }catch(e){ return null; } }
async function pushState(){
  if(!pushOk()) return 'unsupported';
  if(isIOS() && !isStandalone()) return 'ios-install';
  if(Notification.permission === 'denied') return 'denied';
  if(!REMOTE) return Notification.permission === 'granted' && localStorage.getItem('tt.push.demo') ? 'on' : 'off';
  return (await pushSub()) && Notification.permission === 'granted' ? 'on' : 'off';
}
async function pushKey(){
  if(PUSH.key) return PUSH.key;
  var r = await sb.functions.invoke('lead-notify', {body:{action:'push-key'}});
  if(r.error || !r.data || !r.data.key) throw new Error('Push ist auf dem Server noch nicht eingerichtet (VAPID-Schlüssel fehlt).');
  return (PUSH.key = r.data.key);
}
async function pushEnable(){
  var perm = await Notification.requestPermission();
  if(perm !== 'granted') throw new Error(perm === 'denied' ? 'Mitteilungen sind im Browser blockiert.' : 'Mitteilungen wurden nicht erlaubt.');
  var reg = await navigator.serviceWorker.ready;
  if(!REMOTE){ localStorage.setItem('tt.push.demo', '1'); return; }
  var key = await pushKey(), sub = await reg.pushManager.getSubscription();
  if(!sub) sub = await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:b64key(key)});
  var j = sub.toJSON(), r = await sb.rpc('save_push_subscription', {p_endpoint:j.endpoint, p_p256dh:j.keys.p256dh, p_auth:j.keys.auth, p_ua:navigator.userAgent.slice(0, 200)});
  if(r.error) throw new Error(r.error.message);
  localStorage.removeItem('tt.push.nur');
}
async function pushDisable(){
  var sub = await pushSub();
  if(sub){ if(REMOTE) await sb.rpc('delete_push_subscription', {p_endpoint:sub.endpoint}); if(localStorage.getItem('tt.push.markt')) localStorage.setItem('tt.push.nur', '1'); else await sub.unsubscribe(); }
  localStorage.removeItem('tt.push.demo');
}
async function pushTest(){
  if(!REMOTE){
    var reg = await navigator.serviceWorker.ready, l = scopedLeads().slice().sort(function(a, b){ return b.createdAt - a.createdAt; })[0];
    var n = l ? pushText(l) : {title:'Neue Anfrage', body:'So sieht eine Mitteilung von TapTell aus.'};
    return reg.showNotification(n.title, {body:n.body, icon:'/assets/app/icon-192.png', tag:'tt-test', data:{url:location.pathname + '#lead=' + (l ? l.id : ''), lead:l ? l.id : null}});
  }
  var r = await sb.functions.invoke('lead-notify', {body:{action:'push-test'}});
  var err = r.error || (r.data && r.data.error); if(err) throw new Error(err.message || err);
  if(r.data && !r.data.sent) throw new Error('Kein Gerät erreicht. Schalte Mitteilungen auf diesem Gerät neu ein.');
}
/* Gleicher Aufbau wie in lead-notify: Titel nach Art des Eingangs, Text mit Name und Kern-Antwort */
function pushText(l){
  var f = getF(l.funnelId), k = fKind(f), rate = null; (l.fields || []).some(function(x){ return (rate = rateOf(x)); });
  var T0 = {anfrage:'Neue Anfrage', feedback:'Neues Feedback', bericht:'Neuer Bericht', bewerbung:'Neue Bewerbung'}[k];
  var cl = f && f.clientId && clientById(f.clientId), stars = rate && rate.max <= 7 ? '★★★★★★★'.slice(0, Math.round(rate.v)) + '☆☆☆☆☆☆☆'.slice(0, rate.max - Math.round(rate.v)) : rate ? rate.v + '/' + rate.max : '';
  return {title:T0 + (cl ? ' · ' + cl.name : '') + (stars ? ' ' + stars : ''), body:[l.name || 'Unbekannt', l.funnelName, l.total ? FP.money(l.total) : ''].filter(Boolean).join(' · ')};
}
function pushPrefs(){ var p = (S.user && S.user.pushPrefs) || {}; p.mute = p.mute || {}; return p; }
async function savePushPrefs(p){
  S.user.pushPrefs = p;
  if(!REMOTE){ var u = db.users.filter(function(x){ return x.id === S.user.id; })[0]; if(u){ u.pushPrefs = p; save(); } return; }
  var r = await sb.rpc('set_push_prefs', {p_prefs:p}); if(r.error) toast('Konnte nicht gespeichert werden: ' + r.error.message);
}
function openPush(){
  modal({title:'Mitteilungen aufs Handy', sub:'Neue Eingänge sofort sehen, auch wenn das Dashboard zu ist.', size:'pushm', body:'<div class="pshb"></div>',
    onOpen:function(el){ var box = el.querySelector('.pshb'); pushPaint(box); box.addEventListener('click', function(e){ pushClick(e, box); }); box.addEventListener('change', function(e){ pushChange(e, box); }); }});
}
async function pushPaint(box){
  var st = await pushState(), inst = isStandalone(), admin = isAdmin(), prefs = pushPrefs();
  var step = function(n, done, title, text, act){ return '<div class="pstep'+(done ? ' done' : '')+'"><span class="pn">'+(done ? I('check', 14) : n)+'</span><div><b>'+title+'</b><p>'+text+'</p>'+(act || '')+'</div></div>'; };
  var a = inst ? 'Läuft auf diesem Gerät als App.'
    : isIOS() ? 'Tippe in Safari unten auf <span class="kbd">'+I('share2', 13)+' Teilen</span> und dann auf <b>Zum Home-Bildschirm</b>. Danach TapTell über das neue Symbol öffnen.'
    : PUSH.bip ? 'Mit einem Tipp aufs Handy oder den Computer, ohne App Store.' : 'Im Browser-Menü <b>App installieren</b> oder <b>Zum Startbildschirm hinzufügen</b> wählen.';
  var h = step(1, inst, 'TapTell als App', a, !inst && PUSH.bip ? '<button class="btn sm pri" data-p="install">App installieren</button>' : '');
  var t2 = {on:'Aktiv auf diesem Gerät. Bei jedem neuen Eingang kommt eine Mitteilung.', off:'Auf diesem Gerät noch aus.', denied:'Im Browser blockiert. Erlaube Mitteilungen für taptell.de in den Browser-Einstellungen.', 'ios-install':'Auf dem iPhone geht das erst, wenn TapTell als App auf dem Home-Bildschirm liegt (Schritt 1).', unsupported:'Dieser Browser kann keine Mitteilungen empfangen.'}[st];
  var b2 = st === 'on' ? '<div class="pbtns"><button class="btn sm" data-p="test">'+I('send', 13)+'Test-Mitteilung</button><button class="btn sm ghost" data-p="off">Ausschalten</button></div>' : st === 'off' ? '<button class="btn sm pri" data-p="on">'+I('bell', 13)+'Mitteilungen einschalten</button>' : '';
  h += step(2, st === 'on', 'Mitteilungen', t2, b2);
  if(admin){
    var cls = (db.clients || []).slice().sort(function(x, y){ return x.name.localeCompare(y.name); }).concat([{id:'_none', name:'Funnels ohne Kunde'}]);
    var on = cls.filter(function(c){ return !prefs.mute[c.id]; }).length;
    h += '<div class="pcl"><div class="pclh"><b>Für welche Kunden?</b><span>'+on+' von '+cls.length+'</span><span style="flex:1"></span><button class="btn ghost sm" data-p="all">Alle an</button><button class="btn ghost sm" data-p="none">Alle aus</button></div>'
      + '<p>Gilt für alle deine Geräte. Kunden bekommen ihre eigenen Mitteilungen unabhängig davon.</p><div class="pcll">'
      + cls.map(function(c){ return '<label class="tgl"><span>'+(c.id === '_none' ? '<i class="pcn">'+I('funnel', 13)+'</i>' : avatar(c.name, c.logo))+esc(c.name)+'</span><input type="checkbox" data-cl="'+esc(c.id)+'"'+(prefs.mute[c.id] ? '' : ' checked')+'><span class="sw"></span></label>'; }).join('')
      + '</div></div>';
  }
  box.innerHTML = h;
}
async function pushClick(e, box){
  var b = e.target.closest('[data-p]'); if(!b) return;
  var p = b.dataset.p, prefs = pushPrefs();
  try{
    b.disabled = true;
    if(p === 'install' && PUSH.bip){ PUSH.bip.prompt(); await PUSH.bip.userChoice; PUSH.bip = null; }
    else if(p === 'on'){ await pushEnable(); toast('Mitteilungen sind an'); }
    else if(p === 'off'){ await pushDisable(); toast('Mitteilungen auf diesem Gerät aus'); }
    else if(p === 'test'){ await pushTest(); toast('Test-Mitteilung ist unterwegs'); }
    else if(p === 'all' || p === 'none'){ prefs.mute = {}; if(p === 'none') (db.clients || []).concat([{id:'_none'}]).forEach(function(c){ prefs.mute[c.id] = 1; }); await savePushPrefs(prefs); }
  }catch(err){ toast(err.message || String(err)); }
  pushPaint(box);
}
function pushChange(e, box){
  var c = e.target.closest('[data-cl]'); if(!c) return;
  var prefs = pushPrefs(); if(c.checked) delete prefs.mute[c.dataset.cl]; else prefs.mute[c.dataset.cl] = 1;
  savePushPrefs(prefs); var on = box.querySelectorAll('[data-cl]:checked').length, t = box.querySelector('.pclh span'); if(t) t.textContent = on + ' von ' + box.querySelectorAll('[data-cl]').length;
}
/* Einmaliger Hinweis auf der Übersicht, solange Mitteilungen auf diesem Gerät aus sind */
async function pushHint(home){
  if(!home || !pushOk() || localStorage.getItem('tt.push.hint')) return;
  var st = await pushState(); if(st !== 'off' && st !== 'ios-install') return;
  var el = document.createElement('div'); el.className = 'phint hrv';
  el.innerHTML = '<span class="pic">'+I('bell', 18)+'</span><div><b>Neue Eingänge sofort aufs Handy</b><span>'+(st === 'ios-install' ? 'TapTell auf den Home-Bildschirm legen und Mitteilungen einschalten.' : 'Eine Mitteilung bei jeder neuen Anfrage, jedem Feedback und Bericht.')+'</span></div><button class="btn sm pri" data-p="open">Einrichten</button><button class="btn ghost sm ic" data-p="x" title="Ausblenden">'+I('x', 14)+'</button>';
  var ph = home.querySelector('.ph'); if(!ph || home.querySelector('.phint')) return; ph.after(el);
  el.onclick = function(e){ var b = e.target.closest('[data-p]'); if(!b) return; localStorage.setItem('tt.push.hint', '1'); el.remove(); if(b.dataset.p === 'open') openPush(); };
}
