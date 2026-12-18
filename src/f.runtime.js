(function(){
  var C = window.FS_CONFIG || {}, el = document.getElementById('funnel');
  var qs = new URLSearchParams(location.search);
  /* Link-Formen: taptell.de/funnelname · taptell.de/f/funnelname · f.html?s=funnelname */
  var slug = qs.get('s') || (location.pathname.match(/\/f\/([^\/?#]+)/) || [])[1] || (location.pathname.match(/^\/([a-z0-9][a-z0-9-]*)\/?$/) || [])[1];
  /* Eigene Domain eines Kunden: nur der Funnel dieser Domain, Pfad und ?s= zählen dort nicht */
  var ownHost = /(^|\.)taptell\.de$|\.vercel\.app$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
  if(!ownHost) slug = window.__TT_SLUG || null;
  /* Eingebettet als iFrame: Höhe an die Website melden, damit kein innerer Scrollbalken entsteht */
  if(qs.get('embed') === '1' || window.parent !== window){
    document.documentElement.classList.add('tt-embed');
    var post = function(){ try{ window.parent.postMessage({taptell:'height', h:document.documentElement.scrollHeight}, '*'); }catch(e){} };
    if(window.ResizeObserver) new ResizeObserver(post).observe(document.documentElement); window.addEventListener('load', post);
  }
  /* Anfragen erst auf dem Gerät ablegen, dann senden; Offenes von früheren Besuchen nachreichen */
  var outbox = FP.outbox && C.supabaseUrl ? FP.outbox(function(s, lead, keep){
    return sb.rpc('submit_lead', {p_slug:s, p_lead:lead}, keep).then(function(r){ return {ok:!r.error, status:typeof r.error === 'number' ? r.error : 0}; });
  }) : null;
  if(outbox){ var flush = function(){ outbox.flush(); }; setTimeout(flush, 2500); window.addEventListener('online', flush); }
  /* Eigene Funnel-Seite (nicht als iFrame eingebettet): darf auf dem Desktop größer werden (player.css) */
  if(!document.documentElement.classList.contains('tt-embed')) document.documentElement.classList.add('tt-live');
  var msg = function(t){ el.innerHTML = '<div class="tt-msg">' + t + '</div>'; };
  if(!C.supabaseUrl){ msg('Dieser Funnel ist nicht verfügbar.'); return; }
  /* Schlanker Ersatz für supabase-js: nur die vier öffentlichen RPCs, direkt per fetch.
     Spart eine fremde, blockierende Bibliothek (~215 KB) auf dem Weg zum ersten Bild. */
  var sb = {rpc:function(name, body, keep){
    var json = JSON.stringify(body || {});
    /* keepalive: Anfrage überlebt das Schließen der Seite (Browser erlauben dafür höchstens 64 KB) */
    return fetch(C.supabaseUrl + '/rest/v1/rpc/' + name, {method:'POST', keepalive:name === 'track_event' || (!!keep && json.length < 60000), headers:{apikey:C.supabaseAnonKey, 'Content-Type':'application/json'}, body:json})
      .then(function(r){ return r.text().then(function(t){ if(!r.ok) return {error:r.status}; try{ return {data:t ? JSON.parse(t) : null}; }catch(e){ return {data:null}; } }); })
      .catch(function(e){ return {error:e}; });
  }};
  /* Vom Server mitgelieferter Funnel (api/f.js): sofort anzeigen, ohne zweite Anfrage */
  var pre = window.__TT_F; if(pre && !slug) slug = window.__TT_SLUG;
  /* Eigene Domain (z. B. konfigurator.firma.de): Funnel über den Hostnamen finden */
  if(!slug){
    sb.rpc('resolve_domain', {p_host:location.hostname}).then(function(r){ if(r.data){ slug = r.data; start(); } else msg('Dieser Funnel ist nicht verfügbar.'); });
    return start;
  }
  start();
  function start(){
  var Q = {}; qs.forEach(function(v, k){ if(/^(utm_|gclid|fbclid|ref)/.test(k)) Q[k] = v; });
  (pre ? Promise.resolve({data:pre}) : sb.rpc('get_public_funnel', {p_slug:slug})).then(function(r){
    if(r.error || !r.data){ msg('Dieser Funnel ist nicht verfügbar.'); return; }
    var F = r.data, t = F.theme || {}, S = F.settings || {};
    /* Testmodus über den Testlink: nichts zählen, nichts speichern, nichts versenden (kein Pixel, kein Webhook, keine E-Mail) */
    var TEST = !!qs.get('test') && qs.get('test') === FP.testKey(F.id);
    if(TEST){ document.documentElement.classList.add('tt-test'); var tb = document.createElement('div'); tb.className = 'tt-testbar'; tb.setAttribute('role', 'status'); tb.textContent = 'Testmodus · nichts wird gezählt, gespeichert oder versendet'; document.body.appendChild(tb); }
    /* Eigenes Gerät: keine Besuche und kein Pixel, Anfragen laufen normal */
    var OWN = FP.ownDevice(qs), QUIET = TEST || OWN.on;
    if(OWN.asked && !TEST){ var ob = document.createElement('div'); ob.className = 'tt-testbar'; ob.setAttribute('role', 'status'); ob.textContent = OWN.on ? 'Dieses Gerät wird ab jetzt nicht mehr mitgezählt' : 'Dieses Gerät wird wieder mitgezählt'; document.documentElement.classList.add('tt-test'); document.body.appendChild(ob); }
    document.title = F.name; document.body.style.background = FP.baseBg(F);
    var mt = document.querySelector('meta[name=theme-color]'); if(mt) mt.content = FP.baseBg(F);
    FP.usedFonts(F).forEach(function(n){ var u = FP.fontLink(n); if(u && !(F.fonts || []).some(function(x){ return x.name === n; })){ var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = u; document.head.appendChild(l); } });
    if((F.fonts || []).length){ var st = document.createElement('style'); st.textContent = FP.fontFaceCss(F.fonts); document.head.appendChild(st); }
    /* Meta-Pixel erst nach Einwilligung in Marketing. Mit Pixel-ID ist das Cookie-Banner immer aktiv (FP.consentOn). */
    var initPixel = function(){ if(QUIET || !S.pixel || window.fbq) return; !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js'); fbq('init', String(S.pixel).replace(/\D/g,'')); fbq('track','PageView'); };
    if(!FP.consentOn(F)) initPixel();
    /* Auswertung: zufällige Besuchs-ID nur für diesen Seitenaufruf (kein Cookie, nichts gespeichert),
       damit Absprünge und Verweildauer pro Seite messbar sind. Ohne tracking.sql fällt es auf die alte Zählung zurück. */
    var SID = Math.random().toString(36).slice(2, 12), V2 = true;
    var dev = /iPad|Tablet/i.test(navigator.userAgent) ? 'Tablet' : /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'Handy' : 'Desktop';
    var src = Q.utm_source || (Q.fbclid ? 'facebook' : Q.gclid ? 'google' : '') || (document.referrer ? (function(){ try{ return new URL(document.referrer).hostname.replace(/^www\./, ''); }catch(e){ return ''; } })() : '') || 'direkt';
    var oldTrack = function(type, d){ if(type === 'view' || type === 'start' || type === 'page') sb.rpc('track_event', {p_slug:slug, p_type:type, p_page:d.pageId || null}).then(function(){}); };
    var track = function(type, d){
      if(QUIET) return;
      var meta = FP.eventMeta(type, d, dev + '|' + String(src).replace(/\|/g, '').slice(0, 60) + (Q.ref ? '|' + String(Q.ref).replace(/\|/g, '').slice(0, 40) : ''));
      if(!V2) return oldTrack(type, d);
      sb.rpc('track_event', {p_slug:slug, p_type:type, p_page:d.pageId || null, p_meta:meta, p_sid:SID}).then(function(r){ if(r.error){ V2 = false; oldTrack(type, d); } });
    };
    /* Bilder der späteren Schritte im Leerlauf vorladen, damit beim Weiterklicken nichts nachlädt */
    var warm = function(){ var seen = {}, js = JSON.stringify((F.pages || []).filter(function(p){ return !p.hidden; }).slice(1)); /* erste Seite lädt ohnehin */ (js.match(/(?:https?:\/\/|\/assets\/)[^"\\\s)]+?(?:\.(?:jpe?g|png|webp|avif|gif)|[?&]img=[0-9a-f]{16}\.[a-z]+)(?=["\\\s)])/gi) || []).slice(0, 40).forEach(function(u){ if(seen[u]) return; seen[u] = 1; var i = new Image(); i.decoding = 'async'; i.src = FP.io(u, 640); }); };
    var idle = function(){ (window.requestIdleCallback || function(cb){ setTimeout(cb, 1200); })(warm, {timeout:3000}); };
    if(document.readyState === 'complete') idle(); else window.addEventListener('load', idle);
    var PLACE = FP.placeFor(F, '/');
    FP.mount(el, F, {live:true, history:true, ask:TEST ? null : FP.chatAsk(C.supabaseUrl, C.supabaseAnonKey, slug), upload:TEST ? null : FP.fileUp(C.supabaseUrl, C.supabaseAnonKey, slug), mailCheck:TEST ? null : FP.mailAsk(C.supabaseUrl, C.supabaseAnonKey),
      onConsent:function(v){ if(v && v.mkt){ if(window.fbq) fbq('consent', 'grant'); else initPixel(); } else if(window.fbq){ fbq('consent', 'revoke'); FP.dropFb(); } },
      onEvent:function(type, d){
        d = d || {};
        if(!TEST && (type === 'start' || (type === 'page' && d.index > 0))) PLACE.ask();
        /* Meta Pixel: Start, jeder Schritt und Klicks als eigene Events (Lead kommt beim Absenden) */
        if(!QUIET && window.fbq && FP.allowed(F, 'mkt')){ var pg = (F.pages || []).filter(function(p){ return p.id === d.pageId; })[0];
          if(type === 'start') fbq('trackCustom', 'FunnelStart', {funnel:F.name});
          else if(type === 'page' && d.index > 0) fbq('trackCustom', 'FunnelStep', {funnel:F.name, step:d.index + 1, page:pg ? pg.name : ''});
          else if(type === 'click') fbq('trackCustom', 'FunnelClick', {funnel:F.name, label:d.label || '', url:d.url || ''}); }
        track(type === 'complete' ? 'lead' : type, d);
      },
      onSubmit:function(lead){
        if(TEST){ /* Danke-Seite und Weiterleitung wie echt, aber ohne Anfrage */
          if(S.redirect) setTimeout(function(){ location.href = S.redirect; }, 1500);
          return;
        }
        lead.utm = Q; lead.src = String(src).slice(0, 60); lead.page = location.href; lead.userAgent = navigator.userAgent.slice(0, 300); if(PLACE.get()) lead.geo = PLACE.get();
        if(FP.consentOn(F)) lead.consent = FP.getConsent(F);
        var eid = QUIET ? '' : FP.metaLead(F, lead, Q);
        var sent = outbox ? outbox.submit(slug, lead) : sb.rpc('submit_lead', {p_slug:slug, p_lead:lead});
        if(lead.onepage) lead.onepage.data.source.page.slug = '/' + slug;
        /* text/plain: einfacher Request ohne CORS-Vorabprüfung, der Inhalt ist trotzdem JSON */
        if(S.webhook){ try{ fetch(S.webhook, {method:'POST', headers:{'Content-Type':'text/plain;charset=UTF-8'}, body:JSON.stringify(lead.onepage || {type:'lead', funnelId:F.id, funnel:F.name, ts:new Date().toISOString(), lead:lead})}).catch(function(){}); }catch(e){} }
        FP.fbLead(eid, {value:lead.total || 0, currency:S.currency || 'EUR'}, F);
        /* TapTell Leads: Nummer per Code bestätigen, sobald die Anfrage gespeichert ist */
        var check = outbox && FP.needsPhoneCheck(F, lead) ? sent.then(function(ok){ return ok && FP.phoneCheck(document.body, FP.phoneAsk(C.supabaseUrl, C.supabaseAnonKey), sent.cid); }) : null;
        /* Weiterleitung erst, wenn die Anfrage angekommen ist (höchstens 5 s warten, sie bleibt sonst im Speicher) */
        if(S.redirect){ var t0 = Date.now(), left = false, leave = function(){ if(left) return; left = true; location.href = S.redirect; };
          setTimeout(function(){ if(!document.querySelector('.fp-sms')) leave(); }, 5000); sent.then(function(){ (check || Promise.resolve()).then(function(){ setTimeout(leave, Math.max(0, 1500 - (Date.now() - t0))); }); }); }
      }});
  });
  }
})();
