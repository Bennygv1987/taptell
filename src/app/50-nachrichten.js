/* ================= Nachrichten an Kunden (supabase/nachrichten.sql) =================
   Admin schreibt eine Nachricht, sieht Popup und Mail so, wie der Kunde sie bekommt, und schickt sie erst danach ab.
   Popup: einmal je Login, im Stil von 15c-popups.js. Mail: über Resend (lead-notify, Aktion msg-send), Aufbau in _shared/client-mail.mjs (TTMsg).
   Popups erreichen nur Kunden mit eigenem Login. Verschicken tut nur der Server, jede Nachricht höchstens einmal je Adresse. */
/* Grafiken je Anlass. Für die Mail macht src/mail-grafiken.mjs daraus GIF und Standbild (assets/mail/msg-*), nach Änderungen neu ausführen */
function msgArt(k){
  if(k === 'swipe') return swipeArt();
  var ava = function(x, y){ return '<circle class="a" cx="' + x + '" cy="' + y + '" r="10"/><circle class="p" cx="' + x + '" cy="' + (y - 3) + '" r="3.500"/><path class="p" d="M' + (x - 6.5) + ' ' + (y + 6) + 'a6.500 5.500 0 0113 0a10 10 0 01-13 0z"/>'; };
  var star = function(x, y, r, c){ var q = r * .22; return '<g class="ms ' + c + '"><path class="p" d="M' + x + ' ' + (y - r) + 'L' + (x + q) + ' ' + (y - q) + 'L' + (x + r) + ' ' + y + 'L' + (x + q) + ' ' + (y + q) + 'L' + x + ' ' + (y + r) + 'L' + (x - q) + ' ' + (y + q) + 'L' + (x - r) + ' ' + y + 'L' + (x - q) + ' ' + (y - q) + 'z"/></g>'; };
  /* Zwei Eingänge werden abgehakt, beim dritten klingelt die Glocke */
  if(k === 'offen') return popArt('g-m1', '<g class="g1"><rect class="w" x="80" y="12" width="160" height="136" rx="18" filter="url(#popS)"/>' + [40, 80, 120].map(function(y){ return ava(104, y) + '<path class="l d" d="M126 ' + (y - 4) + 'h46"/><path class="l" d="M126 ' + (y + 7) + 'h30"/><circle class="mo" cx="214" cy="' + y + '" r="8.500"/>'; }).join('') + '</g>'
    + [40, 80].map(function(y, i){ return '<g class="mk k' + (i + 1) + '"><circle class="kb" cx="214" cy="' + y + '" r="10"/><path class="kh" d="M209.500 ' + y + 'l3.200 3.200 6-6.400"/></g>'; }).join('')
    + '<g class="gb"><circle class="kb" cx="236" cy="122" r="23" filter="url(#popS)"/><g class="mb"><path class="kh" d="M227 127.500c2-2 2.500-4 2.500-8a6.500 6.500 0 0113 0c0 4 .5 6 2.500 8zM233.500 131.500a2.700 2.700 0 005 0"/></g></g>');
  /* Im Dashboard ist noch ein Platz frei, die neue Kachel setzt sich hinein */
  if(k === 'neu') return popArt('g-m2', '<g class="g1"><rect class="w" x="70" y="10" width="180" height="140" rx="18" filter="url(#popS)"/><path class="l d" d="M90 32h52"/><circle class="a" cx="228" cy="32" r="7"/>'
    + [[86, 50], [138, 50], [190, 50], [86, 98], [190, 98]].map(function(p){ return '<rect class="mt" x="' + p[0] + '" y="' + p[1] + '" width="44" height="38" rx="10"/>'; }).join('') + '<rect class="mv" x="139" y="99" width="42" height="36" rx="9"/></g>'
    + '<g class="gc"><rect class="kb" x="132" y="92" width="56" height="50" rx="14" filter="url(#popS)"/><path class="kk" d="M160 104.500l3.300 9.200 9.200 3.300-9.200 3.300-3.300 9.200-3.300-9.200-9.200-3.300 9.200-3.300z"/></g>' + star(270, 40, 11, 's1') + star(50, 62, 8, 's2') + star(268, 116, 7, 's3'));
  /* Umschlag, der Brief schiebt sich heraus */
  if(k === 'info') return popArt('g-m3', '<g class="g1"><path class="mt2" d="M88 82l64-47q8-6 16 0l64 47v20H88z"/></g><g class="gc"><rect class="w" x="104" y="16" width="112" height="108" rx="13" filter="url(#popS)"/><path class="l d" d="M122 38h50"/><path class="l" d="M122 54h76M122 68h76"/></g>'
    + '<g class="g2"><path class="w" d="M86 84q0-6 5-3l60 38q9 6 18 0l60-38q5-3 5 3v54q0 16-16 16h-116q-16 0-16-16z" filter="url(#popS)"/></g><g class="gb"><circle class="kb" cx="232" cy="78" r="21" filter="url(#popS)"/><circle class="kk" cx="232" cy="69.500" r="2.300"/><path class="kh" d="M232 77v9.500"/></g>');
  /* Kalender mit markiertem Tag, der Zeiger läuft einmal herum */
  if(k === 'termin') return popArt('g-m4', '<g class="g1"><rect class="w" x="96" y="18" width="128" height="130" rx="18" filter="url(#popS)"/><path class="a" d="M96 52V36q0-18 18-18h92q18 0 18 18v16z"/><path class="mr" d="M128 11v14M192 11v14"/>'
    + [0, 1, 2].map(function(r){ return [0, 1, 2, 3].map(function(c){ return '<rect class="mt" x="' + (112 + c * 26) + '" y="' + (66 + r * 25) + '" width="18" height="16" rx="5"/>'; }).join(''); }).join('') + '</g>'
    + '<g class="gc"><rect class="p" x="162" y="89" width="22" height="20" rx="6.500"/></g><g class="gb"><circle class="kb" cx="224" cy="126" r="24" filter="url(#popS)"/><path class="kh" d="M224 126l7 4"/><g class="mz"><path class="kh" d="M224 126v-13"/></g></g>');
  /* Balken wachsen, am Ende kommt das Herz */
  if(k === 'lob') return popArt('g-m5', '<g class="g1"><rect class="w" x="76" y="14" width="168" height="134" rx="18" filter="url(#popS)"/><path class="l d" d="M96 38h44"/><path class="mn" d="M96 130h128"/></g>'
    + [[100, 24], [130, 38], [160, 54], [190, 74]].map(function(b, i){ return '<g class="mh2 h' + i + '"><rect class="' + (i === 3 ? 'p' : 'a') + '" x="' + b[0] + '" y="' + (126 - b[1]) + '" width="22" height="' + b[1] + '" rx="7"/></g>'; }).join('')
    + '<g class="gb"><circle class="kb" cx="238" cy="46" r="24" filter="url(#popS)"/><g class="mb"><path class="kk" d="M238 57.500c-6.500-4.600-11-8.500-11-13.600a6 6 0 0111-3.300 6 6 0 0111 3.300c0 5.100-4.500 9-11 13.600z"/></g></g>');
  /* Grußkarte, dahinter zwei ruhige Feuerwerke */
  var burst = function(x, y, r, n, c){ var h = ''; for(var i = 0; i < n; i++){ var a = i / n * Math.PI * 2 - Math.PI / 2, p = function(q){ return (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); }; h += '<path class="' + (i % 2 ? 'u2' : 'u1') + '" d="M' + p(r * .38) + 'L' + p(r * (i % 2 ? .78 : 1)) + '"/>'; } return '<g class="mu ' + c + '">' + h + '</g>'; };
  return popArt('g-m6', burst(76, 52, 38, 12, 'f1') + burst(250, 42, 30, 12, 'f2') + '<g class="g1"><rect class="mt2" x="118" y="24" width="98" height="122" rx="14" transform="rotate(6 167 85)"/></g><g class="gc"><rect class="w" x="106" y="22" width="104" height="126" rx="15" filter="url(#popS)"/><path class="p" d="M158 77c-10-7-17-13-17-21a9 9 0 0117-5 9 9 0 0117 5c0 8-7 14-17 21z"/><path class="l d" d="M136 100h44"/><path class="l" d="M130 116h56"/></g>'
    + '<g class="gb"><circle class="kb" cx="212" cy="128" r="21" filter="url(#popS)"/><path class="kk" d="M212 116l3.200 8.800 8.800 3.200-8.800 3.200-3.200 8.800-3.200-8.800-8.800-3.200 8.800-3.200z"/></g>');
}
/* TapTell Swipe (src/lead/swipe.js holt sich die Zeichnung über den Build): Eine Karte geht nach rechts, eine nach links, die nächste rückt nach.
   done: Die Karten legen sich ordentlich auf einen Stapel, der Haken zeichnet sich, daneben dampft ein Kaffee */
function swipeArt(done){
  var card = function(x, y){ return '<rect class="w" x="' + x + '" y="' + y + '" width="92" height="118" rx="17" filter="url(#popS)"/><circle class="a" cx="' + (x + 46) + '" cy="' + (y + 31) + '" r="16"/><circle class="p" cx="' + (x + 46) + '" cy="' + (y + 26.5) + '" r="5.500"/><path class="p" d="M' + (x + 35.5) + ' ' + (y + 40.5) + 'a10.500 8.500 0 0121 0a16 16 0 01-21 0z"/><path class="l d" d="M' + (x + 26) + ' ' + (y + 64) + 'h40"/><path class="l" d="M' + (x + 18) + ' ' + (y + 81) + 'h56M' + (x + 18) + ' ' + (y + 96) + 'h34"/>'; };
  if(!done) return popArt('g-m7', '<g class="sc">' + card(114, 20) + '</g><g class="sl">' + card(114, 20) + '<g class="mk k2"><circle class="sx" cx="120" cy="28" r="15" filter="url(#popS)"/><path class="sy" d="M115 23l10 10M125 23l-10 10"/></g></g>'
    + '<g class="sr">' + card(114, 20) + '<g class="mk k1"><circle class="kb" cx="200" cy="28" r="17" filter="url(#popS)"/><path class="kh" d="M192.500 28.500l5.200 5.200 10-10.400"/></g></g>');
  var star = function(x, y, r, c){ var q = r * .22; return '<g class="ms ' + c + '"><path class="p" d="M' + x + ' ' + (y - r) + 'L' + (x + q) + ' ' + (y - q) + 'L' + (x + r) + ' ' + y + 'L' + (x + q) + ' ' + (y + q) + 'L' + x + ' ' + (y + r) + 'L' + (x - q) + ' ' + (y + q) + 'L' + (x - r) + ' ' + y + 'L' + (x - q) + ' ' + (y - q) + 'z"/></g>'; };
  return popArt('g-done', '<g class="d1">' + card(82, 22) + '</g><g class="d2">' + card(82, 22) + '</g><g class="d3">' + card(82, 22) + '</g>'
    + '<g class="gb"><circle class="kb" cx="128" cy="84" r="30" filter="url(#popS)"/><path class="kh gk" pathLength="1" d="M115 85l9 9 17.500-18.500"/></g>'
    + '<g class="dc"><ellipse class="mt2" cx="234" cy="143" rx="38" ry="6"/><path class="dh" d="M259 106h5a9.500 9.500 0 010 19h-8"/><path class="w" d="M206 98h56v17a25 25 0 01-25 25h-6a25 25 0 01-25-25z" filter="url(#popS)"/><ellipse class="a" cx="234" cy="98" rx="28" ry="7.500"/><ellipse class="p" cx="234" cy="99" rx="21.500" ry="4.800"/></g>'
    + '<g class="dv"><path class="dw w1" d="M225 84c-5-6 5-10 0-17"/><path class="dw w2" d="M235 80c-5-6 5-10 0-17"/><path class="dw w3" d="M245 84c-5-6 5-10 0-17"/></g>' + star(54, 40, 10, 's1') + star(276, 52, 9, 's2') + star(190, 22, 7, 's3'));
}

/* ---- Inhalt eines Popups, für Kunde und Vorschau gleich ---- */
/* Eigene Kennungen je Zeichnung: Teilt sie sich Schatten mit einer ausgeblendeten Vorschau, verschwinden ihre Flächen */
var MSG_ID = 0;
function msgIds(h){ MSG_ID++; return h.replace(/(id="|url\(#)(pop\w*)/g, '$1$2-' + MSG_ID); }
function msgBody(k, c, v){
  var f = function(s){ return esc(TTMsg.msgFill(s, v)); };
  return msgIds(msgArt(k)) + '<h2>' + f(c.title) + '</h2>' + String(c.text || '').split(/\n+/).map(function(p){ return '<p>' + f(p) + '</p>'; }).join('')
    + (c.points && c.points.length ? '<ul>' + c.points.map(function(p){ return '<li>' + I('check', 16) + '<span>' + f(p) + '</span></li>'; }).join('') + '</ul>' : '');
}
function msgFoot(c, v){ return c.go ? '<button class="btn" data-close>Schließen</button><button class="btn pri" data-ok>' + esc(TTMsg.msgFill(c.btn, v)) + '</button>' : '<button class="btn pri" data-close>Verstanden</button>'; }
function msgGo(c){
  if(c.go === 'url'){ if(TTMsg.msgUrl(c.url)) window.open(c.url, '_blank', 'noopener'); }
  else if(c.go === 'push') openPush();
  /* Eigener Schlüssel für einen Tag, zurück geht es mit dem Knopf am Ende des Stapels */
  else if(c.go === 'swipe'){ if(!REMOTE) location.href = '/swipe.html#demo'; else sb.rpc('swipe_mine', {p_bw:!!c.bw}).then(function(r){ if(r.error || !r.data) return go('contacts'); location.href = '/swipe#' + r.data + '.d'; }, function(){ go('contacts'); }); }
  else if(c.go === 'contacts'){ var fs = visibleFunnels(), l = visibleLeads().some(function(x){ return x.status === 'neu' && !isFb(x) && !isBw(x); }); go(!l && fs.some(isBwF) || !fs.some(isCtF) && fs.some(isBwF) ? 'bewerber' : 'contacts'); }
  else if(c.go) go(c.go);
}
function msgPop(k, c, v, opt){
  opt = opt || {}; var hit = false;
  return modal({title:TTMsg.msgFill(c.title, v), size:'bwpm msgm', body:msgBody(k, c, v), foot:msgFoot(c, v),
    onOpen:function(el, close){ el.classList.add('bwpg'); var b = el.querySelector('[data-ok]'); if(b) b.onclick = function(){ hit = true; close(); if(!opt.preview) msgGo(c); }; },
    onClose:function(){ if(opt.done) opt.done(hit); }});
}
/* Offene Anfragen und Bewerbungen eines Kunden, gleiche Zählung wie openOf in lead-notify */
function msgOpenOf(cid){
  var ids = {}, n = {a:0, b:0}; db.funnels.forEach(function(f){ if(f.clientId === cid && f.shared !== false && !isFbF(f)) ids[f.id] = isBwF(f) ? 'b' : 'a'; });
  db.leads.forEach(function(l){ if(ids[l.funnelId] && !l.test && (l.status || 'neu') === 'neu') n[ids[l.funnelId]]++; });
  return n;
}
function msgVars(c, x){ return {kunde:c ? c.name : '', anrede:c ? realAdmin() ? TTMsg.msgSalute(c, {mail:msgMails(c)[0]}) : hiMine() : '', offen:c ? TTMsg.msgOpen(TTMsg.msgCount(msgOpenOf(c.id), x)) : ''}; }

/* ---- Anrede je Kunde (clients.data.hi, Regeln in TTMsg.msgSalute): im Dashboard und in Nachrichten. Ein Zugang gehört einer Person oder einem ganzen Team ---- */
function hiMine(){ var c = clientById(myClientId()), u = S.user || {}; return c ? TTMsg.msgSalute(c, {own:S.as ? ((db.users || []).filter(function(x){ return x.clientId === c.id && x.role !== 'admin'; })[0] || {}).name : u.name}) : String(u.name || '').split(' ')[0]; }
function hiRow(c){ return '<div class="crow cfr"><div style="flex:1;min-width:0"><b>' + esc(TTMsg.msgSalute(c, {mail:msgMails(c)[0]})) + '</b><div class="sub">So spricht TapTell den Kunden im Dashboard und in Nachrichten an.</div></div><button type="button" class="btn sm" data-hied>' + I('edit', 13) + 'Ändern</button></div>'; }
function hiEdit(c, after){
  var h = Object.assign({}, c.data && c.data.hi), auto = TTMsg.msgSalute({name:c.name, data:{person:c.data && c.data.person}}, {mail:msgMails(c)[0]}), k = h.k || (/^Team /.test(auto) ? 't' : 'p');
  var ph = function(){ return TTMsg.msgSalute({name:c.name, data:{person:c.data && c.data.person, hi:{k:k}}}, {own:(msgLogins(c)[0] || {}).name}); };
  modal({title:'Anrede für ' + c.name, sub:'Gilt für die Begrüßung im Dashboard und in Nachrichten.', size:'sm', body:'<div class="fld"><label>Wer nutzt den Zugang?</label><div class="seg useg" role="group" aria-label="Wer nutzt den Zugang?">' + [['p', 'Eine Person'], ['t', 'Ganzes Team']].map(function(x){ return '<button type="button" data-hk="' + x[0] + '" class="' + (k === x[0] ? 'on' : '') + '" aria-pressed="' + (k === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div><div class="fld"><label for="hin">Anrede</label><input class="inp" id="hin" maxlength="60" autocomplete="off" value="' + esc(h.n || '') + '"><p class="hint" id="hip"></p></div>',
    foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-ok>Speichern</button>',
    onOpen:function(el, close){
      var i = el.querySelector('#hin'), show = function(){ i.placeholder = ph(); el.querySelector('#hip').textContent = 'Im Dashboard steht dann „Hallo, ' + (i.value.trim() || ph()) + '“.'; };
      show(); i.oninput = show;
      el.addEventListener('click', function(e){ var b = e.target.closest('[data-hk]'); if(!b) return; k = b.dataset.hk; $$('[data-hk]', el).forEach(function(x){ x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); show(); });
      el.querySelector('[data-ok]').onclick = function(){ c.data = c.data || {}; c.data.hi = {k:k, n:i.value.replace(/\s+/g, ' ').trim()}; save(); close(); toast('Anrede gespeichert'); if(after) after(); };
    }});
}

/* ---- Beim Kunden: eine Nachricht je Besuch, nie über ein offenes Fenster ---- */
var MSGC = {at:0, m:null, seen:{}};
function msgDemoMine(){ var u = S.user; return (db.msgs || []).filter(function(m){ return m.popup && !m.stopped && m.until > Date.now() && m.to.indexOf(u.clientId) >= 0 && !(m.seen || []).some(function(s){ return s.u === u.id; }); }); }
async function msgCheck(){
  if(!S.user || realAdmin() || S.as || S.needPw || MSGC.m || Date.now() - MSGC.at < 6e5) return;
  MSGC.at = Date.now(); var L;
  try{ if(REMOTE){ var r = await sb.rpc('msg_mine'); if(r.error) return; L = r.data || []; } else L = msgDemoMine(); }catch(e){ return; }
  var me = clientById(myClientId());
  /* „Offene Eingänge“ kommt nur, solange wirklich etwas offen ist */
  var m = L.filter(function(x){ return !MSGC.seen[x.id] && TTMsg.MSG_KINDS[x.kind] && (!TTMsg.msgNeedsOpen(x.kind, x.content) || msgVars(me, x.content).offen); })[0];
  if(!m) return; var v = msgVars(me, m.content);
  if($('.mbg') || $('.drw') || hiNeed() || S.view === 'editor' || document.hidden){ MSGC.at = Date.now() - 54e4; return; } /* gerade ungünstig: in einer Minute wieder */
  MSGC.m = msgPop(m.kind, m.content, v, {done:function(hit){
    MSGC.m = null; MSGC.seen[m.id] = 1;
    if(REMOTE) sb.rpc('msg_seen', {p_id:m.id, p_click:hit}).then(function(){}, function(){});
    else { (m.seen = m.seen || []).push({u:S.user.id, c:S.user.clientId, at:Date.now(), hit:hit}); save(); }
  }});
}
setInterval(function(){ if(!document.hidden) msgCheck(); }, 2e4);

/* ---- Admin: Nachricht schreiben ---- */
var MSG = {d:null, tab:'popup', rows:null, err:'', busy:false};
function msgReply(){ try{ return localStorage.getItem('tt-msg-re') || S.user.email; }catch(e){ return S.user.email; } }
function msgNew(k, c){
  var K = TTMsg.MSG_KINDS[k]; c = c || K;
  return {id:null, k:k, c:{hi:c.hi == null ? 'Hallo {{anrede}},' : c.hi, title:c.title, text:c.text, points:(c.points || []).slice(), btn:c.btn || '', go:c.go || '', url:c.url || '', bw:!!c.bw, subject:c.subject || K.subject, more:c.more || ''}, to:{}, popup:true, mail:true, days:14};
}
function msgKey(){ return self.crypto && crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function(){ return (Math.random() * 16 | 0).toString(16); }); }
function msgClients(){ return (db.clients || []).slice().sort(function(a, b){ return a.name.localeCompare(b.name, 'de'); }); }
function msgMails(c){ var m = String(c.contact || '').split(/[\s,;]+/).filter(function(x){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x); }); return m.length ? m : msgLogins(c).map(function(u){ return u.email; }); }
function msgLogins(c){ return (db.users || []).filter(function(u){ return u.clientId === c.id && u.role !== 'admin'; }); }
/* Wen die Nachricht mit den jetzigen Einstellungen erreicht */
function msgReach(){
  var d = MSG.d, need = TTMsg.msgNeedsOpen(d.k, d.c), r = {pop:[], mail:[], none:[], idle:[]};
  msgClients().forEach(function(c){
    if(!d.to[c.id]) return;
    if(need && !msgVars(c, d.c).offen) return r.idle.push(c);
    var p = d.popup && msgLogins(c).length, m = d.mail && msgMails(c).length;
    if(p) r.pop.push(c); if(m) r.mail.push(c); if(!p && !m) r.none.push(c);
  });
  return r;
}
function msgSample(){ var r = msgReach(), c = r.pop[0] || r.mail[0] || msgClients().filter(function(x){ return MSG.d.to[x.id]; })[0], v = msgVars(c, MSG.d.c); if(!c){ v.kunde = 'Musterbetrieb'; v.anrede = 'Team Muster'; } if(!v.offen) v.offen = TTMsg.msgOpen({a:3}); return {c:c, v:v}; }
/* Leere Felder zeigen in der Vorschau, was hineingehört */
function msgShow(){ var d = MSG.d, c = Object.assign({}, d.c, {points:d.c.points.filter(function(p){ return p.trim(); })}); c.title = c.title.trim() || 'Überschrift'; c.text = c.text.trim() || TTMsg.MSG_KINDS[d.k].ph || 'Text'; if(c.go && !c.btn.trim()) c.btn = 'Ansehen'; return c; }
function msgMailHtml(){ var d = MSG.d, s = msgSample(); return TTMsg.clientMail({kind:d.k, content:msgShow(), vars:s.v, origin:location.origin, unsub:d.k === 'termin' ? '' : '#'}); }
function msgPrev(still){
  var d = MSG.d, s = msgSample(), c = msgShow(), ways = [['popup', 'Popup'], ['mail', 'E-Mail']].filter(function(x){ return d[x[0]]; });
  if(ways.length && !ways.some(function(x){ return x[0] === MSG.tab; })) MSG.tab = ways[0][0];
  var mail = MSG.tab === 'mail';
  var top = '<div class="msgpt"><div class="seg cseg" role="group" aria-label="Vorschau">' + ways.map(function(x){ return '<button type="button" data-mtab="' + x[0] + '" class="' + (MSG.tab === x[0] ? 'on' : '') + '" aria-pressed="' + (MSG.tab === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div><span>' + (s.c ? 'Wie bei ' + esc(s.c.name) : 'Beispiel') + '</span></div>';
  if(mail){ var m = msgMailHtml(); return top + '<div class="msgml"><div class="msgsu"><b>' + esc(m.subject || 'Betreff') + '</b><small>TapTell &lt;anfragen@taptell.de&gt;</small></div><iframe title="Vorschau der E-Mail" sandbox="allow-same-origin" srcdoc="' + esc(m.html.replace(/(\/msg-\w+)\.gif/g, still ? '$1.png' : '$1.gif?' + (++MSG_ID))) + '"></iframe></div>'; }
  return top + '<div class="msgst' + (still ? ' still' : '') + '"><div class="modal bwpm msgm" inert><div class="mb">' + msgBody(d.k, c, s.v) + '</div><div class="mf">' + msgFoot(c, s.v) + '</div></div></div>';
}
/* Mail-Vorschau so hoch wie ihr Inhalt */
function msgFit(box){ $$('.msgml iframe', box || document).forEach(function(f){ var fit = function(){ try{ f.style.height = f.contentDocument.documentElement.scrollHeight + 'px'; }catch(e){} }; f.onload = function(){ fit(); setTimeout(fit, 400); }; }); }
function msgPaint(still){ $$('.msgpv').forEach(function(b){ b.innerHTML = msgPrev(still); }); msgFit(); }
function msgSum(){
  var r = msgReach(), d = MSG.d, n = function(a, w){ return a.length + ' ' + (a.length === 1 ? 'Kunde' : 'Kunden') + ' ' + w; }, t = [];
  if(!Object.keys(d.to).some(function(k){ return d.to[k]; })) return '<span>Noch niemand ausgewählt.</span>';
  if(d.popup) t.push(n(r.pop, 'per Popup')); if(d.mail) t.push(n(r.mail, 'per E-Mail'));
  return '<b>' + (t.join(', ') || 'Popup oder E-Mail auswählen') + '</b>' + (r.idle.length ? '<span>' + esc(r.idle.map(function(c){ return c.name; }).join(', ')) + ': nichts offen, wird ausgelassen.</span>' : '') + (r.none.length ? '<span class="warn">' + esc(r.none.map(function(c){ return c.name; }).join(', ')) + ': so nicht erreichbar.</span>' : '');
}
function msgRows(){
  return msgClients().map(function(c){
    var L = msgLogins(c).length, m = msgMails(c), o = msgVars(c, MSG.d.c).offen, how = [L ? 'Popup' : '', m.length ? 'E-Mail an ' + m.join(', ') : ''].filter(Boolean).join(' · ');
    return '<div class="msgc' + (how ? '' : ' off') + '"><label><input type="checkbox" data-mto="' + esc(c.id) + '"' + (MSG.d.to[c.id] ? ' checked' : '') + (how ? '' : ' disabled') + '><i aria-hidden="true">' + I('check', 12) + '</i><span><b>' + esc(c.name) + '</b><small>' + esc(how || 'Kein Login und keine E-Mail-Adresse') + (how && !L ? ' · kein Login, daher kein Popup' : '') + '</small></span></label>' + (how ? '<button type="button" class="btn sm ghost msghe" data-mhi="' + esc(c.id) + '" title="Anrede ändern" aria-label="Anrede für ' + esc(c.name) + ' ändern, jetzt ' + esc(msgVars(c).anrede) + '">' + esc(msgVars(c).anrede) + I('edit', 13) + '</button>' : '')
      + (how ? o ? '<em>' + esc(o) + '</em>' : '' : '<button type="button" class="btn sm" data-a="openClient" data-id="' + esc(c.id) + '">Eintragen</button>') + '</div>';
  }).join('') || '<p class="hint">Noch keine Kunden angelegt.</p>';
}
function msgForm(){
  var d = MSG.d, c = d.c, K = TTMsg.MSG_KINDS, inp = function(k, l, max, ph){ return '<div class="fld"><label for="mf-' + k + '">' + l + '</label><input class="inp" id="mf-' + k + '" data-mf="' + k + '" maxlength="' + max + '" value="' + esc(c[k]) + '" placeholder="' + esc(ph || '') + '"></div>'; };
  return '<section><h2>Worum geht es?</h2><div class="msgk" role="group" aria-label="Anlass">' + Object.keys(K).map(function(k){ return '<button type="button" data-mk="' + k + '" class="' + (d.k === k ? 'on' : '') + '" aria-pressed="' + (d.k === k) + '">' + I(K[k].icon, 18) + '<span>' + K[k].name + '</span></button>'; }).join('') + '</div></section>'
    + '<section><h2>Wie soll es ankommen?</h2><div class="msgk w3" role="group" aria-label="Versand">' + [['11', 'layers', 'Popup und E-Mail'], ['10', 'sparkles', 'Nur Popup'], ['01', 'mail', 'Nur E-Mail']].map(function(x){ var on = x[0] === (d.popup ? '1' : '0') + (d.mail ? '1' : '0'); return '<button type="button" data-mway="' + x[0] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + I(x[1], 18) + '<span>' + x[2] + '</span></button>'; }).join('') + '</div></section>'
    + '<section><div class="msgh"><h2>An wen?</h2><div>' + [['all', 'Alle'], ['open', 'Mit offenen Eingängen'], ['no', 'Keine']].map(function(x){ return '<button type="button" class="btn sm ghost" data-mall="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div><div class="msgcl">' + msgRows() + '</div></section>'
    + (c.go === 'swipe' ? '<section><h2>TapTell Swipe</h2><p class="hint msgsw">Der Link öffnet alle offenen Anfragen als Kartenstapel, ohne Login. Er zeigt immer den aktuellen Stand, auch was nach dem Senden noch reinkommt, und gilt 30 Tage. Wer ihn hat, sieht Namen und Kontaktdaten.</p><label class="tgl"><span><b>Auch Bewerbungen</b><small>Nur einschalten, wenn alle Empfänger Bewerbungen sehen dürfen.</small></span><input type="checkbox" data-mbw' + (c.bw ? ' checked' : '') + '><span class="sw"></span></label><div class="msgbt"><a class="btn" href="/swipe' + (REMOTE ? '' : '.html') + '#demo" target="_blank" rel="noopener">' + I('play', 14) + 'Ausprobieren</a><button type="button" class="btn" data-a="msgSwipe">' + I('link', 14) + 'Link kopieren</button></div></section>' : '')
    + '<section><h2>Inhalt</h2>' + inp('title', 'Überschrift', 80) + '<div class="fld"><label for="mf-text">Text</label><textarea class="inp" id="mf-text" data-mf="text" rows="3" maxlength="600" placeholder="' + esc(K[d.k].ph || '') + '">' + esc(c.text) + '</textarea>'
      + '<div class="msgph"><span>Einfügen:</span>' + [['kunde', 'Name des Betriebs'], ['anrede', 'Anrede'], ['offen', 'Offene Eingänge']].map(function(p){ return '<button type="button" class="varbtn" data-mph="{{' + p[0] + '}}">' + p[1] + '</button>'; }).join('') + '</div></div>'
      + '<div class="fld"><label>Punkte <span class="hint" style="margin:0">optional, höchstens drei</span></label><div class="msgp">' + [0, 1, 2].map(function(i){ return '<input class="inp" data-mp="' + i + '" maxlength="120" aria-label="Punkt ' + (i + 1) + '" value="' + esc(c.points[i] || '') + '" placeholder="Punkt ' + (i + 1) + '">'; }).join('') + '</div></div>'
      + '<div class="row2"><div class="fld"><label for="mf-go">Knopf führt zu</label><select class="inp" id="mf-go" data-mf="go">' + TTMsg.MSG_GO.map(function(g){ return '<option value="' + g[0] + '"' + (c.go === g[0] ? ' selected' : '') + '>' + g[1] + '</option>'; }).join('') + '</select></div>' + (c.go ? inp('btn', 'Text auf dem Knopf', 28, 'Ansehen') : '') + '</div>' + (c.go === 'url' ? inp('url', 'Link', 500, 'https://') : '') + '</section>'
    + (d.popup ? '<section><h2>Popup</h2><div class="fld"><label for="mf-days">Erscheint höchstens</label><select class="inp" id="mf-days" data-mdays>' + [[3, '3 Tage lang'], [7, '7 Tage lang'], [14, '14 Tage lang'], [30, '30 Tage lang']].map(function(x){ return '<option value="' + x[0] + '"' + (d.days === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select><p class="hint">Jeder Login sieht es genau einmal, beim nächsten Öffnen des Dashboards.</p></div></section>' : '')
    + (d.mail ? '<section><h2>E-Mail</h2>' + inp('subject', 'Betreff', 120) + inp('hi', 'Begrüßung', 80, 'Ohne Begrüßung') + '<p class="hint msghi">{{anrede}} ist die Anrede des jeweiligen Kunden, zum Beispiel „Team Muster“. Du kannst hier auch einfach deinen eigenen Text schreiben.</p>' + '<div class="fld"><label for="mf-more">Mehr Text, nur in der E-Mail <span class="hint" style="margin:0">optional</span></label><textarea class="inp" id="mf-more" data-mf="more" rows="5" maxlength="6000" placeholder="Absätze mit einer Leerzeile trennen, **fett** mit zwei Sternchen, Links einfach einfügen.">' + esc(c.more) + '</textarea></div><div class="fld"><label for="mf-re">Antworten gehen an</label><input class="inp" id="mf-re" type="email" data-mre value="' + esc(msgReply()) + '"></div></section>' : '');
}
function viewMessages(){
  if(!MSG.d) MSG.d = msgNew('offen');
  return '<div class="page v3 msgpg"><div class="ph"><div><h1>Nachrichten</h1><p>Popup im Dashboard und E-Mail an deine Kunden.</p></div></div>' + pgTabs('customers')
    + '<div class="msgg"><div><form class="msgf" id="msgf" onsubmit="return false">' + msgForm() + '</form><div class="msgb"><div class="msgsum" id="msgsum" aria-live="polite">' + msgSum() + '</div><div class="msgbt"><button class="btn" data-a="msgTest">Testmail an mich</button><button class="btn pri" data-a="msgLook">Ansehen und senden</button></div></div></div>'
    + '<aside class="msgpv" aria-label="Vorschau">' + msgPrev() + '</aside></div><section class="msgl"><h2>Gesendet</h2><div id="msgl">' + msgList() + '</div></section></div>';
}
/* Aus dem Kundenfenster: ein angefangener Text bleibt, nur der Empfänger wird gesetzt */
function msgTo(id){ if(!MSG.d) MSG.d = msgNew('offen'); MSG.d.to = {}; MSG.d.to[id] = 1; go('messages'); }
function msgMount(){ msgFit(); msgLoad(); }
function msgRe(){ var f = $('#msgf'); if(f) f.innerHTML = msgForm(); msgSync(); }
function msgSync(still){ var s = $('#msgsum'); if(s) s.innerHTML = msgSum(); msgPaint(still); }

/* ---- Senden: erst Vorschau und Empfänger, dann der Knopf ---- */
function msgPayload(){ var d = MSG.d; d.id = d.id || msgKey(); return {id:d.id, kind:d.k, content:TTMsg.msgClean(d.c), popup:d.popup, mail:d.mail, days:d.days, reply:msgReply(), clients:Object.keys(d.to).filter(function(k){ return d.to[k]; })}; }
function msgBad(mailOnly){ var d = MSG.d, c = TTMsg.msgClean(d.c); if(d.c.go === 'url' && !c.url) return 'Der Link muss mit https:// beginnen'; return TTMsg.msgError(d.k, c, !mailOnly && d.popup, mailOnly || d.mail); }
async function msgCall(body){ var r = await sb.functions.invoke('lead-notify', {body:body}); if(r.error) throw new Error(r.error.message || 'Server nicht erreichbar'); if(r.data && r.data.error) throw new Error(r.data.error); return r.data || {}; }
function msgLook(){
  var bad = msgBad(); if(bad) return toast(bad);
  var r = msgReach(); if(!r.pop.length && !r.mail.length) return toast(Object.keys(MSG.d.to).some(function(k){ return MSG.d.to[k]; }) ? 'So erreicht die Nachricht niemanden' : 'Bitte mindestens einen Kunden auswählen');
  MSG.tab = MSG.d.popup && r.pop.length ? 'popup' : 'mail';
  var names = function(a){ return a.map(function(c){ return esc(c.name); }).join(', '); };
  modal({title:'Ansehen und senden', sub:'Nach dem Senden lässt sich eine E-Mail nicht zurückholen.', size:'msgsd', body:'<div class="msgpv">' + msgPrev() + '</div><dl class="msgdl">' + (r.pop.length ? '<div><dt>Popup</dt><dd>' + names(r.pop) + '</dd></div>' : '') + (r.mail.length ? '<div><dt>E-Mail</dt><dd>' + r.mail.map(function(c){ return esc(c.name) + ' <small>' + esc(msgMails(c).join(', ')) + '</small>'; }).join('<br>') + '</dd></div>' : '') + (r.idle.concat(r.none).length ? '<div><dt>Ausgelassen</dt><dd>' + names(r.idle.concat(r.none)) + '</dd></div>' : '') + '</dl>',
    foot:'<button class="btn" data-close>Zurück</button><button class="btn pri" data-send>' + I('send', 14) + 'Jetzt senden</button>',
    onOpen:function(el, close){
      msgFit(el);
      el.querySelector('[data-send]').onclick = async function(){
        var b = this; if(b.disabled) return; b.disabled = true; b.textContent = 'Wird gesendet …';
        try{
          var p = msgPayload(), res;
          if(REMOTE) res = await msgCall(Object.assign({action:'msg-send'}, p));
          else { (db.msgs = db.msgs || []).unshift({id:p.id, kind:p.kind, content:p.content, popup:p.popup, mail:p.mail, until:Date.now() + p.days * 864e5, at:Date.now(), to:r.pop.concat(r.mail).map(function(c){ return c.id; }).filter(function(x, i, a){ return a.indexOf(x) === i; }), mails:r.mail.map(function(c){ return {c:c.id, email:msgMails(c)[0], status:'ok'}; }), seen:[]}); save(); res = {sent:r.mail.length, failed:0}; }
          MSG.d = msgNew(MSG.d.k); close(); render(); toast(res.failed ? res.failed + (res.failed === 1 ? ' E-Mail ging' : ' E-Mails gingen') + ' nicht raus. Details unter „Gesendet“.' : REMOTE ? 'Nachricht ist raus' : 'Demo: gespeichert, es geht keine echte Mail raus');
        }catch(e){ toast(e.message || 'Senden hat nicht geklappt'); b.disabled = false; b.innerHTML = I('send', 14) + 'Erneut versuchen'; msgLoad(); }
      };
    }});
}
async function msgTest(b){
  var bad = msgBad(true); if(bad) return toast(bad);
  if(!REMOTE) return toast('In der Demo gehen keine Mails raus');
  var s = msgSample(), d = MSG.d; b.disabled = true;
  try{ var r = await msgCall({action:'msg-test', kind:d.k, content:TTMsg.msgClean(d.c), reply:msgReply(), client_id:s.c && s.c.id}); toast('Testmail ist unterwegs an ' + r.to); }catch(e){ toast(e.message); }
  b.disabled = false;
}

/* ---- Gesendet: wer hat das Popup gesehen, welche Mail ging raus ---- */
async function msgLoad(){
  if(REMOTE){
    var r = await sb.from('client_msgs').select('*, client_msg_to(client_id), client_msg_mail(email, client_id, status, error), client_msg_seen(client_id, at, clicked)').order('sent_at', {ascending:false}).limit(40);
    MSG.err = r.error ? r.error.message : ''; if(!r.error) MSG.rows = r.data.map(function(m){ return {id:m.id, kind:m.kind, content:m.content, popup:m.popup, mail:m.mail, at:Date.parse(m.sent_at), until:Date.parse(m.until), stopped:!!m.stopped_at, to:m.client_msg_to.map(function(x){ return x.client_id; }), mails:m.client_msg_mail.map(function(x){ return {c:x.client_id, email:x.email, status:x.status, error:x.error}; }), seen:m.client_msg_seen.map(function(x){ return {c:x.client_id, at:Date.parse(x.at), hit:x.clicked}; })}; });
  } else MSG.rows = db.msgs || [];
  var b = $('#msgl'); if(b){ var open = $$('details[open]', b).map(function(d){ return d.dataset.id; }); b.innerHTML = msgList(); $$('details', b).forEach(function(d){ d.open = open.indexOf(d.dataset.id) >= 0; }); }
}
var MSG_ST = {ok:'Verschickt', offen:'Noch nicht verschickt', versucht:'Unklar, ob sie ankam', failed:'Nicht zugestellt', abgemeldet:'Möchte keine Mails mehr'};
function msgList(){
  if(MSG.err) return '<div class="hempty">' + I('info', 22) + '<b>Liste nicht erreichbar</b><span>' + esc(MSG.err) + '</span></div>';
  if(!MSG.rows) return '<div class="hempty"><span>Lädt …</span></div>';
  if(!MSG.rows.length) return '<div class="hempty">' + I('send', 22) + '<b>Noch nichts gesendet</b><span>Hier siehst du später, wer dein Popup geöffnet hat.</span></div>';
  return MSG.rows.map(function(m){
    var live = m.popup && !m.stopped && m.until > Date.now(), K = TTMsg.MSG_KINDS[m.kind] || TTMsg.MSG_KINDS.info, popTo = m.popup ? m.to.filter(function(id){ return (db.users || []).some(function(u){ return u.clientId === id; }) || m.seen.some(function(s){ return s.c === id; }); }) : [];
    var seen = popTo.filter(function(id){ return m.seen.some(function(s){ return s.c === id; }); }).length, ok = m.mails.filter(function(x){ return x.status === 'ok'; }).length, again = m.mails.some(function(x){ return x.status === 'failed' || x.status === 'offen'; });
    var t = [popTo.length ? 'Popup: ' + seen + ' von ' + popTo.length + ' gesehen' : '', m.mails.length ? 'E-Mail: ' + ok + ' von ' + m.mails.length + ' verschickt' : ''].filter(Boolean).join(' · ');
    return '<details data-id="' + esc(m.id) + '"><summary><span class="msgi">' + I(K.icon, 16) + '</span><span><b>' + esc(TTMsg.msgFill(m.content.title, {kunde:'Kunde', anrede:'Anrede', offen:'offene Eingänge'})) + '</b><small>' + fmtDT(m.at) + (t ? ' · ' + t : '') + '</small></span>' + (again ? '<span class="tag">Fehler</span>' : live ? '<span class="tag a">Aktiv</span>' : '') + I('chevDown', 16) + '</summary><div class="msgx"><ul>'
      + m.to.map(function(id){ var c = clientById(id), s = m.seen.filter(function(x){ return x.c === id; }).sort(function(a, b){ return a.at - b.at; })[0], ml = m.mails.filter(function(x){ return x.c === id; });
        return '<li><b>' + esc(c ? c.name : 'Gelöschter Kunde') + '</b>' + (popTo.indexOf(id) >= 0 ? '<span>Popup: ' + (s ? 'gesehen ' + fmtDT(s.at) + (s.hit ? ', Knopf geklickt' : '') : 'noch nicht gesehen') + '</span>' : '') + ml.map(function(x){ return '<span>' + esc(x.email) + ': ' + (MSG_ST[x.status] || x.status) + (x.error ? ' (' + esc(x.error) + ')' : '') + '</span>'; }).join('') + '</li>'; }).join('')
      + '</ul><div class="msgbt"><button class="btn sm" data-a="msgUse" data-id="' + esc(m.id) + '">' + I('copy', 13) + 'Als Vorlage nutzen</button>' + (again && REMOTE ? '<button class="btn sm" data-a="msgAgain" data-id="' + esc(m.id) + '">' + I('refresh', 13) + 'Fehlende Mails senden</button>' : '') + (live ? '<button class="btn sm" data-a="msgStop" data-id="' + esc(m.id) + '">' + I('x', 13) + 'Popup zurückziehen</button>' : '') + (m.content.go === 'swipe' && m.mail && !m.locked && m.at > Date.now() - 30 * 864e5 ? '<button class="btn sm" data-a="msgLock" data-id="' + esc(m.id) + '">' + I('lock', 13) + 'Links sperren</button>' : '') + '</div></div></details>';
  }).join('');
}
function msgOne(el){ return (MSG.rows || []).filter(function(m){ return m.id === el.getAttribute('data-id'); })[0]; }
function msgUse(el){ var m = msgOne(el); if(!m) return; MSG.d = msgNew(m.kind, m.content); MSG.d.popup = m.popup; MSG.d.mail = m.mail; render(); var b = lbkBoxOf($('.msgpg')); if(b) b.scrollTop = 0; window.scrollTo(0, 0); toast('Übernommen. Jetzt noch die Empfänger wählen.'); }
function lbkBoxOf(e){ while(e && e !== document.body){ if(/auto|scroll/.test(getComputedStyle(e).overflowY)) return e; e = e.parentElement; } return null; }
function msgStop(el){ var m = msgOne(el); if(m) confirmBox('Popup zurückziehen?', 'Wer es noch nicht gesehen hat, bekommt es nicht mehr. Schon verschickte E-Mails bleiben.', 'Zurückziehen', async function(){ if(REMOTE){ var r = await sb.rpc('msg_stop', {p_id:m.id}); if(r.error) return toast(r.error.message); } else { m.stopped = true; save(); } toast('Popup zurückgezogen'); msgLoad(); }); }
/* Swipe-Links aus einer Mail gelten danach nicht mehr */
function msgLock(el){ var m = msgOne(el); if(m) confirmBox('Links sperren?', 'Die Swipe-Links aus dieser E-Mail öffnen danach nichts mehr. Was schon einsortiert ist, bleibt.', 'Sperren', async function(){ if(REMOTE){ var r = await sb.rpc('swipe_stop', {p_msg:m.id}); if(r.error) return toast(r.error.message); } m.locked = true; toast('Links gesperrt'); msgLoad(); }); }
/* Link zum Selbstverschicken, zum Beispiel per WhatsApp. Hat ein Kunde nur Testeingänge, öffnet der Link diese */
function msgSwipe(btn){
  var ids = Object.keys(MSG.d.to).filter(function(k){ return MSG.d.to[k]; }), c = ids.length === 1 && clientById(ids[0]); if(!c) return toast(ids.length ? 'Bitte nur einen Kunden auswählen, jeder Link gehört zu einem Betrieb' : 'Bitte erst einen Kunden auswählen');
  var bw = !!MSG.d.c.bw, fs = db.funnels.filter(function(f){ return f.clientId === c.id && f.shared !== false && !isFbF(f) && (bw || !isBwF(f)); }).map(function(f){ return f.id; });
  var open = db.leads.filter(function(l){ return fs.indexOf(l.funnelId) >= 0 && (l.status || 'neu') === 'neu'; }), test = open.length > 0 && open.every(function(l){ return l.test; });
  copyLink(btn, (REMOTE ? sb.rpc('swipe_new', {p_client:c.id, p_bw:bw, p_test:test}).then(function(r){ if(r.error) throw r.error; return r.data; }) : Promise.resolve('demo')).then(function(t){ return location.origin + '/swipe' + (REMOTE ? '' : '.html') + '#' + t; }),
    !REMOTE ? 'Demo: Testansicht kopiert.' : test ? 'Link kopiert. Er öffnet die Testeingänge von ' + c.name + '.' : 'Link für ' + c.name + ' kopiert, 30 Tage gültig.');
}
async function msgAgain(el){ el.disabled = true; try{ var r = await msgCall({action:'msg-send', id:el.getAttribute('data-id')}); toast(r.failed ? r.failed + ' weiter nicht zugestellt' : 'Fehlende Mails sind raus'); }catch(e){ toast(e.message); } msgLoad(); }

var msgT = null;
document.addEventListener('click', function(e){
  var x = e.target.closest && e.target.closest('[data-mk],[data-mway],[data-mhi],[data-mall],[data-mph],[data-mtab]'); if(!x || !MSG.d) return;
  if(x.dataset.mtab){ MSG.tab = x.dataset.mtab; msgPaint(); var f = $$('[data-mtab="' + MSG.tab + '"]').pop(); if(f) f.focus({preventScroll:true}); }
  else if(x.dataset.mk){
    var old = MSG.d, K = TTMsg.MSG_KINDS[old.k], n = msgNew(x.dataset.mk), ks = ['title', 'text', 'btn', 'go', 'subject', 'url', 'more'];
    n.c.bw = old.c.bw;
    /* Eigene Texte bleiben beim Wechsel stehen, nur unveränderte Vorgaben wechseln mit */
    ks.forEach(function(k){ if(old.c[k] && old.c[k] !== (K[k] || '')) n.c[k] = old.c[k]; }); if(old.c.points.join('|') !== K.points.join('|') && old.c.points.join('')) n.c.points = old.c.points;
    n.to = old.to; n.popup = old.popup; n.mail = old.mail; n.days = old.days; MSG.d = n; msgRe(); var kb = $('[data-mk="' + n.k + '"]'); if(kb) kb.focus({preventScroll:true});
  }
  else if(x.dataset.mway){ MSG.d.popup = x.dataset.mway[0] === '1'; MSG.d.mail = x.dataset.mway[1] === '1'; msgRe(); var wb = $('[data-mway="' + x.dataset.mway + '"]'); if(wb) wb.focus({preventScroll:true}); }
  else if(x.dataset.mhi){ var hc = clientById(x.dataset.mhi); if(hc) hiEdit(hc, function(){ var hl = $('.msgcl'); if(hl) hl.innerHTML = msgRows(); msgSync(); }); }
  else if(x.dataset.mall){ MSG.d.to = {}; if(x.dataset.mall !== 'no') msgClients().forEach(function(c){ if((msgLogins(c).length || msgMails(c).length) && (x.dataset.mall === 'all' || msgVars(c, MSG.d.c).offen)) MSG.d.to[c.id] = 1; }); var cl = $('.msgcl'); if(cl) cl.innerHTML = msgRows(); msgSync(true); }
  else { var t = $('#mf-text'), a = t.selectionStart, v = x.dataset.mph; t.setRangeText(v, a, t.selectionEnd, 'end'); t.focus(); MSG.d.c.text = t.value; msgSync(true); }
});
document.addEventListener('input', function(e){
  var x = e.target; if(!MSG.d || !x.matches || !x.matches('[data-mf],[data-mp],[data-mre]') || x.tagName === 'SELECT') return;
  if(x.hasAttribute('data-mre')){ try{ localStorage.setItem('tt-msg-re', x.value.trim()); }catch(er){} return; }
  if(x.dataset.mp) MSG.d.c.points = $$('[data-mp]').map(function(i){ return i.value; }); else MSG.d.c[x.dataset.mf] = x.value;
  clearTimeout(msgT); msgT = setTimeout(function(){ msgSync(true); }, 150);
});
document.addEventListener('change', function(e){
  var x = e.target; if(!MSG.d || !x.matches) return;
  if(x.matches('[data-mbw]')){ MSG.d.c.bw = x.checked; var cb = $('.msgcl'); if(cb) cb.innerHTML = msgRows(); msgSync(true); }
  else if(x.matches('[data-mto]')){ if(x.checked) MSG.d.to[x.dataset.mto] = 1; else delete MSG.d.to[x.dataset.mto]; msgSync(true); }
  else if(x.matches('[data-mdays]')) MSG.d.days = +x.value;
  else if(x.matches('select[data-mf]')){ MSG.d.c.go = x.value; if(x.value && !MSG.d.c.btn) MSG.d.c.btn = 'Ansehen'; msgRe(); }
});
