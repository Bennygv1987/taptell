/* TapTell – Skript der Branchenseiten taptell.de/fuer/<branche> (landing/fuer/*.html, erzeugt von src/branchen.py).
   Demo-Popup (Anfrage landet wie auf der Startseite als Lead im Funnel „demo-anfrage“), Einblenden, Fragen,
   fester Button auf dem Handy und die echten Funnels in den Handys (Demo: es wird nichts gesendet). */
(function(){
  'use strict';
  var CFG = window.TT_BRANCHE || {};
  var SB_URL = 'https://ounjoeqznxlnnvcvyaoj.supabase.co', SB_KEY = 'sb_publishable_5kz1mHsR5VuaCPaVDeS_GQ_oFogNWXb';
  /* Beschriftungen der Anfrage; andere Seiten (z. B. /leads-kaufen) überschreiben sie mit CFG.texte */
  var TX = Object.assign({use:'Interesse', useKey:'interesse', usePre:'', useNone:'', when:'Terminwunsch', whenKey:'termin', source:'taptell.de/fuer', subject:'Demo-Anfrage (' + (CFG.branche || 'Branche') + ')', send:'Demo anfragen '}, CFG.texte);
  var PRESET = CFG.preset === undefined ? 'Feedback & Bewertungen' : CFG.preset;
  var DEMO_SLUG = 'demo-anfrage', MAIL = 'kontakt@taptell.de';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function(id){ return document.getElementById(id); };

  /* ----- Demo-Popup ----- */
  var dm = $('dm'), dmForm = $('dmForm'), dmErr = $('dmErr'), dmSend = $('dmSend'), lastFocus = null, dmFrom = '';
  var chips = function(id){ return [].slice.call(document.querySelectorAll('#' + id + ' button')); };
  var picked = function(id){ return chips(id).filter(function(b){ return b.getAttribute('aria-pressed') === 'true'; }).map(function(b){ return b.getAttribute('data-v'); }); };
  function openDemo(src){
    lastFocus = document.activeElement; dmFrom = (src && src.textContent || '').trim();
    if(dm.classList.contains('sent')){ dmForm.reset(); chips('dmUse').forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-v') === PRESET ? 'true' : 'false'); }); chips('dmWhen').forEach(function(b){ b.setAttribute('aria-pressed', 'false'); }); }
    dm.classList.remove('sent'); dmErr.classList.remove('on');
    dm.setAttribute('aria-hidden', 'false'); document.documentElement.classList.add('dm-lock');
    requestAnimationFrame(function(){ dm.classList.add('open'); });
    setTimeout(function(){ var f = dmForm.querySelector('input[name=name]'); if(f && window.matchMedia('(pointer:fine)').matches) f.focus({preventScroll:true}); else dm.querySelector('.dm-x').focus({preventScroll:true}); }, 60);
  }
  function closeDemo(){
    if(!dm.classList.contains('open')) return;
    dm.classList.remove('open'); dm.setAttribute('aria-hidden', 'true'); document.documentElement.classList.remove('dm-lock');
    if(lastFocus && lastFocus.focus) lastFocus.focus({preventScroll:true});
  }
  document.querySelectorAll('[data-contact]').forEach(function(a){ a.setAttribute('href', '#demo-anfragen'); a.setAttribute('aria-haspopup', 'dialog'); a.addEventListener('click', function(e){ e.preventDefault(); openDemo(a); }); });
  if(location.hash === '#demo-anfragen') setTimeout(function(){ openDemo(null); }, 400);
  dm.addEventListener('click', function(e){
    if(e.target.closest('[data-dm-close]')){ closeDemo(); return; }
    var c = e.target.closest('.dm-ch button'); if(!c) return;
    var grp = c.parentNode, on = c.getAttribute('aria-pressed') === 'true';
    if(!grp.hasAttribute('data-multi')) chips(grp.id).forEach(function(b){ b.setAttribute('aria-pressed', 'false'); });
    c.setAttribute('aria-pressed', on ? 'false' : 'true');
  });
  document.addEventListener('keydown', function(e){
    if(!dm.classList.contains('open')) return;
    if(e.key === 'Escape'){ closeDemo(); return; }
    if(e.key === 'Tab'){
      var f = [].slice.call(dm.querySelectorAll('button,input:not(.dm-hp),a[href]')).filter(function(x){ return x.offsetParent; });
      if(!f.length) return; var a = f[0], z = f[f.length - 1];
      if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); }
    }
  });
  dmForm.addEventListener('input', function(e){ e.target.classList.remove('bad'); if(e.target.id === 'dmOk') $('dmOkL').classList.remove('bad'); });
  dmForm.addEventListener('submit', function(e){
    e.preventDefault(); dmErr.classList.remove('on');
    var v = function(n){ return (dmForm.elements[n].value || '').trim(); }, bad = null;
    ['name', 'company', 'email'].forEach(function(n){ var el = dmForm.elements[n], ok = n === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v(n)) : v(n).length > 1; el.classList.toggle('bad', !ok); if(!ok && !bad) bad = el; });
    var okBox = $('dmOk'); $('dmOkL').classList.toggle('bad', !okBox.checked);
    if(bad){ bad.focus(); dmErr.textContent = 'Bitte Name, Betrieb und eine gültige E-Mail angeben.'; dmErr.classList.add('on'); return; }
    if(!okBox.checked){ dmErr.textContent = 'Bitte stimme der Kontaktaufnahme zu.'; dmErr.classList.add('on'); return; }
    if(v('website')){ dm.classList.add('sent'); return; } /* Bot */
    var use = picked('dmUse'), when = picked('dmWhen');
    var fields = [{label:'Name', value:v('name'), type:'input', key:'name'}, {label:'Betrieb', value:v('company'), type:'input', key:'betrieb'}, {label:'E-Mail', value:v('email'), type:'input', key:'email', inputType:'email'}];
    if(v('phone')) fields.push({label:'Telefon', value:v('phone'), type:'input', key:'telefon', inputType:'tel'});
    if(CFG.branche) fields.push({label:'Branche', value:CFG.branche, type:'input', key:'branche'});
    if(dmForm.elements.zip && v('zip')) fields.push({label:'Postleitzahl', value:v('zip'), type:'input', key:'plz'});
    if(use.length || TX.useNone) fields.push({label:TX.use, value:use.length ? TX.usePre + use.join(', ') : TX.useNone, type:'choice', key:TX.useKey});
    if(when.length) fields.push({label:TX.when, value:when[0], type:'choice', key:TX.whenKey});
    if(dmFrom) fields.push({label:'Geklickt auf', value:dmFrom, type:'input', key:'quelle'});
    var lead = {name:v('name'), email:v('email'), phone:v('phone'), total:0, fields:fields, source:TX.source, page:location.href, consent:{contact:true, at:new Date().toISOString()}};
    dmSend.setAttribute('disabled', ''); dmSend.firstChild.textContent = 'Wird gesendet … ';
    var done = function(){ $('dmDoneT').textContent = 'Danke, ' + v('name').split(' ')[0] + '!'; dm.classList.add('sent'); dm.querySelector('.dm-done button').focus({preventScroll:true}); };
    var fallback = function(){
      var body = fields.map(function(f){ return f.label + ': ' + f.value; }).join('\n');
      location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(TX.subject + ': ' + v('company')) + '&body=' + encodeURIComponent(body);
      dmErr.textContent = 'Wir haben dir eine vorbereitete E-Mail geöffnet – bitte schick sie kurz ab.'; dmErr.classList.add('on');
    };
    fetch(SB_URL + '/rest/v1/rpc/submit_lead', {method:'POST', headers:{apikey:SB_KEY, 'Content-Type':'application/json'}, body:JSON.stringify({p_slug:DEMO_SLUG, p_lead:lead})})
      .then(function(r){ if(!r.ok) throw new Error(r.status); done(); })
      .catch(fallback)
      .then(function(){ dmSend.removeAttribute('disabled'); dmSend.firstChild.textContent = TX.send; });
  });
  $('year').textContent = new Date().getFullYear();

  /* ----- Navigation: Material erst beim Scrollen ----- */
  var nav = $('nav');
  var onNav = function(){ nav.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onNav, {passive:true}); onNav();

  /* ----- Hero-Choreografie, sobald die Schrift da ist ----- */
  var go = function(){ requestAnimationFrame(function(){ document.documentElement.classList.add('ready'); }); };
  if(document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise(function(r){ setTimeout(r, 600); })]).then(go); else go();

  /* ----- Einblenden beim Scrollen ----- */
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {rootMargin:'0px 0px -10% 0px', threshold:0.15});
  document.querySelectorAll('[data-r]').forEach(function(el){ io.observe(el); });

  /* ----- Leichte Parallaxe der schwebenden Karten (nicht bei reduzierter Bewegung) ----- */
  var par = [].slice.call(document.querySelectorAll('[data-par]'));
  if(!reduce && par.length){
    var ticking = false;
    var upd = function(){
      ticking = false; var vh = window.innerHeight;
      par.forEach(function(el){
        var r = el.parentNode.getBoundingClientRect(); if(r.bottom < -200 || r.top > vh + 200) return;
        el.style.transform = 'translate3d(0,' + (((r.top + r.height / 2) - vh / 2) * (+el.getAttribute('data-par'))).toFixed(1) + 'px,0)';
      });
    };
    window.addEventListener('scroll', function(){ if(!ticking){ ticking = true; requestAnimationFrame(upd); } }, {passive:true});
    upd();
  }

  /* ----- Fester Button auf dem Handy: nach dem Hero, aber nicht über dem Abschluss ----- */
  var sticky = $('sticky'), heroOut = false, ctaIn = false;
  var setSticky = function(){ sticky.classList.toggle('on', heroOut && !ctaIn); };
  new IntersectionObserver(function(en){ heroOut = !en[0].isIntersecting; setSticky(); }, {threshold:0}).observe(document.querySelector('[data-hero-cta], .bh .ctas'));
  new IntersectionObserver(function(en){ ctaIn = en[0].isIntersecting; setSticky(); }, {threshold:0}).observe($('abschluss'));

  /* ----- Fragen: aufklappen ----- */
  document.querySelectorAll('.qi button').forEach(function(b){
    b.addEventListener('click', function(){ var it = b.parentNode, on = !it.classList.contains('open'); it.classList.toggle('open', on); b.setAttribute('aria-expanded', on); });
  });

  /* ----- Echte TapTell-Funnels in den Handys ----- */
  if(!window.FP || !window.FS_T) return;
  var fontsLoaded = {};
  /* Keine Schriften von Google laden: fremde Schriften durch Inter ersetzen */
  function selfFonts(o){ if(Array.isArray(o)) return o.map(selfFonts); if(o && typeof o === 'object'){ for(var k in o){ if((k === 'font' || k === 'headingFont' || k === 'ff') && typeof o[k] === 'string' && o[k] && !FP.SYSTEM_FONTS[o[k]] && !FP.SELF_FONTS[o[k]]) o[k] = 'Inter'; else selfFonts(o[k]); } } return o; }
  /* Beispielbilder von Unsplash laufen über das Bild-CDN unter taptell.de, nur lokal direkt (wie auf /use-cases) */
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  function selfImgs(o){ if(!o || typeof o !== 'object') return o; for(var k in o){ if(typeof o[k] === 'string'){ var m = !LOCAL && o[k].match(/^https:\/\/images\.unsplash\.com\/(photo-[A-Za-z0-9-]+)/); if(m) o[k] = '/_vercel/image?url=' + encodeURIComponent('https://images.unsplash.com/' + m[1]) + '&w=640&q=70'; } else selfImgs(o[k]); } return o; }
  function loadFonts(f){ FP.usedFonts(f).forEach(function(n){ if(fontsLoaded[n]) return; fontsLoaded[n] = 1; var u = FP.fontLink(n); if(!u) return; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = u; document.head.appendChild(l); }); }
  var note = $('note1'), noteT;
  function notify(title, sub){
    $('noteT').textContent = title; $('noteS').textContent = sub;
    note.classList.remove('on'); void note.offsetWidth; note.classList.add('on');
    clearTimeout(noteT); noteT = setTimeout(function(){ note.classList.remove('on'); }, 3400);
  }
  /* Startbild tauschen (z. B. Kölner Zoo: freigestellte Elefanten statt Foto), gleiche Bildfläche 2:1 */
  function setStart(f, src){
    var p = f.pages && f.pages[0]; if(!p || !src) return f;
    (p.blocks || []).some(function(b){ if(b.type === 'image'){ b.props.src = src; b.props.ratio = '2:1'; b.props.pos = ''; return true; } });
    return f;
  }
  function funnel(tpl, startImg, onlyStart){
    var f = FS_T.newFunnel(tpl); if(!f) return null;
    if(startImg) setStart(f, startImg);
    if(onlyStart) f.pages = f.pages.slice(0, 1);
    return selfImgs(selfFonts(f));
  }
  function mount(f, hostId, interactive){
    if(!f) return; loadFonts(f);
    var host = $(hostId), scr = host.parentNode;
    scr.style.background = (f.theme && f.theme.bg) || '#fff';
    scr.querySelector('.sbar').style.color = (f.theme && f.theme.text) || '#111';
    FP.mount(host, f, {live:false, scrollEl:scr,
      onSubmit:function(){ if(!interactive) return; if(CFG.notiz) notify(CFG.notiz[0], CFG.notiz[1]); else notify('Neue Rückmeldung · ' + (f.theme && f.theme.logoText || 'Demo'), 'Demo – es wurde nichts gesendet'); },
      onUrl:function(){ if(interactive) notify('Weiter zur Google-Bewertung', 'Demo – im echten Funnel öffnet sich Google'); }});
  }
  var heroImg = CFG.img ? '/assets/branchen/' + CFG.img : '';
  mount(funnel(CFG.tpl, heroImg), 'host1', true);
  /* Beispiele und Abschluss erst laden, wenn sie in Sichtweite kommen */
  var exImg = CFG.exImg || {};
  var lazy = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(!e.isIntersecting) return; lazy.unobserve(e.target);
      var id = e.target.id;
      if(id === 'host3') mount(funnel(CFG.tpl, heroImg, true), 'host3', false);
      var m = /^ex(\d)$/.exec(id);
      if(m){ var k = (CFG.ex || [])[+m[1]]; if(k) mount(funnel(k, exImg[k] ? '/assets/landing/' + exImg[k] : '', true), id, false); }
    });
  }, {rootMargin:'400px 0px'});
  ['host3', 'ex0', 'ex1', 'ex2'].forEach(function(id){ var el = $(id); if(el) lazy.observe(el); });
})();
