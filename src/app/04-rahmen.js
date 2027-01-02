/* ---------- routing ---------- */
var NAV_UP = {media:'funnels', messages:'customers', log:'settings'};
/* Reiter für Seiten, die im Menü unter einem gemeinsamen Punkt stehen (nur Admin) */
var PG_TABS = {funnels:[['funnels','Funnels'],['media','Mediathek']], customers:[['customers','Kunden'],['messages','Nachrichten']]};
function pgTabs(g){ return isAdmin() ? '<nav class="tabs2 pgt" aria-label="Bereiche">'+PG_TABS[g].map(function(t){ var on = S.view === t[0]; return '<button class="'+(on?'on':'')+'"'+(on?' aria-current="page"':'')+' data-a="nav" data-v="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</nav>' : ''; }
var ADMIN_VIEWS = ['editor','settings','customers','social','media','log','messages'];
function go(view, fid){
  if(!isAdmin() && ADMIN_VIEWS.indexOf(view) >= 0) view = 'funnels';
  ldDrop();
  if(view === 'funnels' && S.view === 'funnels') S.folder = '';
  S.view = view;
  if(view === 'editor'){ S.fid = fid; S.pi = 0; S.sel = null; S.rtab = 'page'; S.hist = []; S.fut = []; }
  var h = view === 'editor' ? 'edit-' + fid : view;
  if(location.hash.slice(1) !== h){ try{ history.replaceState(null,'','#'+h); }catch(e){ location.hash = h; } }
  render();
}
function fromHash(){
  var h = location.hash.slice(1);
  if(/^analytics\//.test(h)){ var ap = h.slice(10).split('/'); S.view = 'analytics'; S.afid = ap[0] || null; S.amode = ap[1] === 'smart' ? 'smart' : ''; return; }
  if(/^edit-/.test(h) && getF(h.slice(5))){ S.view = 'editor'; S.fid = h.slice(5); }
  else if(/^eingang\//.test(h)){ S.view = 'home'; S.pendingLead = h.slice(8); S.pendingFull = true; }
  else if(/^watch=/.test(h)){ S.view = 'home'; S.pendingWatch = decodeURIComponent(h.slice(6)); }
  else if(/^lead=/.test(h)){ S.view = 'home'; S.pendingLead = h.slice(5); }
  else if(['home','funnels','contacts','bewerber','feedback','analytics','settings','customers','social','media','log','messages'].indexOf(h) >= 0) S.view = h;
  else if(/^settings\//.test(h)){ S.view = 'settings'; S.setTab = h.slice(9); }
  else if(h === 'templates') S.view = 'funnels'; /* alte Adresse: Vorlagen gibt es jetzt unter „Neuer Funnel“ */
  else S.view = 'home';
}

function render(){
  closeDD();
  if(!S.user) return renderLogin();
  if(S.needPw) return renderSetPassword();
  mkCheck(); fxApply(); dsApply(); hvcInit();
  if(!isAdmin() && ADMIN_VIEWS.indexOf(S.view) >= 0) S.view = 'funnels';
  if(S.view === 'log'){ S.view = 'settings'; S.setTab = 'log'; } /* Logbuch ist ein Bereich der Einstellungen, alte Links gelten weiter */
  /* Adresse zeigt immer die aktuelle Ansicht (inkl. Funnel in Analytics), damit Neuladen dort bleibt */
  var wantHash = ldFull() ? 'eingang/' + ldFull().dataset.id : S.view === 'editor' ? 'edit-' + S.fid : S.view === 'analytics' && S.afid ? 'analytics/' + S.afid + (S.amode === 'smart' && S.afid !== 'all' ? '/smart' : '') : S.view === 'settings' && S.setTab ? 'settings/' + S.setTab : S.view;
  if(wantHash && location.hash.slice(1) !== wantHash && !/access_token|type=/.test(location.hash)){ try{ history.replaceState(null, '', '#' + wantHash); }catch(e){} }
  if(S.view === 'editor') return renderEditor();
  if(S.scope === undefined){ try{ S.scope = localStorage.getItem('tt.scope') || ''; }catch(e){ S.scope = ''; } }
  if(S.scope && S.scope !== '-' && (!clientById(S.scope) || cHidden(S.scope))) S.scope = ''; if(S.fclient && cHidden(S.fclient)) S.fclient = '';
  var vl = scopedLeads(), vf = scopedFunnels();
  var nLeadsNew = 0, nFbNew = 0, nBwNew = 0, hasFb = vf.some(isFbF), hasLd = vf.some(isCtF), hasBw = vf.some(isBwF) || vl.some(isBw);
  vl.forEach(function(l){ if(isFb(l)){ if(fbSt(l) === 'neu') nFbNew++; } else if(isBw(l)){ if(l.status === 'neu') nBwNew++; } else if(l.status === 'neu') nLeadsNew++; });
  var cl = !isAdmin() ? clientById(myClientId()) : null;
  /* „Eingänge“: alles, was über die Funnels hereinkommt. Kunden sehen nur die Arten, die sie haben */
  var nav = [['home','Übersicht','grid'],['funnels','Funnels','funnel',isAdmin() ? 0 : vf.length],['analytics','Analytics','chart'],['§','Eingänge']]
    .concat(isAdmin() || hasLd || !(hasFb || hasBw) ? [['contacts','Anfragen','users',nLeadsNew]] : [], hasBw ? [['bewerber','Bewerber','userPlus',nBwNew,bwpOn()]] : [], isAdmin() || hasFb ? [['feedback','Feedback','msg',nFbNew]] : [],
      mkNav() && !isAdmin() ? [['§','Neue Kunden'],['markt','Marktplatz','zap']] : [],
      isAdmin() ? [['§','Geschäft'],['customers','Kunden','folder']].concat(mkNav() ? [['markt','Marktplatz','zap']] : [], [['social','Social Media','calendar']]) : []);
  /* Admin: Zahlen im Menü zeigen nur Neues. Mediathek, Nachrichten und Logbuch stehen als Reiter bei Funnels, Kunden und Einstellungen (NAV_UP), die Einstellungen als Zahnrad unten */
  var nOn = NAV_UP[S.view] || S.view, nErr = realAdmin() ? errCount() : 0;
  /* Handy: höchstens 5 Plätze unten. Passt nicht alles, kommen die übrigen Punkte, Hell/Dunkel und Abmelden unter „Mehr“ */
  var mAll = nav.filter(function(n){ return n[0] !== '§'; }); if(isAdmin()){ var mTop = ['home','contacts','bewerber','funnels']; mAll = mTop.map(function(k){ return mAll.filter(function(n){ return n[0] === k; })[0]; }).filter(Boolean).concat(mAll.filter(function(n){ return mTop.indexOf(n[0]) < 0; }), [['settings','Einstellungen','settings',nErr]]); }
  var mOver = mAll.length > 5, mTabs = mOver ? mAll.slice(0, 4) : mAll, mRest = mOver ? mAll.slice(4) : [];
  var mNew = function(n){ return n[3] && n[0] !== 'funnels' && n[0] !== 'customers'; }; /* Zahl als Hinweis nur für Neues, nicht für Bestände */
  S.mRest = mRest;
  var brand = cl && dsOn() ? brandNeu(cl) : cl ? '<div class="brand">'+(cl.logo?'<div class="lg" style="background:#fff center/contain no-repeat url(&quot;'+esc(cl.logo)+'&quot;);box-shadow:0 0 0 1px var(--line)"></div>':'<img class="lg lg-m" src="'+TT_MARK+'" alt="" aria-hidden="true">')+'<div>'+esc(cl.name)+'<small>Kundenportal · TapTell</small></div></div>'
    : dsOn() ? '<div class="brand tts"><span class="ttk">'+TT_SYM+'</span><b>TapTell</b></div>' : '<div class="brand tt"><div class="ttrow">'+'<img class="lg-m" src="'+TT_MARK+'" alt="" aria-hidden="true">'+'<span class="ttwm"><img class="lg-l" src="'+TT_LOGO+'" alt="TapTell"><img class="lg-d" src="'+TT_LOGO_W+'" alt="" aria-hidden="true"><small>'+(REMOTE?'Admin':'Admin · Demo-Modus')+'</small></span></div></div>';
  var html = '<div class="shell"><aside class="side">' + brand
    + (isAdmin() ? (function(){ var s = scopeId(), c = s && s !== '-' ? clientById(s) : null; return '<button class="scope" data-a="scope" title="Arbeitsbereich wechseln"><span class="sav">'+(c && c.logo ? '<i style="background:#fff center/contain no-repeat url(&quot;'+esc(c.logo)+'&quot;)"></i>' : I(!s?'grid':s==='-'?'layers':'folder',14))+'</span><span class="stx"><small>Arbeitsbereich'+(!s && hiddenCount() ? ' · '+hiddenCount()+' ausgeblendet' : '')+'</small><b>'+esc(scopeLabel())+'</b></span>'+I('chevDown',14)+'</button>'; })() : '')
    /* Suche bewusst ohne Knopf (Wunsch des Betreibers), erreichbar über Cmd/Strg+K */
    + nav.map(function(n){ if(n[0] === '§') return '<div class="sec">'+n[1]+'</div>'; return '<button class="nav'+(nOn===n[0]?' on':'')+'"'+(nOn===n[0]?' aria-current="page"':'')+' data-a="nav" data-v="'+n[0]+'">'+I(n[2])+n[1]+(n[4]?'<span class="nlk" title="Vertraulich">'+I('lock',13)+'</span>':'')+(n[3]?'<span class="ct">'+n[3]+'</span>':'')+'</button>'; }).join('')
    + '<div class="foot"><button class="fwho" data-a="profile" title="Meine Daten bearbeiten">'+(S.user.avatar ? '<div class="av pic" style="background-image:url(&quot;'+esc(S.user.avatar)+'&quot;)"></div>' : '<div class="av">'+esc((S.user.name||S.user.email||'?')[0].toUpperCase())+'</div>')+'<div style="flex:1;min-width:0"><div style="color:var(--ink);font-weight:550;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(isAdmin() && S.user.name ? S.user.name.split(' ')[0] : S.user.name||S.user.email)+'</div><div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+(S.user.role==='admin'?'Admin':'Kunde')+'</div></div></button>'+(isAdmin() ? '<button class="btn ghost sm ic fset'+(nOn==='settings'?' on':'')+'" data-a="nav" data-v="settings" title="Einstellungen" aria-label="Einstellungen'+(nErr ? ', '+nErr+' offene Meldungen' : '')+'"'+(nOn==='settings'?' aria-current="page"':'')+'>'+I('settings',15)+(nErr ? '<em>'+nErr+'</em>' : '')+'</button>' : '')+'<button class="btn ghost sm ic" data-a="push" title="Mitteilungen aufs Handy">'+I('bell',15)+'</button>'+(isAdmin() ? '' : '<button class="btn ghost sm ic" data-a="theme" title="Hell oder dunkel">'+I(document.documentElement.getAttribute('data-theme')==='dark'?'sun':'moon',15)+'</button>')+'<button class="btn ghost sm ic" data-a="logout" title="Abmelden">'+I('ext',15)+'</button></div>'+(cl && dsOn() ? '<div class="bytt">'+TT_SYM+'Läuft mit TapTell</div>' : '')+'</aside>'
    /* Handy: Kopfzeile + Tab-Leiste unten (die Seitenleiste ist dort ausgeblendet) */
    + '<header class="mtop">'+(cl ? dsOn() ? brandNeu(cl) : '<b>'+esc(cl.name)+'</b>' : dsOn() ? '<span class="ttk">'+TT_SYM+'</span>' : '<img class="lg-m" src="'+TT_MARK+'" alt="" aria-hidden="true">'+(isAdmin() ? '' : '<img class="lg-l" src="'+TT_LOGO+'" alt="TapTell"><img class="lg-d" src="'+TT_LOGO_W+'" alt="" aria-hidden="true">'))
      + (isAdmin() ? (function(){ var s = scopeId(), c = s && s !== '-' ? clientById(s) : null; return '<button class="mscope" data-a="scope" aria-label="Arbeitsbereich wechseln: '+esc(scopeLabel())+'">'+(c && c.logo ? '<i style="background:#fff center/contain no-repeat url(&quot;'+esc(c.logo)+'&quot;)"></i>' : I(!s?'grid':s==='-'?'layers':'folder',14))+'<b>'+esc(scopeLabel())+'</b>'+(!s && hiddenCount() ? '<small>'+hiddenCount()+' aus</small>' : '')+I('chevDown',13)+'</button>'; })() : '<span style="flex:1"></span>')
      + '<button class="btn ghost sm ic" data-a="push" title="Mitteilungen aufs Handy" aria-label="Mitteilungen aufs Handy">'+I('bell',16)+'</button><button class="btn ghost sm ic" data-a="profile" title="Meine Daten" aria-label="Meine Daten">'+I('user',16)+'</button>'
      + (mOver ? '' : '<button class="btn ghost sm ic" data-a="theme" title="Hell oder dunkel" aria-label="Hell oder dunkel">'+I(document.documentElement.getAttribute('data-theme')==='dark'?'sun':'moon',16)+'</button><button class="btn ghost sm ic" data-a="logout" title="Abmelden" aria-label="Abmelden">'+I('ext',16)+'</button>')+'</header>'
    + '<main class="main" id="main"></main>'
    + '<nav class="tabbar" aria-label="Navigation">' + mTabs.map(function(n){ return '<button class="'+(nOn===n[0]?'on':'')+'" data-a="nav" data-v="'+n[0]+'"'+(nOn===n[0]?' aria-current="page"':'')+'>'+I(n[2],20)+(mNew(n)?'<em>'+n[3]+'</em>':'')+'<span>'+n[1]+(n[4]?I('lock',10):'')+'</span></button>'; }).join('')
      + (mOver ? '<button class="'+(mRest.some(function(n){ return n[0] === nOn; })?'on':'')+'" data-a="mmore" aria-haspopup="menu">'+I('more',20)+(mRest.some(mNew)?'<em class="dot"></em>':'')+'<span>Mehr</span></button>' : '') + '</nav></div>';
  $('#app').innerHTML = html;
  var m = $('#main');
  var banner = S.as ? '<div class="asbar">'+I('eye',15)+'<span><span class="asx">Du siehst das Portal so, wie </span><b>'+esc((clientById(S.as)||{}).name||'der Kunde')+'</b><span class="asx"> es sieht.</span></span><span style="flex:1"></span><button class="btn sm" data-a="endAs">Zurück<span class="asx"> zur Admin-Ansicht</span></button></div>' : '';
  if(S.view === 'home'){ m.innerHTML = banner + viewHome(); homeMount(m.querySelector('.home')); pushHint(m.querySelector('.home')); }
  else if(S.view === 'funnels'){ m.innerHTML = banner + (isAdmin() ? viewFunnels() : viewPortal()); pageMount(m.querySelector('.v3'), isAdmin() ? 'funnels' : 'portal'); }
  else if(S.view === 'customers'){ m.innerHTML = viewCustomers(); pageMount(m.querySelector('.v3'), 'customers'); }
  else if(S.view === 'contacts'){ m.innerHTML = banner + viewContacts(); contactsMount(m.querySelector('.cts')); }
  else if(S.view === 'bewerber'){ m.innerHTML = banner + viewBewerber(); contactsMount(m.querySelector('.cts'), 'bwSeen'); }
  else if(S.view === 'feedback'){ m.innerHTML = banner + viewFeedback(); contactsMount(m.querySelector('.cts'), 'fbSeen'); }
  else if(S.view === 'analytics'){ m.innerHTML = banner + viewAnalytics(); pageMount(m.querySelector('.v3'), 'analytics'); }
  else if(S.view === 'media'){ m.innerHTML = viewMedia(); mediaMount(m.querySelector('.mdp')); }
  else if(S.view === 'social'){ m.innerHTML = viewSocial(); pageMount(m.querySelector('.v3'), 'social'); }
  else if(S.view === 'messages'){ m.innerHTML = viewMessages(); pageMount(m.querySelector('.v3'), 'messages'); msgMount(); }
  else if(S.view === 'settings'){ m.innerHTML = viewSettings(); pageMount(m.querySelector('.v3'), 'settings'); var sn = m.querySelector('.stn-n'), so = sn && sn.querySelector('.on'); if(so) sn.scrollLeft = so.offsetLeft + so.offsetWidth - sn.clientWidth + 20; if(setTab() === 'log') lbkMount(); }
  rowKeys(m); tabLabels(m); bwpSync();
}

