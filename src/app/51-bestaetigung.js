/* ================= Bestätigung an Interessenten: Karte mit Grafik und Absender =================
   Die Karte zeichnet renderConfirmCard in _shared/automation-mail.mjs (Format „bild“), Grafiken und Farbtöne stehen dort in CF_ARTS und CF_TONES.
   Bilder für die Mail: assets/mail/cf-<grafik>-<ton>.gif und .png, nach Änderungen an cfmArt node src/mail-grafiken.mjs cf ausführen.
   Absender: ohne Einrichtung Name des Betriebs über die TapTell-Adresse, mit bestätigter Domain (clients.data.sender) die echte Adresse des Betriebs. Kein Zugriff aufs Postfach. */
function cfmArt(k){
  var tick = function(x, y, r){ return '<g class="gb"><circle class="kb" cx="' + x + '" cy="' + y + '" r="' + r + '" filter="url(#popS)"/><path class="kh gk" pathLength="1" d="M' + (x - r * .4) + ' ' + y + 'l' + r * .28 + ' ' + r * .28 + ' ' + r * .52 + '-' + r * .56 + '"/></g>'; };
  if(k === 'termin') return msgArt('termin');
  if(k === 'danke') return msgArt('gruss');
  /* Brief fällt ins Fach, dann kommt der Haken */
  if(k === 'ok') return popArt('g-c1', '<g class="g1"><rect class="mt2" x="92" y="66" width="136" height="70" rx="16"/></g><g class="gc"><rect class="w" x="108" y="18" width="104" height="108" rx="13" filter="url(#popS)"/><rect class="p" x="122" y="32" width="24" height="24" rx="8"/><path class="l d" d="M158 38h36"/><path class="l" d="M158 51h24M125 70h70"/></g>'
    + '<g class="g2"><path class="w" d="M82 104q0-14 14-14h30q7 0 9 7 5 15 25 15t25-15q2-7 9-7h30q14 0 14 14v28q0 16-16 16H98q-16 0-16-16z" filter="url(#popS)"/></g>' + tick(226, 48, 23));
  /* Profilbogen rutscht in die Mappe */
  if(k === 'profil') return popArt('g-c2', '<g class="g1"><path class="a" d="M82 54q0-13 13-13h34q6 0 10 5l5 6h81q13 0 13 13v60H82z"/></g><g class="gc"><rect class="w" x="104" y="10" width="112" height="122" rx="13" filter="url(#popS)"/><circle class="a" cx="160" cy="42" r="19"/><circle class="p" cx="160" cy="36" r="6.500"/><path class="p" d="M148 53a12 10 0 0124 0 19 19 0 01-24 0z"/><path class="l d" d="M136 74h48"/><path class="l" d="M126 88h68"/></g>'
    + '<g class="g2"><path class="p" d="M76 104q-1-12 11-12h146q12 0 11 12l-3 30q-2 14-16 14H95q-14 0-16-14z" filter="url(#popS)"/></g>' + tick(234, 92, 23));
  /* Sprechblase, die Sterne gehen nacheinander an */
  if(k === 'sterne'){
    var st = function(x, y, r){ var h = ''; for(var i = 0; i < 10; i++){ var a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .5 : r; h += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return h + 'z'; };
    return popArt('g-c3', '<g class="g1"><path class="w" d="M74 16h172q20 0 20 20v56q0 20-20 20H122l-22 22q-5 4-5-3v-19H74q-20 0-20-20V36q0-20 20-20z" filter="url(#popS)"/>' + [0, 1, 2, 3, 4].map(function(i){ return '<path class="mt" d="' + st(92 + i * 34, 56, 14) + '"/>'; }).join('') + '<path class="l" d="M84 88h92"/></g>'
      + [0, 1, 2, 3, 4].map(function(i){ return '<g class="sr r' + i + '"><path class="p" d="' + st(92 + i * 34, 56, 14) + '"/></g>'; }).join('')
      + '<g class="gb"><circle class="kb" cx="244" cy="116" r="24" filter="url(#popS)"/><g class="mb"><path class="kk" d="M244 127.500c-6.500-4.600-11-8.500-11-13.600a6 6 0 0111-3.300 6 6 0 0111 3.300c0 5.100-4.500 9-11 13.600z"/></g></g>');
  }
  /* Handy mit Antwort, der Hörer klingelt */
  return popArt('g-c4', '<g class="g1"><rect class="w" x="116" y="8" width="88" height="142" rx="19" filter="url(#popS)"/><path class="l d" d="M150 21h20"/><rect class="mt" x="128" y="36" width="50" height="22" rx="9"/><rect class="mt" x="128" y="64" width="38" height="22" rx="9"/></g>'
    + '<g class="gc"><path class="p" d="M96 84h74q14 0 14 14v16q0 14-14 14H96q-14 0-14-14V98q0-14 14-14z" filter="url(#popS)"/><path class="kh c" d="M99 100h54M99 113h34"/></g>'
    + '<g class="mw"><path class="wv" d="M240 24a32 32 0 0119 19"/><path class="wv" d="M245 8a48 48 0 0130 30"/></g><g class="gb"><circle class="kb" cx="222" cy="62" r="25" filter="url(#popS)"/><g class="mb"><path class="kk" transform="translate(211 51) scale(.92)" d="M22 16.920v3a2 2 0 01-2.180 2 19.790 19.790 0 01-8.630-3.070 19.500 19.500 0 01-6-6 19.790 19.790 0 01-3.070-8.670A2 2 0 014.110 2h3a2 2 0 012 1.720 12.840 12.840 0 00.7 2.810 2 2 0 01-.45 2.110L8.090 9.910a16 16 0 006 6l1.270-1.270a2 2 0 012.110-.45 12.840 12.840 0 002.810.7A2 2 0 0122 16.920z"/></g></g>');
}

/* ---- Einstellungen im Reiter „Bestätigung“ ---- */
/* Auswahl der Grafiken nach Thema, für die Bestätigung und das Element „Grafik“ im Funnel. at(name) = Attribute des Knopfs */
/* extra = weitere Grafiken vorn unter „Allgemein“ (Brief in der Mail an den Betrieb) */
function grafGrid(sel, tone, first, at, extra){
  var ALL = (extra || []).map(function(a){ return [a[0], a[1], '']; }).concat(TTMail.CF_ARTS), cur = ALL.filter(function(a){ return a[0] === sel; })[0], g = cur ? cur[2] : TTMail.CF_GROUPS.some(function(x){ return x[0] === first; }) ? first : '';
  return '<div class="grfp"><div class="segf" role="group" aria-label="Thema">' + TTMail.CF_GROUPS.map(function(x){ return '<button type="button" data-grg="' + x[0] + '" class="' + (x[0] === g ? 'on' : '') + '" aria-pressed="' + (x[0] === g) + '">' + x[1] + '</button>'; }).join('') + '</div>'
    + TTMail.CF_GROUPS.map(function(x){ return '<div class="cfas" data-grs="' + x[0] + '" role="group" aria-label="' + x[1] + '"' + (x[0] === g ? '' : ' hidden') + '>' + ALL.filter(function(a){ return a[2] === x[0]; }).map(function(a){ return '<button type="button" ' + at(a[0]) + ' class="cfa' + (sel === a[0] ? ' on' : '') + '" aria-pressed="' + (sel === a[0]) + '"><img src="' + (location.protocol === 'file:' ? '' : '/') + 'assets/mail/cf-' + a[0] + '-' + tone + '.png" alt="" width="560" height="250" loading="lazy"><span>' + a[1] + '</span></button>'; }).join('') + '</div>'; }).join('') + '</div>';
}
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-grg]'); if(!b) return; var p = b.closest('.grfp');
  p.querySelectorAll('[data-grg]').forEach(function(x){ x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); p.querySelectorAll('[data-grs]').forEach(function(x){ x.hidden = x.dataset.grs !== b.dataset.grg; });
});
function cfmClient(f){ return f && f.clientId ? clientById(f.clientId) : null; }
function cfmSender(f, cfg){ var c = cfmClient(f); return TTMail.confirmSender(c, cfg, c ? (msgLogins(c)[0] || {}).email : ''); }
/* Grafik und Farbton, gleich für die Bestätigung und die Mail an den Betrieb */
function cfmLook(f, o, extra){
  return '<div class="fld"><label>Grafik</label>' + grafGrid(o.pic, o.tone, extra ? '' : fKind(f), function(id){ return 'data-cfa="' + id + '"'; }, extra)
      + '<div class="cfas" style="margin-top:8px">' + '<button type="button" class="cfa t' + (o.pic === 'eigen' ? ' on' : '') + '" data-cfa="eigen" aria-pressed="' + (o.pic === 'eigen') + '">' + I('image', 18) + '<span>Eigenes Bild</span></button><button type="button" class="cfa t' + (o.pic === 'ohne' ? ' on' : '') + '" data-cfa="ohne" aria-pressed="' + (o.pic === 'ohne') + '">' + I('x', 18) + '<span>Ohne</span></button></div></div>'
      + ((extra || []).concat(TTMail.CF_ARTS).some(function(a){ return a[0] === o.pic; }) ? '<div class="fld"><label>Farbton</label><div class="cfts" role="group" aria-label="Farbton">' + TTMail.CF_TONES.map(function(t){ return '<button type="button" class="cft' + (o.tone === t[0] ? ' on' : '') + '" data-cft="' + t[0] + '" aria-pressed="' + (o.tone === t[0]) + '"><i style="background:' + t[2] + '"></i>' + t[1] + '</button>'; }).join('') + '</div><div class="hint">Ohne Auswahl richtet sich der Ton nach der Farbe des Funnels.</div></div>' : '');
}
/* ---- Mail an den Betrieb als „Karte mit Animation“ (Format „brief“, renderLeadCard) ----
   Auf Klick übernimmt jeder Funnel des Kunden das Aussehen; clients.data.nfMail ist dann die Vorgabe für seine neuen Funnels. */
var NF_KEYS = ['format', 'pic', 'picName', 'img', 'tone', 'design', 'fields', 'total', 'showLogo', 'statusBtns', 'teamBtns', 'leadLink', 'confirmBtn', 'footerText', 'buttonText'];
function nfLook(f, c){
  var o = TTMail.notifyOpts(c, f, fKind(f)), cl = cfmClient(f);
  var priv = fKind(f) === 'bewerbung' && cl && cl.data && cl.data.bwPrivate, nm = TTMail.NF_ARTS.some(function(x){ return x[0] === o.pic; }) ? '<div class="fld"><label class="tgl"><span>Name im Brief zeigen</span><input type="checkbox" data-au="notify.picName" data-bool' + (c.picName ? ' checked' : '') + '><span class="sw"></span></label><div class="hint">' + (priv ? 'Bewerbungen sind bei diesem Kunden vertraulich, der Brief bleibt deshalb ohne Namen.' : 'Auf der Karte stehen Name, Profilbild und die wichtigste Antwort. Nach 30 Tagen zeigt die Mail wieder den Brief ohne Namen.') + '</div></div>' : '';
  return cfmLook(f, o, TTMail.NF_ARTS) + nm + '<div class="fld"><label for="nf-title">Überschrift</label><input class="inp" id="nf-title" data-au="notify.title" maxlength="80" value="' + esc(o.title) + '"><div class="hint">Platzhalter wie {{vorname}} gehen auch hier. Leer lassen zum Ausblenden.</div></div>'
    + (cl ? '<div class="fld"><button type="button" class="btn sm nfall" data-nfall>' + I('copy', 13) + 'Für alle Funnels von ' + esc(cl.name) + ' übernehmen</button></div>' : '');
}
/* Brief mit Namen für die Vorschau: gleiche Zeichnung wie in der Mail (api/_brief.js), hier im Browser. Bis das Bild fertig ist, steht der Brief ohne Namen da;
   danach ruft NB.on die offene Vorschau noch einmal auf. */
var NB = {on:null, mem:{}, keys:[]};
function nfNamePic(f, c, lead){
  var k = fKind(f), cl = cfmClient(f), o = TTMail.notifyOpts(c, f, k, (lead.data || {}).fields); if(!TTMail.briefNamed(c, o.pic)) return null;
  var card = TTMail.briefCard(lead, Object.assign({}, f, {avatar_style:avStyleOf(f.clientId), client_private:!!(cl && cl.data && cl.data.bwPrivate)}), k); if(!card) return null;
  var id = JSON.stringify([card, o.pic, o.tone]), hit = NB.mem[id]; if(hit) return hit.gif ? hit : null;
  NB.mem[id] = {}; NB.keys.push(id); if(NB.keys.length > 6) delete NB.mem[NB.keys.shift()];
  var url = function(u){ return new Promise(function(ok){ if(!u) return ok(''); var r = new FileReader(); r.onload = function(){ ok(r.result); }; r.readAsDataURL(new Blob([u], {type:'image/gif'})); }); };
  import(location.origin + '/assets/mail/js/brief.js').then(function(m){ return Promise.all([false, true].map(function(s){ return m.paint(location.origin, card, o.pic, o.tone, s).then(url); })); })
    .then(function(r){ if(r[0] && r[1]){ NB.mem[id] = {gif:r[0], still:r[1]}; if(NB.on) NB.on(); } }).catch(function(){ delete NB.mem[id]; });
  return null;
}
function nfPick(n){ var o = {}; NF_KEYS.forEach(function(k){ if(n[k] !== undefined) o[k] = JSON.parse(JSON.stringify(n[k])); }); return o; }
/* Vorgabe des Kunden für einen Funnel, dessen Mail noch nie eingerichtet wurde */
function nfInit(f, n){ var cl = cfmClient(f), t = cl && cl.data && cl.data.nfMail; if(t && !n.enabled && n.format == null && !n.customLayout) Object.assign(n, JSON.parse(JSON.stringify(t))); }
function nfAll(f, n){
  var cl = cfmClient(f); if(!cl) return;
  var fs = db.funnels.filter(function(x){ return x.clientId === cl.id && x.id !== f.id && !x.deletedAt; });
  confirmBox('Für alle Funnels übernehmen?', (fs.length ? (fs.length === 1 ? 'Ein weiterer Funnel' : fs.length + ' weitere Funnels') + ' von ' + cl.name + (fs.length === 1 ? ' bekommt' : ' bekommen') + ' diese Mail-Ansicht, neue Funnels ebenfalls.' : 'Neue Funnels von ' + cl.name + ' bekommen diese Mail-Ansicht.') + ' Empfänger, Betreff, Überschrift und Text bleiben je Funnel, wie sie sind.', 'Übernehmen', function(){
    var t = nfPick(n); cl.data = cl.data || {}; cl.data.nfMail = t;
    fs.forEach(function(x){ var q = auto(x).notify; NF_KEYS.forEach(function(k){ delete q[k]; }); Object.assign(q, JSON.parse(JSON.stringify(t))); x.updatedAt = Date.now(); });
    save(); toast('Übernommen');
  });
}
function cfmControls(f, c){
  var o = TTMail.confirmOpts(c, f, fKind(f)), v = function(k, label, val, max, ph, hint){ return '<div class="fld"><label for="cf-' + k + '">' + label + '</label><input class="inp" id="cf-' + k + '" data-au="confirm.' + k + '" maxlength="' + max + '" value="' + esc(val) + '" placeholder="' + esc(ph || '') + '">' + (hint ? '<div class="hint">' + hint + '</div>' : '') + '</div>'; };
  var tgl = function(k, on, label){ return '<label class="tgl"><span>' + label + '</span><input type="checkbox" data-au="confirm.' + k + '" data-bool' + (on ? ' checked' : '') + '><span class="sw"></span></label>'; };
  return {
    look:cfmLook(f, o)
      + v('title', 'Überschrift', o.title, 80) + v('hi', 'Begrüßung', o.hi, 80, 'Ohne Begrüßung', '{{vorname}} ist der Vorname aus dem Funnel. Fehlt er, steht nur „Hallo“ da.'),
    more:'<div class="fld cfs"><label>So geht es weiter</label>' + tgl('stepsOn', o.stepsOn, 'Schritte anzeigen') + (o.stepsOn ? [0, 1, 2].map(function(i){ return '<input class="inp" data-cfs="' + i + '" maxlength="90" aria-label="Schritt ' + (i + 1) + '" value="' + esc(o.steps[i] || '') + '" placeholder="Schritt ' + (i + 1) + ', leer lassen zum Ausblenden">'; }).join('') : '') + '</div>'
      + tgl('fields', o.fields, 'Antworten anhängen') + tgl('total', o.total, 'Gesamtpreis anhängen') + tgl('showLogo', c.showLogo !== false, 'Logo anzeigen') + tgl('addr', c.addr !== false, 'Kontaktdaten des Betriebs am Ende') };
}
/* Klicks auf Grafik und Farbton, Eingaben der Schritte */
function cfmWire(el, f, cfg, changed){
  el.addEventListener('click', function(e){
    var a = e.target.closest('[data-cfa]'), t = e.target.closest('[data-cft]'), c = cfg();
    if(a){ var k = a.dataset.cfa; if(k === 'eigen') mediaModal(function(src){ c.pic = 'eigen'; c.img = src; changed(true); }); else { c.pic = k; changed(true); } }
    else if(t){ c.tone = t.dataset.cft; changed(true); }
    else if(e.target.closest('[data-nfall]')) nfAll(f, c);
    else if(e.target.closest('[data-sender]')){ var cl = cfmClient(f); if(cl) senderBox(cl, function(){ changed(true); }); }
  });
  el.addEventListener('input', function(e){ var i = e.target.getAttribute && e.target.getAttribute('data-cfs'); if(i == null) return; var c = cfg(); c.steps = TTMail.confirmOpts(c, f, fKind(f)).steps.slice(); while(c.steps.length < 3) c.steps.push(''); c.steps[+i] = e.target.value; changed(false); });
}

/* ---- Absender je Kunde ---- */
function senderRow(c, f){
  if(!c) return '<div class="fld"><label>Absender</label><div class="hint" style="margin:0">Ordne den Funnel einem Kunden zu, dann steht sein Name als Absender in der Mail.</div></div>';
  var s = TTMail.confirmSender(c, {}, (msgLogins(c)[0] || {}).email), d = c.data && c.data.sender, wait = d && d.from && !s.own;
  return '<div class="fld"><label>Absender</label><div class="crow cfr sndr"><div style="flex:1;min-width:0"><b>' + esc(s.name) + '</b><div class="sub">' + esc(s.own ? s.from : 'anfragen@taptell.de') + '</div></div>' + (s.own ? '<span class="pill live">Eigene Adresse</span>' : wait ? '<span class="pill draft">Wartet auf DNS</span>' : '') + '<button type="button" class="btn sm" data-sender>' + (d && d.from ? 'Ansehen' : 'Eigene Adresse') + '</button></div>'
    + (s.own ? '' : '<div class="hint">' + (wait ? 'Bis ' + esc(d.from) + ' bestätigt ist, geht alles weiter über TapTell raus.' : 'Im Postfach steht der Name des Betriebs. Mit eigener Adresse kommt die Mail zum Beispiel von info@firma.de, ohne Zugriff auf das Postfach.') + '</div>') + '</div>';
}
function senderDns(d){ return (d.records || []).map(function(r){ return 'Typ: ' + r.type + '\nName: ' + r.name + '\nWert: ' + r.value + (r.priority != null ? '\nPriorität: ' + r.priority : ''); }).join('\n\n'); }
function senderBox(c, after){
  c.data = c.data || {}; var busy = false;
  var body = function(){
    var d = c.data.sender || {}, ok = d.status === 'verified';
    var name = '<div class="fld"><label for="sdn">Name im Postfach</label><input class="inp" id="sdn" maxlength="60" autocomplete="off" value="' + esc(d.name || '') + '" placeholder="' + esc(TTMail.confirmSender({name:c.name}).name) + '"></div>';
    if(!d.id) return name + '<div class="fld"><label for="sdf">Adresse des Betriebs</label><input class="inp" id="sdf" type="email" inputmode="email" autocomplete="off" autocapitalize="none" value="' + esc(d.from || msgMails(c)[0] || '') + '" placeholder="info@firma.de"><p class="hint">Der Betrieb trägt danach einmal drei Einträge bei seinem Domain-Anbieter ein. TapTell bekommt damit keinen Zugriff auf das Postfach, und seine normalen E-Mails laufen unverändert weiter.</p></div><button type="button" class="btn pri" data-sd="add">Adresse einrichten</button>';
    return name + '<div class="dombox"><div class="domh"><b>' + esc(d.from) + '</b><span class="pill ' + (ok ? 'live' : 'draft') + '">' + (ok ? 'Aktiv' : 'Wartet auf DNS') + '</span></div>'
      + (ok ? '<div class="hint">Bestätigungen kommen jetzt von dieser Adresse. Antworten landen direkt beim Betrieb.</div>'
        : '<div class="hint">Diese Einträge beim Anbieter von ' + esc(d.domain) + ' setzen, zum Beispiel IONOS oder Strato. Bestehende Einträge nicht löschen.</div><div class="sdrs">' + (d.records || []).map(function(r, i){ return '<div class="sdr"><div><b>' + esc(r.type) + '</b>' + (r.status === 'verified' ? '<span class="pill live">Gefunden</span>' : '') + (r.priority != null ? '<span class="sub">Priorität ' + esc(r.priority) + '</span>' : '') + '</div>'
          + [['Name', 'name'], ['Wert', 'value']].map(function(x){ return '<div class="sdv"><span>' + x[0] + '</span><code>' + esc(r[x[1]]) + '</code><button type="button" class="ibtn" data-sdc="' + i + '|' + x[1] + '" title="' + x[0] + ' kopieren" aria-label="' + x[0] + ' kopieren">' + I('copy', 13) + '</button></div>'; }).join('') + '</div>'; }).join('') + '</div>')
      + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' + (ok ? '' : '<button type="button" class="btn sm pri" data-sd="check">' + I('refresh', 13) + 'Jetzt prüfen</button><button type="button" class="btn sm" data-sd="copy">' + I('copy', 13) + 'Als Text für den Betrieb kopieren</button>') + '<button type="button" class="btn ghost sm danger" data-sd="del">Entfernen</button></div></div>';
  };
  modal({title:'Absender von ' + c.name, sub:'So stehen Bestätigungen im Postfach der Interessenten.', size:'mid', body:'<div id="sdb">' + body() + '</div>', foot:'<span class="hint" role="status" id="sde" style="margin:0 auto 0 0"></span><button class="btn pri" data-close>Fertig</button>', onClose:function(){ if(after) after(); },
    onOpen:function(el){
      var box = el.querySelector('#sdb'), msg = el.querySelector('#sde'), draw = function(){ box.innerHTML = body(); };
      var call = function(p, fn){
        if(busy) return; busy = true; msg.textContent = 'Einen Moment …';
        sb.functions.invoke('lead-notify', {body:Object.assign({client_id:c.id}, p)}).then(function(r){ var err = r.error || (r.data && r.data.error); if(err || !r.data) throw err || 'Keine Antwort vom Server'; msg.textContent = ''; fn(r.data); })
          .catch(function(e){ msg.textContent = String((e && e.message) || e); }).then(function(){ busy = false; });
      };
      var put = function(x){ c.data.sender = Object.assign({}, c.data.sender, x); save(); msg.textContent = ''; draw(); };
      el.addEventListener('input', function(e){ if(e.target.id === 'sdn'){ c.data.sender = Object.assign({}, c.data.sender, {name:e.target.value.replace(/\s+/g, ' ').trim()}); save(); } });
      el.addEventListener('click', function(e){
        var b = e.target.closest('[data-sd]'), k = e.target.closest('[data-sdc]'), d = c.data.sender || {};
        if(k){ var p = k.dataset.sdc.split('|'); copyText(String(d.records[+p[0]][p[1]]), 'Kopiert'); return; }
        if(!b) return;
        if(b.dataset.sd === 'copy') copyText('Bitte bei der Domain ' + d.domain + ' diese ' + d.records.length + ' DNS-Einträge zusätzlich anlegen (bestehende Einträge bleiben unverändert):\n\n' + senderDns(d) + '\n\nDamit dürfen Bestätigungsmails im Namen von ' + d.from + ' verschickt werden. Das Postfach selbst ist davon nicht betroffen.', 'Text kopiert');
        else if(b.dataset.sd === 'add'){
          var from = el.querySelector('#sdf').value.trim().toLowerCase(), er = TTMail.senderError(from); if(er){ msg.textContent = er; return; }
          if(!REMOTE){ var dom = from.split('@')[1]; put({from:from, id:'demo', domain:dom, status:'pending', records:[{type:'TXT', name:'resend._domainkey', value:'p=MIGfMA0GCSqGSIb3DQEB… (Beispiel)', status:'pending'}, {type:'MX', name:'send', value:'feedback-smtp.eu-west-1.amazonses.com', priority:10, status:'pending'}, {type:'TXT', name:'send', value:'v=spf1 include:amazonses.com ~all', status:'pending'}]}); return; }
          call({action:'sender-add', from:from}, function(r){ put(Object.assign({from:from}, r.domain)); });
        }
        else if(b.dataset.sd === 'check'){
          if(!REMOTE){ put({status:'verified'}); return; }
          call({action:'sender-check', id:d.id}, function(r){ put(r.domain); if(r.domain.status !== 'verified') msg.textContent = 'Noch nicht alles gefunden. Neue Einträge brauchen oft ein paar Minuten, selten bis zu 24 Stunden.'; else toast('Adresse bestätigt'); });
        }
        else confirmBox('Eigene Adresse entfernen?', 'Bestätigungen gehen danach wieder über TapTell raus. Die DNS-Einträge beim Betrieb können bleiben.', 'Entfernen', function(){
          var fin = function(){ c.data.sender = {name:d.name || ''}; save(); draw(); }; if(!REMOTE) return fin(); call({action:'sender-del', id:d.id}, fin); }, true);
      });
    }});
}
