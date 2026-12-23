/* ================= Marktplatz „TapTell Leads“ (Beta) =================
   Die Ansicht selbst ist eine eigene Seite (taptell.de/leads, src/markt/). Hier nur: Menüpunkt, Verkauf je Funnel, Zugang je Kunde.
   Alles läuft über die Funktionen aus supabase/leadmarkt.sql. Solange es die nicht gibt, ist im Dashboard nichts davon zu sehen. */
var MK = {on:false, buyer:false, key:null, mem:{f:{}, b:{}}};
async function mkCall(fn, args){
  if(REMOTE){ var r = await sb.rpc(fn, args || {}); if(r.error) throw new Error(r.error.message); return r.data; }
  /* Demo-Modus: nur im Speicher */
  var a = args || {}, m = MK.mem, b = function(id){ return m.b[id] = m.b[id] || {id:id, enabled:false, balance:0, branches:[], zips:[]}; };
  if(fn === 'market_me') return {admin:realAdmin(), client:a.p_client || !realAdmin() ? Object.assign({}, b(a.p_client || S.user.clientId)) : null};
  if(fn === 'market_funnel_get') return {config:m.f[a.p_funnel] || null, buyers:Object.keys(m.b).map(function(id){ return {id:id, name:(clientById(id) || {}).name}; })};
  if(fn === 'market_funnel_save') m.f[a.p_funnel] = a.p;
  if(fn === 'market_buyer_save') Object.assign(b(a.p_client), a.p);
  if(fn === 'market_topup') return b(a.p_client).balance += a.p_amount;
}
/* einmal je Login bzw. Kundenansicht prüfen, ob es den Marktplatz gibt und ob der Kunde freigeschaltet ist */
function mkCheck(){
  var key = S.user.id + '|' + (S.as || ''); if(MK.key === key) return; MK.key = key; MK.buyer = false;
  mkCall('market_me', S.as ? {p_client:S.as} : {}).then(function(r){
    if(MK.key !== key) return;
    MK.on = true; MK.buyer = !!(r.client && r.client.enabled);
    if((realAdmin() && !S.as) || MK.buyer){ if(S.view === 'editor') renderRight(); else if(!$('.mbg')) render(); }
  }, function(){ if(MK.key === key) MK.on = false; });
}
function mkNav(){ return isAdmin() ? MK.on : MK.buyer; }
function mkOpen(){ location.href = (REMOTE ? 'leads' : 'leads-demo.html') + (S.as ? '#als=' + encodeURIComponent(S.as) : ''); }
var mkCents = function(v){ var n = Math.round(parseFloat(String(v).replace(/\.(?=\d{3})/g, '').replace(',', '.')) * 100); return isFinite(n) ? n : 0; };
var mkEur = function(c){ return (c / 100).toLocaleString('de-DE', {minimumFractionDigits:c % 100 ? 2 : 0, maximumFractionDigits:2}); };
var mkPasses = function(t){ return /weiterge|weitergabe|weiterleit/i.test(t || ''); };
var MK_TEXT = 'Ich bin einverstanden, dass meine Angaben an einen passenden Fachbetrieb aus meiner Region weitergegeben werden und dieser mich telefonisch oder per E-Mail zu meiner Anfrage kontaktiert. TapTell darf bei mir nachfragen, ob sich der Betrieb gemeldet hat. Die Einwilligung kann ich jederzeit widerrufen.';

/* gleiche Rechnung wie market_price in supabase/leadmarkt.sql */
function mkPrice(top, min, score){ return !min || min >= top ? top : Math.max(100, Math.round((min + (top - min) * Math.min(1, Math.max(0, score - 40) / 60)) / 100) * 100); }
function mkSteps(c){ return c.min_price_cents >= c.price_cents ? 'Der Mindestpreis muss unter dem Höchstpreis liegen.' : 'Ergibt ' + [60, 80, 100].map(function(s){ return mkEur(mkPrice(c.price_cents, c.min_price_cents, s)) + ' € bei Score ' + s; }).join(', ') + '. Gilt für neue Anfragen.'; }

/* ---------- Funnel: Verkauf einrichten ---------- */
function mkSection(f){
  if(!isAdmin() || !MK.on) return '';
  return '<div class="psec"><h5>'+I('folder',13)+'Marktplatz <span class="tag">Beta</span></h5>' + (f.clientId
    ? '<div class="hint">Dieser Funnel gehört einem Kunden. Verkaufen lassen sich nur Anfragen aus internen Funnels.</div>'
    : '<button class="btn sm" style="width:100%;justify-content:center" data-a="mkFunnel">'+I('settings',13)+'Verkauf einrichten</button><div class="hint">Neue Anfragen auf dem Marktplatz anbieten: Preis, Vorschau und Score.</div>') + '</div>';
}
/* Fragen des Funnels und sinnvolle Vorbelegung */
function mkQuestions(f){
  var out = [];
  (f.pages || []).forEach(function(pg){ (pg.blocks || []).forEach(function(b){
    var p = b.props || {}; if(['choice','input','slider','rating','calendar','checkbox'].indexOf(b.type) < 0) return;
    var label = String(p.question || p.label || p.placeholder || pg.name || '').replace(/\*\*|==/g, '');
    out.push({key:FP.keyOf(b), type:b.type, label:label, text:p.text || '', num:p.inputType === 'number', date:b.type === 'calendar' || p.inputType === 'date', zip:b.type === 'input' && /plz|postleit/i.test([p.key, p.label, p.placeholder, p.question].join(' ')), opts:b.type === 'choice' ? (p.options || []).map(function(o){ return o.label; }).filter(Boolean) : []});
  }); });
  return out;
}
function mkDefaults(qs){
  var zip = qs.filter(function(q){ return q.zip; })[0], cb = qs.filter(function(q){ return q.type === 'checkbox'; });
  return {enabled:false, branch:'', price_cents:0, max_buyers:1, days:7, zip_key:zip ? zip.key : '', consent_key:((cb.filter(function(q){ return mkPasses(q.text); })[0] || cb[0]) || {}).key || '',
    callback_key:(qs.filter(mkIsTime)[0] || {}).key || '', sms:false, preview_keys:qs.filter(mkShowable).map(function(q){ return q.key; }), date_key:'', signals:{}, client_prices:{}};
}
/* Vermietung für Feste: Ohne den Tag ist die Anfrage nichts wert, deshalb Pflicht */
var MK_EV = 'Events & Verleih';
function mkDateKey(c, qs){ var d = qs.filter(function(q){ return q.date; }); if(!d.some(function(q){ return q.key === c.date_key; })) c.date_key = c.branch === MK_EV && d.length ? d[0].key : ''; return c; }
/* „Wann erreichen wir dich?“: Auswahlfrage mit mindestens zwei Zeitangaben */
function mkIsTime(q){ return q.opts.filter(function(o){ return /\buhr\b|vormittag|mittag|abend|morgens|jederzeit/i.test(o); }).length > 1; }
function mkShowable(q){ return !q.zip && (q.type === 'choice' || q.type === 'slider' || q.type === 'rating' || q.type === 'calendar' || (q.type === 'input' && q.num)); }
async function mkFunnelModal(f){
  var d; try{ d = await mkCall('market_funnel_get', {p_funnel:f.id}); }catch(e){ return toast(e.message); }
  var qs = mkQuestions(f), c = Object.assign(mkDefaults(qs), d.config || {}), sel = function(k, opts, empty){ return '<select class="inp" data-mk="'+k+'">'+(empty ? '<option value="">'+empty+'</option>' : '')+opts.map(function(o){ return '<option value="'+esc(o[0])+'"'+(String(c[k] || '') === String(o[0]) ? ' selected' : '')+'>'+esc(o[1])+'</option>'; }).join('')+'</select>'; };
  /* gelöschte Fragen nicht weiterschleppen */
  if(!qs.some(function(q){ return q.key === c.callback_key; })) c.callback_key = '';
  mkDateKey(c, qs);
  c.preview_keys = c.preview_keys.filter(function(k){ return qs.some(function(q){ return q.key === k; }); });
  Object.keys(c.signals).forEach(function(k){ if(!qs.some(function(q){ return q.key === k; })) delete c.signals[k]; });
  var body = function(){
    var zips = qs.filter(function(q){ return q.type === 'input'; }), cbs = qs.filter(function(q){ return q.type === 'checkbox'; }), cq = cbs.filter(function(q){ return q.key === c.consent_key; })[0], show = qs.filter(function(q){ return mkShowable(q) && q.key !== c.date_key; }), dq = qs.filter(function(q){ return q.date; }), ch = qs.filter(function(q){ return q.opts.length > 1; });
    return '<label class="tgl"><span><b>Neue Anfragen verkaufen</b></span><input type="checkbox" data-mk="enabled"'+(c.enabled ? ' checked' : '')+'><span class="sw"></span></label>'
      + '<div class="row2"><div class="fld"><label>Branche</label>'+sel('branch', INDUSTRIES.map(function(x){ return [x, x]; }), 'Bitte wählen')+'</div><div class="fld"><label>'+(c.min_price_cents ? 'Höchstpreis bei Score 100 (€)' : 'Preis pro Lead (€)')+'</label><input class="inp" data-mk="price" inputmode="decimal" value="'+(c.price_cents ? mkEur(c.price_cents) : '')+'" placeholder="45"></div></div>'
      + '<label class="tgl"><span><b>Preis nach Score</b></span><input type="checkbox" data-mk="byscore"'+(c.min_price_cents ? ' checked' : '')+'><span class="sw"></span></label>'
      + (c.min_price_cents ? '<div class="fld"><label>Mindestpreis bis Score 40 (€)</label><input class="inp" data-mk="min" inputmode="decimal" value="'+mkEur(c.min_price_cents)+'"><div class="hint" data-mk-ex>'+mkSteps(c)+'</div></div>' : '<div class="hint" style="margin:-6px 0 12px">Gute Leads kosten mehr, schwache weniger.</div>')
      + '<div class="row2"><div class="fld"><label>Käufer pro Lead</label>'+sel('max_buyers', [[1,'Exklusiv, ein Käufer'],[2,'Bis zu 2'],[3,'Bis zu 3']])+'</div><div class="fld"><label>Im Angebot für</label>'+sel('days', [[1,'1 Tag'],[3,'3 Tage'],[7,'7 Tage'],[14,'14 Tage'],[30,'30 Tage']])+'</div></div>'
      + '<div class="dsec">Pflichtfelder</div><div class="row2"><div class="fld"><label>Postleitzahl</label>'+sel('zip_key', zips.map(function(q){ return [q.key, q.label]; }), 'Bitte wählen')+'</div><div class="fld"><label>Einwilligung zur Weitergabe</label>'+sel('consent_key', cbs.map(function(q){ return [q.key, q.text.replace(/\*\*|==|\[([^\]]+)\]\([^)]+\)/g, '$1').slice(0, 60)]; }), 'Bitte wählen')+'</div></div>'
      + (!zips.length || !cbs.length ? '<div class="callout warn">'+I('info',15)+'<div>Im Funnel fehlt noch '+[!zips.length ? 'ein Eingabefeld für die PLZ' : '', !cbs.length ? 'eine Checkbox für die Einwilligung' : ''].filter(Boolean).join(' und ')+'.</div></div>' : '')
      + (dq.length ? '<div class="fld"><label>Tag der Veranstaltung</label>'+sel('date_key', dq.map(function(q){ return [q.key, q.label]; }), c.branch === MK_EV ? 'Bitte wählen' : 'Kein fester Termin')+'<div class="hint">Käufer sehen den Tag vor dem Kauf. Danach verschwindet die Anfrage von selbst.</div></div>' : c.branch === MK_EV ? '<div class="callout warn">'+I('info',15)+'<div>Im Funnel fehlt noch die Frage nach dem Datum. Füge im Editor den Abschnitt „Datum und Ort“ ein.</div></div>' : '')
      + (cq && mkPasses(cq.text) ? '' : '<div class="callout warn">'+I('info',15)+'<div>'+(cq ? 'Der gewählte Text nennt die Weitergabe an Betriebe nicht. ' : '')+'Erst mit einer Zustimmung zur Weitergabe lässt sich der Verkauf einschalten. Den Mustertext bitte rechtlich prüfen lassen.<br><button class="btn sm" style="margin-top:8px" data-mk-copy>Mustertext kopieren</button></div></div>')
      + '<div class="dsec">Vertrauen</div><div class="fld"><label>Wunschzeit für den Rückruf</label>'+sel('callback_key', ch.map(function(q){ return [q.key, q.label]; }), 'Keine')+'<div class="hint">Frage mit Antworten wie „17 bis 19 Uhr“. Käufer sehen sie vor dem Kauf.</div></div>'
      + '<label class="tgl"><span><b>Nummer per SMS bestätigen</b></span><input type="checkbox" data-mk="sms"'+(c.sms ? ' checked' : '')+'><span class="sw"></span></label><div class="hint" style="margin:-6px 0 12px">Nach dem Absenden kommt ein Code aufs Handy. Bestätigte Leads tragen ein Siegel. Wirkt erst, wenn der SMS-Versand im Marktplatz unter „Regeln“ an ist.</div>'
      + (show.length ? '<div class="dsec">Vor dem Kauf sichtbar</div><div class="mkch">'+show.map(function(q){ return '<button type="button" aria-pressed="'+(c.preview_keys.indexOf(q.key) >= 0)+'" data-mk-p="'+esc(q.key)+'">'+esc(q.label)+'</button>'; }).join('')+'</div><div class="hint">Name, Telefon, E-Mail und Freitext bleiben immer verborgen.</div>' : '')
      + (ch.length ? '<div class="dsec">Starke Antworten</div><div class="hint" style="margin:0 0 10px">Was spricht für einen guten Auftrag? Das hebt den Score.</div>'+ch.map(function(q){ return '<div class="fld"><label>'+esc(q.label)+'</label><div class="mkch">'+q.opts.map(function(o){ return '<button type="button" aria-pressed="'+((c.signals[q.key] || []).indexOf(o) >= 0)+'" data-mk-s="'+esc(q.key)+'" data-v="'+esc(o)+'">'+esc(o)+'</button>'; }).join('')+'</div></div>'; }).join('') : '')
      + (d.buyers.length ? '<div class="dsec">Eigener '+(c.min_price_cents ? 'Höchstpreis' : 'Preis')+' je Kunde</div>'+d.buyers.map(function(b){ return '<div class="crow"><b style="flex:1;min-width:0">'+esc(b.name)+'</b><input class="inp" style="width:110px" aria-label="Preis für '+esc(b.name)+' in Euro" inputmode="decimal" data-mk-c="'+esc(b.id)+'" value="'+(c.client_prices[b.id] != null ? mkEur(c.client_prices[b.id]) : '')+'" placeholder="Standard"></div>'; }).join('') : '');
  };
  modal({title:'Marktplatz', sub:f.name, size:'mid', body:'<div id="mkb">'+body()+'</div>', foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-mk-ok>Speichern</button>', onOpen:function(el, close){
    el.addEventListener('click', async function(e){
      var x = e.target.closest('[data-mk-p],[data-mk-s],[data-mk-copy],[data-mk-ok]'), k, v, a, i; if(!x) return;
      if(x.hasAttribute('data-mk-copy')) return copyText(MK_TEXT, 'Mustertext kopiert');
      if(x.hasAttribute('data-mk-p') || x.hasAttribute('data-mk-s')){
        k = x.getAttribute('data-mk-p'); if(k){ a = c.preview_keys; v = k; } else { k = x.getAttribute('data-mk-s'); a = c.signals[k] = c.signals[k] || []; v = x.getAttribute('data-v'); }
        i = a.indexOf(v); if(i < 0) a.push(v); else a.splice(i, 1);
        x.setAttribute('aria-pressed', i < 0); return;
      }
      /* Reihenfolge der Vorschau = Reihenfolge im Funnel */
      c.preview_keys = qs.map(function(q){ return q.key; }).filter(function(q){ return c.preview_keys.indexOf(q) >= 0; });
      x.disabled = true;
      try{
        if(c.enabled && (!c.branch || !c.price_cents || !c.zip_key || !c.consent_key)) throw new Error('Es fehlen noch Branche, Preis, PLZ-Feld oder Einwilligung.');
        if(c.enabled && c.branch === MK_EV && !c.date_key) throw new Error('Für „Events & Verleih“ fehlt noch die Frage nach dem Datum.');
        if(c.enabled && !mkPasses((qs.filter(function(q){ return q.key === c.consent_key; })[0] || {}).text)) throw new Error('Der Einwilligungstext muss die Weitergabe an Betriebe nennen.');
        if(c.min_price_cents && c.min_price_cents >= c.price_cents) throw new Error('Der Mindestpreis muss unter dem Höchstpreis liegen.');
        await mkCall('market_funnel_save', {p_funnel:f.id, p:c}); close();
        /* Der Player fragt nur nach dem Code, wenn es im veröffentlichten Funnel steht */
        var sms = !!(c.enabled && c.sms); if(sms !== !!(f.settings || {}).sms){ snap(true); f.settings = f.settings || {}; if(sms) f.settings.sms = true; else delete f.settings.sms; touch(); return toast('Gespeichert. Veröffentliche den Funnel, damit die SMS-Bestätigung ' + (sms ? 'startet' : 'endet') + '.'); }
        toast(c.enabled ? 'Neue Anfragen kommen jetzt auf den Marktplatz' : 'Gespeichert');
      }catch(err){ x.disabled = false; toast(err.message); }
    });
    el.addEventListener('input', function(e){ var x = e.target, k = x.getAttribute('data-mk'), b = x.getAttribute('data-mk-c'); if(k === 'price') c.price_cents = mkCents(x.value); if(k === 'min') c.min_price_cents = mkCents(x.value) || 100; if(k === 'price' || k === 'min'){ var ex = el.querySelector('[data-mk-ex]'); if(ex) ex.textContent = mkSteps(c); } if(b){ if(x.value.trim()) c.client_prices[b] = mkCents(x.value); else delete c.client_prices[b]; } });
    el.addEventListener('change', function(e){ var x = e.target, k = x.getAttribute('data-mk'); if(!k || k === 'price' || k === 'min') return; if(k === 'byscore'){ c.min_price_cents = x.checked ? Math.max(100, Math.round(c.price_cents * .4 / 100) * 100) : null; el.querySelector('#mkb').innerHTML = body(); return; } c[k] = k === 'enabled' || k === 'sms' ? x.checked : k === 'max_buyers' || k === 'days' ? +x.value : x.value; if(k === 'branch') mkDateKey(c, qs); if(k === 'consent_key' || k === 'branch' || k === 'date_key') el.querySelector('#mkb').innerHTML = body(); });
  }});
}

/* ---------- Kunde: Zugang, Gebiet, Guthaben ---------- */
function mkTab(){ return '<div id="mkt"><div class="hint">Wird geladen …</div></div>'; }
async function mkTabMount(el, c){
  var box = el.querySelector('#mkt'), b; if(!box) return;
  try{ b = (await mkCall('market_me', {p_client:c.id})).client || {enabled:false, balance:0, branches:[], zips:[]}; }catch(e){ box.innerHTML = '<div class="hint">'+esc(e.message)+'</div>'; return; }
  var store = async function(){ try{ await mkCall('market_buyer_save', {p_client:c.id, p:{enabled:b.enabled, branches:b.branches, zips:b.zips}}); }catch(e){ toast(e.message); } };
  box.innerHTML = '<label class="tgl"><span><b>Zugang zum Marktplatz</b></span><input type="checkbox" data-mb-on'+(b.enabled ? ' checked' : '')+'><span class="sw"></span></label><div class="hint" style="margin:-6px 0 4px">'+esc(c.name)+' sieht dann im Menü den Punkt „Marktplatz“ und kann dort Leads mit Guthaben freischalten.</div>'
    + '<div class="dsec">Branchen</div><div class="mkch">'+INDUSTRIES.map(function(x){ return '<button type="button" data-mb-b="'+esc(x)+'" aria-pressed="'+(b.branches.indexOf(x) >= 0)+'">'+esc(x)+'</button>'; }).join('')+'</div><div class="hint">Ohne Auswahl: alle Branchen.</div>'
    + '<div class="dsec">Gebiet</div><div class="fld"><label>PLZ oder Anfang davon</label><input class="inp" data-mb-z value="'+esc(b.zips.join(', '))+'" placeholder="90, 91, 9605" inputmode="text"><div class="hint">„90“ steht für alle PLZ, die mit 90 beginnen. Leer: ganz Deutschland.</div></div>'
    + '<div class="dsec">Testguthaben</div><div class="crow"><div style="flex:1"><b data-mb-bal>'+mkEur(b.balance)+' €</b><div class="sub">Verfügbar</div></div><input class="inp" style="width:110px" data-mb-a inputmode="decimal" placeholder="500" aria-label="Betrag in Euro"><button class="btn" data-mb-top>Aufladen</button></div>';
  box.addEventListener('click', async function(e){
    var x = e.target.closest('[data-mb-b],[data-mb-top]'); if(!x) return;
    if(x.hasAttribute('data-mb-b')){ var v = x.getAttribute('data-mb-b'), i = b.branches.indexOf(v); if(i < 0) b.branches.push(v); else b.branches.splice(i, 1); x.setAttribute('aria-pressed', i < 0); store(); return; }
    var inp = box.querySelector('[data-mb-a]'), n = mkCents(inp.value); if(!n) return toast('Bitte einen Betrag eingeben');
    x.disabled = true; try{ b.balance = await mkCall('market_topup', {p_client:c.id, p_amount:n, p_note:'Testguthaben'}); box.querySelector('[data-mb-bal]').textContent = mkEur(b.balance) + ' €'; inp.value = ''; toast('Guthaben gebucht'); }catch(err){ toast(err.message); } x.disabled = false;
  });
  box.addEventListener('change', function(e){
    var x = e.target; if(x.hasAttribute('data-mb-on')){ b.enabled = x.checked; store(); toast(x.checked ? 'Marktplatz freigeschaltet' : 'Zugang entfernt'); }
    if(x.hasAttribute('data-mb-z')){ var z = x.value.split(/[\s,;]+/).filter(Boolean); if(z.some(function(p){ return !/^\d{1,5}$/.test(p); })) return toast('Bitte nur PLZ oder ihren Anfang eingeben, z. B. 90, 9605'); b.zips = z; store(); toast('Gebiet gespeichert'); }
  });
}
