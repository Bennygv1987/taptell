/* ================= EVENTS ================= */
var ACT = {
  logout:function(){ logout(); },
  ccPreview:function(){ var ph = $('#canvas .phone'); FP.showConsent(F(), {preview:true, container:ph || null}); },
  capiTest:function(){ autoTest(F(), 'meta'); },
  shrinkImages:async function(el){
    var f = F(), list = heavyImages(f); if(!f || !list.length || el.disabled) return;
    el.disabled = true; el.innerHTML = I('images',13)+'Wird verkleinert …';
    var before = funnelBytes(f), done = 0;
    snap(true);
    for(var i = 0; i < list.length; i++){ var out = await shrinkImage(list[i].o[list[i].k], list[i].w); if(out){ list[i].o[list[i].k] = out; done++; } }
    if(done) touch();
    if(F() === f){ if(done) renderCanvas(true); renderRight(); }
    toast(done ? (done > 1 ? done+' Bilder' : '1 Bild')+' verkleinert: '+fmtSize(before)+' → '+fmtSize(funnelBytes(f))+'. Mit „Veröffentlichen“ geht es live.' : 'Die Bilder sind schon so klein wie möglich.');
  },
  afid:function(el){ S.afid = el.getAttribute('data-id'); render(); },
  trash:function(){ trashModal(); },
  find:function(){ openFind(); },
  mkFunnel:function(){ mkFunnelModal(F()); },
  errDone:function(el){ errDone(el.getAttribute('data-id')); },
  errCopy:function(el){ var x = ERR.list.filter(function(y){ return String(y.id) === el.getAttribute('data-id'); })[0]; if(x) copyText(JSON.stringify(x, null, 2), 'Fehler kopiert'); },
  refreshStats:async function(el){
    if(el.classList.contains('busy')) return;
    el.classList.add('busy'); el.setAttribute('aria-busy', 'true');
    var t0 = Date.now(), err = null;
    try{ await refreshStats(); }catch(e){ err = e; }
    await new Promise(function(r){ setTimeout(r, Math.max(0, 450 - (Date.now() - t0))); }); /* eine Umdrehung, sonst flackert es */
    if(err){ el.classList.remove('busy'); el.removeAttribute('aria-busy'); toast('Aktualisieren hat nicht geklappt: ' + (err.message || 'keine Verbindung')); return; }
    render(); toast('Zahlen aktualisiert');
  },
  pubcodes:function(el){ var f = getF(el.getAttribute('data-id')); if(f) publishModal(f, {share:'codes'}); },
  origin:function(el){ if(isFbF(getF(el.getAttribute('data-id')))){ S.fb = fbNew(); S.fb.funnel = el.getAttribute('data-id'); S.fb.code = el.getAttribute('data-ref'); return go('feedback'); } S.cf = {funnel:el.getAttribute('data-id'), status:'all', q:'', code:el.getAttribute('data-ref')}; S.csel = {}; go('contacts'); },
  dsPick:function(el){ dsSet('me', el.getAttribute('data-v') === '1'); toast(dsOn() ? 'Neues Design aktiv' : 'Klassisches Design aktiv'); },
  edSheet:function(el){ edSheet(el.getAttribute('data-v')); },
  theme:function(){ var t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; document.documentElement.setAttribute('data-theme', t); var tc = $('#tcol'); if(tc) tc.content = t === 'dark' ? '#09090b' : '#fafafa'; try{ localStorage.setItem('tt-theme', t); }catch(e){} render(); },
  accent:function(el){ var v = accentOk(el.getAttribute('data-v') || ''); if((db.accent || '') === v) return; db.accent = v; applyAccent(v); save(true); render(); toast('Dashboard-Farbe: ' + ACCENTS.filter(function(a){ return a[0] === v; })[0][1]); },
  profile:function(){ var u = (db.users||[]).filter(function(x){ return x.id === S.user.id; })[0] || S.user; profileModal(Object.assign({}, S.user, {avatar:S.user.avatar || u.avatar || ''})); },
  demoLogin:function(el){ var u = (db.users||[]).filter(function(x){ return x.id === el.getAttribute('data-id'); })[0]; if(u) loginLocal(u); },
  forgot:function(){ promptBox('Passwort zurücksetzen','Deine E-Mail-Adresse', ($('#lmail')||{}).value || '', function(v){ sb.auth.resetPasswordForEmail(v, {redirectTo:location.origin + location.pathname}).then(function(r){ toast(r.error ? r.error.message : 'Falls ein Zugang existiert, ist der Link unterwegs.'); }); }); },
  endAs:function(){ S.as = null; S.view = 'customers'; render(); },
  viewAs:function(el){ viewAs(el.getAttribute('data-id')); },
  newClient:function(){ newClient(); },
  openClient:function(el){ clientModal(el.getAttribute('data-id')); },
  portalPreview:function(el, e){ if(e.target.closest('[data-a]') !== el) return; openPreview(getF(el.getAttribute('data-id'))); },
  portalLeads:function(el){ if(isFbF(getF(el.getAttribute('data-id')))){ S.fb = fbNew(); S.fb.funnel = el.getAttribute('data-id'); return go('feedback'); } if(isBwF(getF(el.getAttribute('data-id')))) return go('bewerber'); S.cf = {funnel:el.getAttribute('data-id'), status:'all', q:'', code:'all'}; go('contacts'); },
  portalStats:function(el){ S.afid = el.getAttribute('data-id'); go('analytics'); },
  portalQR:function(el){ var f = getF(el.getAttribute('data-id')); modal({title:'QR-Code', sub:f.name, body:'<div class="qrwrap"><div id="qrbox" class="qrbox"></div><div style="flex:1"><p class="hint" style="margin-top:0">Scannen öffnet den Funnel direkt. Für Flyer, Rechnungen oder Aufsteller.</p><div id="qrdl"></div></div></div>', onOpen:function(){ drawQR(publicUrl(f)); }}); },
  portalLink:function(el){ copyText(publicUrl(getF(el.getAttribute('data-id'))), 'Link kopiert'); },
  nav:function(el){ if(el.getAttribute('data-v') === 'markt') return mkOpen(); go(el.getAttribute('data-v')); },
  edit:function(el){ go('editor', el.getAttribute('data-id')); },
  newFunnel:function(){ newFunnelModal(); },
  scope:function(el){ scopeMenu(el); },
  msgLook:function(){ msgLook(); }, msgTest:function(el){ msgTest(el); }, msgUse:function(el){ msgUse(el); }, msgStop:function(el){ msgStop(el); }, msgAgain:function(el){ msgAgain(el); }, msgLock:function(el){ msgLock(el); }, msgSwipe:function(el){ msgSwipe(el); },
  lbkG:function(el){ lbkGroup(el); },
  lbkNew:function(){ var b = $('#lbk'); if(b) b.classList.add('wait'); lbkLoad(); },
  mmore:function(el){ var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    dropdown(el, (S.mRest || []).map(function(n){ return {k:'n'+n[0], ic:S.view === n[0] ? 'check' : n[2], l:n[1] + (n[3] ? ' (' + n[3] + ')' : ''), fn:function(){ if(n[0] === 'markt') return mkOpen(); go(n[0]); }}; })
      .concat(['-'], isAdmin() ? [] : [{k:'theme', ic:dark ? 'sun' : 'moon', l:dark ? 'Helles Design' : 'Dunkles Design', fn:function(){ ACT.theme(); }}], [{k:'out', ic:'ext', l:'Abmelden', fn:function(){ logout(); }}])); },
  setTab:function(el){ S.setTab = el.getAttribute('data-v'); render(); var m = $('#main'); if(m) m.scrollTop = 0; var b = $('.stn-n .on'); if(b) b.focus({preventScroll:true}); },
  landing:function(el){ var v = landingV(el.getAttribute('data-v')); if(landingV(db.landing) === v) return; db.landing = v; save(true); render(); toast('Startseite: ' + LANDINGS[v][0] + ' ist aktiv'); },
  fmenu:function(el){ funnelMenu(el, el.getAttribute('data-id')); },
  openFold:function(el){ S.folder = el.getAttribute('data-id'); render(); var b = S.folder ? $('.foout') : $('.fob'); if(b) b.focus({preventScroll:true}); },
  foldMenu:function(el){ folderMenu(el, el.getAttribute('data-id')); },
  editFold:function(el){ folderModal(el.getAttribute('data-id')); },
  newFold:function(){ folderModal(''); },
  ffilter:function(el){ S.filter = el.getAttribute('data-v'); render(); },
  lfile:function(el){ openLeadFile(el.getAttribute('data-p')); },
  geo:function(el){ var l = db.leads.filter(function(x){ return x.id === el.getAttribute('data-id'); })[0]; if(l) openGeo(l); },
  bwst:function(el){ S.bw.status = el.getAttribute('data-v'); render(); },
  cstat:function(el){ S.cf.status = el.getAttribute('data-v'); S.csel = {}; render(); },
  ckind:function(el){ S.cf.kind = el.getAttribute('data-v'); S.cf.funnel = 'all'; S.cf.low = false; S.csel = {}; render(); },
  fbT:function(el){ S.fb.t = el.getAttribute('data-v'); render(); },
  fbS:function(el){ S.fb.st = el.getAttribute('data-v'); render(); },
  fbR:function(el){ var v = el.getAttribute('data-v'); S.fb.r = S.fb.r === v ? 'all' : v; render(); },
  fbC:function(){ S.fb.code = 'all'; if(S.fb.auto) S.fb.funnel = 'all'; S.fb.auto = false; render(); },
  fbN:function(){ S.fb.n = (S.fb.n || 20) + 20; render(); },
  fbTh:function(el){ var v = el.getAttribute('data-v'); S.fb.th = S.fb.th === v ? '' : v; render(); },
  fbQr:function(el){ if(el.classList.contains('on')) return ACT.fbC(); if(S.fb.funnel === 'all') S.fb.auto = true; S.fb.funnel = el.getAttribute('data-id') || 'all'; S.fb.code = el.getAttribute('data-ref'); render(); },
  akind:function(el){ S.akind = el.getAttribute('data-v'); S.afid = null; S.asrc = ''; render(); },
  clow:function(){ S.cf.low = !S.cf.low; S.csel = {}; render(); },
  lead:function(el){ openLead(el.getAttribute('data-id')); },
  push:function(){ openPush(); },
  resetClient:function(el){ var c = clientById(el.getAttribute('data-id')); if(!c) return; resetData(db.funnels.filter(function(f){ return f.clientId === c.id; }).map(function(f){ return f.id; }), 'alle Funnels von „' + c.name + '“'); },
  homeP:function(el){ S.hp = el.getAttribute('data-v'); render(); },
  homeT:function(el){ S.htab = el.getAttribute('data-v'); render(); },
  homeCal:function(el){ var b = S.hcal ? new Date(S.hcal) : new Date(); b.setDate(1); b.setMonth(b.getMonth() + (+el.getAttribute('data-v'))); S.hcal = b.getTime(); render(); },
  homeDay:function(el){ S.hsel = el.getAttribute('data-v'); var box = el.closest('.hcal'); if(!box) return render(); var tmp = document.createElement('div'); tmp.innerHTML = homeCal(scopedLeads()); var nb = tmp.firstElementChild; nb.classList.add('hrv'); box.replaceWith(nb); nb.style.opacity = 1; },
  aspick:function(el){ asMenu(el); },
  bulkwho:function(el){ bulkWho(el); },
  homeStand:function(el){ dueMenu(el); },
  homeMore:function(){ S.hdue = !S.hdue; render(); },
  homeDone:function(el){ var id = el.getAttribute('data-id'), l = db.leads.filter(function(x){ return x.id === id; })[0]; if(!l) return; var prev = l.status, li = el.closest('li'), box = el.closest('.hneed');
    var fbk = isFb(l), pn = l.notes; if(fbk) fbSetSt(l, 'erledigt'); else stSet(l, 'kontaktiert'); save(); if(li) li.classList.add('out');
    var upd = function(){ var n = box ? box.querySelectorAll('.htodo li:not(.out)').length : 0; var c = box && box.querySelector('[data-hcnt]'); if(c) c.textContent = n ? n + ' offen' : 'erledigt'; var dn = box && box.querySelector('.hdone'); if(dn) dn.hidden = !!n; };
    upd(); toast('„'+(l.name || l.email || 'Eingang')+'“ als '+(fbk ? 'erledigt' : 'kontaktiert')+' markiert', 'Rückgängig', function(){ l.status = prev; l.notes = pn; save(); if(li) li.classList.remove('out'); upd(); }); },
  geoText:function(){ copyText('Wenn du unser Formular ausfüllst, ermitteln wir aus deiner IP-Adresse deinen ungefähren Standort (Stadt und Region) und speichern ihn zusammen mit deiner Anfrage. Die IP-Adresse selbst speichern wir dabei nicht. Außerdem speichern wir Gerätetyp, Browser und die Bearbeitungsdauer je Seite. Wir nutzen diese Angaben, um Anfragen besser einzuordnen und das Formular zu verbessern. Rechtsgrundlage ist unser berechtigtes Interesse (Art. 6 Abs. 1 lit. f DSGVO).', 'Mustertext kopiert. Bitte vor der Nutzung prüfen lassen.'); },
  csv:function(){ copyText(leadsCsv(), 'CSV kopiert – in Excel/Numbers einfügen'); },
  bulk:function(el){ var v = el.getAttribute('data-v'); db.leads.forEach(function(l){ if(S.csel[l.id] && l.status !== v) stSet(l, v); }); S.csel = {}; save(); render(); toast('Status aktualisiert'); },
  bulkdel:function(){ trashLeads(db.leads.filter(function(l){ return S.csel[l.id]; })); S.csel = {}; render(); },
  leadTrash:function(){ leadTrashModal(); },
  manual:function(el){ manualModal(el.getAttribute('data-v')); },
  wwt:function(el){ wwtBox(el.getAttribute('data-id')); },
  wwtOn:function(el){ el.disabled = true; wwtSave(el.getAttribute('data-id'), true).then(function(ok){ if(ok) toast('TapTell passt jetzt auf'); else el.disabled = false; }); },
  wwtNo:function(el){ el.disabled = true; wwtSave(el.getAttribute('data-id'), false).then(function(ok){ if(!ok) el.disabled = false; }); },
  alertDone:function(el){ alertDone(el.getAttribute('data-id')); },
  socOpen:function(el){ socOpen(el.getAttribute('data-id')); },
  socReview:function(){ socReview(); },
  socMonth:function(el){ socMonth(el.getAttribute('data-m')); },
  siteDays:function(el){ SITE.days = +el.getAttribute('data-v'); SITE.err = ''; $('#sitec').innerHTML = siteBody(); siteLoad(); },
  backupNow:function(){ backupNow(); },
  backupGet:function(){ backupGet(); },
  exportAll:function(){ copyText(JSON.stringify(db), 'Backup kopiert'); },
  importJ:function(){ var v = ($('#impj')||{}).value; if(!v) return; try{ var o = JSON.parse(v);
      /* Live würde das alles löschen, was nicht in der Datei steht. Echte Backups spielt supabase/backup-einspielen.mjs ein. */
      if(o.funnels && o.leads && REMOTE) toast('Komplette Backups lassen sich hier nicht einspielen, nur einzelne Funnels');
      else if(o.funnels && o.leads){ confirmBox('Backup importieren?','Alle aktuellen Daten werden durch das Backup ersetzt.','Importieren',function(){ db = o; save(true); render(); toast('Backup importiert'); }); }
      else if(o.pages && o.theme){ o.id = uid()+uid().slice(0,4); o.status = 'draft'; o.createdAt = o.updatedAt = Date.now(); o.stats = {views:0,starts:0,completes:0,pages:{},daily:{}}; o.settings = o.settings || {currency:'EUR'}; db.funnels.unshift(o); save(); toast('Funnel importiert'); go('funnels'); }
      else toast('Unbekanntes Format');
    }catch(e){ toast('Ungültiges JSON'); } },
  // editor
  ltab:function(el){ S.ltab = el.getAttribute('data-v'); renderLeft(); },
  rtab:function(el){ var v = el.getAttribute('data-v'); if(v === 'el' && !selBlock()) return; S.rtab = v; renderRight(); },
  /* Beta-Effekte direkt im Handy ansehen, ohne Funnel durchzuklicken */
  fxTry:function(el){
    var scr = $('#scr'); if(!scr) return;
    var tv = el.getAttribute('data-v');
    if(tv === 'tap' || tv === 'btn' || tv === 'el'){
      var sb = tv === 'el' ? selBlock() : null, o;
      if(sb) o = scr.querySelector('[data-act][data-bid="'+sb.id+'"]');
      else if(tv === 'tap') o = scr.querySelector('.fp-opt,.fp-chip,.fp-cv,.fp-cb');
      else { var bl = [].filter.call(scr.querySelectorAll('.fp-btn,.fp-auto'), function(x){ return x.offsetParent; }); o = bl[bl.length - 1]; }
      if(!o){ toast(tv === 'btn' ? 'Auf dieser Seite gibt es keinen Button' : 'Auf dieser Seite gibt es keine Antwort zum Antippen'); return; }
      var ob = (curPage().blocks || []).filter(function(x){ return x.id === o.getAttribute('data-bid'); })[0] || null, isB = o.classList.contains('fp-btn') || o.classList.contains('fp-auto');
      var cfg = FP.tapCfg(F().theme, curPage(), ob, isB);
      if(cfg && ob && ob.type === 'rating' && !FP.TAP_RATE[cfg.k]) cfg = null;
      if(!cfg){ toast('Hier ist kein Tipp-Effekt aktiv'); return; }
      o.scrollIntoView({block:'nearest'});
      var cb = o.classList.contains('fp-cb'), cls = isB || o.classList.contains('fp-star') ? '' : cb ? 'on' : 'sel', had = cls && o.classList.contains(cls);
      if(cls) o.classList.add(cls);
      var r = o.getBoundingClientRect(); FP.fxHit(o, cfg, {clientX:r.left + r.width * .7, clientY:r.top + r.height * .4}, cb ? o.querySelector('.box') : null);
      if(cls && !had) setTimeout(function(){ o.classList.remove(cls); }, 1100);
      return;
    }
    if(el.getAttribute('data-v') === 'conf'){ FP.confetti(scr, F(), {contained:true}); return; }
    var fp = scr.querySelector('.fp'), cs = fp ? getComputedStyle(fp) : null, vars = cs ? ['--p','--pt','--ff'].map(function(k){ var x = cs.getPropertyValue(k).trim(); return x ? k + ':' + x + ';' : ''; }).join('') : '';
    var bs = scr.querySelectorAll('.fp-btn'), btn = bs.length ? bs[bs.length - 1] : null;
    if(btn && btn.offsetParent) btn.scrollIntoView({block:'nearest'});
    FP.fxSent(btn && btn.offsetParent ? btn : null, scr, true, vars, function(){ renderCanvas(true); });
  },
  tlTry:function(){ var b = selBlock(), e = b && $('#scr .fp-b[data-bid="'+b.id+'"] .fp-tl'); if(e) FP.tlPlay(e); },
  foldTry:function(){ var b = selBlock(), w = b && $('#scr .fp-b[data-bid="'+b.id+'"] .fp-fold'); if(w) FP.foldSet(w, !w.classList.contains('open')); },
  slideTry:function(){
    var b = selBlock(), sl = b && $('#scr .fp-sl[data-sl="'+b.id+'"]'); if(!sl) return;
    var k = sl.querySelector('.slk'), an = b.props.slideAnim || 'fill', max = sl.clientWidth - k.offsetWidth - k.offsetLeft * 2;
    sl.classList.remove('done'); k.style.transform = 'translateX(' + max + 'px)'; sl.style.setProperty('--sp', 1);
    if(an === 'pill'){ var lb = sl.querySelector('.sld b'); sl.style.setProperty('--cw', Math.min(sl.clientWidth, lb.offsetWidth + 82) + 'px'); }
    setTimeout(function(){ sl.classList.add('done'); if(an === 'confetti'){ var kr = k.getBoundingClientRect(); FP.fxHit(sl, {k:'confetti'}, {clientX:kr.left + kr.width / 2, clientY:kr.top + kr.height / 2}); } if(an === 'glow') FP.fxHit(sl, {k:'shine'}); }, 340);
    setTimeout(function(){ if(!sl.isConnected) return; sl.classList.remove('done'); k.style.transform = ''; sl.style.setProperty('--sp', 0); }, 2400);
  },
  tapGrad:function(el){ var sc = el.getAttribute('data-scope'), g = el.getAttribute('data-v').split(','); snap(true); setScoped(sc, el.getAttribute('data-k1'), g[0]); setScoped(sc, el.getAttribute('data-k2'), g[1]); renderCanvas(true); renderRight(); },
  tapAll:function(){
    var b = selBlock(); if(!b || !b.props.tapFx) return; var f = F(), p = b.props, isBtn = b.type === 'button'; snap(true);
    f.theme[isBtn ? 'fxBtn' : 'fxTap'] = p.tapFx === 'none' ? '' : p.tapFx;
    if(p.tapC){ f.theme.fxTapC = p.tapC === 'main' ? '' : p.tapC; f.theme.fxTapC1 = p.tapC1 || ''; f.theme.fxTapC2 = p.tapC2 || ''; }
    f.pages.forEach(function(pg){ delete pg[isBtn ? 'btnFx' : 'tapFx']; (pg.blocks || []).forEach(function(x){ if(x.props && (x.type === 'button') === isBtn) ['tapFx','tapC','tapC1','tapC2'].forEach(function(k){ delete x.props[k]; }); }); });
    touch(); renderCanvas(true); renderRight(); toast((isBtn ? 'Alle Buttons' : 'Alle Antworten') + ' im Funnel nutzen jetzt „' + tapName(f.theme[isBtn ? 'fxBtn' : 'fxTap']) + '“');
  },
  device:function(el){ S.device = el.getAttribute('data-v'); renderEditor(); },
  devPick:function(el, e){ if(e) e.stopPropagation(); var cur = curDevice().k; dropdown(el, DEVICES.map(function(d){ return {k:d.k, l:d.n+' · '+d.w+' × '+d.h, ic:d.k === cur ? 'check' : 'mobile', fn:function(){ try{ localStorage.setItem('tt-phone', d.k); }catch(x){} renderEditor(); }}; })); },
  lpToggle:function(){ var off = !lpOff(); try{ localStorage.setItem('tt-lp', off ? '0' : '1'); }catch(x){} var ed = $('.ed'); if(ed) ed.classList.toggle('lp-off', off); var b = $('[data-a="lpToggle"]'); if(b) b.setAttribute('aria-pressed', !off); setTimeout(function(){ var el = S.sel && $('#scr .fp-b.sel'); if(el) placeTool(el); }, 280); },
  undo:undo, redo:redo,
  preview:function(){ openPreview(F(), S.pi); },
  jobEdit:function(){ jobModal(F()); },
  publish:function(){ var f = F(); if(firstLive(f)) startCheckModal(f); else publishModal(f); },
  /* Schnell veröffentlichen: ein Klick, kein Fenster. Nur bei Fehlern (z. B. Sprungziel fehlt) öffnet sich die Prüfung. */
  quickPublish:function(el){
    var f = F(); if(!f || el.classList.contains('done')) return;
    if(firstLive(f)){ startCheckModal(f); return; }
    if(f.status === 'live' && !PUB_PENDING && !pubDirty(f)){ toast('Schon alles online'); return; }
    if(funnelChecks(f).some(function(c){ return c.lvl === 'err'; })){ toast('Erst die markierten Probleme beheben'); publishModal(f); return; }
    var was = f.status; pubToast(f, was === 'live' ? 'Änderungen sind online' : 'Funnel ist live'); publishNow(f); pubUi();
    el.classList.add('done'); el.setAttribute('aria-label', 'Veröffentlicht');
    setTimeout(function(){ if(el.isConnected){ el.classList.remove('done'); el.setAttribute('aria-label', 'Sofort veröffentlichen'); } }, 1600);
  },
  versions:function(){ versionsModal(F()); },
  addLib:function(el){ addFromLibClick(el.getAttribute('data-lib')); },
  page:function(el, e){ if(e.target.closest('[data-a="pmenu"]')) return; selectPage(+el.getAttribute('data-i')); },
  pmenu:function(el, e){ e.stopPropagation(); var i = +el.getAttribute('data-i'), f = F(); dropdown(el, [
    {k:'r', l:'Umbenennen', ic:'type', fn:function(){ promptBox('Seite umbenennen','Name',f.pages[i].name,function(v){ snap(true); f.pages[i].name = v; touch(); renderLeft(); renderCanvas(true); renderRight(); }); }},
    {k:'d', l:'Duplizieren', ic:'dup', fn:function(){ dupPage(i); }},
    {k:'p', l:'Ab hier testen', ic:'play', fn:function(){ openPreview(f, i); }},
    {k:'e', l:f.pages[i].end ? 'Keine Ende-Seite mehr' : 'Als Ende-Seite markieren', ic:'flag', fn:function(){ setPageEnd(i, !f.pages[i].end); }},
    '-', {k:'x', l:'Löschen', ic:'trash', danger:true, fn:function(){ delPage(i); }}]); },
  addPage:addPage,
  pEnd:function(){ setPageEnd(S.pi, !F().pages[S.pi].end); },
  abNew:function(){ abNew(); },
  abSwitch:function(el){ abSwitch(el.getAttribute('data-v')); },
  abStart:function(){ abStart(); },
  abPause:function(){ abPause(); },
  abRestart:function(){ abRestart(); },
  abEnd:function(el){ abEnd(el.getAttribute('data-v')); },
  abResult:function(){ S.afid = F().id; go('analytics'); },
  abOpen:function(el){ var i = +el.getAttribute('data-i'); go('editor', el.getAttribute('data-id')); S.pi = i; S.rtab = 'page'; renderEditor(); },
  pHide:function(el, e){ e.stopPropagation(); var f = F(), i = +el.getAttribute('data-i'), p = f.pages[i]; if(!p) return;
    if(!p.hidden && f.pages.filter(function(x){ return !x.hidden; }).length < 2){ toast('Mindestens eine Seite muss sichtbar bleiben'); return; }
    snap(true); p.hidden = !p.hidden; if(!p.hidden) delete p.hidden; touch(); renderLeft(); renderCanvas(true);
    toast(p.hidden ? '„'+p.name+'“ ausgeblendet – im Funnel übersprungen' : '„'+p.name+'“ wieder sichtbar'); },
  autoOpen:function(){ autoModal(F()); },
  listAdd:function(){ lists().push({id:uid(), name:'Neue Liste', clientId:'', emails:[]}); save(); render(); },
  chSkin:function(el){ var t = F().theme; snap(); t.dlgSkin = el.getAttribute('data-v'); Object.keys(t).forEach(function(k){ if(/^dlg_/.test(k)) delete t[k]; }); touch(); renderCanvas(true); renderRight(); renderLeft(); },
  chFace:function(el){ var t = F().theme, k = el.getAttribute('data-k'), v = el.getAttribute('data-v'); snap(); t[k] = t[k] === v ? '' : v; touch(); renderCanvas(true); renderRight(); },
  listDel:function(el){ var i = +el.getAttribute('data-i'); confirmBox('Liste löschen?', '„'+lists()[i].name+'“ wird aus allen Funnels entfernt.', 'Löschen', function(){ var id = lists()[i].id; lists().splice(i,1); db.funnels.forEach(function(f){ var a = f.settings.automation; if(!a) return; if(a.notify && a.notify.lists) a.notify.lists = a.notify.lists.filter(function(x){ return x !== id; }); (a.rules||[]).forEach(function(r){ r.lists = (r.lists||[]).filter(function(x){ return x !== id; }); }); }); save(); render(); }, true); },
  emoSet:function(el){ var b = selBlock(); if(!b) return; snap(true); b.props.emojis = el.getAttribute('data-v'); touch(); renderCanvas(true); renderRight(); },
  rrAdd:function(){ var b = selBlock(); if(!b) return; snap(true); var mx = FP.rateMax(b.props), r = b.props.routes || []; b.props.routes = r.concat([r.length ? {min:Math.min(mx, (+r[r.length-1].max||0)+1), max:mx, goto:''} : {min:1, max:Math.max(1, Math.floor(mx*0.6)), goto:''}]); touch(); renderRight(); renderLeft(); renderCanvas(true); },
  rrDel:function(el){ var b = selBlock(); if(!b) return; snap(true); b.props.routes.splice(+el.getAttribute('data-i'),1); touch(); renderRight(); renderLeft(); renderCanvas(true); },
  insVar:function(el){ varMenu(el); },
  insAnim:function(el){ animMenu(el); },
  btnIconPick:function(el){ btnIconMenu(el); },
  printReport:function(){ window.print(); },
  asrc:function(el){ S.asrc = el.getAttribute('data-v') || ''; render(); },
  ownVisits:function(){ var f = getF(S.afid); if(f) ownVisitsModal(f); },
  chAdd:function(){ var f = getF(S.afid); if(f && isAdmin()) chModal(f); },
  chEdit:function(el){ var f = getF(S.afid), c = f && chLog(f).filter(function(x){ return x.id === el.getAttribute('data-id'); })[0]; if(c && isAdmin()) chModal(f, c); },
  chDel:function(el){ var f = getF(S.afid); if(!f || !isAdmin()) return; var old = chLog(f).slice(); chSet(f, old.filter(function(x){ return x.id !== el.getAttribute('data-id'); })); save(true); render(); toast('Notiz gelöscht', 'Rückgängig', function(){ chSet(f, old); save(true); render(); }); },
  spell:function(el){ if(!isAdmin()) return; var x = spellFixes(scopedLeads()).filter(function(y){ return y.id === el.getAttribute('data-id'); })[0]; if(!x) return; var n = x.ls.length; confirmBox('Schreibweise angleichen?', '„'+x.from+'“ wird bei '+(n === 1 ? '1 Kontakt' : n+' Kontakten')+' zu „'+x.to+'“. Status und Notizen bleiben unverändert.', 'Angleichen', function(){ spellApply(x); save(true); render(); toast('Schreibweise angeglichen'); }); },
  amode:function(el){ S.amode = el.getAttribute('data-v') || ''; render(); },
  rgK:function(el){ var k = el.getAttribute('data-v'), r = rgOf(); S.ahour = null; S.rg = k === 'day' ? {k:k, a:r.n === 1 ? r.a : dayKey(Date.now())} : k === 'free' ? {k:k, a:r.a, b:r.b} : {k:k}; render(); },
  rgStep:function(el){ rgShift(+el.getAttribute('data-v')); render(); },
  rgDay:function(el){ S.ahour = null; S.rg = {k:'day', a:el.getAttribute('data-v')}; render(); },
  rgRetry:function(){ RG_ALL = {}; db.funnels.forEach(rgClear); render(); },
  dayH:function(el){ var f = getF(S.afid), h = +el.getAttribute('data-v'); if(!f) return; S.ahour = S.ahour === h ? null : h; dayPaint(f); var b = $$('.dayh')[h]; if(b) b.focus({preventScroll:true}); },
  cmpMode:function(el){ var f = getF(S.afid); if(!f) return; var c = cmpState(f); if(el.getAttribute('data-v') === 'free' && !c.a1){ var r = cmpRange(c, Date.now()); if(!r.err){ c.a1 = cmpInp(r.a[0]); c.a2 = cmpInp(r.a[1]); c.b1 = cmpInp(r.b[0]); c.b2 = cmpInp(r.b[1]); } } c.m = el.getAttribute('data-v'); cmpKeep(f); render(); },
  cmpSpan:function(el){ var f = getF(S.afid); if(!f) return; cmpState(f).span = +el.getAttribute('data-v') || 0; cmpKeep(f); render(); },
  cmpAt:function(el){ var f = getF(S.afid); if(!f) return; cmpState(f).at = el.getAttribute('data-v'); cmpKeep(f); render(); },
  cmpRetry:function(){ var f = getF(S.afid); if(!f) return; f._cmp = {}; cmpPaint(f); },
  chCmp:function(el){ var f = getF(S.afid), n = f && chLog(f).filter(function(x){ return x.id === el.getAttribute('data-id'); })[0]; if(!n) return; var c = cmpState(f); c.m = 'chg'; c.at = n.d + 'T' + (n.h || '00:00'); cmpKeep(f); S.amode = 'cmp'; render(); window.scrollTo(0, 0); },
  saDev:function(el){ S.adev = el.getAttribute('data-v') || ''; render(); },
  saPg:function(el){ var tr = document.querySelector('.sa-track'), sl = tr ? tr.scrollLeft : 0; S.apg = el.getAttribute('data-id'); render();
    var t2 = document.querySelector('.sa-track'); if(t2) t2.scrollLeft = sl;
    if(el.classList.contains('sa-tip')){ var d = document.querySelector('.sa-det'); if(d && d.scrollIntoView) d.scrollIntoView({block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); } },
  fontAdobe:function(){
    var cur = ((db.fonts.uploaded || []).filter(function(x){ return x.kit; })[0] || {}).kit || '';
    promptBox('Adobe Fonts verbinden', 'Projekt-ID deines Web-Projekts (fonts.adobe.com → Web-Projekte, z. B. „abc1def“). Leer lassen zum Trennen.', cur, function(v){
      v = String(v || '').trim().replace(/^https?:\/\/use\.typekit\.net\//, '').replace(/\.css$/, '');
      if(v && !/^[a-z0-9]{5,12}$/i.test(v)){ toast('Das sieht nicht nach einer Projekt-ID aus'); return; }
      db.fonts.uploaded = (db.fonts.uploaded || []).filter(function(x){ return !x.kit; }).concat(v ? [{name:'Adobe Fonts', kit:v, css:'https://use.typekit.net/'+v+'.css'}] : []);
      injectUploaded(); save(); toast(v ? 'Adobe Fonts verbunden' : 'Adobe Fonts getrennt'); if(S.view === 'editor') renderRight();
    });
  },
  flow:function(){ flowModal(); },
  pprev:function(){ if(S.pi > 0) selectPage(S.pi - 1); },
  pnext:function(){ if(S.pi < F().pages.length - 1) selectPage(S.pi + 1); },
  pjump:function(el){ pageJump(el); },
  pdup:function(el){ dupPage(+el.getAttribute('data-i')); },
  pdel:function(el){ delPage(+el.getAttribute('data-i')); },
  bup:function(){ moveBlock(-1); }, bdown:function(){ moveBlock(1); }, bdup:dupBlock, bcopy:copyBlock, bpaste:pasteBlock, pcopy:function(el){ copyPage(+el.getAttribute('data-i')); }, ppaste:pastePage, bdel:delBlock,
  seg:function(el){
    var scope = el.getAttribute('data-scope'), k = el.getAttribute('data-k'), v = el.getAttribute('data-v'); if(el.getAttribute('data-t') === 'number') v = +v;
    /* Text-Position wechseln: Der Pfeil bleibt genau dort, wo er hinzeigt, nur der Text wandert */
    var ab = k === 'textSide' && scope === 'p' && selBlock(), mid = function(){ var r = $('#scr .fp-b[data-bid="'+ab.id+'"] .ar'); if(!r) return null; r = r.getBoundingClientRect(); return {x:r.left + r.width / 2, y:r.top + r.height / 2}; }, m0 = ab && mid();
    snap(true); setScoped(scope, k, v); if(ab){ delete ab.props.tx; delete ab.props.ty; } renderCanvas(true);
    if(m0){ var m1 = mid(); if(m1 && (Math.abs(m0.x - m1.x) > .5 || Math.abs(m0.y - m1.y) > .5)){ ab.props.x = Math.round((+ab.props.x || 0) + m0.x - m1.x); ab.props.y = Math.round((+ab.props.y || 0) + m0.y - m1.y); touch(); renderCanvas(true); } }
    renderRight();
  },
  pack:function(el){ var f = F(), P0 = STYLE_PACKS[el.getAttribute('data-v')]; if(!P0) return; snap(true); Object.keys(P0.t).forEach(function(k){ f.theme[k] = P0.t[k]; });
    if(el.getAttribute('data-v') === 'glass'){ f.theme.bg = hexMix(f.theme.primary || '#4b4bf0', '#ffffff', .06); f.theme.bg2 = hexMix(f.theme.primary || '#4b4bf0', '#ffffff', .28); f.theme.surface = hexMix(f.theme.primary || '#4b4bf0', '#ffffff', .08); }
    else if(el.getAttribute('data-v') !== 'soft' && (f.theme.bg === '#eef0f3' || f.theme.bgGrad)){ f.theme.bg = '#ffffff'; f.theme.surface = '#f4f4f5'; f.theme.bgGrad = false; }
    ensureFonts(); touch(); renderCanvas(true); renderRight(); },
  logoColor:function(el){ var t = F().theme, c = el.getAttribute('data-v'); snap(true); t.primary = c; t.primaryText = onColor(c); touch(); renderCanvas(true); renderRight(); },
  pageAnim:function(el){
    var v = el.getAttribute('data-v'); snap(true); setScoped('t', 'animation', v); renderCanvas(true); renderRight();
    /* Vorschau im Handy: Klasse kurz setzen, damit der Übergang einmal abläuft */
    var pg = $('#canvas .fp-page'); if(!pg || v === 'none') return;
    pg.classList.add('fp-anim-' + v); clearTimeout(window.__animDemo); window.__animDemo = setTimeout(function(){ pg.classList.remove('fp-anim-' + v); }, 900);
  },
  optIc:function(el){ var b = selBlock(), o = b && b.props.options[+el.getAttribute('data-i')], v = el.getAttribute('data-v'); if(!o) return; snap(true); if(v) o.ic = v; else delete o.ic; touch(); renderCanvas(true); renderRight(); },
  spReset:function(){ var t = F().theme; snap(true); SP_KEYS.forEach(function(k){ delete t[k]; }); touch(); renderCanvas(true); renderRight(); },
  etab:function(el){ S.etab = el.getAttribute('data-v'); renderRight(); },
  autoBtn:function(){ autoToButton(); },
  accT:function(el){ var sec = el.closest('.acc'), id = el.getAttribute('data-id'), on = !sec.classList.contains('open'); sec.classList.toggle('open', on); el.setAttribute('aria-expanded', on); ACC[id] = on; try{ localStorage.setItem('tt-acc', JSON.stringify(ACC)); }catch(e){} },
  clearProp:function(el){ snap(true); setScoped(el.getAttribute('data-scope'), el.getAttribute('data-k'), ''); renderCanvas(true); renderRight(); },
  preset:function(el){ var f = F(), th = T.THEMES[el.getAttribute('data-v')]; snap(true); Object.keys(th).forEach(function(k){ if(k !== 'name') f.theme[k] = th[k]; }); if(!th.primaryText) f.theme.primaryText = '#ffffff'; f.theme.progress = th.progress || 'bar'; touch(); renderCanvas(true); renderRight(); },
  arrAdd:function(el){ var b = selBlock(), k = el.getAttribute('data-k'); snap(true); b.props[k] = (b.props[k]||[]).concat([k==='slots'?'18:00':'Neuer Eintrag']); touch(); renderCanvas(true); renderRight(); },
  arrDel:function(el){ var b = selBlock(), k = el.getAttribute('data-k'); snap(true); b.props[k].splice(+el.getAttribute('data-i'),1); touch(); renderCanvas(true); renderRight(); },
  olAdd:function(el){ var b = selBlock(), k = el.getAttribute('data-k'), sp = FIELDS[b.type].filter(function(x){ return x[0] === k; })[0]; snap(true); b.props[k] = (b.props[k] || []).concat([T.clone(sp[3].neu)]); touch(); renderCanvas(true); renderRight(); },
  olUp:function(el){ var a = selBlock().props[el.getAttribute('data-k')], i = +el.getAttribute('data-i'); if(i < 1) return; snap(true); a.splice(i - 1, 0, a.splice(i, 1)[0]); touch(); renderCanvas(true); renderRight(); },
  olImgDel:function(el){ snap(true); selBlock().props[el.getAttribute('data-k')][+el.getAttribute('data-i')][el.getAttribute('data-ok')] = ''; touch(); renderCanvas(true); renderRight(); },
  faqAdd:function(){ var b = selBlock(); snap(true); b.props.items.push({q:'Neue Frage?', a:'Antwort'}); touch(); renderCanvas(true); renderRight(); },
  faqDel:function(el){ var b = selBlock(); snap(true); b.props.items.splice(+el.getAttribute('data-i'),1); touch(); renderCanvas(true); renderRight(); },
  dayTgl:function(el){ var b = selBlock(), d = +el.getAttribute('data-v'), ex = (b.props.excludeDays||[]).slice(), ix = ex.indexOf(d); snap(true); if(ix >= 0) ex.splice(ix,1); else ex.push(d); b.props.excludeDays = ex; touch(); renderCanvas(true); renderRight(); },
  optAdd:function(){ var b = selBlock(); snap(true); var o = T.O('Neue Antwort', ''); b.props.options.push(o); touch(); renderCanvas(true); renderRight(); var ins = $$('#rp .ol'); if(ins.length){ ins[ins.length-1].focus(); ins[ins.length-1].select(); } },
  optFit:function(el){ var b = selBlock(), o = b && b.props.options[+el.getAttribute('data-i')]; if(!o) return; snap(true); var nx = o.fit === 'gut' ? 'nein' : o.fit === 'nein' ? '' : 'gut'; if(nx) o.fit = nx; else delete o.fit; touch(); LS_CACHE = {}; renderRight(); },
  optDel:function(el){ var b = selBlock(); if(b.props.options.length < 2) return toast('Mindestens eine Antwort erforderlich'); snap(true); b.props.options.splice(+el.getAttribute('data-i'),1); touch(); renderCanvas(true); renderRight(); },
  optMove:function(el){ var b = selBlock(), i = +el.getAttribute('data-i'), d = +el.getAttribute('data-d'), n = i + d; if(n < 0 || n >= b.props.options.length) return; snap(true); var o = b.props.options.splice(i,1)[0]; b.props.options.splice(n,0,o); touch(); renderCanvas(true); renderRight(); },
  optToggle:function(el){ S.openOpts = S.openOpts || {}; var id = el.getAttribute('data-oid'); S.openOpts[id] = !S.openOpts[id]; renderRight(); },
  optImgDel:function(el){ var b = selBlock(); snap(true); b.props.options[+el.getAttribute('data-i')].img = ''; touch(); renderCanvas(true); renderRight(); },
  srAdd:function(){ var pg = curPage(); snap(true); pg.scoreRoutes = (pg.scoreRoutes||[]).concat([{min:0, max:5, goto:''}]); touch(); renderRight(); renderLeft(); },
  srDel:function(el){ var pg = curPage(); snap(true); pg.scoreRoutes.splice(+el.getAttribute('data-i'),1); touch(); renderRight(); renderLeft(); },
  fstatus:function(el){ var f = F(); f.status = el.getAttribute('data-v'); touch(); renderEditor(); toast(f.status==='live'?'Funnel ist live':'Funnel ist Entwurf'); },
  padLink:function(el){ var scope = el.getAttribute('data-scope'), keys = el.getAttribute('data-keys').split(','), tgt = scope==='p'?selBlock().props:scope==='t'?F().theme:null; if(!tgt) return; snap(true);
    if(el.getAttribute('data-mode') === 'reset') keys.forEach(function(k){ delete tgt[k]; });
    else { var inp = el.closest('.fld').querySelector('input'), v = inp && inp.value !== '' ? +inp.value : +(inp && inp.placeholder) || 0; keys.forEach(function(k){ tgt[k] = v; }); }
    touch(); renderCanvas(true); renderRight(); },
  fmtPaint:function(){ fmtCopy(true); },
  fmtCopy:function(){ fmtCopy(false); },
  fmtPaste:function(){ var b = selBlock(); if(b) fmtApply(b); },
  swPick:function(el){ var w = el.closest('.colw'), tx = w && w.querySelector('.colr input[type=text]'); if(!tx) return; tx.value = el.getAttribute('data-c'); tx.dispatchEvent(new Event('input', {bubbles:true})); tx.dispatchEvent(new Event('change', {bubbles:true})); w.querySelectorAll('.sw').forEach(function(s){ s.classList.toggle('on', s === el); }); },
  swDel:function(el){ var h = swHost(); if(!h) return; h.o.swatches = (h.o.swatches || []).filter(function(x){ return x !== el.getAttribute('data-c'); }); save(); renderRight(); },
  styleReset:function(){ var b = selBlock(); if(!b) return; snap(true); STYLE_KEYS.forEach(function(k){ delete b.props[k]; }); touch(); renderCanvas(true); renderRight(); },
  fontAdd:function(){ promptBox('Google Font hinzufügen','Exakter Name wie auf fonts.google.com (z. B. „Josefin Sans“)','',function(v){
    v = v.replace(/\s+/g,' ').trim(); if(FP.FONTS.indexOf(v) >= 0 || (db.fonts.google||[]).indexOf(v) >= 0){ toast('Schrift ist schon verfügbar'); return; }
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = FP.fontLink(v);
    l.onload = function(){ db.fonts.google.push(v); fontsLoaded[v] = 1; save(); toast('„'+v+'“ hinzugefügt'); if(S.view === 'editor') renderRight(); };
    l.onerror = function(){ l.remove(); toast('„'+v+'“ wurde bei Google Fonts nicht gefunden'); };
    document.head.appendChild(l);
  }); },
  copyVar:function(el){ copyText(el.getAttribute('data-v'), 'Variable kopiert'); }
};

function setScoped(scope, k, v){
  var f = F();
  if(scope === 'p'){
    var b = selBlock(); if(b) b.props[k] = v;
    /* Verteilung gilt für beide Elemente in der Zeile */
    if(b && (k === 'halfPos' || k === 'halfGap')){ var bl = curPage().blocks, hp = FP.halfPartner(bl, bl.indexOf(b)); if(hp) hp.props[k] = v; }
  }
  else if(scope === 'pp'){ curPage()[k] = v; }
  else if(scope === 't'){ f.theme[k] = v; }
  else if(scope === 's'){ f.settings[k] = v; }
  touch();
}

document.addEventListener('click', function(e){
  var mediaPick = e.target.closest('[data-media-pick]');
  if(mediaPick && !mediaPick.closest('#cmb')){
    var imageInput = mediaPick.parentElement.querySelector('input[type=file]');
    mediaModal(function(src){ applyEditorImage(imageInput,src); }); return;
  }
  var ddWas = !!$('.dd') && !e.target.closest('.dd');
  if(!e.target.closest('.dd') && !e.target.closest('[data-a="fmenu"],[data-a="foldMenu"]') && !e.target.closest('[data-a="pmenu"]')) closeDD();
  // table row checkboxes / selects should not open lead
  var stb = e.target.closest('[data-a="stmenu"]'); if(stb){ stMenu(stb); return; }
  var lfb = e.target.closest('tr[data-a="lead"] [data-a="lfile"],[data-stop] [data-a="lfile"]'); if(lfb){ openLeadFile(lfb.getAttribute('data-p')); return; }
  var cpy = e.target.closest('[data-cpy]'); if(cpy){ copyText(cpy.getAttribute('data-cpy'), 'E-Mail kopiert'); mailCopied(cpy); return; }
  var stop = e.target.closest('[data-stop]');
  var cb = e.target.closest('[data-a="csel"]'); if(cb){ S.csel[cb.getAttribute('data-id')] = cb.checked; render(); return; }
  var ca = e.target.closest('[data-a="callsel"]'); if(ca){ var on = ca.checked; S.csel = {}; if(on) filteredLeads().forEach(function(l){ S.csel[l.id] = true; }); render(); return; }
  if(stop) return;
  /* Konfigurator-Leiste im Editor antippen: Liste auf- und zuklappen */
  var dkE = e.target.closest('#scr .dk-m,#scr .dk-g,#scr .dk-sc'); if(dkE){ var dkD = dkE.closest('[data-dock]'); FP.dockSet(dkD, !dkD.classList.contains('open')); return; }
  // canvas selection
  var blk = e.target.closest('#scr .fp-b[data-bid]');
  if(blk && !e.target.closest('#btool')){ selectBlock(blk.getAttribute('data-bid')); return; }
  var el = e.target.closest('[data-a]');
  /* Zeilen und Karten öffnen von überall die Details; nicht, wenn der Klick nur ein Menü schließt oder Text markiert wurde */
  if(el && el.getAttribute('data-a') === 'lead' && el.tagName !== 'BUTTON'){ var sl = getSelection(); if(ddWas || sl && !sl.isCollapsed && String(sl).trim() && el.contains(sl.anchorNode)) return; }
  if(el && ACT[el.getAttribute('data-a')]){ if(el.tagName === 'A') return; ACT[el.getAttribute('data-a')](el, e); return; }
  if(e.target.closest('#canvas') && !e.target.closest('.phone .fp-b') && !e.target.closest('.pnav') && !e.target.closest('#btool') && S.sel){ S.sel = null; if(S.rtab === 'el') S.rtab = 'page'; $$('#scr .fp-b.sel').forEach(function(x){ x.classList.remove('sel'); }); var tb = $('#btool'); if(tb) tb.remove(); renderRight(); }
});

function readVal(el){ if(el.hasAttribute('data-bool')){ var c = el.checked; return el.hasAttribute('data-inv') ? (c ? undefined : false) : c; } if(el.hasAttribute('data-num')) return el.value === '' ? '' : +el.value; return el.value; }
document.addEventListener('input', function(e){
  var el = e.target;
  if(el.id === 'fq'){ S.q = el.value; var pos = el.selectionStart; render(); var n = $('#fq'); n.focus(); n.setSelectionRange(pos,pos); return; }
  if(el.id === 'fbq'){ S.fb.q = el.value; var p3 = el.selectionStart; render(); var n3 = $('#fbq'); n3.focus(); n3.setSelectionRange(p3, p3); return; }
  if(el.id === 'bwq'){ S.bw.q = el.value; var p3 = el.selectionStart; render(); var n3 = $('#bwq'); n3.focus(); n3.setSelectionRange(p3,p3); return; }
  if(el.id === 'cq'){ S.cf.q = el.value; var p2 = el.selectionStart; render(); var n2 = $('#cq'); n2.focus(); n2.setSelectionRange(p2,p2); return; }
  if(el.id === 'qrurl'){ var pf = F() || null; clearTimeout(window.__qrT); window.__qrT = setTimeout(function(){ drawQR(el.value.trim()); var pc = $('#pubcode'); if(pc) pc.value = el.value.trim(); }, 300); if(pf){ pf.settings.hostedUrl = el.value.trim(); save(); } return; }
  if(el.id === 'libq'){ S.libq = el.value; var p3 = el.selectionStart; renderLeft(); var n3 = $('#libq'); n3.focus(); n3.setSelectionRange(p3,p3); return; }
  if(el.hasAttribute('data-ll')){ var lo = lists()[+el.getAttribute('data-ll')], lk = el.getAttribute('data-lk'); if(!lo) return; lo[lk] = lk === 'emails' ? splitMails(el.value) : el.value; save(); return; }
  if(el.hasAttribute('data-fslug')){ var sf = F(), sv = slug(el.value), hint = $('#fslugh'), serr = slugError(sv, sf.id), bad = !!serr; el.parentNode.classList.toggle('err', bad); if(hint){ hint.classList.toggle('errt', bad); hint.textContent = serr || publicUrl({slug:sv}); } if(!bad){ sf.slug = sv; touch(); } return; }
  if(el.id === 'fname' || el.hasAttribute('data-fn')){ var f = F(); snap(); f.name = el.value || 'Unbenannt'; touch(); if(el.id === 'fname') el.size = Math.max(8, el.value.length); else { var fn = $('#fname'); if(fn) fn.value = f.name; } return; }
  if(el.hasAttribute('data-lhero')){ var hv = el.value.replace(/\s+/g, ' ').trim(), hk = el.getAttribute('data-lhero'), ho = Object.assign({}, db.landingHero || {}); if(hv) ho[hk] = hv; else delete ho[hk]; db.landingHero = Object.keys(ho).length ? ho : null; save(); return; }
  if(el.hasAttribute('data-def')){ db.defaults[el.getAttribute('data-def')] = el.value; save(); return; }
  /* Meta Conversions API: liegt unter settings.automation, damit es nie an Besucher ausgeliefert wird */
  if(el.hasAttribute('data-chat')){ chatInput(el); return; }
  if(el.hasAttribute('data-capi')){ var cf = F(), ck = el.getAttribute('data-capi'); snap(); cf.settings.automation = cf.settings.automation || {}; cf.settings.automation.meta = cf.settings.automation.meta || {}; cf.settings.automation.meta[ck] = el.value.trim(); touch(); if(ck === 'token' && $('#capi-test')) $('#capi-test').hidden = !el.value.trim(); return; }
  var scope = ['p','pp','t','s'].filter(function(s){ return el.hasAttribute('data-'+s); })[0];
  if(scope){
    var k = el.getAttribute('data-'+scope), v = readVal(el);
    if(el.type === 'color' || (el.type === 'text' && el.parentNode.classList.contains('colr'))){ if(el.type === 'text' && !/^(#[0-9a-f]{3,8}|rgba?\(.+\))$/i.test(v.trim())) return; syncColor(el, scope, k, v); }
    if(el.type === 'checkbox' || el.tagName === 'SELECT') snap(true); else snap();
    if(v === undefined){ var tgt = scope==='p'?selBlock().props:scope==='pp'?curPage():scope==='t'?F().theme:F().settings; delete tgt[k]; touch(); }
    else setScoped(scope, k, v);
    if(scope === 'p' && k === 'layout' && v === 'swipe'){ var swb = selBlock(); if(swb && swb.type === 'choice'){ swb.props.multi = true; swb.props.autoNext = false; } } /* Wisch-Karten sammeln mehrere Favoriten */
    rangeLabel(el);
    if(scope === 's' && k === 'pixel' && $('#capi')) $('#capi').hidden = !String(v || '').trim(); /* Conversions API erst mit Pixel zeigen, ohne neu zu zeichnen (Fokus bleibt) */
    if(el.classList.contains('fontsel')){ el.style.fontFamily = FP.fontStack(v || 'Inter'); if(scope === 't' && (FP.FONT_ALIAS[v] || $('.psec .callout'))) setTimeout(renderRight, 0); } /* Lizenz-Hinweis sofort zeigen */
    renderCanvas(true);
    if(scope === 'pp' && k === 'name'){ renderLeft(); }
    if(scope === 'pp' && (k === 'next')) renderLeft();
    if(scope === 'pp' && k === 'confetti'){ renderRight(); if(v && $('#scr')) FP.confetti($('#scr'), F(), {contained:true}); } /* Vorschau direkt im Handy */
    if(el.hasAttribute('data-rp')) renderRight();
    return;
  }
  if(el.hasAttribute('data-o')){ var b = selBlock(), i = +el.getAttribute('data-oi'), ok = el.getAttribute('data-o'); snap(el.tagName === 'SELECT'); b.props.options[i][ok] = readVal(el); touch(); renderCanvas(true); if(ok === 'goto'){ renderLeft(); renderRight(); } return; }
  if(el.hasAttribute('data-arr')){ var b2 = selBlock(); snap(); b2.props[el.getAttribute('data-arr')][+el.getAttribute('data-ai')] = el.value; touch(); renderCanvas(true); return; }
  if(el.hasAttribute('data-ol')){ var bo = selBlock(), ov = el.value; snap(); if(el.tagName === 'SELECT' && el.getAttribute('data-ok') !== 'goto' && /^\d+$/.test(ov)) ov = +ov; bo.props[el.getAttribute('data-ol')][+el.getAttribute('data-oi')][el.getAttribute('data-ok')] = ov; touch(); renderCanvas(true); if(el.getAttribute('data-ok') === 'btn'){ var olp = el.closest('.ob').querySelector('[data-olpage]'); if(olp) olp.hidden = !ov; } if(el.getAttribute('data-ok') === 'goto') renderLeft(); return; }
  if(el.hasAttribute('data-faq')){ var b3 = selBlock(); snap(); b3.props.items[+el.getAttribute('data-faq')][el.getAttribute('data-fk')] = el.value; touch(); renderCanvas(true); return; }
  if(el.hasAttribute('data-rr')){ var rb = selBlock(), rr = rb && rb.props.routes[+el.getAttribute('data-rr')], rk = el.getAttribute('data-rk'); if(!rr) return; snap(el.tagName === 'SELECT'); rr[rk] = rk === 'goto' ? el.value : +el.value; touch(); renderLeft(); renderCanvas(true); return; }
  if(el.hasAttribute('data-sr')){ var pg = curPage(), r = pg.scoreRoutes[+el.getAttribute('data-sr')], sk = el.getAttribute('data-sk'); snap(el.tagName === 'SELECT'); r[sk] = sk === 'goto' ? el.value : +el.value; touch(); renderLeft(); return; }
});
function syncColor(el, scope, k, v){ var w = el.closest('.colr'); if(!w) return; $$('input', w).forEach(function(x){ if(x === el || x.type === 'range') return; if(x.type === 'color') x.value = toHex(v); else x.value = v; }); var al = (el.closest('.colw') || w).querySelector('[data-alpha]'); if(al){ al.style.setProperty('--c', toHex(v)); if(el.type === 'text'){ var na = colAlpha(v); al.value = na; al.nextElementSibling.textContent = na + '%'; } } }
function rangeLabel(el){ if(el.type === 'range'){ var s = el.parentNode.querySelector('span'); if(s) s.textContent = el.value + (el.hasAttribute('data-unit') ? el.getAttribute('data-unit') : 'px'); } }

document.addEventListener('change', function(e){
  var el = e.target;
  /* gewählte Farbe in die Schnellfarben übernehmen (Farbwähler geschlossen oder Hex-Wert bestätigt) */
  if(S.view === 'editor' && el.closest && el.closest('.colr') && (el.type === 'color' || el.type === 'text')) swAdd(el.value);
  if(el.id === 'fbfun'){ S.fb.funnel = el.value; S.fb.code = 'all'; S.fb.auto = false; render(); return; }
  if(el.id === 'bwfun'){ S.bw.funnel = el.value; render(); return; }
  if(el.id === 'cwhof'){ S.cf.who = el.value; S.csel = {}; render(); return; }
  if(el.id === 'cfun'){ S.cf.funnel = el.value; S.cf.code = 'all'; S.csel = {}; render(); return; }
  if(el.id === 'ccode'){ S.cf.code = el.value; S.csel = {}; render(); return; }
  if(el.id === 'afun'){ S.afid = el.value; render(); return; }
  /* Zeitraum im Vergleich: nur das Ergebnis neu zeichnen, damit das Eingabefeld beim Tippen den Fokus behält */
  if(el.hasAttribute && el.hasAttribute('data-cmp')){ var cf = getF(S.afid); if(!cf) return; cmpState(cf)[el.getAttribute('data-cmp')] = el.value; cmpKeep(cf); $$('.cmp-m .chip').forEach(function(x){ x.classList.toggle('on', x.getAttribute('data-v') === el.value); }); cmpPaint(cf); return; }
  if(el.id === 'rga' || el.id === 'rgb'){ rgInput(el); return; }
  if(el.id === 'asrc'){ S.asrc = el.value; render(); return; }
  if(el.id === 'fcl'){ S.fclient = el.value; render(); return; }
  if(el.hasAttribute && el.hasAttribute('data-fclient')){ var f0 = F(); snap(true); f0.clientId = el.value || null; if(!f0.clientId) f0.shared = false; touch(); renderRight(); toast(f0.clientId ? 'Kunde zugeordnet' : 'Zuordnung entfernt'); return; }
  if(el.hasAttribute && el.hasAttribute('data-ab')){ var abp = curPage(); if(!abp || !abp.ab) return; snap(true); var abk = el.getAttribute('data-ab'); abp.ab[abk] = abk === 'split' ? +el.value : el.value; touch(); return; }
  if(el.hasAttribute && el.hasAttribute('data-fshare')){ var f1 = F(); f1.shared = el.checked; touch(); toast(f1.shared ? 'Für den Kunden freigeschaltet' : 'Freigabe entfernt'); return; }
  if(el.getAttribute && el.getAttribute('data-a') === 'lstat'){ var l = db.leads.filter(function(x){ return x.id === el.getAttribute('data-id'); })[0]; if(isFb(l)){ fbSetSt(l, el.value); save(); render(); return; } l.status = el.value; el.className = el.className.replace(/\bs-\S+/, '').trim() + ' s-'+el.value; S.ldDirty = true; save(); return; }
  if(el.hasAttribute && el.hasAttribute('data-lottie') && el.files[0]){
    var lf = el.files[0]; if(lf.size > 1.5e6){ toast('Lottie-Datei zu groß (max. 1,5 MB)'); return; }
    var lr = new FileReader(); lr.onload = function(){ try{ var j = JSON.parse(lr.result); if(!j.layers) throw 0; snap(true); setScoped('p', el.getAttribute('data-lottie'), lr.result); renderCanvas(true); renderRight(); toast('Animation geladen'); }catch(x){ toast('Das ist keine gültige Lottie-Datei'); } };
    lr.readAsText(lf); return;
  }
  if(el.matches && el.matches('input[data-arrimg],input[data-img],input[data-optimg],input[data-olimg]') && el.files[0]){
    var size = +el.getAttribute('data-w') || (el.hasAttribute('data-optimg') ? 900 : el.hasAttribute('data-olimg') || el.hasAttribute('data-arrimg') || el.dataset.img === 'logoImg' ? 600 : 1400);
    uploadAdminImage(el.files[0],size,function(src){ applyEditorImage(el,src); });
    return;
  }
  if(el.hasAttribute && el.hasAttribute('data-fontup') && el.files[0]){
    /* Mehrere Schnitte auf einmal (z. B. ProximaNova-Regular.woff2 + ProximaNova-Bold.woff2): Stärke und Kursiv kommen aus dem Dateinamen */
    var files = [].slice.call(el.files); el.value = '';
    if(files.some(function(x){ return x.size > 1.2e6; })){ toast('Schriftdatei zu groß (max. 1,2 MB) – bitte WOFF2 verwenden'); return; }
    var fam = files[0].name.replace(/\.(woff2?|ttf|otf)$/i,'').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[-_]+/g,' ').replace(/\b(regular|normal|book|roman|webfont|italic|oblique|it|thin|hairline|extra ?light|ultra ?light|light|medium|semi ?bold|demi ?bold|extra ?bold|ultra ?bold|bold|black|heavy)\b/ig,'').replace(/\s+/g,' ').trim() || 'Eigene Schrift';
    if(/^proxima ?nova/i.test(fam)) fam = 'Proxima Nova';
    var reads = files.map(function(file){ return new Promise(function(res){ var rd = new FileReader(); rd.onload = function(){ res({file:file, data:rd.result}); }; rd.onerror = function(){ res(null); }; rd.readAsDataURL(file); }); });
    Promise.all(reads).then(function(got){
      got = got.filter(Boolean);
      promptBox('Schrift benennen', got.length > 1 ? got.length+' Schnitte – Name der Schriftfamilie' : 'Name der Schrift', fam, function(n){
        var faces = got.map(function(g){ return {name:n, data:g.data, weight:FP.fontWeightOf(g.file.name), style:/italic|oblique|[-_ ]it\b/i.test(g.file.name) ? 'italic' : 'normal'}; });
        db.fonts.uploaded = (db.fonts.uploaded||[]).filter(function(x){ return !faces.some(function(y){ return x.name === y.name && (+x.weight || 400) === y.weight && (x.style || 'normal') === y.style; }); }).concat(faces);
        injectUploaded(); save(); toast('„'+n+'“: '+faces.map(function(y){ return y.weight + (y.style === 'italic' ? ' kursiv' : ''); }).join(', ')+' hochgeladen'); renderRight();
      });
    });
    return;
  }

});

document.addEventListener('keydown', function(e){
  if(S.view !== 'editor' || $('.mbg') || $('.pvw')) return;
  var tag = (e.target.tagName||'').toLowerCase(), typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
  var mod = e.metaKey || e.ctrlKey;
  if(mod && e.key.toLowerCase() === 'z' && !typing){ e.preventDefault(); if(e.shiftKey) redo(); else undo(); return; }
  if(mod && e.key.toLowerCase() === 'y' && !typing){ e.preventDefault(); redo(); return; }
  if(e.key === '[' && !typing && !mod){ e.preventDefault(); ACT.lpToggle(); return; }
  if(e.key === 'Escape' && S.paint){ e.preventDefault(); fmtStop(); toast('Format übertragen abgebrochen'); return; }
  if(mod && e.altKey && !typing && (e.code === 'KeyC' || e.code === 'KeyV')){ e.preventDefault(); if(e.code === 'KeyC') fmtCopy(false); else { var fb = selBlock(); if(fb) fmtApply(fb); else toast('Erst ein Element markieren'); } return; }
  var textSel = getSelection && String(getSelection()).length > 0;
  if(mod && !e.shiftKey && e.key.toLowerCase() === 'v' && !typing){ e.preventDefault(); if(clipLast() === 'page') pastePage(); else pasteBlock(); return; }
  /* Nichts markiert: ⌘C kopiert die ganze Seite */
  if(mod && !e.shiftKey && e.key.toLowerCase() === 'c' && !typing && !S.sel && !textSel && !inl){ e.preventDefault(); copyPage(S.pi); return; }
  /* Ohne markiertes Element: ←/→ oder A/D blättern durch die Seiten */
  if(!typing && !S.sel && !mod && !e.altKey && !inl && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'a' || e.key === 'd' || e.key === 'A' || e.key === 'D')){
    var dir = (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') ? 1 : -1, ni = S.pi + dir;
    if(ni >= 0 && ni < F().pages.length){ e.preventDefault(); selectPage(ni); } return;
  }
  if(typing || !S.sel) return;
  if(mod && e.key.toLowerCase() === 'c' && !textSel){ e.preventDefault(); copyBlock(); return; }
  if(e.key === 'Delete' || e.key === 'Backspace'){ e.preventDefault(); delBlock(); }
  else if(mod && e.key.toLowerCase() === 'd'){ e.preventDefault(); dupBlock(); }
  else if(/^Arrow/.test(e.key) && !mod && selBlock() && selBlock().type === 'arrow'){
    /* Hinweis-Pfeil fein verschieben (Umschalt = 10 px) */
    e.preventDefault(); var ab = selBlock(), st0 = e.shiftKey ? 10 : 1; snap();
    var kx = e.altKey ? 'tx' : 'x', ky = e.altKey ? 'ty' : 'y'; /* mit Alt nur den Text */
    if(e.key === 'ArrowLeft') ab.props[kx] = (+ab.props[kx]||0) - st0; else if(e.key === 'ArrowRight') ab.props[kx] = (+ab.props[kx]||0) + st0;
    else if(e.key === 'ArrowUp') ab.props[ky] = (+ab.props[ky]||0) - st0; else ab.props[ky] = (+ab.props[ky]||0) + st0;
    touch(); renderCanvas(true); clearTimeout(window.__arT); window.__arT = setTimeout(renderRight, 250);
  }
  else if(e.key === 'ArrowUp' && e.altKey === false && mod === false){ e.preventDefault(); moveBlock(-1); }
  else if(e.key === 'ArrowDown' && mod === false){ e.preventDefault(); moveBlock(1); }
  else if(e.key === 'Escape'){ S.sel = null; S.rtab = 'page'; renderCanvas(true); renderRight(); }
});

/* ---- drag & drop ---- */
var drag = null;
function clearDrop(){ $$('.dropline').forEach(function(d){ d.remove(); }); $$('.dragover').forEach(function(d){ d.classList.remove('dragover'); }); }
document.addEventListener('dragstart', function(e){
  var li = e.target.closest && e.target.closest('[data-lib]');
  if(li){ drag = {kind:'new', lib:li.getAttribute('data-lib')}; e.dataTransfer.effectAllowed = 'copy'; try{ e.dataTransfer.setData('text/plain', drag.lib); }catch(x){} return; }
  var blk = e.target.closest && e.target.closest('#scr .fp-b[data-bid]');
  if(blk){ drag = {kind:'move', id:blk.getAttribute('data-bid')}; e.dataTransfer.effectAllowed = 'move'; try{ e.dataTransfer.setData('text/plain', drag.id); }catch(x){} setTimeout(function(){ blk.classList.add('dragging'); }, 0); var tb = $('#btool'); if(tb) tb.remove(); return; }
  var pg = e.target.closest && e.target.closest('[data-pidx]');
  if(pg){ drag = {kind:'page', idx:+pg.getAttribute('data-pidx')}; e.dataTransfer.effectAllowed = 'move'; try{ e.dataTransfer.setData('text/plain', 'page'); }catch(x){} }
});
/* Wohin beim Ziehen? idx = Stelle in page.blocks (Elemente in einer Box zählen mit), box = Ziel-Box oder null, y/l/r = Einfügelinie */
function dropAt(scr, y, noBox){
  var bl = curPage().blocks, at = function(el){ var id = el.getAttribute('data-bid'); return bl.map(function(b){ return b.id; }).indexOf(id); };
  var tops = $$('.fp-page > .fp-b[data-bid],.fp-page > .fp-pair > .fp-b[data-bid]', scr), last = null;
  for(var i = 0; i < tops.length; i++){
    var el = tops[i], r = el.getBoundingClientRect(), ix = at(el), b = bl[ix]; if(!b) continue;
    if(b.type === 'box' && !noBox){
      var edge = Math.min(14, r.height / 4);
      if(y < r.top + edge) return {idx:ix, box:null, y:r.top - 8};
      if(y <= r.bottom - edge){
        var kids = $$(':scope > .fp-boxin > .fp-b[data-bid],:scope > .fp-boxin > .fp-pair > .fp-b[data-bid]', el), out = {box:b, l:r.left + 10, r:r.right - 10};
        for(var k = 0; k < kids.length; k++){ var kr = kids[k].getBoundingClientRect(); if(y < kr.top + kr.height / 2) return Object.assign(out, {idx:at(kids[k]), y:kr.top - 6}); }
        return Object.assign(out, {idx:ix + boxLen(bl, ix), y:kids.length ? kids[kids.length - 1].getBoundingClientRect().bottom + 4 : r.top + 10});
      }
    } else if(y < r.top + r.height / 2) return {idx:ix, box:null, y:r.top - 8};
    last = {idx:ix + boxLen(bl, ix), box:null, y:r.bottom + 4};
  }
  return last || {idx:bl.length, box:null, y:$('.fp-page', scr).getBoundingClientRect().top + 10};
}
document.addEventListener('dragover', function(e){
  if(!drag) return;
  var scr = e.target.closest && e.target.closest('#scr');
  var pt = e.target.closest && e.target.closest('[data-pidx]');
  if(pt){
    e.preventDefault(); clearDrop(); pt.classList.add('dragover');
    e.dataTransfer.dropEffect = drag.kind === 'new' ? 'copy' : 'move'; return;
  }
  if(scr && drag.kind !== 'page'){
    e.preventDefault(); e.dataTransfer.dropEffect = drag.kind === 'new' ? 'copy' : 'move';
    var dm = drag.kind === 'move' && findBlock(F(), drag.id), d = dropAt(scr, e.clientY, drag.lib === 'box' || dm && dm.b.type === 'box'), line = $('.dropline', scr);
    if(!line){ clearDrop(); line = document.createElement('div'); line.className = 'dropline'; scr.appendChild(line); }
    var sr = scr.getBoundingClientRect();
    line.style.left = d.box ? (d.l - sr.left)+'px' : ''; line.style.right = d.box ? (sr.right - d.r)+'px' : '';
    line.style.top = (d.y - sr.top + scr.scrollTop) + 'px';
    // autoscroll
    if(e.clientY < sr.top + 60) scr.scrollTop -= 12; else if(e.clientY > sr.bottom - 60) scr.scrollTop += 12;
    return;
  }
  clearDrop();
});
document.addEventListener('drop', function(e){
  if(!drag) return;
  var d0 = drag; drag = null;
  var scr = e.target.closest && e.target.closest('#scr'), pt = e.target.closest && e.target.closest('[data-pidx]');
  var f = F(); if(!f){ clearDrop(); return; }
  e.preventDefault();
  if(pt){
    var ti = +pt.getAttribute('data-pidx');
    clearDrop();
    if(d0.kind === 'page'){ if(ti === d0.idx) return; snap(true); var curId = f.pages[S.pi].id, hadEnds = f.pages.some(function(x){ return x.end; }); var p = f.pages.splice(d0.idx,1)[0]; f.pages.splice(ti,0,p);
      /* Über die Linie gezogen: Seite wird zur Ende-Seite bzw. wieder zur normalen Seite */
      if(hadEnds){ var pb = f.pages[ti - 1], nb = f.pages[ti + 1], toEnd = (pb && pb.end) || (p.end && nb && nb.end); if(toEnd) p.end = true; else delete p.end; }
      S.pi = f.pages.map(function(x){ return x.id; }).indexOf(curId); touch(); renderLeft(); renderCanvas(); renderRight(); return; }
    if(d0.kind === 'new'){ var blocks = makeFromLib(d0.lib); insertBlocks(blocks, ti, null); toast('Zu „'+f.pages[ti].name+'“ hinzugefügt'); return; }
    if(d0.kind === 'move'){ var fb = findBlock(f, d0.id); if(!fb || fb.pi === ti) { renderCanvas(true); return; } snap(true); Array.prototype.push.apply(f.pages[ti].blocks, takeBlock(fb.page, fb.bi)); S.pi = ti; S.sel = fb.b.id; touch(); renderLeft(); renderCanvas(); renderRight(); toast('Nach „'+f.pages[ti].name+'“ verschoben'); return; }
  }
  if(scr && d0.kind !== 'page'){
    var mv = d0.kind === 'move' && findBlock(f, d0.id), di = dropAt(scr, e.clientY, d0.lib === 'box' || mv && mv.b.type === 'box'); clearDrop();
    if(d0.kind === 'new'){ insertBlocks(makeFromLib(d0.lib), S.pi, di.idx, di.box); return; }
    var pg = curPage(), from = pg.blocks.map(function(b){ return b.id; }).indexOf(d0.id);
    if(from < 0) return;
    snap(true); if(!dropBlock(pg, from, di.idx, di.box)){ S.hist.pop(); updUndo(); renderCanvas(true); return; }
    S.sel = d0.id; touch(); renderCanvas(true); renderRight();
    return;
  }
  clearDrop();
});
document.addEventListener('dragend', function(){ drag = null; clearDrop(); $$('.fp-b.dragging').forEach(function(b){ b.classList.remove('dragging'); }); if(S.view === 'editor' && S.sel){ var el = $('#scr .fp-b.sel'); if(el) placeTool(el); } });

window.addEventListener('hashchange', function(){ if(ldHashNav()) return; var prev = S.view + S.fid; fromHash(); if(S.view + S.fid !== prev){ if(S.view === 'editor'){ S.pi = 0; S.sel = null; S.hist = []; S.fut = []; } render(); } });
window.addEventListener('resize', function(){ if(S.view === 'editor' && S.sel){ var el = $('#scr .fp-b.sel'); if(el) placeTool(el); } });

/* Eingang aus einer Mitteilung (#lead=…) öffnen, sobald die Daten da sind */
var render0 = render;
render = function(){
  ldGuard();
  render0.apply(this, arguments);
  ldPlace(); ldMark();
  wwtPending();
  var pl = S.pendingLead;
  if(pl && S.user && S.view !== 'editor' && db.leads.some(function(l){ return l.id === pl; })){
    var full = S.pendingFull; S.pendingLead = null; S.pendingFull = false;
    if(full){ S.view = ldViewOf(db.leads.filter(function(l){ return l.id === pl; })[0]); render0(); }
    try{ history.replaceState(null, '', '#' + S.view); }catch(e){}
    setTimeout(function(){ openLead(pl, false, full ? {full:true, push:false} : null); }, 80);
  }
};
/* ---- boot ---- */
if(REMOTE){ db = emptyDb(); fromHash(); bootRemote(); }
else {
  db = loadDb();
  if(!db || !db.funnels){ db = seed(); }
  db.defaults = db.defaults || {webhook:''}; db.brand = db.brand || T.theme('clean'); db.fonts = db.fonts || {google:[], uploaded:[]};
  db.clients = db.clients || []; db.users = db.users || [];
  if(!db.users.some(function(u){ return u.role === 'admin'; })) db.users.unshift({id:uid(), email:'admin@demo.de', password:'demo', name:'Benjamin', role:'admin'});
  if(!db.clients.length && db.version !== 2){ var dc = {id:uid(), name:'Muster Holzbau GmbH', contact:'info@musterholzbau.de', logo:'', createdAt:Date.now()}; db.clients.push(dc); db.users.push({id:uid(), email:'kunde@musterholzbau.de', password:'demo', name:'Thomas Muster', role:'client', clientId:dc.id}); }
  db.version = 2; save(true);
  try{ var sid = sessionStorage.getItem('fs.session'), su = db.users.filter(function(x){ return x.id === sid; })[0]; if(su) S.user = {id:su.id, email:su.email, name:su.name, role:su.role, clientId:su.clientId || null, avatar:su.avatar || ''}; }catch(e){}
  applyAccent(db.accent);
  ensureFonts(); fromHash(); render(); if(S.user) popStart();
}
window.FS = {db:function(){ return db; }, S:S, exportHtml:exportHtml, loginAs:function(email){ var u = db.users.filter(function(x){ return x.email === email; })[0]; if(u) loginLocal(u); }};
