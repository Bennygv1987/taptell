/* TapTell Swipe: taptell.de/swipe#<schlüssel>. Ein Kunde geht ohne Login alle offenen Anfragen als Kartenstapel durch.
   Nach rechts = Kontaktiert, nach links = Verloren, alles auch über die Knöpfe und Pfeiltasten. Bloßes Öffnen ändert nichts (Mail-Scanner).
   Der Schlüssel steht hinter dem #, er landet also in keinem Server-Protokoll. Daten nur über supabase/swipe.sql. Testansicht: #demo, #demo-fertig. Zusatz .d = aus dem Dashboard geöffnet, am Ende geht es dorthin zurück */
var C = window.FS_CONFIG || {}, app = document.getElementById('app');
var m = location.hash.slice(1).match(/^([0-9a-f]{64}|demo(?:-fertig)?)(\.d)?$/), KEY = m && m[1], DASH = !!(m && m[2]), DEMO = /^demo/.test(KEY || '');
var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); };
var IC = {tel:'<path d="M6.500 3.500h3l1.500 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z"/>', wa:'<path d="M20 11.800a8 8 0 0 1-11.800 7L4 20l1.200-4.100A8 8 0 1 1 20 11.800z"/>', mail:'<rect x="3.500" y="5.500" width="17" height="13" rx="3"/><path d="m4.500 8 7.500 5 7.500-5"/>',
  kontaktiert:'<path d="M6.500 3.500h3l1.500 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z"/>', verloren:'<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>', gewonnen:'<path d="m5 12.500 4.500 4.500L19 7.500"/>', angebot:'<path d="M4 7.500a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-5.500L7 20v-3.500a3 3 0 0 1-3-3z"/><path d="M8.500 9h7M8.500 12.500h4"/>',
  back:'<path d="M9 14 4.500 9.500 9 5"/><path d="M4.500 9.500H14a5.500 5.500 0 0 1 0 11h-3"/>', later:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>', right:'<path d="M4.500 12h15M13.500 6l6 6-6 6"/>', left:'<path d="M19.500 12h-15M10.500 6l-6 6 6 6"/>'};
var I = function(n){ return '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>'; };
var digits = function(p){ return String(p || '').replace(/[^\d+]/g, ''); };
var wa = function(p){ p = digits(p); return 'https://wa.me/' + (p[0] === '+' ? p.slice(1) : p.slice(0, 2) === '00' ? p.slice(2) : p[0] === '0' ? '49' + p.slice(1) : p); };
var pic = function(u){ return /^https:\/\//i.test(u || '') ? u : ''; };
var money = function(n, cur){ try{ return new Intl.NumberFormat('de-DE', {style:'currency', currency:cur || 'EUR', maximumFractionDigits:0}).format(+n || 0); }catch(e){ return (+n || 0) + ' €'; } };
var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
/*%%AVATAR%%*/
/*%%STICON%%*/
/*%%ART%%*/
/*%%SYM%%*/

/* ---- Stand: L = Stapel dieser Runde, at = oberste Karte, hist = für „Rückgängig“ ---- */
var D = null, L = [], at = 0, hist = [], late = [], tally = {}, els = [], saving = Promise.resolve(), open = 0, tm = 0, known = {}, asked = 0;
var GONE = ['Dieser Link gilt nicht mehr', 'Er ist abgelaufen oder wurde ausgeschaltet. Im Dashboard findest du alle Anfragen wie gewohnt.'];
var NAMES = {anfrage:{kontaktiert:'Kontaktiert', angebot:'Im Gespräch', gewonnen:'Gewonnen', verloren:'Verloren'}, bewerbung:{kontaktiert:'Telefonat', angebot:'Probearbeit', gewonnen:'Zusage', verloren:'Absage'}}, TO = ['verloren', 'angebot', 'gewonnen', 'kontaktiert'];
function label(l, s){ var n = l && l.names && l.names[s]; return n ? String(n).slice(0, 24) : NAMES[l && l.kind === 'bewerbung' ? 'bewerbung' : 'anfrage'][s]; }
function word(a, n){ var b = a.filter(function(l){ return l.kind === 'bewerbung'; }).length; return b && b === a.length ? n === 1 ? 'Bewerbung' : 'Bewerbungen' : b ? n === 1 ? 'Eingang' : 'Eingänge' : n === 1 ? 'Anfrage' : 'Anfragen'; }
function nameOf(l){ return String(l.name || '').trim() || l.email || 'Ohne Namen'; }
function call(fn, body){
  if(DEMO) return Promise.resolve(fn === 'swipe_get' ? demo() : {status:body.p_status});
  return fetch(C.supabaseUrl + '/rest/v1/rpc/' + fn, {method:'POST', headers:{'Content-Type':'application/json', apikey:C.supabaseAnonKey}, body:JSON.stringify(Object.assign({p_token:KEY}, body)), cache:'no-store', referrerPolicy:'no-referrer', keepalive:fn === 'swipe_set'})
    .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); });
}
function note(t, p, again){ app.className = 'swn'; app.innerHTML = '<div class="card empty in"><h1>' + t + '</h1><p>' + p + '</p>' + (again ? '<button class="go" style="margin-top:20px" id="again">Noch einmal versuchen</button>' : '') + '</div>'; if(again) document.getElementById('again').onclick = load; }
function toast(t){ var b = document.querySelector('.swm'); if(!b){ b = document.createElement('div'); b.className = 'swm'; b.setAttribute('role', 'status'); document.body.appendChild(b); b.offsetWidth; } b.textContent = t; b.classList.add('on'); clearTimeout(tm); tm = setTimeout(function(){ b.classList.remove('on'); }, 4200); }

/* ---- Karte ---- */
function ago(t){ var a = new Date(), b = new Date(t), d = Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5); return d < 1 ? 'Heute' : d === 1 ? 'Gestern' : 'Wartet seit ' + d + ' Tagen'; }
function days(t){ return (Date.now() - Date.parse(t)) / 864e5; }
function cardHtml(l){
  var name = nameOf(l), rows = (l.fields || []).filter(function(x){ var v = String(x.value || '').trim(); return !(x.inputType === 'email' && l.email && v.toLowerCase() === String(l.email).trim().toLowerCase()) && !(x.inputType === 'tel' && l.phone && digits(v) === digits(l.phone)) && (v && x.type !== 'signature' || pic(x.image)); }).map(function(x){
    var img = x.type === 'signature' ? '' : pic(x.image), v = String(x.value || '');
    return '<div' + (v.length > 60 || /\n/.test(v) || img ? ' class="lg"' : '') + '><dt>' + esc(x.label) + '</dt><dd>' + esc(v) + (img ? '<img src="' + esc(img) + '" alt="" draggable="false" loading="lazy">' : '') + '</dd></div>'; }).join('');
  var bill = (l.items || []).map(function(x){ return '<div><dt>' + esc(x.label) + (x.detail ? '<small>' + esc(x.detail) + '</small>' : '') + '</dt><dd>' + money(x.amount, l.currency) + '</dd></div>'; }).join('');
  var act = function(h, ic, t, ext){ return '<a class="ic" draggable="false" href="' + esc(h) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : '') + ' aria-label="' + t + '" title="' + t + '">' + I(ic) + '</a>'; };
  return '<div class="kcs"><div class="who"><span class="av" aria-hidden="true">' + avSvg(D.avatar, l.name || l.email || name) + '</span><div><h1>' + esc(name) + '</h1><p>' + esc(l.funnel || '') + '</p></div></div>'
    + '<div class="tg"><span class="' + (days(l.created_at) > 2 ? 'hot' : '') + '">' + ago(l.created_at) + '</span>' + (+l.total ? '<span class="eur">' + money(l.total, l.currency) + '</span>' : '') + '</div>'
    + (l.phone || l.email ? '<div class="rc">' + (l.phone ? '<div><p><span>Telefon</span><a draggable="false" href="tel:' + esc(digits(l.phone)) + '">' + esc(l.phone) + '</a></p>' + act('tel:' + digits(l.phone), 'tel', 'Anrufen') + act(wa(l.phone), 'wa', 'WhatsApp', 1) + '</div>' : '') + (l.email ? '<div><p><span>E-Mail</span><a draggable="false" href="mailto:' + esc(l.email) + '">' + esc(l.email) + '</a></p>' + act('mailto:' + l.email, 'mail', 'E-Mail schreiben') + '</div>' : '') + '</div>' : '')
    + (rows ? '<section><h2>Antworten</h2><dl>' + rows + '</dl></section>' : '')
    + (bill ? '<section><h2>Preis</h2><dl class="bill">' + bill + '<div class="sum"><dt>Gesamt</dt><dd>' + money(l.total, l.currency) + '</dd></div></dl></section>' : '')
    + '<p class="kcf">' + [l.no, new Date(l.created_at).toLocaleString('de-DE', {day:'numeric', month:'long', hour:'2-digit', minute:'2-digit'}) + ' Uhr', l.origin && l.origin !== 'Direkt' ? 'über ' + l.origin : ''].filter(Boolean).map(esc).join(' · ') + '</p></div>'
    + TO.map(function(s){ return '<div class="stp" data-to="' + s + '" aria-hidden="true">' + I(s) + esc(label(l, s)) + '</div>'; }).join('');
}
function el(l){ var e = document.createElement('article'); e.className = 'kc'; e.innerHTML = cardHtml(l); e._l = l; return e; }

/* ---- Stapel: immer nur drei Karten im Dokument ---- */
var BACK = ['', 'translateY(13px) scale(.955)', 'translateY(26px) scale(.91)'];
function pose(e, i, p){ var k = i - (p || 0); e.style.transform = k <= 0 ? 'none' : 'translateY(' + (13 * k).toFixed(2) + 'px) scale(' + (1 - .045 * k).toFixed(4) + ')'; e.style.zIndex = 10 - i; }
function lay(){
  var deck = app.querySelector('.deck'); if(!deck) return;
  var want = L.slice(at, at + 3);
  els = els.filter(function(e){ if(want.indexOf(e._l) >= 0) return true; e.remove(); return false; });
  want.forEach(function(l, i){
    var e = els.filter(function(x){ return x._l === l; })[0];
    if(!e){ e = el(l); e.style.transform = BACK[2] + ' translateY(12px)'; e.style.opacity = 0; deck.appendChild(e); els.push(e); e.offsetWidth; }
    e.classList.add('mv'); e.classList.toggle('top', !i); e.inert = !!i; e.style.opacity = 1; pose(e, i);
  });
  var l = want[0], n = at + 1, h = app.querySelector('.swh span');
  if(l){ h.textContent = n + ' von ' + L.length; app.querySelector('.vh').textContent = nameOf(l) + ', ' + n + ' von ' + L.length; }
  app.querySelector('.swb i').style.transform = 'scaleX(' + (L.length ? at / L.length : 1) + ')';
  app.querySelectorAll('.swa [data-to]').forEach(function(b){ var t = b.getAttribute('data-to'); b.querySelector('span').textContent = l ? label(l, t) : ''; b.classList.remove('on'); });
  app.querySelector('[data-do=back]').disabled = !hist.length;
}
function topEl(){ return els.filter(function(e){ return e._l === L[at]; })[0]; }
function stamp(e, to, o){ e.querySelectorAll('.stp').forEach(function(s){ var on = s.getAttribute('data-to') === to; s.style.opacity = on ? o : 0; s.style.transform = 'scale(' + (on ? .86 + .14 * o : .86) + ')'; }); }
/* Wohin eine Karte verschwindet, und woher sie bei „Rückgängig“ wiederkommt */
function away(to, e, y){ var w = innerWidth / 2 + (e ? e.offsetWidth : 360) * .75, h = innerHeight; return to === 'kontaktiert' ? 'translate(' + w + 'px,' + (y || 0) + 'px) rotate(16deg)' : to === 'verloren' ? 'translate(' + -w + 'px,' + (y || 0) + 'px) rotate(-16deg)' : to === 'later' ? 'translateY(' + h * .5 + 'px) scale(.8)' : 'translateY(' + -h + 'px) rotate(' + (to === 'angebot' ? -5 : 5) + 'deg)'; }

/* Die Karte geht weg, die nächste ist sofort bedienbar */
function leave(to, ms, y){
  var e = topEl(), l = L[at]; if(!e || !l) return;
  els = els.filter(function(x){ return x !== e; }); e.classList.remove('top', 'drag'); e.inert = true; e.style.zIndex = 20; cancelAnimationFrame(e._raf);
  if(to !== 'later') stamp(e, to, 1);
  if(still){ e.classList.add('mv'); e.style.opacity = 0; } else { e.style.transition = 'transform ' + ms + 'ms var(--ease-out),opacity ' + ms + 'ms ' + (to === 'later' ? 'var(--ease-out)' : 'linear'); e.style.transform = away(to, e, y); if(to === 'later') e.style.opacity = 0; }
  setTimeout(function(){ e.remove(); }, still ? 200 : ms + 30);
  at++; hist.push({l:l, to:to});
  if(to === 'later') late.push(l); else { tally[to] = (tally[to] || 0) + 1; save(l, to); }
  lay(); if(at >= L.length) setTimeout(function(){ if(at >= L.length) finish(); }, still ? 120 : Math.min(ms, 260));
}
/* Ein Auftrag nach dem anderen, damit „Rückgängig“ nie vor dem Speichern ankommt. Ein zweiter Versuch fängt kurze Funklöcher ab. */
function send(b){ return call('swipe_set', b).catch(function(){ return new Promise(function(ok){ setTimeout(ok, 1500); }).then(function(){ return call('swipe_set', b); }); }); }
function save(l, to){
  open++;
  saving = saving.then(function(){ return send({p_lead:l.id, p_status:to, p_from:l.st || 'neu'}); }).then(function(r){
    open--; if(r.gone) return note(GONE[0], GONE[1]);
    if(r.missing){ drop(l, to); return toast(nameOf(l) + ' gibt es nicht mehr.'); }
    if(r.taken && r.status !== to){ drop(l, to); return toast(nameOf(l) + ' hat schon jemand auf „' + (label(l, r.status) || r.status) + '“ gesetzt.'); }
    l.st = to;
  }).catch(function(){ open--; drop(l, to); restore(l); toast('Nicht gespeichert. Prüfe deine Verbindung, die Karte liegt wieder oben.'); });
}
/* Zählt nicht mit und lässt sich auch nicht zurücknehmen */
function drop(l, to){ hist = hist.filter(function(h){ return h.l !== l; }); tally[to] = Math.max(0, (tally[to] || 0) - 1); var b = app.querySelector('[data-do=back]'); if(b) b.disabled = !hist.length; }
function restore(l, from){
  var i = L.indexOf(l); if(i >= 0 && i < at){ L.splice(i, 1); at--; }
  L.splice(at, 0, l); if(!app.querySelector('.deck')) stage();
  var e = el(l); e.style.transform = still ? 'none' : away(from || 'kontaktiert', null); e.style.opacity = still || from === 'later' ? 0 : 1; e.style.zIndex = 10; app.querySelector('.deck').appendChild(e); els.push(e); e.offsetWidth; lay();
}
function back(){
  var h = hist.pop(); if(!h) return;
  if(h.to === 'later') late = late.filter(function(x){ return x !== h.l; });
  else {
    tally[h.to]--; open++;
    saving = saving.then(function(){ return h.l.st === h.to ? send({p_lead:h.l.id, p_status:'neu', p_from:h.to, p_unread:!!h.l.unread}) : {}; }).then(function(r){ open--; if(!r.taken) h.l.st = 'neu'; }).catch(function(){ open--; toast('„Rückgängig“ ist nicht angekommen. Prüfe deine Verbindung.'); });
  }
  restore(h.l, h.to);
}

/* Der Link zeigt immer den Stand von jetzt: beim Öffnen sowieso, hier auch während der Stapel offen ist (Rückkehr zur Seite, letzte Karte).
   Neues kommt hinten dazu, was inzwischen jemand anderes erledigt hat, verschwindet. Die oberste Karte bleibt immer liegen. */
function fresh(force){
  if(!KEY || !D || DEMO || open || G || !force && Date.now() - asked < 20000) return; asked = Date.now();
  call('swipe_get', {}).then(function(r){
    if(r.gone) return note(GONE[0], GONE[1]); if(open || G) return;
    var now = {}, add = (r.leads || []).filter(function(l){ now[l.id] = 1; return !known[l.id]; }), deck = app.querySelector('.deck');
    add.forEach(function(l){ known[l.id] = 1; });
    if(deck) L = L.filter(function(l, i){ return i <= at || now[l.id]; }).concat(add);
    else if(add.length){ if(app.querySelector('[data-do=start]')){ L = L.filter(function(l){ return now[l.id]; }).concat(add); return intro(); } L = L.slice(0, at).concat(add); stage(); }
    if(deck) lay();
    if(add.length) toast(add.length === 1 ? 'Gerade neu reingekommen: ' + nameOf(add[0]) : add.length + ' neue ' + word(add, add.length) + ' sind dazugekommen.');
  }).catch(function(){});
}
document.addEventListener('visibilitychange', function(){ if(!document.hidden) fresh(); });
setInterval(function(){ if(!document.hidden) fresh(); }, 60000);

/* ---- Ziehen: eins zu eins am Finger, nach dem Loslassen mit dem Schwung weiter ---- */
var G = null, EDGE = 8;
function down(e){
  if(G || e.button > 0 || !e.isPrimary) return; var c = e.target.closest('.kc.top'); if(!c) return;
  cancelAnimationFrame(c._raf);
  G = {id:e.pointerId, c:c, x0:e.clientX, y0:e.clientY, from:c._x || 0, x:c._x || 0, y:0, on:!!c._x, mouse:e.pointerType === 'mouse', w:c.offsetWidth, low:e.clientY > c.getBoundingClientRect().top + c.offsetHeight * .6 ? -1 : 1, p:[[e.timeStamp, e.clientX]]};
  if(G.on) grab();
}
function grab(){ G.on = true; G.c.classList.remove('mv'); G.c.classList.add('drag'); els.forEach(function(x){ x.classList.remove('mv'); }); try{ G.c.setPointerCapture(G.id); }catch(e){} }
function paint(c, x, y, w, low){
  c._x = x; var p = Math.min(1, Math.abs(x) / (w * .32)), to = x > 0 ? 'kontaktiert' : 'verloren';
  c.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (x / w * 13 * low).toFixed(2) + 'deg)'; stamp(c, to, p);
  els.forEach(function(e){ var i = L.indexOf(e._l) - at; if(i > 0) pose(e, i, p); });
  app.querySelectorAll('.swa [data-to]').forEach(function(b){ b.classList.toggle('on', p >= 1 && b.getAttribute('data-to') === to); });
  return p;
}
function move(e){
  if(!G || e.pointerId !== G.id) return; var dx = e.clientX - G.x0, dy = e.clientY - G.y0;
  if(!G.on){ if(Math.abs(dx) < EDGE || !G.mouse && Math.abs(dy) > Math.abs(dx)) return; G.x0 += dx > 0 ? EDGE : -EDGE; dx = e.clientX - G.x0; G.y0 = e.clientY; dy = 0; grab(); }
  G.p.push([e.timeStamp, e.clientX]); if(G.p.length > 6) G.p.shift();
  G.x = G.from + dx; G.y = dy * .25; var was = G.full; G.full = paint(G.c, G.x, G.y, G.w, G.low) >= 1; if(G.full && !was && navigator.vibrate && !G.mouse && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try{ navigator.vibrate(8); }catch(er){}
}
function up(e){
  if(!G || e.pointerId !== G.id) return; var g = G; G = null; if(!g.on) return;
  noClick = Date.now(); g.c.classList.remove('drag');
  var a = g.p[0], b = g.p[g.p.length - 1], dt = b[0] - a[0], v = e.type === 'pointercancel' || e.timeStamp - b[0] > 80 || dt < 1 ? 0 : (b[1] - a[1]) / dt; /* px je ms */
  var far = Math.abs(g.x) > g.w * .32 && v * g.x >= -.05, flick = Math.abs(v) > .5 && v * g.x > 0 && Math.abs(g.x) > 24;
  if(e.type !== 'pointercancel' && (far || flick)) return leave(g.x > 0 ? 'kontaktiert' : 'verloren', Math.round(Math.max(240, Math.min(420, 520 / Math.max(1, Math.abs(v))))), g.y * 2);
  settle(g, v);
}
/* Zurück in die Mitte: Feder mit dem Schwung des Fingers, jederzeit wieder greifbar */
function settle(g, v){
  var c = g.c, x = g.x, y = g.y, vx = v * 1000, t0 = 0; c.style.transition = 'none';
  var end = function(){ c._x = 0; c.style.transition = ''; paint(c, 0, 0, g.w, g.low); c.style.transform = 'none'; };
  if(still || document.hidden) return end();
  var step = function(t){
    var dt = Math.min(.032, (t - (t0 || t - 16)) / 1000); t0 = t;
    for(var i = 0; i < 4; i++){ vx += (-420 * x - 34 * vx) * dt / 4; x += vx * dt / 4; } y *= Math.pow(.0001, dt);
    if(Math.abs(x) < .4 && Math.abs(vx) < 12) return end();
    paint(c, x, y, g.w, g.low); c._raf = requestAnimationFrame(step);
  };
  c._raf = requestAnimationFrame(step);
}
var noClick = 0;
app.addEventListener('pointerdown', down); app.addEventListener('pointermove', move); app.addEventListener('pointerup', up); app.addEventListener('pointercancel', up);
app.addEventListener('dragstart', function(e){ e.preventDefault(); });
/* Wer auf einer Telefonnummer zu ziehen beginnt, will nicht anrufen */
app.addEventListener('click', function(e){ if(Date.now() - noClick < 350 && e.target.closest('.kc')){ e.preventDefault(); e.stopPropagation(); } }, true);
function press(to){ if(G || !topEl()) return; leave(to, to === 'later' ? 260 : 420); }
app.addEventListener('click', function(e){
  var t = e.target.closest('.swa [data-to]'), d = e.target.closest('[data-do]');
  if(t) return press(t.getAttribute('data-to')); if(!d) return; d = d.getAttribute('data-do');
  if(d === 'later') press('later'); else if(d === 'back') back(); else if(d === 'start') start(); else if(d === 'rest'){ L = late; late = []; at = 0; hist = []; stage(); } else if(d === 'reload') load();
});
document.addEventListener('keydown', function(e){
  if(e.metaKey || e.ctrlKey || e.altKey || e.repeat || !app.querySelector('.deck')) return;
  if(e.key === 'ArrowRight') press('kontaktiert'); else if(e.key === 'ArrowLeft') press('verloren'); else if(e.key === 'Backspace' || e.key === 'z') back(); else return; e.preventDefault();
});
addEventListener('beforeunload', function(e){ if(open && !DEMO) e.preventDefault(); });

/* ---- Ansichten ---- */
var HEAD = function(){ return '<header class="swh">' + SYM + 'TapTell Swipe<span></span></header>'; };
function stage(){
  els = []; app.className = 'sw';
  app.innerHTML = HEAD() + '<div class="swb" aria-hidden="true"><i style="transform:scaleX(0)"></i></div>' + (DEMO || D.test ? '<p class="swt">' + (DEMO ? 'Testansicht mit Beispieldaten. Hier wird nichts gespeichert.' : 'Link mit Testeingängen. Änderungen werden gespeichert.') + '</p>' : '') + '<p class="vh" role="status"></p><div class="deck"></div>'
    + '<div class="swa" role="group" aria-label="Status setzen">' + TO.map(function(s, i){ return '<button type="button" data-to="' + s + '"' + (i % 3 ? '' : ' class="big"') + (i % 3 ? '' : ' aria-keyshortcuts="' + (i ? 'ArrowRight' : 'ArrowLeft') + '"') + '><i>' + I(s) + '</i><span></span></button>'; }).join('') + '</div>'
    + '<div class="swu"><button type="button" data-do="back" disabled>' + I('back') + 'Rückgängig</button><button type="button" data-do="later">Später' + I('later') + '</button></div>';
  lay();
}
function foot(){ return '<p class="foot">' + (D.private ? 'Darunter sind vertrauliche Bewerbungen. Bitte nur an Personen weitergeben, die an der Auswahl beteiligt sind.' : 'Wer diesen Link hat, sieht diese ' + word(L, 2) + '. Bitte nur im Team weitergeben.') + '</p>'; }
/* Beim ersten Mal kurz erklären, danach geht es direkt los */
function intro(){
  var n = L.length, li = function(to, ic, t){ return '<li><i' + (to ? ' data-to="' + to + '"' : '') + '>' + I(ic) + '</i>' + t + '</li>'; };
  app.className = 'swi';
  app.innerHTML = '<div class="ib">' + swipeArt() + '<h1>' + (n === 1 ? 'Eine ' + (word(L, 1) === 'Eingang' ? 'Anfrage' : word(L, 1)) + ' wartet auf dich' : n + ' ' + word(L, n) + ' warten auf dich') + '</h1><p>Karte ansehen, wischen, fertig. Den Status siehst du danach auch im Dashboard.</p><ul>' + li('kontaktiert', 'right', 'Nach rechts: ' + esc(label(L[0], 'kontaktiert'))) + li('verloren', 'left', 'Nach links: ' + esc(label(L[0], 'verloren'))) + li('', 'back', 'Vertippt? Jede Karte lässt sich zurückholen') + '</ul><button type="button" class="go" data-do="start">Los geht’s</button></div>' + foot();
}
function start(){ try{ localStorage.setItem('tt-swipe', '1'); }catch(e){} stage(); }
function finish(){
  var n = TO.reduce(function(s, k){ return s + (tally[k] || 0); }, 0), r = late.length, all = L.concat(late), ref = all[0];
  var sum = n ? '<div class="sm">' + ['kontaktiert', 'angebot', 'gewonnen', 'verloren'].filter(function(k){ return tally[k]; }).map(function(k){ return '<span data-to="' + k + '"><i></i>' + tally[k] + ' ' + esc(label(ref, k)) + '</span>'; }).join('') + '</div>' : '';
  var home = DASH ? '<a class="lk" href="/app">Zurück zum Dashboard</a>' : '';
  app.className = 'swi'; els = [];
  if(r) app.innerHTML = '<div class="ib">' + swipeArt() + '<h1>' + (n ? 'Fast geschafft' : 'Alles für später aufgehoben') + '</h1><p>' + (r === 1 ? 'Eine Karte hast' : r + ' Karten hast') + ' du dir für später aufgehoben. Sie ' + (r === 1 ? 'bleibt' : 'bleiben') + ' offen und ' + (r === 1 ? 'wartet' : 'warten') + ' unter diesem Link auf dich.</p>' + sum + '<button type="button" class="go" data-do="rest">Jetzt noch ansehen</button>' + (hist.length ? '<button type="button" class="lk" data-do="back">Letzte Karte zurückholen</button>' : '') + home + '</div>';
  else {
    app.innerHTML = '<div class="ib">' + swipeArt(true) + '<h1>Top! Alles erledigt.</h1><p>' + (n ? (n === 1 ? 'Eine ' + (word(all, 1) === 'Eingang' ? 'Anfrage' : word(all, 1)) : n + ' ' + word(all, n)) + ' einsortiert, niemand wartet mehr. Den Kaffee hast du dir verdient.' : 'Hier wartet gerade niemand auf dich. Zeit für einen Kaffee.') + '</p>' + sum + (hist.length ? '<button type="button" class="lk" data-do="back">Letzte Karte zurückholen</button>' : '<p style="font-size:14px">Kommt etwas Neues rein, findest du es unter diesem Link.</p>') + home + '</div>';
    party();
  }
  var h = app.querySelector('h1'); h.tabIndex = -1; h.style.outline = 'none'; h.focus({preventScroll:true});
}
/* Konfetti, wenn der Haken sitzt. Ein Tipp auf die Grafik lässt es noch einmal knallen */
function party(){
  if(document.hidden){ document.addEventListener('visibilitychange', party, {once:true}); return; }
  var box = app.querySelector('.bwpa'); if(still || !box) return;
  var cv = document.createElement('canvas'), g = cv.getContext('2d'); if(!g) return; cv.className = 'cv'; cv.setAttribute('aria-hidden', 'true'); app.appendChild(cv);
  var W = innerWidth, H = innerHeight, q = Math.min(2, devicePixelRatio || 1), P = [], raf = 0, t0 = 0, R = Math.random, COL = ['#5b3df5', '#8f7bff', '#c9bfff', '#ffd24d', '#f59a3c', '#18181b'], small = W < 640; cv.width = W * q; cv.height = H * q; g.scale(q, q);
  var add = function(x, y, a, sp, n, wide){ for(var i = 0; i < n; i++){ var b = (a + (R() - .5) * wide) * Math.PI / 180, v = sp * (.45 + R() * .75); P.push({x:x, y:y, vx:Math.cos(b) * v, vy:Math.sin(b) * v, w:5 + R() * 5, h:R() < .3 ? 0 : 8 + R() * 8, c:COL[R() * COL.length | 0], r:R() * 6.3, vr:(R() - .5) * 9, f:R() * 6.3, vf:5 + R() * 8, s:R() * 6.3, t:0, life:2.6 + R() * 1.6}); } if(!raf) raf = requestAnimationFrame(step); };
  var step = function(now){
    var dt = Math.min(.033, (now - (t0 || now)) / 1000 || .016); t0 = now; g.clearRect(0, 0, W, H); if(!cv.isConnected) return;
    P = P.filter(function(p){ return p.t < p.life && p.y < H + 30; });
    P.forEach(function(p){
      p.t += dt; var d = Math.pow(.16, dt), k; p.vx *= d; p.vy = Math.min(250, p.vy * d + 620 * dt); p.x += (p.vx + Math.sin(p.t * 3 + p.s) * 34) * dt; p.y += p.vy * dt; p.r += p.vr * dt * .5; p.f += p.vf * dt; k = Math.cos(p.f);
      g.save(); g.globalAlpha = Math.min(1, (p.life - p.t) / .6); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c;
      if(p.h){ g.scale(1, Math.abs(k) * .92 + .08); g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); } else { g.scale(Math.abs(k) * .7 + .3, 1); g.beginPath(); g.arc(0, 0, p.w / 2, 0, 6.3); g.fill(); } g.restore();
    });
    raf = P.length ? requestAnimationFrame(step) : 0; if(!raf) t0 = 0;
  };
  var mid = function(){ var r = box.getBoundingClientRect(); return [r.left + r.width * .42, r.top + r.height * .52]; };
  setTimeout(function(){ if(cv.isConnected){ var c = mid(); add(c[0], c[1], -90, small ? 640 : 860, small ? 80 : 120, 110); } }, 2050);
  setTimeout(function(){ if(cv.isConnected){ add(-10, H * .72, -62, small ? 760 : 1100, small ? 30 : 48, 34); add(W + 10, H * .72, -118, small ? 760 : 1100, small ? 30 : 48, 34); } }, 2500);
  box.addEventListener('click', function(e){ add(e.clientX, e.clientY, -90, small ? 460 : 600, 34, 130); });
}

function load(){
  if(!KEY) return note('Dieser Link ist nicht vollständig', 'Öffne ihn am besten noch einmal direkt aus der E-Mail.');
  app.innerHTML = '<div class="card sk" aria-label="Lädt"><i></i><i></i><i></i><i></i></div>';
  call('swipe_get', {}).then(function(r){
    if(r.gone) return note(GONE[0], GONE[1]);
    D = r; L = r.leads || []; asked = Date.now(); known = {}; L.forEach(function(l){ known[l.id] = 1; }); at = 0; hist = []; late = []; tally = {};
    var seen = false; try{ seen = !!localStorage.getItem('tt-swipe'); }catch(e){}
    if(!L.length) finish(); else if(seen && !DEMO) stage(); else intro();
  }).catch(function(){ note('Gerade keine Verbindung', 'Die Karten konnten nicht geladen werden.', 1); });
}
function demo(){
  var t = function(d){ return new Date(Date.now() - d * 864e5).toISOString(); }, x = function(l, v, o){ return Object.assign({label:l, value:v}, o); };
  return {client:'Musterbetrieb', avatar:'glassColor', leads:KEY === 'demo-fertig' ? [] : [
    {id:'1', no:'M1538A', name:'Max Mustermann', email:'max@beispiel.de', phone:'+49 170 1234567', total:12900, created_at:t(.1), unread:true, funnel:'Badplaner', kind:'anfrage', origin:'Instagram', fields:[x('Was planst du?', 'Neues Bad'), x('Wann soll es losgehen?', 'So bald wie möglich'), x('Nachricht', 'Wir möchten die Wanne durch eine bodengleiche Dusche ersetzen. Am liebsten noch vor dem Sommer.')], items:[{label:'Komplettbad', detail:'8 m²', amount:11400}, {label:'Bodengleiche Dusche', amount:1500}]},
    {id:'2', no:'M2207A', name:'Jana Keller', email:'jana@beispiel.de', phone:'0151 2345678', created_at:t(1.2), unread:true, funnel:'Tischkonfigurator', kind:'anfrage', origin:'Meta-Anzeige', fields:[x('Holzart', 'Eiche'), x('Größe', '220 × 100 cm'), x('Kante', 'Baumkante'), x('PLZ', '50667')]},
    {id:'3', no:'M4821A', name:'', email:'info@beispiel.de', phone:'', created_at:t(4), unread:true, funnel:'Terrassenplaner', kind:'anfrage', origin:'Google', fields:[x('Material', 'Lärche'), x('Fläche', '28 m²'), x('Unterbau', 'Muss neu gemacht werden')]},
    {id:'4', no:'M3390A', name:'Tom Berger', email:'tom@beispiel.de', phone:'+49 160 9876543', total:4350, created_at:t(6), unread:false, funnel:'Tischkonfigurator', kind:'anfrage', origin:'QR-Code', fields:[x('Holzart', 'Nussbaum'), x('Größe', '180 × 90 cm'), x('Gestell', 'Stahl, schwarz')]},
    {id:'5', no:'M9014A', name:'Familie Sommer', email:'', phone:'0221 555123', created_at:t(9), unread:false, funnel:'Badplaner', kind:'anfrage', origin:'Facebook', fields:[x('Was planst du?', 'Gäste-WC'), x('Wann soll es losgehen?', 'In 3 bis 6 Monaten')]}]};
}
window.addEventListener('hashchange', function(){ location.reload(); });
load();
