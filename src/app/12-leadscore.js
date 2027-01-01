/* Lead-Score: wie vollständig, erreichbar und stimmig eine Anfrage ist – nicht, wie viel die Person wert ist.
   Grundgewichte wie im Marktplatz (supabase/leadmarkt.sql), damit beide Zahlen zusammenpassen:
   Telefon 25 · E-Mail 12 · Name 8 · Angaben 15 · Sorgfalt 15, dazu Wert 15 bei Funnels mit Preisen.
   Nur im Dashboard kommen dazu: Mailserver (Edge Function mail-check), Tippfehler, Stimmigkeit (Name ↔ E-Mail, PLZ ↔ Ort)
   und optional die Entfernung zum Kunden (c.data.radius km, Kundenfenster → Dashboard).
   Die Rohpunkte laufen über eine logarithmische Kurve: Jede vollständige Anfrage landet im oberen Bereich,
   Unterschiede bleiben trotzdem sichtbar. Stufen: Ausgezeichnet · Sehr gut · Gut · Solide – nie „schlecht“. */
var LS_JUNK = /^(test|asdf|qwert[zy]?|xxx+|abc|aaa+|keine?|nix|nein|na|n\/a|-+|\.+)$/i;
var LS_TRASH = /@(mailinator|trashmail|wegwerfmail|10minutemail|guerrillamail|yopmail|temp-?mail|sharklasers|spam4|dispostable|fakeinbox|throwawaymail|maildrop|getnada|mohmal|emailondeck|mintemail|mytemp|tempinbox|spambox|einrot|muell|byom|discard|mailnesia|mailcatch|33mail|anonaddy|burnermail|jetable|moakt|tempr|mvrht|grr\.la|emailfake|fake-?mail|crazymailing|tmpmail|tmail|minuteinbox|emltmp|dropmail|inboxkitten|throwaway|trash-?mail|spamgourmet|spamex|mailexpire|filzmail|sofort-mail|wegwerf|kurzepost|objectmail|proxymail|rcpt\.at|trbvm|my10minutemail)\./i;
var LS_Q = {choice:1, slider:1, rating:1, calendar:1, input:1, textarea:1, upload:1};
var LS_TONE = [[92, 'top', 'Ausgezeichnet'], [80, 'gut', 'Sehr gut'], [65, 'mid', 'Gut'], [0, 'low', 'Solide']];
var LS_INFO = 'Der Anfragen-Score ist ein interner, logarithmisch gewichteter Algorithmus. Er bewertet jede Anfrage anhand mehrerer Datenpunkte, etwa Erreichbarkeit, Stimmigkeit der Angaben und Sorgfalt. Er sagt nichts über die Person aus: Auch Anfragen mit niedrigerem Score werden oft zu Aufträgen.';

/* 3 Handy · 2 Festnetz · 1.5 Ausland · 1 wirkt ungültig · 0 fehlt */
function lsPhone(p){
  var raw = String(p || '').trim(), d = raw.replace(/[^\d+]/g, '');
  if(!d) return 0;
  var intl = /^(\+|00)/.test(d) && !/^(\+|00)49/.test(d);
  d = d.replace(/^\+49|^0049/, '0').replace(/^\+/, '00');
  var body = d.replace(/^0+/, '');
  if(d.length < 8 || d.length > 16 || /^(\d)\1+$/.test(body) || /0123456|1234567|2345678|9876543|(\d)\1{5,}/.test(d)) return 1;
  if(intl) return 1.5;
  if(/^01[5-7]\d/.test(d)) return d.length >= 11 && d.length <= 12 ? 3 : 1;
  if(/^0[2-9]\d/.test(d)) return d.length >= 9 && d.length <= 13 ? 2 : 1;
  if(/^01[89]0|^0180|^0900/.test(d)) return 1;
  return 1;
}
function lsMail(m){
  m = String(m || '').trim().toLowerCase(); if(!m) return 0;
  if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(m) || /^(test|a|x|asdf|abc|keine?|no|none)@|@(test|example|beispiel|domain|email|mail)\.(de|com)$/.test(m)) return 1;
  return LS_TRASH.test(m) ? 1 : 2;
}
function lsName(n){
  var w = String(n || '').trim().split(/\s+/).filter(function(x){ return x.length > 1 && !LS_JUNK.test(x) && !/\d/.test(x) && !lsMash(x); });
  return w.length >= 2 ? 2 : w.length ? 1 : 0;
}
/* Tastatur-Gestammel: lange Konsonantenketten oder Tastenreihen */
function lsMash(s){ s = String(s || '').toLowerCase(); return s.length >= 4 && (/[bcdfghjklmnpqrstvwxz]{5,}/.test(s.replace(/sch|tsch|chs/g, 'x')) || /asdf|sdfg|dfgh|fghj|ghjk|hjkl|qwer|wert|ertz|rtzu|yxcv|xcvb|jklö/.test(s)); }
function lsFold(s){ return String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, ''); }
/* Passt der Name zur Adresse? max.mueller@ ↔ Max Müller, m.mueller@, mueller@ … */
function lsNameMail(n, m){
  var u = lsFold(String(m || '').split('@')[0]), w = String(n || '').trim().split(/\s+/).map(lsFold).filter(function(x){ return x.length > 1; });
  if(!u || !w.length) return null;
  return w.some(function(x){ return x.length >= 3 && u.indexOf(x) >= 0; }) ? 1 : 0;
}
/* Fragen auf dem Weg, den die Person wirklich gegangen ist (ohne Kontaktfelder und Einwilligung) */
function lsQuestions(f, l){
  if(!f || !f.pages) return 0;
  var path = Array.isArray(l.path) && l.path.length ? l.path : null, n = 0;
  f.pages.forEach(function(p){
    if(path && path.indexOf(p.id) < 0) return;
    (p.blocks || []).forEach(function(b){
      var pr = b.props || {}, k = String(pr.key || b.id);
      if(!LS_Q[b.type] || pr.inputType === 'email' || pr.inputType === 'tel' || /name|mail|phone|telefon|plz|zip|^(ort|stadt|wohnort)$/i.test(k)) return;
      n++;
    });
  });
  return n;
}

/* Nachgeladene Prüfungen: Mailserver je Domain und Standort je Lead. Gemerkt im Browser, damit der Score nicht springt */
var LSX = (function(){ try { return JSON.parse(localStorage.getItem('tt.lsx') || '{}'); } catch(e){ return {}; } })();
LSX.mx = LSX.mx || {}; LSX.geo = LSX.geo || {};
var LSQ = {mx:{}, geo:{}, t:0, busy:false};
function lsxSave(){ try { var g = LSX.geo, ks = Object.keys(g); if(ks.length > 3000) ks.slice(0, ks.length - 3000).forEach(function(k){ delete g[k]; }); localStorage.setItem('tt.lsx', JSON.stringify(LSX)); } catch(e){} }
function lsGeoKey(l){ var c = typeof clientLoc === 'function' ? clientLoc(l) : null, f = getF(l.funnelId), cl = f && f.clientId ? clientById(f.clientId) : null; return l.id + '|' + (c ? c.text : '') + '|' + (((cl && cl.data) || {}).radius || 0); }
function lsQueue(l, dom){
  if(dom && LSX.mx[dom] == null) LSQ.mx[dom] = 1;
  if(typeof leadLoc === 'function' && !LSX.geo[lsGeoKey(l)]) LSQ.geo[l.id] = l;
  if(!LSQ.t) LSQ.t = setTimeout(lsFlush, 60);
}
function lsFlush(){
  LSQ.t = 0; if(LSQ.busy){ LSQ.t = setTimeout(lsFlush, 400); return; }
  var doms = Object.keys(LSQ.mx).slice(0, 40), leads = Object.keys(LSQ.geo).map(function(k){ return LSQ.geo[k]; }).slice(0, 60);
  doms.forEach(function(d){ delete LSQ.mx[d]; }); leads.forEach(function(l){ delete LSQ.geo[l.id]; });
  if(!doms.length && !leads.length) return;
  LSQ.busy = true;
  var jobs = [];
  if(doms.length) jobs.push(lsMxAsk(doms).then(function(r){ doms.forEach(function(d){ LSX.mx[d] = r && r[d] != null ? r[d] : -1; }); }));
  leads.forEach(function(l){ jobs.push(lsGeoOf(l).then(function(g){ LSX.geo[lsGeoKey(l)] = g; })); });
  Promise.all(jobs).then(function(){
    LSQ.busy = false; lsxSave(); LS_CACHE = {};
    var a = document.activeElement, typing = a && /INPUT|TEXTAREA|SELECT/.test(a.tagName);
    if(!typing && !document.querySelector('.dd')) render(); else LSQ.t = setTimeout(function(){ LSQ.t = 0; if(!document.querySelector('.dd')) render(); }, 1500);
    if(Object.keys(LSQ.mx).length || Object.keys(LSQ.geo).length) LSQ.t = LSQ.t || setTimeout(lsFlush, 200);
  });
}
function lsMxAsk(doms){
  if(!(CONFIG && CONFIG.supabaseUrl)){ var o = {}; doms.forEach(function(d){ o[d] = /\.(invalid|test)$|^(gmial|gmal|hotmial|webb|gmxx)\./.test(d) ? 0 : 1; }); return Promise.resolve(o); }
  var h = {'Content-Type':'application/json', apikey:CONFIG.supabaseAnonKey}; if(/^eyJ/.test(CONFIG.supabaseAnonKey || '')) h.Authorization = 'Bearer ' + CONFIG.supabaseAnonKey;
  return fetch(CONFIG.supabaseUrl.replace(/\/$/, '') + '/functions/v1/mail-check', {method:'POST', headers:h, body:JSON.stringify({domains:doms})}).then(function(r){ return r.json(); }).then(function(j){ return (j && j.d) || {}; }).catch(function(){ return {}; });
}
/* {plz:1|0|null, match:1|0|null, km, est} – PLZ gibt es / passt zum Ort, Entfernung zum Kunden */
function lsGeoOf(l){
  var loc = leadLoc(l), cl = clientLoc(l), out = {plz:null, match:null, km:null, est:loc && loc.kind === 'est' ? 1 : 0};
  if(!loc || loc.none) return Promise.resolve(out);
  var pP = loc.plz ? geoPlz(loc.plz) : Promise.resolve(null), pO = loc.ort ? geoOrt(loc.ort) : Promise.resolve(null), pC = locCoords(cl);
  return Promise.all([pP, pO, pC]).then(function(r){
    var P = r[0], O = r[1], C = r[2];
    if(loc.plz) out.plz = P ? 1 : 0;
    if(P && O) out.match = geoKm(P, O) < 25 ? 1 : 0;
    var me = P || O; if(me && C) out.km = Math.round(geoKm(me, C));
    return out;
  }).catch(function(){ return out; });
}

var LS_CACHE = {};
function leadScore(l){
  if(!l || isFb(l)) return null;
  var ck = l.id + '|' + (l.updatedAt || '') + '|' + (l.phone || '') + '|' + (l.email || '');
  if(LS_CACHE[ck]) return LS_CACHE[ck];
  var parts = [], n = 0, add = function(label, p, m, note){ parts.push({label:label, p:Math.max(0, Math.min(m, Math.round(p))), m:m, note:note}); };
  var fl = l.fields || [], tel = l.phone || (fl.filter(function(x){ return x.inputType === 'tel'; })[0] || {}).value;
  var mail = String(l.email || (fl.filter(function(x){ return x.inputType === 'email'; })[0] || {}).value || '').trim().toLowerCase();
  var dom = mail.indexOf('@') > 0 ? mail.split('@')[1] : '';
  var t = lsPhone(tel), e = lsMail(mail), nm = lsName(givenName(l));
  lsQueue(l, e === 2 ? dom : '');
  /* Telefon */
  n += 2;
  add('Telefon', t === 3 ? 25 : t === 2 ? 23 : t === 1.5 ? 20 : t ? 6 : 0, 25, t === 3 ? 'Handynummer, plausibel' : t === 2 ? 'Festnetz, plausibel' : t === 1.5 ? 'Ausländische Nummer' : t ? 'Nummer bitte prüfen' : 'Nicht angegeben');
  /* E-Mail: Form, Wegwerf-Anbieter, Tippfehler, Mailserver */
  var mx = dom ? LSX.mx[dom] : null, fix = e === 2 && FP.mailFix ? FP.mailFix(mail) : '', ep = 0, en = 'Nicht angegeben';
  if(e){
    n += 4;
    if(e === 1) { ep = 3; en = LS_TRASH.test(mail) ? 'Wegwerf-Adresse' : 'Adresse bitte prüfen'; }
    else if(mx === 0) { ep = 4; en = 'Domain empfängt keine E-Mails'; }
    else if(fix) { ep = 7; en = 'Möglicher Tippfehler, gemeint war wohl ' + fix.split('@')[1]; }
    else { ep = 12; en = mx === 1 ? 'Adresse plausibel, Mailserver erreichbar' : 'Adresse plausibel'; }
  }
  add('E-Mail', ep, 12, en);
  /* Name */
  n++;
  add('Name', nm === 2 ? 8 : nm ? 5 : 0, 8, nm === 2 ? 'Vor- und Nachname' : nm ? 'Nur teilweise' : 'Nicht angegeben');
  /* Angaben */
  var f = getF(l.funnelId), ans = fl.filter(function(x){ return LS_Q[x.type] && x.inputType !== 'email' && x.inputType !== 'tel' && !/name|mail|phone|telefon|plz|zip|^(ort|stadt|wohnort)$/i.test(x.key || ''); });
  var q = Math.max(lsQuestions(f, l), ans.length);
  var txt = ans.filter(function(x){ return x.type === 'textarea' || (x.type === 'input' && !x.inputType); }).map(function(x){ return String(x.value || '').trim(); }).filter(Boolean);
  if(q){
    n += 2;
    var deep = txt.some(function(x){ return x.length >= 25; });
    add('Angaben', 15 * Math.min(1, (ans.length + (deep ? .5 : 0)) / q), 15, ans.length + ' von ' + q + ' Fragen' + (deep ? ', mit eigener Beschreibung' : ''));
  }
  /* Sorgfalt: Zeit für den Funnel */
  var dur = +l.durationSec;
  if(dur > 0){ n++; add('Sorgfalt', dur < 10 ? 4 : dur < 20 ? 9 : dur < 40 ? 13 : 15, 15, dur < 10 ? 'Sehr schnell ausgefüllt' : dur < 20 ? 'Zügig ausgefüllt' : 'In Ruhe ausgefüllt'); }
  /* Stimmigkeit: Name ↔ E-Mail, PLZ ↔ Ort, Freitext ohne Gestammel */
  var gk = typeof leadLoc === 'function' ? LSX.geo[lsGeoKey(l)] : null, sp = 0, sm = 0, sn = [];
  var nmm = lsNameMail(givenName(l), mail);
  if(nmm != null){ n++; sm += 4; if(nmm){ sp += 4; sn.push('Name passt zur E-Mail'); } else { sp += 2; } }
  if(gk && gk.plz != null){ n++; sm += 3; if(gk.plz){ sp += 3; sn.push('PLZ gibt es'); } else sn.push('PLZ unbekannt'); }
  if(gk && gk.match != null){ n++; sm += 3; if(gk.match){ sp += 3; sn.push('PLZ passt zum Ort'); } else { sp += 1; sn.push('PLZ und Ort passen nicht ganz'); } }
  if(txt.length){ n++; sm += 3; var mash = txt.some(function(x){ return lsMash(x.replace(/\s+/g, '')) && !/\s/.test(x.trim()); }); if(!mash) sp += 3; else sn.push('Freitext wirkt zufällig'); }
  if(sm) add('Stimmigkeit', sp, sm, sn.length ? sn.join(', ') : 'Angaben passen zusammen');
  /* Entfernung zum Kunden: nur mit Einzugsgebiet im Kunden */
  var cf = f && f.clientId ? clientById(f.clientId) : null, rad = +(((cf && cf.data) || {}).radius || 0);
  if(rad > 0 && gk && gk.km != null && (!gk.est || GEO_EST_ALL)){
    n++;
    var km = gk.km, dm = gk.est ? 6 : 10, dp = km <= rad ? dm : km <= rad * 2 ? dm * (1 - .5 * (km - rad) / rad) : km <= rad * 4 ? dm * .5 * (1 - (km - rad * 2) / (rad * 2)) + dm * .15 : dm * .15;
    add('Entfernung', dp, dm, fmtKm(km) + (km <= rad ? ', im Einzugsgebiet' : ', außerhalb von ' + rad + ' km') + (gk.est ? ' (geschätzt)' : ''));
  }
  /* Wert: Platz im Vergleich zu den anderen Anfragen desselben Funnels */
  var tot = +l.total || 0;
  if(tot > 0){
    n++;
    var all = db.leads.filter(function(x){ return x.funnelId === l.funnelId && +x.total > 0; }).map(function(x){ return +x.total; }).sort(function(a, b){ return a - b; });
    var rank = all.length > 2 ? all.filter(function(v){ return v < tot; }).length / (all.length - 1) : .5;
    add('Wert', 5 + 10 * Math.min(1, rank), 15, FP.money(tot) + (all.length > 2 ? ', höher als ' + Math.round(rank * 100) + ' % der Anfragen' : ''));
  }
  /* schon einmal angefragt? Nur ein Hinweis, keine Punkte */
  var again = (mail || tel) && db.leads.some(function(x){ return x.id !== l.id && x.createdAt < l.createdAt && ((mail && String(x.email || '').toLowerCase() === mail) || (tel && x.phone && String(x.phone).replace(/\D/g, '') === String(tel).replace(/\D/g, ''))); });
  var P = 0, M = 0; parts.forEach(function(x){ P += x.p; M += x.m; });
  /* logarithmische Kurve: 0,5 roh → 63, 0,7 → 79, 0,8 → 86, 0,9 → 93 */
  var r = M ? P / M : 0, v = Math.round(100 * Math.log(1 + 2 * r) / Math.log(3));
  if(M && (t >= 2 || e === 2) && nm) v = Math.max(v, 50);
  v = Math.max(M ? 20 : 0, Math.min(100, v));
  var tone = LS_TONE.filter(function(x){ return v >= x[0]; })[0];
  /* kurzer Hinweis unter der Linie: nur, wenn etwas wirklich auffällt */
  var hint = fix ? 'Tippfehler in E-Mail?' : mx === 0 ? 'E-Mail prüfen' : e === 1 ? 'E-Mail prüfen' : t === 1 ? 'Nummer prüfen' : again ? 'Schon einmal angefragt' : !t && !e ? 'Ohne Kontakt' : '';
  return (LS_CACHE[ck] = {v:v, tone:tone[1], label:tone[2], hint:hint, parts:parts, tel:t, mail:e === 2 && mx !== 0 && !fix ? 2 : e ? 1 : 0, n:n, again:!!again, fix:fix});
}

/* Linie mit Lichtkante; --v steuert die Länge, die Animation läuft nur beim ersten Öffnen. „Ausgezeichnet“ bekommt einen kleinen Stern */
function lsStar(){ return '<span class="lstar" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4L2.8 9.3l6.4-.8z"/></svg></span>'; }
function scoreBar(s, cls){
  if(!s) return '<span class="dim">–</span>';
  return '<div class="lsc t-'+s.tone+(s.bw ? ' bw' : '')+(cls ? ' ' + cls : '')+'" style="--v:'+s.v+'" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+s.v+'" aria-label="'+(s.bw ? 'Bewerber-Score ' : 'Anfragen-Score ')+s.v+' von 100, '+s.label+'" title="'+(s.bw ? 'Bewerber-Score' : 'Anfragen-Score')+'">'
    + '<div class="lsr">'+(s.bw ? '<i class="lsk" aria-hidden="true">'+I('user', 11)+'</i>' : '')+'<b>'+s.v+'</b><span class="lsl">'+s.label+(s.tone === 'top' ? lsStar() : '')+'</span>'
    + '<span class="lsw" aria-hidden="true">'+(s.tel >= 2 ? '<i class="on" title="Telefon">'+I('tel', 11)+'</i>' : '<i title="'+(s.tel ? 'Nummer prüfen' : 'Kein Telefon')+'">'+I('tel', 11)+'</i>')+(s.mail === 2 ? '<i class="on" title="E-Mail">'+I('mail', 11)+'</i>' : '<i title="'+(s.mail ? 'E-Mail prüfen' : 'Keine E-Mail')+'">'+I('mail', 11)+'</i>')+'</span></div>'
    + '<div class="lst"><span class="lsf"></span></div>'
    + (s.hint ? '<small class="lsh">'+s.hint+'</small>' : '')
    + '</div>';
}
function lsInfo(s){ var t = (s && s.info || LS_INFO).replace('mehrerer Datenpunkte', s && s.n ? 'von ' + s.n + ' Datenpunkten' : 'mehrerer Datenpunkte'); return '<span class="gio lsi" tabindex="0" role="note" aria-label="'+esc(t)+'">'+I('info', 13)+'<span class="giot" aria-hidden="true">'+esc(t)+'</span></span>'; }
/* Aufschlüsselung im Lead-Fenster */
function scoreDetail(s){
  if(!s) return '';
  return '<div class="lsd t-'+s.tone+'"><div class="lsdh"><span class="lsdv">'+s.v+'</span><div><b>'+s.label+(s.tone === 'top' ? lsStar() : '')+' · '+s.v+' von 100</b><small>'+(s.sub || 'Wie vollständig, erreichbar und stimmig die Anfrage ist')+'</small></div>'+lsInfo(s)+'</div>'
    + s.parts.map(function(x){ return '<div class="lsdr"><span class="lsdl">'+x.label+'</span><span class="lst sm" style="--v:'+Math.round(x.p / x.m * 100)+'"><span class="lsf"></span></span><span class="lsdp">'+x.p+'/'+x.m+'</span><small>'+esc(x.note)+'</small></div>'; }).join('')
    + (s.again ? '<p class="lsdn">'+I('info', 12)+'Diese Person hat schon einmal angefragt.</p>' : '')
    + '</div>';
}

/* Status als eigenes Menü: Knopf in der Zeile, Liste wächst aus dem Knopf */
/* Symbol je Status: Kreis füllt sich mit dem Fortschritt, am Ende Haken oder X */
function stIcon(id){
  var end = id === 'gewonnen' || id === 'erledigt' ? 'M5 8.2l2.1 2.1L11 6.3' : id === 'verloren' ? 'M5.8 5.8l4.4 4.4M10.2 5.8l-4.4 4.4' : '';
  return '<svg class="stg" viewBox="0 0 16 16" aria-hidden="true">'+(end ? '<circle cx="8" cy="8" r="7" fill="currentColor"/><path class="ck" d="'+end+'"/>'
    : '<circle class="rg" cx="8" cy="8" r="6.25"'+(id === 'neu' ? ' stroke-dasharray="2.2 1.73"' : '')+'/>'+(id === 'kontaktiert' ? '<path d="M8 8V4a4 4 0 014 4z" fill="currentColor"/>' : id === 'angebot' ? '<path d="M8 4a4 4 0 010 8z" fill="currentColor"/>' : ''))+'</svg>';
}
function stPick(l, now){
  var L = stList(l), cur = L.filter(function(s){ return s[0] === (now || l.status); })[0] || L[0];
  return '<button type="button" class="stb" data-s="'+esc(cur[0])+'" data-a="stmenu" data-id="'+l.id+'" title="'+esc(cur[1])+'" aria-haspopup="menu" aria-label="Status: '+esc(cur[1])+', ändern">'+stIcon(cur[0])+'<span class="t">'+esc(cur[1])+'</span>'+I('chevDown', 12)+'</button>';
}
function stMenu(btn){
  var id = btn.getAttribute('data-id'), l = db.leads.filter(function(x){ return x.id === id; })[0]; if(!l) return;
  var L = stList(l), now = btn.getAttribute('data-s') || l.status;
  ddMenu(btn, L.map(function(s){ return '<button role="menuitemradio" aria-checked="'+(s[0] === now)+'" data-s="'+s[0]+'" data-v="'+s[0]+'">'+stIcon(s[0])+esc(s[1])+(s[0] === now ? I('check', 14) : '')+'</button>'; }).join(''), Math.max(0, L.map(function(s){ return s[0]; }).indexOf(now)), function(v){ setLeadSt(l, v, btn); btn.focus({preventScroll:true}); });
}
/* Kleines Menü an einem Knopf: Pfeiltasten, Escape, wächst aus dem Knopf. pick(v) nach der Wahl, shut() wenn es ohne Wahl zugeht */
function ddMenu(btn, html, on, pick, shut){
  if(btn.getAttribute('aria-expanded') === 'true'){ closeDD(); return; }
  closeDD();
  var d = document.createElement('div'), picked = false; d.className = 'dd stdd'; d.setAttribute('role', 'menu'); d.innerHTML = html;
  document.body.appendChild(d);
  var r = btn.getBoundingClientRect(), w = Math.max(d.offsetWidth, r.width), h = d.offsetHeight, top = r.bottom + 6;
  if(top + h > innerHeight - 8){ top = r.top - h - 6; d.classList.add('up'); }
  d.style.minWidth = w + 'px'; d.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px'; d.style.top = top + 'px';
  btn.setAttribute('aria-expanded', 'true');
  var items = $$('button[data-v],input', d);
  items[on].focus({preventScroll:true});
  var done = function(){ btn.setAttribute('aria-expanded', 'false'); if(shut && !picked) shut(); };
  new MutationObserver(function(m, o){ if(!d.isConnected){ done(); o.disconnect(); } }).observe(document.body, {childList:true});
  d.addEventListener('keydown', function(e){
    var i = items.indexOf(document.activeElement);
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus(); }
    else if(e.key === 'Escape' || e.key === 'Tab'){ e.preventDefault(); e.stopPropagation(); closeDD(); btn.focus(); }
  });
  d.addEventListener('submit', function(e){ e.preventDefault(); var i = d.querySelector('input'), v = i.value.trim(); if(!v) return i.focus(); picked = true; closeDD(); pick(v); });
  d.addEventListener('click', function(e){ var b = e.target.closest('[data-v]'); if(!b) return; picked = true; closeDD(); pick(b.getAttribute('data-v')); });
}
function setLeadSt(l, v, btn){
  if(isFb(l)){ fbSetSt(l, v); save(); render(); return; }
  if(v === l.status) return;
  stSet(l, v); S.ldDirty = true; save();
  if(btn && btn.isConnected){ var t = btn.parentNode, tmp = document.createElement('div'); tmp.innerHTML = stPick(l); var nb = tmp.firstChild; nb.classList.add('chg'); t.replaceChild(nb, btn); leadFx(l, nb, v); if(v === 'verloren') setTimeout(function(){ lostMenu(l, nb); }, 0); var row = nb.closest('tr'), hm = row && row.querySelector('.hot'); if(hm && !isHot(l)){ hm.classList.add('out'); setTimeout(function(){ hm.remove(); }, 260); } }
}

/* Breite Tabellen: E-Mail und darunter Telefon in der Spalte „Kontakt“, schmal wieder unter dem Namen (Container-Abfrage in app.css) */
/* E-Mail als Text mit Kopieren-Knopf statt mailto-Link: ein Klick daneben soll kein Mailprogramm öffnen */
function mailCopy(m){ return '<span class="mcp"><span class="mct" title="'+esc(m)+'">'+esc(m)+'</span><button type="button" class="mcb" data-cpy="'+esc(m)+'" title="E-Mail kopieren" aria-label="E-Mail kopieren">'+I('copy', 13)+'</button></span>'; }
function mailCopied(b){ var h = b.innerHTML; b.classList.add('ok'); b.innerHTML = I('check', 13); b.setAttribute('aria-label', 'Kopiert'); clearTimeout(b._t); b._t = setTimeout(function(){ b.classList.remove('ok'); b.innerHTML = h; b.setAttribute('aria-label', 'E-Mail kopieren'); }, 1400); }
function ctHeadWide(){ return '<th class="cct">Kontakt</th>'; }
function ctCellsWide(l){
  var m = String(l.email || '').trim(), t = String(l.phone || '').trim();
  return '<td class="cct">'+(m ? mailCopy(m) : '')+(t ? '<a href="tel:'+esc(t.replace(/[^\d+]/g, ''))+'" data-stop>'+esc(t)+'</a>' : '')+(m || t ? '' : '<span class="dim">–</span>')+'</td>';
}
function whenCell(l, late){
  var age = Date.now() - l.createdAt;
  return '<span class="hwhen'+(late ? ' late' : '')+'" title="'+fmtDT(l.createdAt)+'">'+(late ? I('clock', 12)+'wartet '+(age < 1728e5 ? Math.floor(age / 36e5)+' Std.' : Math.floor(age / 864e5)+' Tage') : fmtRel(l.createdAt))+'</span>';
}
