/* ---- Veröffentlichen: Checkliste → Live → Teilen ---- */
function funnelChecks(f){
  var all = FP.allBlocks(f), ids = f.pages.map(function(p){ return p.id; }), out = [];
  var pname = function(i){ return (i+1)+' · '+f.pages[i].name; };
  var broken = [];
  flowEdges(f).forEach(function(es, i){ es.forEach(function(e){ if(e.to < 0 && broken.indexOf(i) < 0) broken.push(i); }); });
  if(broken.length) out.push({lvl:'err', g:'flow', t:'Sprungziel fehlt', d:'Eine Weiterleitung zeigt auf eine gelöschte Seite: '+broken.map(pname).join(', ')+'.', page:broken[0]});
  var reach = flowReach(f), un = f.pages.map(function(p, i){ return i; }).filter(function(i){ return !reach[i]; });
  if(un.length) out.push({lvl:'warn', g:'flow', t:'Nicht erreichbare Seiten', d:un.map(pname).join(', ')+' – keine Antwort oder Weiterleitung führt dorthin.', page:un[0]});
  var contact = all.some(function(b){ return b.type === 'input' && (b.props.inputType === 'email' || b.props.inputType === 'tel'); });
  out.push(contact ? {lvl:'ok', t:'Kontaktdaten werden abgefragt'} : {lvl:'warn', g:'form', t:'Kein E-Mail- oder Telefonfeld', d:'Ohne Kontaktfeld kannst du auf Anfragen nicht antworten.'});
  var consent = all.some(function(b){ return b.type === 'checkbox'; });
  if(contact) out.push(consent ? {lvl:'ok', t:'Datenschutz-Einwilligung vorhanden'} : {lvl:'warn', g:'form', t:'Keine Datenschutz-Checkbox', d:'Für Kontaktformulare in der EU empfohlen (DSGVO).'});
  var noImg = [];
  f.pages.forEach(function(p, i){ p.blocks.forEach(function(b){ if((b.type === 'image' && !b.props.src) || (b.type === 'choice' && /^(image|swipe)$/.test(b.props.layout) && (b.props.options||[]).some(function(o){ return !o.img; }))) if(noImg.indexOf(i) < 0) noImg.push(i); }); });
  if(noImg.length) out.push({lvl:'warn', g:'img', t:'Bilder fehlen', d:'Platzhalter ohne Bild auf: '+noImg.map(pname).join(', ')+'.', page:noImg[0]});
  /* Beispieltexte der Vertrauens-Elemente dürfen nicht live gehen: erfundene Stimmen und Zahlen sind abmahnbar */
  var smp = []; f.pages.forEach(function(p, i){ p.blocks.forEach(function(b){ var q = b.props || {}, d0 = /^(voices|facts|testimonial|person|seals|reviews)$/.test(b.type) && T.DEF[b.type](); if(!d0) return;
    var hit = b.type === 'person' ? q.name === d0.name : b.type === 'testimonial' ? q.quote === d0.quote : b.type === 'reviews' ? +q.score === d0.score && +q.count === d0.count && !q.rcMode : b.type === 'seals' ? (q.items || []).some(function(x){ return x.t === 'Dein Vorteil'; }) : (q.items || []).some(function(x){ return d0.items.some(function(y){ return b.type === 'voices' ? x.quote === y.quote : x.v === y.v && x.l === y.l; }); });
    if(hit && smp.indexOf(i) < 0) smp.push(i); }); });
  if(smp.length) out.push({lvl:'warn', g:'text', t:'Beispielinhalte bei Vertrauens-Elementen', d:'Ersetze die Platzhalter durch echte Angaben auf: '+smp.map(pname).join(', ')+'.', page:smp[0]});
  if(REMOTE) out.push({lvl:'ok', t:'Anfragen landen im Dashboard'+(f.settings.webhook?' und am Webhook':'')});
  else out.push(f.settings.webhook ? {lvl:'ok', t:'Webhook für Anfragen hinterlegt'} : {lvl:'warn', t:'Demo-Modus: kein Ziel für Anfragen', d:'Ohne Supabase oder Webhook gehen Anfragen aus dem HTML-Export verloren. Hinterlege einen Webhook unter Funnel → Integrationen.', tab:'set'});
  var c = f.clientId && clientById(f.clientId);
  out.push(c ? (f.shared ? {lvl:'ok', t:'Für '+c.name+' freigeschaltet'} : {lvl:'info', t:c.name+' sieht den Funnel noch nicht', d:'Schalte ihn unter Funnel → Kunde & Freigabe frei, wenn der Kunde ihn sehen soll.', tab:'set'}) : {lvl:'info', t:'Keinem Kunden zugeordnet', d:'Interner Funnel.', tab:'set'});
  return out;
}
function publishModal(f, opts0){
  var adv = REMOTE ? 'qr' : 'html', open = false, share = opts0 && opts0.share || 'link', em = {open:'auto', mode:FP.isDlg(f) ? 'chat' : 'inline', width:'', offset:'', label:'Jetzt starten'};
  var ck = {kind:'tisch', label:'Tisch', n:20, start:1, names:''};
  /* Einbetten-Code: Container + Skript – der Funnel erscheint direkt im Seiteninhalt (Shadow DOM, kein iFrame) */
  var embedCode = function(){
    var at = em.mode === 'popup' ? ' data-mode="popup" data-label="'+esc(em.label||'Jetzt starten')+'"' : em.mode === 'iframe' ? ' data-mode="iframe"' : em.mode === 'chat' ? ' data-mode="chat"' + (em.open === 'click' ? ' data-open="click"' : '') : '';
    if(em.mode !== 'popup' && em.mode !== 'chat' && +em.width) at += ' data-max-width="'+(+em.width)+'"';
    if(em.mode === 'inline' && +em.offset) at += ' data-offset="'+(+em.offset)+'"';
    return '<div data-taptell="'+(f.slug||slug(f.name))+'"'+at+'></div>\n<script src="'+linkBase()+'/embed.js" async><\/script>';
  };
  var shareBody = function(){
    var tabs = '<div class="seg sharetabs">'+[['link','TapTell-Link','link'],['codes','Mehrere Codes','qr'],['domain','Kundendomain','globe'],['embed','Auf Website einbinden','code']].map(function(x){ return '<button class="'+(share===x[0]?'on':'')+'" data-share="'+x[0]+'">'+I(x[2],13)+x[1]+'</button>'; }).join('')+'</div>';
    var url = publicUrl(f), t = '';
    if(share === 'link'){
      t = '<div class="share"><div class="slugf ro"><span>'+esc(url)+'</span></div><button class="btn sm" data-copyurl>'+I('copy',13)+'Kopieren</button>'+(REMOTE?'<a class="btn sm" href="'+esc(url)+'" target="_blank" rel="noopener">'+I('ext',13)+'Öffnen</a>':'')+'</div>'
        + '<p class="hint">Kurzer Link für WhatsApp, E-Mail, Social Ads und QR-Codes. Die Adresse änderst du unter <b>Funnel → Link-Adresse</b>.'+(REMOTE?'':' Im Demo-Modus ist der Link noch nicht erreichbar.')+'</p>'
        + (REMOTE ? '<div class="share testl"><div class="sqt"><b>'+I('link',13)+'Testlink</b><span>Den Live-Funnel durchklicken, ohne dass Aufrufe gezählt, Anfragen gespeichert oder E-Mails, Pixel und Webhooks ausgelöst werden.</span></div><button class="btn sm" data-copytest>'+I('copy',13)+'Kopieren</button><a class="btn sm" href="'+esc(testUrl(f))+'" target="_blank" rel="noopener">'+I('ext',13)+'Öffnen</a></div>' : '')
        + '<div class="shareqr"><div id="qrlink" class="qrbox sm" aria-label="QR-Code zum Funnel"></div><div class="sqt"><b>QR-Code zum Funnel</b><span>Für Flyer, Aufsteller, Rechnungen oder Visitenkarten. Führt direkt auf den Link oben.</span><div id="qrlinkdl"></div></div></div>';
    } else if(share === 'codes'){
      t = codesBody(f, ck);
    } else if(share === 'domain'){
      t = '<div class="optcards"><div class="optc"><b>'+I('globe',14)+'Eigene Subdomain</b><span>z. B. <code>konfigurator.kunde.de</code> – der Funnel läuft unter der Adresse des Kunden, inklusive SSL. Der Kunde setzt einmal einen DNS-Eintrag (CNAME).</span><button class="btn sm" data-share-domain>'+I('settings',13)+'Domain verbinden</button></div>'
        + '<div class="optc"><b>'+I('link',14)+'Pfad auf der Kunden-Website</b><span>z. B. <code>kunde.de/konfigurator</code> – dafür den Funnel auf dieser Seite <b>einbinden</b> oder die Seite auf den TapTell-Link weiterleiten.</span><button class="btn sm" data-share="embed">'+I('code',13)+'Einbinden</button></div></div>';
    } else {
      t = '<div class="modes">'+(FP.isDlg(f) ? [['chat','Chat in der Ecke','Öffnet sich beim Besuch von selbst, wie ein Support-Chat. Geschlossen bleibt ein kleiner Knopf.']] : []).concat([['inline','Im Seiteninhalt','Fügt sich nahtlos in die Website ein – wie bei Tischtrend. Empfohlen.'],['popup','Button mit Popup','Ein Button öffnet den Funnel als Fenster, auf dem Handy als Vollbild.'],['iframe','iFrame','Klassisch, passt die Höhe automatisch an. Für Baukästen ohne Skripte.']]).map(function(x){ return '<button class="mode'+(em.mode===x[0]?' on':'')+'" data-emode="'+x[0]+'"><b>'+x[1]+'</b><span>'+x[2]+'</span></button>'; }).join('')+'</div>'
        + '<div class="row3" style="margin-top:12px">'+(em.mode==='chat' ? '<div class="fld" style="grid-column:1/-1"><label>Beim Besuch der Seite</label><div class="segf">'+[['auto','Von selbst öffnen'],['click','Erst auf Klick']].map(function(x){ return '<button data-emopen="'+x[0]+'" class="'+(em.open===x[0]?'on':'')+'">'+x[1]+'</button>'; }).join('')+'</div></div>' : em.mode==='popup' ? '<div class="fld" style="grid-column:1/-1"><label>Button-Text</label><input class="inp" data-em="label" value="'+esc(em.label)+'"></div>' : '<div class="fld"><label>Max. Breite (px)</label><input class="inp" type="number" data-em="width" value="'+esc(em.width)+'" placeholder="volle Breite"></div>'+(em.mode==='inline'?'<div class="fld"><label>Abstand oben (px)</label><input class="inp" type="number" data-em="offset" value="'+esc(em.offset)+'" placeholder="16"><div class="hint">Höhe einer fixen Kopfzeile</div></div>':''))+'</div>'
        + '<textarea class="code" readonly id="embcode" style="height:74px">'+esc(embedCode())+'</textarea><div style="display:flex;align-items:center;gap:8px;margin-top:8px"><span class="hint" style="margin:0;flex:1">WordPress: Block „Individuelles HTML“ · Wix/Jimdo: Element „HTML/Code einbetten“.</span><button class="btn sm" data-embcopy>'+I('copy',13)+'Code kopieren</button></div>';
    }
    return tabs + '<div id="shareb">' + t + '</div>';
  };
  var advBody = function(){
    var html = exportHtml(f), kb = Math.round(html.length/1024);
    var t = '<div class="tabs2"><button class="'+(adv==='qr'?'on':'')+'" data-pt="qr">QR-Code</button><button class="'+(adv==='html'?'on':'')+'" data-pt="html">Eigene Domain (HTML)</button><button class="'+(adv==='hook'?'on':'')+'" data-pt="hook">Webhook-Daten</button><button class="'+(adv==='json'?'on':'')+'" data-pt="json">JSON</button></div>';
    if(adv === 'qr'){ var qu = REMOTE ? publicUrl(f) : (f.settings.hostedUrl || ''); t += '<div class="qrwrap"><div id="qrbox" class="qrbox">'+(qu?'':'<span>Link eingeben</span>')+'</div><div style="flex:1"><div class="fld"><label>Ziel-URL</label><input class="inp" id="qrurl" value="'+esc(qu)+'" placeholder="https://funnels.deine-domain.de/f/…"'+(REMOTE?' readonly':'')+'><div class="hint">'+(REMOTE?'Der QR-Code führt direkt zum Live-Funnel.':'Im Demo-Modus: die Adresse, unter der du die exportierte HTML-Datei hostest.')+'</div></div><p class="hint">Ideal für Flyer, Rechnungen, Aufsteller oder NFC-Tags. Tipp: Hänge <code>?utm_source=flyer</code> an, um Quellen zu unterscheiden.</p><div id="qrdl"></div></div></div>'; }
    else if(adv === 'html') t += '<div class="callout">'+I('info')+'<div>Eigenständige Datei ('+kb+' KB) mit Design, Logik und Preisberechnung. Als <b>index.html</b> auf Netlify, Vercel, Cloudflare Pages oder deinen Webspace legen. '+(f.settings.webhook?'Anfragen gehen an deinen Webhook.':'<b>Tipp:</b> Hinterlege unter „Funnel → Integrationen“ einen Webhook, damit Anfragen ankommen.')+'</div></div><textarea class="code" readonly id="pubcode" style="height:200px">'+esc(html)+'</textarea><div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn sm" data-pcopy>'+I('copy',13)+'HTML kopieren</button></div>';
    else if(adv === 'embed'){ var eu = REMOTE ? publicUrl(f) : 'https://deine-domain.de/'+slug(f.name)+'/'; t += '<p style="margin:0 0 10px;color:var(--ink2)">Per iFrame in eine bestehende Website einbinden:</p><textarea class="code" readonly id="pubcode" style="height:90px">&lt;iframe src="'+esc(eu)+'" style="width:100%;height:100vh;border:0" allow="fullscreen"&gt;&lt;/iframe&gt;</textarea><div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn sm" data-pcopy>'+I('copy',13)+'Code kopieren</button></div>'; }
    else if(adv === 'hook'){
      var sample = {type:'lead', funnelId:f.id, funnel:f.name, ts:new Date().toISOString(), url:'https://deine-domain.de/'+slug(f.name)+'/?utm_source=facebook', utm:{utm_source:'facebook'}, lead:{name:'Max Mustermann', email:'max@beispiel.de', phone:'+49 170 1234567', total:4250, score:0, answers:{'…':'…'}, fields:[{key:'material', label:'Welches Material wünschst du dir?', value:'WPC-Dielen'}], items:[{label:'WPC-Dielen', amount:2225, detail:'89 €/m² × 25 m²'}], durationSec:74}};
      t += '<p style="margin:0 0 10px;color:var(--ink2)">JSON-Body, den dein Webhook beim Absenden erhält (POST, <code>text/plain</code>):</p><textarea class="code" readonly id="pubcode" style="height:200px">'+esc(JSON.stringify(sample, null, 2))+'</textarea>';
    }
    else t += '<p style="margin:0 0 10px;color:var(--ink2)">Funnel-Definition zum Sichern oder Importieren:</p><textarea class="code" readonly id="pubcode" style="height:200px">'+esc(JSON.stringify({id:f.id,name:f.name,theme:f.theme,settings:f.settings,pages:f.pages}, null, 2))+'</textarea><div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn sm" data-pcopy>'+I('copy',13)+'JSON kopieren</button></div>';
    return t;
  };
  var body = function(){
    var checks = funnelChecks(f), errs = checks.filter(function(c){ return c.lvl === 'err'; }).length, warns = checks.filter(function(c){ return c.lvl === 'warn'; }).length, live = f.status === 'live';
    var ic = {ok:'check', warn:'info', err:'x', info:'info'};
    var h = '<div class="pubstep"><div class="psh"><span class="pn'+(errs?' bad':warns?' warn':' ok')+'">1</span><div><b>Prüfen</b><span>'+(errs?errs+' Problem'+(errs>1?'e':'')+' muss behoben werden':warns?warns+' Hinweis'+(warns>1?'e':'')+' – Live schalten ist trotzdem möglich':'Alles bereit')+'</span></div></div>'
      + '<div class="checks">' + checks.map(function(c){ return '<div class="pchk '+c.lvl+'"><span class="ci">'+I(ic[c.lvl],12)+'</span><div class="ct"><b>'+esc(c.t)+'</b>'+(c.d?'<span>'+esc(c.d)+'</span>':'')+'</div>'+(c.page!=null?'<button class="btn ghost sm" data-goto="'+c.page+'">Zur Seite</button>':c.tab?'<button class="btn ghost sm" data-gotab="'+c.tab+'">Öffnen</button>':'')+'</div>'; }).join('') + '</div></div>';
    var dirty = pubDirty(f);
    h += '<div class="pubstep"><div class="psh"><span class="pn'+(live&&!dirty?' ok':dirty?' warn':'')+'">2</span><div><b>'+(live?'Veröffentlichen':'Live schalten')+'</b><span>'+(live?(dirty?'Deine Änderungen sind gespeichert, aber noch nicht online.':'Online ist der aktuelle Stand'+(f.published?' vom '+fmtTs(f.published.at):'')+'.'):'Erst im Live-Modus ist der Funnel erreichbar und zählt Aufrufe und Anfragen.')+'</span></div></div>'
      + '<div class="golive '+(live?'on':'')+(dirty?' dirty':'')+'">'+(live
        ? (dirty ? '<span class="dot"></span><div style="flex:1"><b>Änderungen offen</b><span>Online bleibt der Stand '+(f.published?'vom '+fmtTs(f.published.at):'von vorher')+', bis du veröffentlichst.</span></div><button class="btn pri" data-ps="publish"'+(errs?' disabled':'')+'>'+I('rocket',14)+'Änderungen veröffentlichen</button>'
          : '<span class="dot"></span><div style="flex:1"><b>Live</b><span>Alles online. Neue Änderungen werden erst mit „Veröffentlichen“ übernommen.</span></div>') + '<button class="btn sm" data-ps="draft">Offline nehmen</button>'
        : '<div style="flex:1"><b>Entwurf</b><span>'+(errs?'Behebe zuerst die markierten Probleme.':'Bereit zum Veröffentlichen.')+'</span></div><button class="btn pri" data-ps="live"'+(errs?' disabled':'')+'>'+I('rocket',14)+'Jetzt live schalten</button>')+'</div></div>';
    h += '<div class="pvl"><button class="btn ghost sm" data-pvers>'+I('history',13)+'Versionen & Backups'+((f.versions||[]).length?' ('+f.versions.length+')':'')+'</button></div>';
    h += '<div class="pubstep"><div class="psh"><span class="pn'+(live?' ok':'')+'">3</span><div><b>Teilen</b><span>Per Link, unter der Domain des Kunden oder direkt auf seiner Website.</span></div></div>';
    h += '<div id="sharewrap">' + shareBody() + '</div>' + (REMOTE && !live ? '<div class="hint" style="margin-top:6px">Link und Einbindung funktionieren, sobald der Funnel live ist.</div>' : '');
    h += '<details class="advx"'+(open?' open':'')+'><summary>'+I('code',13)+'Erweitert: '+(REMOTE?'QR-Code, ':'QR-Code, ')+'HTML-Export, Webhook, JSON</summary><div id="advb">'+advBody()+'</div></details></div>';
    return h;
  };
  var m = modal({title:'Veröffentlichen', sub:'„'+f.name+'“ prüfen, live schalten und teilen.', size:'mid', body:'<div id="pubb">'+body()+'</div>', foot:'<button class="btn" data-close>Fertig</button>',
    onOpen:function(el, close){
      var linkQR = function(){ if(share === 'link') drawQR(publicUrl(f), '#qrlink', '#qrlinkdl', 132); if(share === 'codes') drawCodeQRs(el, f); };
      var reshare = function(focusId){ el.querySelector('#sharewrap').innerHTML = shareBody(); linkQR(); if(focusId){ var fi = el.querySelector('[data-cname="'+focusId+'"]'); if(fi){ fi.focus(); fi.select(); } } };
      var rerender = function(){ el.querySelector('#pubb').innerHTML = body(); linkQR(); if(open && adv === 'qr') drawQR(el.querySelector('#qrurl') && el.querySelector('#qrurl').value); };
      linkQR();
      el.addEventListener('toggle', function(e){ if(e.target.classList && e.target.classList.contains('advx')){ open = e.target.open; if(open && adv === 'qr') drawQR(el.querySelector('#qrurl').value); } }, true);
      el.addEventListener('input', function(e){
        var k = e.target.getAttribute && e.target.getAttribute('data-em'); if(k){ em[k] = e.target.value; var c = el.querySelector('#embcode'); if(c) c.value = embedCode(); }
        var cv = e.target.getAttribute && e.target.getAttribute('data-ck'); if(cv){ ck[cv] = e.target.value; var mb = el.querySelector('[data-cmake]'); if(mb) mb.innerHTML = I('plus',14) + esc(codesMakeLabel(ck)); return; }
        var cn = e.target.getAttribute && e.target.getAttribute('data-cname'); if(cn){ var it = codesOf(f).filter(function(x){ return x.id === cn; })[0]; if(it){ it.name = e.target.value; codesSave(f); } return; }
        if(e.target.hasAttribute && e.target.hasAttribute('data-chead')){ f.settings.codes.headline = e.target.value; codesSave(f); }
      });
      el.addEventListener('click', function(e){
        var pt = e.target.closest('[data-pt]'); if(pt){ adv = pt.getAttribute('data-pt'); el.querySelector('#advb').innerHTML = advBody(); if(adv === 'qr') drawQR(el.querySelector('#qrurl').value); return; }
        var ps = e.target.closest('[data-ps]'); if(ps){ var pv = ps.getAttribute('data-ps'), was = f.status; if(pv !== 'draft' && firstLive(f)){ close(); startCheckModal(f); return; } if(pv === 'draft'){ f.status = 'draft'; save(true); toast('Funnel ist offline (Entwurf)'); } else { pubToast(f, was === 'live' ? 'Änderungen sind online' : 'Funnel ist live'); publishNow(f); } pubUi(); rerender(); return; }
        if(e.target.closest('[data-pvers]')){ close(); versionsModal(f); return; }
        var g = e.target.closest('[data-goto]'); if(g){ close(); if(S.view === 'editor' && S.fid === f.id){ selectPage(+g.getAttribute('data-goto')); } else { go('editor', f.id); S.pi = +g.getAttribute('data-goto'); renderEditor(); } return; }
        var gt = e.target.closest('[data-gotab]'); if(gt){ close(); if(!(S.view === 'editor' && S.fid === f.id)) go('editor', f.id); S.rtab = 'set'; renderRight(); return; }
        var sh = e.target.closest('[data-share]'); if(sh){ share = sh.getAttribute('data-share'); reshare(); return; }
        var ckd = e.target.closest('[data-ckind]'); if(ckd){ ck.kind = ckd.getAttribute('data-ckind'); reshare(); return; }
        if(e.target.closest('[data-cmake]')){ var made = makeCodes(ck, []); if(!made.length){ toast(ck.kind === 'tisch' ? 'Gib eine Anzahl zwischen 1 und 200 an' : 'Trag mindestens einen Namen ein'); return; } f.settings.codes = {kind:ck.kind, label:ck.label, headline:f.name, items:made}; codesSave(f); reshare(); toast(made.length + ' Codes angelegt'); return; }
        if(e.target.closest('[data-cadd]')){ var cs = f.settings.codes, add = makeCodes(cs.kind === 'tisch' ? {kind:'tisch', label:cs.label || 'Tisch', n:1, start:codesNextNo(f)} : {kind:cs.kind, names:'Code ' + (cs.items.length + 1)}, cs.items); cs.items = cs.items.concat(add); codesSave(f); reshare(add[0] && add[0].id); return; }
        var cdel = e.target.closest('[data-cdel]'); if(cdel){ var did = cdel.getAttribute('data-cdel'); f.settings.codes.items = codesOf(f).filter(function(x){ return x.id !== did; }); if(!f.settings.codes.items.length) delete f.settings.codes; codesSave(f); reshare(); toast('Code entfernt. Gedruckte Exemplare führen weiter zum Funnel.'); return; }
        if(e.target.closest('[data-creset]')){ confirmBox('Alle Codes entfernen?', 'Die Liste wird gelöscht. Bereits gedruckte Codes führen weiter zum Funnel, Anfragen zeigen dann nur noch die Kurzform als Herkunft.', 'Alle entfernen', function(){ delete f.settings.codes; codesSave(f); reshare(); }, true); return; }
        var ccp = e.target.closest('[data-ccopy]'); if(ccp){ var ci = codesOf(f).filter(function(x){ return x.id === ccp.getAttribute('data-ccopy'); })[0]; if(ci) copyText(codeUrl(f, ci), 'Link für „' + ci.name + '“ kopiert'); return; }
        if(e.target.closest('[data-callcopy]')){ copyText(codesOf(f).map(function(x){ return x.name + '\t' + codeUrl(f, x); }).join('\n'), codesOf(f).length + ' Links kopiert – Name und Link je Zeile'); return; }
        var cpn = e.target.closest('[data-cpng]'); if(cpn){ codePng(f, cpn.getAttribute('data-cpng')); return; }
        if(e.target.closest('[data-cprint]')){ printCodes(f); return; }
        var emo = e.target.closest('[data-emopen]'); if(emo){ em.open = emo.getAttribute('data-emopen'); el.querySelector('#sharewrap').innerHTML = shareBody(); return; }
        var emb = e.target.closest('[data-emode]'); if(emb){ em.mode = emb.getAttribute('data-emode'); el.querySelector('#sharewrap').innerHTML = shareBody(); return; }
        if(e.target.closest('[data-embcopy]')){ copyText(embedCode(), 'Einbinde-Code kopiert'); return; }
        if(e.target.closest('[data-share-domain]')){ close(); autoModal(f, 'domain'); return; }
        if(e.target.closest('[data-copyurl]')) copyText(publicUrl(f), 'Link kopiert');
        if(e.target.closest('[data-copytest]')) copyTestUrl(f);
        if(e.target.closest('[data-pcopy]')) copyText(el.querySelector('#pubcode').value, adv==='html'?'HTML kopiert – als index.html speichern':'Kopiert');
      });
    }});
  return m;
}

var qrLoading = null;
function drawQR(url, boxSel, dlSel, size){
  var box = $(boxSel || '#qrbox'); if(!box) return; size = size || 200;
  if(!url){ box.innerHTML = '<span>Link eingeben</span>'; return; }
  if(!qrLoading) qrLoading = loadScript('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js');
  qrLoading.then(function(){
    if(!box.isConnected) return;
    box.innerHTML = ''; new window.QRCode(box, {text:url, width:size * 2, height:size * 2, colorDark:'#1c2e3d', colorLight:'#ffffff', correctLevel:window.QRCode.CorrectLevel.M});
    var dl = $(dlSel || '#qrdl'); if(!dl) return;
    var inFrame = false; try{ inFrame = window.self !== window.top; }catch(e){ inFrame = true; }
    setTimeout(function(){ var c = box.querySelector('canvas'); if(!c) return; dl.innerHTML = inFrame ? '<p class="hint">Rechtsklick auf den Code → „Bild speichern unter …“</p>' : '<a class="btn sm" download="qr-'+esc(slug(String(url).split('/').pop() || 'funnel'))+'.png" href="'+c.toDataURL('image/png')+'">'+I('down',13)+'Als PNG speichern</a>'; }, 60);
  }, function(){ box.innerHTML = '<span>QR-Bibliothek konnte nicht geladen werden</span>'; });
}
/* ================= MEHRERE CODES PRO FUNNEL (Tische, Filialen, eigene Namen) =================
   Ein Funnel, viele QR-Codes/Links: Jeder Code hängt ?ref=<kurzform> an die Funnel-Adresse.
   Der Funnel speichert ref ohnehin mit jeder Anfrage (f.runtime.js → lead.utm). Die Kurzform bleibt
   beim Umbenennen gleich – gedruckte Codes funktionieren also weiter. */
function codesOf(f){ return (f && f.settings && f.settings.codes && f.settings.codes.items) || []; }
function codeUrl(f, c){ var u = publicUrl(f); return u + (u.indexOf('?') >= 0 ? '&' : '?') + 'ref=' + encodeURIComponent(c.ref); }
function leadRef(l){ return (l && l.utm && typeof l.utm.ref === 'string') ? l.utm.ref : ''; }
function refName(f, ref){ if(!ref) return ''; var c = codesOf(f).filter(function(x){ return x.ref === ref; })[0]; return c ? c.name : ref; }
function leadOrigin(l){ var r = leadRef(l); return r ? refName(getF(l.funnelId), r) : ''; }
function codesSave(f){ f.updatedAt = Date.now(); save(); }
function codesNextNo(f){ var mx = 0; codesOf(f).forEach(function(c){ var m = String(c.name).match(/(\d+)\s*$/); if(m) mx = Math.max(mx, +m[1]); }); return mx + 1; }
function makeCodes(o, existing){
  var used = {}; (existing || []).forEach(function(c){ used[c.ref] = 1; });
  var uniq = function(base){ base = (base || 'code').slice(0, 40); var r = base, n = 2; while(used[r]) r = base + '-' + n++; used[r] = 1; return r; };
  var out = [];
  if(o.kind === 'tisch'){
    var n = Math.floor(+o.n), st = Math.floor(+o.start), lb = String(o.label || 'Tisch').trim() || 'Tisch';
    if(!(st >= 0)) st = 1;
    if(!(n >= 1 && n <= 200)) return [];
    for(var i = 0; i < n; i++) out.push({id:uid(), name:lb + ' ' + (st + i), ref:uniq(slug(lb) + '-' + (st + i))});
  } else {
    String(o.names || '').split(/\n+/).map(function(x){ return x.trim(); }).filter(Boolean).slice(0, 200).forEach(function(nm){ out.push({id:uid(), name:nm, ref:uniq(slug(nm))}); });
  }
  return out;
}
function codesMakeLabel(ck){
  if(ck.kind === 'tisch'){ var n = Math.floor(+ck.n); return (n >= 1 && n <= 200 ? n : '…') + ' Codes anlegen'; }
  var k = String(ck.names || '').split(/\n+/).filter(function(x){ return x.trim(); }).length;
  return (k ? k + ' ' : '') + 'Codes anlegen';
}
function codesBody(f, ck){
  var items = codesOf(f), cs = f.settings.codes;
  if(!items.length){
    var kinds = [['tisch','Nummeriert','Tisch 1 bis 20, Zimmer, Kasse – ideal für Aufsteller.'],['filiale','Filialen & Standorte','Ein Code pro Standort: Köln, Bonn, Düsseldorf …'],['eigen','Eigene Namen','Frei benannt: Flyer, Messe, Schaufenster, Rechnung.']];
    var h = '<p class="hint" style="margin:0 0 12px">Ein Funnel, viele Codes. Jede Anfrage zeigt im Dashboard, über welchen Code sie kam – ohne den Funnel zu kopieren.</p>'
      + '<div class="modes">' + kinds.map(function(x){ return '<button class="mode'+(ck.kind===x[0]?' on':'')+'" data-ckind="'+x[0]+'"><b>'+x[1]+'</b><span>'+x[2]+'</span></button>'; }).join('') + '</div>';
    if(ck.kind === 'tisch') h += '<div class="row3" style="margin-top:12px"><div class="fld"><label>Bezeichnung</label><input class="inp" data-ck="label" value="'+esc(ck.label)+'" placeholder="Tisch"></div><div class="fld"><label>Anzahl</label><input class="inp" type="number" min="1" max="200" inputmode="numeric" data-ck="n" value="'+esc(ck.n)+'"></div><div class="fld"><label>Beginnt bei</label><input class="inp" type="number" min="0" inputmode="numeric" data-ck="start" value="'+esc(ck.start)+'"></div></div>';
    else h += '<div class="fld" style="margin-top:12px"><label>'+(ck.kind === 'filiale' ? 'Filialen' : 'Codes')+' – ein Name pro Zeile</label><textarea class="inp cdta" data-ck="names" rows="5" placeholder="'+(ck.kind === 'filiale' ? 'Köln Innenstadt&#10;Bonn&#10;Düsseldorf' : 'Flyer Herbst&#10;Messe Stand 12&#10;Schaufenster')+'">'+esc(ck.names)+'</textarea></div>';
    return h + '<div class="cdf end"><button class="btn pri" data-cmake>'+I('plus',14)+esc(codesMakeLabel(ck))+'</button></div>';
  }
  var kindName = {tisch:'Nummeriert', filiale:'Filialen & Standorte', eigen:'Eigene Namen'}[cs.kind] || 'Codes';
  return '<div class="cdh"><div><b>'+items.length+' Codes</b><span>'+esc(kindName)+'</span></div><span class="sp"></span>'
    + '<button class="btn sm" data-callcopy>'+I('copy',13)+'Alle Links kopieren</button><button class="btn sm pri" data-cprint>'+I('print',13)+'Alle drucken</button></div>'
    + '<div class="fld"><label>Überschrift auf dem Druckbogen</label><input class="inp" data-chead value="'+esc(cs.headline == null ? f.name : cs.headline)+'" placeholder="z. B. Wie war’s heute?"></div>'
    + '<div class="cdl">' + items.map(function(c){
        var u = codeUrl(f, c);
        return '<div class="cdr"><div class="cdq" data-cqr="'+esc(c.id)+'" aria-hidden="true"></div><div class="cdm"><input class="inp" data-cname="'+esc(c.id)+'" value="'+esc(c.name)+'" aria-label="Name des Codes"><span class="cdu" title="'+esc(u)+'">'+esc(u.replace(/^https?:\/\//, ''))+'</span></div>'
          + '<div class="cda"><button class="btn ghost sm ic" data-ccopy="'+esc(c.id)+'" title="Link kopieren" aria-label="Link kopieren">'+I('copy',14)+'</button><button class="btn ghost sm ic" data-cpng="'+esc(c.id)+'" title="QR-Code als PNG" aria-label="QR-Code als PNG speichern">'+I('down',14)+'</button><button class="btn ghost sm ic" data-cdel="'+esc(c.id)+'" title="Entfernen" aria-label="Code entfernen">'+I('trash',14)+'</button></div></div>';
      }).join('') + '</div>'
    + '<div class="cdf"><button class="btn sm" data-cadd>'+I('plus',13)+(cs.kind === 'tisch' ? esc(cs.label || 'Tisch') + ' ' + codesNextNo(f) + ' hinzufügen' : 'Code hinzufügen')+'</button><span class="sp"></span><button class="btn ghost sm" data-creset>Alle entfernen</button></div>'
    + '<p class="hint">Namen kannst du jederzeit ändern – gedruckte Codes bleiben gültig.'+(REMOTE ? '' : ' Im Demo-Modus sind die Links noch nicht erreichbar.')+'</p>';
}
/* QR-Code in ein Element zeichnen (gleiche Bibliothek wie drawQR) */
function qrInto(box, url, px){
  if(!qrLoading) qrLoading = loadScript('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js');
  return qrLoading.then(function(){ box.innerHTML = ''; new window.QRCode(box, {text:url, width:px, height:px, colorDark:'#1c2e3d', colorLight:'#ffffff', correctLevel:window.QRCode.CorrectLevel.M}); return box.querySelector('canvas'); });
}
function drawCodeQRs(root, f){ codesOf(f).forEach(function(c){ var b = root.querySelector('[data-cqr="'+c.id+'"]'); if(b) qrInto(b, codeUrl(f, c), 112); }); }
function codeCanvas(f, c, px){ return qrInto(document.createElement('div'), codeUrl(f, c), px || 1024); }
function codePng(f, id){
  var c = codesOf(f).filter(function(x){ return x.id === id; })[0]; if(!c) return;
  codeCanvas(f, c, 1024).then(function(cv){ if(!cv) return; var a = document.createElement('a'); a.download = 'qr-' + slug(f.name) + '-' + c.ref + '.png'; a.href = cv.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); }, function(){ toast('QR-Bibliothek konnte nicht geladen werden'); });
}
/* Druckbogen: vier Karten im A6-Format pro A4-Seite, mit Schnittkante – im Druckdialog „Als PDF sichern“ */
function printCodes(f){
  var items = codesOf(f), cs = f.settings.codes || {}, head = (cs.headline == null ? f.name : cs.headline) || '';
  var w = window.open('', '_blank'); if(!w){ toast('Bitte Pop-ups für TapTell erlauben, um den Druckbogen zu öffnen'); return; }
  w.document.write('<!doctype html><title>QR-Codes</title><p style="font:14px system-ui;padding:24px">Druckbogen wird erstellt …</p>');
  Promise.all(items.map(function(c){ return codeCanvas(f, c, 800).then(function(cv){ return cv ? cv.toDataURL('image/png') : ''; }); })).then(function(imgs){
    var cards = items.map(function(c, i){ return '<div class="card"><h1>'+esc(head)+'</h1><img src="'+imgs[i]+'" alt=""><p class="cta">Code scannen – dauert keine Minute</p><p class="nm">'+esc(c.name)+'</p></div>'; }).join('');
    var css = '@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,Arial,sans-serif;color:#0c0c14;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
      + '.sheet{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:148.5mm;width:210mm}'
      + '.card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5mm;padding:10mm;text-align:center;outline:.2mm dashed #d4d4d8;outline-offset:-.1mm;break-inside:avoid}'
      + '.card h1{margin:0;font-size:7mm;line-height:1.15;font-weight:650;letter-spacing:-.02em;max-width:80mm}'
      + '.card img{width:62mm;height:62mm;image-rendering:pixelated}'
      + '.cta{margin:0;font-size:3.6mm;color:#52525b}.nm{margin:0;font-size:4.2mm;font-weight:600;padding:1.5mm 4mm;border-radius:99px;background:#f4f4f5}'
      + '@media screen{body{background:#e4e4e7;padding:24px}.sheet{margin:0 auto;background:#fff;box-shadow:0 10px 40px rgba(0,0,0,.15)}.bar{position:sticky;top:0;display:flex;gap:12px;align-items:center;justify-content:center;margin:-24px -24px 24px;padding:12px;background:#fff;box-shadow:0 1px 0 #e4e4e7;font-size:14px}.bar button{font:600 14px system-ui;height:36px;padding:0 16px;border-radius:8px;border:0;background:#0c0c14;color:#fff;cursor:pointer}.bar button:active{transform:scale(.97)}}'
      + '@media print{.bar{display:none}}';
    w.document.open();
    w.document.write('<!doctype html><html lang="de"><head><meta charset="utf-8"><title>QR-Codes – '+esc(f.name)+'</title><style>'+css+'</style></head><body><div class="bar">'+items.length+' Codes · 4 pro Seite (A6) · an den gestrichelten Linien schneiden<button onclick="print()">Drucken oder als PDF sichern</button></div><div class="sheet">'+cards+'</div></body></html>');
    w.document.close();
  }, function(){ w.close(); toast('QR-Bibliothek konnte nicht geladen werden'); });
}
/* Kontakte: Filter nach Herkunft */
function originSelect(){
  var ls = scopedLeads().filter(function(l){ return notFb(l) && (S.cf.funnel === 'all' || l.funnelId === S.cf.funnel); }), seen = {}, opts = [];
  if(S.cf.funnel !== 'all') codesOf(getF(S.cf.funnel)).forEach(function(c){ if(!seen[c.ref]){ seen[c.ref] = 1; opts.push([c.ref, c.name]); } });
  ls.forEach(function(l){ var r = leadRef(l); if(r && !seen[r]){ seen[r] = 1; opts.push([r, leadOrigin(l)]); } });
  if(!opts.length) return '';
  return '<select class="inp" style="width:180px;height:36px" id="ccode" aria-label="Herkunft"><option value="all">Alle Herkünfte</option>'+opts.map(function(o){ return '<option value="'+esc(o[0])+'"'+(S.cf.code===o[0]?' selected':'')+'>'+esc(o[1])+'</option>'; }).join('')+'</select>';
}
/* Analytics: Anfragen (und Aufrufe, wenn gemessen) pro Code */
function originHtml(f, ls){
  var codes = codesOf(f), counts = {}, last = {}, sum = {};
  ls.forEach(function(l){ var r = leadRef(l); if(!r) return; counts[r] = (counts[r] || 0) + 1; sum[r] = (sum[r] || 0) + (l.total || 0); if(!last[r] || l.createdAt > last[r]) last[r] = l.createdAt; });
  var refs = codes.map(function(c){ return c.ref; }); Object.keys(counts).forEach(function(r){ if(refs.indexOf(r) < 0) refs.push(r); });
  if(!refs.length) return '';
  var scans = insightsOf(f).codes, tot = ls.filter(function(l){ return leadRef(l); }).length, mx = 0;
  refs.forEach(function(r){ mx = Math.max(mx, counts[r] || 0); });
  refs.sort(function(a, b){ return (counts[b] || 0) - (counts[a] || 0); });
  return '<div class="card ins"><div class="ch"><h3>Nach Herkunft</h3><p>'+tot+' von '+ls.length+' Anfragen über Codes</p><span style="flex:1"></span>'+(isAdmin()?'<button class="btn sm" data-a="pubcodes" data-id="'+f.id+'">'+I('qr',13)+'Codes verwalten</button>':'')+'</div><div class="cb" style="padding:0">'
    + '<table class="t ex"><thead><tr><th>Code</th>'+(scans?'<th class="r">Aufrufe</th>':'')+'<th>Anfragen</th>'+(scans?'<th class="r">Quote</th>':'')+'<th class="r">Ø Wert</th><th class="r">Zuletzt</th></tr></thead><tbody>'
    + refs.map(function(r){ var n = counts[r] || 0, sc = scans ? (+scans[r] || 0) : 0, pc = mx ? Math.round(n / mx * 100) : 0;
        return '<tr data-a="origin" data-id="'+f.id+'" data-ref="'+esc(r)+'"><td><span class="nm">'+esc(refName(f, r))+'</span>'+(codes.some(function(c){ return c.ref === r; }) ? '' : ' <span class="tag">nicht in der Liste</span>')+'</td>'+(scans?'<td class="r">'+fmtNum(sc)+'</td>':'')+'<td><div class="xq n"><i style="width:'+pc+'%"></i></div><span class="xqv">'+n+'</span></td>'+(scans?'<td class="r">'+(sc ? Math.round(n / sc * 100) + ' %' : '–')+'</td>':'')+'<td class="r">'+(n && sum[r] ? FP.money(sum[r] / n) : '–')+'</td><td class="r sub">'+(last[r] ? fmtRel(last[r]) : '–')+'</td></tr>';
      }).join('')
    + '</tbody></table></div></div>';
}
function slug(s){ return String(s).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }

