/* ---------- Login-Bildschirm wählen (nur Admin, gilt für alle): Einstellungen → Login-Bildschirm ----------
   Gespeichert in app_settings.design.login = seide | meldungen | karte, vor dem Anmelden lesbar über site_settings (supabase/startseite.sql).
   Der Browser merkt sich die letzte Wahl (tt-login) als Ersatz, falls der Server nicht rechtzeitig antwortet. */
var LGM = {seide:['Seide', 'Stoff im ganzen Fenster'], meldungen:['Meldungen', 'Neue Eingänge auf Seide'], karte:['Deutschlandkarte', 'Eingänge poppen am Ort auf']};
var LGV = {v:null, p:null};
function lgOk(v){ return LGM.hasOwnProperty(v) ? v : ''; }
function lgStore(v){ LGV.v = v; try{ localStorage.setItem('tt-login', v); }catch(e){} }
function lgMode(){ return lgOk((db && db.design || {}).login) || LGV.v || 'seide'; }
/* true = Ansicht noch unbekannt, der Login kommt gleich von selbst. Wartet höchstens 0,9 Sekunden, dann die letzte bekannte Ansicht. */
function lgWait(){
  if(!REMOTE || LGV.v) return false;
  if(LGV.p) return true;
  var old = ''; try{ old = lgOk(localStorage.getItem('tt-login')); }catch(e){}
  var done = function(v){ if(LGV.v){ if(v) try{ localStorage.setItem('tt-login', v); }catch(e){} return; } lgStore(v || old || 'seide'); if(!S.user) render(); };
  $('#app').innerHTML = '<div class="login"></div>'; LGV.p = setTimeout(done, 900);
  sb.rpc('site_settings').then(function(r){ clearTimeout(LGV.p); done(r.error ? '' : lgOk((r.data || {}).login) || 'seide'); }, function(){ done(''); });
  return true;
}

/* ---- Beispiel-Meldungen: gemischter Stapel, jede Meldung erst wieder, wenn alle dran waren ---- */
function lgDeck(where){
  var mix = function(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.random() * (i + 1) | 0, x = a[i]; a[i] = a[j]; a[j] = x; } return a; }, st = {}, draw = function(k, src){ if(!st[k] || !st[k].length) st[k] = mix(src); return st[k].pop(); };
  var near = LGN.nah.split('|'), far = LGN.weit.split('|');
  return function(){
    var kind = draw('kind', 'aaaaaabbff'.split('')), fem = Math.random() < .5, name = draw(fem ? 'w' : 'm', LGN[fem ? 'w' : 'm']) + ' ' + 'ABDEFGHKLMNPRSTVWZ'[Math.random() * 18 | 0] + '.', t = draw(kind, LGN[kind]);
    var o = (where === 'nah' || Math.random() < .3 ? draw('nah', near) : draw('weit', far)).split(',');
    if(kind === 'b') t = 'eine Bewerbung als ' + t.split('/')[fem ? 1 : 0] + ' abgeschickt';
    return {k:kind, n:name, t:t, o:o[0], la:o[1] / 100, lo:o[2] / 100, s:kind === 'f' ? (Math.random() < .72 ? 5 : 4) : 0};
  };
}
var LG_KIND = {a:'msg', b:'user', f:'star'};
function lgCard(m, ago){
  var d = document.createElement('div'); d.className = 'sdl-m k-' + m.k;
  d.innerHTML = '<span class="sdl-av">' + esc(m.n[0] + m.n.slice(-2, -1)) + '<i>' + I(LG_KIND[m.k]) + '</i></span><span class="sdl-tx"><b>' + esc(m.n) + '</b><span>hat ' + esc(m.t) + '</span>'
    + (m.s ? '<span class="sdl-st">' + [1, 2, 3, 4, 5].map(function(i){ return '<svg viewBox="0 0 24 24" class="' + (i <= m.s ? 'on' : '') + '"><path d="M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36 6.3 20.36l1.09-6.35-4.62-4.5 6.38-.93z"/></svg>'; }).join('') + '</span>' : '')
    + '<small>' + I('pin') + esc(m.o) + '<em>' + ago + '</em></small></span>';
  return d;
}
/* Takt: läuft nur, solange der Login zu sehen ist */
function lgTick(el, ms, fn){ setTimeout(function(){ if(!el.isConnected) return; if(!document.hidden) fn(); lgTick(el, ms, fn); }, ms); }
function lgNote(p, more){ var n = document.createElement('p'); n.className = 'sdl-n'; n.innerHTML = 'Beispiele für das, was über TapTell reinkommt' + (more || ''); p.appendChild(n); }

/* ---- Ansicht „Meldungen“: Karten schieben sich von oben in den Stapel, alle 5 Sekunden eine neue ---- */
function lgNews(p){
  var next = lgDeck('nah'), box = document.createElement('div'), L = [], ago = ['gerade eben', 'vor 4 Minuten', 'vor 11 Minuten', 'vor 38 Minuten', 'vor 1 Stunde', 'vor 2 Stunden', 'vor 3 Stunden']; box.className = 'sdl-l'; p.appendChild(box); lgNote(p);
  var place = function(){
    var H = box.clientHeight, y = 10, gap = 12, vis = 0;
    L.forEach(function(x, i){ var h = x.offsetHeight, fit = y < H - 40; x.style.transform = 'translate3d(0,' + y + 'px,0) scale(' + (fit ? 1 : .96) + ')'; x.style.opacity = fit ? 1 : 0; x.querySelector('em').textContent = ago[Math.min(i, ago.length - 1)]; if(fit) vis = i + 1; y += h + gap; });
    while(L.length > vis + 1) (function(x){ x.remove(); })(L.pop());
  };
  var add = function(quiet){ var c = lgCard(next(), ago[0]); if(!quiet){ c.style.transform = 'translate3d(0,-36px,0) scale(.94)'; c.style.opacity = 0; } box.insertBefore(c, box.firstChild); L.unshift(c); if(!quiet) void c.offsetWidth; place(); };
  for(var i = 0; i < 7; i++) add(true);
  addEventListener('resize', function rs(){ if(!p.isConnected) return removeEventListener('resize', rs); place(); });
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  lgTick(p, 5000, add);
}

/* ---- Ansicht „Karte“: Deutschland aus den Landkreisen (assets/geo), am Ort leuchtet der Kreis auf und die Meldung wächst aus dem Punkt ---- */
function lgMap(p){
  var X = function(lo){ return (lo - 5.5) * 63.5; }, Y = function(la){ return (55.2 - la) * 100; }, VW = 635, VH = 810, next = lgDeck('weit'), open = [], K = [];
  var box = document.createElement('div'); box.className = 'sdl-g'; p.appendChild(box); lgNote(p, '<small>Karte: © GeoBasis-DE / BKG, Orte: GeoNames</small>');
  geoKreise().then(function(ks){
    if(!p.isConnected || !ks.length) return; K = ks;
    var dOf = function(k){ return k.d.map(function(r){ return 'M' + r.pts.map(function(q){ return X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1); }).join('L') + 'Z'; }).join(''); }, all = ks.map(dOf).join('');
    box.innerHTML = '<svg viewBox="-12 -12 ' + (VW + 24) + ' ' + (VH + 34) + '"><defs><linearGradient id="sdlLand" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#f6f4fd"/></linearGradient></defs><g class="lo"><path d="' + all + '" transform="translate(0 11)"/></g><path class="ed" d="' + all + '"/><path class="la" d="' + all + '"/><g class="hi"></g></svg>';
    var svg = box.firstChild, hi = svg.querySelector('.hi');
    var inside = function(m){ for(var i = 0; i < K.length; i++) for(var j = 0; j < K[i].d.length; j++){ var r = K[i].d[j], b = r.b, x = m.lo, y = m.la, c = false; if(x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue; for(var a = 0, z = r.pts.length - 1; a < r.pts.length; z = a++){ var q = r.pts[a], w = r.pts[z]; if(q[1] > y !== w[1] > y && x < (w[0] - q[0]) * (y - q[1]) / (w[1] - q[1]) + q[0]) c = !c; } if(c) return K[i]; } return null; };
    var show = function(){
      var pr = p.getBoundingClientRect(), sr = svg.getBoundingClientRect(), sc = Math.min(sr.width / (VW + 24), sr.height / (VH + 34)), ox = sr.left - pr.left + (sr.width - sc * (VW + 24)) / 2 + 12 * sc, oy = sr.top - pr.top + (sr.height - sc * (VH + 34)) / 2 + 12 * sc, small = p.clientHeight < 460, W = Math.min(286, p.clientWidth - 24), m, x, y, cx, cy, up, H = 128, tries = 0, hit;
      /* einen Ort suchen, dessen Karte ins Feld passt und keine offene überdeckt */
      do{ m = next(); x = ox + X(m.lo) * sc; y = oy + Y(m.la) * sc; up = y - H - 18 > 12; cx = small ? (p.clientWidth - W) / 2 : Math.max(12, Math.min(p.clientWidth - W - 12, x - W * .3)); cy = small ? p.clientHeight - H - 34 : up ? y - H - 16 : y + 18;
        hit = open.some(function(o){ return cx < o.x + W + 10 && o.x < cx + W + 10 && cy < o.y + H + 10 && o.y < cy + H + 10 || x > o.x - 8 && x < o.x + W + 8 && y > o.y - 8 && y < o.y + H + 8 || o.px > cx - 8 && o.px < cx + W + 8 && o.py > cy - 8 && o.py < cy + H + 8; });
      }while(!small && hit && ++tries < 30);
      if(!small && hit) return;
      var kr = inside(m), dot = document.createElement('i'), c = lgCard(m, tries % 3 ? 'vor ' + (2 + Math.random() * 9 | 0) + ' Minuten' : 'gerade eben'), rec = {x:cx, y:cy, px:x, py:y}, ph;
      dot.className = 'sdl-d'; dot.style.left = x / p.clientWidth * 100 + '%'; dot.style.top = y / p.clientHeight * 100 + '%'; p.appendChild(dot);
      if(kr){ ph = document.createElementNS('http://www.w3.org/2000/svg', 'path'); ph.setAttribute('d', dOf(kr)); hi.appendChild(ph); }
      c.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;width:' + W + 'px;transform-origin:' + (x - cx) + 'px -18px'; p.appendChild(c); /* echte Höhe: der Punkt bleibt immer frei */
      if(!small && up){ c.style.top = y - c.offsetHeight - 16 + 'px'; c.style.transformOrigin = (x - cx) + 'px ' + (c.offsetHeight + 16) + 'px'; } if(small){ var low = y > p.clientHeight * .5; /* am Handy: Karte immer auf der anderen Hälfte */ c.style.top = low ? '14px' : p.clientHeight - c.offsetHeight - 44 + 'px'; c.style.transformOrigin = (x - cx) + 'px ' + (low ? '100%' : '0'); } open.push(rec);
      void c.offsetWidth; dot.classList.add('on'); if(ph) ph.classList.add('on');
      setTimeout(function(){ if(small) p.querySelectorAll('.sdl-m.on').forEach(function(o){ o.classList.remove('on'); }); c.classList.add('on'); }, 260);
      setTimeout(function(){ c.classList.remove('on'); dot.classList.add('was'); if(ph) ph.classList.remove('on'); }, small ? 4700 : 7600);
      setTimeout(function(){ open.splice(open.indexOf(rec), 1); c.remove(); if(ph) ph.remove(); }, small ? 5400 : 8300);
      setTimeout(function(){ dot.classList.remove('on'); }, 34000); setTimeout(function(){ dot.remove(); }, 35500);
    };
    addEventListener('resize', function rs(){ if(!p.isConnected) return removeEventListener('resize', rs); p.querySelectorAll('.sdl-m,.sdl-d').forEach(function(x){ x.remove(); }); });
    setTimeout(function(){ if(p.isConnected) show(); }, 700); setTimeout(function(){ if(p.isConnected && p.clientHeight >= 460) show(); }, 2300); lgTick(p, 4600, show);
  });
}

/* ---- Einstellungen ---- */
function loginCard(){
  var on = lgOk(dsCfg().login) || 'seide', f = function(x, y, w, h, c, r){ return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(r || 2)+'" fill="var(--'+c+')"/>'; };
  var form = function(x){ return f(x, 24, 22, 5, 'ink') + f(x, 35, 34, 7, 'n150') + f(x, 45, 34, 7, 'n150') + f(x, 56, 34, 7, 'ink'); }, folds = function(x, w){ return '<svg x="'+x+'" width="'+w+'" height="84" viewBox="0 0 100 84" preserveAspectRatio="none"><path d="M-5 0C30 20 20 50 60 90H20C10 60 0 40-5 30zM60 0c0 30 20 50 45 70V30C95 20 90 10 88 0z" fill="var(--brandL)" opacity=".7"/></svg>'; };
  var note = function(x, y){ return f(x, y, 56, 15, 'card', 4) + f(x + 4, y + 4, 7, 7, 'brandP', 4) + f(x + 15, y + 4, 24, 3, 'n400') + f(x + 15, y + 9, 34, 2.5, 'n200'); };
  var sk = {seide:f(0, 0, 160, 84, 'brandS', 1) + folds(0, 160) + f(54, 12, 52, 62, 'card', 7) + form(63), meldungen:f(0, 0, 160, 84, 'card', 1) + form(14) + f(66, 5, 89, 74, 'brandS', 6) + folds(66, 89) + note(82, 12) + note(82, 32) + note(82, 52),
    karte:f(0, 0, 160, 84, 'card', 1) + form(14) + f(66, 5, 89, 74, 'n100', 6) + '<path d="M106 11l8 3 9-1 3 8-1 12 4 9-9 4-1 5 8 9-4 9-13 2-9-1-1-10-7-5-1-10 4-6 1-11 6-3z" fill="var(--card)" stroke="var(--brandL)"/><circle cx="103" cy="42" r="2.5" fill="var(--brand)"/>' + f(100, 22, 44, 13, 'card', 4) + f(104, 25.5, 6, 6, 'brandP', 3) + f(114, 25.5, 18, 2.5, 'n400') + f(114, 30, 24, 2, 'n200')};
  return '<div class="card"><div class="ch">'+I('user')+'<h3>Login-Bildschirm</h3></div><div class="cb"><div class="dsw sdl-lw" role="radiogroup" aria-label="Login-Bildschirm">'
    + Object.keys(LGM).map(function(k){ return '<button type="button" role="radio" aria-checked="'+(on === k)+'" class="'+(on === k ? 'on' : '')+'" data-lgv="'+k+'"><svg viewBox="0 0 160 84" aria-hidden="true">'+sk[k]+'</svg><span>'+LGM[k][0]+'<small>'+LGM[k][1]+'</small></span></button>'; }).join('')
    + '</div><p class="hint">Gilt für alle, die sich anmelden, auch für deine Kunden. Die Meldungen sind erfundene Beispiele und auf dem Bildschirm so gekennzeichnet.</p><button type="button" class="btn" data-lgp>'+I('eye')+'Ansehen</button></div></div>';
}
function lgPreview(mode){
  var o = document.createElement('div'), app = $('#app'), back = document.activeElement; o.className = 'sdl-v'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Vorschau Login-Bildschirm'); document.body.appendChild(o);
  var el = lgShell('Schön, dich zu sehen.', 'Melde dich mit deinem Zugang an.', '<form novalidate autocomplete="off">' + lgField('', 'E-Mail', 'email', 'off') + lgField('', 'Passwort', 'password', 'new-password') + lgGo('Anmelden') + '</form><button type="button" class="sdl-lk">Passwort vergessen?</button>', {host:o, mode:mode});
  var x = document.createElement('button'), close = function(){ document.removeEventListener('keydown', key, true); app.inert = false; o.classList.add('off'); setTimeout(function(){ o.remove(); }, 220); if(back && back.isConnected) back.focus({preventScroll:true}); }, key = function(e){ if(e.key === 'Escape'){ e.stopPropagation(); close(); } };
  x.type = 'button'; x.className = 'sdl-x'; x.innerHTML = I('x', 16) + 'Vorschau schließen'; x.onclick = close; o.appendChild(x); app.inert = true; x.focus({preventScroll:true}); document.addEventListener('keydown', key, true);
  el.querySelector('form').onsubmit = function(e){ e.preventDefault(); close(); };
}
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-lgv],[data-lgp]'); if(!b || !isAdmin()) return;
  if(b.hasAttribute('data-lgp')) return lgPreview(lgOk(dsCfg().login) || 'seide');
  var v = lgOk(b.getAttribute('data-lgv')); if(!v || v === (lgOk(dsCfg().login) || 'seide')) return; lgStore(v); dsSet('login', v); toast('Login-Bildschirm: ' + LGM[v][0]);
});
