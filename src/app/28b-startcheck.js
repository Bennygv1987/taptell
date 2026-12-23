/* ---------- Check vor dem ersten Veröffentlichen ----------
   Läuft einmal je Funnel, wenn er zum ersten Mal live geht. Prüft wirklich: jede Seite wird auf 320 px Breite gebaut und vermessen,
   jedes Bild geladen, jeder Button und jeder Weg verfolgt. Spätere Veröffentlichungen gehen ohne Fenster (28-veroeffentlichen.js). */
function firstLive(f){ return !!f && f.status !== 'live' && !f.published; }
var SC_STEPS = [
  ['flow', 'Ablauf', 'Jede Antwort führt weiter'],
  ['fit', 'Kleine Handys', 'Jede Seite passt auf 320 px'],
  ['img', 'Bilder', 'Alle Bilder laden'],
  ['text', 'Texte', 'Keine Platzhalter übrig'],
  ['read', 'Lesbarkeit', 'Texte und Buttons sind gut zu lesen'],
  ['btn', 'Buttons und Links', 'Jeder Button hat ein Ziel'],
  ['form', 'Absenden', 'Kontaktfeld, Einwilligung und Datenschutz'],
  ['to', 'Benachrichtigung', 'Jemand erfährt von neuen Anfragen']
];
function scLum(c){ var m = String(c).match(/[\d.]+/g); if(!m || m.length < 3 || (m.length > 3 && +m[3] < .9)) return null; var v = m.slice(0, 3).map(function(x){ x = +x / 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }
function scRatio(a, b){ var x = scLum(a), y = scLum(b); if(x == null || y == null) return null; return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
/* Platzhalter, die niemand live sehen soll: unveränderte Standardtexte der Elemente */
function scDefaults(b){
  var p = b.props || {}, d = T.DEF[b.type] && T.DEF[b.type](); if(!d) return false;
  if(b.type === 'heading' || b.type === 'text') return p.text === d.text || /^(Lorem ipsum|Beschreibe in zwei Sätzen)/.test(p.text || '');
  if(b.type === 'slides') return (p.items || []).some(function(x){ return x.t === 'Neue Karte' || d.items.some(function(y){ return y.t === x.t && y.s === x.s; }); });
  if(b.type === 'choice' && p.layout === 'swipe' && p.question === T.SWIPE.question) return true;
  if(b.type === 'choice') return p.question === d.question || (p.options || []).some(function(o){ return /^Option [A-Z]$/.test(o.label || ''); });
  if(b.type === 'list') return (p.items || []).join() === d.items.join();
  return false;
}
/* Alle Prüfungen. step(k, res) je Punkt, res = [{lvl, t, d, page|tab|auto}] (leer = in Ordnung) */
async function startCheck(f, onPage, step, alive){
  var base = funnelChecks(f), pick = function(g){ return base.filter(function(c){ return c.g === g && (c.lvl === 'err' || c.lvl === 'warn'); }); };
  var names = function(ix){ return ix.map(function(i){ return (i + 1) + ' · ' + f.pages[i].name; }).join(', '); }, wait = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
  var shown = f.pages.map(function(p, i){ return i; }).filter(function(i){ return !f.pages[i].hidden; });
  /* Unsichtbare Bühne: gleiche Stile wie der Funnel, so breit wie das kleinste übliche Handy */
  var st = document.createElement('div'); st.className = 'scstage'; st.setAttribute('aria-hidden', 'true'); st.inert = true; document.body.appendChild(st);
  var wide = [], empty = [], broken = [], faint = [], imgs = {};
  try{
    for(var n = 0; n < shown.length; n++){
      if(!alive()) return; var i = shown[n]; onPage(i, n + 1, shown.length);
      try{ st.innerHTML = '<div class="fp-host">' + FP.renderPage(f, i, {answers:FP.sampleAnswers ? FP.sampleAnswers(f, null, i) || {} : {}, noAnim:true}) + '</div>'; } catch(e){ broken.push(i); continue; }
      var pg = st.querySelector('.fp-page') || st.firstChild;
      if(!pg.children.length || pg.getBoundingClientRect().height < 24) empty.push(i);
      var W = st.getBoundingClientRect(), over = Array.prototype.some.call(pg.querySelectorAll('.fp-h,.fp-t,.fp-btn,.fp-in,.fp-opt,h1,h2,h3,button'), function(x){ var r = x.getBoundingClientRect(); if(!r.width || r.right <= W.right + 2) return false; for(var q = x.parentElement; q && q !== st; q = q.parentElement){ if(/auto|scroll|hidden|clip/.test(getComputedStyle(q).overflowX) && q.getBoundingClientRect().right <= W.right + 2) return false; } return true; });
      if(over) wide.push(i);
      Array.prototype.forEach.call(pg.querySelectorAll('.fp-btn'), function(x){ var c = getComputedStyle(x), k = c.backgroundImage === 'none' && scRatio(c.color, c.backgroundColor); if(k && k < 2.6 && faint.indexOf(i) < 0) faint.push(i); });
      Array.prototype.forEach.call(st.querySelectorAll('img'), function(x){ var u = x.getAttribute('src'); if(u && !/^data:/.test(u)) (imgs[u] = imgs[u] || []).push(i); });
      /* Antwort-Karten und Wisch-Karten zeigen ihr Bild als Hintergrund */
      Array.prototype.forEach.call(st.querySelectorAll('[style*="background-image"]'), function(x){ var bu = /url\(["']?([^"')]+)/.exec(x.style.backgroundImage || ''), u = bu && bu[1]; if(u && !/^data:/.test(u)) (imgs[u] = imgs[u] || []).push(i); });
      await wait(Math.max(60, Math.min(220, 1500 / shown.length)));
    }
  } finally { st.remove(); }
  if(!alive()) return;
  step('flow', pick('flow')); await wait(160); if(!alive()) return;
  step('fit', [].concat(broken.length ? [{lvl:'err', t:'Seite lässt sich nicht anzeigen', d:names(broken), page:broken[0]}] : [], empty.length ? [{lvl:'warn', t:'Seite ist leer', d:names(empty), page:empty[0]}] : [], wide.length ? [{lvl:'warn', t:'Inhalt ragt auf kleinen Handys heraus', d:names(wide), page:wide[0]}] : []));
  var urls = Object.keys(imgs), dead = [];
  await Promise.all(urls.map(function(u){ return new Promise(function(r){ var im = new Image(), t = setTimeout(function(){ dead.push(u); r(); }, 9000); im.onload = function(){ clearTimeout(t); r(); }; im.onerror = function(){ clearTimeout(t); dead.push(u); r(); }; im.src = u; }); }));
  if(!alive()) return;
  var dp = []; dead.forEach(function(u){ imgs[u].forEach(function(i){ if(dp.indexOf(i) < 0) dp.push(i); }); });
  step('img', pick('img').concat(dp.length ? [{lvl:'warn', t:dead.length === 1 ? 'Ein Bild lädt nicht' : dead.length + ' Bilder laden nicht', d:names(dp), page:dp[0]}] : []), urls.length ? urls.length + (urls.length === 1 ? ' Bild geladen' : ' Bilder geladen') : 'Keine Bilder im Funnel'); await wait(160); if(!alive()) return;
  var ph = shown.filter(function(i){ return f.pages[i].blocks.some(scDefaults); });
  step('text', (ph.length ? [{lvl:'warn', t:'Hier steht noch Beispieltext', d:names(ph), page:ph[0]}] : []).concat(pick('text'))); await wait(160); if(!alive()) return;
  var tx = f.theme || {}, tm = document.createElement('i'); tm.style.color = tx.text || '#111'; tm.style.backgroundColor = tx.bg || '#fff'; document.body.appendChild(tm); var cs = getComputedStyle(tm), tr = scRatio(cs.color, cs.backgroundColor); tm.remove();
  step('read', (tr && tr < 4 ? [{lvl:'warn', t:'Text hebt sich kaum vom Hintergrund ab', d:'Mach die Textfarbe unter Design dunkler oder heller.'}] : []).concat(faint.length ? [{lvl:'warn', t:'Button-Text ist schwer zu lesen', d:names(faint), page:faint[0]}] : [])); await wait(160); if(!alive()) return;
  var ids = f.pages.map(function(p){ return p.id; }), bad = shown.filter(function(i){ return f.pages[i].blocks.some(function(b){ var p = b.props || {}; return b.type === 'button' && (p.action === 'url' ? !/^(https?:|mailto:|tel:|\/|#)\S+/i.test(String(p.url || '').trim()) : p.action === 'wa' ? !FP.waUrl(p.waNumber, '') : p.action === 'page' ? ids.indexOf(p.target) < 0 : false); }); });
  step('btn', bad.length ? [{lvl:'err', t:'Button ohne Ziel', d:names(bad), page:bad[0]}] : []); await wait(160); if(!alive()) return;
  var all = FP.allBlocks(f), hasC = all.some(function(b){ return b.type === 'input' && /^(email|tel)$/.test(b.props.inputType); }), sends = FP.isDlg(f) || all.some(function(b){ return b.type === 'button' && b.props.action === 'submit'; });
  step('form', (hasC && !sends ? [{lvl:'err', t:'Kein Button zum Absenden', d:'Besucher tragen ihre Daten ein, aber nichts schickt sie ab. Stell bei einem Button „Absenden“ ein.'}] : []).concat(pick('form'), hasC && !((f.theme || {}).footPriv || (f.settings || {}).ccPrivacy) ? [{lvl:'warn', t:'Link zur Datenschutzerklärung fehlt', d:'Wer Kontaktdaten sammelt, muss darauf verlinken. Trag ihn unter Design → Fußzeile ein.'}] : [])); await wait(160); if(!alive()) return;
  var nt = (f.settings.automation || {}).notify || {}, to = splitMails(nt.to).length + (nt.lists || []).length;
  step('to', nt.enabled && to ? [] : [{lvl:'warn', t:nt.enabled ? 'E-Mail ist an, aber ohne Empfänger' : 'Es geht keine E-Mail raus', d:'Neue Eingänge stehen dann nur im Dashboard.', auto:true}], to ? to + ' Empfänger' + ' eingetragen' : '');
}

function startCheckModal(f){
  var res = {}, on = true, done = false, chk = 'M5 10.5l3.4 3.4L15 6.8', x = 'M6.5 6.5l7 7M13.5 6.5l-7 7';
  var row = function(s){ return '<li class="scr-i" data-k="'+s[0]+'"><span class="scd"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.6"/><path pathLength="1" d="'+chk+'"/></svg></span><div><b>'+s[1]+'</b><small>'+s[2]+'</small></div></li>'; };
  modal({title:'Check vor dem Start', sub:'„'+f.name+'“ wird einmal komplett durchgetestet.', size:'wide scm', body:'<div class="sc run"><div class="scp"><div class="scph"><div class="scpg"></div><i class="scl"></i></div><p class="scn">Seite 1</p></div><div class="scx"><ul class="scr-l">'+SC_STEPS.map(row).join('')+'</ul><div class="scsum" role="status"></div></div></div>',
    foot:'<button class="btn" data-close>Zurück zum Bearbeiten</button><span style="flex:1"></span><button class="btn pri" data-go disabled>Wird geprüft …</button>',
    onClose:function(){ on = false; },
    onOpen:function(el, close){
      var box = el.querySelector('.sc'), pv = el.querySelector('.scpg'), nm = el.querySelector('.scn'), go_ = el.querySelector('[data-go]');
      var show = function(i, n, of){ var o = pv.firstElementChild, d = document.createElement('div'); d.className = 'scpp'; d.innerHTML = mini(f, i); pv.appendChild(d); if(o){ o.classList.add('off'); setTimeout(function(){ o.remove(); }, 260); } nm.textContent = 'Seite ' + n + ' von ' + of + ' · ' + f.pages[i].name; };
      var step = function(k, r, ok){
        res[k] = r; var li = el.querySelector('[data-k="'+k+'"]'), lv = r.some(function(c){ return c.lvl === 'err'; }) ? 'err' : r.length ? 'warn' : 'ok'; if(!li) return;
        li.classList.add('in', lv); if(lv !== 'ok') li.querySelector('path').setAttribute('d', lv === 'err' ? x : 'M10 5.8v5.2M10 13.9v.1');
        var tx = li.querySelector('div'); if(r.length) tx.innerHTML = r.map(function(c){ return '<b>'+esc(c.t)+'</b><small>'+esc(c.d || '')+'</small>'; }).join(''); else if(ok) tx.querySelector('small').textContent = ok;
        var g = r.filter(function(c){ return c.page != null || c.tab || c.auto; })[0]; if(g) li.insertAdjacentHTML('beforeend', '<button class="btn sm" data-fix="'+k+'">'+(g.auto ? 'Einstellen' : 'Zur Seite')+'</button>');
      };
      var finish = function(){
        var L = SC_STEPS.reduce(function(a, s){ return a.concat(res[s[0]] || []); }, []), e = L.filter(function(c){ return c.lvl === 'err'; }).length, w = L.length - e;
        done = true; box.classList.remove('run'); box.classList.add('end', e ? 'err' : w ? 'warn' : 'ok');
        el.querySelector('.scsum').innerHTML = '<b>'+(e ? (e === 1 ? 'Ein Punkt muss' : e + ' Punkte müssen') + ' noch behoben werden' : w ? 'Startklar, mit ' + (w === 1 ? 'einem Hinweis' : w + ' Hinweisen') : 'Alles bereit')+'</b><span>'+(e ? 'Danach kannst du sofort live gehen.' : w ? 'Schau kurz drüber. Live gehen kannst du trotzdem.' : 'Alle acht Prüfungen bestanden.')+'</span>';
        go_.disabled = !!e; go_.innerHTML = I('rocket', 14) + (w && !e ? 'Trotzdem veröffentlichen' : 'Veröffentlichen'); if(!e) go_.focus({preventScroll:true});
        nm.textContent = f.pages.length + (f.pages.length === 1 ? ' Seite geprüft' : ' Seiten geprüft'); if(f.pages.length > 1) show(0, 1, f.pages.length), nm.textContent = f.pages.length + ' Seiten geprüft';
      };
      var live = function(){
        publishNow(f); if(REMOTE) PUB_MSG[f.id] = 'Funnel ist live'; pubUi();
        var u = publicUrl(f), m = el.querySelector('.modal');
        el.querySelector('.mh h2').textContent = 'Dein Funnel ist live'; el.querySelector('.mh p').textContent = '„' + f.name + '“ ist ab jetzt erreichbar.';
        box.className = 'sc live'; el.querySelector('.scx').innerHTML = '<div class="sclv"><span class="scok"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><path pathLength="1" d="M14 25l7 7 14-15"/></svg></span><h3>Geschafft!</h3><p>Teile den Link oder häng den QR-Code aus.</p><div class="share"><div class="slugf ro"><span>'+esc(u)+'</span></div><button class="btn sm" data-cp>'+I('copy', 13)+'Kopieren</button></div>'+(REMOTE ? '<a class="btn sm" href="'+esc(u)+'" target="_blank" rel="noopener">'+I('ext', 13)+'Öffnen</a>' : '')+'</div>';
        nm.textContent = 'Live'; m.querySelector('.mf').innerHTML = '<button class="btn" data-share2>'+I('qr', 14)+'QR-Code und Einbinden</button><span style="flex:1"></span><button class="btn pri" data-close>Fertig</button>';
        winShow(el.querySelector('.scok'), {fx:WIN_FX[0], em:'aus', txt:''}, '');
      };
      el.addEventListener('click', function(ev){
        var b = ev.target.closest('[data-fix]');
        if(b){ var c = res[b.getAttribute('data-fix')].filter(function(q){ return q.page != null || q.auto || q.tab; })[0]; close(); if(c.auto) return autoModal(f, 'notify'); if(!(S.view === 'editor' && S.fid === f.id)) go('editor', f.id); if(c.page != null) selectPage(c.page); else { S.rtab = 'set'; renderRight(); } return; }
        if(ev.target.closest('[data-cp]')) return copyText(publicUrl(f), 'Link kopiert');
        if(ev.target.closest('[data-share2]')){ close(); publishModal(f); return; }
        if(ev.target.closest('[data-go]') && done) live();
      });
      show(0, 1, f.pages.length);
      setTimeout(function(){ startCheck(f, show, step, function(){ return on; }).then(function(){ if(on) finish(); }, function(err){ console.error(err); if(!on) return; close(); toast('Der Check konnte nicht laufen'); publishModal(f); }); }, 320);
    }});
}
