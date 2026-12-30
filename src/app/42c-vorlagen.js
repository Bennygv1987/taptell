/* ---------- Vorlagen für E-Mail und Angebot: einmal einrichten, gilt für jede neue Anfrage ----------
   Ein Fenster für Admin (Kundenfenster → Angebote) und Kunden (Anfrage → Angebot → Anpassen, „Meine Daten“). Aufbau der Vorlagen: ofTpl in 42-angebot.js.
   Gespeichert wird beim Tippen über set_client_offer (supabase/angebote.sql): nur die geänderten Felder und Vorlagen, damit zwei Mitarbeiter sich nicht überschreiben. */
var OF_PH = [['name', 'Name'], ['vorname', 'Vorname'], ['nachname', 'Nachname'], ['auswahl', 'Auswahl'], ['preis', 'Preis'], ['rabatt', 'Rabatt'], ['gueltig', 'Gültig bis'], ['nummer', 'Angebotsnummer'], ['schritt', 'Nächster Schritt'], ['ansprechpartner', 'Ansprechpartner'], ['telefon', 'Telefon'], ['mail', 'E-Mail'], ['betrieb', 'Betrieb']];
/* Eingetippte Änderung sofort in die Daten übernehmen und für den Versand vormerken. set: Felder, tpl: ganze Vorlage oder {id, del:true} */
function ofApply(c, P, set, tpl){
  var k = Object.assign({}, offerConf(c));
  Object.keys(set || {}).forEach(function(x){ var v = set[x]; if(v === '' || v === false || v == null){ delete k[x]; P.set[x] = null; } else k[x] = P.set[x] = v; });
  if(tpl){
    var T = (k.tpl || []).slice(), i = T.map(function(t){ return t.id; }).indexOf(tpl.id);
    if(tpl.del){ if(i >= 0) T.splice(i, 1); } else if(i >= 0) T[i] = tpl; else T.push(tpl);
    if(T.length) k.tpl = T; else delete k.tpl; P.tpl[tpl.id] = tpl;
  }
  c.data = Object.assign({}, c.data || {}, {offer:k});
}
async function ofSend(c, P){
  var ids = Object.keys(P.tpl); if(!ids.length && !Object.keys(P.set).length) return;
  if(!REMOTE){ P.set = {}; P.tpl = {}; save(); return; }
  var a = {set:P.set, tpl:ids.map(function(i){ return P.tpl[i]; })}; P.set = {}; P.tpl = {};
  var r = await sb.rpc('set_client_offer', {p_client:c.id, p:a});
  /* Nicht angekommen: wieder vormerken, neuere Eingaben gehen vor */
  if(r.error){ P.set = Object.assign({}, a.set, P.set); a.tpl.forEach(function(t){ if(!P.tpl[t.id]) P.tpl[t.id] = t; }); throw r.error; }
  if(!Object.keys(P.set).length && !Object.keys(P.tpl).length) c.data = Object.assign({}, c.data || {}, {offer:r.data});
  /* Inzwischen neu geladen: der aktuelle Datensatz bekommt den Stand auch */
  var c2 = clientById(c.id); if(c2 && c2 !== c) c2.data = Object.assign({}, c2.data || {}, {offer:offerConf(c)});
  if(SNAP.clients) SNAP.clients[c.id] = JSON.stringify(clientToRow(c2 || c));
}
/* Anfrage für die Vorschau: die offene, sonst die neueste des Kunden, sonst ein Beispiel */
function ofSample(c, l){
  l = l || db.leads.filter(function(x){ return leadClient(x) === c && notFb(x) && !isBw(x) && (x.fields || []).length; }).sort(function(a, b){ return b.createdAt - a.createdAt; })[0];
  var s = l ? Object.assign({}, l) : {name:'Lena Hoffmann', email:'lena@beispiel.de', answers:{}, fields:[{label:'Größe', value:'200 × 100 cm'}, {label:'Farbe', value:'Natur'}], items:[{label:'Beispielprodukt', amount:1990}, {label:'Lieferung und Aufbau', amount:190}]};
  s.$c = c; s.$ex = !l; s.offer = {no:(l && l.offer && l.offer.no) || (offerConf(c).prefix || 'AN') + '-' + new Date().getFullYear() + '-0001'}; return s;
}
function offerSetup(c, opt){
  opt = opt || {}; var P = {set:{}, tpl:{}}, cur = opt.tpl || '', tab = 'mail', mode = opt.mode || offerConf(c).mode || 'pdf', busy = null, t1, t2, L = ofSample(c, opt.l), last = 'mTxt';
  var K = function(k){ return mode === 'mail' ? k + 'P' : k; }, T = function(){ return offerConf(c).tpl || []; }, team = function(){ return teamOf(c); };
  var field = function(at, k, lb, v, ph, x){ return '<div class="fld"><label>' + lb + '</label><input class="inp" ' + at + '="' + k + '" value="' + esc(v == null ? '' : v) + '" placeholder="' + esc(ph || '') + '"' + (x || '') + '></div>'; };
  var segH = function(at, now, xs, lb){ return '<div class="segf ofk" role="group" aria-label="' + lb + '">' + xs.map(function(x){ return '<button type="button" ' + at + '="' + x[0] + '" aria-pressed="' + (now === x[0]) + '" class="' + (now === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>'; };
  var chips = function(){
    var used = {}; T().forEach(function(t){ if(t.m) used[t.m] = 1; });
    return '<div class="chips-l oftl" role="group" aria-label="Vorlage wählen">' + [{id:'', n:'Standard'}].concat(T()).map(function(t){ var m = team().filter(function(x){ return x.id === t.m; })[0]; return '<button type="button" class="chip' + (t.id === cur ? ' on' : '') + '" aria-pressed="' + (t.id === cur) + '" data-vt="' + esc(t.id) + '">' + (m ? memAv(m) : '') + esc(t.n) + '</button>'; }).join('')
      + team().filter(function(m){ return !used[m.id] && mayWho(m, 'anfrage'); }).map(function(m){ return '<button type="button" class="chip add" data-vm="' + esc(m.id) + '" aria-label="Eigene Vorlage für ' + esc(m.n) + ' anlegen">' + I('plus', 13) + esc(m.n) + '</button>'; }).join('')
      + '<button type="button" class="chip add" data-vnew>' + I('plus', 13) + 'Neue Vorlage</button></div>';
  };
  var mailForm = function(){
    var tp = ofTpl(c, cur), k = offerConf(c), d = c.data || {}, m = tp && team().filter(function(x){ return x.id === tp.m; })[0], own = tp || k, inh = tp ? ofContact(Object.assign({}, L, {assignee:''}), '') : {who:d.person || '', tel:d.phone || '', mail:c.contact || ''}, an = ofAnswers(L), ph = function(v, n){ return '<button type="button" class="chip" data-ph="' + esc(v) + '" title="' + esc(n) + '">' + esc(n.length > 28 ? n.slice(0, 27) + '…' : n) + '</button>'; };
    return chips() + '<p class="hint">' + (m ? 'Gilt automatisch für alle Anfragen, die ' + esc(m.n) + ' zugewiesen sind.' : tp ? 'Einmal in einer Anfrage gewählt, bleibt diese Vorlage auf dem Gerät eingestellt.' : 'Gilt für alle ohne eigene Vorlage.') + (team().length ? '' : ' <button type="button" class="lnk" data-vteam>Mitarbeiter anlegen</button>, dann bekommt jeder seinen eigenen Text.') + '</p>'
      + (tp ? field('data-vf', 'n', 'Name der Vorlage', tp.n, '', ' maxlength="60"') : '') + segH('data-vmode', mode, [['pdf', 'Mit Angebot als PDF'], ['mail', 'Nur E-Mail mit Preis']], 'Welcher Text')
      + field('data-vf', K('mSub'), 'Betreff', ofRaw(c, tp, K('mSub')), '')
      + '<div class="ofph"><b>Platzhalter einsetzen</b><div class="chips-l">' + OF_PH.map(function(x){ return ph(x[0], x[1]); }).join('') + '</div>' + (an.length ? '<b>Antworten aus dem Funnel</b><div class="chips-l">' + an.map(function(a){ return ph(a.n, a.n); }).join('') + '</div>' : '') + '</div>'
      + '<div class="fld"><label>Text</label><textarea class="inp" rows="16" maxlength="6000" data-vf="' + K('mTxt') + '">' + esc(ofRaw(c, tp, K('mTxt'))) + '</textarea></div>'
      + '<div class="dsec">Absender</div>' + field('data-vf', 'who', 'Ansprechpartner', own.who, m ? m.n : inh.who) + '<div class="row2">' + field('data-vf', 'tel', 'Telefon', own.tel, inh.tel, ' inputmode="tel"') + field('data-vf', 'mail', 'E-Mail', own.mail, inh.mail, ' inputmode="email"') + '</div><p class="hint">Steht im Text und im Angebot.</p>'
      + '<div class="ofmb"><button type="button" class="btn sm" data-vreset>' + (tp ? 'Text vom Standard übernehmen' : 'Mitgelieferten Text zurückholen') + '</button><span></span>' + (tp ? '<button type="button" class="btn sm danger" data-vdel>' + I('trash', 13) + 'Vorlage löschen</button>' : '') + '</div>';
  };
  var docForm = function(){
    var k = offerConf(c), fi = function(n, lb, ph, t){ return field('data-of', n, lb, k[n], ph, t ? ' type="' + t + '"' : ''); }, ta = function(n, lb, r, ph, h){ return '<div class="fld"><label>' + lb + '</label><textarea class="inp" rows="' + r + '" maxlength="6000" data-of="' + n + '" placeholder="' + esc(ph || '') + '">' + esc(k[n] || '') + '</textarea>' + (h ? '<div class="hint">' + h + '</div>' : '') + '</div>'; }, sel = function(n, lb, v, xs){ return '<div class="fld"><label>' + lb + '</label><select class="inp" data-of="' + n + '">' + xs.map(function(x){ return '<option value="' + x[0] + '"' + (v === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>'; };
    return '<p class="hint" style="margin-top:0">Gilt für alle neuen Angebote. In jeder Anfrage lässt es sich noch ändern.</p><div class="ofs" role="radiogroup" aria-label="Gestaltung">' + OF_STY.map(function(s){ var on = (k.style || 'klar') === s[0]; return '<button type="button" role="radio" data-ofsty="' + s[0] + '" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" title="' + s[2] + '"><i class="ofi ' + s[0] + '"></i>' + s[1] + '</button>'; }).join('') + '</div>'
      + '<div class="row3">' + fi('color', 'Farbe', 'wie im Funnel') + fi('prefix', 'Nummernkürzel', 'AN') + fi('start', 'Erste Nummer', '1', 'number') + '</div>' + sel('mode', 'Üblicher Weg', k.mode || '', [['', 'E-Mail mit Angebot als PDF'], ['mail', 'Nur E-Mail mit Preis']])
      + '<div class="dsec">Preis</div><div class="row3">' + fi('disc', 'Rabatt in %', 'keiner') + fi('discT', 'Bezeichnung', 'Rabatt') + fi('days', 'Gültig (Tage)', '30', 'number') + '</div><div class="row2">' + sel('vat', 'MwSt.', String(k.vat == null ? 19 : k.vat), [['19', '19 %'], ['7', '7 %'], ['0', 'Keine (§ 19 UStG)']]) + sel('net', 'Preise sind', k.net ? '1' : '', [['', 'inklusive MwSt.'], ['1', 'netto']]) + '</div>'
      + '<div class="dsec">Texte</div>' + fi('title', 'Überschrift', 'Ihr Angebot') + ta('intro', 'Einleitung', 3, 'Guten Tag {{name}}, vielen Dank für Ihre Anfrage …', '{{name}} setzt den Namen ein.') + fi('ctaT', 'Nächster Schritt', 'Beratung bei uns vor Ort') + ta('ctaX', 'Text dazu', 3, 'Sehen und fühlen Sie alles in Ruhe, bevor Sie sich entscheiden …', 'Auch in der E-Mail als „Nächster Schritt“.') + ta('cond', 'Gut zu wissen', 3, 'Lieferzeit 6 bis 8 Wochen\n50 % Anzahlung bei Auftrag', 'Eine Zeile je Punkt.')
      + ta('foot', 'Fußzeile', 5, offerFootDef(c), 'Leerzeile = neue Spalte. Hier gehören Bankverbindung, Handelsregister und USt-IdNr. hin.');
  };
  var body = '<div class="ofg oed"><div class="off"></div><div class="ofv"><div class="ofe" data-pv="mail"><div class="ofmail"><div class="oft">' + I('eye', 14) + '<b>So kommt es an</b></div><div class="ofln"><span>An</span><b>' + esc(L.email || L.name || '') + '</b></div><div class="ofln"><span>Betreff</span><b data-psub></b></div><div class="ofpt" data-ptxt></div></div><p class="hint" data-pmiss role="status"></p><p class="hint">' + (L.$ex ? 'Mit Beispielangaben.' : 'Mit den Angaben von ' + esc(leadName(L)) + '.') + ' Markiert ist, was TapTell je Anfrage einsetzt.</p></div><div data-pv="doc"><div class="oft">' + I('eye', 14) + '<b>So sieht das Angebot aus</b></div><div class="ofpp"><iframe title="Vorschau des Angebots" tabindex="-1"></iframe></div></div></div></div>';
  modal({title:'E-Mail und Angebot', sub:'Einmal einrichten, gilt für jede neue Anfrage', size:'wide ofm oem', body:body, foot:'<span class="ofst" role="status">Änderungen werden automatisch gespeichert</span><span style="flex:1"></span><button class="btn pri" data-close>Fertig</button>',
    onClose:function(){ clearTimeout(t1); clearTimeout(t2); push(); if(opt.done) opt.done(cur); },
    onOpen:function(el){
      var q = function(s){ return el.querySelector(s); }, off = q('.off'), fr = q('iframe'), box = q('.ofpp');
      state = function(s, bad){ var x = q('.ofst'); if(x){ x.textContent = s; x.classList.toggle('bad', !!bad); } };
      var obj = function(){ var o = offerNew(L); o.tpl = cur; o.mode = mode; Object.assign(o, ofContact(Object.assign({}, L, {assignee:''}), cur)); if(!offerSum(o).total && o.pos[0]) o.pos[0].p = '1.990'; return o; };
      var fit = function(){ var s = box.clientWidth / 794, d = fr.contentDocument, h = d && d.body ? Math.max(1077, d.body.scrollHeight) : 1077; if(!s) return; fr.style.transform = 'scale(' + s + ')'; fr.style.height = h + 'px'; box.style.height = h * s + 'px'; };
      var mk = function(s){ return esc(s).replace(/\u0001/g, '<mark>').replace(/\u0002/g, '</mark>'); };
      var paint = function(){
        var o = obj(); $$('[data-pv]', el).forEach(function(x){ x.hidden = x.getAttribute('data-pv') !== tab; });
        if(tab === 'mail'){ var miss = [], m = offerMail(L, o, true, miss); q('[data-psub]').innerHTML = mk(m.sub); q('[data-ptxt]').innerHTML = mk(m.txt); q('[data-pmiss]').textContent = miss.length ? miss.map(function(x){ return '„' + x + '“'; }).join(', ') + (miss.length === 1 ? ' gibt' : ' geben') + ' es in dieser Anfrage nicht und bleibt leer.' : ''; return; }
        var d = fr.contentDocument, y = q('.ofv').scrollTop; d.open(); d.write(offerHtml(L, o).replace('</head>', '<style>html{overflow:hidden}</style></head>')); d.close(); fit(); setTimeout(fit, 250); q('.ofv').scrollTop = y;
      };
      var draw = function(){ off.innerHTML = segH('data-vtab', tab, [['mail', 'E-Mail'], ['doc', 'Angebot']], 'Was anpassen') + (tab === 'mail' ? mailForm() : docForm()); off.scrollTop = 0; last = 'mTxt'; paint(); };
      var chg = function(set, tpl){ ofApply(c, P, set, tpl); state('Speichert …'); clearTimeout(t1); t1 = setTimeout(push, 700); clearTimeout(t2); t2 = setTimeout(paint, 120); };
      /* Ein Feld der Vorlage: was dem geerbten Text gleicht, wird nicht eigens gespeichert */
      var put = function(k, v){ var tp = ofTpl(c, cur), b = OF_DEF[k] ? (tp ? ofRaw(c, null, k) : OF_DEF[k]) : ''; if(v === b || !v.trim()) v = ''; if(!tp){ var s = {}; s[k] = v; return chg(s); } var n = Object.assign({}, tp); if(k === 'n') v = v.trim() || 'Ohne Namen'; if(v) n[k] = v; else delete n[k]; chg(null, n); };
      var add = function(m){ if(T().length >= 50) return toast('Mehr als 50 Vorlagen gehen nicht.'); var t = {id:uid(), n:m ? m.n : 'Neue Vorlage'}; if(m) t.m = m.id; cur = t.id; chg(null, t); draw(); var i = q('[data-vf="n"]'); if(!m && i){ i.focus(); i.select(); } };
      var ro = window.ResizeObserver && new ResizeObserver(function(){ if(!el.isConnected) return ro.disconnect(); fit(); }); if(ro) ro.observe(q('.ofv'));
      draw();
      el.addEventListener('input', function(e){
        var x = e.target, k = x.getAttribute('data-vf'), f = x.getAttribute('data-of');
        if(k){ put(k, x.value); if(k === 'n'){ var b = q('.oftl .chip.on'); if(b) b.lastChild.textContent = x.value.trim() || 'Ohne Namen'; } }
        else if(f){ var v = x.value.trim() ? x.value : '', s = {}; if(f === 'color'){ v = v.trim(); if(v && !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) return state('Farbe bitte so eingeben: #2f4a3c', true); } if(f === 'days' || f === 'start') v = v.replace(/\D/g, '').slice(0, 7); s[f] = f === 'net' ? !!v : v; chg(s); }
      });
      /* Leer gelassen: der geerbte Text kommt zurück, statt dass das Feld leer aussieht */
      el.addEventListener('change', function(e){ var k = e.target.getAttribute('data-vf'); if(k && OF_DEF[k] && !e.target.value.trim()){ e.target.value = ofRaw(c, ofTpl(c, cur), k); } });
      el.addEventListener('focusin', function(e){ var k = e.target.getAttribute('data-vf'); if(k && OF_DEF[k]) last = /^mSub/.test(k) ? 'mSub' : 'mTxt'; });
      el.addEventListener('mousedown', function(e){ if(e.target.closest('[data-ph]')) e.preventDefault(); });
      el.addEventListener('click', function(e){
        var x;
        if((x = e.target.closest('[data-vtab]'))){ tab = x.dataset.vtab; draw(); }
        else if((x = e.target.closest('[data-vt]'))){ cur = x.dataset.vt; draw(); }
        else if((x = e.target.closest('[data-vm]'))) add(team().filter(function(m){ return m.id === x.dataset.vm; })[0]);
        else if(e.target.closest('[data-vnew]')) add();
        else if(e.target.closest('[data-vteam]')) teamModal(c, draw);
        else if((x = e.target.closest('[data-vmode]'))){ mode = x.dataset.vmode; draw(); }
        else if((x = e.target.closest('[data-ph]'))){ var i = q('[data-vf="' + K(last) + '"]'), a = i.selectionStart, z = i.selectionEnd; i.focus({preventScroll:true}); i.setRangeText('{{' + x.dataset.ph + '}}', a, z, 'end'); i.dispatchEvent(new Event('input', {bubbles:true})); }
        else if((x = e.target.closest('[data-ofsty]'))){ chg({style:x.dataset.ofsty === 'klar' ? '' : x.dataset.ofsty}); $$('[data-ofsty]', el).forEach(function(b){ b.classList.toggle('on', b === x); b.setAttribute('aria-checked', b === x); }); }
        else if(e.target.closest('[data-vreset]')) confirmBox('Text zurücksetzen?', 'Dein Text „' + (mode === 'mail' ? 'Nur E-Mail mit Preis' : 'Mit Angebot als PDF') + '“ wird ersetzt.', 'Zurücksetzen', function(){ put(K('mSub'), ''); put(K('mTxt'), ''); draw(); }, true);
        else if(e.target.closest('[data-vdel]')) confirmBox('Vorlage löschen?', 'Anfragen nutzen danach wieder den Standard.', 'Löschen', function(){ var id = cur; cur = ''; chg(null, {id:id, del:true}); draw(); }, true);
      });
    }});
  var state;
  function push(){
    if(busy) return busy.then(push);
    if(!Object.keys(P.set).length && !Object.keys(P.tpl).length) return;
    busy = ofSend(c, P).then(function(){ busy = null; if(state) state('Gespeichert'); }, function(err){ busy = null; if(state) state('Nicht gespeichert', true); toast(/set_client_offer|schema cache/i.test(err.message || '') ? 'Datenbank-Update fehlt: supabase/angebote.sql ausführen.' : 'Nicht gespeichert: ' + (err.message || err)); });
  }
}
