/* TapTell – taptell.de/immersive-funnels: Kamerafahrt beim Scrollen, echter Solar-Funnel, Vergleich.
   Der Film ist eine Bildfolge (assets/immersive, Quelle src/scenes/solar/film.py): q = quer, h = hoch. Zeitpunkte wie dort. */
(function(){
  'use strict';
  var $ = function(i){ return document.getElementById(i); }, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function(x, a, b){ return Math.max(a, Math.min(b, x)); }, sm = function(x){ x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  var num = function(n){ return String(n).replace(/\B(?=(\d{3})+$)/g, '.'); };
  var nav = $('nav'), film = $('film'), cam = $('cam'), g = cam.getContext('2d'), stars = $('stars');
  var sky = film.querySelectorAll('.sky i'), beats = [].slice.call(film.querySelectorAll('.beat')).map(function(e){ var q = e.querySelector('.qc'); return {e:e, a:+e.dataset.a, b:+e.dataset.b, q:q, pick:q && q.dataset.pick ? +q.dataset.pick : 9}; });

  /* ---------- Bilder: erst grob über die ganze Fahrt, dann die Lücken ---------- */
  var SET = {q:{n:121, w:1600, h:900}, h:{n:91, w:810, h:1440}}, kind = '', S, im = [], shown = -1, started = false;
  var slow = !!(navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || '')));
  function src(k, i){ return '/assets/immersive/' + k + ('00' + i).slice(-3) + '.webp'; }
  function choose(){
    var k = innerWidth >= innerHeight ? 'q' : 'h'; if(k === kind) return;
    kind = k; S = SET[k]; im = []; shown = -1; cam.width = S.w; cam.height = S.h; film.classList.remove('run'); load(0); if(started) fill();
  }
  function load(i, done){
    if(im[i]){ if(done) done(); return; } var x = im[i] = new Image(), k = kind; x.decoding = 'async';
    x.onload = function(){ x.ok = k === kind; if(x.ok) wake(); if(done) done(); }; x.onerror = function(){ if(im[i] === x) im[i] = null; if(done) done(); }; x.src = src(k, i);
  }
  function fill(){
    var list = [], seen = {}, k = kind, act = 0;
    (slow ? [12, 6, 3] : [12, 6, 3, 1]).forEach(function(st){ for(var i = 0; i < S.n; i += st) if(!seen[i]){ seen[i] = 1; list.push(i); } });
    (function next(){ while(act < 8 && list.length && k === kind){ act++; load(list.shift(), function(){ act--; next(); }); } })();
  }
  function near(i){ for(var d = 0; d < S.n; d++){ if(im[i - d] && im[i - d].ok) return i - d; if(im[i + d] && im[i + d].ok) return i + d; } return -1; }

  /* ---------- Sterne ---------- */
  function drawStars(){
    var w = innerWidth, h = innerHeight, r = Math.min(2, devicePixelRatio || 1), s = 7, c = stars.getContext('2d'), rnd = function(){ s = (s * 16807) % 2147483647; return s / 2147483647; };
    stars.width = w * r; stars.height = h * r; c.fillStyle = '#fff';
    for(var i = 0; i < Math.round(w * h / 9000) + 40; i++){ var y = rnd() * .62; c.globalAlpha = (.2 + rnd() * .7) * (1 - y); c.beginPath(); c.arc(rnd() * w * r, y * h * r, (.4 + rnd() * .8) * r, 0, 7); c.fill(); }
  }

  /* ---------- Ein Bild des Films ---------- */
  var cur = -1, want = 0, raf = 0, last = 0, qK = $('qK'), qF = $('qF'), qN = $('qN'), qM = $('qM'), inFilm = true;
  function paint(t){
    var i = near(Math.round(t * (S.n - 1)));
    if(i >= 0 && i !== shown){ g.clearRect(0, 0, S.w, S.h); g.drawImage(im[i], 0, 0, S.w, S.h); shown = i; film.classList.add('run'); }
    /* Quer: am Anfang und Ende etwas kleiner, damit die Überschrift Luft hat */
    cam.style.transform = kind === 'q' ? 'scale(' + (1 - .28 * (1 - sm(t / .15)) - .2 * sm((t - .945) / .055)).toFixed(4) + ')' : '';
    var a = sm((t - .10) / .26), b = sm((t - .43) / .14);
    sky[1].style.opacity = a; sky[2].style.opacity = b; stars.style.opacity = b;
    var cap = false;
    beats.forEach(function(x, j){ var on = t >= x.a && t < x.b; if(on && j && j < beats.length - 1) cap = true; x.e.classList.toggle('on', on); x.e.classList.toggle('past', t >= x.b); if(x.q) x.q.classList.toggle('ok', t >= x.pick); });
    film.classList.toggle('cap', cap); film.classList.toggle('go', t > .012);
    /* Regler: gleiche Zeitpunkte wie die Module in film.py */
    var n = 0; while(n < 20 && t > .175 + n * .0098 + .022) n++;
    var u = clamp((t - .175) / .21, 0, 1); qK.textContent = num(Math.round((2000 + u * 6000) / 100) * 100); qM.textContent = n;
    qF.style.transform = 'scaleX(' + u.toFixed(4) + ')'; qN.style.transform = 'translateX(' + (u * 100).toFixed(2) + '%)';
  }
  function tick(now){
    raf = 0; var dt = last ? Math.min(.1, (now - last) / 1000) : .016; last = now;
    if(cur < 0) cur = want; else if(RM){ cur = want; } else cur += (want - cur) * (1 - Math.exp(-dt / .11));
    if(Math.abs(want - cur) < .0004) cur = want;
    paint(cur); if(cur !== want) raf = requestAnimationFrame(tick); else last = 0;
  }
  function wake(){ if(!raf) raf = requestAnimationFrame(tick); }
  function measure(){
    var r = film.getBoundingClientRect(), t = clamp(-r.top / (r.height - film.firstElementChild.offsetHeight), 0, 1);
    /* Weniger Bewegung: keine Fahrt, nur die Standbilder der Stationen */
    if(RM) t = t < .13 ? 0 : t < .46 ? .42 : t < .71 ? .62 : t < .94 ? .875 : 1;
    want = t; if(r.bottom > 0) wake();
    /* Navigation: hell über Film und Nachthimmel */
    var tr = $('probier').getBoundingClientRect(), over = r.bottom > 40 || (tr.top <= 40 && tr.bottom > 60 && $('probier').classList.contains('dk'));
    nav.classList.toggle('cine', over);
  }
  addEventListener('scroll', measure, {passive:true});
  addEventListener('resize', function(){ choose(); drawStars(); measure(); wake(); });
  choose(); drawStars(); measure();
  var begin = function(){ if(started) return; started = true; fill(); };
  /* Der Rest der Bilder lädt erst, wenn die Seite steht */
  if(document.readyState === 'complete') setTimeout(begin, 60); else addEventListener('load', function(){ setTimeout(begin, 60); });
  addEventListener('scroll', begin, {passive:true, once:true});

  /* ---------- Echter Funnel, Player erst laden, wenn er gebraucht wird ---------- */
  var tryS = $('probier'), tSky = $('trySky').children, live = null, liveF = null, ready = null, tryOn = false, tv = [0, 0, 1], tl = 0, traf = 0;
  function script(u){ return new Promise(function(ok, no){ var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function player(){
    return ready || (ready = new Promise(function(ok){ var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/src/player.css'; l.onload = l.onerror = ok; document.head.appendChild(l); })
      .then(function(){ return script('/src/player.js'); }).then(function(){ return script('/src/templates.js'); }));
  }
  function funnel(){
    var f = FS_T.newFunnel('solar-3d'); f.theme.logoText = 'Musterbetrieb Solar'; f.theme.font = f.theme.headingFont = 'Inter'; return f;
  }
  function mount(id, f){
    var host = $(id), scr = host.parentNode; host.innerHTML = '';
    return FP.mount(host, f, {live:false, scrollEl:scr, onSubmit:function(){}, onUrl:function(){}});
  }
  function start(){ liveF = funnel(); live = mount('live3d', liveF); step(); }
  var inq = $('inq'), sent = false;
  function put(k, v){ var r = inq.querySelector('[data-f=' + k + ']'), d = r.lastElementChild; if(d.textContent !== (v || 'offen')) d.textContent = v || 'offen'; r.classList.toggle('set', !!v); }
  function val(a){ return a == null ? '' : typeof a === 'object' ? (a.label || (a.labels || []).join(', ') || '') : String(a); }
  function card(){
    var st = live.state, a = st.answers || {}, p = liveF.pages[st.i], o = FP.scState(liveF, st.i, a), pick = function(k){
      var v = a[k]; if(v == null) return ''; var b; liveF.pages.forEach(function(pg){ pg.blocks.forEach(function(x){ if(x.props && x.props.key === k) b = x; }); });
      var os = (b && b.props.options) || [], h = os.filter(function(q){ return q.id === v || q.label === v || (v && (q.id === v.id || q.label === v.label)); })[0]; return h ? h.label : val(v); };
    put('roof', pick('dachform')); var u = a.verbrauch, on = u != null || st.i > 2; u = u == null ? 4400 : +(u.value != null ? u.value : u);
    put('use', on ? num(u) + ' kWh' : ''); put('mod', on ? o.p + ' Stück' : '');
    put('batt', pick('speicher').split(',')[0]); put('car', pick('eauto').split(',')[0]);
    var nm = val(a.name).trim(); $('inN').textContent = nm || 'Neue Anfrage';
    sent = st.i === liveF.pages.length - 1; inq.classList.toggle('done', sent); $('inS').textContent = sent ? 'Eingegangen' : 'Füllt sich live'; void p;
  }
  /* Der Himmel der Seite folgt dem Himmel im Handy */
  function step(now){
    traf = 0; if(!tryOn) return;
    var goal = [0, 0, 1], up = tryS.getBoundingClientRect().top < innerHeight * .12, s = live && $('live3d').querySelector('.sc-sky');
    if(up && s){ var k = s.children; goal = [1, +(k[1].style.opacity || getComputedStyle(k[1]).opacity), +(k[2].style.opacity || getComputedStyle(k[2]).opacity)]; }
    var dt = tl && now ? Math.min(.1, (now - tl) / 1000) : .016; tl = now || 0;
    for(var i = 1; i < 3; i++){ tv[i] += (goal[i] - tv[i]) * (1 - Math.exp(-dt / (up ? .22 : .1))); if(Math.abs(goal[i] - tv[i]) < .003) tv[i] = goal[i]; tSky[i].style.opacity = tv[i].toFixed(3); }
    var dk = tv[2] > .5; if(dk !== tryS.classList.contains('dk')){ tryS.classList.toggle('dk', dk); measure(); }
    if(live) card();
    traf = requestAnimationFrame(step);
  }
  new IntersectionObserver(function(en){ if(en[0].isIntersecting){ this.disconnect(); player().then(start); } }, {rootMargin:'150% 0px'}).observe(tryS);
  new IntersectionObserver(function(en){ tryOn = en[0].isIntersecting; if(tryOn && !traf){ tl = 0; traf = requestAnimationFrame(step); } }).observe(tryS);
  $('again').addEventListener('click', function(){ if(live) live.restart(); });

  /* ---------- Vergleich: ziehen oder Pfeiltasten ---------- */
  var box = $('cmp'), old = $('cmpB'), bar = $('cmpL'), rng = $('cmpR'), x = 50, vx = 50, craf = 0, held = null, touched = false;
  function show(p){ old.style.clipPath = 'inset(0 ' + (100 - p).toFixed(2) + '% 0 0)'; bar.style.transform = 'translateX(' + (p - 50).toFixed(2) + '%) scale(var(--s))'; }
  function glide(){ craf = 0; vx += (x - vx) * .16; if(Math.abs(x - vx) < .1) vx = x; show(vx); if(vx !== x) craf = requestAnimationFrame(glide); }
  function to(p, now){ x = clamp(p, 4, 96); rng.value = x; if(now || RM){ cancelAnimationFrame(craf); craf = 0; vx = x; show(x); } else if(!craf) craf = requestAnimationFrame(glide); }
  function at(e){ var r = box.querySelector('.devw').getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; }
  box.addEventListener('pointerdown', function(e){ if(held !== null) return; held = e.pointerId; touched = true; box.setPointerCapture(held); if(e.pointerType === 'mouse') to(at(e)); });
  box.addEventListener('pointermove', function(e){ if(e.pointerId === held) to(at(e), Math.abs(at(e) - vx) < 8); });
  ['pointerup', 'pointercancel'].forEach(function(n){ box.addEventListener(n, function(e){ if(e.pointerId === held){ if(n === 'pointerup') to(at(e)); held = null; } }); });
  rng.addEventListener('input', function(){ touched = true; to(+rng.value); });
  new IntersectionObserver(function(en){ if(!en[0].isIntersecting) return; this.disconnect(); player().then(function(){
    var f = funnel(); f.pages = f.pages.filter(function(p){ return p.sc === 'use'; }); mount('cmpA', f); }); }, {rootMargin:'60% 0px'}).observe(box);
  /* Einmal kurz anstupsen, damit klar ist: Das lässt sich ziehen */
  new IntersectionObserver(function(en){ if(!en[0].isIntersecting) return; this.disconnect(); if(RM) return; setTimeout(function(){ if(!touched) to(30); }, 500); setTimeout(function(){ if(!touched) to(62); }, 1200); setTimeout(function(){ if(!touched) to(46); }, 1900); }, {threshold:.6}).observe(box);
})();
