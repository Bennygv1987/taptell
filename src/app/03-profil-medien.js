/* ================= Dashboard-Farbe =================
   Der Admin wählt eine Grundfarbe (app_settings.accent), sie gilt für alle Logins. Lila ist der Standard
   und braucht kein Attribut. Lokal gemerkt, damit beim nächsten Laden nichts aufblitzt (siehe build.py). */
var ACCENTS = [['','Lila (Standard)','#5b3df5'],['#4f46e5','Indigo'],['#2563eb','Blau'],['#0284c7','Himmelblau'],['#0891b2','Petrol'],['#0d9488','Türkis'],['#059669','Smaragd'],['#16a34a','Grün'],['#65a30d','Limette'],['#ca8a04','Senf'],['#ea580c','Orange'],['#e11d48','Rosé'],['#dc2626','Rot'],['#db2777','Pink'],['#c026d3','Magenta'],['#3f3f46','Graphit']];
function accentOk(v){ return ACCENTS.some(function(a){ return a[0] === v; }) ? v : ''; }
function applyAccent(v){
  v = accentOk(v || ''); var r = document.documentElement;
  if(v){ r.setAttribute('data-accent', ''); r.style.setProperty('--bc', v); } else { r.removeAttribute('data-accent'); r.style.removeProperty('--bc'); }
  try{ if(v) localStorage.setItem('tt-accent', v); else localStorage.removeItem('tt-accent'); }catch(e){}
}
function accentCard(){
  var cur = accentOk(db.accent || ''), name = ACCENTS.filter(function(a){ return a[0] === cur; })[0][1];
  return '<div class="card"><div class="ch">'+I('palette')+'<h3>Dashboard-Farbe</h3></div><div class="cb"><p class="hint" style="margin:0 0 14px">Akzentfarbe für Buttons, Auswahl und Diagramme. Gilt für dich und alle Kundenlogins, hell und dunkel.</p>'
    + '<div class="accents" role="radiogroup" aria-label="Dashboard-Farbe">' + ACCENTS.map(function(a){ var on = a[0] === cur; return '<button class="acc-sw'+(on?' on':'')+'" style="--c:'+(a[2]||a[0])+'" data-a="accent" data-v="'+a[0]+'" role="radio" aria-checked="'+on+'" aria-label="'+esc(a[1])+'" title="'+esc(a[1])+'">'+I('check',16)+'</button>'; }).join('') + '</div>'
    + '<div class="acc-cur"><i></i>Aktiv: '+esc(name)+'</div></div></div>';
}
/* Profilbild: mittig quadratisch zuschneiden, 256 px, JPEG – klein genug für die Profilzeile in der Datenbank */
function readAvatar(file, cb, size){
  if(!/^image\//.test(file.type)) return toast('Bitte ein Bild auswählen.');
  var rd = new FileReader();
  rd.onload = function(){ var img = new Image(); img.onload = function(){ var n = size || 256, c = document.createElement('canvas'), m = Math.min(img.width, img.height); c.width = c.height = n; c.getContext('2d').drawImage(img, (img.width-m)/2, (img.height-m)/2, m, m, 0, 0, n, n); cb(c.toDataURL('image/jpeg', .85)); }; img.onerror = function(){ toast('Dieses Bildformat konnte nicht geladen werden.'); }; img.src = rd.result; };
  rd.onerror = function(){ toast('Bild konnte nicht gelesen werden.'); };
  rd.readAsDataURL(file);
}
/* Meine Daten bzw. (als Admin) Daten eines Kundenlogins: Name, Profilbild, beim eigenen Konto auch das Passwort */
function profileModal(target, after){
  var self = target.id === S.user.id, pic = target.avatar || '';
  var big = function(){ return pic ? '<div class="big" style="background-image:url(&quot;'+esc(pic)+'&quot;)"></div>' : '<div class="big">'+avatar(target.name || target.email)+'</div>'; };
  var body = '<div class="prof-pic"><span id="ppv">'+big()+'</span><div><div class="acts"><label class="btn sm">'+I('upload',13)+'Bild hochladen<input type="file" accept="image/*" id="pfile"></label><button class="btn sm ghost" id="pdel"'+(pic?'':' hidden')+'>'+I('trash',13)+'Entfernen</button></div><p class="hint" style="margin:6px 0 0">Wird quadratisch zugeschnitten. Erscheint unten in der Seitenleiste.</p></div></div>'
    + '<div class="fld"><label>Name</label><input class="inp" id="pname" value="'+esc(target.name || '')+'" placeholder="Vor- und Nachname"></div>'
    + '<div class="fld"><label>E-Mail</label><input class="inp" value="'+esc(target.email || '')+'" disabled><p class="hint">Die Anmelde-E-Mail lässt sich hier nicht ändern.</p></div>'
    + (self && !fxSelf() ? '<div class="fld"><label>Stil der Profilbilder</label>'+avPicker(avCtx())+'<p class="hint">Gilt für alle Logins deines Betriebs und für die Mails.</p></div>' : '')
    + (self && !isAdmin() && stageOn() && clientById(myClientId()) ? '<div class="fld"><label>Mitarbeiter</label><button type="button" class="btn sm" data-team>'+I('users', 13)+'Mitarbeiter verwalten</button><p class="hint">Zum Zuweisen von Anfragen, ohne eigenen Login.</p></div>' : '')
    + (self && !isAdmin() && offerConf(clientById(myClientId())).on ? '<div class="fld"><label>E-Mail und Angebot</label><button type="button" class="btn sm" data-ofsetup>'+I('edit', 13)+'Vorlagen anpassen</button><p class="hint">Deine Texte und dein Angebot für jede neue Anfrage.</p></div>' : '')
    + (self && !fxSelf() ? '<div class="fld"><label>Darstellung</label>'+fxPanel(fxOwn())+'<p class="hint">Gilt für alle Logins deines Betriebs.</p></div>' : '')
    + (self && realAdmin() && !S.as ? '<div class="fld"><label>Meine weiteren Adressen</label><input class="inp" id="pmails" value="" placeholder="ich@firma.de, privat@mail.de"><p class="hint">Bekommen Automationen wie du: Öffnen markiert dort nichts als gelesen.</p></div>' : '')
    + (self ? '<div class="fld"><label>Neues Passwort</label><input class="inp" id="ppw" type="password" autocomplete="new-password" placeholder="Leer lassen, um es zu behalten"></div>' : '')
    + (self && fxSelf() ? '<p class="hint">Profilbild-Stil, Farben und Effekte stehen in den Einstellungen unter „Aussehen“.</p>' : '');
  modal({title:self ? 'Meine Daten' : (target.name || target.email), sub:self ? (S.user.role === 'admin' ? 'Administrator' : 'Kundenlogin') : 'Login bearbeiten', body:body,
    foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-ok>Speichern</button>',
    onOpen:function(el, close){
      /* Weitere Adressen des Admins liegen im eigenen Profil (nur für Admins lesbar), nicht in den allgemeinen Einstellungen */
      var pm = el.querySelector('#pmails'), fill = function(v){ if(pm){ pm.value = pm.defaultValue = v || ''; } };
      if(pm){ if(REMOTE) sb.from('profiles').select('extra_mails').eq('id', S.user.id).maybeSingle().then(function(r){ if(r.data) fill(r.data.extra_mails); }); else { try{ fill(localStorage.getItem('tt.extraMails')); }catch(x){} } }
      var tb = el.querySelector('[data-team]'); if(tb) tb.onclick = function(){ teamModal(clientById(myClientId()), render); };
      var os = el.querySelector('[data-ofsetup]'); if(os) os.onclick = function(){ offerSetup(clientById(myClientId()), {}); };
      var del = el.querySelector('#pdel'), redraw = function(){ el.querySelector('#ppv').innerHTML = big(); del.hidden = !pic; };
      el.querySelector('#pfile').onchange = function(e){ var f = e.target.files[0]; if(f) readAvatar(f, function(src){ pic = src; redraw(); }); };
      del.onclick = function(){ pic = ''; redraw(); };
      el.addEventListener('change', async function(e){
        var x = e.target;
        if(!x.hasAttribute || !x.hasAttribute('data-fx')) return;
        try { await fxSaveOwn(x.getAttribute('data-fx'), x.checked); render(); }
        catch(err){ x.checked = !x.checked; toast('Konnte die Einstellung nicht speichern: ' + (err.message || err)); }
      });
      el.addEventListener('click', async function(e){
        var b = e.target.closest('[data-avs]'); if(!b) return;
        var key = b.getAttribute('data-avs'), prev = avCtx(); avPick(el, key);
        try {
          if(isAdmin() && !S.as){ db.avatar = key; save(); }
          else { var cid = S.user.clientId || ((db.clients || [])[0] || {}).id, c = clientById(cid);
            if(REMOTE){ var r = await sb.rpc('set_client_avatar', {p_style:key}); if(r.error) throw r.error; }
            if(c){ c.data = Object.assign({}, c.data || {}, {avatar:key}); if(REMOTE && typeof SNAP !== 'undefined' && SNAP.clients) SNAP.clients[c.id] = JSON.stringify(clientToRow(c)); if(!REMOTE) save(); } }
          if(!big().includes('background-image')) redraw(); render();
        } catch(err){ avPick(el, prev); toast('Konnte den Stil nicht speichern: ' + (err.message || err)); }
      });
      el.querySelector('[data-ok]').onclick = async function(){
        var name = el.querySelector('#pname').value.trim(), pwI = el.querySelector('#ppw'), pw = pwI ? pwI.value : '', mI = el.querySelector('#pmails');
        if(mI && mI.value !== mI.defaultValue){ var ml = splitMails(mI.value).join(', ');
          if(REMOTE){ var mr = await sb.from('profiles').update({extra_mails:ml}).eq('id', S.user.id); if(mr.error) return toast(/extra_mails/.test(mr.error.message) ? 'Datenbank-Update fehlt: supabase/lead-link.sql ausführen.' : 'Adressen nicht gespeichert: ' + mr.error.message); }
          else { try{ localStorage.setItem('tt.extraMails', ml); }catch(x){} } }
        if(pw && pw.length < 8) return toast('Das Passwort braucht mindestens 8 Zeichen.');
        var btn = this; btn.disabled = true;
        try{
          if(REMOTE){
            var r = self ? await sb.rpc('update_own_profile', {p_name:name, p_avatar:pic || null}) : await sb.from('profiles').update({name:name, avatar:pic || null}).eq('id', target.id);
            if(r.error) throw r.error;
            if(pw){ var r2 = await sb.auth.updateUser({password:pw}); if(r2.error) throw r2.error; }
          } else if(pw){ var lu = (db.users||[]).filter(function(u){ return u.id === target.id; })[0]; if(lu) lu.password = pw; }
          [target].concat((db.users||[]).filter(function(u){ return u.id === target.id && u !== target; })).forEach(function(u){ u.name = name; u.avatar = pic; });
          if(self){ S.user.name = name; S.user.avatar = pic; }
          if(!REMOTE) save(true);
          close(); toast(self ? 'Deine Daten sind gespeichert' : 'Login gespeichert'); render(); if(after) after();
        }catch(e){
          btn.disabled = false;
          var m = String(e && e.message || e);
          toast(/update_own_profile|avatar|schema cache|column/i.test(m) ? 'Datenbank-Update fehlt: supabase/profilbild.sql im SQL-Editor ausführen.' : 'Speichern fehlgeschlagen: ' + m);
        }
      };
    }});
}
function conv(f){ var v = f.stats.views || 0; return v ? (f.stats.completes / v * 100) : 0; }
function leadsOf(fid){ return db.leads.filter(function(l){ return l.funnelId === fid; }); }
/* Animierte WebP und GIF bleiben unverändert (Verkleinern über die Leinwand behielte nur das erste Bild) */
var ANIM_MAX = 1.5 * 1024 * 1024;
function readImage(file, maxW, cb, fail){
  fail = fail || function(){};
  var rd = new FileReader();
  rd.onload = function(){
    if(/svg/.test(file.type)) return cb(rd.result);
    if(FP.animData(rd.result)){
      if(file.size > ANIM_MAX){ toast('Die Animation ist ' + (file.size / 1048576).toFixed(1).replace('.', ',') + ' MB groß. Exportier sie bitte unter 1,5 MB, z. B. kleiner oder kürzer.'); return fail(); }
      return cb(rd.result);
    }
    var img = new Image(); img.onload = function(){ var c = document.createElement('canvas'), sc = Math.min(1, maxW/img.width); c.width = Math.round(img.width*sc); c.height = Math.round(img.height*sc); c.getContext('2d').drawImage(img,0,0,c.width,c.height); cb(encodeCanvas(c, !/jpe?g/i.test(file.type))); };
    img.onerror = function(){ toast('Dieses Bildformat konnte nicht geladen werden.'); fail(); };
    img.src = rd.result;
  };
  rd.onerror = function(){ toast('Bild konnte nicht gelesen werden.'); fail(); };
  rd.readAsDataURL(file);
}
/* Fotos werden als JPG gespeichert. PNG bleibt nur, wenn das Bild wirklich durchsichtige Stellen hat
   (Logos, Freisteller) – ein Foto als PNG ist 30–50× größer und macht den Funnel auf dem Handy langsam. */
function hasAlpha(c){ var d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for(var i = 3; i < d.length; i += 4) if(d[i] < 250) return true; return false; }
function encodeCanvas(c, mayHaveAlpha){ return mayHaveAlpha && hasAlpha(c) ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .82); }
/* Bereits eingebettete Bilder nachträglich verkleinern („Bilder verkleinern“ im Funnel-Reiter) */
var HEAVY_IMG = 150000; /* ab ca. 110 KB lohnt sich ein Blick */
function heavyImages(f){
  var out = [];
  (function walk(o, path){
    if(!o || typeof o !== 'object') return;
    Object.keys(o).forEach(function(k){
      var v = o[k];
      if(typeof v === 'string'){ if(v.length > HEAVY_IMG && /^data:image\/(png|jpe?g|webp|gif|bmp);base64,/i.test(v) && !FP.animData(v)) out.push({o:o, k:k, w:/\.options\./.test(path + '.') ? 900 : k === 'logoImg' ? 600 : 1400}); }
      else walk(v, path + '.' + k);
    });
  })({pages:f.pages, theme:f.theme}, '');
  return out;
}
function funnelBytes(f){ return JSON.stringify({pages:f.pages, theme:f.theme}).length; }
function fmtSize(n){ return n >= 1e6 ? (n / 1e6).toLocaleString('de-DE', {maximumFractionDigits:1}) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB'; }
function shrinkImage(src, maxW){
  return new Promise(function(res){
    var m = /^data:image\/([a-z]+);/i.exec(src), img = new Image();
    img.onload = function(){
      var sc = Math.min(1, maxW / img.width), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * sc)); c.height = Math.max(1, Math.round(img.height * sc));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      var out = encodeCanvas(c, !/jpe?g/i.test(m ? m[1] : ''));
      res(out.length < src.length * .85 ? out : null);
    };
    img.onerror = function(){ res(null); };
    img.src = src;
  });
}
function applyEditorImage(input,src){
  if(!isAdmin() || !input.isConnected) return;
  snap(true);
  if(input.hasAttribute('data-arrimg')){
    var k=input.dataset.arrimg, props=selBlock().props; props[k]=(props[k] || []).concat([src]); touch();
  } else if(input.hasAttribute('data-olimg')){
    selBlock().props[input.dataset.olimg][+input.dataset.oi][input.dataset.ok]=src; touch();
  } else if(input.hasAttribute('data-optimg')){
    selBlock().props.options[+input.dataset.optimg].img=src; touch();
  } else setScoped(input.dataset.scope,input.dataset.img,src);
  renderCanvas(true); renderRight();
}
function uploadAdminImage(file,width,apply){
  readImage(file,width,async function(src){
    // Existing upload fields remain usable while the media migration is pending.
    apply(src);
    try{ await TTMedia.storeImage(mediaServer(),file.name,src); }
    catch(e){ toast('Bild verwendet. Speichern in der Mediathek fehlgeschlagen: '+e.message); }
  });
}

/* Vorlagen-Galerie: beim Überfahren blättern die Seiten der Vorlage durch (nur mit Maus) */
var TPLPREV = {}, tplT = null, tplCard = null;
document.addEventListener('mouseover', function(e){
  var card = e.target.closest && e.target.closest('.tcard'); if(card === tplCard) return;
  clearInterval(tplT); if(tplCard){ var th0 = tplCard.querySelector('.thumb'), f0 = TPLPREV[tplCard.getAttribute('data-id')]; if(th0 && f0) th0.innerHTML = mini(f0, 0); }
  tplCard = card; if(!card || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var f = TPLPREV[card.getAttribute('data-id')], th = card.querySelector('.thumb'); if(!f || !th || f.pages.length < 2) return;
  var i = 0;
  tplT = setInterval(function(){
    if(!th.isConnected){ clearInterval(tplT); return; }
    i = (i + 1) % f.pages.length;
    var tmp = document.createElement('div'); tmp.innerHTML = mini(f, i); var nx = tmp.firstElementChild; nx.classList.add('nx');
    th.appendChild(nx); setTimeout(function(){ [].slice.call(th.querySelectorAll('.mini')).slice(0, -1).forEach(function(m){ m.remove(); }); nx.classList.remove('nx'); }, 320);
  }, 1100);
});
/* Vorschau-Kachel: Bilder in Kachelgröße (Bild-CDN) und erst beim Hinscrollen laden */
function mini(f, idx){ return '<div class="mini">'+FP.renderPage(f, idx||0, {noAnim:true, scope:true}).replace(/ sizes="[^"]*"/g, ' sizes="280px"').replace(/ fetchpriority="high"/g, '').replace(/<img (?![^>]*\bloading=)/g, '<img loading="lazy" ').replace(/(images\.unsplash\.com\/[^"&]*\?[^"]*?\bw=)\d+/g, '$1560')+'</div>'; }

