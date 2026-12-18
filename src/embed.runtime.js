/* =========================================================
   TapTell – Einbetten auf Kunden-Websites
   Einbinden:
     <div data-taptell="funnel-slug"></div>
     <script src="https://taptell.de/embed.js" async></script>
   Varianten (data-mode):
     inline (Standard) – Funnel direkt im Seiteninhalt, natürliche Höhe, kein iFrame
     popup             – Button öffnet den Funnel als Fenster (auf dem Handy als Vollbild)
     iframe            – klassischer iFrame mit automatischer Höhe
     chat              – Chat-Funnel als Fenster unten rechts (data-open="auto|click", data-delay="2", data-side="right|left", data-label="Fragen?")
   Optionen: data-max-width="640"  data-label="Jetzt anfragen"  data-offset="80" (fixe Kopfzeile der Website)
   Der Funnel läuft im Shadow DOM: Die Website-Gestaltung wirkt nicht hinein und umgekehrt.
   ========================================================= */
(function(){
  'use strict';
  if(window.__taptellEmbed) return; window.__taptellEmbed = true;
  var me = document.currentScript || [].slice.call(document.scripts).filter(function(s){ return /\/embed\.js(\?|$)/.test(s.src); })[0];
  var BASE = me ? new URL('.', me.src).href : location.origin + '/';
  var CSS = window.__TT_PLAYER_CSS || '';
  /* Google-Schriften über den Schrift-Proxy der Embed-Adresse (taptell.de/gf), nicht direkt bei Google */
  if(!/^https?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(BASE)) FP.FONT_BASE = BASE + 'gf';
  var Q = {}; try{ new URLSearchParams(location.search).forEach(function(v, k){ if(/^(utm_|gclid|fbclid|ref)/.test(k)) Q[k] = v; }); }catch(e){}

  /* Konfiguration (Supabase-URL und öffentlicher Schlüssel) von TapTell laden */
  function config(){
    return new Promise(function(res){
      if(window.FS_CONFIG && window.FS_CONFIG.supabaseUrl) return res(window.FS_CONFIG);
      var s = document.createElement('script'); s.src = BASE + 'config.js'; s.async = true;
      s.onload = function(){ res(window.FS_CONFIG || {}); }; s.onerror = function(){ res({}); };
      document.head.appendChild(s);
    });
  }
  function rpc(C, fn, args){
    if(!C.supabaseUrl) return Promise.resolve(null);
    /* Publishable keys (sb_publishable_…) sind keine JWTs: nur im apikey-Header senden. Alte anon-Keys (JWT) zusätzlich als Bearer. */
    var h = {'Content-Type':'application/json', apikey:C.supabaseAnonKey};
    if(/^eyJ/.test(C.supabaseAnonKey || '')) h.Authorization = 'Bearer ' + C.supabaseAnonKey;
    return fetch(C.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, {method:'POST', headers:h, body:JSON.stringify(args)})
      .then(function(r){ return r.ok ? r.json() : null; }).catch(function(){ return null; });
  }
  /* Anfragen erst auf dem Gerät ablegen, dann senden, bei Netzfehlern erneut (siehe FP.outbox) */
  var outbox = null;
  function getOutbox(C){
    if(outbox || !C.supabaseUrl) return outbox;
    var h = {'Content-Type':'application/json', apikey:C.supabaseAnonKey};
    if(/^eyJ/.test(C.supabaseAnonKey || '')) h.Authorization = 'Bearer ' + C.supabaseAnonKey;
    outbox = FP.outbox(function(s, lead, keep){
      var json = JSON.stringify({p_slug:s, p_lead:lead});
      return fetch(C.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/submit_lead', {method:'POST', headers:h, body:json, keepalive:!!keep && json.length < 60000})
        .then(function(r){ return {ok:r.ok, status:r.status}; }, function(){ return {ok:false, status:0}; });
    });
    var flush = function(){ outbox.flush(); }; setTimeout(flush, 2500); window.addEventListener('online', flush);
    return outbox;
  }
  var fontsDone = {};
  function fonts(F){
    FP.usedFonts(F).forEach(function(n){ if(fontsDone[n] || (F.fonts||[]).some(function(x){ return x.name === n; })) return; fontsDone[n] = 1; var u = FP.fontLink(n); if(!u) return; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = u; document.head.appendChild(l); });
    if((F.fonts||[]).length){ var st = document.createElement('style'); st.textContent = FP.fontFaceCss(F.fonts); document.head.appendChild(st); }
  }
  /* Funnel in einen abgeschirmten Bereich (Shadow DOM) setzen */
  function mountInto(target, F, slug, C, extra){
    var root = target.attachShadow ? target.attachShadow({mode:'open'}) : target;
    var bg = FP.baseBg(F);
    root.innerHTML = '<style>:host{all:initial;display:block}' + CSS + '.tt-wrap{background:' + bg + ';border-radius:' + (extra.radius || 0) + 'px;overflow:hidden}</style><div class="tt-wrap"><div class="tt-fp"></div></div>';
    var el = root.querySelector('.tt-fp');
    var S = F.settings || {};
    /* Auswertung wie im Live-Funnel: Besuchs-ID nur für diesen Aufruf, Klicks, Gerät und Quelle */
    var SID = Math.random().toString(36).slice(2, 12), V2 = true;
    var dev = /iPad|Tablet/i.test(navigator.userAgent) ? 'Tablet' : /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'Handy' : 'Desktop';
    var src = (function(){ try{ var q = new URLSearchParams(location.search); return q.get('utm_source') || (q.get('fbclid') ? 'facebook' : q.get('gclid') ? 'google' : '') || location.hostname.replace(/^www\./, ''); }catch(e){ return 'website'; } })();
    var OWN = FP.ownDevice(new URLSearchParams(location.search)).on; /* eigenes Gerät: Besuche nicht mitzählen */
    var track = function(type, d){
      if(OWN) return;
      var old = function(){ if(type === 'view' || type === 'start' || type === 'page') rpc(C, 'track_event', {p_slug:slug, p_type:type, p_page:d.pageId || null}); };
      if(!V2 || !C.supabaseUrl) return old();
      var meta = FP.eventMeta(type, d, dev + '|' + String(src).slice(0, 60));
      var h = {'Content-Type':'application/json', apikey:C.supabaseAnonKey}; if(/^eyJ/.test(C.supabaseAnonKey || '')) h.Authorization = 'Bearer ' + C.supabaseAnonKey;
      fetch(C.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/track_event', {method:'POST', headers:h, body:JSON.stringify({p_slug:slug, p_type:type, p_page:d.pageId || null, p_meta:meta, p_sid:SID})})
        .then(function(r){ if(!r.ok){ V2 = false; old(); } }).catch(function(){});
    };
    var PLACE = FP.placeFor(F, BASE);
    FP.mount(el, F, {live:true, ask:FP.chatAsk(C.supabaseUrl, C.supabaseAnonKey, slug), upload:FP.fileUp(C.supabaseUrl, C.supabaseAnonKey, slug), mailCheck:FP.mailAsk(C.supabaseUrl, C.supabaseAnonKey), onClose:extra.onClose, inline:!extra.scrollEl, scrollEl:extra.scrollEl, scrollOffset:extra.offset,
      onEvent:function(type, d){
        d = d || {};
        if(type === 'start' || (type === 'page' && d.index > 0)) PLACE.ask();
        if(window.fbq && FP.allowed(F, 'mkt')){ var pg = (F.pages || []).filter(function(p){ return p.id === d.pageId; })[0];
          if(type === 'start') window.fbq('trackCustom', 'FunnelStart', {funnel:F.name});
          else if(type === 'page' && d.index > 0) window.fbq('trackCustom', 'FunnelStep', {funnel:F.name, step:d.index + 1, page:pg ? pg.name : ''});
          else if(type === 'click') window.fbq('trackCustom', 'FunnelClick', {funnel:F.name, label:d.label || '', url:d.url || ''}); }
        track(type === 'complete' ? 'lead' : type, d);
      },
      onSubmit:function(lead){
        lead.utm = Q; lead.src = String(src).slice(0, 60); lead.page = location.href; lead.embed = true; lead.userAgent = navigator.userAgent.slice(0, 300); if(PLACE.get()) lead.geo = PLACE.get();
        /* Einwilligung und Meta-Kennungen vor dem Absenden anhängen, sonst fehlen sie im gespeicherten Lead */
        if(FP.consentOn(F)) lead.consent = FP.getConsent(F);
        var eid = FP.metaLead(F, lead, Q);
        var ob = getOutbox(C), sent = ob ? ob.submit(slug, lead) : rpc(C, 'submit_lead', {p_slug:slug, p_lead:lead});
        if(lead.onepage) lead.onepage.data.source.page.slug = '/' + slug;
        if(S.webhook){ try{ fetch(S.webhook, {method:'POST', headers:{'Content-Type':'text/plain;charset=UTF-8'}, body:JSON.stringify(lead.onepage || {type:'lead', funnelId:F.id, funnel:F.name, ts:new Date().toISOString(), lead:lead})}).catch(function(){}); }catch(e){} }
        /* Tracking der Website nur mit Einwilligung (wenn das Cookie-Banner des Funnels aktiv ist) */
        if(FP.allowed(F, 'mkt')) FP.fbLead(eid, {value:lead.total || 0, currency:S.currency || 'EUR'}, F);
        if(window.dataLayer && FP.allowed(F, 'perf')) window.dataLayer.push({event:'taptell_lead', funnel:F.name, value:lead.total || 0});
        var check = ob && FP.needsPhoneCheck(F, lead) ? sent.then(function(ok){ return ok && FP.phoneCheck(el, FP.phoneAsk(C.supabaseUrl, C.supabaseAnonKey), sent.cid); }) : null;
        if(S.redirect){ var t0 = Date.now(), left = false, leave = function(){ if(left) return; left = true; location.href = S.redirect; };
          setTimeout(function(){ if(!document.querySelector('.fp-sms')) leave(); }, 5000); sent.then(function(){ (check || Promise.resolve()).then(function(){ setTimeout(leave, Math.max(0, 1500 - (Date.now() - t0))); }); }); }
      }});
  }
  /* Popup: Button auf der Seite, Funnel im Fenster bzw. Vollbild auf dem Handy */
  function popup(box, F, slug, C){
    var t = F.theme || {}, label = box.getAttribute('data-label') || 'Jetzt starten';
    var host = box.attachShadow ? box.attachShadow({mode:'open'}) : box;
    host.innerHTML = '<style>:host{all:initial;display:inline-block}button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:8px;padding:14px 22px;border-radius:' + (t.btnRadius != null ? t.btnRadius : 12) + 'px;background:' + (t.primary || '#111') + ';color:' + (t.primaryText || '#fff') + ';font:600 16px/1.2 system-ui,sans-serif;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform 160ms cubic-bezier(.23,1,.32,1)}button:active{transform:scale(.97)}button:focus-visible{outline:2px solid ' + (t.primary || '#111') + ';outline-offset:3px}</style><button type="button"></button>';
    var b = host.querySelector('button'); b.textContent = label;
    b.addEventListener('click', function(){
      var ov = document.createElement('div'); ov.setAttribute('data-taptell-overlay', '');
      document.body.appendChild(ov);
      var sh = ov.attachShadow({mode:'open'}), prevOverflow = document.documentElement.style.overflow;
      sh.innerHTML = '<style>:host{all:initial}.bg{position:fixed;inset:0;z-index:2147483646;background:rgba(9,9,11,.5);display:flex;align-items:center;justify-content:center;padding:24px;opacity:0;transition:opacity 200ms ease}.bg.on{opacity:1}'
        + '.sheet{position:relative;width:min(560px,100%);height:min(860px,100%);border-radius:20px;overflow:hidden;background:' + (t.bg || '#fff') + ';box-shadow:0 30px 80px -20px rgba(0,0,0,.5);transform:translateY(16px) scale(.98);transition:transform 260ms cubic-bezier(.23,1,.32,1)}.bg.on .sheet{transform:none}'
        + '.scr{position:absolute;inset:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.x{all:unset;position:absolute;top:12px;right:12px;z-index:5;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:rgba(0,0,0,.06);color:#111;cursor:pointer;font:500 20px/1 system-ui}'
        + '@media (max-width:640px){.bg{padding:0}.sheet{width:100%;height:100%;border-radius:0}}@media (prefers-reduced-motion:reduce){.sheet{transition:none;transform:none}}</style>'
        + '<div class="bg"><div class="sheet" role="dialog" aria-modal="true" aria-label="' + String(F.name).replace(/"/g,'') + '"><button class="x" aria-label="Schließen"'+(FP.isDlg(F) ? ' style="display:none"' : '')+'>×</button><div class="scr"><div class="slot"></div></div></div></div>';
      var bgEl = sh.querySelector('.bg'), scr = sh.querySelector('.scr'), slot = sh.querySelector('.slot');
      var close = function(){ bgEl.classList.remove('on'); document.documentElement.style.overflow = prevOverflow; document.removeEventListener('keydown', onk); setTimeout(function(){ ov.remove(); }, 200); };
      var onk = function(e){ if(e.key === 'Escape') close(); };
      sh.querySelector('.x').onclick = close;
      bgEl.addEventListener('click', function(e){ if(e.target === bgEl) close(); });
      document.addEventListener('keydown', onk);
      document.documentElement.style.overflow = 'hidden';
      mountInto(slot, F, slug, C, {scrollEl:scr, onClose:FP.isDlg(F) ? close : null});
      requestAnimationFrame(function(){ bgEl.classList.add('on'); });
    });
  }
  /* Chat unten in der Ecke: öffnet sich beim Besuch von selbst. Einmal geschlossen, bleibt er für diesen Besuch zu. */
  function chat(box, F, slug, C){
    var t = F.theme || {}, dlg = FP.isDlg(F), ac = dlg ? FP.dlgCol(t, 'ac') : t.primary || '#111', ink = FP.inkOn(ac), left = box.getAttribute('data-side') === 'left', label = box.getAttribute('data-label') || '';
    var host = document.createElement('div'); host.setAttribute('data-taptell-chat', ''); document.body.appendChild(host);
    var sh = host.attachShadow({mode:'open'}), KEY = 'tt-chat-' + slug, mounted = false, on = false, s = left ? 'left' : 'right';
    sh.innerHTML = '<style>:host{all:initial}*{box-sizing:border-box}.w{position:fixed;z-index:2147483000;' + s + ':20px;bottom:calc(20px + env(safe-area-inset-bottom,0px));font-family:system-ui,sans-serif}'
      + '.b{all:unset;box-sizing:border-box;position:relative;display:flex;align-items:center;gap:10px;height:60px;min-width:60px;justify-content:center;padding:' + (label ? '0 20px 0 18px' : '0') + ';border-radius:30px;background:' + ac + ';color:' + ink + ';font:600 15px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 14px 34px -12px rgba(30,16,50,.55);-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform 160ms cubic-bezier(.23,1,.32,1)}.b:active{transform:scale(.97)}.b:focus-visible{outline:2px solid ' + ac + ';outline-offset:3px}.b svg{width:26px;height:26px}'
      + '.p{position:absolute;' + s + ':0;bottom:0;width:400px;height:min(680px,calc(100vh - 40px));border-radius:32px;overflow:hidden;background:' + FP.baseBg(F) + ';box-shadow:0 30px 80px -24px rgba(30,16,50,.5),0 0 0 1px rgba(30,16,50,.06);transform-origin:calc(' + (left ? '0% + 30px' : '100% - 30px') + ') calc(100% - 30px);transform:scale(.94) translateY(10px);opacity:0;visibility:hidden;transition:transform 260ms cubic-bezier(.23,1,.32,1),opacity 180ms ease,visibility 0s 260ms}'
      + '.w.on .p{transform:none;opacity:1;visibility:visible;transition-delay:0s}.w.on .b{visibility:hidden}.s{position:absolute;inset:0;overflow:hidden}'
      + '@media (max-width:520px){.w.on{left:0;right:0;bottom:0}.p{left:0;right:0;width:auto;height:min(82vh,82dvh);border-radius:28px 28px 0 0;transform-origin:50% 100%;transform:translateY(100%);opacity:1;transition:transform 420ms cubic-bezier(.32,.72,0,1),visibility 0s 420ms}.w:not(.on) .p{display:none}}'
      + '@media (prefers-reduced-motion:reduce){.p{transform:none!important;transition:opacity 180ms ease}.b{transition:none}}</style>'
      + '<div class="w"><div class="p" role="dialog" aria-label="Chat" inert><div class="s"><div class="slot"></div></div></div><button class="b" aria-label="' + (label ? '' : 'Chat öffnen') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.500a7.500 7.500 0 0 1-11 6.600L4 19.500l1.400-4.600A7.500 7.500 0 1 1 20 11.500z"/></svg><span></span></button></div>';
    var w = sh.querySelector('.w'), p = sh.querySelector('.p'), b = sh.querySelector('.b'), sp = b.querySelector('span');
    if(label){ sp.textContent = label; b.removeAttribute('aria-label'); } else sp.remove();
    var remember = function(v){ try{ sessionStorage.setItem(KEY, v); }catch(e){} };
    var close = function(){ on = false; w.classList.remove('on'); p.setAttribute('inert', ''); remember('zu'); b.focus({preventScroll:true}); };
    var open = function(){
      if(on) return; on = true; p.removeAttribute('inert'); w.classList.add('on');
      if(!mounted){ mounted = true; mountInto(sh.querySelector('.slot'), F, slug, C, {scrollEl:sh.querySelector('.s'), onClose:dlg ? close : null}); }
    };
    b.addEventListener('click', function(){ remember('auf'); open(); });
    host.addEventListener('keydown', function(e){ if(e.key === 'Escape' && on) close(); });
    var was = ''; try{ was = sessionStorage.getItem(KEY) || ''; }catch(e){}
    if(box.getAttribute('data-open') !== 'click' && was !== 'zu') setTimeout(open, Math.max(0, +(box.getAttribute('data-delay') || 1)) * 1000);
  }
  /* iFrame mit automatischer Höhe (der Funnel meldet seine Höhe per postMessage) */
  function iframe(box, slug){
    var f = document.createElement('iframe');
    f.src = BASE + encodeURIComponent(slug) + '?embed=1' + (location.search ? '&' + location.search.slice(1) : '');
    f.title = 'Funnel'; f.loading = 'lazy'; f.allow = 'clipboard-write';
    f.style.cssText = 'display:block;width:100%;height:640px;border:0;background:transparent;transition:height 200ms ease';
    box.appendChild(f);
    window.addEventListener('message', function(e){ if(e.source === f.contentWindow && e.data && e.data.taptell === 'height') f.style.height = Math.ceil(e.data.h) + 'px'; });
  }

  function init(C){
    getOutbox(C);
    [].slice.call(document.querySelectorAll('[data-taptell]:not([data-tt-ready])')).forEach(function(box){
      box.setAttribute('data-tt-ready', '');
      var slug = box.getAttribute('data-taptell'), mode = box.getAttribute('data-mode') || 'inline', mw = +box.getAttribute('data-max-width') || 0;
      if(mw){ box.style.maxWidth = mw + 'px'; box.style.marginLeft = 'auto'; box.style.marginRight = 'auto'; }
      if(mode === 'iframe') return iframe(box, slug);
      /* window.TapTellData[slug]: Funnel-Daten direkt von der Seite (Tests, Vorschau) */
      var local = window.TapTellData && window.TapTellData[slug];
      if(!local && !C.supabaseUrl) return;
      (local ? Promise.resolve(local) : rpc(C, 'get_public_funnel', {p_slug:slug})).then(function(F){
        if(!F){ return; }
        fonts(F);
        if(mode === 'popup') popup(box, F, slug, C);
        else if(mode === 'chat') chat(box, F, slug, C);
        else mountInto(box, F, slug, C, {offset:+box.getAttribute('data-offset') || 16, radius:+box.getAttribute('data-radius') || 0});
      });
    });
  }
  var go = function(){ config().then(init); };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  window.TapTell = {refresh:go};
})();
