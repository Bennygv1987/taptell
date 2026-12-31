/* ---- right panel ---- */
function renderRight(){
  var rp = $('#rp'); if(!rp) return;
  var b = selBlock();
  if(S.rtab === 'el' && !b) S.rtab = 'page';
  var tabs = [['el','Element','pointer'],['page','Seite','file'],['design','Design','palette'],['set','Funnel','settings'],['beta','Beta','sparkles']]; if(isChat()){ tabs.pop(); if(S.rtab === 'beta') S.rtab = 'design'; }
  var h = '<div class="ptabs">' + tabs.map(function(t){ return '<button class="'+(S.rtab===t[0]?'on':'')+'" data-a="rtab" data-v="'+t[0]+'"'+(t[0]==='el'&&!b?' style="opacity:.45"':'')+'>'+t[1]+'</button>'; }).join('') + '</div><div class="pscroll" id="rps">';
  if(S.rtab === 'el') h += panelElement(b);
  else if(S.rtab === 'page') h += panelPage();
  else if(S.rtab === 'design') h += panelDesign();
  else if(S.rtab === 'beta') h += panelBeta();
  else h += panelSettings();
  var sc = $('#rps'), st = sc ? sc.scrollTop : 0;
  rp.innerHTML = h + '</div>';
  enhancePanel(rp, S.rtab);
  $('#rps').scrollTop = st;
  if(S.rtab === 'design') fillLogoColors();
}
/* ---- Seite, Design, Funnel: einheitliche, aufklappbare Abschnitte in klaren Gruppen ----
   Häufiges oben und offen, Seltenes darunter und zu. Der Zustand bleibt pro Abschnitt gespeichert. */
var PANEL_GROUPS = {
  page:[['', ['Seite', 'Weiterleitung', 'Hintergrund']]],
  design:[['Grundlagen', ['Gegenüber', 'Farbwelt', 'Eigene Farben', 'Schrift', 'Verhalten', 'Stil-Pakete', 'Themes', 'Farben', 'Schnellfarben', 'Typografie']], ['Elemente', ['Buttons', 'Felder & Antwortkarten', 'Tipp-Effekte']], ['Layout', ['Header & Navigation', 'Abstände', 'Desktop', 'Animation & Hintergrund']], ['Extras', ['Kontakt-Knopf', 'Chat-Modus', 'Eigenes CSS']]],
  set:[['Funnel', ['Allgemein', 'KI-Assistenz', 'Ladezeit', 'Kunde & Freigabe', 'Personalisierung']], ['Anfragen', ['Preisberechnung', 'Besucherdaten', 'Automationen', 'Integrationen', 'Google-Jobsuche', 'Marktplatz']], ['Rechtliches & Code', ['Cookie-Banner', 'Eigenes CSS']]]
};
var PANEL_OPEN = {page:{'Seite':1}, design:{'Gegenüber':1, 'Farbwelt':1, 'Stil-Pakete':1, 'Farben':1, 'Tipp-Effekte':1}, set:{'Allgemein':1, 'KI-Assistenz':1, 'Ladezeit':1}, beta:{'Absende-Moment':1, 'Konfetti':1, 'Mikroanimationen':1, 'Eingabefelder':1, 'Fortschrittsbalken':1, 'Weiter-Button':1, 'Animiertes Icon':1}};
function enhancePanel(rp, tab){
  if(tab === 'el') return;
  var body = rp.querySelector('#rps') || rp, secs = [].slice.call(body.querySelectorAll('.psec')).filter(function(x){ return x.querySelector(':scope > h5'); });
  if(!secs.length) return;
  var title = function(sec){ var h = sec.querySelector(':scope > h5'); return [].filter.call(h.childNodes, function(n){ return n.nodeType === 3; }).map(function(n){ return n.nodeValue; }).join('').replace(/\s+/g, ' ').trim(); }; /* nur der Text, ohne Pillen oder Knöpfe */
  secs.forEach(function(sec){
    var h5 = sec.querySelector(':scope > h5'), t = title(sec), key = 'p:' + tab + ':' + (/^Seite \d/.test(t) ? 'Seite' : t), open = ACC[key] != null ? ACC[key] : !!((PANEL_OPEN[tab] || {})[t] || (PANEL_OPEN[tab] || {})[t.split(' ')[0]]);
    var wrap = document.createElement('div'), innerEl = document.createElement('div'); wrap.className = 'paccb'; innerEl.className = 'pacci';
    while(h5.nextSibling) innerEl.appendChild(h5.nextSibling);
    wrap.appendChild(innerEl); sec.appendChild(wrap);
    sec.classList.add('pacc'); sec.classList.toggle('open', open); sec.setAttribute('data-pkey', key);
    h5.setAttribute('role', 'button'); h5.setAttribute('tabindex', '0'); h5.setAttribute('aria-expanded', open);
    h5.insertAdjacentHTML('beforeend', '<span class="pchev">'+I('chevDown',14)+'</span>');
  });
  /* Gruppen: bekannte Abschnitte in fester Reihenfolge, unbekannte behalten ihren Platz am Ende */
  var groups = PANEL_GROUPS[tab]; if(!groups) return;
  var byTitle = {}; secs.forEach(function(sec){ byTitle[title(sec)] = sec; });
  var anchor = secs[0].parentNode, before = document.createComment('p'), used = {}; anchor.insertBefore(before, secs[0]); /* Marker, damit das Verschieben den Startpunkt nicht mitnimmt */
  groups.forEach(function(g){
    var members = g[1].map(function(t){ return byTitle[t] || secs.filter(function(x){ return title(x).indexOf(t + ' ') === 0; })[0]; }).filter(function(m, i, arr){ return m && arr.indexOf(m) === i; }); if(!members.length) return;
    if(g[0]){ var lab = document.createElement('div'); lab.className = 'pgrp'; lab.textContent = g[0]; anchor.insertBefore(lab, before); }
    members.forEach(function(m){ anchor.insertBefore(m, before); used[title(m)] = 1; });
  });
  var rest = secs.filter(function(sec){ return !used[title(sec)]; });
  if(rest.length && groups.length > 1){ var lab2 = document.createElement('div'); lab2.className = 'pgrp'; lab2.textContent = 'Weitere'; anchor.insertBefore(lab2, before); rest.forEach(function(m){ anchor.insertBefore(m, before); }); }
  else rest.forEach(function(m){ anchor.insertBefore(m, before); });
  before.remove();
}
document.addEventListener('click', function(e){
  var h5 = e.target.closest && e.target.closest('.pacc > h5'); if(!h5 || e.target.closest('button:not(.pchev), a, input, select, label.tgl')) return;
  var sec = h5.parentNode, on = !sec.classList.contains('open'); sec.classList.toggle('open', on); h5.setAttribute('aria-expanded', on);
  ACC[sec.getAttribute('data-pkey')] = on; try{ localStorage.setItem('tt-acc', JSON.stringify(ACC)); }catch(x){}
});
document.addEventListener('keydown', function(e){ var sa = (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.sa-step,.sa-tip[data-a]'); if(sa && sa === e.target){ e.preventDefault(); sa.click(); } });
document.addEventListener('keydown', function(e){ var h5 = e.target.closest && e.target.closest('.pacc > h5'); if(h5 && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); h5.click(); } });
function pageOptions(sel, emptyLabel){ var f = F(); return '<option value="">'+esc(emptyLabel||'– Standard –')+'</option>' + f.pages.map(function(p, i){ return '<option value="'+p.id+'"'+(p.id===sel?' selected':'')+'>'+(i+1)+'. '+esc(p.name)+'</option>'; }).join(''); }
var VARK = ['text','label','question','desc','sub','quote','title','note','placeholder'];
function varMenu(btn){
  var fld = btn.closest('.fld'), inp = fld && fld.querySelector('input.inp,textarea.inp'); if(!inp) return;
  var vars = FP.vars(F()), ic = {input:'cursor', choice:'choice', slider:'sliders', rating:'star', calendar:'calendar', calc:'euro'};
  var items = vars.map(function(v){ return {k:v.key, ic:ic[v.type]||'tag', l:v.label+'  ·  {{'+v.key+'}}', fn:function(){ insertVar(inp, v.key); }}; });
  if(!items.length) items = [{k:'none', ic:'info', l:'Noch keine Eingabefelder im Funnel', fn:function(){}}];
  dropdown(btn, items);
}
function insertVar(inp, key){ insertTok(inp, '{{'+key+'}}'); }
/* Animiertes Icon in ein Textfeld einfügen: kleines Fenster mit Live-Vorschau, wächst aus dem Knopf */
var AI_SIZE = 1;
function aiSuffix(){ return AI_SIZE !== 1 ? '*' + AI_SIZE : ''; }
function animMenu(btn){
  var fld = btn.closest('.fld'), inp = fld && fld.querySelector('input.inp,textarea.inp'); if(!inp) return;
  var old = document.getElementById('aipop'); if(old){ var same = old._btn === btn; old._close(); if(same) return; }
  var m0 = inp.value.match(/\{anim:@?[\w-]{1,40}(?:\*([\d.]{1,4}))?\}/); if(m0) AI_SIZE = m0[1] ? +m0[1] : 1;
  var f = F(), lib = (f.theme && f.theme.anims) || [], pop = document.createElement('div');
  pop.id = 'aipop'; pop.className = 'aipop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Animation einfügen'); pop._btn = btn;
  pop.innerHTML = '<div class="aih">Animierte Icons</div><div class="aig">' + Object.keys(FP.ANIM_ICONS).map(function(k){ return '<button type="button" data-aiins="'+k+'" title="'+esc(FP.ANIM_ICONS[k][0])+'" aria-label="'+esc(FP.ANIM_ICONS[k][0])+'">'+FP.md('{anim:'+k+'}')+'</button>'; }).join('') + '</div>'
    + '<div class="aih">Eigene Lottie-Animationen</div>' + (lib.length ? '<div class="ail">' + lib.map(function(x){ return '<div class="ailr"><button type="button" class="ailb" data-aiins="@'+esc(x.id)+'"><span class="fp-ai fp-ail" data-ail="'+esc(x.id)+'"></span>'+esc(x.name)+'</button><button type="button" class="ibtn" data-aidel="'+esc(x.id)+'" title="Aus diesem Funnel entfernen" aria-label="Entfernen">'+I('trash',13)+'</button></div>'; }).join('') + '</div>' : '<p class="hint" style="margin:0 0 8px">Noch keine. Lade eine Lottie-Datei hoch – sie erscheint dann so groß wie der Text.</p>')
    + '<div class="aih">Größe im Text</div><div class="segf aisz">' + [[1,'1×'],[1.5,'1,5×'],[2,'2×'],[3,'3×']].map(function(x){ return '<button type="button" data-aisz="'+x[0]+'" class="'+(AI_SIZE === x[0] ? 'on' : '')+'">'+x[1]+'</button>'; }).join('') + '</div>'
    + '<button type="button" class="btn sm" data-aiadd style="width:100%;justify-content:center">'+I('upload',13)+'Lottie hinzufügen</button>'
    + '<p class="hint" style="margin:8px 0 0">Icons übernehmen Akzentfarbe und Textgröße.</p>';
  document.body.appendChild(pop);
  var r = btn.getBoundingClientRect(), w = pop.offsetWidth, left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w));
  pop.style.left = left + 'px'; pop.style.top = (r.bottom + 6) + 'px'; pop.style.transformOrigin = Math.round(r.left + r.width / 2 - left) + 'px 0';
  var stop = FP.playAnims(pop, f);
  var outside = function(e){ if(!pop.contains(e.target) && !btn.contains(e.target)) close(); };
  var onKey = function(e){ if(e.key === 'Escape'){ close(); btn.focus(); } };
  var close = function(){ stop(); pop.remove(); document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', onKey); };
  pop._close = close;
  document.addEventListener('pointerdown', outside, true); document.addEventListener('keydown', onKey);
  pop.addEventListener('click', function(e){
    var z = e.target.closest('[data-aisz]');
    if(z){ AI_SIZE = +z.getAttribute('data-aisz'); pop.querySelectorAll('[data-aisz]').forEach(function(x){ x.classList.toggle('on', x === z); });
      /* Icons, die schon im Feld stehen, sofort mit anpassen */
      var nv = inp.value.replace(/\{anim:(@?[\w-]{1,40})(?:\*[\d.]{1,4})?\}/g, function(all, n){ return '{anim:' + n + aiSuffix() + '}'; });
      if(nv !== inp.value){ inp.value = nv; inp.dispatchEvent(new Event('input', {bubbles:true})); }
      return; }
    var b = e.target.closest('[data-aiins]'); if(b){ close(); insertTok(inp, '{anim:'+b.getAttribute('data-aiins')+aiSuffix()+'}'); return; }
    var d = e.target.closest('[data-aidel]'); if(d){ var id = d.getAttribute('data-aidel'); snap(true); f.theme.anims = lib.filter(function(x){ return x.id !== id; }); touch(); close(); renderCanvas(true); toast('Animation entfernt'); return; }
    if(e.target.closest('[data-aiadd]')){ close(); lottieAddModal(function(item){ insertTok(inp, '{anim:@'+item.id+aiSuffix()+'}'); }); }
  });
  var first = pop.querySelector('button'); if(first) first.focus({preventScroll:true});
}
/* ---------- Button-Icon: Auswahlfenster (Icons · Emoji · 3D · Marken · eigenes Bild) ---------- */
var BTN_IC_NAMES = {arrow:'Pfeil', chevron:'Chevron', send:'Senden', check:'Haken', calendar:'Kalender', phone:'Telefon', mail:'E-Mail', download:'Download', gift:'Geschenk', star:'Stern', heart:'Herz', lock:'Schloss', sparkle:'Funkeln', plane:'Flugzeug', google:'Google', whatsapp:'WhatsApp'};
var BTN_EMOJIS = '👉 ➡️ ✅ ✔️ 🚀 🔥 ⭐ ✨ 🎁 🎉 🏆 💡 💰 💶 🏠 🔧 🛠️ ⚙️ 📅 📞 📱 ✉️ 📝 📸 🛒 💳 ⏳ ⏰ 👍 👋 🤝 👏 ❤️ 😍 🤩 😊 🔒 🔑 🛡️ 📈 🔍 📍 🚗 ☀️ 💧 ⚡ 🌱 🌡️ 🚿 ❄️ 💯 💬 🔔 💼 🎓 🎯 👑 💎 ☕'.split(' ');
var BTN_3D = [['rocket','Rakete'],['fire','Feuer'],['star','Stern'],['sparkles','Funkeln'],['check','Haken'],['gift','Geschenk'],['party','Konfetti'],['trophy','Pokal'],['bulb','Idee'],['moneybag','Geldsack'],['euro','Euro'],['house','Haus'],['tools','Werkzeug'],['wrench','Schlüssel'],['gear','Zahnrad'],['calendar','Kalender'],['phone','Telefon'],['mobile','Handy'],['mail','Brief'],['memo','Notiz'],['camera','Kamera'],['cart','Warenkorb'],['card','Karte'],['hourglass','Sanduhr'],['alarm','Wecker'],['thumbsup','Daumen hoch'],['wave','Winken'],['handshake','Handschlag'],['clap','Applaus'],['heart','Herz'],['hearteyes','Verliebt'],['starstruck','Begeistert'],['arrow','Pfeil'],['flag','Zielflagge'],['lock','Schloss'],['key','Schlüssel'],['shield','Schild'],['chart','Wachstum'],['search','Lupe'],['pin','Ort'],['car','Auto'],['sun','Sonne'],['droplet','Tropfen'],['bolt','Strom'],['seedling','Pflanze'],['thermo','Thermometer'],['shower','Dusche'],['snow','Schneeflocke'],['brick','Ziegel'],['hundred','100'],['chat','Sprechblase'],['bell','Glocke'],['briefcase','Koffer'],['graduation','Abschluss'],['target','Ziel'],['crown','Krone'],['gem','Diamant'],['coffee','Kaffee']];
function btnIconName(p){
  var ic = p.icon != null && p.icon !== '' ? p.icon : (p.action === 'wa' ? 'whatsapp' : p.arrow === false ? 'none' : 'arrow');
  if(ic === 'none') return 'Kein Icon';
  if(ic === 'emoji') return p.iconEmoji ? 'Emoji' : 'Kein Icon';
  if(ic === 'img'){ var n = BTN_3D.filter(function(x){ return x[0] === p.iconName; })[0]; return n ? '3D · ' + n[1] : 'Eigenes Bild'; }
  if(/^br-/.test(ic)) return (FP.BRANDS[ic.slice(3)] || {}).n || ic.slice(3);
  return BTN_IC_NAMES[ic] || ic;
}
function btnIconField(p, label, ovb){
  var pv = FP.btnIcon(p);
  return '<div class="fld"><label>'+esc(label)+(ovb||'')+'</label><button type="button" class="icpick" data-a="btnIconPick" aria-haspopup="dialog"><span class="icpv">'+(pv || I('x',13))+'</span><span class="icpn">'+esc(btnIconName(p))+'</span>'+I('chevDown',14)+'</button></div>';
}
var ICPOP_TAB = 'ic';
function btnIconMenu(btn){
  var old = document.getElementById('aipop'); if(old){ var same = old._btn === btn; old._close(); if(same) return; }
  var b = selBlock(); if(!b) return;
  var p = b.props, pop = document.createElement('div');
  pop.id = 'aipop'; pop.className = 'aipop icpop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Icon wählen'); pop._btn = btn;
  var cur = p.icon != null && p.icon !== '' ? p.icon : (p.action === 'wa' ? 'whatsapp' : p.arrow === false ? 'none' : 'arrow');
  var on = function(v){ return v ? ' on' : ''; };
  var tabs = [['ic','Icons'],['em','Emoji'],['d3','3D'],['br','Marken']];
  var body = function(){
    if(ICPOP_TAB === 'em') return '<input class="inp icem" placeholder="Emoji eingeben oder einfügen" value="'+esc(cur === 'emoji' ? p.iconEmoji || '' : '')+'" aria-label="Eigenes Emoji" maxlength="16">'
      + '<div class="aig ice">' + BTN_EMOJIS.map(function(e){ return '<button type="button" class="'+on(cur === 'emoji' && p.iconEmoji === e).trim()+'" data-icv="emoji" data-ice="'+esc(e)+'" aria-label="'+esc(e)+'">'+esc(e)+'</button>'; }).join('') + '</div>';
    if(ICPOP_TAB === 'd3') return '<div class="aig ic3">' + BTN_3D.map(function(x){ return '<button type="button" class="'+on(cur === 'img' && p.iconName === x[0]).trim()+'" data-ic3="'+x[0]+'" title="'+esc(x[1])+'" aria-label="'+esc(x[1])+'"><img src="assets/icons3d/'+x[0]+'.webp" alt="" loading="lazy" width="28" height="28"></button>'; }).join('') + '</div><p class="hint" style="margin:0 0 4px">3D-Icons: Fluent Emoji von Microsoft (MIT).</p>';
    if(ICPOP_TAB === 'br') return '<div class="aig icb3">' + Object.keys(FP.BRANDS).map(function(k){ return '<button type="button" class="'+on(cur === 'br-'+k).trim()+'" data-icv="br-'+k+'" title="'+esc(FP.BRANDS[k].n || k)+'" aria-label="'+esc(FP.BRANDS[k].n || k)+'">'+FP.BRANDS[k].svg+'</button>'; }).join('') + '</div>';
    return '<div class="aig icl">' + Object.keys(FP.BTN_ICONS).concat(['whatsapp']).map(function(k){ return '<button type="button" class="'+on(cur === k).trim()+'" data-icv="'+k+'" title="'+esc(BTN_IC_NAMES[k] || k)+'" aria-label="'+esc(BTN_IC_NAMES[k] || k)+'">'+(k === 'whatsapp' ? FP.WA : FP.BTN_ICONS[k])+'</button>'; }).join('') + '</div>';
  };
  var paint = function(){
    pop.innerHTML = '<div class="segf ictabs" role="tablist">' + tabs.map(function(t){ return '<button type="button" role="tab" aria-selected="'+(ICPOP_TAB === t[0])+'" class="'+(ICPOP_TAB === t[0] ? 'on' : '')+'" data-ictab="'+t[0]+'">'+t[1]+'</button>'; }).join('') + '</div>'
      + '<div class="icbody">' + body() + '</div>'
      + '<div class="icfoot"><label class="btn sm">'+I('upload',13)+'Eigenes Bild<input type="file" accept="image/png,image/webp,image/svg+xml,image/jpeg,image/gif" hidden data-icup></label><button type="button" class="btn sm ghost" data-icv="none">'+I('x',13)+'Kein Icon</button></div>';
    var em = pop.querySelector('.icem');
    if(em){ em.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); if(em.value.trim()) apply({icon:'emoji', iconEmoji:em.value.trim()}); } }); em.addEventListener('change', function(){ if(em.value.trim()) apply({icon:'emoji', iconEmoji:em.value.trim()}, true); }); }
  };
  /* keep = Fenster offen lassen (z. B. beim Tippen eines Emojis) */
  var apply = function(o, keep){
    snap(true);
    ['iconEmoji','iconImg','iconName'].forEach(function(k){ delete p[k]; });
    Object.assign(p, o); touch(); renderCanvas(true);
    if(!keep){ close(); renderRight(); var t = document.querySelector('[data-a="btnIconPick"]'); if(t) t.focus({preventScroll:true}); }
  };
  document.body.appendChild(pop); paint();
  var place = function(){ var r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left)), top = r.bottom + 6;
    if(top + h > window.innerHeight - 8 && r.top - h - 6 > 8){ top = r.top - h - 6; pop.style.transformOrigin = Math.round(r.left + r.width / 2 - left) + 'px 100%'; } else pop.style.transformOrigin = Math.round(r.left + r.width / 2 - left) + 'px 0';
    pop.style.left = left + 'px'; pop.style.top = Math.max(8, Math.min(top, window.innerHeight - h - 8)) + 'px'; };
  place();
  var outside = function(e){ if(!pop.contains(e.target) && !btn.contains(e.target)) close(); };
  var onKey = function(e){ if(e.key === 'Escape'){ close(); btn.focus(); } };
  var close = function(){ pop.remove(); document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', onKey); };
  pop._close = close;
  document.addEventListener('pointerdown', outside, true); document.addEventListener('keydown', onKey);
  pop.addEventListener('click', function(e){
    var t = e.target.closest('[data-ictab]'); if(t){ ICPOP_TAB = t.getAttribute('data-ictab'); paint(); place(); var f0 = pop.querySelector(ICPOP_TAB === 'em' ? '.icem' : '.icbody button'); if(f0) f0.focus({preventScroll:true}); return; }
    var v = e.target.closest('[data-icv]');
    if(v){ var val = v.getAttribute('data-icv'); if(val === 'emoji') return apply({icon:'emoji', iconEmoji:v.getAttribute('data-ice')}); return apply({icon:val}); }
    var d = e.target.closest('[data-ic3]');
    if(d){ var k = d.getAttribute('data-ic3');
      fetch('assets/icons3d/' + k + '.webp').then(function(r){ if(!r.ok) throw 0; return r.blob(); }).then(function(bl){ var rd = new FileReader(); rd.onload = function(){ apply({icon:'img', iconImg:rd.result, iconName:k}); }; rd.readAsDataURL(bl); }).catch(function(){ toast('Icon konnte nicht geladen werden'); });
    }
  });
  pop.addEventListener('change', function(e){
    if(!e.target.matches('[data-icup]')) return; var file = e.target.files[0]; if(!file) return;
    if(file.size > 4e6){ toast('Bild zu groß (max. 4 MB)'); return; }
    readImage(file, 192, function(data){ if(data.length > 300000){ toast('Bild ist zu groß für ein Icon – bitte kleiner wählen'); return; } apply({icon:'img', iconImg:data}); });
  });
  var first = pop.querySelector('.icbody .on') || pop.querySelector('.ictabs .on'); if(first) first.focus({preventScroll:true});
}
function lottieAddModal(done){
  var f = F(), data = '';
  modal({title:'Lottie-Animation hinzufügen', sub:'Für animierte Icons im Text. Die Datei wird im Funnel gespeichert.', size:'sm',
    body:'<div class="fld"><label>Name</label><input class="inp" id="lotn" placeholder="z. B. Daumen hoch"></div>'
      + '<div class="fld"><label>Datei (.json)</label><label class="btn sm" style="width:100%;justify-content:center">'+I('upload',13)+'<span id="lotf">Lottie-Datei wählen</span><input type="file" accept=".json,application/json" id="lotup" hidden></label></div>'
      + '<div class="fld"><label>Oder Link zur .json-Datei</label><input class="inp" id="lotu" placeholder="https://…/animation.json"><div class="hint">Bei LottieFiles „Lottie JSON“ wählen. Für kleine Icons eignen sich einfache Animationen unter 100 KB.</div></div>',
    foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-lotok>Hinzufügen</button>',
    onOpen:function(el, close){
      el.querySelector('#lotup').addEventListener('change', function(e){
        var file = e.target.files[0]; if(!file) return; if(file.size > 1.5e6){ toast('Lottie-Datei zu groß (max. 1,5 MB)'); return; }
        var rd = new FileReader(); rd.onload = function(){ try{ var j = JSON.parse(rd.result); if(!j.layers) throw 0; data = rd.result; el.querySelector('#lotf').textContent = file.name; var n = el.querySelector('#lotn'); if(!n.value) n.value = file.name.replace(/\.json$/i, '').replace(/[-_]+/g, ' '); }catch(x){ toast('Das ist keine gültige Lottie-Datei'); } };
        rd.readAsText(file);
      });
      el.querySelector('[data-lotok]').addEventListener('click', function(){
        var url = el.querySelector('#lotu').value.trim(), name = el.querySelector('#lotn').value.trim() || 'Animation';
        if(!data && !/^https?:\/\/\S+$/.test(url)){ toast('Bitte eine Datei wählen oder einen Link einfügen'); return; }
        var item = {id:uid(), name:name}; if(data) item.json = data; else item.src = url;
        snap(true); f.theme.anims = ((f.theme && f.theme.anims) || []).concat([item]); touch(); close(); done(item); renderCanvas(true); toast('„'+name+'“ hinzugefügt');
      });
    }});
}
function insertTok(inp, tok0){
  var tok = tok0, st = inp.selectionStart != null ? inp.selectionStart : inp.value.length, en = inp.selectionEnd != null ? inp.selectionEnd : st;
  var before = inp.value.slice(0, st), after = inp.value.slice(en);
  if(before && !/[\s(„"]$/.test(before)) tok = ' ' + tok;
  if(after && !/^[\s,.;:!?)“"]/.test(after)) tok = tok + ' ';
  inp.value = before + tok + after; inp.focus(); var pos = (before + tok).length; inp.setSelectionRange(pos, pos);
  inp.dispatchEvent(new Event('input', {bubbles:true}));
}
function field(spec, p, scope){
  var k = spec[0], type = spec[1], label = spec[2], extra = spec[3], show = spec[4];
  if(show && !show(p)) return '';
  if(type === 'row') return '<div class="'+(label.length===3?'row3':'row2')+'">' + label.map(function(s){ return field(s, p, scope); }).join('') + '</div>';
  var v = p[k], a = 'data-'+scope+'="'+k+'"', hint = (typeof extra === 'string') ? '<div class="hint">'+esc(extra)+'</div>' : '';
  var ov = scope === 'p' && k && k.charAt(0) !== '_' && type !== 'pad4' && setVal(v) && (DESIGN_K[k] || STYLE_KEYS.indexOf(k) >= 0), ovb = ov ? '<button type="button" class="ovr" data-a="clearProp" data-scope="p" data-k="'+k+'" title="Für dieses Element geändert – zurück zum Theme" aria-label="Zurücksetzen"></button>' : '';
  var w = function(inner, noLabel){ return '<div class="fld'+(ov?' is-ov':'')+'">'+(noLabel?'':'<label>'+esc(label)+ovb+'</label>')+inner+hint+'</div>'; };
  var wv = function(inner){ return '<div class="fld"><div class="flh"><label>'+esc(label)+'</label><span class="flbtns"><button class="varbtn" data-a="insAnim" title="Animiertes Icon einfügen – wie ein Emoji, nur bewegt">'+I('sparkles',12)+'Animation</button><button class="varbtn" data-a="insVar" title="Eingabe des Besuchers einfügen, z. B. seinen Vornamen">'+I('user',12)+'Variable</button></span></div>'+inner+hint+'</div>'; };
  switch(type){
    case 'text': return VARK.indexOf(k) >= 0 && scope === 'p' ? wv('<input class="inp" '+a+' value="'+esc(v)+'">') : w('<input class="inp" '+a+' value="'+esc(v)+'">');
    case 'textarea': if(k === 'waText' && scope === 'p') return '<div class="fld"><div class="flh"><label>'+esc(label)+'</label><span class="flbtns"><button class="varbtn" data-a="insVar" title="Eingabe des Besuchers einfügen, z. B. {{antworten}} für alle Antworten">'+I('user',12)+'Variable</button></span></div><textarea class="inp" '+a+' rows="4">'+esc(v)+'</textarea>'+hint+'</div>';
      return VARK.indexOf(k) >= 0 && scope === 'p' ? wv('<textarea class="inp" '+a+' rows="3">'+esc(v)+'</textarea>') : w('<textarea class="inp" '+a+' rows="3">'+esc(v)+'</textarea>');
    case 'code': return w('<textarea class="inp" '+a+' rows="6" style="font-family:ui-monospace,monospace;font-size:var(--fs-12)">'+esc(v)+'</textarea>');
    case 'num': return w('<input class="inp" type="number" '+a+' data-num value="'+(v==null?'':esc(v))+'" step="any">');
    case 'lh': var lhd = b0lh(p); return w('<input class="inp" type="number" '+a+' data-num value="'+(v==null?'':esc(v))+'" step="0.05" min="0.8" max="3" placeholder="'+lhd+'">');
    case 'note': return '<div class="hint" style="margin:-2px 0 12px">'+esc(label)+'</div>';
    case 'lottie': return w('<div class="upl">'+(v ? '<span class="pill">Eigene Datei geladen</span>' : '')+'<label class="btn sm">'+I('upload',13)+(v ? 'Ersetzen' : 'Lottie-Datei (.json)')+'<input type="file" accept=".json,application/json" data-lottie="'+k+'"></label>'+(v ? '<button class="ibtn" data-a="clearProp" data-scope="'+scope+'" data-k="'+k+'" title="Entfernen">'+I('trash')+'</button>' : '')+'</div>');
    case 'imgstrings': return w((v||[]).map(function(x, i){ var isImg = /^(https?:|data:|\/)/.test(x); return '<div class="strl">'+(isImg ? '<span class="sthumb" style="background-image:url(&quot;'+esc(x)+'&quot;)"></span><input class="inp" value="'+(/^data:/.test(x) ? 'Hochgeladenes Bild' : esc(x))+'" disabled>' : '<input class="inp" data-arr="'+k+'" data-ai="'+i+'" value="'+esc(x)+'">')+'<button class="ibtn" data-a="arrDel" data-k="'+k+'" data-i="'+i+'" title="Entfernen">'+I('x')+'</button></div>'; }).join('')
      + '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" data-a="arrAdd" data-k="'+k+'">'+I('plus',13)+'Text</button><label class="btn sm">'+I('upload',13)+'Bild hochladen<input type="file" accept="image/*" data-arrimg="'+k+'"></label>'+libraryButton()+'</div>');
    case 'pad4':
      var pk = extra.keys, pph = typeof extra.ph === 'function' ? extra.ph(p) : (extra.ph || [0,0,0,0]), pnames = ['Oben','Rechts','Unten','Links'];
      var pset = pk.some(function(x){ return p[x] !== undefined && p[x] !== ''; });
      return '<div class="fld"><div class="flh"><label>'+esc(label)+'</label><button class="varbtn" data-a="padLink" data-scope="'+scope+'" data-keys="'+pk.join(',')+'" data-mode="'+(pset?'reset':'all')+'" title="'+(pset?'Alle Seiten zurücksetzen':'Oben auf alle Seiten übernehmen')+'">'+(pset?I('x',12)+'Zurücksetzen':I('link',12)+'Alle gleich')+'</button></div><div class="pad4">'
        + pk.map(function(x, i){ var pv = p[x]; return '<label><input class="inp" type="number" min="0" max="120" inputmode="numeric" data-'+scope+'="'+x+'" data-num value="'+(pv==null?'':esc(pv))+'" placeholder="'+esc(pph[i])+'" aria-label="'+esc(label)+' '+pnames[i]+'"><span>'+pnames[i]+'</span></label>'; }).join('')
        + '</div>'+(extra.hint?'<div class="hint">'+esc(extra.hint)+'</div>':'')+'</div>';
    case 'range': var un = extra[3] != null ? extra[3] : (k==='stars'||k==='max'?'':'px'), rdef = extra[4] == null ? extra[0] : (typeof extra[4] === 'function' ? extra[4]() : extra[4]); return w('<div class="rng"><input type="range" '+a+' data-num data-unit="'+un+'" min="'+extra[0]+'" max="'+extra[1]+'" step="'+extra[2]+'" value="'+(v==null||v===''?rdef:v)+'"><span>'+(v==null||v===''?rdef:v)+un+'</span></div>');
    case 'btnicon': return btnIconField(p, label, ovb);
    case 'font': return w(fontSelect(scope, k, v || '', true));
    case 'select': return w('<select class="inp" '+a+' data-rp>'+extra.map(function(o){ return '<option value="'+o[0]+'"'+(String(v)===String(o[0])?' selected':'')+'>'+esc(o[1])+'</option>'; }).join('')+'</select>');
    case 'seg': return w('<div class="segf">'+extra.map(function(o){ return '<button data-a="seg" data-scope="'+scope+'" data-k="'+k+'" data-v="'+esc(o[0])+'" data-t="'+(typeof o[0])+'" class="'+(String(v==null?'':v)===String(o[0])?'on':'')+'">'+esc(o[1])+'</button>'; }).join('')+'</div>');
    case 'grafpick': return w(grafGrid(v || 'ok', TTMail.confirmTone(((F() || {}).theme || {}).primary), '', function(id){ return 'data-a="seg" data-scope="'+scope+'" data-k="'+k+'" data-v="'+id+'" data-t="string"'; }));
    case 'icpick': return w('<div class="icgrid">'+Object.keys(FP.ICONS).map(function(nm){ return '<button class="icb'+(v===nm?' on':'')+'" data-a="seg" data-scope="'+scope+'" data-k="'+k+'" data-v="'+nm+'" data-t="string" title="'+nm+'" aria-label="'+nm+'">'+FP.ICONS[nm]+'</button>'; }).join('')+'</div>');
    case 'arrows': return w('<div class="icgrid arrp" role="group" aria-label="'+esc(label)+'">'+[['curve','Bogen'],['swoop','Schwung'],['hook','Haken'],['step','Stufe'],['straight','Gerade'],['wave','Welle'],['loop','Schleife'],['spiral','Doppelschleife']].map(function(o){ var d = FP.ARROWS[o[0]].d, on = (v || 'curve') === o[0]; return '<button type="button" class="icb'+(on?' on':'')+'" aria-pressed="'+on+'" data-a="seg" data-scope="'+scope+'" data-k="'+k+'" data-v="'+o[0]+'" data-t="string" title="'+o[1]+'" aria-label="'+o[1]+'"><svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/><path d="'+FP.arrowHead(d, 22)+'"/></svg></button>'; }).join('')+'</div>');
    case 'sec': return '<div class="flab fsec">'+esc(label)+'</div>';
    case 'color': return w('<div style="display:flex;gap:6px">'+colorField(scope, k, v||'')+(v?'<button class="ibtn" data-a="clearProp" data-scope="'+scope+'" data-k="'+k+'" title="Zurücksetzen">'+I('x')+'</button>':'')+'</div>');
    case 'toggle': var inv = spec[5] === true; return '<label class="tgl"><span>'+esc(label)+'</span><input type="checkbox" '+a+' data-bool data-rp'+(inv ? ' data-inv' : '')+((inv ? v !== false : v)?' checked':'')+'><span class="sw"></span></label>'+(hint?'<div style="margin:-6px 0 12px">'+hint+'</div>':'');
    case 'image': return w('<div class="upl"><div class="pv" style="'+(v?'background-image:url(&quot;'+esc(v)+'&quot;)':'')+'">'+(v?'':I('image'))+'</div><label class="btn sm">'+I('upload',13)+(v?'Ersetzen':'Hochladen')+'<input type="file" accept="image/*" data-img="'+k+'" data-scope="'+scope+'"></label>'+libraryButton()+(v?'<button class="ibtn" data-a="clearProp" data-scope="'+scope+'" data-k="'+k+'" title="Entfernen">'+I('trash')+'</button>':'')+'</div>');
    case 'key': return '<div class="fld"><label>'+esc(label)+'</label><input class="inp" '+a+' value="'+esc(v)+'" placeholder="automatisch" style="font-family:ui-monospace,monospace;font-size:var(--fs-12)"><div class="hint">Für Variablen ({{'+esc(v||'schluessel')+'}}), Webhook &amp; Export.</div></div>';
    case 'page': return w('<select class="inp" '+a+'>'+pageOptions(v, 'Nächste Seite (Standard)')+'</select>');
    case 'strings': return w((v||[]).map(function(s, i){ return '<div class="strl"><input class="inp" data-arr="'+k+'" data-ai="'+i+'" value="'+esc(s)+'"><button class="ibtn" data-a="arrDel" data-k="'+k+'" data-i="'+i+'">'+I('x')+'</button></div>'; }).join('') + '<button class="btn sm" data-a="arrAdd" data-k="'+k+'">'+I('plus',13)+'Hinzufügen</button>');
    /* Liste aus Einträgen mit mehreren Feldern; welche Felder, steht in extra.f */
    case 'objs': return w((v||[]).map(function(it, i){ return '<div class="oped open objs"><div class="oh"><b>'+(i + 1)+'</b><span></span><button class="ibtn" data-a="olUp" data-k="'+k+'" data-i="'+i+'" title="Nach oben" aria-label="Nach oben"'+(i ? '' : ' disabled')+'>'+I('chevUp',14)+'</button><button class="ibtn" data-a="arrDel" data-k="'+k+'" data-i="'+i+'" title="Entfernen" aria-label="Entfernen">'+I('trash',14)+'</button></div><div class="ob">'+extra.f.map(function(fd){
        var at = 'class="inp" data-ol="'+k+'" data-oi="'+i+'" data-ok="'+fd[0]+'" aria-label="'+esc(fd[2])+'"', val = it[fd[0]];
        if(fd[1] === 'area') return '<div class="fld"><textarea '+at+' rows="3" placeholder="'+esc(fd[2])+'">'+esc(val || '')+'</textarea></div>';
        if(fd[1] === 'sel') return '<div class="fld"><select '+at+'>'+fd[3].map(function(o){ return '<option value="'+o[0]+'"'+(String(val) === String(o[0]) ? ' selected' : '')+'>'+esc(o[1])+'</option>'; }).join('')+'</select></div>';
        if(fd[1] === 'page') return '<div class="fld"'+(it.btn ? '' : ' hidden')+' data-olpage><label>'+esc(fd[2])+'</label><select '+at+'>'+pageOptions(val, 'Nächste Seite')+'</select></div>';
        if(fd[1] === 'img') return '<div class="upl">'+(val ? '<div class="pv" style="background-image:url(&quot;'+esc(val)+'&quot;)"></div>' : '')+'<label class="btn sm">'+I('upload',13)+(val ? 'Ersetzen' : esc(fd[2]))+'<input type="file" accept="image/*" data-olimg="'+k+'"'+(fd[3] ? ' data-w="'+fd[3]+'"' : '')+' data-oi="'+i+'" data-ok="'+fd[0]+'"></label>'+libraryButton()+(val ? '<button class="ibtn" data-a="olImgDel" data-k="'+k+'" data-i="'+i+'" data-ok="'+fd[0]+'" title="Bild entfernen" aria-label="Bild entfernen">'+I('x')+'</button>' : '')+'</div>';
        return '<div class="fld"><input '+at+' value="'+esc(val == null ? '' : val)+'" placeholder="'+esc(fd[2])+'"></div>'; }).join('')+'</div></div>'; }).join('') + '<button class="btn sm" data-a="olAdd" data-k="'+k+'">'+I('plus',13)+esc(extra.add)+'</button>');
    case 'faq': return w((v||[]).map(function(it, i){ return '<div class="oped open" style="padding:8px"><div style="display:flex;gap:6px;margin-bottom:6px"><input class="inp" data-faq="'+i+'" data-fk="q" value="'+esc(it.q)+'" placeholder="Frage"><button class="ibtn" data-a="faqDel" data-i="'+i+'">'+I('x')+'</button></div><textarea class="inp" data-faq="'+i+'" data-fk="a" rows="2" placeholder="Antwort">'+esc(it.a)+'</textarea></div>'; }).join('') + '<button class="btn sm" data-a="faqAdd">'+I('plus',13)+'Frage hinzufügen</button>');
    case 'days': var wd = [[1,'Mo'],[2,'Di'],[3,'Mi'],[4,'Do'],[5,'Fr'],[6,'Sa'],[0,'So']]; return w('<div class="segf">'+wd.map(function(d){ return '<button data-a="dayTgl" data-v="'+d[0]+'" class="'+((v||[]).indexOf(d[0])>=0?'on':'')+'">'+d[1]+'</button>'; }).join('')+'</div>');
    case 'options': return w(optionsEditor(p));
    case 'emojis': var em = FP.emojiList(p); return w('<input class="inp emoji-in" '+a+' value="'+esc(v||'')+'" placeholder="'+esc(em.join(' '))+'"><div class="emo-pre">'+['😥 🙁 😐 🙂 😀','👎 👍','😡 😕 😐 😊 😍','🐒 🦁 🐘','⭐ ⭐⭐ ⭐⭐⭐'].map(function(x){ return '<button data-a="emoSet" data-v="'+esc(x)+'">'+esc(x)+'</button>'; }).join('')+'</div><div class="hint">Emojis mit Leerzeichen trennen – jedes steht für eine Stufe (links = schlechteste). Leer lassen für den Standard-Satz.</div>');
    case 'routes': var mxr = FP.rateMax(p); return w((v||[]).map(function(r, i){ return '<div class="strl" style="align-items:center"><span class="hint" style="margin:0">von</span><input class="inp" type="number" min="1" max="'+mxr+'" style="width:52px" data-rr="'+i+'" data-rk="min" value="'+r.min+'"><span class="hint" style="margin:0">bis</span><input class="inp" type="number" min="1" max="'+mxr+'" style="width:52px" data-rr="'+i+'" data-rk="max" value="'+r.max+'"><select class="inp" data-rr="'+i+'" data-rk="goto" style="flex:1;min-width:0">'+pageOptions(r.goto,'Seite wählen …')+'</select><button class="ibtn" data-a="rrDel" data-i="'+i+'">'+I('x')+'</button></div>'; }).join('') + '<button class="btn sm" data-a="rrAdd">'+I('plus',13)+'Regel hinzufügen</button><div class="hint">Z. B. 1–3 → Seite „Problem“, 4–'+mxr+' → „Das freut uns“. Ohne passende Regel geht es zur nächsten Seite.</div>');
  }
  return '';
}
function optionsEditor(p){
  var openSet = S.openOpts || {}, bwf = isBwF(F()) && !isChat();
  /* Bewerbungs-Funnels: jede Antwort als „passt gut“ oder „passt eher nicht“ markierbar, daraus entsteht der Bewerber-Score */
  var fitB = function(o, i){ var v = o.fit === 'gut' || o.fit === 'nein' ? o.fit : '', tt = v === 'gut' ? 'Passt gut (klicken: passt eher nicht)' : v === 'nein' ? 'Passt eher nicht (klicken: neutral)' : 'Neutral (klicken: passt gut)';
    return '<button class="ibtn ofit'+(v ? ' f-'+v : '')+'" data-a="optFit" data-i="'+i+'" title="'+tt+'" aria-label="Bewerber-Score: '+tt+'">'+(FP.ICONS.thumb || I('check'))+'</button>'; };
  return (bwf ? '<p class="hint ofith">'+I('user', 12)+'Daumen bei einer Antwort: hoch = passt gut, runter = passt eher nicht. Das fließt in den Bewerber-Score.</p>' : '') + (p.options||[]).map(function(o, i){
    return '<div class="oped'+(openSet[o.id]?' open':'')+'"><div class="oh"><input class="em" data-o="icon" data-oi="'+i+'" value="'+esc(o.icon||'')+'" placeholder="😀" title="Emoji"><input class="ol" data-o="label" data-oi="'+i+'" value="'+esc(o.label)+'">'
      + (o.goto?'<span title="Springt zu Seite" style="color:var(--a)">'+I('branch',13)+'</span>':'')
      + ((+o.price||+o.unitPrice)?'<span class="opr" title="'+(p.showPrices?'Preis wird angezeigt':'Preis nur intern')+'">'+(+o.price?'+'+FP.money(o.price,(F().settings||{}).currency):FP.money(o.unitPrice,(F().settings||{}).currency)+'/'+(o.unitLabel||'Einh.'))+(p.showPrices?'':' '+I('eye',11))+'</span>':'')
      + (bwf ? fitB(o, i) : '')
      + '<button class="ibtn" data-a="optToggle" data-oid="'+o.id+'" title="Details, Preis & Logik">'+I('settings')+'</button><button class="ibtn" data-a="optMove" data-i="'+i+'" data-d="-1" title="Nach oben">'+I('chevUp')+'</button><button class="ibtn" data-a="optDel" data-i="'+i+'" title="Entfernen">'+I('x')+'</button></div>'
      + '<div class="ob">'+(isChat() ? chatOption(o, i) : '')+'<div class="fld"><label>Untertitel</label><input class="inp" data-o="sub" data-oi="'+i+'" value="'+esc(o.sub||'')+'"></div>'
      + '<div class="row2"><div class="fld"><label>Festpreis (+)</label><input class="inp" type="number" data-o="price" data-oi="'+i+'" data-num value="'+(o.price||'')+'" placeholder="0"></div><div class="fld"><label>Preis pro Einheit</label><input class="inp" type="number" data-o="unitPrice" data-oi="'+i+'" data-num value="'+(o.unitPrice||'')+'" placeholder="0"></div></div>'
      + '<div class="row2"><div class="fld"><label>Einheit (Anzeige)</label><input class="inp" data-o="unitLabel" data-oi="'+i+'" value="'+esc(o.unitLabel||'')+'" placeholder="m²"></div><div class="fld"><label>Punkte (Quiz)</label><input class="inp" type="number" data-o="score" data-oi="'+i+'" data-num value="'+(o.score||'')+'" placeholder="0"></div></div>'
      + (openSet[o.id] ? '<div class="fld"><label>Icon</label><div class="icgrid">' + [''].concat(Object.keys(FP.ICONS)).map(function(nm){ return '<button class="icb'+((o.ic||'')===nm?' on':'')+'" data-a="optIc" data-i="'+i+'" data-v="'+nm+'" title="'+(nm||'Kein Icon')+'" aria-label="'+(nm||'Kein Icon')+'">'+(nm ? FP.ICONS[nm] : I('x',12))+'</button>'; }).join('') + '</div><div class="hint">Ersetzt das Emoji. Die Farbe kommt aus dem Theme.</div></div>' : '')
      + '<div class="fld"><label>Bei Auswahl springen zu</label><select class="inp" data-o="goto" data-oi="'+i+'">'+pageOptions(o.goto,'Keine Verzweigung')+'</select></div>'
      + ((p.layout==='image'||p.layout==='cover'||p.layout==='swipe')&&o.img?'<div class="fld"><label>Bildausschnitt</label><select class="inp" data-o="pos" data-oi="'+i+'">'+[['','Mitte'],['top','Oben'],['bottom','Unten'],['left','Links'],['right','Rechts']].map(function(x){ return '<option value="'+x[0]+'"'+((o.pos||'')===x[0]?' selected':'')+'>'+x[1]+'</option>'; }).join('')+'</select></div>':'')
      + (p.layout==='chips'&&!isChat()?'<div class="row3">'+[['col','Farbe'],['cbg','Hintergrund'],['ctx','Text']].map(function(x){ return '<div class="fld"><label>'+x[1]+'</label><div class="colr"><input type="color" data-o="'+x[0]+'" data-oi="'+i+'" value="'+esc(toHex(o[x[0]]||'#7c3aed'))+'"><input type="text" data-o="'+x[0]+'" data-oi="'+i+'" value="'+esc(o[x[0]]||'')+'" placeholder="Theme"></div></div>'; }).join('')+'</div><div class="hint" style="margin:-4px 0 10px">„Farbe“ färbt Icon und Text und ergibt einen hellen Hintergrund. Hintergrund und Text überschreiben das einzeln.</div>':'')
      + (p.layout==='swipe'&&!isChat()?'<div class="fld"><label>Stichworte für den Stil</label><input class="inp" data-o="tags" data-oi="'+i+'" value="'+esc(o.tags||'')+'" placeholder="hell, modern, Holz"><div class="hint">Mit Komma trennen. Die häufigsten drei stehen am Ende als Stil da, auch in deiner Anfrage.</div></div>':'')
      + ((isChat()||p.layout==='image'||p.layout==='cover'||p.layout==='swipe')?'<div class="fld"><label>Bild</label><div class="upl"><div class="pv" style="'+(o.img?'background-image:url(&quot;'+esc(o.img)+'&quot;)':'')+'">'+(o.img?'':I('image'))+'</div><label class="btn sm">'+I('upload',13)+'Hochladen<input type="file" accept="image/*" data-optimg="'+i+'"></label>'+libraryButton()+(o.img?'<button class="ibtn" data-a="optImgDel" data-i="'+i+'">'+I('trash')+'</button>':'')+'</div></div>':'')
      + '</div></div>';
  }).join('') + '<button class="btn sm" data-a="optAdd">'+I('plus',13)+'Antwort hinzufügen</button>';
}
