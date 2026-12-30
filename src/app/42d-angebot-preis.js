/* ---------- Preis aus dem Angebot auch für neue Anfragen übernehmen ----------
   Neue Angebote holen ihre Preise aus dem Funnel (offerPos). Wer im Angebot einen Preis ändert, ändert nur dieses eine; ein Klick auf
   „Auch für neue Anfragen übernehmen“ schreibt ihn an die Antwort im Funnel, Live-Stand und Entwurf. Bestehende Anfragen und Angebote bleiben.
   Darf der Admin immer, der Kunde nur mit clients.data.offer.prices. Gespeichert über offer_price (supabase/angebote.sql), Verlauf in price_log. */
function offerMay(l){ return isAdmin() || !!offerConf(ofClient(l)).prices; }
/* Was Besucher sehen: der Live-Stand, sonst der Entwurf */
function ofLive(f){ return f ? f.published || f : null; }
/* Preisstellen im Funnel zu den Antworten dieser Anfrage: t = Name der Position, was = Betrag in der Anfrage, now = Preis im Funnel, qty = Menge bei „pro Einheit“ */
function offerRefs(l){
  var s = ofLive(getF(l.funnelId)), a = l.answers || {}, its = (l.items || []).filter(function(i){ return +i.amount; }), out = [], qty = 0, unit = ''; if(!s || !its.length) return out;
  var st = s.settings || {}, was = function(t, u){ var i = its.filter(function(x){ return x.label === t && !!x.detail === u; })[0]; return i ? +i.amount : 0; };
  var add = function(r){ if(!out.some(function(x){ return x.kind === r.kind && x.key === r.key && x.opt === r.opt; })) out.push(r); };
  if(+st.basePrice){ var bt = st.baseLabel || 'Grundpreis'; add({t:bt, kind:'base', key:'', opt:'', now:+st.basePrice, was:was(bt, false)}); }
  FP.allBlocks(s).forEach(function(b){
    var k = b.props && b.props.key || b.id, v = a[k], os = b.props && b.props.options || []; if(b.type !== 'choice' || v == null || !os.some(function(o){ return +o.price || +o.unitPrice; })) return;
    [].concat(v).forEach(function(id){ var o = os.filter(function(x){ return x.id === id; })[0]; if(!o || !o.label) return;
      if(+o.price || !+o.unitPrice) add({t:o.label, kind:'price', key:k, opt:id, now:+o.price || 0, was:was(o.label, false)});
      if(+o.unitPrice){ if(!qty){ var T0 = FP.computeTotal(s, a); qty = T0.qty == null ? 1 : T0.qty; unit = T0.unit; } if(qty > 0) add({t:o.label, kind:'unitPrice', key:k, opt:id, now:+o.unitPrice, was:was(o.label, true), qty:qty, unit:unit}); }
    });
  });
  return out;
}
/* Neuer Funnel-Preis zu einer Position, null = nichts zu übernehmen (unverändert, umbenannt, doppelt oder nicht eindeutig umzurechnen) */
function offerNext(l, o, p, refs){
  if(!!o.net !== !!offerConf(ofClient(l)).net) return null;
  var t = String(p.t || '').trim(), m = refs.filter(function(r){ return String(r.t).trim() === t; }), r = m[0], a = ofNum(p.p), cent = function(n){ return Math.round(n * 100) / 100; };
  if(m.length !== 1 || !(a > 0) || r.kind === 'unitPrice' && (p.q === '' || p.q == null ? 1 : ofNum(p.q)) !== 1) return null;
  var v = cent(r.qty ? a / r.qty : a); return !(v > 0) || cent(a) === cent(r.was) || v === cent(r.now) ? null : {r:r, v:v};
}
function ofPer(r, n){ return ofEur(n).replace(/,00(?=\D*$)/, '') + (r.kind === 'unitPrice' ? ' pro ' + (r.unit || 'Einheit') : ''); }
/* Preis in einem Stand {pages, settings} setzen, überall wo noch der alte steht (gleich wie price_put in der Datenbank) */
function pricePut(st, c){
  if(!st) return 0; var n = 0;
  if(c.kind === 'base'){ if(st.settings && (+st.settings.basePrice || 0) === c.from){ st.settings.basePrice = c.to; n++; } return n; }
  FP.allBlocks(st).forEach(function(b){ if(b.type !== 'choice' || (b.props && b.props.key || b.id) !== c.key) return; (b.props && b.props.options || []).forEach(function(o){ if(o.id === c.opt && (+o[c.kind] || 0) === c.from){ o[c.kind] = c.to; n++; } }); });
  return n;
}
/* Hier im Browser nachziehen: Entwurf, Live-Stand, Abgleich-Stand und „Rückgängig“ im Editor. Sonst schriebe das nächste Speichern den alten Preis zurück. */
function priceApply(f, c){
  if(!f) return 0; var n = pricePut(f, c) + pricePut(f.published, c), j = SNAP.funnels[f.id], put = function(s){ var o = JSON.parse(s); return pricePut(o, c) ? JSON.stringify(o) : s; };
  if(j){ var o = JSON.parse(j); if(pricePut(o, c) + pricePut(o.published, c)) SNAP.funnels[f.id] = JSON.stringify(o); }
  if(S.fid === f.id){ S.hist = (S.hist || []).map(put); S.fut = (S.fut || []).map(put); }
  if(n) f._dirty = null; return n;
}
async function offerPrice(l, r, to){
  var f = getF(l.funnelId), c = {kind:r.kind, key:r.key, opt:r.opt, from:r.now, to:to, label:r.t};
  if(!REMOTE){ priceApply(f, c); (db.priceLog = db.priceLog || []).unshift({client_id:f.clientId, label:c.label, kind:c.kind, p_from:c.from, p_to:c.to, by_name:(S.user && S.user.name) || '', at:new Date().toISOString()}); save(); return; }
  var x = await sb.rpc('offer_price', {p_lead:l.id, p:c}); if(x.error) throw x.error;
  if(x.data && x.data.now != null){ priceApply(f, Object.assign({}, c, {to:+x.data.now})); var e = new Error('Im Funnel stehen inzwischen ' + ofPer(r, +x.data.now) + '. Bitte noch einmal prüfen.'); e.now = true; throw e; }
  priceApply(f, c); pubFresh(f.id);
}
/* ---- Zeile unter einer geänderten Position ---- */
function offerNx(el, l, o){
  var refs = offerMay(l) ? offerRefs(l) : [], done = {}, t = null, busy = false, id = function(r){ return r.kind + '|' + r.key + '|' + r.opt; };
  var one = function(i){
    var p = o.pos[i], tt = p && String(p.t || '').trim(), d = p && refs.filter(function(r){ var x = done[id(r)]; return x && String(r.t).trim() === tt && x.p === ofNum(p.p); })[0], n = p && !d && refs.length ? offerNext(l, o, p, refs) : null;
    return d ? '<span class="ofnd">' + I('check', 14) + 'Gilt jetzt auch für neue Anfragen</span><button type="button" class="btn ghost sm" data-nxback>Rückgängig</button>'
      : n ? '<button type="button" class="btn sm" data-nxgo="' + n.v + '">Auch für neue Anfragen übernehmen</button><span class="ofns">Im Funnel dann ' + esc(ofPer(n.r, n.v)) + (n.r.now ? ' statt ' + esc(ofPer(n.r, n.r.now)) : ' statt ohne Aufpreis') + '</span>' : '';
  };
  var paint = function(){ clearTimeout(t); $$('.ofp', el).forEach(function(w){ var h = one(+w.dataset.i), x = w.querySelector('.ofnx'); if(x && x._h !== h){ x._h = h; x.innerHTML = h; } }); };
  el.addEventListener('click', async function(e){
    var g = e.target.closest('[data-nxgo],[data-nxback]'); if(!g || busy) return;
    var p = o.pos[+g.closest('.ofp').dataset.i], go = g.hasAttribute('data-nxgo'), n = go ? offerNext(l, o, p, refs) : null, r = go ? n && n.r : refs.filter(function(x){ return done[id(x)] && String(x.t).trim() === String(p.t || '').trim(); })[0];
    if(!r || go && String(n.v) !== g.dataset.nxgo) return paint(); /* Preis gerade noch geändert: erst zeigen, was gilt */
    busy = true; g.disabled = true; var old = r.now;
    try{ await offerPrice(l, r, go ? n.v : done[id(r)].from); if(go) done[id(r)] = {from:done[id(r)] ? done[id(r)].from : old, p:ofNum(p.p)}; else delete done[id(r)]; }
    catch(err){ toast(err.now ? err.message : /offer_price|schema cache/i.test(err.message || '') ? 'Datenbank-Update fehlt: supabase/angebote.sql ausführen.' : 'Nicht übernommen: ' + (err.message || err)); }
    busy = false; g.disabled = false; refs = offerRefs(l); paint();
  });
  /* Beim Tippen kurz warten, sonst flackert die Zeile mit jeder Ziffer */
  return {now:paint, soon:function(){ clearTimeout(t); t = setTimeout(paint, 400); }};
}
/* ---- Abgleich im Admin-Dashboard: Preise, die ein Kunde inzwischen geändert hat ---- */
var PRICE_ID = null, PRICE_COLS = 'id,funnel_id,client_id,kind,key,opt,label,p_from,p_to,by_id,by_name,at';
async function priceMark(){ PRICE_ID = null; var r = await sb.from('price_log').select('id').order('id', {ascending:false}).limit(1); if(!r.error) PRICE_ID = r.data && r.data[0] ? r.data[0].id : 0; }
async function priceSync(){
  if(!REMOTE || !realAdmin() || PRICE_ID == null) return 0;
  var r = await sb.from('price_log').select(PRICE_COLS).gt('id', PRICE_ID).order('id').limit(500), n = 0; if(r.error) throw r.error;
  (r.data || []).forEach(function(x){ PRICE_ID = Math.max(PRICE_ID, x.id); n += priceApply(getF(x.funnel_id), {kind:x.kind, key:x.key, opt:x.opt, from:+x.p_from, to:+x.p_to}); });
  return n;
}
/* ---- Kundenfenster → Angebote: wer hat welchen Preis geändert ---- */
async function offerLogPaint(el, c){
  var w = el.querySelector('[data-oflog]'), rows; if(!w) return;
  if(REMOTE){ var r = await sb.from('price_log').select(PRICE_COLS).eq('client_id', c.id).order('id', {ascending:false}).limit(8); if(r.error || !w.isConnected) return; rows = r.data || []; }
  else rows = (db.priceLog || []).filter(function(x){ return x.client_id === c.id; }).slice(0, 8);
  if(!rows.length) return;
  w.innerHTML = '<div class="dsec">Zuletzt geänderte Preise</div>' + rows.map(function(x){ var k = {kind:x.kind === 'unitPrice' ? 'unitPrice' : 'price'}; return '<div class="crow"><div style="flex:1;min-width:0"><b>' + esc(x.label || 'Preis') + '</b><div class="sub">' + esc([x.by_name, fmtTs(Date.parse(x.at))].filter(Boolean).join(' · ')) + '</div></div><span>' + (+x.p_from ? esc(ofPer(k, +x.p_from)) : 'inklusive') + ' → <b>' + (+x.p_to ? esc(ofPer(k, +x.p_to)) : 'inklusive') + '</b></span></div>'; }).join('');
}
