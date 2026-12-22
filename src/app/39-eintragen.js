/* ================= Eingang von Hand eintragen =================
   Für Anfragen, Feedback und Bewerbungen, die der Admin am Telefon, per Mail oder Nachricht bekommt. Das Formular entsteht aus den
   echten Fragen des Funnels und baut denselben Datensatz wie der Player beim Absenden (submit in src/player.js). Beim Speichern
   greifen dieselben Auslöser in der Datenbank: Mails, Webhook, Mitteilung, Nachfassen, Score.
   In der Auswertung zählt der Eintrag als ein Besuch mit Abschluss (Trigger leads_manual_count in supabase/sicherheit.sql).
   Unterschiede, bewusst: keine erfundene Ausfülldauer, kein Gerät, keine Meldung an Meta
   (dafür fehlt die Einwilligung). data.manual merkt sich die Herkunft, angezeigt nur beim Admin. */
var MAN_SRC = [['', 'Direkt'], ['telefon', 'Telefon'], ['empfehlung', 'Empfehlung'], ['messe', 'Messe'], ['mail', 'E-Mail'], ['whatsapp', 'WhatsApp'], ['instagram', 'Instagram'], ['facebook', 'Facebook'], ['meta', 'Meta-Anzeige'], ['google', 'Google']];
var MAN_T = {anfrage:['Anfrage eintragen', isCtF], feedback:['Feedback eintragen', function(f){ return fKind(f) === 'feedback'; }], bewerbung:['Bewerbung eintragen', isBwF]};
function manFunnels(kind){ return scopedFunnels().filter(function(f){ return f.id !== 'taptell-manuell' && MAN_T[kind][1](f); }); }
function manBtn(kind){ return isAdmin() && manFunnels(kind).length ? '<button class="btn pri" data-a="manual" data-v="'+kind+'">'+I('plus')+'Eintragen</button>' : ''; }
/* Der veröffentlichte Stand zählt, wie bei echten Besuchern */
function manSrc(f){ var p = f.published; return p && p.pages ? Object.assign({}, f, {pages:p.pages, settings:Object.assign({}, p.settings || {}, {automation:(f.settings || {}).automation, webhookFormat:(f.settings || {}).webhookFormat})}) : f; }
function manRole(b){ var p = b.props || {}, k = FP.keyOf(b); if(b.type !== 'input') return ''; return p.inputType === 'email' ? 'email' : p.inputType === 'tel' ? 'phone' : /name/i.test(k) ? 'name' : ''; }
/* Alle Fragen des Funnels: Kontaktfelder zuerst. Steht dasselbe Feld in mehreren Zweigen, erscheint es einmal; Auswahlen mit eigenen Antworten bleiben getrennt */
function manBlocks(f){
  var seen = {}, out = [];
  (f.pages || []).forEach(function(pg){ (pg.blocks || []).forEach(function(b){
    if(['input','choice','slider','rating','calendar','checkbox','upload'].indexOf(b.type) < 0) return;
    var k = FP.keyOf(b) + (b.type === 'choice' ? '|' + ((b.props || {}).options || []).map(function(o){ return o.id; }).join() : ''); if(seen[k]) return; seen[k] = 1;
    out.push({b:b, pg:pg, role:manRole(b)});
  }); });
  return out;
}
/* vals: Block-ID → Antwort im Format des Players. ex: Kontaktdaten, nach denen der Funnel nicht fragt */
function manLead(f0, vals, ex, o){
  var f = manSrc(f0), ans = {}, used = {}; o = o || {};
  manBlocks(f).forEach(function(x){ var v = vals[x.b.id]; if(v == null || v === '' || v === false || (Array.isArray(v) && !v.length)) return; ans[FP.keyOf(x.b)] = v; used[x.pg.id] = 1; });
  var path = (f.pages || []).filter(function(p){ return used[p.id]; }).map(function(p){ return p.id; }), fp = FP.onPath(f, path), r = FP.readable(fp, ans), tot = FP.computeTotal(f, ans), values = FP.values(fp, ans);
  var l = {id:hexId(), funnelId:f0.id, funnelName:f0.name, createdAt:o.at || Date.now(), name:'', email:'', phone:'', status:'neu', notes:'', answers:JSON.parse(JSON.stringify(ans)), values:values, path:path, fields:r, total:tot.total, items:tot.items, score:tot.score, manual:true};
  [['name', 'Name', 'text'], ['email', 'E-Mail', 'email'], ['phone', 'Telefon', 'tel']].forEach(function(c){ var v = String((ex || {})[c[0]] || '').trim(); if(!v) return; r.push({key:c[0], label:c[1], value:v, type:'input', inputType:c[2]}); if(values[c[0]] == null) values[c[0]] = v; });
  r.forEach(function(x){
    if(x.inputType === 'email' && !l.email) l.email = x.value;
    else if(x.inputType === 'tel' && !l.phone) l.phone = x.value;
    else if(/name/i.test(x.key) && x.type === 'input' && x.inputType !== 'email') l.name = l.name ? l.name + ' ' + x.value : x.value;
  });
  if((f.settings || {}).webhookFormat === 'onepage') l.onepage = FP.onepagePayload(f, ans, path, {id:hexId().slice(0, 24), slug:f0.slug, userAgent:''});
  if(o.src) l.utm = o.src === 'meta' ? {utm_source:'facebook', utm_medium:'paid'} : {utm_source:o.src};
  l.src = l.utm ? l.utm.utm_source : 'direkt';
  if(o.quiet) l.quiet = true;
  return l;
}
/* Zahlen sofort nachziehen; live kommt danach der Stand aus der Datenbank */
function manCount(f, l){
  var st = f.stats = f.stats || {}, k = dayKey(l.createdAt); st.daily = st.daily || {}; st.pages = st.pages || {};
  ['views', 'starts', 'completes'].forEach(function(x){ st[x] = (+st[x] || 0) + 1; });
  st.daily[k] = st.daily[k] || {v:0, l:0}; st.daily[k].v++; st.daily[k].l++;
  var p0 = ((manSrc(f).pages || [])[0] || {}).id; [p0].concat(l.path || []).filter(function(p, i, a){ return p && a.indexOf(p) === i; }).forEach(function(p){ st.pages[p] = (+st.pages[p] || 0) + 1; });
  rgClear(f); RG_ALL = {last:RG_ALL.last};
}
function hexId(){ var a = new Uint8Array(16); crypto.getRandomValues(a); return Array.from(a).map(function(x){ return (x < 16 ? '0' : '') + x.toString(16); }).join(''); }
/* Wer bekommt was? Gleiche Regeln wie processLead in lead-notify */
function manOut(f, l){
  if(l.quiet) return [['x', 'Keine Mails, kein Webhook, keine Mitteilung']];
  /* nicht über auto(f): das ergänzt Standardtexte und würde den Funnel beim nächsten Speichern ändern */
  var a = (f.settings || {}).automation || {}, nt = a.notify || {}, cf = a.confirm || {}, out = [], to = splitMails(nt.to); (nt.lists || []).forEach(function(id){ lists().forEach(function(x){ if(x.id === id) to = to.concat(x.emails || []); }); });
  to = to.filter(function(x, i){ return to.indexOf(x) === i; });
  if(nt.enabled && to.length) out.push(['mail', 'Benachrichtigung an ' + to.join(', ')]);
  if((a.rules || []).length) out.push(['mail', 'Zusätzliche Empfänger aus deinen Regeln, falls sie zutreffen']);
  if(cf.enabled) out.push(l.email ? ['mail', 'Bestätigung an ' + l.email + (+cf.delay ? ' nach ' + cf.delay + ' Minuten' : '')] : ['x', 'Keine Bestätigung, die E-Mail-Adresse fehlt']);
  var hk = (a.webhooks || []).filter(function(h){ return h.url && h.active !== false; }).length; if(hk) out.push(['zap', hk === 1 ? 'Webhook' : hk + ' Webhooks']);
  out.push(['bell', 'Mitteilung aufs Handy, wenn eingeschaltet']);
  if(f.clientId) out.push(f.shared ? ['eye', 'Der Kunde sieht den Eintrag in seinem Login'] : ['x', 'Der Kunde sieht ihn nicht, der Funnel ist nicht für ihn freigegeben']);
  return out;
}
function manField(x){
  var b = x.b, p = b.props || {}, id = 'mf_' + b.id, lab = String(p.question || p.label || (b.type === 'input' && p.placeholder) || x.pg.name || '').replace(/\*\*|==|__|\[\[|\]\]/g, ''), at = ' id="'+id+'" data-mb="'+esc(b.id)+'"';
  var L = '<label for="'+id+'">'+esc(lab)+'</label>', G = '<span class="flab" id="'+id+'_l">'+esc(lab)+'</span>';
  var chips = function(list, multi){ return '<div class="mchips" role="'+(multi ? 'group' : 'radiogroup')+'" aria-labelledby="'+id+'_l" data-mb="'+esc(b.id)+'" data-multi="'+(multi ? 1 : '')+'">'+list.map(function(o){ return '<button type="button" class="mchip" role="'+(multi ? 'checkbox' : 'radio')+'" aria-checked="false" data-o="'+esc(o[0])+'">'+esc(o[1])+'</button>'; }).join('')+'</div>'; };
  if(b.type === 'choice') return '<div class="fld">'+G+chips((p.options || []).map(function(o){ return [o.id, o.label || o.value || 'Ohne Text']; }), p.multi)+'</div>';
  if(b.type === 'rating'){ var mx = FP.rateMax(p), ns = []; for(var i = p.style === 'nps' ? 0 : 1; i <= mx; i++) ns.push([i, p.style === 'stars' || !p.style ? i + ' ★' : i]); return '<div class="fld">'+G+chips(ns)+'</div>'; }
  if(b.type === 'slider') return '<div class="fld">'+L+'<input class="inp" type="number" inputmode="decimal" min="'+(+p.min || 0)+'" max="'+(+p.max || 100)+'" step="'+(p.step || 1)+'" placeholder="'+esc((+p.min || 0)+' bis '+(+p.max || 100)+(p.unit ? ' '+p.unit : ''))+'"'+at+'></div>';
  if(b.type === 'calendar') return '<div class="fld">'+L+'<div class="row2"><input class="inp" type="date"'+at+'><input class="inp" type="time" aria-label="Uhrzeit" data-mt="'+esc(b.id)+'"></div></div>';
  if(b.type === 'checkbox') return '<label class="mchk"><input type="checkbox" class="cbx"'+at+'><span>'+esc(String(p.text || 'Einwilligung').replace(/\*\*|==|__|\[\[|\]\]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'))+'<small>Nur anhaken, wenn die Person wirklich zugestimmt hat.</small></span></label>';
  if(b.type === 'upload') return '<div class="fld">'+L+'<input class="inp" type="file" accept=".pdf,.doc,.docx,image/*"'+at+'></div>';
  var t = p.inputType || 'text';
  return '<div class="fld">'+L+(t === 'textarea' ? '<textarea class="inp" rows="3"'+at+'></textarea>' : '<input class="inp" autocomplete="off" type="'+({email:'email', tel:'tel', number:'number', date:'date'}[t] || 'text')+'"'+at+'>')+'</div>';
}
function manualModal(kind, fid){
  var F0 = manFunnels(kind); if(!F0.length) return toast('Dafür gibt es noch keinen Funnel');
  if(STALE) return toast('Einen Moment, die Daten werden gerade aktualisiert');
  var pick = {anfrage:S.cf.funnel, feedback:(S.fb || {}).funnel, bewerbung:(S.bw || {}).funnel}[kind];
  var cur = getF(fid) || F0.filter(function(f){ return f.id === pick; })[0] || F0.slice().sort(function(a, b){ return (b.status === 'live') - (a.status === 'live') || last(b) - last(a); })[0];
  function last(f){ return db.leads.reduce(function(m, l){ return l.funnelId === f.id ? Math.max(m, l.createdAt) : m; }, 0); }
  var loc = function(ts){ var d = new Date(ts); return new Date(ts - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); }, t0 = loc(Date.now());
  var groups = {}; F0.forEach(function(f){ var c = f.clientId && clientById(f.clientId), k = c ? c.name : 'Intern'; (groups[k] = groups[k] || []).push(f); });
  var form = function(){
    var bl = manBlocks(manSrc(cur)), con = bl.filter(function(x){ return x.role; }), rest = bl.filter(function(x){ return !x.role; }), has = function(r){ return con.some(function(x){ return x.role === r; }); };
    var ex = [['name', 'Name', 'text'], ['email', 'E-Mail', 'email'], ['phone', 'Telefon', 'tel']].filter(function(c){ return !has(c[0]); }).map(function(c){ return '<div class="fld"><label for="mx_'+c[0]+'">'+c[1]+'</label><input class="inp" autocomplete="off" type="'+c[2]+'" id="mx_'+c[0]+'" data-mx="'+c[0]+'"></div>'; }).join('');
    return '<h3 class="mfh">Kontakt</h3><div class="mfg">'+con.map(manField).join('')+ex+'</div>'+(rest.length ? '<h3 class="mfh">Antworten<small>Leer lassen, was du nicht weißt</small></h3>'+rest.map(manField).join('') : '');
  };
  modal({title:MAN_T[kind][0], sub:'Verhält sich wie ein normal reingekommener Eintrag.', size:'mid manm',
    body:'<div class="mfg"><div class="fld"><label for="mfun">Funnel</label><select class="inp" id="mfun">'+Object.keys(groups).sort().map(function(k){ return '<optgroup label="'+esc(k)+'">'+groups[k].map(function(f){ return '<option value="'+esc(f.id)+'"'+(f === cur ? ' selected' : '')+'>'+esc(f.name)+(f.status === 'live' ? '' : ' (Entwurf)')+'</option>'; }).join('')+'</optgroup>'; }).join('')+'</select></div>'
      + '<div class="fld"><label for="mat">Eingegangen am</label><input class="inp" type="datetime-local" id="mat" value="'+t0+'" max="'+t0+'"></div><div class="fld"><label for="msrc">Herkunft</label><select class="inp" id="msrc">'+MAN_SRC.map(function(s){ return '<option value="'+s[0]+'">'+s[1]+'</option>'; }).join('')+'</select></div></div>'
      + '<div id="mform">'+form()+'</div><label class="tgl"><span>Mails und Webhook auslösen</span><input type="checkbox" id="msend" checked><span class="sw"></span></label><div class="mout" id="mout" aria-live="polite"></div>',
    foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-ok>Eintragen</button>',
    onOpen:function(el, close){
      var $q = function(s){ return el.querySelector(s); }, id = null;
      var read = function(){
        var vals = {}, ex = {};
        manBlocks(manSrc(cur)).forEach(function(x){
          var b = x.b, n = $q('[data-mb="'+CSS.escape(b.id)+'"]'); if(!n) return;
          if(b.type === 'choice'){ var on = $$('[aria-checked="true"]', n).map(function(c){ return c.dataset.o; }); if(on.length) vals[b.id] = b.props.multi ? on : on[0]; }
          else if(b.type === 'rating'){ var r = n.querySelector('[aria-checked="true"]'); if(r) vals[b.id] = +r.dataset.o; }
          else if(b.type === 'slider'){ if(n.value !== '') vals[b.id] = +n.value; }
          else if(b.type === 'calendar'){ var t = $q('[data-mt="'+CSS.escape(b.id)+'"]').value; if(n.value) vals[b.id] = t ? {date:n.value, time:t} : {date:n.value}; }
          else if(b.type === 'checkbox'){ if(n.checked) vals[b.id] = true; }
          else if(b.type === 'upload'){ if(n.files[0]) vals[b.id] = {name:n.files[0].name, size:n.files[0].size, type:n.files[0].type}; }
          else if(n.value.trim()) vals[b.id] = n.value.trim();
        });
        $$('[data-mx]', el).forEach(function(n){ ex[n.dataset.mx] = n.value; });
        var at = Date.parse($q('#mat').value); if($q('#mat').value === t0 || !(at < Date.now())) at = Date.now();
        return {vals:vals, ex:ex, o:{at:at, src:$q('#msrc').value, quiet:!$q('#msend').checked}};
      };
      var show = function(){ var x = read(), l = manLead(cur, x.vals, x.ex, x.o); $q('#mout').innerHTML = '<b>Das passiert beim Eintragen</b>'+manOut(cur, l).map(function(r){ return '<span>'+I(r[0], 14)+esc(r[1])+'</span>'; }).join(''); };
      el.addEventListener('click', function(e){
        var c = e.target.closest('.mchip'); if(!c) return;
        var g = c.parentNode, on = c.getAttribute('aria-checked') === 'true';
        if(!g.dataset.multi) $$('.mchip', g).forEach(function(x){ x.setAttribute('aria-checked', 'false'); });
        c.setAttribute('aria-checked', String(!on));
      });
      el.addEventListener('input', show);
      $q('#mfun').addEventListener('change', function(e){ cur = getF(e.target.value); $q('#mform').innerHTML = form(); id = null; show(); });
      show();
      $q('[data-ok]').onclick = async function(){
        var ok = this, x = read(), bad = $$('#mform input', el).filter(function(n){ return n.value && !n.checkValidity(); })[0];
        if(bad){ bad.reportValidity(); return; }
        var l = manLead(cur, x.vals, x.ex, x.o);
        if(kind === 'feedback' ? !l.fields.length : !(l.name || l.email || l.phone)){ toast(kind === 'feedback' ? 'Trag mindestens eine Antwort ein' : 'Trag mindestens Name, E-Mail oder Telefon ein'); return; }
        l.id = id = id || l.id; /* gleiche Kennung beim zweiten Versuch: nie doppelt */
        ok.disabled = true; ok.textContent = 'Trägt ein …';
        var fail = function(m){ ok.disabled = false; ok.textContent = 'Eintragen'; toast(m); };
        if(REMOTE){
          for(var bx of manBlocks(manSrc(cur)).filter(function(y){ return y.b.type === 'upload' && x.vals[y.b.id]; })){
            var file = $q('[data-mb="'+CSS.escape(bx.b.id)+'"]').files[0], up = cur.status === 'live' ? await FP.fileUp(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey, cur.slug)(file) : {error:'entwurf'};
            if(!up || !up.path) return fail({gross:'Die Datei ist größer als 10 MB', typ:'Nur PDF, Bilder und Word', entwurf:'Dateien gehen erst, wenn der Funnel live ist'}[up && up.error] || 'Die Datei wurde nicht hochgeladen');
            l.fields.forEach(function(y){ if(y.type === 'upload' && y.key === FP.keyOf(bx.b)) y.file = up.path; }); l.answers[FP.keyOf(bx.b)].path = up.path;
          }
          var r; try{ r = await sb.from('leads').insert(leadToRow(l)); }catch(e){ r = {error:e}; }
          if(r.error && r.error.code !== '23505') return fail('Nicht eingetragen: ' + (r.error.message || r.error));
          SNAP.leads[l.id] = JSON.stringify(leadToRow(l));
        }
        if(!db.leads.some(function(y){ return y.id === l.id; })){ db.leads.push(l); manCount(cur, l); }
        db.leads.sort(function(a, b){ return b.createdAt - a.createdAt; });
        if(!REMOTE) save(); else cacheSoon();
        close(); render(); toast(MAN_T[kind][0].split(' ')[0] + ' eingetragen', 'Ansehen', function(){ openLead(l.id); });
      };
    }});
}
