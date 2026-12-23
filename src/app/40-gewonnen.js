/* ---------- Gewonnen-Moment: Krone am Profilbild und große Animation, je Kunde einstellbar ----------
   c.data.win = {fx, em, txt}: fx = Animation ('auto' = passend zur Branche), em = Abzeichen am Profilbild, txt = eigener Satz.
   Gilt für Anfragen („Gewonnen“) und Bewerbungen („Zusage“), nie für Feedback. Farben fest, weil es Bilder sind wie die Avatare. */
var WIN_SVG = {
  streifen:'<rect x="8" y="3" width="8" height="18" rx="2" fill="C"/>', punkt:'<circle cx="12" cy="12" r="6" fill="C"/>',
  stern:'<path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" fill="C"/>',
  herz:'<path d="M12 21S3 15.4 3 8.9A4.9 4.9 0 0 1 12 6a4.9 4.9 0 0 1 9 2.9C21 15.4 12 21 12 21z" fill="C"/>',
  muenze:'<circle cx="12" cy="12" r="10" fill="#e0a21a"/><circle cx="12" cy="12" r="8" fill="C"/><path d="M15.5 8.6A4.4 4.4 0 1 0 15.5 15.4M6.8 11h6M6.8 13.3h6" fill="none" stroke="#a86f05" stroke-width="1.7" stroke-linecap="round"/>',
  span:'<path d="M3 15c2-9 9-12 14-9 4 3 3 10-2 11-4 1-6-3-4-6 2-2 5 0 4 2" fill="none" stroke="C" stroke-width="3.4" stroke-linecap="round"/>',
  blatt:'<path d="M4 20C3 10 9 3 21 3c0 12-7 18-17 17z" fill="C"/><path d="M5 19C9 13 13 9 17 7" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
  bluete:'<g fill="C"><circle cx="12" cy="6" r="4.2"/><circle cx="18" cy="10.4" r="4.2"/><circle cx="15.7" cy="17.4" r="4.2"/><circle cx="8.3" cy="17.4" r="4.2"/><circle cx="6" cy="10.4" r="4.2"/></g><circle cx="12" cy="12.4" r="3" fill="#ffd24d"/>',
  tropfen:'<path d="M12 2c4 5.5 7 8.8 7 12.6A7 7 0 0 1 5 14.6C5 10.8 8 7.5 12 2z" fill="C"/><path d="M8.6 14.6a3.4 3.4 0 0 0 2.6 3.3" stroke="#fff" stroke-opacity=".8" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
  blitz:'<path d="M13.5 2 4.5 13.5h6L9 22l10-12.5h-6.4z" fill="C"/>',
  sonne:'<circle cx="12" cy="12" r="5" fill="C"/><path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M19.2 4.8l-2.1 2.1M6.9 17.1l-2.1 2.1" stroke="C" stroke-width="2.2" stroke-linecap="round"/>',
  ballon:'<path d="M12 2c4 0 6.6 2.9 6.6 6.7 0 4-3.3 7.6-6.6 7.6S5.4 12.7 5.4 8.7C5.4 4.9 8 2 12 2z" fill="C"/><path d="M10.6 17.8h2.8L12 16.2zM12 17.8c1.6 1.6-1.4 2.7 0 4.4" stroke="C" stroke-width="1.1" fill="none"/><path d="M8.3 8.2A3.5 3.5 0 0 1 11 5" stroke="#fff" stroke-opacity=".75" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
  schluessel:'<path d="M8 3a5 5 0 1 1-1 9.9L7 13l0 0A5 5 0 0 1 8 3zm0 3.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z" fill="C" fill-rule="evenodd"/><path d="m11 11 9 9m-3-3 2.4-2.4M14.4 14.4l2-2" stroke="C" stroke-width="2.6" stroke-linecap="round"/>',
  hammer:'<path d="m10.5 9.5-7 9.2a1.7 1.7 0 0 0 2.6 2l8.2-8.2z" fill="#b98350"/><path d="M8.6 5.6 13 2.4l8.6 6.8-2.4 3.6-3.4-1.6-2.6 1.9-4-4.4z" fill="C"/>',
  schraube:'<path d="M12 2.2 20.5 7v10L12 21.8 3.5 17V7z" fill="C"/><circle cx="12" cy="12" r="4" fill="#fff" fill-opacity=".85"/>',
  ziegel:'<rect x="2" y="7" width="20" height="10" rx="1.6" fill="C"/><path d="M9 7v5M15 12v5M2 12h20" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/>',
  blase:'<circle cx="12" cy="12" r="8.5" fill="C" fill-opacity=".35" stroke="C" stroke-width="1.6"/><path d="M7.6 11A4.6 4.6 0 0 1 11 7.6" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  pfote:'<g fill="C"><ellipse cx="12" cy="16" rx="5.4" ry="4.6"/><circle cx="5.2" cy="10.6" r="2.4"/><circle cx="9.4" cy="6.2" r="2.6"/><circle cx="14.6" cy="6.2" r="2.6"/><circle cx="18.8" cy="10.6" r="2.4"/></g>',
  note:'<path d="M9 18V5l11-2.4V15.6" fill="none" stroke="C" stroke-width="2.4"/><circle cx="6.4" cy="18" r="3.4" fill="C"/><circle cx="17.4" cy="15.8" r="3.4" fill="C"/>'
};
/* [Kennung, Name, Bewegung, Formen, Farben] – burst: fliegt vom Status hoch und fällt, rise: steigt auf, fall: rieselt, fire: mehrere Feuerwerke */
var WIN_FX = [
  ['konfetti', 'Konfetti', 'burst', ['streifen', 'punkt'], ['#5b3df5', '#f59a3c', '#14a874', '#f0507a', '#3b8df5']],
  ['feuerwerk', 'Feuerwerk', 'fire', ['punkt'], ['#ffd24d', '#f0507a', '#5b3df5', '#3b8df5']],
  ['sterne', 'Sternenregen', 'burst', ['stern'], ['#ffd24d', '#ffb21f', '#ffe08a']],
  ['muenzen', 'Goldmünzen', 'burst', ['muenze'], ['#ffcf4a', '#ffd968']],
  ['holz', 'Holzspäne', 'burst', ['span'], ['#c98f55', '#e2b27c', '#a86f3a', '#f0cfa2']],
  ['werkzeug', 'Hammer und Schrauben', 'burst', ['hammer', 'schraube'], ['#64748b', '#94a3b8', '#f59a3c']],
  ['ziegel', 'Ziegelsteine', 'burst', ['ziegel'], ['#c8553d', '#dd7a5f', '#a8402b']],
  ['wasser', 'Wassertropfen', 'burst', ['tropfen'], ['#3b8df5', '#6cc4f5', '#2aa6b8']],
  ['blitze', 'Blitze', 'burst', ['blitz'], ['#ffc21f', '#ffdd55', '#3b8df5']],
  ['sonne', 'Sonnen', 'rise', ['sonne'], ['#ffb21f', '#ffd24d', '#ff8a3d']],
  ['blaetter', 'Blätter', 'fall', ['blatt'], ['#3f9b52', '#7cc26a', '#c9a03a', '#2f7d4a']],
  ['blueten', 'Blüten', 'fall', ['bluete'], ['#ffa8c0', '#ffc7d6', '#e3b8ff']],
  ['ballons', 'Luftballons', 'rise', ['ballon'], ['#f0507a', '#3b8df5', '#ffb21f', '#14a874', '#9b6cff']],
  ['schluessel', 'Schlüssel', 'burst', ['schluessel'], ['#d9a01f', '#f0c04a', '#94a3b8']],
  ['blasen', 'Prickeln', 'rise', ['blase'], ['#f2c14e', '#ffd98a', '#e9b949']],
  ['herzen', 'Herzen', 'rise', ['herz'], ['#f0507a', '#ff8aa8', '#ff5a4e']],
  ['pfoten', 'Pfoten', 'burst', ['pfote'], ['#a86f3a', '#5b3df5', '#f59a3c']],
  ['noten', 'Musiknoten', 'rise', ['note'], ['#5b3df5', '#f0507a', '#14a874']],
  ['aus', 'Keine', '', [], []]
];
var WIN_BRANCH = {'Schreinerei & Tischlerei':'holz', 'Möbel & Einrichtung':'holz', 'Bau & Ausbau':'ziegel', 'Garten- & Landschaftsbau':'blaetter', 'Solar & Energie':'sonne', 'Sanitär, Heizung, Klima':'wasser', 'Elektro':'blitze',
  'Immobilien':'schluessel', 'Gastronomie':'blasen', 'Hotellerie':'blasen', 'Freizeit & Tourismus':'ballons', 'Events & Verleih':'ballons', 'Einzelhandel':'muenzen', 'Gesundheit & Pflege':'herzen', 'Beauty & Wellness':'blueten', 'Fitness & Sport':'feuerwerk', 'Automobil':'werkzeug'};
var WIN_EM = [['krone', 'Krone'], ['lorbeer', 'Lorbeerkranz'], ['helm', 'Schutzhelm'], ['medaille', 'Medaille'], ['aus', 'Ohne']];
var EM_SVG = {
  krone:'<path d="M4 23 2 8.5l8 5.2L16 3l6 10.7 8-5.2L28 23z" fill="#ffc62e" stroke="#b97a08" stroke-width="1.5" stroke-linejoin="round"/><path d="M4.6 19h22.8" stroke="#b97a08" stroke-width="1.3" stroke-opacity=".6"/><circle cx="16" cy="16.3" r="1.9" fill="#f0507a"/><circle cx="9.7" cy="17" r="1.3" fill="#3b8df5"/><circle cx="22.3" cy="17" r="1.3" fill="#3b8df5"/><circle cx="2.4" cy="7.8" r="1.9" fill="#ffe08a" stroke="#b97a08"/><circle cx="16" cy="3" r="1.9" fill="#ffe08a" stroke="#b97a08"/><circle cx="29.6" cy="7.8" r="1.9" fill="#ffe08a" stroke="#b97a08"/>',
  helm:'<path d="M5 19a11 11 0 0 1 22 0z" fill="#ffb21f" stroke="#a86405" stroke-width="1.5" stroke-linejoin="round"/><path d="M13 8.6V14m6-5.4V14" stroke="#a86405" stroke-width="1.5" stroke-linecap="round"/><path d="M13.5 8h5" stroke="#ffe08a" stroke-width="2.4" stroke-linecap="round"/><rect x="2" y="18.5" width="28" height="4" rx="2" fill="#ffc94a" stroke="#a86405" stroke-width="1.4"/>',
  medaille:'<path d="M9 2h5l3 8h-5zM23 2h-5l-3 8h5z" fill="#3b8df5"/><circle cx="16" cy="16" r="7.5" fill="#ffc62e" stroke="#b97a08" stroke-width="1.5"/><path d="m16 11.6 1.3 2.8 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z" fill="#fff3c4"/>',
  lorbeer:'<g fill="none" stroke="#c98a06" stroke-width="1.3" stroke-linecap="round"><path d="M20 38C8.5 38 2 29.5 2 20.5 2 15 4.3 10.5 7.5 7.5M20 38c11.5 0 18-8.5 18-17.5 0-5.5-2.3-10-5.5-13"/></g><g fill="#f5b81f" stroke="#b97a08" stroke-width=".7"><ellipse cx="3" cy="13" rx="1.9" ry="3.7" transform="rotate(18 3 13)"/><ellipse cx="1.9" cy="20.5" rx="1.9" ry="3.7" transform="rotate(-6 1.9 20.5)"/><ellipse cx="4" cy="28" rx="1.9" ry="3.7" transform="rotate(-30 4 28)"/><ellipse cx="9.2" cy="34.2" rx="1.9" ry="3.7" transform="rotate(-54 9.2 34.2)"/><ellipse cx="37" cy="13" rx="1.9" ry="3.7" transform="rotate(-18 37 13)"/><ellipse cx="38.1" cy="20.5" rx="1.9" ry="3.7" transform="rotate(6 38.1 20.5)"/><ellipse cx="36" cy="28" rx="1.9" ry="3.7" transform="rotate(30 36 28)"/><ellipse cx="30.8" cy="34.2" rx="1.9" ry="3.7" transform="rotate(54 30.8 34.2)"/></g>'
};
function winCfg(c){
  var d = (c && c.data) || {}, w = d.win || {}, fx = w.fx && w.fx !== 'auto' ? w.fx : WIN_BRANCH[d.industry] || 'konfetti';
  return {fx:WIN_FX.filter(function(x){ return x[0] === fx; })[0] || WIN_FX[0], auto:!w.fx || w.fx === 'auto', em:WIN_EM.some(function(x){ return x[0] === w.em; }) ? w.em : 'krone', txt:String(w.txt || '').trim()};
}
function isWon(l){ return !!l && l.status === 'gewonnen' && !isFb(l); }
function winEm(em){ return em === 'aus' || !EM_SVG[em] ? '' : '<i class="wem '+em+'"><svg viewBox="'+(em === 'lorbeer' ? '0 0 40 40' : '0 0 32 26')+'" aria-hidden="true">'+EM_SVG[em]+'</svg></i>'; }
/* Profilbild mit Abzeichen; ohne Gewinn bleibt es das einfache Bild */
function wonWrap(l, html){
  var em = isWon(l) ? winCfg(leadClient(l)).em : 'aus'; if(em === 'aus') return html;
  return '<span class="avw" title="'+esc(stName(l))+'">'+html+winEm(em)+'</span>';
}
/* Nach einem Statuswechsel alle sichtbaren Bilder dieses Eingangs tauschen, das Abzeichen fällt dabei von oben auf den Kopf */
function wonPaint(l){
  var els = $$('[data-id="'+l.id+'"] .hwho .avc, [data-id="'+l.id+'"].htd .avc, .drw[data-id="'+l.id+'"] .ldhero .avc');
  els.forEach(function(a){
    if(a.closest('.asb')) return;
    var w = a.closest('.avw'), t = document.createElement('div'); t.innerHTML = leadAv(l); var n = t.firstChild;
    if(!w && !n.classList.contains('avw')) return;
    if(n.classList.contains('avw')) n.classList.add('new');
    (w || a).replaceWith(n);
  });
}
function winShape(k, col){ return '<svg viewBox="0 0 24 24">'+WIN_SVG[k].replace(/"C"/g, '"'+col+'"')+'</svg>'; }
/* Große Animation. Höchstens eine gleichzeitig, blockiert nichts und räumt sich selbst weg */
function winShow(at, cfg, txt){
  var old = $('.winfx'); if(old) old.remove();
  if(cfg.fx[0] === 'aus' && !cfg.txt) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, W = innerWidth, H = innerHeight, r = at && at.getBoundingClientRect ? at.getBoundingClientRect() : null;
  var ox = r && r.width ? r.left + r.width / 2 : W / 2, oy = r && r.width ? r.top + r.height / 2 : H * .55, small = W < 640;
  var box = document.createElement('div'); box.className = 'winfx'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = cfg.txt || txt ? '<div class="wtx">'+(cfg.em === 'aus' ? '' : '<span>'+winEm(cfg.em)+'</span>')+'<b>'+esc(cfg.txt || txt)+'</b></div>' : ''; document.body.appendChild(box);
  var end = 2300, mo = cfg.fx[2], sh = cfg.fx[3], co = cfg.fx[4], R = Math.random, px = function(x, y, rot, s){ return 'translate3d('+x.toFixed(0)+'px,'+y.toFixed(0)+'px,0) rotate('+rot.toFixed(0)+'deg) scale('+s+')'; };
  if(!reduce && mo){
    var n = mo === 'fire' ? 54 : mo === 'burst' ? (small ? 30 : 44) : (small ? 18 : 28), spots = [[ox, Math.max(90, oy - 150)], [Math.max(80, ox - W * .22), Math.max(110, oy - 60)], [Math.min(W - 80, ox + W * .14), Math.max(80, oy - 220)]];
    for(var i = 0; i < n; i++){
      var e = document.createElement('i'), sz = mo === 'fire' ? 9 : mo === 'burst' ? 15 + R() * 13 : 20 + R() * 20;
      e.style.width = e.style.height = sz.toFixed(0) + 'px'; e.style.margin = (-sz / 2).toFixed(0) + 'px'; e.innerHTML = winShape(sh[i % sh.length], co[i % co.length]); box.appendChild(e);
      var k, o, rot = (R() - .5) * 720;
      if(mo === 'burst'){
        var a = (-90 + (R() - .5) * 130) * Math.PI / 180, sp = (small ? 150 : 210) + R() * (small ? 170 : 290), tx = ox + Math.cos(a) * sp, ty = oy + Math.sin(a) * sp;
        k = [{transform:px(ox, oy, 0, .5), opacity:0, easing:'cubic-bezier(.16,.84,.44,1)'}, {opacity:1, offset:.08}, {transform:px(tx, ty, rot * .5, 1), opacity:1, offset:.42, easing:'cubic-bezier(.45,.05,.75,.6)'}, {transform:px(tx + (tx - ox) * .35, ty + 260 + R() * 200, rot, .9), opacity:0}];
        o = {duration:1500 + R() * 600, delay:R() * 90};
      } else if(mo === 'rise'){
        var x0 = R() * W, dr = (R() - .5) * 120;
        k = [{transform:px(x0, H + 40, -8, .9), opacity:0}, {opacity:1, offset:.12}, {transform:px(x0 + dr, H * .45, 8, 1), opacity:1, offset:.6}, {transform:px(x0 - dr * .4, H * .08, -8, 1), opacity:0}];
        o = {duration:1500 + R() * 600, delay:R() * 260, easing:'cubic-bezier(.33,.6,.5,1)'};
      } else if(mo === 'fall'){
        var x1 = R() * W, d1 = 40 + R() * 90;
        k = [{transform:px(x1, -40, 0, 1), opacity:0}, {opacity:1, offset:.1}, {transform:px(x1 + d1, H * .3, rot * .3, 1), offset:.4}, {transform:px(x1 - d1 * .3, H * .6, rot * .6, 1), opacity:1, offset:.75}, {transform:px(x1 + d1 * .6, H * .85, rot * .8, .9), opacity:0}];
        o = {duration:1700 + R() * 500, delay:R() * 260, easing:'linear'};
      } else {
        var g = i % 3, c = spots[g], j = Math.floor(i / 3), an = j / 18 * Math.PI * 2, ds = (j % 2 ? 78 : 118) * (small ? .7 : 1);
        k = [{transform:px(c[0], c[1], 0, .5), opacity:0, easing:'cubic-bezier(.16,.84,.44,1)'}, {opacity:1, offset:.1}, {transform:px(c[0] + Math.cos(an) * ds, c[1] + Math.sin(an) * ds, 0, 1), opacity:1, offset:.55, easing:'cubic-bezier(.45,.05,.75,.6)'}, {transform:px(c[0] + Math.cos(an) * ds * 1.1, c[1] + Math.sin(an) * ds * 1.1 + 46, 0, .6), opacity:0}];
        o = {duration:1100, delay:g * 260};
      }
      o.fill = 'both'; e.animate(k, o);
    }
  }
  setTimeout(function(){ box.classList.add('out'); }, end - 260); setTimeout(function(){ box.remove(); }, end);
}
/* Ruft jeder Statuswechsel auf: bei „Gewonnen“ der große Moment, sonst die kleine Animation am Knopf */
function leadFx(l, el, st){
  if(isFb(l)){ stFx(el, st); return; }
  wonPaint(l);
  if(st !== 'gewonnen'){ stFx(el, st); return; }
  stFx(el, 'neu'); winShow(el, winCfg(leadClient(l)), isBw(l) ? 'Willkommen im Team!' : 'Gewonnen!');
}

/* Einstellung im Kundenfenster → Dashboard */
function winTab(c){
  var w = winCfg(c), au = WIN_FX.filter(function(x){ return x[0] === (WIN_BRANCH[(c.data || {}).industry] || 'konfetti'); })[0];
  var tile = function(id, name, on, vis){ return '<button type="button" role="radio" aria-checked="'+on+'" class="'+(on ? 'on' : '')+'" data-wfx="'+id+'"><span class="wv">'+vis+'</span><span>'+name+'</span></button>'; };
  var vis = function(x){ return x[3].length ? x[4].slice(0, 3).map(function(col, i){ return winShape(x[3][i % x[3].length], col); }).join('') : I('x', 16); };
  return '<div class="dsec">Gewonnen-Moment</div><p class="hint" style="margin:0 0 10px">Läuft, wenn eine Anfrage auf „Gewonnen“ oder eine Bewerbung auf „Zusage“ gesetzt wird. Tipp zum Ausprobieren.</p>'
    + '<div class="winp" role="radiogroup" aria-label="Animation">'+tile('auto', 'Automatisch: '+au[1], w.auto, vis(au))+WIN_FX.map(function(x){ return tile(x[0], x[1], !w.auto && w.fx[0] === x[0], vis(x)); }).join('')+'</div>'
    + '<div class="fld" style="margin-top:14px"><label>Abzeichen am Profilbild</label><div class="winp em" role="radiogroup" aria-label="Abzeichen am Profilbild">'+WIN_EM.map(function(x){ return '<button type="button" role="radio" aria-checked="'+(w.em === x[0])+'" class="'+(w.em === x[0] ? 'on' : '')+'" data-wem="'+x[0]+'"><span class="wv"><span class="'+(x[0] === 'aus' ? '' : 'avw')+'"><span class="avc ba">'+avSvg('comic', 'Lena Schuster')+'</span>'+winEm(x[0])+'</span></span><span>'+x[1]+'</span></button>'; }).join('')+'</div></div>'
    + '<div class="fld"><label>Eigener Satz</label><input class="inp" data-wtx maxlength="40" value="'+esc(w.txt)+'" placeholder="Gewonnen!"><p class="hint">Zum Beispiel „Der nächste Tisch ist verkauft!“. Leer steht dort „Gewonnen!“ oder „Willkommen im Team!“.</p></div>';
}
function winWire(el, c){
  var set = function(k, v){ c.data = c.data || {}; var w = Object.assign({}, c.data.win || {}); if(v) w[k] = v; else delete w[k]; c.data.win = w; save(); };
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-wfx],[data-wem]'); if(!b) return;
    var fx = b.hasAttribute('data-wfx'); set(fx ? 'fx' : 'em', b.getAttribute(fx ? 'data-wfx' : 'data-wem'));
    $$('button', b.parentNode).forEach(function(x){ x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
    if(fx) winShow(b, winCfg(c), 'Gewonnen!'); else if(b.querySelector('.avw')){ var a = b.querySelector('.avw'); a.classList.remove('new'); void a.offsetWidth; a.classList.add('new'); }
  });
  el.addEventListener('change', function(e){ if(e.target.hasAttribute('data-wtx')) set('txt', e.target.value.trim()); });
}

/* Winkende Hand hinter der Begrüßung (Wunsch des Betreibers, einzige Ausnahme von „keine Emojis“). Winkt einmal je Sitzung, danach beim Überfahren */
function waveHtml(){ var first = !S.waved; S.waved = true; return ' <span class="wave'+(first ? ' go' : '')+'" aria-hidden="true">\ud83d\udc4b</span>'; }
