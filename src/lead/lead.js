/* Lead ohne Login: taptell.de/lead#<schlüssel>. Schon das Öffnen markiert als gelesen, außer mit „.a“ (Mail an den Admin).
   Mit „.ok“ am Ende gleich als gelesen markieren.
   Mit „.s-gewonnen“ setzt die Seite gleich den Status (Buttons in der Kartenansicht der E-Mail).
   Aus der Nachfass-Mail (supabase/nachfassen.sql): „.n“ öffnet die Notiz, „.r“ = nicht erreicht, „.z3“ = in 3 Tagen erinnern, „.v“ = verloren, keine Antwort.
   „.w-<id>“ trägt einen Mitarbeiter als zuständig ein, „.w“ zeigt nur die Auswahl.
   Der Schlüssel steht hinter dem #, er landet also in keinem Server-Protokoll. Daten nur über supabase/lead-link.sql. */
var C = window.FS_CONFIG || {}, app = document.getElementById('app'), L = null, busy = false;
var m = location.hash.slice(1).match(/^([0-9a-f]{64}|demo(?:-b|-f)?)(\.ok|\.a|\.n|\.r|\.v|\.z\d{1,2}|\.w(?:-[A-Za-z0-9_-]{1,40})?|\.s-[a-z]+)?$/), KEY = m && m[1], AUTO = m ? (m[2] ? m[2].slice(1) : 'open') : '', DEMO = /^demo/.test(KEY || '');
var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); };
var IC = {tel:'<path d="M6.500 3.500h3l1.500 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z"/>', wa:'<path d="M20 11.800a8 8 0 0 1-11.800 7L4 20l1.200-4.100A8 8 0 1 1 20 11.800z"/>', mail:'<rect x="3.500" y="5.500" width="17" height="13" rx="3"/><path d="m4.500 8 7.500 5 7.500-5"/>', ok:'<path pathLength="1" d="m5 12.500 4.500 4.500L19 7.500"/>'};
var I = function(n){ return '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>'; };
var when = function(t){ return new Date(t).toLocaleString('de-DE', {day:'numeric', month:'long', hour:'2-digit', minute:'2-digit'}).replace(' um ', ', ') + ' Uhr'; };
var money = function(n){ try{ return new Intl.NumberFormat('de-DE', {style:'currency', currency:L.currency || 'EUR', maximumFractionDigits:0}).format(+n || 0); }catch(e){ return (+n || 0) + ' €'; } };
var pic = function(u){ return /^(https:\/\/|data:image\/(png|jpe?g|webp|gif|avif);base64,)/i.test(u || '') ? u : ''; };
var digits = function(p){ p = String(p || '').replace(/[^\d+]/g, ''); return p; };
var wa = function(p){ p = digits(p); return 'https://wa.me/' + (p[0] === '+' ? p.slice(1) : p.slice(0, 2) === '00' ? p.slice(2) : p[0] === '0' ? '49' + p.slice(1) : p); };
var lum = function(h){ var n = [1, 3, 5].map(function(i){ var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * n[0] + .7152 * n[1] + .0722 * n[2]; };

/*%%AVATAR%%*/
/*%%UA%%*/
/* GEO_EST_ALL und GEO_HINT setzt der Build aus 14-standort.js ein; geschätzter Ort nur mit Admin-Link (.a) */
/*%%GEOHINT%%*/
/* Details und Zeit pro Seite wie im Dashboard (14-besuch.js); die Datenbank liefert sie schon ausgewertet (lead_link_details) */
var full = function(t){ return new Date(t).toLocaleString('de-DE', {day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit'}); };
var secs = function(s){ s = Math.round(+s || 0); return s < 60 ? s + ' s' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' min'; };
var land = function(c){ if(!c) return ''; try{ return new Intl.DisplayNames(['de'], {type:'region'}).of(c) || c; }catch(e){ return c; } };
function device(ua){ var u = uaInfo(ua); return u ? [u.dev === 'Desktop' || u.os === 'iPhone' || u.os === 'iPad' ? '' : u.dev, u.os, u.br].filter(Boolean).join(' · ') || u.dev : ''; }
function place(g){ g = g || {}; var r = g.region && g.region !== g.city ? g.region : ''; return [g.city, r, g.country && g.country !== 'DE' || !(g.city || r) ? land(g.country) : ''].filter(Boolean).join(', '); }
function moreHtml(){
  var d = L.details || {}, det = [['Eingang', full(L.created_at)], ['Herkunft', d.origin || 'Direkt']];
  (d.ab || []).forEach(function(x){ det.push(['A/B-Test', 'Version ' + x.v + (x.page ? ' · ' + x.page : '')]); });
  if(device(d.ua)) det.push(['Gerät', device(d.ua)]);
  if((GEO_EST_ALL || AUTO === 'a') && place(d.geo)) det.push(['Ort (geschätzt)', place(d.geo), 1]);
  if(d.duration) det.push(['Ausfülldauer', d.duration < 90 ? d.duration + ' Sek.' : Math.round(d.duration / 60) + ' Min.']);
  if(L.no) det.unshift(['Nummer', L.no]);
  var ts = d.times || [], mx = Math.max.apply(null, ts.map(function(x){ return +x.s || 0; }).concat([1]));
  return '<article class="card more in"><section><h2>Details</h2><div class="det">' + det.map(function(x){ return '<div' + (x[2] ? ' class="geo"' : '') + '><span>' + esc(x[0]) + '</span><b>' + esc(x[1]) + '</b>' + (x[2] ? '<button type="button" class="tipb" aria-label="Hinweis zum Standort" aria-expanded="false" aria-describedby="gtip"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.500"/><path d="M12 11.500v4.500M12 8v.010"/></svg></button><em class="tip" id="gtip" role="tooltip">' + esc(GEO_HINT) + '</em>' : '') + '</div>'; }).join('') + '</div></section>'
    + (ts.length ? '<section><h2>Zeit pro Seite</h2><div class="tm">' + ts.map(function(x){ return '<div><span>' + esc(x.n) + '</span><i><b style="width:' + Math.max(3, Math.round(x.s / mx * 100)) + '%"></b></i><em>' + secs(x.s) + '</em></div>'; }).join('') + '</div></section>' : '') + '</article>';
}

function call(fn, body){
  if(DEMO) return Promise.resolve(demo(fn, body));
  return fetch(C.supabaseUrl + '/rest/v1/rpc/' + fn, {method:'POST', headers:{'Content-Type':'application/json', apikey:C.supabaseAnonKey}, body:JSON.stringify(Object.assign({p_token:KEY}, body)), cache:'no-store', referrerPolicy:'no-referrer'})
    .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); });
}
function note(t, p){ app.innerHTML = '<div class="card empty in"><h1>' + t + '</h1><p>' + p + '</p></div>'; }
function confirmHtml(){
  if(L.ask) return '<button class="go" data-do="ask">' + I('ok') + (typeof L.ask === 'object' ? L.ask.who ? esc(member(L.assignee) ? member(L.ask.who).n + ' statt ' + member(L.assignee).n + ' eintragen' : member(L.ask.who).n + ' eintragen') : L.ask.none ? 'Als „Keine Antwort“ abschließen' : L.ask.miss ? '„Nicht erreicht“ eintragen' : esc(laterTxt(L.ask.d)) + ' erinnern' : 'Status auf „' + esc(label(L.ask)) + '“ setzen') + '</button>';
  if(L.flash) return '<div class="done" role="status">' + I('ok') + '<div>Status: ' + esc(label(L.status)) + '<span>Gerade geändert</span></div><button class="undo" data-do="back">Rückgängig</button></div>';
  if(L.took){ var tk = member(L.assignee); return '<div class="done" role="status">' + I('ok') + '<div>' + (tk ? esc(tk.n) + ' kümmert sich' : 'Niemand zuständig') + '<span>Gerade eingetragen</span></div><button class="undo" data-do="unwho">Rückgängig</button></div>' + (tk && (L.status || 'neu') === 'neu' ? '<button class="go nx" data-st="kontaktiert">Auf „' + esc(label('kontaktiert')) + '“ setzen</button>' : ''); }
  var pop = L.pop; L.pop = '';
  return L.confirmed_at ? '<div class="done' + (pop ? ' pop' : '') + '" role="status">' + I('ok') + '<div>' + (pop === 'open' ? 'Automatisch als gelesen markiert' : 'Als gelesen markiert') + '<span>' + when(L.confirmed_at) + '</span></div><button class="undo" data-do="undo">Rückgängig</button></div>'
    : '<button class="go" data-do="confirm">' + I('ok') + 'Als gelesen markieren</button>';
}
/* Status-Namen wie im Dashboard: Bewerbungen haben dieselben Werte wie Anfragen, aber eigene Namen (15-bewerber.js) */
function kind(){ return L.feedback ? 'feedback' : L.kind === 'bewerbung' ? 'bewerbung' : 'anfrage'; }
function states(){ var n = (L.stages || {}).names || {}; return states0().map(function(s){ return L.feedback || !n[s[0]] ? s : [s[0], String(n[s[0]]).slice(0, 24)]; }); }
function states0(){ return L.feedback ? [['neu', 'Offen'], ['kontaktiert', 'In Arbeit'], ['erledigt', 'Erledigt']] : kind() === 'bewerbung' ? [['neu', 'Neu'], ['kontaktiert', 'Telefonat'], ['angebot', 'Probearbeit'], ['gewonnen', 'Zusage'], ['verloren', 'Absage']] : [['neu', 'Neu'], ['kontaktiert', 'Kontaktiert'], ['angebot', 'Im Gespräch'], ['gewonnen', 'Gewonnen'], ['verloren', 'Verloren']]; }
function label(id){ var s = states().filter(function(x){ return x[0] === id; })[0]; return s ? s[1] : id; }
/* stIcon: dieselben Symbole wie im Dashboard, setzt der Build aus 12-leadscore.js ein */
/*%%STICON%%*/
function stHtml(){
  var now = L.feedback && L.status !== 'neu' && L.status !== 'kontaktiert' ? 'erledigt' : L.status || 'neu';
  return states().filter(function(s){ return s[0] !== 'verloren'; }).map(function(s){ return '<button role="radio" aria-checked="' + (now === s[0]) + '" data-st="' + s[0] + '">' + stIcon(s[0]) + '<span>' + esc(s[1]) + '</span></button>'; }).join('');
}
/* „Verloren“ steht neben der Überschrift, nicht in der Leiste (wie in der Kartenmail) */
function loseHtml(){
  if(L.feedback) return ''; var n = label('verloren'), on = L.status === 'verloren';
  return '<button type="button" class="vl" aria-pressed="' + on + '" data-st="verloren">' + (on ? stIcon('verloren') + esc(n) : 'Als ' + esc(n === 'Verloren' ? 'verloren' : n === 'Absage' ? n : '„' + n + '“') + ' markieren') + '</button>';
}
/* Nachfassen: später erinnern oder „Nicht erreicht“. Bei „Verloren“ stattdessen der Grund */
var LATER = [1, 3, 7, 14];
function laterTxt(d){ return d === 1 ? 'Morgen' : d === 7 ? 'In 1 Woche' : d % 7 === 0 ? 'In ' + d / 7 + ' Wochen' : 'In ' + d + ' Tagen'; }
function openSt(){ return ['neu', 'kontaktiert', 'angebot'].indexOf(L.status || 'neu') >= 0; }
function laterHtml(){
  if(L.feedback || !L.stages) return '';
  var R = L.status === 'verloren' ? L.stages.reasons || [] : [];
  if(L.reason && R.indexOf(L.reason) < 0) R = R.concat([L.reason]);
  if(R.length) return '<section><h2>Woran lag es?</h2><div class="lt">' + R.map(function(r){ return '<button aria-pressed="' + (L.reason === r) + '" data-why="' + esc(r) + '">' + esc(r) + '</button>'; }).join('') + '</div><form class="wf"><input maxlength="60" placeholder="Eigener Grund" aria-label="Eigener Grund" enterkeyhint="done" autocomplete="off"><button type="submit">Speichern</button></form></section>';
  if(!openSt() || L.later === false) return '';
  var day = L.snooze ? new Date(L.snooze + 'T12:00:00').toLocaleDateString('de-DE', {weekday:'long', day:'numeric', month:'long'}) : '';
  return '<section><h2>Später nachfassen</h2><div class="lt"><button data-do="miss">Nicht erreicht</button>' + LATER.map(function(d){ return '<button data-later="' + d + '">' + laterTxt(d) + '</button>'; }).join('') + '</div>'
    + '<p class="ltx" role="status">' + (L.missed ? '„Nicht erreicht“ ist notiert. ' : '') + (day ? 'Nächste Erinnerung: ' + day + '.' : L.follow ? 'Du bekommst dann noch einmal eine Mail.' : 'Steht dann im Dashboard unter „Heute dran“.') + '</p></section>';
}
/* Zuständig: Mitarbeiter des Betriebs (nur Name und Bild), ein zweiter Tipp nimmt die Zuweisung zurück */
function member(id){ return (L.team || []).filter(function(x){ return x.id === id; })[0]; }
/* Vorname, bei gleichen Vornamen mit Anfangsbuchstaben (wie in der Kartenmail) */
function first(n){ var w = String(n).trim().split(/\s+/); return w[1] && L.team.filter(function(x){ return String(x.n).trim().split(/\s+/)[0] === w[0]; }).length > 1 ? w[0] + ' ' + w[w.length - 1].charAt(0) + '.' : w[0]; }
function whoHtml(){
  if(L.feedback || !(L.team || []).length) return '';
  return '<section><h2>Wer kümmert sich?</h2><div class="wh' + (L.team.length === 2 || L.team.length === 4 || L.team.some(function(x){ return first(x.n).length > 9; }) ? ' two' : '') + '">' + L.team.map(function(x){ var p = pic(x.pic); return '<button aria-pressed="' + (L.assignee === x.id) + '" data-who="' + esc(x.id) + '" title="' + esc(x.n) + '" aria-label="' + esc(x.n) + '"><span class="wa" aria-hidden="true">' + (p ? '<img src="' + esc(p) + '" alt="">' : avSvg('initials', x.n)) + '</span>' + esc(first(x.n)) + '</button>'; }).join('') + '</div></section>';
}
/* force: bewusst gewählt. Ohne force (Klick aus der Mail) bleibt ein schon eingetragener Mitarbeiter stehen und die Seite fragt nach. */
function assign(id, force, back){
  if(busy) return; busy = true; var old = L.assignee || ''; L.ask = ''; L.flash = null; L.took = back ? null : {who:old}; L.assignee = id || null; app.querySelector('.msg').classList.remove('on'); paint();
  call('lead_link_assign', {p_who:id || '', p_force:!!force}).then(function(r){
    if(r.gone) return note(GONE[0], GONE[1]);
    if(r.confirmed_at) L.confirmed_at = r.confirmed_at; else if(id) seen();
    if(r.taken){ L.assignee = r.assignee; L.took = null; L.ask = {who:id}; }
    paint();
  }).catch(function(){ L.assignee = old; L.took = null; paint(); fail(); }).then(function(){ busy = false; });
}
function paint(){ app.querySelector('.wo').innerHTML = whoHtml(); app.querySelector('.cf').innerHTML = confirmHtml(); app.querySelector('.st').innerHTML = stHtml(); app.querySelector('.vx').innerHTML = loseHtml(); app.querySelector('.fu').innerHTML = laterHtml(); }
function view(){
  var b = L.brand || {}, name = L.name || L.email || (L.feedback ? 'Anonym' : 'Ohne Namen'), logo = pic(b.logo) || (/^\/[^/]/.test(b.logo || '') ? b.logo : '');
  /* Markenfarbe nur, wenn sich der Knopf damit von der weißen Karte abhebt */
  var lu = /^#[0-9a-f]{6}$/i.test(b.color || '') ? lum(b.color) : -1, rs = document.documentElement.style;
  /* Selbst gewählte Mail-Farbe gilt immer (Automationen → Design), sonst nur dunkle Markenfarben */
  if(lu >= 0 && (lu < .6 || b.custom)){ rs.setProperty('--ac', b.color); rs.setProperty('--aci', lu > .45 ? '#16161a' : '#ffffff'); }
  var br = {eckig:'6px', rund:'14px', pille:'999px'}[b.shape]; if(br){ rs.setProperty('--br', br); rs.setProperty('--bs', b.shape === 'eckig' ? '6px' : '13px'); }
  /* Nummer und Adresse zum Lesen, daneben je ein Symbol */
  var acts = (L.phone ? '<div><p><span>Telefon</span><a href="tel:' + esc(digits(L.phone)) + '">' + esc(L.phone) + '</a></p><a class="ic" href="tel:' + esc(digits(L.phone)) + '" aria-label="Anrufen" title="Anrufen">' + I('tel') + '</a><a class="ic" href="' + esc(wa(L.phone)) + '" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" title="WhatsApp">' + I('wa') + '</a></div>' : '') + (L.email ? '<div><p><span>E-Mail</span><a href="mailto:' + esc(L.email) + '">' + esc(L.email) + '</a></p><a class="ic" href="mailto:' + esc(L.email) + '" aria-label="E-Mail schreiben" title="E-Mail schreiben">' + I('mail') + '</a></div>' : '');
  var rows = (L.fields || []).filter(function(x){ var v = String(x.value || '').trim(); return !(x.inputType === 'email' && L.email && v.toLowerCase() === String(L.email).trim().toLowerCase()) && !(x.inputType === 'tel' && L.phone && digits(v) === digits(L.phone)) && (x.value || pic(x.image)); }).map(function(x){
    var v = esc(x.value), img = pic(x.image), rt = x.type === 'rating' && String(x.value).match(/^\s*(\d+(?:[.,]\d+)?)\s*\/\s*(\d+)\s*(?:\((.*)\))?/);
    /* Bewertung wie im Dashboard: Sterne bis 7, darüber (z. B. 0–10) als Zahl */
    if(rt){ var rv = +rt[1].replace(',', '.'), rm = +rt[2]; v = rm > 7 ? '<span class="rnum">' + esc(rt[1]) + '<small>/' + rm + '</small></span>' : '<span class="stars" role="img" aria-label="' + esc(rt[1]) + ' von ' + rm + ' Sternen">' + Array.apply(null, Array(rm)).map(function(_, i){ return '<i class="' + (i < Math.round(rv) ? 'on' : '') + '" style="--i:' + i + '">★</i>'; }).join('') + '</span>' + (rt[3] ? '<small class="rtx">' + esc(rt[3]) + '</small>' : ''); }
    if(x.inputType === 'email') v = '<a href="mailto:' + v + '">' + v + '</a>'; else if(x.inputType === 'tel') v = '<a href="tel:' + esc(digits(x.value)) + '">' + v + '</a>';
    return '<div' + (String(x.value || '').length > 60 || /\n/.test(x.value || '') || img ? ' class="lg"' : '') + '><dt>' + esc(x.label) + '</dt><dd>' + (x.type === 'signature' && img ? '' : v) + (img ? '<img src="' + esc(img) + '" alt="' + (x.type === 'signature' ? 'Unterschrift' : 'Hochgeladenes Bild') + '">' : '') + '</dd></div>'; }).join('');
  var bill = (L.items || []).map(function(x){ return '<div><dt>' + esc(x.label) + (x.detail ? '<small>' + esc(x.detail) + '</small>' : '') + '</dt><dd>' + money(x.amount) + '</dd></div>'; }).join('');
  document.title = name + ' · ' + {feedback:'Feedback', bewerbung:'Bewerbung', anfrage:'Anfrage'}[kind()];
  app.innerHTML = (DEMO ? '<div class="test">Testansicht mit Beispieldaten. Hier wird nichts gespeichert.</div>' : '')
    + '<div class="top">' + (logo ? '<span class="w"><img src="' + esc(logo) + '" alt="' + esc(b.name || '') + '"></span>' : esc(b.name || '')) + '<time>' + when(L.created_at) + '</time>' + (AUTO === 'a' ? '' : '<button type="button" class="rpb" title="Problem melden" aria-label="Problem melden"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.800 1c0 2-3 3-3 3M12 17h.01"/></svg></button>') + '</div>'
    + '<article class="card in"><div class="who"><span class="av" aria-hidden="true">' + avSvg(L.avatar, L.name || L.email || name) + '</span><div><h1>' + esc(name) + '</h1><p>' + esc(L.funnel || '') + '</p></div>' + (+L.total ? '<span class="total">' + money(L.total) + '</span>' : '') + '</div>'
    + (acts ? '<div class="rc">' + acts + '</div>' : '') + '<div class="cf" aria-live="polite"></div><div class="msg" role="alert"></div>'
    + '<section><div class="sh"><h2 id="sh">Status</h2><span class="vx"></span></div><div class="st" role="radiogroup" aria-labelledby="sh"></div></section><div class="fu"></div><div class="wo"></div>'
    + (L.note ? '<section><h2><label for="nt">Notiz</label></h2><form class="nf"><textarea id="nt" rows="2" maxlength="1000" placeholder="z. B. Angebot bis Freitag zugesagt"></textarea><button type="submit">Notiz speichern</button></form><p class="ntx" role="status"></p></section>' : '')
    + (rows ? '<section><h2>Antworten</h2><dl>' + rows + '</dl></section>' : '')
    + (bill ? '<section><h2>Preis</h2><dl class="bill">' + bill + '<div class="sum"><dt>Gesamt</dt><dd>' + money(L.total) + '</dd></div></dl></section>' : '') + '</article>' + moreHtml()
    + '<p class="foot">' + (L.private ? 'Vertrauliche Bewerbung. Wer diesen Link hat, sieht sie. Bitte nur an Personen weitergeben, die an der Auswahl beteiligt sind.' : 'Wer diesen Link hat, sieht diesen Eingang. Bitte nur im Team weitergeben.') + '</p>' + repHtml();
  paint();
}
/* Sofort anzeigen, bei einem Fehler zurück auf den alten Stand */
function act(a, st, flash){
  if(busy) return; busy = true; L.ask = ''; L.took = null; L.flash = flash === true ? {status:L.status, read:!!L.confirmed_at} : null;
  var old = {status:L.status, confirmed_at:L.confirmed_at}, err = app.querySelector('.msg'); err.classList.remove('on');
  if(a === 'confirm'){ L.pop = flash === 'open' ? 'open' : 'ok'; L.confirmed_at = new Date().toISOString(); } /* gelesen heißt nicht kontaktiert: Den Status setzt der Betrieb selbst */
  if(a === 'undo'){ L.confirmed_at = null; if(st) L.status = st; }
  if(a === 'status'){ if(st !== L.status){ L.snooze = null; L.missed = false; L.reason = null; } L.status = st; if(st !== 'neu' && !L.confirmed_at) L.confirmed_at = new Date().toISOString(); }
  paint();
  var keep = app.querySelector(a === 'status' ? '[data-st="' + st + '"]' : '.cf button'); if(keep && flash !== true && flash !== 'open') keep.focus({preventScroll:true});
  return call('lead_link_set', {p_action:a, p_status:st || null}).then(function(r){
    if(r.gone) return note(GONE[0], GONE[1]);
    if(r.reason !== undefined) L.reason = r.reason;
    var same = L.status === r.status && L.confirmed_at === r.confirmed_at; L.status = r.status; L.confirmed_at = r.confirmed_at; if(!same) paint();
  }).catch(function(){ Object.assign(L, old); paint(); err.textContent = 'Das hat nicht geklappt. Prüfe deine Verbindung und versuch es noch einmal.'; err.classList.add('on'); }).then(function(){ busy = false; });
}
var GONE = ['Dieser Link gilt nicht mehr', 'Er ist abgelaufen oder wurde ausgeschaltet. Frag im Betrieb nach einem aktuellen Zugang.'];
function fail(){ var err = app.querySelector('.msg'); err.textContent = 'Das hat nicht geklappt. Prüfe deine Verbindung und versuch es noch einmal.'; err.classList.add('on'); }
/* Notiz oder Erinnerung heißt auch gelesen, der Server hält es genauso */
function seen(){ if(!L.confirmed_at) L.confirmed_at = new Date().toISOString(); }
function why(r){
  if(busy || L.status !== 'verloren') return; busy = true; var old = L.reason; L.reason = old === r ? null : r; paint();
  call('lead_link_reason', {p_reason:L.reason || ''}).then(function(x){ if(x.gone) return note(GONE[0], GONE[1]); }).catch(function(){ L.reason = old; paint(); fail(); }).then(function(){ busy = false; });
}
/* „Keine Antwort“ aus der Mail: Status und Grund in einem */
function none(){ var p = act('status', 'verloren', true); if(p) p.then(function(){ if(L.status === 'verloren' && L.reason !== 'Keine Antwort') why('Keine Antwort'); }); }
function later(d, miss){
  if(busy) return; busy = true; L.ask = ''; L.took = null; app.querySelector('.msg').classList.remove('on');
  call('lead_link_later', {p_days:d || null, p_miss:!!miss}).then(function(r){ if(r.gone) return note(GONE[0], GONE[1]); L.snooze = r.snooze; L.missed = !!miss; seen(); paint(); }).catch(function(){ paint(); fail(); }).then(function(){ busy = false; });
}
app.addEventListener('submit', function(e){
  e.preventDefault();
  if(e.target.className === 'rpf') return report(e.target);
  if(e.target.className === 'wf'){ var wi = e.target.querySelector('input'), w = wi.value.trim(); if(!w) return wi.focus(); w = (L.stages.reasons || []).filter(function(r){ return r.toLowerCase() === w.toLowerCase(); })[0] || w; if(w !== L.reason) why(w); else wi.value = ''; return; }
  var t = app.querySelector('#nt'), b = app.querySelector('.nf button'), x = app.querySelector('.ntx'), v = t.value.trim(); if(!v) return t.focus();
  b.disabled = true; x.textContent = '';
  call('lead_link_note', {p_text:v}).then(function(r){ if(r.gone) return note(GONE[0], GONE[1]); seen(); paint(); t.value = ''; x.textContent = 'Gespeichert. Die Notiz steht jetzt im Dashboard.'; b.disabled = false; }).catch(function(){ x.textContent = 'Nicht gespeichert. Prüfe deine Verbindung und versuch es noch einmal.'; b.disabled = false; });
});
/*%%REPART%%*/
/* Problem melden: kleines Fenster, geht als Mail an den Admin (supabase/meldungen.sql). Admin-Links („.a“) haben es nicht. */
var REP = ['Kontaktdaten stimmen nicht', 'Spam oder Scherz', 'Doppelt eingegangen', 'Sonstiges'];
function repHtml(){
  if(AUTO === 'a') return '';
  return '<dialog class="rp" aria-labelledby="rph"><form class="rpf" novalidate>' + repArt(esc(L.no || '')) + '<h2 id="rph">Problem mit ' + {feedback:'diesem Feedback', bewerbung:'dieser Bewerbung', anfrage:'dieser Anfrage'}[kind()] + '</h2><p>Sag uns kurz, was nicht stimmt. Wir kümmern uns.</p>'
    + '<div class="lt" role="group" aria-label="Was stimmt nicht?">' + REP.map(function(r){ return '<button type="button" aria-pressed="false" data-rep="' + r + '">' + r + '</button>'; }).join('') + '</div><textarea rows="4" maxlength="600" aria-label="Was ist das Problem?" placeholder="Was ist das Problem?"></textarea><p class="rpx" role="alert"></p><div class="rpa"><button type="button" class="rpc">Abbrechen</button><button type="submit" class="go">Melden</button></div></form></dialog>';
}
function report(f){
  var w = f.querySelector('[aria-pressed="true"]'), t = f.querySelector('textarea'), b = f.querySelector('.go'), x = f.querySelector('.rpx'), v = t.value.trim();
  if(!v && (!w || w.getAttribute('data-rep') === 'Sonstiges')){ x.textContent = 'Beschreib kurz, was nicht stimmt.'; return t.focus(); }
  b.disabled = true; x.textContent = '';
  call('lead_link_report', {p_reason:w ? w.getAttribute('data-rep') : '', p_note:v}).then(function(r){
    if(r.gone) return note(GONE[0], GONE[1]);
    f.innerHTML = repArt(esc(L.no || ''), true) + '<h2 id="rph" role="status">Ist angekommen</h2><p>Danke für den Hinweis' + (L.no ? ' zu ' + esc(L.no) : '') + '. Wir schauen uns das an und kümmern uns.</p><div class="rpa"><button type="button" class="rpc go">Alles klar</button></div>'; f.querySelector('.rpc').focus();
  }).catch(function(){ x.textContent = 'Nicht gesendet. Versuch es gleich noch einmal.'; b.disabled = false; });
}
app.addEventListener('click', function(e){
  var d = app.querySelector('.rp'), r = e.target.closest('[data-rep]');
  if(e.target.closest('.rpb')){ if(!d.querySelector('textarea')) d.outerHTML = repHtml(); app.querySelector('.rp').showModal(); }
  else if(r){ var on = r.getAttribute('aria-pressed') === 'true'; Array.prototype.forEach.call(d.querySelectorAll('[data-rep]'), function(y){ y.setAttribute('aria-pressed', !on && y === r ? 'true' : 'false'); }); if(!on && r.getAttribute('data-rep') === 'Sonstiges') d.querySelector('textarea').focus(); }
  else if(d && (e.target === d || e.target.closest('.rpc'))) d.close();
});
/* Hinweis am i: Tippen öffnet und schließt, ein Tipp daneben oder Escape schließt */
function tip(on){ var t = app.querySelector('.tipb'); if(t){ t.setAttribute('aria-expanded', on ? 'true' : 'false'); } }
document.addEventListener('click', function(e){ var t = e.target.closest('.tipb'); tip(t && t.getAttribute('aria-expanded') !== 'true'); });
document.addEventListener('keydown', function(e){ if(e.key === 'Escape') tip(false); });
app.addEventListener('click', function(e){
  var b = e.target.closest('[data-do]'), s = e.target.closest('[data-st]'), z = e.target.closest('[data-later]'), y = e.target.closest('[data-why]'), w = e.target.closest('[data-who]');
  if(w){ var wi = w.getAttribute('data-who'); assign(L.assignee === wi ? '' : wi, true); var wb = app.querySelector('[data-who="' + wi + '"]'); if(wb) wb.focus({preventScroll:true}); return; }
  if(z) later(+z.getAttribute('data-later'));
  else if(y) why(y.getAttribute('data-why'));
  else if(b && b.getAttribute('data-do') === 'ask' && L.ask.none) none();
  else if(b && b.getAttribute('data-do') === 'unwho') assign(L.took.who, true, true);
  else if(b && b.getAttribute('data-do') === 'ask' && L.ask.who) assign(L.ask.who, true);
  else if(b && b.getAttribute('data-do') === 'miss') later(0, true);
  else if(b && b.getAttribute('data-do') === 'ask' && typeof L.ask === 'object') later(L.ask.d, L.ask.miss);
  else if(b && b.getAttribute('data-do') === 'ask') act('status', L.ask, true);
  else if(b && b.getAttribute('data-do') === 'back') act(L.flash.read ? 'status' : 'undo', L.flash.status || 'neu');
  else if(b) act(b.getAttribute('data-do')); else if(s && s.getAttribute('aria-checked') !== 'true' && s.getAttribute('aria-pressed') !== 'true') act('status', s.getAttribute('data-st'));
});
/* Aus der Mail heraus: erst markieren, wenn die Seite wirklich bei jemandem auf dem Bildschirm ist. Mail-Scanner rufen Links vorab auf und sollen nichts auslösen. */
function auto(){
  /* Nach dem ersten Mal gilt der Link wie der des Admins: Neu laden markiert nicht noch einmal (z. B. nach „Rückgängig“) */
  var open = AUTO === 'open'; if(!AUTO || AUTO === 'a') return; var lat = AUTO === 'r' ? {d:0, miss:true} : AUTO[0] === 'z' ? {d:Math.min(60, Math.max(1, +AUTO.slice(1))), miss:false} : null, nt = AUTO === 'n', wm = AUTO[0] === 'w', wid = wm ? AUTO.slice(2) : '', want = AUTO === 'ok' || open || lat || nt || wm ? '' : AUTO === 'v' ? 'verloren' : AUTO.slice(2), nn = AUTO === 'v'; AUTO = ''; history.replaceState(null, '', location.pathname + '#' + KEY + (open ? '.a' : ''));
  /* Der Zeitpunkt des Versands zählt: Bei Nachfass-Mails ist die Anfrage alt, der Link aber neu */
  var fresh = navigator.webdriver || !DEMO && Date.now() - Math.max(Date.parse(L.created_at), Date.parse(L.sent) || 0) < 18e4;
  if(nt){ var tx = app.querySelector('#nt'); if(tx){ tx.scrollIntoView({block:'center'}); tx.focus({preventScroll:true}); } return; }
  if(wm){
    var box = app.querySelector('.wo'); if(!wid || !member(wid)){ box.scrollIntoView({block:'center'}); return; }
    if(L.assignee === wid) return;
    /* Schon vergeben oder Mail eben erst zugestellt (Scanner): erst nach einem Tipp auf der Seite */
    if(fresh || member(L.assignee)){ L.ask = {who:wid}; paint(); return; }
    var ww = function(){ if(document.hidden) return; document.removeEventListener('visibilitychange', ww); setTimeout(function(){ assign(wid, false); }, 500); };
    document.addEventListener('visibilitychange', ww); ww(); return;
  }
  if(lat){
    if(!L.stages || !openSt() || L.later === false) return;
    if(fresh){ L.ask = lat; paint(); return; }
    var run = function(){ if(document.hidden) return; document.removeEventListener('visibilitychange', run); setTimeout(function(){ later(lat.d, lat.miss); }, 500); };
    document.addEventListener('visibilitychange', run); run(); return;
  }
  if(want){
    if(L.status === want || !states().some(function(s){ return s[0] === want; })) return;
    /* Scanner öffnen gleich nach der Zustellung gern alle Links einer Mail. In den ersten Minuten braucht der Status darum einen Tipp auf der Seite. */
    if(fresh){ L.ask = nn ? {none:true} : want; paint(); return; }
  }
  if(!want && L.confirmed_at || navigator.webdriver) return;
  var go = function(){ if(document.hidden) return; document.removeEventListener('visibilitychange', go); setTimeout(function(){ if(busy) return; if(nn) none(); else if(want) act('status', want, true); else if(!L.confirmed_at) act('confirm', null, open ? 'open' : ''); }, want ? 500 : 900); };
  document.addEventListener('visibilitychange', go); go();
}
function load(){
  if(!KEY) return note('Dieser Link ist nicht vollständig', 'Öffne ihn am besten noch einmal direkt aus der E-Mail.');
  app.innerHTML = '<div class="card sk" aria-label="Lädt"><i></i><i></i><i></i><i></i></div>';
  call('lead_link_get', {}).then(function(r){
    if(r.gone) return note(GONE[0], GONE[1]);
    L = r; if(DEMO){ L.note = true; L.follow = !L.feedback; L.stages = {names:{}, reasons:L.kind === 'bewerbung' ? [] : ['Keine Antwort', 'Zu teuer', 'Kein Interesse', 'Anderer Anbieter']}; if(!L.feedback) L.team = [{id:'m1', n:'Mia Holz'}, {id:'m2', n:'Tom Berger'}, {id:'m3', n:'Jana Keller'}]; } view(); auto();
  }).catch(function(){ note('Gerade keine Verbindung', 'Die Daten konnten nicht geladen werden.'); app.querySelector('.card').insertAdjacentHTML('beforeend', '<button class="go" style="margin-top:20px" id="again">Noch einmal versuchen</button>'); document.getElementById('again').onclick = load; });
}
function demo(fn, b){
  if(fn === 'lead_link_report') return {ok:true};
  if(fn === 'lead_link_note' || fn === 'lead_link_reason') return {ok:true};
  if(fn === 'lead_link_assign') return {assignee:b.p_who || null};
  if(fn === 'lead_link_later'){ var dd = new Date(Date.now() + (b.p_days || 3) * 864e5); return {snooze:dd.getFullYear() + '-' + String(dd.getMonth() + 1).padStart(2, '0') + '-' + String(dd.getDate()).padStart(2, '0')}; }
  if(fn === 'lead_link_get' && KEY === 'demo-b') return {private:true, no:'M4821B', name:'Lena Hoffmann', email:'lena@beispiel.de', phone:'+49 151 2345678', status:'neu', created_at:new Date(Date.now() - 9e5).toISOString(), confirmed_at:null, funnel:'Azubi Tischler', feedback:false, kind:'bewerbung', brand:{name:'Muster GmbH'},
    fields:[{label:'Welche Stelle?', value:'Ausbildung Tischler/in'}, {label:'Ab wann?', value:'August 2027'}, {label:'Führerschein', value:'Klasse B'}, {label:'Telefon', value:'+49 151 2345678', inputType:'tel'}, {label:'E-Mail', value:'lena@beispiel.de', inputType:'email'}, {label:'Über dich', value:'Ich baue in meiner Freizeit gern Möbel und habe ein Praktikum in einer Schreinerei gemacht.'}],
    items:[], details:{origin:'Instagram', ua:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 330.0', geo:{city:'Bonn', region:'Nordrhein-Westfalen', country:'DE'}, duration:96}};
  if(fn === 'lead_link_get' && KEY === 'demo-f') return {no:'R2093F', name:'', email:'', phone:'', status:'neu', created_at:new Date(Date.now() - 36e5).toISOString(), confirmed_at:null, funnel:'Wie war dein Besuch?', feedback:true, kind:'feedback', brand:{name:'Restaurant Muster'},
    fields:[{label:'Wie zufrieden warst du?', value:'4/5 (Gut)', type:'rating'}, {label:'Was hat dir gefallen?', value:'Essen, Service'}, {label:'Was können wir besser machen?', value:'Etwas längere Wartezeit auf die Getränke.'}],
    items:[], details:{origin:'Direkt', geo:{city:'Köln', region:'Nordrhein-Westfalen', country:'DE'}, duration:41}};
  if(fn === 'lead_link_get') return {no:'M1538A', name:'Max Mustermann', email:'max@beispiel.de', phone:'+49 170 1234567', total:12900, status:'neu', created_at:new Date(Date.now() - 6e5).toISOString(), confirmed_at:null, funnel:'Badplaner', feedback:false, currency:'EUR', brand:{name:'Muster GmbH'},
    fields:[{label:'Was planst du?', value:'Neues Bad'}, {label:'Wann soll es losgehen?', value:'So bald wie möglich'}, {label:'Telefon', value:'+49 170 1234567', inputType:'tel'}, {label:'E-Mail', value:'max@beispiel.de', inputType:'email'}, {label:'Nachricht', value:'Wir möchten die Wanne durch eine bodengleiche Dusche ersetzen.'}],
    items:[{label:'Komplettbad', detail:'8 m²', amount:11400}, {label:'Bodengleiche Dusche', amount:1500}],
    details:{origin:'Social Media', ua:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 330.0', geo:{city:'Köln', region:'Nordrhein-Westfalen', country:'DE'}, duration:142,
      times:[{n:'Was planst du?', s:9}, {n:'Größe und Ausstattung', s:48}, {n:'Zeitpunkt', s:7}, {n:'Kontaktdaten', s:31}]}};
  return {status:L.status, confirmed_at:L.confirmed_at};
}
window.addEventListener('hashchange', function(){ location.reload(); });
load();
