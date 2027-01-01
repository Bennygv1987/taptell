/* ---------- views: contacts ---------- */
function leadRate(l){ var r = null; (l.fields || []).some(function(x){ r = rateOf(x); return !!r; }); return r; }
function kindLeads(){ var k = S.cf.kind || 'all'; return scopedLeads().filter(function(l){ var lk = leadKind(l); return isCt(l) && (k === 'all' || lk === k); }); }
function filteredLeads(){
  var q = S.cf.q.toLowerCase();
  var code = S.cf.code || 'all';
  return kindLeads().filter(function(l){ var r; return (S.cf.funnel === 'all' || l.funnelId === S.cf.funnel) && (S.cf.status === 'all' || l.status === S.cf.status) && (code === 'all' || leadRef(l) === code) && whoOk(l) && (!S.cf.low || ((r = leadRate(l)) && r.v / r.max <= .6)) && (!q || [l.name,l.email,l.phone,l.funnelName,leadOrigin(l),leadNo(l),leadAll(l)].join(' ').toLowerCase().indexOf(q) >= 0); }).sort(function(a, b){ return b.createdAt - a.createdAt; });
}
function viewContacts(){
  var ls = filteredLeads(), nSel = Object.keys(S.csel).filter(function(k){ return S.csel[k]; }).length, now = Date.now();
  var VL = scopedLeads().filter(isCt), KL = kindLeads(), kind = S.cf.kind || 'all';
  var ST = stScope(KL), counts = {}; ST.forEach(function(s){ counts[s[0]] = KL.filter(function(l){ return l.status === s[0]; }).length; });
  var kc = {all:VL.length, anfrage:0, feedback:0, bericht:0, bewerbung:0}; VL.forEach(function(l){ kc[leadKind(l)]++; });
  var rates = KL.map(leadRate).filter(Boolean), avg = rates.length ? rates.reduce(function(a, r){ return a + r.v / r.max * 5; }, 0) / rates.length : 0;
  var showRate = ls.some(function(l){ return leadRate(l); }), showSc = ls.some(function(l){ return !isFb(l); }), showVal = ls.some(function(l){ return +l.total > 0; });
  LS_CACHE = {}; var showWho = hasTeam(ls), multi = inMulti(ls);
  var wait = KL.filter(function(l){ return l.status === 'neu' && now - l.createdAt > 864e5; }).length;
  var d7 = KL.filter(function(l){ return now - l.createdAt < 7 * 864e5; }).length, d14 = KL.filter(function(l){ var a = now - l.createdAt; return a >= 7 * 864e5 && a < 14 * 864e5; }).length;
  var sp = []; for(var i = 13; i >= 0; i--){ var d0 = new Date(now - i * 864e5).setHours(0, 0, 0, 0); sp.push(KL.filter(function(l){ return l.createdAt >= d0 && l.createdAt < d0 + 864e5; }).length); }
  var card = function(cls, tone, ic, lb, val, attrs, tr, spark){ return '<div class="card hk '+cls+' hrv"><span class="hic t-'+tone+'">'+I(ic, 20)+'</span><span class="lb">'+lb+'</span><span class="v" '+attrs+'>'+val+'</span><span class="tr">'+tr+'</span>'+(spark ? '<svg class="spk" viewBox="0 0 70 22" aria-hidden="true"><path class="l t-'+tone+'" d="'+sparkPath(spark)+'"/></svg>' : '')+'</div>'; };
  var h = '<div class="page v3 cts"><div class="ph hrv"><div><h1>Anfragen</h1><p>Alles aus deinen Funnels – mit Antworten und Status.</p></div><div class="sp"></div><button class="btn" data-a="csv">'+I('copy')+'CSV kopieren</button>'+shtBtn('anfrage')+leadTrashBtn()+manBtn('anfrage')+'</div>';
  h += '<section class="hks">'
    + card('hi', 'brand', 'inbox', 'Neu', '0', 'data-to="'+counts.neu+'"', wait ? '<b class="dn">'+I('clock', 13)+wait+' warten</b><span class="x">länger als einen Tag</span>' : '<span class="x">noch nicht bearbeitet</span>', null)
    + card('', 'sky', 'users', 'In Bearbeitung', '0', 'data-to="'+(counts.kontaktiert + counts.angebot)+'"', '<span class="x">'+esc(ST[1][1]+' oder '+ST[2][1])+'</span>', null)
    + (rates.length
      ? card('', 'apri', 'star', 'Ø Bewertung', '0', 'data-to="'+avg.toFixed(1)+'" data-dec="1"', starsHtml({v:avg, max:5}, 'sm')+'<span class="x">aus '+rates.length+' '+(rates.length === 1 ? 'Bewertung' : 'Bewertungen')+'</span>', null)
      : card('', 'mint', 'check', 'Gewonnen', '0', 'data-to="'+counts.gewonnen+'"', '<span class="x">'+counts.verloren+' verloren</span>', null))
    + card('', 'rose', 'trendUp', 'Letzte 7 Tage', '0', 'data-to="'+d7+'"', trendTxt(d7, d14, 'zur Vorwoche'), sp)
    + '</section>';
  h += spellHtml(VL);
  h += '<div class="card ctl hrv"><div class="htabs" role="tablist" aria-label="Art"><span class="ul"></span>'+[['all','Alle']].concat(Object.keys(HK).map(function(k){ return [k, HK[k]]; })).filter(function(t){ return t[0] === 'all' || (t[0] !== 'bewerbung' && kc[t[0]]) || kind === t[0]; }).map(function(t){ return '<button role="tab" aria-selected="'+(kind===t[0])+'" class="'+(kind===t[0]?'on':'')+'" data-a="ckind" data-v="'+t[0]+'">'+t[1]+'<span>'+kc[t[0]]+'</span></button>'; }).join('')+'</div>';
  h += '<div class="ctb"><div class="seg cseg"><button class="'+(S.cf.status==='all'?'on':'')+'" data-a="cstat" data-v="all">Alle <span>'+KL.length+'</span></button>'+ST.map(function(s){ return '<button class="'+(S.cf.status===s[0]?'on':'')+'" data-a="cstat" data-v="'+s[0]+'">'+esc(s[1])+' <span>'+counts[s[0]]+'</span></button>'; }).join('')+'</div>'
    + (rates.length ? '<button class="chipb'+(S.cf.low?' on':'')+'" data-a="clow" aria-pressed="'+!!S.cf.low+'">'+I('star', 13)+'Nur Kritik</button>' : '')
    + '<select class="inp" id="cfun" aria-label="Funnel"><option value="all">Alle Funnels</option>'+scopedFunnels().filter(function(f){ return isCtF(f) && (kind === 'all' || fKind(f) === kind); }).map(function(f){ return '<option value="'+f.id+'"'+(S.cf.funnel===f.id?' selected':'')+'>'+esc(f.name)+'</option>'; }).join('')+'</select>'
    + whoSelect() + originSelect()
    + '<label class="search">'+I('search')+'<input id="cq" placeholder="Name, Nummer, Antwort …" value="'+esc(S.cf.q)+'"></label></div>';
  if(nSel) h += '<div class="cbulk"><b>'+nSel+' ausgewählt</b><span class="sp"></span><span class="lbl">Status:</span>'+ST.map(function(s){ return '<button class="btn sm" data-a="bulk" data-v="'+s[0]+'">'+esc(s[1])+'</button>'; }).join('')+(bulkClient() ? '<button class="btn sm" data-a="bulkwho" aria-haspopup="menu" aria-expanded="false">'+I('user', 13)+'Zuweisen</button>' : '')+(isAdmin()?'<button class="btn sm danger" data-a="bulkdel">'+I('trash',13)+'Löschen</button>':'')+'</div>';
  if(S.cf.status === 'verloren') h += lostSum(ls);
  if(!ls.length) h += '<div class="hempty">'+I('inbox', 22)+'<b>'+(VL.length ? 'Nichts gefunden' : 'Noch keine Anfragen')+'</b><span>'+(VL.length ? 'Für diese Auswahl gibt es keine Eingänge. Probier einen anderen Filter.' : 'Teste einen Funnel in der Vorschau – die Einträge landen hier.')+'</span></div>';
  else {
    h += '<div class="hscroll ccq"><table class="htable ctab"><thead><tr><th class="cb"><input type="checkbox" class="cbx" data-a="callsel" aria-label="Alle auswählen"'+(nSel && nSel===ls.length?' checked':'')+'></th><th>Name</th>'+(showRate?'<th class="crate">Bewertung</th>':'')+ctHeadWide()+'<th class="hm cans">Interesse</th>'+(showVal?'<th class="cval r">Wert</th>':'')+(showSc?'<th class="csc">Anfragen-Score</th>':'')+''+(showWho ? '<th class="cwho">Zuständig</th>' : '')+'<th class="cwhen">Eingang</th><th class="cst">Status</th></tr></thead><tbody>';
    ls.forEach(function(l){
      var r = leadRate(l), age = now - l.createdAt, late = l.status === 'neu' && age > 864e5;
      var lv = fxOn('live') && LIVE_NEW[l.id] && Date.now() - LIVE_NEW[l.id] < 12000;
      h += '<tr data-a="lead" data-id="'+l.id+'"'+(S.csel[l.id]||r||lv?' class="'+(S.csel[l.id]?'sel ':'')+(r?'hr ':'')+(lv?'lvin':'')+'"':'')+'><td class="cb" data-stop><input type="checkbox" class="cbx" data-a="csel" data-id="'+l.id+'" aria-label="Auswählen"'+(S.csel[l.id]?' checked':'')+'></td>'
        + '<td><div class="hwho">'+leadAv(l)+'<div><b>'+leadNameH(l)+(l.demo?' <span class="tag">Demo</span>':'')+(l.test?' <span class="tag a">Test</span>':'')+readMark(l)+hotMark(l)+'</b><small class="em">'+esc(leadSub(l))+'</small>'+(r ? '<small class="mr">'+starsHtml(r, 'sm')+'</small>' : '')+'</div></div></td>'
        + (showRate ? '<td class="crate">'+(r ? starsHtml(r, 'sm')+(r.txt ? '<small class="rtx">'+esc(r.txt)+'</small>' : '') : '<span class="dim">–</span>')+'</td>' : '')
        + ctCellsWide(l)
        + inCell(l, esc(leadInterest(l).join(' · ')), multi)
        + (showVal ? '<td class="cval r">'+(+l.total > 0 ? FP.money(l.total) : '<span class="dim">–</span>')+'</td>' : '')
        + (showSc ? '<td class="csc">'+scoreBar(leadScore(l))+'</td>' : '')
        + (showWho ? '<td class="cwho">'+asPick(l)+'</td>' : '')
        + '<td class="cwhen">'+whenCell(l, late)+'</td>'
        + '<td class="cst">'+stPick(l)+'</td></tr>';
    });
    h += '</tbody></table></div>';
  }
  return h + '</div></div>';
}
/* Kontakte: Markierung unter dem Reiter, Zahlen beim ersten Öffnen hochzählen, kurzes Einblenden */
function contactsMount(root, seen){
  seen = seen || 'ctSeen';
  if(!root) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ul = root.querySelector('.htabs .ul'), on = root.querySelector('.htabs .on');
  if(ul && on){ ul.style.width = on.offsetWidth + 'px'; ul.style.transform = 'translateX(' + on.offsetLeft + 'px)'; }
  var fmt = function(el, v){ var dec = +el.getAttribute('data-dec') || 0; el.textContent = (dec ? v.toFixed(dec).replace('.', ',') : Math.round(v).toLocaleString('de-DE')) + (el.getAttribute('data-suf') || ''); };
  var first = !S[seen]; S[seen] = true;
  root.querySelectorAll('.lsc').forEach(function(el, i){ el.style.setProperty('--i', Math.min(i, 16)); if(!first || reduce) el.classList.add('seen'); });
  root.querySelectorAll('.hk .v[data-to]').forEach(function(el){ var to = +el.getAttribute('data-to'); if(reduce || !first){ fmt(el, to); return; } var t0 = performance.now(); (function st(t){ var p = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - p, 4); fmt(el, to * e); if(p < 1) requestAnimationFrame(st); })(t0); });
  if(first){ var els = []; Array.prototype.forEach.call(root.children, function(c){ if(c.classList.contains('hks')) els.push.apply(els, c.children); else els.push(c); });
    root.classList.add('hanim'); els.forEach(function(el, i){ el.classList.add('hrv'); el.style.setProperty('--d', Math.min(i, 6) * 40 + 'ms'); }); requestAnimationFrame(function(){ requestAnimationFrame(function(){ root.classList.add('hin'); }); }); setTimeout(function(){ root.classList.add('hin'); }, 150); }
}
/* Bewertung aus einem Antwortfeld lesen: „2 / 5 (Schlecht)“ → {v:2, max:5, txt:'Schlecht'} */
function rateOf(x){
  if(!x || x.type !== 'rating') return null;
  var m = String(x.value).match(/^\s*(\d+(?:[.,]\d+)?)\s*\/\s*(\d+)\s*(?:\((.*)\))?/);
  return m ? {v:+m[1].replace(',', '.'), max:+m[2], txt:m[3] || ''} : null;
}
var STAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.4L12 17.4l-5.7 3 1.1-6.4-4.6-4.5 6.4-.9z"/></svg>';
/* Sterne (gelb gefüllt, Rest grau); Skalen über 7 (z. B. 0–10) als farbige Zahl */
function starsHtml(r, cls){
  if(r.max > 7) return '<span class="npsb '+(r.v >= 9 ? 'hi' : r.v >= 7 ? 'mid' : 'lo')+' '+(cls || '')+'" role="img" aria-label="'+r.v+' von '+r.max+'">'+r.v+'<small>/'+r.max+'</small></span>';
  var h = '<span class="stars '+(cls || '')+'" role="img" aria-label="'+r.v+' von '+r.max+' Sternen">';
  for(var i = 1; i <= r.max; i++) h += '<i class="'+(i <= Math.round(r.v) ? 'on' : '')+'" style="--i:'+i+'">'+STAR_SVG+'</i>';
  return h + '</span>';
}
function waLink(phone){
  var p = String(phone || '').replace(/[^\d+]/g, '');
  p = p.charAt(0) === '+' ? p.slice(1) : p.slice(0, 2) === '00' ? p.slice(2) : p.charAt(0) === '0' ? '49' + p.slice(1) : p;
  return 'https://wa.me/' + p;
}
/* Reihenfolge zum Blättern in der Detailansicht: so, wie die Liste dahinter sortiert ist */
function leadNavList(){
  var ls = S.view === 'contacts' ? filteredLeads() : S.view === 'bewerber' ? filteredBw() : S.view === 'feedback' ? filteredFb() : scopedLeads().slice().sort(function(a, b){ return b.createdAt - a.createdAt; });
  return ls.map(function(l){ return l.id; });
}
function openLead(id, swap, opt){
  opt = opt || {};
  var l = db.leads.filter(function(x){ return x.id === id; })[0]; if(!l) return;
  if(isBw(l) && bwpNeed()) return bwpAsk(function(){ openLead(id, swap, opt); });
  if(isHot(l)){ markSeen(l); $$('tr[data-id="'+id+'"] .hot').forEach(function(x){ x.classList.add('out'); setTimeout(function(){ x.remove(); }, 260); }); }
  openedByClient(l);
  var old = ldNow(); /* schon offen: Inhalt tauschen, auch beim Klick in die Liste daneben */
  if(old && !swap && old.dataset.id === id){ old.focus({preventScroll:true}); return; }
  if(!old) $$('.drw,.drwbg').forEach(function(x){ x.remove(); });
  var f = getF(l.funnelId), kind = fKind(f), tone = {anfrage:'brand', feedback:'rose', bericht:'mint', bewerbung:'apri'}[kind], kic = {anfrage:'inbox', feedback:'msg', bericht:'clip', bewerbung:'userPlus'}[kind];
  var KL = {anfrage:'Anfrage', feedback:'Feedback', bericht:'Bericht', bewerbung:'Bewerbung'};
  var nav = leadNavList(), pos = nav.indexOf(id);
  var fields = l.fields || [], rate = null, rateF = null;
  fields.forEach(function(x){ var r = rateOf(x); if(r && !rate){ rate = r; rateF = x; } });
  var dn = 0, D = function(){ return ''; }, G = function(n){ return (dn ? '</div>' : '') + '<div class="ldg ldg'+n+'" style="--d:'+(++dn)+'">'; }; /* drei Gruppen: 1 Stand, 2 Inhalt, 3 Rest. In der Leiste untereinander, groß in zwei Spalten */
  var h = '<div class="ldh"><button class="btn ghost sm ldbk" data-x title="Zurück (Esc)">'+I('left', 14)+ldBackTxt()+'</button><button class="btn ghost sm ic" data-nav="-1" title="Vorheriger Eingang (↑)"'+(pos <= 0 ? ' disabled' : '')+'>'+I('chevUp')+'</button><button class="btn ghost sm ic" data-nav="1" title="Nächster Eingang (↓)"'+(pos < 0 || pos >= nav.length - 1 ? ' disabled' : '')+'>'+I('chevDown')+'</button>'
    + (pos >= 0 ? '<span class="ldpos">'+(pos + 1)+' von '+nav.length+'</span>' : '')+'<span class="sp"></span>'+(rsCan(l) ? '<button class="btn ghost sm" data-ldmail aria-label="Mail nachsenden" title="Mail an den Betrieb oder an die Person noch einmal schicken, mit Vorschau">'+I('send',14)+'<span>Mail nachsenden</span></button>' : '')+(realAdmin() && !S.as ? '<button class="btn ghost sm" data-ldlink title="Link zu diesem Eingang für den Kunden kopieren, ohne Login">'+I('link',14)+'Kundenlink</button>' : '')+repBtn(l)+'<a class="btn ghost sm ic ldbig" data-ldfull href="#eingang/'+esc(id)+'" title="Groß öffnen" aria-label="Groß öffnen">'+I('expand')+'</a><button class="btn ghost sm ic ldsml" data-ldside title="Als Leiste rechts zeigen" aria-label="Als Leiste rechts zeigen">'+I('sideR')+'</button><button class="btn ghost sm ic ldcl" data-x title="Schließen (Esc)" aria-label="Schließen">'+I('x')+'</button></div>';
  h += '<div class="db"><div class="ldc">';
  var fb = kind === 'feedback', stNow = fb ? fbSt(l) : l.status;
  /* Kopf */
  h += '<div class="ldhero"'+D()+'>'+leadAv(l)+''+nameHead(l)+(realAdmin() && !S.as && !fb ? sexPick(l) : '')
    + '<div class="ldmeta"><span class="ldk t-'+tone+'">'+I(kic, 13)+KL[kind]+'</span><span>'+esc(l.funnelName || '')+'</span><span class="dot"></span><span title="'+fmtDT(l.createdAt)+'">'+fmtRel(l.createdAt)+'</span>'+(l.total ? '<span class="dot"></span><b>'+FP.money(l.total)+'</b>' : '')+'</div>'+(kind === 'bewerbung' && bwpOn() ? bwpLine() : '');
  var acts = [];
  if(l.phone) acts.push('<a class="lda pri" href="tel:'+esc(String(l.phone).replace(/\s/g, ''))+'">'+I('tel')+'Anrufen</a>', '<a class="lda" href="'+esc(waLink(l.phone))+'" target="_blank" rel="noopener">'+I('wa')+'WhatsApp</a>');
  if(l.email) acts.push('<a class="lda'+(l.phone ? '' : ' pri')+'" href="mailto:'+esc(l.email)+'">'+I('mail')+'E-Mail</a>');
  if(offerOn(l)) acts.push('<button type="button" class="lda" data-ofact>'+I('receipt')+'Angebot</button>');
  h += (acts.length ? '<div class="ldacts">'+acts.join('')+'</div>' : '') + '</div>';
  /* Bewertung groß */
  if(fb) h += fbCard(l, rate, D);
  else if(rate) h += '<div class="ldrate"'+D()+'>'+starsHtml(rate, 'lg pop')+'<div><b>'+String(rate.v).replace('.', ',')+' <small>von '+rate.max+'</small></b><span>'+esc(rate.txt || rateF.label)+'</span></div></div>';
  /* Status */
  h += G(1) + repHtml(l, D) + '<div class="ldsec"'+D()+'><h3>Status</h3><div class="ldst" role="radiogroup" aria-label="Status">'+stList(l).map(function(s){ return '<button role="radio" aria-checked="'+(stNow === s[0])+'" data-st="'+s[0]+'" class="'+(stNow === s[0] ? 'on' : '')+'">'+stIcon(s[0])+'<span>'+esc(s[1])+'</span></button>'; }).join('')+'</div></div>';
  if(!fb) h += '<div class="ldsec ldstx"'+D()+' data-asx>'+asHtml(l)+'</div><div class="ldsec ldstx"'+D()+' data-stx>'+stxHtml(l)+'</div>';
  /* Antworten */
  if(fb) fields = fields.filter(function(x){ return x !== rateF && !isCmt(x); }); /* stehen schon oben */
  var rows = fields.map(function(x){
    var r = rateOf(x), v;
    if(x.type === 'signature' && x.image) v = '<img src="'+x.image+'" alt="Unterschrift" class="sig">';
    else if(r) v = starsHtml(r) + (r.txt ? '<span class="rtx">'+esc(r.txt)+'</span>' : '');
    else if(fb && x.type === 'choice') v = '<span class="fbk-tags">'+(/kontakt|r(ü|ue)ckruf/i.test((x.key || '') + ' ' + (x.label || '')) ? [x.value] : pickVals(l, x)).map(function(t){ return '<span>'+esc(t)+'</span>'; }).join('')+'</span>';
    else v = esc(x.value) + (x.image && x.type === 'upload' ? '<img src="'+x.image+'" alt="">' : '') + (x.type === 'upload' && x.file ? '<button type="button" class="btn sm ldfile" data-file="'+esc(x.file)+'">'+I('link', 13)+'Öffnen</button>' : '');
    if(x.inputType === 'email' && x.value) return '<div><span class="k">'+esc(x.label)+'</span><span class="v">'+mailCopy(String(x.value).trim())+'</span></div>';
    var lnk = x.inputType === 'tel' ? 'tel:'+String(x.value).replace(/\s/g, '') : '';
    return '<div><span class="k">'+esc(x.label)+'</span><span class="v">'+(lnk ? '<a href="'+esc(lnk)+'">'+v+'</a>' : v)+'</span></div>';
  }).join('');
  h += G(2) + '<div class="ldsec"'+D()+'><h3>Antworten'+(fields.length ? '<span>'+fields.length+'</span>' : '')+'</h3>'+(rows ? '<div class="ldans">'+rows+'</div>' : '<p class="ldnone">'+(fb ? 'Keine weiteren Antworten.' : 'Keine Antworten gespeichert.')+'</p>')+'</div>';
  /* Preis */
  var items = (l.items || []).map(function(it){ return '<div><span>'+esc(it.label)+(it.detail ? '<small>'+esc(it.detail)+'</small>' : '')+'</span><b>'+FP.money(it.amount)+'</b></div>'; }).join('');
  if(items) h += '<div class="ldsec"'+D()+'><h3>Preisberechnung</h3><div class="ldbill">'+items+'<div class="tot"><span>Gesamt</span><b>'+FP.money(l.total)+'</b></div></div></div>';
  h += offerSec(l, D) + G(3);
  if(!fb && anyScore(l)) h += '<div class="ldsec">'+ldScore(l)+'</div>';
  /* Notiz */
  if(fb) h += '<div class="ldsec"'+D()+'><h3>Interne Notizen</h3><form class="fbk-nf"><input class="inp" id="fbnote" autocomplete="off" aria-label="Neue Notiz" placeholder="Notiz hinzufügen …"><button class="btn" type="submit">Hinzufügen</button></form><div class="fbk-nl">'+fbNotesHtml(l)+'</div></div>';
  else h += '<div class="ldsec"'+D()+'><h3>Notiz<span class="ldsaved" hidden>'+I('check', 12)+'Gespeichert</span></h3><textarea class="inp ldnote" id="dnote" placeholder="Nur für dich und dein Team sichtbar">'+esc(l.notes || '')+'</textarea></div>';
  /* Details */
  var det = [['Eingang', fmtDT(l.createdAt)], ['Herkunft', srcOf(l).l, 'src']];
  if(l.manual && realAdmin() && !S.as) det.splice(1, 0, ['Eingetragen', 'Von Hand' + (l.quiet ? ', ohne Mails' : '')]);
  if(l.confirmedAt) det.splice(1, 0, ['Als gelesen markiert', fmtDT(l.confirmedAt)]);
  if(l.ab && f) Object.keys(l.ab).forEach(function(id){ var ap = f.pages.filter(function(p){ return p.ab && p.ab.id === id; })[0]; det.push(['A/B-Test', 'Version ' + String(l.ab[id]).toUpperCase() + (ap ? ' · ' + ap.name : '')]); });
  if(leadDev(l)) det.push(['Gerät', leadDev(l)]);
  var loc = locShow(l); if(loc) det.push([loc.kind === 'est' ? 'Ort (geschätzt)' : 'Standort', loc.text, 'geo']);
  if(l.durationSec) det.push(['Ausfülldauer', l.durationSec < 90 ? l.durationSec + ' Sek.' : Math.round(l.durationSec / 60) + ' Min.']);
  if(f && isAdmin() && f.clientId && clientById(f.clientId)) det.push(['Kunde', clientById(f.clientId).name]);
  if(leadNo(l)) det.unshift(['Nummer', leadNo(l)]);
  h += '<div class="ldsec"'+D()+'><h3>Details</h3><div class="lddet">'+det.map(function(x){ return x[2] === 'geo' ? '<div class="ldgeo'+(loc.kind === 'est' ? ' est' : '')+'"><button type="button" class="ldgeob" data-a="geo" data-id="'+l.id+'" aria-label="'+x[0]+': '+esc(x[1])+', auf der Karte zeigen"><span class="gtx"><span>'+x[0]+'</span><b title="'+esc(x[1])+'">'+esc(x[1])+'</b></span><span class="gpin">'+I('pin', 13)+'</span></button>'+(loc.kind === 'est' ? geoInfo() : '')+'</div>' : '<div><span>'+x[0]+'</span><b title="'+esc(x[1])+'">'+(x[2] === 'src' ? srcIcon(srcOf(l)) : '')+esc(x[1])+'</b></div>'; }).join('')+'</div></div>';
  var tms = leadTimesHtml(l, f); if(tms) h += '<div class="ldsec"'+D()+'><h3>Zeit pro Seite</h3><div class="ldtm">'+tms+'</div></div>';
  if(!fb) h += '<div class="ldsec ldstx"'+D()+' data-hist>'+histHtml(l)+'</div>';
  h += '</div><div class="ldfoot"'+D()+'><button class="btn sm" data-copyj>'+I('copy', 13)+'Als JSON kopieren</button><span style="flex:1"></span>'+(isAdmin() ? '<button class="btn sm danger" data-del>'+I('trash', 13)+'Löschen</button>' : '')+'</div>';
  h += '</div></div>';
  var d = old;
  if(d){ d.innerHTML = h; d.classList.remove('lmode', 'sxon'); d.classList.add('swap'); }
  else {
    var bg = document.createElement('div'); bg.className = 'drwbg';
    d = document.createElement('div'); d.className = 'drw ld' + ((opt.full != null ? opt.full : ldPref()) && ldWide() ? ' lfull' : ''); d.setAttribute('role', 'dialog'); if(!ldWide()) d.setAttribute('aria-modal', 'true'); d.tabIndex = -1;
    d.innerHTML = h; document.body.appendChild(bg); document.body.appendChild(d);
    bg.onclick = function(){ closeLead(); };
    d.addEventListener('click', function(){ if(ldWide() && !d.classList.contains('lfull')) setTimeout(function(){ if(d === ldNow() && !$('.dd,.mbg')) ldRefresh(); }, 1200); });
  }
  d.dataset.id = id; d.dataset.ctx = ldCtx(); d.setAttribute('aria-label', 'Eingang von '+leadName(l)); ldPlace(); ldMark(); ldUrl(!old && opt.push !== false);
  if(!d.contains(document.activeElement)) d.focus({preventScroll:true});
  $$('[data-x]', d).forEach(function(b){ b.onclick = function(){ closeLead(); }; });
  d.querySelector('[data-ldfull]').onclick = function(e){ if(e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); ldMode(true); };
  d.querySelector('[data-ldside]').onclick = function(){ ldMode(false); };
  var sc = d.querySelector('.ldsd'); if(sc) sc.ontoggle = function(){ S.ldSc = sc.open; };
  var rs = d.querySelector('[data-ldmail]'); if(rs) rs.onclick = function(){ resendModal(l); };
  var rp = d.querySelector('[data-ldrep]'); if(rp) rp.onclick = function(){ repModal(l); };
  var lk = d.querySelector('[data-ldlink]'); if(lk) lk.onclick = function(){ copyLeadLink(l, lk); };
  $$('[data-nav]', d).forEach(function(b){ b.onclick = function(){ var n = nav[pos + +b.dataset.nav]; if(n) openLead(n, true); }; });
  sexBind(d, l); nameBind(d, l);
  $$('.ldst button', d).forEach(function(b){ b.onclick = function(){
    if(fb){ if(fbSt(l) === b.dataset.st) return; fbSetSt(l, b.dataset.st); d.querySelector('.fbk-nl').innerHTML = fbNotesHtml(l); } else { if(l.status === b.dataset.st) return; stSet(l, b.dataset.st); stxPaint(d, l); }
    save(); S.ldDirty = true; leadFx(l, b, b.dataset.st);
    $$('.ldst button', d).forEach(function(x){ var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
  }; });
  if(!fb) stxBind(d, l);
  offerBind(d, l);
  var saved = d.querySelector('.ldsaved'), st0 = null;
  if(fb) d.querySelector('.fbk-nf').onsubmit = function(e){ e.preventDefault(); var inp = d.querySelector('#fbnote'), v = inp.value.trim(); if(!v) return inp.focus(); fbNote(l, v); save(); S.ldDirty = true; inp.value = ''; d.querySelector('.fbk-nl').innerHTML = fbNotesHtml(l); };
  if(fb) d.querySelector('.fbk-nl').onclick = function(e){ var b = e.target.closest('[data-nx]'); if(!b) return; var pv = l.notes, ns = fbNotes(l.notes); ns.splice(+b.dataset.nx, 1); l.notes = fbNotesJoin(ns); save(); S.ldDirty = true; var paint = function(){ var box = $('.drw.ld[data-id="'+id+'"] .fbk-nl'); if(box) box.innerHTML = fbNotesHtml(l); }; paint(); toast('Notiz gelöscht', 'Rückgängig', function(){ l.notes = pv; save(); paint(); }); };
  else d.querySelector('#dnote').oninput = function(e){ l.notes = e.target.value; save(); clearTimeout(st0); saved.hidden = true; st0 = setTimeout(function(){ saved.hidden = false; }, 600); };
  $$('[data-file]', d).forEach(function(b){ b.onclick = function(){ openLeadFile(b.dataset.file); }; });
  d.querySelector('[data-copyj]').onclick = function(){ copyText(JSON.stringify(l, null, 2), 'Eingang als JSON kopiert'); };
  if(d.querySelector('[data-del]')) d.querySelector('[data-del]').onclick = function(){ S.ldDirty = true; trashLeads([l]); closeLead(); };
  if(!window._ldKey){
    window._ldKey = function(e){
      var dd = $('.drw.ld:not(.out)'); if(!dd || $('.modal,.fnd,.dd')) return;
      if(e.key === 'Tab'){ if(!ldWide()) trapTab(dd, e); return; }
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
      if(e.key === 'Escape'){ e.preventDefault(); if(typing) document.activeElement.blur(); else closeLead(); return; }
      if(typing) return;
      var k = e.key === 'ArrowUp' || e.key === 'k' ? -1 : e.key === 'ArrowDown' || e.key === 'j' ? 1 : 0;
      if(k){ var b = dd.querySelector('[data-nav="'+k+'"]'); if(b && !b.disabled){ e.preventDefault(); b.click(); } }
    };
    document.addEventListener('keydown', window._ldKey);
  }
}
function closeLead(){
  var d = ldNow(), bg = $('.drwbg');
  var had = d && d.contains(document.activeElement), lid = d && d.dataset.id;
  if(d){ d.classList.add('out'); setTimeout(function(){ d.remove(); }, 220); }
  if(bg){ bg.classList.add('out'); setTimeout(function(){ bg.remove(); }, 220); }
  ldPlace(); ldRefresh(); ldMark(); ldBack();
  if(had){ var row = $$('#main [data-a="lead"]').filter(function(x){ return x.dataset.id === lid && x.tabIndex >= 0; })[0]; if(row) row.focus({preventScroll:true}); else document.activeElement.blur(); }
}
