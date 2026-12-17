/* Lead-Score: erreichte Punkte von den möglichen, auf 100 umgerechnet.
   Gewichte wie im Marktplatz (supabase/leadmarkt.sql), damit beide Zahlen zusammenpassen:
   Telefon 25 · E-Mail 12 · Name 8 · Angaben 15 · Sorgfalt 15, dazu Wert 15 bei Funnels mit Preisen.
   Geprüft wird, ob die Angaben plausibel und vollständig sind, nicht die Person. */
var LS_JUNK = /^(test|asdf|qwert[zy]?|xxx+|abc|aaa+|keine?|nix|nein|na|n\/a|-+|\.+)$/i;
var LS_TRASH = /@(mailinator|trashmail|wegwerfmail|10minutemail|guerrillamail|yopmail|temp-?mail|sharklasers|spam4|dispostable|fakeinbox|throwawaymail)\./i;
var LS_Q = {choice:1, slider:1, rating:1, calendar:1, input:1, textarea:1, upload:1};
var LS_TONE = [[80, 'top', 'Top'], [60, 'gut', 'Gut'], [40, 'mid', 'Mittel'], [0, 'low', 'Schwach']];

function lsPhone(p){
  var d = String(p || '').replace(/[^\d+]/g, '').replace(/^\+49|^0049/, '0').replace(/^\+/, '00');
  if(!d) return 0;
  if(d.length < 8 || d.length > 16 || /^(\d)\1+$/.test(d.slice(1)) || /0123456|1234567|9876543/.test(d)) return 1;
  return /^01[5-7]\d/.test(d) ? 3 : 2; /* 3 Mobil, 2 Festnetz/Ausland, 1 wirkt ungültig */
}
function lsMail(m){
  m = String(m || '').trim().toLowerCase(); if(!m) return 0;
  if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(m) || /^(test|a|x|asdf)@|@(test|example|beispiel)\./.test(m)) return 1;
  return LS_TRASH.test(m) ? 1 : 2;
}
function lsName(n){
  var w = String(n || '').trim().split(/\s+/).filter(function(x){ return x.length > 1 && !LS_JUNK.test(x) && !/\d/.test(x); });
  return w.length >= 2 ? 2 : w.length ? 1 : 0;
}
/* Fragen auf dem Weg, den die Person wirklich gegangen ist (ohne Kontaktfelder und Einwilligung) */
function lsQuestions(f, l){
  if(!f || !f.pages) return 0;
  var path = Array.isArray(l.path) && l.path.length ? l.path : null, n = 0;
  f.pages.forEach(function(p){
    if(path && path.indexOf(p.id) < 0) return;
    (p.blocks || []).forEach(function(b){
      var pr = b.props || {}, k = String(pr.key || b.id);
      if(!LS_Q[b.type] || pr.inputType === 'email' || pr.inputType === 'tel' || /name|mail|phone|telefon|plz|zip/i.test(k)) return;
      n++;
    });
  });
  return n;
}
var LS_CACHE = {};
function leadScore(l){
  if(!l || isFb(l)) return null;
  var ck = l.id + '|' + (l.updatedAt || '') + '|' + (l.phone || '') + '|' + (l.email || '');
  if(LS_CACHE[ck]) return LS_CACHE[ck];
  var parts = [], add = function(label, p, m, note){ parts.push({label:label, p:p, m:m, note:note}); };
  var fl = l.fields || [], tel = l.phone || (fl.filter(function(x){ return x.inputType === 'tel'; })[0] || {}).value;
  var mail = l.email || (fl.filter(function(x){ return x.inputType === 'email'; })[0] || {}).value;
  var t = lsPhone(tel), e = lsMail(mail), nm = lsName(l.name);
  add('Telefon', t === 3 ? 25 : t === 2 ? 22 : t ? 4 : 0, 25, t === 3 ? 'Handynummer, plausibel' : t === 2 ? 'Festnetz, plausibel' : t ? 'Nummer wirkt ungültig' : 'Nicht angegeben');
  add('E-Mail', e === 2 ? 12 : e ? 2 : 0, 12, e === 2 ? 'Adresse plausibel' : e ? 'Adresse wirkt ungültig' : 'Nicht angegeben');
  add('Name', nm === 2 ? 8 : nm ? 4 : 0, 8, nm === 2 ? 'Vor- und Nachname' : nm ? 'Nur teilweise' : 'Nicht angegeben');
  var f = getF(l.funnelId), ans = fl.filter(function(x){ return LS_Q[x.type] && x.inputType !== 'email' && x.inputType !== 'tel' && !/name|mail|phone|telefon|plz|zip/i.test(x.key || ''); });
  var q = Math.max(lsQuestions(f, l), ans.length);
  if(q){
    var txt = ans.filter(function(x){ return x.type === 'textarea' || (x.type === 'input' && !x.inputType); }), deep = txt.some(function(x){ return String(x.value).trim().length >= 25; });
    var ap = Math.round(15 * Math.min(1, (ans.length + (deep ? .5 : 0)) / q));
    add('Angaben', ap, 15, ans.length + ' von ' + q + ' Fragen' + (deep ? ', mit eigener Beschreibung' : ''));
  }
  var dur = +l.durationSec;
  if(dur > 0) add('Sorgfalt', dur < 10 ? 0 : dur < 20 ? 7 : 15, 15, dur < 10 ? 'Auffällig schnell ausgefüllt' : dur < 20 ? 'Zügig ausgefüllt' : 'In Ruhe ausgefüllt');
  /* Wert: Platz im Vergleich zu den anderen Anfragen desselben Funnels */
  var tot = +l.total || 0;
  if(tot > 0){
    var all = db.leads.filter(function(x){ return x.funnelId === l.funnelId && +x.total > 0; }).map(function(x){ return +x.total; }).sort(function(a, b){ return a - b; });
    var rank = all.length > 2 ? all.filter(function(v){ return v < tot; }).length / (all.length - 1) : .5;
    add('Wert', Math.round(5 + 10 * Math.min(1, rank)), 15, FP.money(tot) + (all.length > 2 ? ', höher als ' + Math.round(rank * 100) + ' % der Anfragen' : ''));
  }
  var sp = 0, sm = 0; parts.forEach(function(x){ sp += x.p; sm += x.m; });
  var v = sm ? Math.round(sp / sm * 100) : 0, tone = LS_TONE.filter(function(x){ return v >= x[0]; })[0];
  /* größte Lücke als Kurzinfo unter der Linie */
  var gap = parts.slice().sort(function(a, b){ return (b.m - b.p) - (a.m - a.p); })[0], hint = '';
  if(gap && gap.m - gap.p >= 5) hint = gap.label === 'Telefon' ? (t ? 'Nummer prüfen' : 'Ohne Telefon') : gap.label === 'E-Mail' ? (e ? 'E-Mail prüfen' : 'Ohne E-Mail') : gap.label === 'Sorgfalt' ? 'Sehr schnell' : gap.label === 'Angaben' ? 'Lücken' : gap.label === 'Name' ? 'Name fehlt' : 'Kleiner Auftrag';
  return (LS_CACHE[ck] = {v:v, tone:tone[1], label:tone[2], hint:hint, parts:parts, tel:t, mail:e});
}

/* Linie mit Lichtkante; --v steuert die Länge, die Animation läuft nur beim ersten Öffnen */
function scoreBar(s){
  if(!s) return '<span class="dim">–</span>';
  return '<div class="lsc t-'+s.tone+'" style="--v:'+s.v+'" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+s.v+'" aria-label="Lead-Score '+s.v+' von 100, '+s.label+'">'
    + '<div class="lsr"><b>'+s.v+'</b><span class="lsl">'+s.label+'</span>'
    + '<span class="lsw" aria-hidden="true">'+(s.tel >= 2 ? '<i class="on" title="Telefon">'+I('tel', 11)+'</i>' : '<i title="Kein Telefon">'+I('tel', 11)+'</i>')+(s.mail === 2 ? '<i class="on" title="E-Mail">'+I('mail', 11)+'</i>' : '<i title="Keine E-Mail">'+I('mail', 11)+'</i>')+'</span></div>'
    + '<div class="lst"><span class="lsf"></span></div>'
    + (s.hint ? '<small class="lsh">'+s.hint+'</small>' : '')
    + '</div>';
}
/* Aufschlüsselung im Lead-Fenster */
function scoreDetail(s){
  if(!s) return '';
  return '<div class="lsd t-'+s.tone+'"><div class="lsdh"><span class="lsdv">'+s.v+'</span><div><b>'+s.label+' · '+s.v+' von 100</b><small>Wie vollständig und plausibel die Anfrage ist</small></div></div>'
    + s.parts.map(function(x){ return '<div class="lsdr"><span class="lsdl">'+x.label+'</span><span class="lst sm" style="--v:'+Math.round(x.p / x.m * 100)+'"><span class="lsf"></span></span><span class="lsdp">'+x.p+'/'+x.m+'</span><small>'+esc(x.note)+'</small></div>'; }).join('')
    + '</div>';
}

/* Status als eigenes Menü: Knopf in der Zeile, Liste wächst aus dem Knopf */
function stPick(l, now){
  var L = stList(l), cur = L.filter(function(s){ return s[0] === (now || l.status); })[0] || L[0];
  return '<button type="button" class="stb" data-s="'+esc(cur[0])+'" data-a="stmenu" data-id="'+l.id+'" aria-haspopup="menu" aria-label="Status: '+esc(cur[1])+', ändern"><span class="d"></span><span class="t">'+esc(cur[1])+'</span>'+I('chevDown', 12)+'</button>';
}
function stMenu(btn){
  var id = btn.getAttribute('data-id'), l = db.leads.filter(function(x){ return x.id === id; })[0]; if(!l) return;
  if(btn.getAttribute('aria-expanded') === 'true'){ closeDD(); return; }
  closeDD();
  var L = stList(l), now = btn.getAttribute('data-s') || l.status, d = document.createElement('div'); d.className = 'dd stdd'; d.setAttribute('role', 'menu');
  d.innerHTML = L.map(function(s){ return '<button role="menuitemradio" aria-checked="'+(s[0] === now)+'" data-s="'+s[0]+'" data-v="'+s[0]+'"><span class="d"></span>'+esc(s[1])+(s[0] === now ? I('check', 14) : '')+'</button>'; }).join('');
  document.body.appendChild(d);
  var r = btn.getBoundingClientRect(), w = Math.max(d.offsetWidth, r.width), h = d.offsetHeight, top = r.bottom + 6;
  if(top + h > innerHeight - 8){ top = r.top - h - 6; d.classList.add('up'); }
  d.style.minWidth = w + 'px'; d.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px'; d.style.top = top + 'px';
  btn.setAttribute('aria-expanded', 'true');
  var items = $$('button', d), on = Math.max(0, L.map(function(s){ return s[0]; }).indexOf(now));
  items[on].focus({preventScroll:true});
  var done = function(){ btn.setAttribute('aria-expanded', 'false'); };
  new MutationObserver(function(m, o){ if(!d.isConnected){ done(); o.disconnect(); } }).observe(document.body, {childList:true});
  d.addEventListener('keydown', function(e){
    var i = items.indexOf(document.activeElement);
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus(); }
    else if(e.key === 'Escape' || e.key === 'Tab'){ e.preventDefault(); e.stopPropagation(); closeDD(); btn.focus(); }
  });
  d.addEventListener('click', function(e){ var b = e.target.closest('[data-v]'); if(!b) return; closeDD(); setLeadSt(l, b.getAttribute('data-v'), btn); btn.focus({preventScroll:true}); });
}
function setLeadSt(l, v, btn){
  if(isFb(l)){ fbSetSt(l, v); save(); render(); return; }
  if(v === l.status) return;
  l.status = v; S.ldDirty = true; save();
  if(btn && btn.isConnected){ var t = btn.parentNode, tmp = document.createElement('div'); tmp.innerHTML = stPick(l); var nb = tmp.firstChild; nb.classList.add('chg'); t.replaceChild(nb, btn); stFx(nb, v); var row = nb.closest('tr'), hm = row && row.querySelector('.hot'); if(hm && !isHot(l)){ hm.classList.add('out'); setTimeout(function(){ hm.remove(); }, 260); } }
}

/* Breite Tabellen: E-Mail und Telefon als eigene Spalten, schmal wieder unter dem Namen (Container-Abfrage in app.css) */
function ctHeadWide(){ return '<th class="cmail">E-Mail</th><th class="ctel">Telefon</th>'; }
function ctCellsWide(l){
  var m = String(l.email || '').trim(), t = String(l.phone || '').trim();
  return '<td class="cmail">'+(m ? '<a href="mailto:'+esc(m)+'" data-stop title="'+esc(m)+'">'+esc(m)+'</a>' : '<span class="dim">–</span>')+'</td>'
    + '<td class="ctel">'+(t ? '<a href="tel:'+esc(t.replace(/[^\d+]/g, ''))+'" data-stop>'+esc(t)+'</a>' : '<span class="dim">–</span>')+'</td>';
}
function whenCell(l, late){
  var age = Date.now() - l.createdAt;
  return '<span class="hwhen'+(late ? ' late' : '')+'" title="'+fmtDT(l.createdAt)+'">'+(late ? I('clock', 12)+'wartet '+(age < 1728e5 ? Math.floor(age / 36e5)+' Std.' : Math.floor(age / 864e5)+' Tage') : fmtRel(l.createdAt))+'</span>';
}
