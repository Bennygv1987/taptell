/* ================= Mediathek =================
   Eine Oberfläche für zwei Orte: eigene Seite (#media, nur Admin) und Auswahlfenster im Editor (mediaModal).
   Bilder laden beim Scrollen nach, es gibt keine Seitenknöpfe. Hochladen per Knopf oder Hineinziehen, auch mehrere auf einmal.
   Der Stand der Seite (ML_PAGE) bleibt beim Neuzeichnen erhalten. Vorschaubilder kommen klein aus dem Bild-CDN. */
var ML_SIZE = 36, ML_PAGE = null, ML_IDEAS = ['Holztisch', 'Handwerk', 'Terrasse', 'Küche', 'Solar', 'Team', 'Garten', 'Werkstatt'];
function mediaServer(){ return REMOTE ? sb : null; }
/* Neue Bilder als Datei ablegen statt eingebettet (siehe liftSrc) */
(function(){ var store = TTMedia.storeImage; TTMedia.storeImage = async function(server, name, src){ return store(server, name, server ? await liftSrc(src) : src); }; })();
function libraryButton(){ return '<button type="button" class="btn sm" data-media-pick>'+I('images',13)+'Mediathek</button>'; }
function mlNew(select){ return {select:select || null, tab:'lib', q:'', use:'', rows:[], end:false, busy:false, err:'', seq:0, ups:[], sq:'', sor:'', spage:0, stotal:0, shits:[], sbusy:false, serr:'', sseq:0}; }
/* In welchen Funnels steckt ein Bild? Sucht in Entwurf und Live-Stand, dazu die Kundenbilder */
function mediaUse(){
  var hay = db.funnels.map(function(f){ return {f:f, s:JSON.stringify([f.theme, f.pages, f.settings, f.published])}; }), cl = (db.clients || []).map(function(c){ return {c:c, s:c.logo || ''}; });
  return function(src){ return {fs:hay.filter(function(h){ return h.s.indexOf(src) >= 0; }).map(function(h){ return h.f; }), cs:cl.filter(function(h){ return h.s === src; }).map(function(h){ return h.c; })}; };
}
function mediaName(n){ return String(n || '').replace(/\.(jpe?g|png|webp|gif|svg|avif|heic)$/i, '') || 'Ohne Namen'; }
function mlTools(M){
  var lib = M.tab === 'lib', seg = lib ? [['', 'Alle'], ['no', 'Unbenutzt']] : [['', 'Alle'], ['horizontal', 'Quer'], ['vertical', 'Hoch']], cur = lib ? M.use : M.sor;
  return '<div class="mdt-bar"><div class="seg" role="tablist" aria-label="Quelle">'+[['lib', 'Meine Bilder', 'images'], ['stock', 'Stockfotos', 'search']].map(function(t){ return '<button type="button" role="tab" class="'+(M.tab === t[0] ? 'on' : '')+'" aria-selected="'+(M.tab === t[0])+'" data-mdtab="'+t[0]+'">'+I(t[2], 13)+t[1]+'</button>'; }).join('')+'</div>'
    + '<label class="search">'+I('search')+'<input type="search" data-mdq value="'+esc(lib ? M.q : M.sq)+'" placeholder="'+(lib ? 'Bilder durchsuchen …' : 'Motiv suchen, z. B. Holztisch')+'" aria-label="'+(lib ? 'Bilder durchsuchen' : 'Stockfotos suchen')+'" enterkeyhint="search" autocomplete="off"></label>'
    + '<div class="seg" role="group" aria-label="'+(lib ? 'Verwendung' : 'Format')+'">'+seg.map(function(o){ return '<button type="button" class="'+(o[0] === cur ? 'on' : '')+'" aria-pressed="'+(o[0] === cur)+'" data-mdf="'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</div>'
    + (M.select ? '<label class="btn mdt-up">'+I('upload', 14)+'Hochladen<input type="file" accept="image/*" multiple data-mdfile></label>' : '')+'</div>';
}
function mlTile(o){
  return '<button type="button" class="mdt" '+o.attr+' aria-label="'+esc(o.label)+'"><span class="mdt-p"><img loading="lazy" decoding="async" '+o.img+' alt=""></span><span class="mdt-c">'+esc(o.cap)+'</span></button>';
}
function mlRow(M, r){ return mlTile({attr:'data-mdi="'+esc(r.id)+'"', label:mediaName(r.name)+(M.select ? ' verwenden' : ' ansehen'), cap:mediaName(r.name), img:FP.ioImg(r.src, '(max-width:640px) 46vw, 240px', 640)}); }
function mlStock(M, h, i){ return mlTile({attr:'data-mds="'+i+'"', label:(h.tags || 'Foto')+(M.select ? ' verwenden' : ' übernehmen'), cap:h.user ? 'Foto: '+h.user : h.tags || '', img:'src="'+esc(h.thumb)+'"'}); }
function mlSkel(n){ return Array(n + 1).join('<span class="mdt sk" aria-hidden="true"><span class="mdt-p"></span></span>'); }
function mlMount(el, M, close){
  var grid = el.querySelector('.mdg'), foot = el.querySelector('.mdf'), inTile = function(id){ return grid.querySelector('[data-mdi="'+id+'"]'); }, used = null, timer = null, io = null;
  /* Wird die Seite neu gezeichnet, während etwas lädt, übernimmt die neue Ansicht das Ergebnis (M.ui) */
  var alive = function(){ return el.isConnected; }, pass = function(){ if(M.ui && M.ui !== me && M.ui.alive()){ M.ui.paint(); M.ui.next(); } }, me = M.ui = {alive:alive, paint:function(){ paint(); }, next:function(){ next(); }};
  var scroller = (function(){ for(var n = el; n; n = n.parentElement) if(/auto|scroll/.test(getComputedStyle(n).overflowY)) return n; return null; })();
  /* Kleine und breite Bilder (Logos, Freisteller) ganz zeigen, Fotos füllen die Kachel */
  var loaded = function(im){ var r = im.naturalWidth / (im.naturalHeight || 1); im.closest('.mdt').classList.toggle('fit', r > 2.1 || r < .5 || /\.png(\?|&|$)/i.test(im.dataset.o || im.src) || /^data:image\/(png|svg)/.test(im.src)); im.classList.add('ok'); };
  grid.addEventListener('load', function(e){ if(e.target.tagName === 'IMG') loaded(e.target); }, true);
  grid.addEventListener('error', function(e){ if(e.target.tagName === 'IMG' && !e.target.dataset.o) e.target.closest('.mdt').classList.add('bad'); }, true);
  function shown(rows){ if(!M.use) return rows; used = used || mediaUse(); return rows.filter(function(r){ var u = used(r.src); return !u.fs.length && !u.cs.length; }); }
  function note(){
    var lib = M.tab === 'lib', n = grid.querySelectorAll('.mdt:not(.sk)').length, busy = lib ? M.busy : M.sbusy, err = lib ? M.err : M.serr, t = '';
    if(err) t = '<div class="empty">'+esc(err)+'<br><button type="button" class="btn sm" data-mdretry>Erneut versuchen</button></div>';
    else if(!n && !busy && lib && !M.ups.length) t = '<div class="empty mdt-none">'+I('images', 22)+'<b>'+(M.q ? 'Kein Bild zu „'+esc(M.q)+'“' : M.use ? 'Jedes Bild wird benutzt' : 'Noch keine Bilder')+'</b>'+(M.q ? '' : M.use ? 'Hier stehen Bilder, die in keinem Funnel vorkommen.' : 'Zieh Bilder hier hinein oder lade sie hoch.')+'</div>';
    else if(!lib && !M.sq) t = '<div class="empty mdt-none"><b>Wonach suchst du?</b><span class="mdt-ideas">'+ML_IDEAS.map(function(x){ return '<button type="button" class="chip" data-mdidea="'+x+'">'+x+'</button>'; }).join('')+'</span></div>';
    else if(!lib && !n && !busy) t = '<div class="empty mdt-none"><b>Keine Fotos zu „'+esc(M.sq)+'“</b>Versuch einen allgemeineren Begriff.</div>';
    foot.innerHTML = t + (lib ? '' : '<p class="mdt-cr">Fotos von <a href="https://pixabay.com/de/" target="_blank" rel="noopener">Pixabay</a>, kostenlos nutzbar, auch kommerziell. Ein gewähltes Foto wird in deine Mediathek kopiert.</p>');
    grid.setAttribute('aria-busy', busy);
  }
  function skel(on){ grid.querySelectorAll('.sk:not(.up)').forEach(function(x){ x.remove(); }); if(on) grid.insertAdjacentHTML('beforeend', mlSkel(M.tab === 'lib' && M.rows.length || M.tab === 'stock' && M.shits.length ? 6 : 12)); }
  function paint(){
    grid.innerHTML = M.tab === 'lib' ? M.ups.map(function(){ return '<span class="mdt sk up"><span class="mdt-p"></span><span class="mdt-c">Wird hochgeladen …</span></span>'; }).join('') + shown(M.rows).map(function(r){ return mlRow(M, r); }).join('') : M.shits.map(function(h, i){ return mlStock(M, h, i); }).join('');
    skel(M.tab === 'lib' ? M.busy : M.sbusy); note();
  }
  function near(){ var e = el.querySelector('.mdend').getBoundingClientRect(), b = scroller ? scroller.getBoundingClientRect().bottom : innerHeight; return e.top < b + 700; }
  function next(){ if(!alive() || !near()) return; if(M.tab === 'lib') more(); else stock(); }
  async function more(){
    if(M.busy || M.end || M.err) return;
    var seq = M.seq; M.busy = true; skel(true); note();
    try{
      var got = await TTMedia.list(mediaServer(), db, M.rows.length, ML_SIZE, M.q); if(seq !== M.seq) return;
      M.end = got.length < ML_SIZE; var have = {}; M.rows.forEach(function(r){ have[r.id] = 1; }); got = got.filter(function(r){ return !have[r.id]; });
      M.rows = M.rows.concat(got); M.busy = false; if(!alive()) return pass(); if(M.tab !== 'lib') return;
      skel(false); grid.insertAdjacentHTML('beforeend', shown(got).map(function(r){ return mlRow(M, r); }).join('')); note(); next();
    }catch(e){ if(seq !== M.seq) return; M.busy = false; M.err = 'Die Bilder konnten nicht geladen werden: ' + (e.message || e); if(!alive()) return pass(); skel(false); note(); }
  }
  async function stock(){
    if(M.sbusy || M.serr || !M.sq || (M.spage && (M.shits.length >= M.stotal || M.spage >= 20))) return;
    var seq = M.sseq; M.sbusy = true; skel(true); note();
    try{
      var r = await fetch('/api/stock?q='+encodeURIComponent(M.sq)+'&page='+(M.spage + 1)+(M.sor ? '&orientation='+M.sor : '')), d = await r.json().catch(function(){ return {error:'Stockfotos gehen nur auf taptell.de, nicht in der lokalen Vorschau.'}; });
      if(seq !== M.sseq) return; if(!r.ok || d.error) throw new Error(d.error || 'Suche fehlgeschlagen.');
      var at = M.shits.length, hits = d.hits || []; M.spage++; M.stotal = hits.length ? d.total || 0 : at; M.shits = M.shits.concat(hits); M.sbusy = false; if(!alive()) return pass(); if(M.tab !== 'stock') return;
      skel(false); grid.insertAdjacentHTML('beforeend', hits.map(function(h, i){ return mlStock(M, h, at + i); }).join('')); note(); next();
    }catch(e){ if(seq !== M.sseq) return; M.sbusy = false; M.serr = e.message || 'Suche fehlgeschlagen.'; if(!alive()) return pass(); skel(false); note(); }
  }
  function fresh(){ if(M.tab === 'lib'){ M.seq++; M.rows = []; M.end = M.busy = false; M.err = ''; } else { M.sseq++; M.shits = []; M.spage = 0; M.stotal = 0; M.sbusy = false; M.serr = ''; } used = null; paint(); next(); }
  function tools(){ el.querySelector('.mdt-tools').innerHTML = mlTools(M); }
  function search(v){ if(M.tab === 'lib'){ if(v === M.q) return; M.q = v; } else { if(v === M.sq || v.length === 1) return; M.sq = v; } fresh(); }
  async function upload(files){
    files = [].filter.call(files || [], function(f){ return /^image\//.test(f.type); }); if(!files.length) return toast('Bitte Bilder auswählen.');
    if(M.tab !== 'lib' || M.q || M.use){ M.tab = 'lib'; M.q = ''; M.use = ''; tools(); M.seq++; M.rows = []; M.end = M.busy = false; M.err = ''; }
    M.ups = M.ups.concat(files); paint(); next();
    var ok = 0, lastSrc = '';
    for(var i = 0; i < files.length; i++){
      try{
        var src = await new Promise(function(res, rej){ readImage(files[i], 1400, res, rej); }), row = await TTMedia.storeImage(mediaServer(), files[i].name, src);
        M.rows = [row].concat(M.rows.filter(function(r){ return r.id !== row.id; })); ok++; lastSrc = row.src;
      }catch(e){ if(e) toast('„'+files[i].name+'“ nicht gespeichert: '+(e.message || e)); }
      M.ups.splice(M.ups.indexOf(files[i]), 1); if(!alive()) pass(); else if(M.tab === 'lib') paint();
    }
    if(M.select && files.length === 1 && ok && alive()){ var pick = M.select; close(); return pick(lastSrc); }
    if(ok) toast(ok === 1 ? 'Bild hochgeladen' : ok+' Bilder hochgeladen');
  }
  async function take(b){
    var h = M.shits[+b.getAttribute('data-mds')]; if(!h || b.classList.contains('busy')) return; b.classList.add('busy');
    try{
      var r = await fetch('/api/stock?dl='+h.id); if(!r.ok){ var d = await r.json().catch(function(){ return {}; }); throw new Error(d.error || 'Foto konnte nicht geladen werden.'); }
      var blob = await r.blob(), name = ((h.tags || '').split(',')[0].trim() || 'Foto') + ' (Pixabay)', src = await new Promise(function(res, rej){ readImage(new File([blob], 'pixabay-'+h.id+'.jpg', {type:blob.type || 'image/jpeg'}), 1400, res, rej); }), row = null;
      try{ row = await TTMedia.storeImage(mediaServer(), name, src); }catch(err){ if(!M.select) throw err; toast('Foto verwendet. Speichern in der Mediathek fehlgeschlagen: '+err.message); }
      b.classList.remove('busy'); if(M.select){ if(!alive()) return; var pick = M.select; close(); return pick(row ? row.src : src); }
      M.rows = [row].concat(M.rows.filter(function(x){ return x.id !== row.id; })); b.classList.add('got'); toast('In deine Mediathek übernommen');
    }catch(e){ b.classList.remove('busy'); toast((e && e.message) || 'Foto konnte nicht geladen werden.'); }
  }
  el.addEventListener('input', function(e){ if(!e.target.matches('[data-mdq]')) return; clearTimeout(timer); var v = e.target.value.trim(); timer = setTimeout(function(){ if(alive()) search(v); }, 350); });
  el.addEventListener('keydown', function(e){ if(e.key === 'Enter' && e.target.matches('[data-mdq]')){ e.preventDefault(); clearTimeout(timer); search(e.target.value.trim()); } });
  el.addEventListener('change', function(e){ if(e.target.matches('[data-mdfile]')){ var fs = [].slice.call(e.target.files); e.target.value = ''; upload(fs); } });
  el.addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b || !el.contains(b)) return;
    if(b.hasAttribute('data-mdtab')){ clearTimeout(timer); M.tab = b.getAttribute('data-mdtab'); tools(); paint(); next(); if(M.tab === 'stock' && matchMedia('(pointer:fine)').matches) el.querySelector('[data-mdq]').focus(); else el.querySelector('[data-mdtab="'+M.tab+'"]').focus(); }
    else if(b.hasAttribute('data-mdf')){ var v = b.getAttribute('data-mdf'); if(M.tab === 'lib'){ if(PUB_PENDING && v) return toast('Die Funnels laden noch, gleich noch mal.'); M.use = v; used = null; tools(); paint(); next(); } else { M.sor = v; tools(); fresh(); } var nb = el.querySelector('[data-mdf="'+v+'"]'); if(nb) nb.focus(); }
    else if(b.hasAttribute('data-mdidea')){ M.sq = b.getAttribute('data-mdidea'); tools(); fresh(); }
    else if(b.hasAttribute('data-mdretry')){ M.err = M.serr = ''; next(); }
    else if(b.hasAttribute('data-mds')) take(b);
    else if(b.hasAttribute('data-mdi')){
      var r = M.rows.filter(function(x){ return x.id === b.getAttribute('data-mdi'); })[0]; if(!r) return;
      if(M.select){ var pick = M.select; close(); pick(r.src); } else mediaView(M, shown(M.rows), r.id, function(id){ paint(); var t = inTile(id); if(t) t.focus({preventScroll:true}); });
    }
  });
  /* Bilder hineinziehen: die ganze Fläche nimmt sie an */
  var depth = 0, zone = el, hasF = function(e){ return e.dataTransfer && [].indexOf.call(e.dataTransfer.types || [], 'Files') >= 0; };
  zone.addEventListener('dragenter', function(e){ if(!hasF(e)) return; e.preventDefault(); depth++; el.classList.add('mdd'); });
  zone.addEventListener('dragover', function(e){ if(hasF(e)){ e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
  zone.addEventListener('dragleave', function(e){ if(hasF(e) && --depth <= 0){ depth = 0; el.classList.remove('mdd'); } });
  zone.addEventListener('drop', function(e){ if(!hasF(e)) return; e.preventDefault(); depth = 0; el.classList.remove('mdd'); upload(e.dataTransfer.files); });
  io = new IntersectionObserver(function(x){ if(!alive()) return io.disconnect(); if(x[x.length - 1].isIntersecting) next(); }, {root:scroller, rootMargin:'700px 0px'}); io.observe(el.querySelector('.mdend'));
  M.upload = upload; tools(); paint(); next();
}
function mlHtml(){ return '<div class="mdt-tools"></div><div class="mdg"></div><div class="mdf" aria-live="polite"></div><div class="mdend" aria-hidden="true"></div><div class="mdt-drop" aria-hidden="true">'+I('upload', 22)+'<b>Loslassen zum Hochladen</b></div>'; }
/* Seite „Mediathek“ */
function viewMedia(){
  return '<div class="page v3 mdp"><div class="ph"><div><h1>Mediathek</h1><p>Alle Bilder für deine Funnels an einem Ort.<span class="mdt-dz"> Zieh neue einfach hier hinein.</span></p></div><div class="sp"></div><label class="btn pri mdt-up">'+I('upload')+'Hochladen<input type="file" accept="image/*" multiple data-mdfile></label></div>'+pgTabs('funnels')+mlHtml()+'</div>';
}
function mediaMount(el){ if(!el) return; ML_PAGE = ML_PAGE || mlNew(); mlMount(el, ML_PAGE); }
/* Auswahlfenster: ein Klick übernimmt das Bild */
function mediaModal(select){
  if(!isAdmin()) return;
  modal({title:'Bild auswählen', size:'wide', body:'<div class="mdw">'+mlHtml()+'</div>', onOpen:function(el, close){ mlMount(el.querySelector('.mdw'), mlNew(select), close); }});
}
/* Ein Bild groß: Name, Maße, Verwendung, mit Pfeilen durchblättern */
function mediaView(M, rows, id, done){
  var use = mediaUse(), cur = id, at = function(){ return rows.findIndex(function(r){ return r.id === cur; }); };
  modal({title:'Bild', size:'wide', body:'<div class="mdv"></div>', onClose:function(){ document.removeEventListener('keydown', key); done(cur); }, onOpen:function(el, close){ box = el.querySelector('.mdv'); shut = close; wire(); draw(); }});
  var box, shut;
  function step(d){ var i = at() + d; if(i < 0 || i >= rows.length) return; cur = rows[i].id; draw(); }
  function key(e){ if(/^(INPUT|TEXTAREA)$/.test(e.target.tagName) || $$('.mbg').length > 1) return; if(e.key === 'ArrowRight') step(1); else if(e.key === 'ArrowLeft') step(-1); }
  function draw(){
    var i = at(), r = rows[i], u = use(r.src), n = u.fs.length + u.cs.length, d = r.added_at ? new Date(r.added_at) : null;
    box.innerHTML = '<div class="mdv-p"><img src="'+esc(r.src)+'" alt="'+esc(mediaName(r.name))+'">'
      + '<button type="button" class="btn ic mdv-a l" data-st="-1" aria-label="Voriges Bild"'+(i ? '' : ' disabled')+'>'+I('left')+'</button><button type="button" class="btn ic mdv-a r" data-st="1" aria-label="Nächstes Bild"'+(i < rows.length - 1 ? '' : ' disabled')+'>'+I('left')+'</button></div>'
      + '<div class="mdv-i"><div class="fld"><label for="mdn">Name</label><input class="inp" id="mdn" maxlength="120" value="'+esc(mediaName(r.name))+'"></div>'
      + '<dl><div><dt>Größe</dt><dd data-dim>–</dd></div>'+(d && d.getFullYear() > 1970 ? '<div><dt>Hinzugefügt</dt><dd>'+d.toLocaleDateString('de-DE')+'</dd></div>' : '')+'</dl>'
      + '<div class="mdv-u"><b>'+(n ? 'Benutzt in' : PUB_PENDING ? 'Verwendung lädt noch' : 'In keinem Funnel benutzt')+'</b>'+u.fs.map(function(f){ return '<button type="button" data-goto="'+esc(f.id)+'">'+I('funnel', 13)+'<span>'+esc(f.name)+'</span></button>'; }).join('')+u.cs.map(function(c){ return '<span>'+I('folder', 13)+'<span>'+esc(c.name)+' (Kundenbild)</span></span>'; }).join('')+'</div>'
      + '<div class="mdv-b"><a class="btn sm" href="'+esc(r.src)+'" download="'+esc(mediaName(r.name))+'">'+I('down', 13)+'Herunterladen</a>'+(/^https?:/.test(r.src) ? '<button type="button" class="btn sm" data-cp>'+I('link', 13)+'Adresse kopieren</button>' : '')+'<button type="button" class="btn sm danger" data-rm>'+I('trash', 13)+'Entfernen</button></div></div>';
    var im = box.querySelector('img'), dim = function(){ var x = box.querySelector('[data-dim]'); if(im.isConnected && im.naturalWidth) x.textContent = im.naturalWidth+' × '+im.naturalHeight+' px'; }; if(im.complete) dim(); else im.onload = dim;
  }
  function wire(){
    document.addEventListener('keydown', key);
    box.addEventListener('change', async function(e){ if(e.target.id !== 'mdn') return; var r = rows[at()], v = e.target.value.trim(), old = r.name; if(!v || v === mediaName(old)){ e.target.value = mediaName(old); return; } r.name = v; try{ await TTMedia.rename(mediaServer(), r.id, v); toast('Name gespeichert'); }catch(x){ r.name = old; toast('Name nicht gespeichert: '+(x.message || x)); } });
    box.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b) return; var r = rows[at()];
      if(b.hasAttribute('data-st')){ var d = b.getAttribute('data-st'); step(+d); var nb = box.querySelector('[data-st="'+d+'"]'); if(nb && !nb.disabled) nb.focus(); }
      else if(b.hasAttribute('data-goto')){ var fid = b.getAttribute('data-goto'); shut(); go('editor', fid); }
      else if(b.hasAttribute('data-cp')) copyText(r.src, 'Adresse kopiert');
      else if(b.hasAttribute('data-rm')) confirmBox('Bild aus der Mediathek entfernen?', '„'+mediaName(r.name)+'“ bleibt in bestehenden Funnels sichtbar.', 'Entfernen', async function(){
        try{ await TTMedia.remove(mediaServer(), r.id); }catch(x){ return toast('Bild konnte nicht entfernt werden: '+(x.message || x)); }
        var i = at(); rows = rows.filter(function(x){ return x.id !== r.id; }); M.rows = M.rows.filter(function(x){ return x.id !== r.id; }); toast('Aus der Mediathek entfernt');
        if(!rows.length) return shut(); cur = rows[Math.min(i, rows.length - 1)].id; draw();
      }, true);
    });
  }
}
