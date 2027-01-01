/* ================= Eingänge nach Google Sheets =================
   Fenster „Google Sheets“ auf Anfragen, Feedback und Bewerber. Verbindet das Google-Konto, legt Tabellen an und gleicht sie ab.
   Alles läuft über die Edge Function „sheets“ (supabase/functions/sheets, supabase/google-sheets.sql), hier liegt nie ein Google-Schlüssel.
   Kunden sehen den Knopf nur mit c.data.sheets (Kundenfenster → Dashboard, Standard aus). Richtung immer TapTell → Tabelle. */
var SHT_BACK = 'https://taptell.de/app', SHT_K = [['alle', 'Alle'], ['anfrage', 'Anfragen'], ['bewerbung', 'Bewerbungen'], ['feedback', 'Feedback']];
/* Rückkehr von Google: Code sofort aus der Adresse nehmen, verbunden wird nach dem Laden (shtStart) */
var SHT_GO = (function(){
  var q; try{ q = new URLSearchParams(location.search); }catch(e){ return null; }
  if(!q.get('state') || !(q.get('code') || q.get('error'))) return null;
  var s = null; try{ s = JSON.parse(localStorage.getItem('tt-sheets') || 'null'); localStorage.removeItem('tt-sheets'); history.replaceState(null, '', location.pathname + (s && /^[a-z]+$/.test(s.v || '') ? '#' + s.v : location.hash)); }catch(e){}
  if(!s || s.s !== q.get('state') || Date.now() - s.t > 30 * 6e4) return {err:'Die Anmeldung bei Google ist abgelaufen. Bitte noch einmal verbinden.'};
  return q.get('code') ? {code:q.get('code')} : {err:q.get('error') === 'access_denied' ? 'Du hast bei Google abgebrochen. Es wurde nichts verbunden.' : 'Google hat die Verbindung abgelehnt (' + String(q.get('error')).slice(0, 60) + ').'};
})();
function shtOn(){ if(isAdmin()) return true; var c = clientById(myClientId()); return !!(c && c.data && c.data.sheets); }
function shtBtn(kind){ return shtOn() ? '<button class="btn" data-sht="' + kind + '">' + I('grid') + 'Google Sheets</button>' : ''; }
function shtTog(c, tg){ return tg('sheets', !!(c.data || {}).sheets, 'Google Sheets', 'Der Kunde kann seine Eingänge mit seinem eigenen Google-Konto in eine Tabelle legen lassen.'); }
async function shtApi(body){
  if(!REMOTE) return shtDemo(body);
  var r = await sb.functions.invoke('sheets', {body:body});
  if(r.error){ var m = ''; try{ m = (await r.error.context.json()).error; }catch(x){} throw new Error(m || 'Das hat nicht geklappt. Bitte gleich noch einmal versuchen.'); }
  return r.data;
}
/* Demo ohne Google: nur zum Ansehen des Fensters */
var SHT_D = {ready:false, account:null, links:[]}, SHT_N = 0;
async function shtDemo(b){
  await new Promise(function(r){ setTimeout(r, 350); });
  if(b.action === 'status' && ++SHT_N > 1) SHT_D.ready = true;
  if(b.action === 'start') SHT_D.account = {email:'du@beispiel.de'};
  if(b.action === 'create'){ var c = clientById(b.client_id); SHT_D.links.push({id:'d' + Date.now(), kind:b.kind, client_id:b.client_id || null, title:shtName(b.kind) + ' · ' + (c ? c.name : 'TapTell'), url:'', synced_at:new Date().toISOString()}); }
  if(b.action === 'remove') SHT_D.links = SHT_D.links.filter(function(l){ return l.id !== b.id; });
  if(b.action === 'disconnect'){ SHT_D.account = null; SHT_D.links = []; }
  return JSON.parse(JSON.stringify(SHT_D));
}
function shtName(k){ return k === 'alle' ? 'Alle Eingänge' : (SHT_K.filter(function(x){ return x[0] === k; })[0] || [])[1] || ''; }
/* Eingänge legen sich nacheinander als Zeilen in die Tabelle */
function shtArt(){
  var row = function(i){ var y = 68 + i * 22; return '<g class="gs gs' + i + '"><circle class="p" cx="82" cy="' + (y + 11) + '" r="5"/><path class="l d" d="M98 ' + (y + 11) + 'h40"/><path class="l" d="M158 ' + (y + 11) + 'h34"/><rect class="a" x="210" y="' + (y + 4) + '" width="36" height="14" rx="7"/></g>'; };
  return popArt('g-sheet', '<rect class="w" x="60" y="22" width="200" height="120" rx="16" filter="url(#popS)"/><path class="gh" d="M60 46V38a16 16 0 0116-16h168a16 16 0 0116 16v8z"/><path class="l d" d="M78 35h24M118 35h24M158 35h24M212 35h24"/>'
    + '<path class="gl" d="M60 68h200M60 90h200M60 112h200"/><g transform="translate(0 -22)">' + row(0) + row(1) + row(2) + row(3) + '</g>'
    + '<g class="gb"><circle class="kb" cx="258" cy="134" r="17" filter="url(#popS)"/><path class="kh gk" pathLength="1" d="M250.500 134.500l5 5 9.500-10"/></g>');
}
function shtSteps(){
  var ref = (/\/\/([a-z0-9]+)\./.exec((CONFIG || {}).supabaseUrl || '') || [])[1] || '_', g = 'https://console.cloud.google.com/';
  var a = function(u, t){ return '<a href="' + u + '" target="_blank" rel="noopener">' + t + I('ext', 12) + '</a>'; }, cp = function(t){ return '<button type="button" class="shtc" data-shcp="' + t + '" aria-label="' + t + ' kopieren">' + t + I('copy', 12) + '</button>'; };
  return '<ol class="shts">' + [
    ['Projekt anlegen', 'Name zum Beispiel „TapTell“. ' + a(g + 'projectcreate', 'Google Cloud öffnen')],
    ['Google Sheets API einschalten', 'Auf „Aktivieren“ klicken. ' + a(g + 'apis/library/sheets.googleapis.com', 'API öffnen')],
    ['Anmeldung einrichten', 'App-Name „TapTell“, Zielgruppe „Extern“. ' + a(g + 'auth/overview', 'Auth Platform öffnen')],
    ['App veröffentlichen', 'Unter „Zielgruppe“ auf „App veröffentlichen“. Sonst trennt Google die Verbindung nach 7 Tagen. ' + a(g + 'auth/audience', 'Zielgruppe öffnen')],
    ['Client anlegen', 'Typ „Webanwendung“, als autorisierte Weiterleitungs-URI: ' + cp(SHT_BACK) + ' ' + a(g + 'auth/clients', 'Clients öffnen')],
    ['Schlüssel hinterlegen', 'Client-ID und Secret von Google in Supabase unter diesen Namen speichern: ' + cp('GOOGLE_CLIENT_ID') + ' ' + cp('GOOGLE_CLIENT_SECRET') + ' ' + a('https://supabase.com/dashboard/project/' + ref + '/functions/secrets', 'Supabase öffnen')]
  ].map(function(s){ return '<li><div><b>' + s[0] + '</b><p>' + s[1] + '</p></div></li>'; }).join('') + '</ol>';
}
function shtBox(kind, start){
  var D = null, err = '', busy = '', setup = false, F0 = {kind:kind || 'alle', c:isAdmin() ? scopeId() || '' : myClientId() || '', pf:null}, as = realAdmin() && !!S.as;
  var conf = function(){ return (F0.kind === 'alle' || F0.kind === 'bewerbung') && (db.clients || []).some(function(c){ return (c.data || {}).bwPrivate && (!F0.c || c.id === F0.c); }); };
  var pf = function(){ return F0.pf == null ? !!F0.c : F0.pf; };
  var bad = function(){ return err ? '<p class="shte" role="alert">' + I('help', 15) + '<span>' + esc(err) + '</span></p>' : ''; };
  var view = function(){
    if(as) return {art:1, h:'Deine Eingänge in Google Sheets', p:'So sieht der Kunde das Fenster. Verbinden kann er nur selbst, mit seinem eigenen Google-Konto.', foot:'<button class="btn pri" data-close>Schließen</button>'};
    if(!D) return {art:1, h:'Google Sheets', p:err ? '' : 'Einen Moment …', b:bad(), foot:'<button class="btn" data-close>Schließen</button>' + (err ? '<button class="btn pri" data-sh="load">Erneut versuchen</button>' : '')};
    if(!D.ready && !isAdmin()) return {art:1, h:'Bald verfügbar', p:'Google Sheets ist noch nicht eingerichtet. Wir kümmern uns darum.', foot:'<button class="btn pri" data-close>Schließen</button>'};
    if(!D.ready && setup) return {h:'Einmal bei Google einrichten', p:'Kostenlos und nur beim ersten Mal. Danach reicht ein Klick, auch für deine Kunden.', b:bad() + shtSteps(), foot:'<button class="btn" data-close>Später</button><button class="btn pri" data-sh="load"' + (busy ? ' disabled' : '') + '>' + (busy ? 'Prüft …' : 'Ist eingerichtet') + '</button>'};
    if(!D.account || D.account.broken) return {art:1, h:D.account ? 'Google neu verbinden' : 'Alle Eingänge in Google Sheets', p:D.account ? 'Der Zugriff für ' + esc(D.account.email || 'dein Konto') + ' ist beendet. Deine Tabellen laufen nach dem Verbinden weiter.' : 'TapTell legt dir eine fertige Tabelle an und hält sie aktuell.',
      b:bad() + (D.account ? '' : '<ul><li>' + I('refresh', 16) + '<span>Neue Eingänge und Statuswechsel stehen nach ein bis zwei Minuten drin.</span></li><li>' + I('sliders', 16) + '<span>Filtern, sortieren und eigene Spalten ergänzen.</span></li><li>' + I('lock', 16) + '<span>TapTell sieht in Google Drive nur die Tabellen, die es selbst angelegt hat.</span></li></ul>')
        + (matchMedia('(display-mode: standalone)').matches ? '<p class="shtn">Am Handy klappt das Verbinden nur im Browser, nicht in der App vom Startbildschirm.</p>' : ''),
      foot:'<button class="btn" data-close>Abbrechen</button>' + (D.ready ? '<button class="btn pri" data-sh="start"' + (busy ? ' disabled' : '') + '>' + (busy ? 'Öffnet Google …' : 'Mit Google verbinden') + '</button>' : '<button class="btn pri" data-sh="setup">Einrichten</button>')};
    var C = (db.clients || []).slice().sort(function(a, b){ return a.name.localeCompare(b.name, 'de'); });
    return {h:'Google Sheets', p:'Verbunden mit ' + esc(D.account.email || 'deinem Google-Konto') + '. <button type="button" class="shtl" data-sh="disconnect">Konto trennen</button>',
      b:bad() + (D.links.length ? '<ul class="shtt">' + D.links.map(function(l){
          var wait = busy === l.id, st = wait ? 'Wird abgeglichen …' : l.error ? esc(l.error) : l.synced_at ? 'Aktualisiert ' + esc(ago(Date.parse(l.synced_at))) : 'Wird gefüllt …';
          return '<li><div><b>' + esc(l.title) + '</b><span' + (l.error && !wait ? ' class="bad"' : '') + '>' + st + '</span></div>' + (l.code === 'weg' ? '' : '<button class="btn ghost sm ic" data-sh="sync" data-id="' + esc(l.id) + '" title="Jetzt abgleichen" aria-label="' + esc(l.title) + ' jetzt abgleichen"' + (busy ? ' disabled' : '') + '>' + I('refresh') + '</button>')
            + '<button class="btn ghost sm ic" data-sh="remove" data-id="' + esc(l.id) + '" title="Verbindung lösen" aria-label="Verbindung zu ' + esc(l.title) + ' lösen"' + (busy ? ' disabled' : '') + '>' + I('x') + '</button>' + (l.url && l.code !== 'weg' ? '<a class="btn sm" href="' + esc(l.url) + '" target="_blank" rel="noopener">Öffnen</a>' : '') + '</li>'; }).join('') + '</ul>' : '')
        + '<div class="shtf"><b>' + (D.links.length ? 'Weitere Tabelle' : 'Was soll in die Tabelle?') + '</b><div class="segf" role="group" aria-label="Inhalt">' + SHT_K.map(function(k){ return '<button type="button" class="' + (F0.kind === k[0] ? 'on' : '') + '" aria-pressed="' + (F0.kind === k[0]) + '" data-shk="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>'
        + (isAdmin() ? '<select class="inp" data-shc aria-label="Kunde"><option value="">Alle Kunden</option>' + C.map(function(c){ return '<option value="' + esc(c.id) + '"' + (F0.c === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select>' : '')
        + '<label class="tgl crow"><span style="flex:1"><b>Zusätzlich ein Blatt je Funnel</b><span class="sub" style="display:block">Dort hat jede Frage eine eigene Spalte.</span></span><input type="checkbox" data-shp' + (pf() ? ' checked' : '') + '><span class="sw"></span></label></div>'
        + '<p class="shtn">' + (conf() ? 'Enthält vertrauliche Bewerbungen: Teile die Tabelle nur mit Personen, die sie sehen dürfen. ' : '') + 'Änderungen in der Tabelle kommen nicht zurück nach TapTell.</p>',
      foot:'<button class="btn" data-close>Fertig</button><button class="btn pri" data-sh="create"' + (busy ? ' disabled' : '') + '>' + (busy === 'create' ? 'Wird angelegt …' : 'Tabelle anlegen') + '</button>'};
  };
  modal({title:'Google Sheets', size:'bwpm shtm', body:'<div data-shb></div>', foot:'<span></span>', onOpen:function(el, close){
    el.classList.add('bwpg');
    var box = el.querySelector('[data-shb]').parentNode, foot = el.querySelector('.mf'), was = null;
    var draw = function(){
      if(!el.isConnected) return; var v = view(), key = v.h, y = box.scrollTop, a = document.activeElement, f = a && el.contains(a) && ['data-shk', 'data-shc', 'data-shp', 'data-sh', 'data-id'].map(function(k){ return a.hasAttribute(k) ? '[' + k + '="' + a.getAttribute(k) + '"]' : ''; }).join('');
      var art = v.art ? (was && was.art ? was.art : shtArt()) : ''; /* Zeichnung nicht bei jedem Schritt neu abspielen */
      if(was && was.art && v.art) $$('[data-shb]>*:not(.bwpa)', el).forEach(function(x){ x.remove(); }); else el.querySelector('[data-shb]').innerHTML = art;
      el.querySelector('[data-shb]').insertAdjacentHTML('beforeend', '<h2>' + v.h + '</h2>' + (v.p ? '<p class="shtp">' + v.p + '</p>' : '') + (v.b || '')); foot.innerHTML = v.foot;
      was = {art:art, h:key}; box.scrollTop = y; if(f){ var n = el.querySelector(f); if(n) n.focus({preventScroll:true}); }
    };
    var run = async function(b, body, done){
      if(busy) return; busy = b; err = ''; draw();
      try{ var r = await shtApi(body); if(!as && r.links) D = r; if(r.result && r.result.error && body.action !== 'status') err = r.result.code === 'spaeter' ? r.result.error + ' TapTell versucht es von selbst wieder.' : ''; if(done) done(r); }
      catch(e){ err = e.message || String(e); }
      busy = ''; draw();
    };
    draw();
    if(!as) run('load', start && start.code ? {action:'connect', code:start.code} : {action:'status'}, function(r){ if(start && start.code && r.account) toast('Google ist verbunden'); }).then(function(){
      if(!start) return; var e0 = start.err || (start.code && err); if(e0 && !D) run('load', {action:'status'}).then(function(){ err = e0; draw(); }); else if(e0){ err = e0; draw(); }
    });
    el.addEventListener('change', function(e){ var x = e.target; if(x.hasAttribute('data-shc')){ F0.c = x.value; draw(); } if(x.hasAttribute('data-shp')) F0.pf = x.checked; });
    el.addEventListener('click', function(e){
      var t = e.target.closest('[data-shk],[data-sh],[data-shcp]'); if(!t || t.disabled) return;
      if(t.dataset.shcp) return copyText(t.dataset.shcp, 'Kopiert');
      if(t.dataset.shk){ F0.kind = t.dataset.shk; return draw(); }
      var a = t.dataset.sh, id = t.dataset.id, l = D && D.links.filter(function(x){ return x.id === id; })[0];
      if(a === 'setup'){ setup = true; draw(); box.scrollTop = 0; }
      if(a === 'load') run('load', {action:'status'}, function(r){ if(!r.ready && setup) err = 'Die beiden Schlüssel sind in Supabase noch nicht hinterlegt.'; });
      if(a === 'start'){
        var s = Array.from(crypto.getRandomValues(new Uint8Array(20)), function(x){ return ('0' + x.toString(16)).slice(-2); }).join('');
        try{ localStorage.setItem('tt-sheets', JSON.stringify({s:s, t:Date.now(), v:S.view})); }catch(x){}
        run('start', {action:'start', state:s}, function(r){ if(r.url) location.href = r.url; });
      }
      if(a === 'create') run('create', {action:'create', kind:F0.kind, client_id:F0.c || null, per_funnel:pf()}, function(r){ if(!r.result || r.result.ok) toast('Tabelle angelegt'); });
      if(a === 'sync') run(id, {action:'sync', id:id}, function(r){ if(r.result && r.result.ok) toast(r.result.busy ? 'Läuft schon' : 'Tabelle ist aktuell'); });
      if(a === 'remove') confirmBox('Verbindung lösen?', '„' + l.title + '“ bleibt in deinem Google Drive, wird aber nicht mehr aktualisiert.', 'Lösen', function(){ run('x', {action:'remove', id:id}); });
      if(a === 'disconnect') confirmBox('Google-Konto trennen?', 'Alle Tabellen bleiben in deinem Google Drive, werden aber nicht mehr aktualisiert.', 'Trennen', function(){ run('x', {action:'disconnect'}, function(){ toast('Google ist getrennt'); }); });
    });
  }});
}
/* Nach dem Laden: kommt jemand gerade von Google zurück, geht das Fenster wieder auf */
function shtStart(){ var g = SHT_GO; if(!g || !shtOn()) return; SHT_GO = null; shtBox({leads:'anfrage', contacts:'anfrage', feedback:'feedback', bewerber:'bewerbung'}[S.view] || 'alle', g); }
document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-sht]'); if(b) shtBox(b.dataset.sht); });
