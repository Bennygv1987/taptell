/* ================= Popup bei einer neuen Anfrage oder Bewerbung =================
   Kommt sofort (Signal vom Server, 32-live.js) oder beim nächsten Öffnen des Dashboards, im Stil der übrigen Popups (15c-popups.js).
   Gesehen gilt je Login (profiles.pop_at, supabase/eingang-live.sql): Was der Admin liest, kommt beim Kunden trotzdem.
   Schalter: Effekt „pop“ (16-darstellung.js) für den Admin selbst und je Kunde, dazu beim Admin die Auswahl der Kunden in push_prefs.pop = {<kunde>:1} (1 = aus).
   Titel und Text (popEdit, nur Admin): eigener in push_prefs.popTxt, je Kunde in clients.data.pop = {a:{h, p}, b:{h, p}} (a Anfrage, b Bewerbung), leer = Standard.
   Nie bei Feedback, Testeingängen, ausgeblendeten Kunden und in „Portal ansehen“, nie über ein offenes Fenster und nie, während jemand tippt. */
var POP = {q:{}, m:null, n:0, last:0};
var POP_DAYS = 7;
function popKey(){ return 'tt-pop-' + meId(); }
function popAt(){ if(REMOTE) return S.user.popAt || 0; try{ return +localStorage.getItem(popKey()) || 0; }catch(e){ return 0; } }
function popSeen(at){
  if(at <= popAt()) return;
  S.user.popAt = at;
  if(!REMOTE){ try{ localStorage.setItem(popKey(), at); }catch(e){} return; }
  sb.rpc('lead_pop_seen', {p_at:new Date(at).toISOString()}).then(function(){}, function(){});
}
function popOff(id){ return !!(pushPrefs().pop || {})[id || '_none']; }
/* Soll dieser Eingang hier aufpoppen? */
function popFor(l){
  if(!l || !S.user || S.as || !fxOn('pop') || isFb(l) || leadKind(l) === 'bericht' || l.test || l.quiet || seenHere(l)) return false;
  if(!realAdmin()) return true;
  var f = getF(l.funnelId), cid = f && f.clientId;
  return !l.manual && !cHidden(cid) && !popOff(cid);
}
/* Nach dem Laden: Was seit dem letzten Popup dieses Logins dazukam. Beim allerersten Mal nur den Stand merken */
function popStart(){
  if(!S.user || S.as) return;
  POP.q = {}; POP.last = Date.now();
  if(!popAt()) return popSeen(Date.now());
  var from = Math.max(popAt(), Date.now() - POP_DAYS * 864e5);
  popAdd(visibleLeads().filter(function(l){ return l.createdAt > from; }));
}
function popAdd(ls){ ls.forEach(function(l){ if(popFor(l)) POP.q[l.id] = 1; }); }
/* Alle paar Sekunden und direkt nach einem neuen Eingang (32-live.js). true = Popup ist jetzt zu sehen */
function popTry(){
  if(POP.m || !S.user || S.as || S.needPw || S.pendingLead || document.hidden || Date.now() - POP.last < 1500 || S.view === 'editor' || !liveQuiet() || hiNeed()) return false;
  var ls = db.leads.filter(function(l){ return POP.q[l.id] && popFor(l); }).sort(function(a, b){ return b.createdAt - a.createdAt; });
  POP.q = {}; if(!ls.length) return false;
  popBox(ls); return true;
}
setInterval(popTry, 3000);

/* ---- Inhalt ---- */
var POP_LINES = ['Da möchte jemand mit dir sprechen.', 'Jemand interessiert sich für dein Angebot.', 'Da hat jemand richtig Interesse.', 'Am besten gleich melden, solange es frisch ist.'];
var POP_LINES_B = ['Da möchte jemand bei dir arbeiten.', 'Vielleicht dein nächstes Teammitglied.', 'Am besten gleich melden, solange es frisch ist.'];
/* Eigene Texte dieses Logins. Platzhalter wie in den Mails; bei vertraulichen Bewerbungen bleibt der Name leer */
var POP_PH = [['name', 'Name'], ['vorname', 'Vorname'], ['funnel', 'Funnel'], ['kunde', 'Kunde'], ['zeit', 'Zeit']];
function popTxt(){ if(realAdmin()) return pushPrefs().popTxt || {}; var c = fxClient(); return (c && c.data && c.data.pop) || {}; }
function popFill(s, v){ return TTMail.renderText(s, v).replace(/\s+/g, ' ').replace(/ ([,.!?])/g, '$1').trim(); }
function popText(ls, o){
  var l = ls[0], T = popStd(ls, o); if(ls.length > 1) return T;
  var b = o && o.k ? o.k === 'b' : isBw(l), x = ((o && o.t) || popTxt())[b ? 'b' : 'a'] || {}, c = leadClient(l), nm = b && !(o && o.k) && bwpOn() ? '' : l.name || '';
  var v = {name:nm, vorname:nm.split(' ')[0], funnel:l.funnelName || '', kunde:(o && o.c) || (c && c.name) || '', zeit:fmtRel(l.createdAt)};
  return {h:popFill(x.h, v) || T.h, p:popFill(x.p, v) || T.p};
}
function popStd(ls, o){
  if(o && o.k) return {h:o.k === 'b' ? 'Neue Bewerbung' : 'Neue Anfrage', p:o.own ? 'Für ' + o.c + ', gerade eben' : (o.k === 'b' ? POP_LINES_B : POP_LINES)[0]};
  var l = ls[0], n = ls.length, b = ls.filter(isBw).length, w = b === n ? ['Neue Bewerbung', 'neue Bewerbungen'] : !b ? ['Neue Anfrage', 'neue Anfragen'] : ['', 'neue Eingänge'];
  var L = b === n ? POP_LINES_B : POP_LINES, hide = bwpOn(), c = realAdmin() && leadClient(l), sub;
  if(n > 1){
    var nm = ls.filter(function(x){ return x.name && !(hide && isBw(x)); }).map(function(x){ return x.name; }), two = nm.slice(0, 2);
    sub = two.length === 2 ? two.join(n > 2 ? ', ' : ' und ') + (n > 2 ? ' und noch ' + (n - 2) : '') : 'Schau am besten gleich rein.';
  } else sub = c ? 'Für ' + c.name + ', ' + fmtRel(l.createdAt) : L[POP.n % L.length];
  return {h:n > 1 ? n + ' ' + w[1] : w[0], p:sub};
}
/* Brief: fällt herein, das Siegel löst sich, die Lasche klappt auf, die Karte mit der echten Anfrage steigt heraus */
function popEnv(ls){
  var l = ls[0], hide = isBw(l) && bwpOn(), more = Math.min(ls.length - 1, 2), i = hide ? ['Name erst nach dem Öffnen'] : leadInterest(l);
  return '<div class="bwpa g-neu"><div class="npb"><svg class="npk" viewBox="0 0 320 212" aria-hidden="true"><defs><filter id="popS" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-opacity=".12"/></filter></defs><g class="ne"><path class="nf o" d="M48 88h224L172 24q-12-8-24 0z"/><rect class="nb" x="48" y="82" width="224" height="122" rx="18"/></g></svg>'
    + (more > 1 ? '<i class="npx x2"></i>' : '') + (more ? '<i class="npx x1"></i>' : '')
    + '<div class="npc"><div class="npi">' + (hide ? '<span class="avc nph">' + I('lock', 18) + '</span>' : leadAv(l)) + '<div><b>' + (hide ? 'Vertraulich' : leadNameH(l)) + '</b><span>' + (i.length ? i.map(function(x){ return esc(x); }).join(', ') : esc(l.funnelName || 'Eben eingegangen')) + '</span></div></div><i class="nps" aria-hidden="true"></i></div>'
    + '<svg class="npv" viewBox="0 0 320 212" aria-hidden="true"><g class="ne"><path class="nw" d="M48 92q0-7 6-3l94 64q12 8 24 0l94-64q6-4 6 3v94q0 18-18 18H66q-18 0-18-18z" filter="url(#popS)"/><path class="nl" d="M56 196l72-56M264 196l-72-56"/><g class="nfc"><path class="nf" d="M48 88q0-6 6-6h212q6 0 6 6L172 152q-12 8-24 0z"/></g><g class="nz"><circle class="kb" cx="160" cy="148" r="19"/>' + TT_SYM.replace('<svg ', '<svg x="150" y="137" width="20" height="22" ').replace(/ role=.*?>/, '>') + '</g></g></svg>'
    + '<span class="npn" aria-hidden="true">' + (ls.length > 1 ? ls.length : I('check', 15)) + '</span></div></div>';
}
function popBox(ls, preview){
  var l = ls[0], t = popText(ls, preview), s = preview ? {v:92, label:'Ausgezeichnet', tone:'top', tel:2, mail:2} : ls.length === 1 && !(isBw(l) && bwpOn()) ? anyScore(l) : null, at = ls.reduce(function(m, x){ return Math.max(m, x.createdAt); }, 0), fx, go1 = false; POP.n++;
  POP.m = modal({title:t.h, size:'bwpm npm', body:popEnv(ls) + '<h2>' + esc(t.h) + '</h2><p>' + esc(t.p) + '</p>' + (s ? '<div class="npq">' + scoreBar(s) + '</div>' : ''),
    foot:preview ? '<button class="btn" data-again>Nochmal</button><button class="btn pri" data-close>Fertig</button>' : '<button class="btn" data-close>Später</button><button class="btn pri" data-ok>Ansehen</button>',
    onOpen:function(el, close){
      el.classList.add('bwpg'); el.style.pointerEvents = 'none'; setTimeout(function(){ el.style.pointerEvents = ''; }, 400); /* wer gerade klickt, soll es nicht aus Versehen wegklicken */
      fx = popFx(el, el.querySelector('.npb'), POP.n);
      var ok = el.querySelector('[data-ok]'), ag = el.querySelector('[data-again]');
      if(ok) ok.onclick = function(){ go1 = true; close(); };
      if(ag) ag.onclick = function(){ close(); popDemo(preview); };
    },
    onClose:function(){
      if(fx) fx(); POP.m = null; POP.last = Date.now(); if(preview || !S.user) return;
      popSeen(at);
      if(!go1) return;
      if(ls.length === 1) return openLead(l.id);
      go(ls.every(isBw) ? 'bewerber' : ls.some(isBw) ? 'home' : 'contacts');
    }});
}
/* Vorschau in den Einstellungen: erfundener Eingang, speichert nichts. o = {k:Art, t:Texte, c:Kunde, own:Popup des Admins} */
function popDemo(o){
  o = Object.assign({k:'a', own:realAdmin() && !S.as, c:'Musterbetrieb'}, o); if(!o.t) o.t = popTxt();
  var l = o.k === 'b' ? {id:'vorschau', funnelId:null, funnelName:'Beispiel', name:'Jonas Keller', email:'jonas.keller@example.com', phone:'0151 23456789', status:'neu', createdAt:Date.now(), fields:[{key:'stelle', label:'Stelle', type:'choice', value:'Schreiner in Vollzeit'}, {key:'erfahrung', label:'Erfahrung', type:'choice', value:'5 Jahre Erfahrung'}]} : {id:'vorschau', funnelId:null, funnelName:'Beispiel', name:'Sabine Kramer', email:'sabine.kramer@example.com', phone:'0151 23456789', status:'neu', createdAt:Date.now(), fields:[{key:'produkt', label:'Produkt', type:'choice', value:'Esstisch aus Eiche'}, {key:'personen', label:'Personen', type:'choice', value:'8 Personen'}]};
  popBox([l], o);
}

/* ---- Konfetti und Bewegung: eine Leinwand über dem Fenster, räumt sich selbst weg ----
   Papier taumelt (Breite schwingt), Luft bremst, dann rieselt es. Vier Abläufe im Wechsel, damit es nicht jedes Mal gleich aussieht. */
var POP_COL = ['#5b3df5', '#8f7bff', '#c9bfff', '#ffd24d', '#f59a3c', '#18181b'];
function popFx(el, box, turn){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  var cv = document.createElement('canvas'), g = cv.getContext('2d'); if(!g) return null;
  cv.className = 'npf'; cv.setAttribute('aria-hidden', 'true'); el.appendChild(cv);
  var W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1), P = [], raf = 0, t0 = 0, R = Math.random, small = W < 640, T = [], gone = false;
  cv.width = W * dpr; cv.height = H * dpr; g.scale(dpr, dpr);
  var add = function(x, y, a, sp, n, spread){ for(var i = 0; i < n; i++){ var b = (a + (R() - .5) * spread) * Math.PI / 180, v = sp * (.45 + R() * .75);
    P.push({x:x, y:y, vx:Math.cos(b) * v, vy:Math.sin(b) * v, w:5 + R() * 5, h:R() < .3 ? 0 : 8 + R() * 8, c:POP_COL[(R() * POP_COL.length) | 0], r:R() * 6.3, vr:(R() - .5) * 9, f:R() * 6.3, vf:5 + R() * 8, s:R() * 6.3, t:0, life:2.6 + R() * 1.6}); } if(!raf) raf = requestAnimationFrame(step); };
  var step = function(now){
    var dt = Math.min(.033, (now - (t0 || now)) / 1000 || .016); t0 = now; g.clearRect(0, 0, W, H);
    P = P.filter(function(p){ return p.t < p.life && p.y < H + 30; });
    P.forEach(function(p){
      p.t += dt; var d = Math.pow(.16, dt); p.vx *= d; p.vy = p.vy * d + 620 * dt; p.vy = Math.min(p.vy, 250);
      p.x += (p.vx + Math.sin(p.t * 3 + p.s) * 34) * dt; p.y += p.vy * dt; p.r += p.vr * dt * .5; p.f += p.vf * dt;
      var k = Math.cos(p.f), left = p.life - p.t;
      g.save(); g.globalAlpha = Math.min(1, left / .6); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c;
      if(p.h){ g.scale(1, Math.abs(k) * .92 + .08); g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); if(k < 0){ g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); } }
      else { g.scale(Math.abs(k) * .7 + .3, 1); g.beginPath(); g.arc(0, 0, p.w / 2, 0, 6.3); g.fill(); }
      g.restore();
    });
    raf = P.length ? requestAnimationFrame(step) : 0; if(!raf) t0 = 0;
  };
  var mid = function(){ var r = box.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .42]; };
  var n = small ? 70 : 120, late = function(f, ms){ T.push(setTimeout(function(){ if(!gone) f(); }, ms)); };
  late(function(){ var m = mid(); add(m[0], m[1], -90, small ? 620 : 860, n, 100); }, 1480); /* aus dem Brief */
  var kind = turn % 4;
  if(kind === 1) late(function(){ add(-10, H * .7, -62, small ? 760 : 1150, n * .4 | 0, 34); add(W + 10, H * .7, -118, small ? 760 : 1150, n * .4 | 0, 34); }, 1900); /* von beiden Seiten */
  else if(kind === 2) [0, 260, 520].forEach(function(d, i){ late(function(){ var m = mid(); add(m[0] + [-130, 130, 0][i], m[1] - 40, -90, small ? 420 : 560, n * .25 | 0, 360); }, 1950 + d); }); /* drei kleine Salven */
  else if(kind === 3) for(var i = 0; i < 10; i++) late(function(){ add(R() * W, -14, 90, 120, n * .07 | 0, 120); }, 1800 + i * 110); /* rieselt von oben */
  /* Ein Klick auf den Brief lässt es noch einmal knallen; die Karte neigt sich zur Maus */
  box.addEventListener('click', function(e){ var r = box.getBoundingClientRect(); add(e.clientX || r.left + r.width / 2, e.clientY || r.top + 60, -90, small ? 460 : 600, 34, 130); });
  var card = box.querySelector('.npi'), tx = 0, ty = 0, cx = 0, cy = 0, tr = 0;
  var tilt = function(){ cx += (tx - cx) * .14; cy += (ty - cy) * .14; card.style.transform = 'perspective(600px) rotateX(' + cy.toFixed(2) + 'deg) rotateY(' + cx.toFixed(2) + 'deg)'; tr = Math.abs(tx - cx) + Math.abs(ty - cy) > .05 ? requestAnimationFrame(tilt) : 0; };
  if(matchMedia('(hover: hover) and (pointer: fine)').matches) el.addEventListener('pointermove', function(e){ var r = box.getBoundingClientRect(); tx = Math.max(-9, Math.min(9, (e.clientX - r.left - r.width / 2) / 22)); ty = Math.max(-7, Math.min(7, -(e.clientY - r.top - 70) / 26)); if(!tr) tr = requestAnimationFrame(tilt); });
  return function(){ gone = true; T.forEach(clearTimeout); cancelAnimationFrame(raf); cancelAnimationFrame(tr); };
}

/* ---- Schalter: unter dem Effekt „pop“ in Einstellungen, Kundenfenster und Meine Daten ---- */
function popRow(attr, cid){ var own = attr === 'data-fx', id = esc(cid || ''); return '<div class="npr"><button type="button" class="btn sm" data-popv="' + id + '">' + I('play', 13) + 'Ansehen</button>' + (realAdmin() && !S.as ? '<button type="button" class="btn sm" data-pope="' + id + '">' + I('edit', 13) + 'Text ändern</button>' : '') + (own && fxSelf() ? '<button type="button" class="btn sm" data-popc>' + I('users', 13) + 'Kunden auswählen</button>' : '') + '</div>'; }
function popClients(){
  var cls = (db.clients || []).filter(function(c){ return !cHidden(c.id); }).sort(function(a, b){ return a.name.localeCompare(b.name, 'de'); }).concat([{id:'_none', name:'Funnels ohne Kunde'}]);
  var list = function(){ return cls.map(function(c){ return '<label class="tgl"><span>' + (c.id === '_none' ? '<i class="pcn">' + I('funnel', 13) + '</i>' : avatar(c.name, c.logo)) + '<em>' + esc(c.name) + '</em></span><input type="checkbox" data-popid="' + esc(c.id) + '"' + (popOff(c.id) ? '' : ' checked') + '><span class="sw"></span></label>'; }).join(''); };
  modal({title:'Popups für welche Kunden?', sub:'Gilt nur für dich. Deine Kunden sehen ihr eigenes Popup unabhängig davon.', size:'sm', body:'<div class="pcl"><div class="pclh"><span style="flex:1"></span><button type="button" class="btn ghost sm" data-popall="1">Alle an</button><button type="button" class="btn ghost sm" data-popall="0">Alle aus</button></div><div class="pcll">' + list() + '</div></div>',
    foot:'<button class="btn pri" data-close>Fertig</button>',
    onOpen:function(el){
      var put = function(o){ var p = pushPrefs(); p.pop = o; savePushPrefs(p); };
      el.addEventListener('change', function(e){ var id = e.target.getAttribute('data-popid'); if(!id) return; var o = Object.assign({}, pushPrefs().pop); if(e.target.checked) delete o[id]; else o[id] = 1; put(o); });
      el.addEventListener('click', function(e){ var b = e.target.closest('[data-popall]'); if(!b) return; var o = {}; if(b.dataset.popall === '0') cls.forEach(function(c){ o[c.id] = 1; }); put(o); el.querySelector('.pcll').innerHTML = list(); });
    }});
}
/* Titel und Text ändern: ohne c das eigene Popup des Admins, sonst das Popup dieses Kunden */
function popEdit(c){
  var T = JSON.parse(JSON.stringify((c ? c.data && c.data.pop : pushPrefs().popTxt) || {})), k = 'a', last = null, who = c ? c.name : 'Musterbetrieb';
  var get = function(){ return T[k] = T[k] || {}; };
  var body = function(){
    var x = get(), s = popStd([], {k:k, own:!c, c:who});
    return '<div class="fld"><label for="ppH">Titel</label><input class="inp" id="ppH" data-nptf="h" maxlength="50" value="' + esc(x.h || '') + '" placeholder="' + esc(s.h) + '"></div>'
      + '<div class="fld"><label for="ppP">Text darunter</label><textarea class="inp" id="ppP" data-nptf="p" rows="3" maxlength="140" placeholder="' + esc(s.p) + '">' + esc(x.p || '') + '</textarea></div>'
      + '<div class="fld"><label>Platzhalter einfügen</label><div class="chips-l">' + POP_PH.map(function(p){ return '<button type="button" class="chip" data-nptv="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div><div class="hint">Leer lassen für den Standard' + (c ? ', der Satz wechselt dann jedes Mal' : '') + '. Kommen mehrere auf einmal, stehen dort Anzahl und Namen.</div></div>';
  };
  modal({title:'Text im Popup', sub:c ? 'So sieht es ' + c.name + '.' : 'Gilt für dein eigenes Popup. Den Text deiner Kunden änderst du im Kundenfenster unter „Dashboard“.', size:'sm',
    body:'<div class="seg useg" role="group" aria-label="Art" style="margin-bottom:14px">' + [['a', 'Anfrage'], ['b', 'Bewerbung']].map(function(x){ return '<button type="button" data-nptk="' + x[0] + '" class="' + (k === x[0] ? 'on' : '') + '" aria-pressed="' + (k === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div><div id="ppB">' + body() + '</div>',
    foot:'<button class="btn" data-nptd style="margin-right:auto">' + I('play', 13) + 'Ansehen</button><button class="btn pri" data-ok>Speichern</button>',
    onOpen:function(el, close){
      el.addEventListener('focusin', function(e){ if(e.target.hasAttribute('data-nptf')) last = e.target; });
      el.addEventListener('input', function(e){ var f = e.target.getAttribute('data-nptf'); if(f) get()[f] = e.target.value; });
      el.addEventListener('click', function(e){
        var a = e.target.closest('[data-nptk]'), v = e.target.closest('[data-nptv]');
        if(a){ k = a.dataset.nptk; last = null; $$('[data-nptk]', el).forEach(function(x){ x.classList.toggle('on', x === a); x.setAttribute('aria-pressed', x === a); }); el.querySelector('#ppB').innerHTML = body(); }
        else if(v){ var i = last && last.isConnected ? last : el.querySelector('#ppP'), t = '{{' + v.dataset.nptv + '}}', s = i.selectionStart, n = i.value.slice(0, s) + t + i.value.slice(i.selectionEnd); if(n.length > i.maxLength) return toast('Der Text ist zu lang'); i.value = n; i.focus(); i.setSelectionRange(s + t.length, s + t.length); get()[i.dataset.nptf] = n; }
        else if(e.target.closest('[data-nptd]')) popDemo({k:k, t:T, own:!c, c:who});
      });
      el.querySelector('[data-ok]').onclick = function(){
        var o = {}; ['a', 'b'].forEach(function(q){ var x = T[q] || {}, h = (x.h || '').replace(/\s+/g, ' ').trim(), p = (x.p || '').replace(/\s+/g, ' ').trim(); if(h || p) o[q] = Object.assign({}, h && {h:h}, p && {p:p}); });
        if(c){ c.data = c.data || {}; if(o.a || o.b) c.data.pop = o; else delete c.data.pop; save(); } else { var pr = pushPrefs(); pr.popTxt = o; savePushPrefs(pr); }
        close(); toast('Text gespeichert');
      };
    }});
}
document.addEventListener('click', function(e){ var t = e.target.closest ? e.target : null; if(!t) return; var v = t.closest('[data-popv]'), d = t.closest('[data-pope]'); if(v){ var c = v.dataset.popv && clientById(v.dataset.popv); popDemo(c ? {own:false, c:c.name, t:(c.data && c.data.pop) || {}} : null); } else if(d) popEdit(d.dataset.pope && clientById(d.dataset.pope)); else if(t.closest('[data-popc]')) popClients(); });
