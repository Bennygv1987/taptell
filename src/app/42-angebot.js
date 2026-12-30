/* ---------- Angebote: Zusatz-Modul je Kunde (clients.data.offer.on, Standard aus) ----------
   Aus einer Anfrage werden ein fertiger E-Mail-Text (mit Angebot im Anhang oder nur mit dem Preis) und ein Angebot in einer von drei
   Vorlagen, alles bearbeitbar. TapTell verschickt davon nichts: Text kopieren, PDF laden (42b-angebot-pdf.js), senden aus dem eigenen Postfach.
   Gespeichert wird nur über offer_save (supabase/angebote.sql): prüft Zugriff und Modul, vergibt die Nummer. Liegt in leads.offer. */
var OF_STY = [['klar', 'Klar', 'Klassischer Brief, viel Weißraum'], ['buehne', 'Bühne', 'Dunkler Kopf mit großem Preis'], ['karten', 'Karten', 'Modern, in ruhigen Flächen']];
function offerConf(c){ return ((c && c.data) || {}).offer || {}; }
/* Kunde einer Anfrage; das Beispiel in den Vorlagen (42c-vorlagen.js) bringt ihn als $c mit */
function ofClient(l){ return l.$c || leadClient(l); }
function offerOn(l){ return notFb(l) && !isBw(l) && !!offerConf(leadClient(l)).on; }
function ofNum(v){ v = String(v == null ? '' : v).trim(); if(v.indexOf(',') >= 0) v = v.replace(/\./g, '').replace(',', '.'); else if(/^-?\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, ''); return parseFloat(v) || 0; }
function ofEur(n){ return (Math.round(n * 100) / 100).toLocaleString('de-DE', {style:'currency', currency:'EUR'}); }
function ofShow(n){ return n ? (Math.round(n * 100) / 100).toLocaleString('de-DE', {minimumFractionDigits:n % 1 ? 2 : 0, maximumFractionDigits:2}) : ''; }
function ofDate(k){ return /^\d{4}-\d\d-\d\d$/.test(k || '') ? k.split('-').reverse().join('.') : ''; }
/* Rechnet in Cent, damit Summe, Rabatt und Steuer auf dem Papier genau aufgehen */
function offerSum(o){
  var c = function(n){ return Math.round(n * 100); }, sub = 0;
  (o.pos || []).forEach(function(p){ sub += c(ofNum(p.p) * (p.q === '' || p.q == null ? 1 : ofNum(p.q))); });
  var pct = Math.min(100, Math.max(0, ofNum(o.disc))), off = Math.round(sub * pct / 100), base = sub - off, vat = ofNum(o.vat);
  var tax = o.net ? Math.round(base * vat / 100) : Math.round(base - base / (1 + vat / 100)), total = o.net ? base + tax : base;
  return {sub:sub / 100, pct:pct, off:off / 100, net:(total - tax) / 100, vat:vat, tax:tax / 100, total:total / 100, old:(o.net ? Math.round(sub * (1 + vat / 100)) : sub) / 100};
}
function offerFootDef(c){ var d = c.data || {}; return [[c.name, d.street, [d.zip, d.city].filter(Boolean).join(' ')], [d.phone, c.contact, String(d.website || '').replace(/^https?:\/\//, '').replace(/\/$/, '')]].map(function(b){ return b.filter(Boolean).join('\n'); }).filter(Boolean).join('\n\n'); }
/* Bild der gewählten Antwort, z. B. der Tisch aus dem Konfigurator */
function offerPic(l){
  var f = getF(l.funnelId), a = l.answers || {}, hit = ''; if(!f) return '';
  FP.allBlocks(f).forEach(function(b){ if(b.type !== 'choice') return; var v = a[b.props.key || b.id]; if(v == null) return; [].concat(v).forEach(function(id){ var o = (b.props.options || []).filter(function(x){ return x.id === id; })[0]; if(o && o.img && !hit) hit = o.img; }); });
  return hit;
}
/* Positionen aus den Antworten: jede Auswahl mit Preis, dazu die gewählten Antworten ohne Aufpreis aus denselben Fragen („inklusive“).
   Hat der Funnel keine Preise, eine Position mit allen Angaben, dann fehlt nur noch der Preis. */
function offerPos(l){
  var f = getF(l.funnelId), a = l.answers || {}, pick = [], its = (l.items || []).filter(function(i){ return +i.amount; }).map(function(i){ return {t:i.label, d:i.detail || '', q:'1', p:ofShow(+i.amount)}; });
  if(f) FP.allBlocks(f).forEach(function(b){ if(b.type !== 'choice') return; var v = a[b.props.key || b.id], os = b.props.options || [], pr = function(o){ return +o.price || +o.unitPrice; }; if(v == null) return; [].concat(v).forEach(function(id){ var o = os.filter(function(x){ return x.id === id; })[0]; if(o && o.label) pick.push({t:o.label, p:!!pr(o), prod:os.some(pr), k:b.props.key || ''}); }); });
  if(!its.length){ var d = pick.filter(function(x){ return !/zeit|termin|wann|entscheid|kontakt|anrede|budget/i.test(x.k); }).map(function(x){ return x.t; }).join(', '); return [{t:offerConf(ofClient(l)).title || (d ? 'Ihre Auswahl' : ''), d:d, q:'1', p:l.total ? ofShow(+l.total) : ''}]; }
  var out = [], rest = its.slice();
  pick.forEach(function(x){ if(!x.prod) return; if(!x.p) return out.push({t:x.t, d:'', q:'1', p:''}); for(var i = 0; i < rest.length; i++) if(rest[i].t === x.t) return out.push(rest.splice(i, 1)[0]);
    /* Preis kam erst später in den Funnel (offerPrice): in dieser Anfrage war die Antwort noch ohne Aufpreis */
    if((l.fields || []).some(function(y){ return String(y.value || '').indexOf(x.t) >= 0; }) && !out.some(function(y){ return y.t === x.t; })) out.push({t:x.t, d:'', q:'1', p:''}); });
  return rest.concat(out);
}
/* ---- E-Mail an den Interessenten: Text aus der Vorlage des Kunden, gefüllt mit den Angaben und dem Preis ---- */
var OF_DEF = {mSub:'Ihr Angebot von {{betrieb}}', mSubP:'Ihre Anfrage bei {{betrieb}}',
  mTxt:'Guten Tag {{name}},\n\nvielen Dank für Ihre Anfrage. Im Anhang finden Sie Ihr persönliches Angebot {{nummer}}.\n\nDas haben Sie ausgewählt:\n{{auswahl}}\n\nGesamtpreis: {{preis}}\n{{rabatt}}\nDas Angebot gilt bis zum {{gueltig}}.\n\n{{schritt}}\n\nViele Grüße\n{{ansprechpartner}}\n{{betrieb}}\nTelefon {{telefon}}',
  mTxtP:'Guten Tag {{name}},\n\nvielen Dank für Ihre Anfrage. Wir haben Ihre Angaben geprüft und den Preis für Sie berechnet.\n\nDas haben Sie ausgewählt:\n{{auswahl}}\n\nGesamtpreis: {{preis}}\n{{rabatt}}\nDer Preis gilt bis zum {{gueltig}}. Auf Wunsch schicken wir Ihnen gerne ein ausführliches Angebot.\n\n{{schritt}}\n\nViele Grüße\n{{ansprechpartner}}\n{{betrieb}}\nTelefon {{telefon}}'};
/* Vorlagen: „Standard“ steht direkt in clients.data.offer (mSub, mTxt mit Angebot, mSubP, mTxtP nur mit Preis), weitere in offer.tpl =
   [{id, n, m, who, tel, mail, mSub, mTxt, mSubP, mTxtP}]. m = Mitarbeiter: gilt automatisch für Anfragen, die ihm zugewiesen sind.
   Leere Felder erben vom Standard, der vom mitgelieferten Text. */
function ofTpl(c, id){ return id ? (offerConf(c).tpl || []).filter(function(t){ return t.id === id; })[0] || null : null; }
function ofRaw(c, tp, key){ return (tp && tp[key]) || offerConf(c)[key] || OF_DEF[key]; }
function ofLast(c, id){ try{ if(id == null) return localStorage.getItem('tt-oftpl-' + c.id) || ''; localStorage.setItem('tt-oftpl-' + c.id, id); }catch(e){} return ''; }
/* Zugewiesener Mitarbeiter zuerst, sonst die zuletzt auf diesem Gerät gewählte Vorlage */
function ofPick(l){
  var c = ofClient(l), T = offerConf(c).tpl || [], w = whoOf(l), x = w && T.filter(function(t){ return t.m === w.id; })[0]; if(x) return x.id;
  var id = c ? ofLast(c) : ''; x = ofTpl(c, id); return x && !(w && x.m) ? id : '';
}
function ofContact(l, id){
  var c = ofClient(l) || {}, k = offerConf(c), d = c.data || {}, tp = ofTpl(c, id) || {}, w = whoOf(l), m = tp.m && (d.team || []).filter(function(x){ return x.id === tp.m; })[0];
  return {who:tp.who || (m && m.n) || (w ? w.n : k.who || d.person || ''), tel:tp.tel || k.tel || d.phone || '', mail:tp.mail || k.mail || c.contact || ''};
}
function ofLabel(s){ return String(s || '').replace(/\s*\([^)]*\)\s*$/, '').replace(/[{}]/g, '').trim(); }
/* Antworten, die sich als Platzhalter einsetzen lassen: {{Größe}} */
function ofAnswers(l){ return (l.fields || []).filter(function(f){ return f.label && f.value && !/name|mail|einwilligung|datenschutz/i.test(f.label); }).map(function(f){ return {n:ofLabel(f.label), v:String(f.value)}; }); }
/* mark = eingesetzte Werte für die Vorschau mit \u0001 … \u0002 umschließen; miss sammelt Platzhalter, die es hier nicht gibt */
function offerMail(l, o, mark, miss){
  var c = ofClient(l) || {name:'', data:{}}, only = o.mode === 'mail', S0 = offerSum(o), tp = ofTpl(c, o.tpl), nm = String(o.name || '').trim().split(/\s+/), v = {
    name:o.name || '', vorname:nm[0] || '', nachname:nm.slice(1).join(' ') || nm[0] || '', nummer:(l.offer && l.offer.no) || '', betrieb:c.name || '', ansprechpartner:o.who || '', telefon:o.tel || '', mail:o.mail || '', gueltig:ofDate(o.until), schritt:o.ctaX || '',
    preis:S0.total ? ofEur(S0.total) + (S0.vat ? ' inkl. MwSt.' : '') : '', rabatt:S0.off ? pct2(S0.pct) + ' % ' + (o.discT || 'Rabatt') + ' sind schon abgezogen, Sie sparen ' + ofEur(S0.old - S0.total) + '.' : '',
    auswahl:(o.pos || []).filter(function(p){ return p.t || p.d; }).map(function(p){ var q = String(p.q == null ? '' : p.q).trim(); return '• ' + (q && q !== '1' ? q + ' × ' : '') + (p.t || '') + (p.d ? (p.t ? ': ' : '') + String(p.d).replace(/\s*\n\s*/g, ', ') : ''); }).join('\n')
  }, ans = {};
  ofAnswers(l).forEach(function(a){ ans[a.n.toLowerCase()] = a.v; });
  var val = function(x){ x = x.toLowerCase(); if(Object.prototype.hasOwnProperty.call(v, x)) return v[x]; if(Object.prototype.hasOwnProperty.call(ans, x)) return ans[x]; if(miss && miss.indexOf(x) < 0) miss.push(x); return ''; };
  /* Bleibt ein Platzhalter leer, verschwindet seine Zeile bzw. die Lücke davor */
  var fill = function(s){ return String(s).split('\n').map(function(z){ var n = 0, full = 0, y = z.replace(/( ?)\{\{\s*([^{}]+?)\s*\}\}/g, function(m, sp, x){ n++; var w = val(x); if(!w) return ''; full++; return sp + (mark ? '\u0001' + w + '\u0002' : w); }); return n && !full && (!y.trim() || /\bgilt\b|:\s*$/i.test(y) || /^\s*(telefon|tel\.?|mobil|e-?mail|mail)\s*$/i.test(y)) ? null : y; }).filter(function(z){ return z !== null; }).join('\n').replace(/\n{3,}/g, '\n\n').replace(/MwSt\.(\u0002?)\.(?!\.)/g, 'MwSt.$1').trim(); };
  return {to:l.email || '', sub:o.mSub != null ? o.mSub : fill(ofRaw(c, tp, only ? 'mSubP' : 'mSub')).replace(/\n/g, ' '), txt:o.mTxt != null ? o.mTxt : fill(ofRaw(c, tp, only ? 'mTxtP' : 'mTxt'))};
}
function offerFile(l, o){ return ['Angebot', (l.offer && l.offer.no) || '', o.name || ''].filter(Boolean).join(' ').replace(/[\\/:*?"<>|\s]+/g, '-') + '.pdf'; }
function offerNew(l){
  var c = ofClient(l), k = offerConf(c), d = c.data || {}, nm = l.name || '', tp = ofPick(l), ct = ofContact(l, tp);
  var ans = function(re){ var x = (l.fields || []).filter(function(y){ return !/mail/i.test((y.label || '') + (y.key || '')) && y.inputType !== 'email' && re.test(y.label || '') || re.test(y.key || ''); })[0]; return x ? String(x.value || '') : ''; };
  return {mode:k.mode || 'pdf', tpl:tp, style:k.style || 'klar', title:k.title || 'Ihr Angebot', name:nm, street:ans(/stra(ß|ss)e|anschrift|adresse/i), city:[ans(/^plz|postleitzahl/i), ans(/^(ort|stadt|wohnort)/i)].filter(Boolean).join(' '),
    date:dayKey(Date.now()), until:dayKey(Date.now() + (+k.days || 30) * 864e5),
    intro:k.intro || 'Guten Tag {{name}},\nvielen Dank für Ihre Anfrage. Auf Basis Ihrer Angaben bieten wir Ihnen gerne Folgendes an:',
    pos:offerPos(l), disc:k.disc || '', discT:k.discT || 'Rabatt', vat:k.vat == null ? '19' : k.vat, net:!!k.net, pic:!!offerPic(l),
    cond:k.cond || '', ctaT:k.ctaT || 'Beratung bei uns vor Ort', ctaX:k.ctaX || 'Sehen und fühlen Sie alles in Ruhe, bevor Sie sich entscheiden. Rufen Sie uns kurz an, wir finden einen Termin.',
    who:ct.who, tel:ct.tel, mail:ct.mail, foot:k.foot || offerFootDef(c)};
}

/* ---- Die drei Vorlagen: gleicher Inhalt, eigener Kopf und eigene Flächen ---- */
var OF_CSS = "@font-face{font-family:Inter;src:url(%O/assets/fonts/inter-latin-var.woff2) format('woff2');font-weight:100 900}@page{size:A4;margin:13mm 0 11mm}@page:first{margin-top:0}*{box-sizing:border-box;margin:0;padding:0}html,body{background:#fff}body{font:400 12.5px/1.55 Inter,system-ui,sans-serif;color:#16181b;-webkit-print-color-adjust:exact;print-color-adjust:exact;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}"
  + '.pg{width:210mm;min-height:285mm;padding:0 17mm;display:flex;flex-direction:column}header{display:flex;justify-content:space-between;align-items:center;gap:24px;padding-top:14mm}.br{display:flex;align-items:center;gap:12px;font-size:16px;font-weight:650;letter-spacing:-.01em}.br img{max-height:46px;max-width:170px;object-fit:contain}.ct{text-align:right;font-size:11px;color:#6b7077}'
  + '.ad{display:flex;justify-content:space-between;gap:24px;margin-top:11mm}.to{font-size:13px;line-height:1.5}.to small{display:block;font-size:9px;color:#8b9096;margin-bottom:8px}.mt{display:grid;grid-template-columns:auto auto;gap:4px 18px;font-size:11.5px;align-content:start}.mt dt{color:#7b8087}.mt dd{text-align:right;font-weight:550}'
  + 'h1{font-size:34px;line-height:1.1;font-weight:650;letter-spacing:-.03em;margin-top:9mm}.in{margin-top:12px;max-width:150mm;color:#3e4349;white-space:pre-line}'
  + 'table{width:100%;border-collapse:collapse;margin-top:7mm}thead{display:table-header-group}tr{break-inside:avoid}th{font-size:10.5px;font-weight:600;color:#7b8087;text-align:left;padding:0 0 8px;border-bottom:1.5px solid var(--a)}td{padding:10px 0;border-bottom:1px solid #ebecee;vertical-align:top}td b{display:block;font-weight:600}td small{display:block;font-size:11px;color:#6b7077;white-space:pre-line}th.r,td.r{text-align:right;white-space:nowrap;padding-left:12px}'
  + '.sm{margin:14px 0 0 auto;width:88mm;break-inside:avoid}.sm div{display:flex;justify-content:space-between;padding:4px 0;color:#5c6168}.sm .dc{margin:6px -12px;padding:9px 12px;border-radius:9px;background:var(--a);color:var(--at);font-weight:650;font-size:14px}.sm .gt{border-top:1.5px solid var(--a);margin-top:6px;padding-top:10px;align-items:baseline;color:#16181b;font-weight:600}.gt b{font-size:25px;letter-spacing:-.03em}.gt s{font-size:14px;font-weight:450;color:#7b8087;margin-right:8px}.sv{text-align:right;font-size:11.5px;color:#5c6168}'
  + '.bt{display:grid;grid-template-columns:1fr 1fr;gap:9mm;margin-top:auto;padding-top:9mm;break-inside:avoid}.bt.one{grid-template-columns:1fr}.bt h2{font-size:13.5px;font-weight:650;margin-bottom:6px}.bt li{list-style:none;padding-left:13px;position:relative;margin-bottom:3px}.bt li:before{content:"";position:absolute;left:0;top:8px;width:5px;height:5px;border-radius:50%;background:var(--a)}.pr{margin-top:8px;font-weight:600}.pr span{display:block;font-weight:400;color:#5c6168}'
  + 'footer{display:flex;justify-content:space-between;gap:20px;border-top:1px solid #ebecee;margin-top:7mm;padding:10px 0 2mm;font-size:9.5px;line-height:1.5;color:#7b8087;break-inside:avoid}footer div{white-space:pre-line}'
  + '.hero{margin:0 -17mm;padding:11mm 17mm 7mm;background:var(--d);color:#f6f3ee}.hero header{padding:0}.hero .br img{background:#fff;padding:7px 9px;border-radius:9px;max-height:52px}.hero .ct,.hero .mt dt{color:rgba(246,243,238,.7)}.hg{display:flex;justify-content:space-between;align-items:center;gap:22px;margin-top:7mm}.hg p{color:rgba(246,243,238,.78);margin-top:8px}.hero h1{margin:0}.pc{width:58mm;height:38mm;border-radius:12px;object-fit:cover;flex:none}.hp{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;border-top:1px solid rgba(255,255,255,.18);margin-top:6mm;padding-top:5mm}.hp .big{font-size:38px;line-height:1;font-weight:650;letter-spacing:-.035em}.hp s{font-size:15px;opacity:.65;margin-right:10px}.hp small{font-size:12px;opacity:.75;margin-left:8px}.bg{display:inline-block;border-radius:99px;padding:5px 13px;background:var(--b);color:var(--bt);font-weight:650;font-size:13.5px;margin-bottom:10px}'
  + '.hero~table,.k table{margin-top:4mm}.hero~table td,.k td{padding:5.5px 0}.hero~.in,.k .in{margin-top:4mm;line-height:1.5}.hero~.bt,.k .bt{padding-top:5mm}.hero~footer,.k footer{margin-top:4mm}'
  + '.k header{padding-top:11mm}.k .cd{background:#f4f3f0;border-radius:16px;padding:4mm 6mm}.k h1{margin-top:4px;font-size:29px}.k .top{display:flex;justify-content:space-between;gap:20px;align-items:flex-end;margin-top:5mm}.k .big{font-size:32px;line-height:1.1;font-weight:650;letter-spacing:-.03em;white-space:nowrap}.k .rt{text-align:right;flex:none}.k .rt s{color:#6b7077;margin-right:8px}.k .two{display:grid;grid-template-columns:1fr 1fr;gap:4mm;margin-top:4mm}.k .two img{width:100%;height:100%;max-height:42mm;min-height:34mm;object-fit:cover;border-radius:16px;display:block}.k .bt{gap:4mm;padding-top:5mm}.k .bt>div{background:#f4f3f0;border-radius:16px;padding:4mm 6mm}.k .bt>.go{background:var(--a);color:var(--at)}.k .go .pr span{color:inherit;opacity:.85}.k td{padding:4px 0}.k .sm{margin-top:8px}.k .sm div{padding:2px 0}.k .sm .dc{padding:7px 12px;margin:4px -12px}.k footer{margin-top:3mm;padding-top:8px}';
function offerHtml(l, o){
  var c = ofClient(l) || {name:'', data:{}}, k = offerConf(c), f = getF(l.funnelId), S0 = offerSum(o), acc = toHex(k.color || (f && f.theme && f.theme.primary) || '#1f2937'), lum = function(h){ var n = parseInt(h.slice(1), 16); return (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255; };
  if(!/^#[0-9a-f]{6}$/i.test(acc)) acc = '#1f2937';
  /* Sehr helle Kundenfarben taugen nicht als Linie und dunkler Kopf */
  var dark = lum(acc) < .45 ? 'color-mix(in srgb,' + acc + ' 55%,#0c0d0f)' : '#17181a', bd = lum(acc) < .32 ? '#ffffff' : acc, line = lum(acc) > .82 ? '#16181b' : acc, on = function(h){ return lum(h) > .6 ? '#16181b' : '#fff'; };
  var logo = '<div class="br">' + (c.logo ? '<img src="' + esc(c.logo) + '" alt="' + esc(c.name) + '">' : esc(c.name)) + '</div>', nl = function(s){ return esc(String(s || '').trim()); };
  var ct = '<div class="ct">' + [o.tel, o.mail].filter(Boolean).map(esc).join('<br>') + '</div>', to = [o.name, o.street, o.city].filter(Boolean).map(esc).join('<br>');
  var meta = '<dl class="mt">' + [['Angebot', (l.offer && l.offer.no) || 'Entwurf'], ['Datum', ofDate(o.date)], ['Gültig bis', ofDate(o.until)]].filter(function(x){ return x[1]; }).map(function(x){ return '<dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl>';
  var intro = '<p class="in">' + nl(String(o.intro || '').replace(/ ?\{\{name\}\}/g, o.name ? ' ' + o.name : '')) + '</p>', rows = (o.pos || []).filter(function(p){ return p.t || p.p; });
  var vatT = S0.vat ? 'inkl. ' + String(S0.vat).replace('.', ',') + ' % MwSt.' : '', dT = esc(o.discT || 'Rabatt'), pT = String(S0.pct).replace('.', ',') + ' %', old = S0.off ? '<s>' + ofEur(S0.old) + '</s>' : '';
  var tab = '<table><thead><tr><th>Leistung</th><th class="r">Menge</th><th class="r">Betrag</th></tr></thead><tbody>' + rows.map(function(p){ var q = p.q === '' || p.q == null ? 1 : ofNum(p.q); return '<tr><td><b>' + esc(p.t) + '</b>' + (p.d ? '<small>' + esc(p.d) + '</small>' : '') + '</td><td class="r">' + esc(p.q || '1') + '</td><td class="r">' + (ofNum(p.p) || !S0.sub ? ofEur(ofNum(p.p) * q) : 'inklusive') + '</td></tr>'; }).join('') + '</tbody></table>';
  var sum = '<div class="sm">' + (S0.off || o.net ? '<div><span>Zwischensumme' + (o.net ? ' netto' : '') + '</span><span>' + ofEur(S0.sub) + '</span></div>' : '') + (S0.off ? '<div class="dc"><span>' + pT + ' ' + dT + '</span><span>−' + ofEur(S0.off) + '</span></div>' : '')
    + (o.net && S0.vat ? '<div><span>MwSt. ' + pct2(S0.vat) + ' %</span><span>' + ofEur(S0.tax) + '</span></div>' : '') + '<div class="gt"><span>Gesamt</span><span>' + old + '<b>' + ofEur(S0.total) + '</b></span></div>' + (!o.net && S0.vat ? '<div class="sv" style="display:block">darin ' + ofEur(S0.tax) + ' MwSt. (' + pct2(S0.vat) + ' %)</div>' : '') + (S0.vat ? '' : '<div class="sv" style="display:block">Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.</div>') + '</div>';
  var cond = String(o.cond || '').split('\n').map(function(x){ return x.trim(); }).filter(Boolean);
  var go = '<div class="go"><h2>' + esc(o.ctaT || '') + '</h2><p>' + nl(o.ctaX) + '</p>' + (o.who || o.tel ? '<p class="pr">' + esc(o.who || c.name) + '<span>' + [o.tel, o.mail].filter(Boolean).map(esc).join(' · ') + '</span></p>' : '') + '</div>';
  var bot = '<div class="bt' + (cond.length ? '' : ' one') + '">' + (cond.length ? '<div><h2>Gut zu wissen</h2><ul>' + cond.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '') + go + '</div>';
  var foot = '<footer>' + String(o.foot || '').split(/\n\s*\n/).map(function(b){ return '<div>' + nl(b) + '</div>'; }).join('') + '</footer>', pic = o.pic ? offerPic(l) : '', H;
  if(o.style === 'buehne') H = '<div class="hero"><header>' + logo + meta + '</header><div class="hg"><div><h1>' + esc(o.title) + '</h1><p>Ihr persönliches Angebot' + (o.name ? '<br>für ' + [o.name, o.street, o.city].filter(Boolean).map(esc).join(', ') : '') + '</p></div>' + (pic ? '<img class="pc" src="' + esc(pic) + '" alt="">' : '') + '</div><div class="hp"><div>' + (S0.off ? '<span class="bg">' + pT + ' ' + dT + ', Sie sparen ' + ofEur(S0.old - S0.total) + '</span><br>' : '') + old + '<span class="big">' + ofEur(S0.total) + '</span><small>' + vatT + '</small></div></div></div>' + intro + tab + sum + bot + foot;
  else if(o.style === 'karten') H = '<header>' + logo + meta + '</header><div class="cd top"><div><h1>' + esc(o.title) + '</h1>' + (S0.off ? '<span class="bg" style="margin:12px 0 0;background:var(--a);color:var(--at)">' + pT + ' ' + dT + '</span>' : '') + '</div><div class="rt">' + old + '<div class="big">' + ofEur(S0.total) + '</div>' + vatT + '</div></div><div class="two"' + (pic ? '' : ' style="grid-template-columns:1fr"') + '><div class="cd">' + (to ? '<div class="to">' + to + '</div>' : '') + intro + '</div>' + (pic ? '<img src="' + esc(pic) + '" alt="">' : '') + '</div>' + tab + sum + bot + foot;
  else H = '<header>' + logo + ct + '</header><div class="ad"><div class="to"><small>' + [c.name, c.data && c.data.street, c.data && [c.data.zip, c.data.city].filter(Boolean).join(' ')].filter(Boolean).map(esc).join(' · ') + '</small>' + to + '</div>' + meta + '</div><h1>' + esc(o.title || 'Angebot') + '</h1>' + intro + tab + sum + bot + foot;
  return '<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>' + esc('Angebot ' + ((l.offer && l.offer.no) || '') + (o.name ? ' ' + o.name : '')) + '</title><style>:root{--a:' + line + ';--at:' + on(line) + ';--b:' + bd + ';--bt:' + on(bd) + ';--d:' + dark + '}' + OF_CSS.replace('%O', location.origin) + '</style></head><body><div class="pg' + (o.style === 'karten' ? ' k' : '') + '">' + H + '</div></body></html>';
}
function pct2(n){ return String(n).replace('.', ','); }
function offerPrint(l, w){
  var h = offerHtml(l, l.offer), bar = '<style>.bar{display:flex;gap:14px;align-items:center;justify-content:center;flex-wrap:wrap;position:sticky;top:0;z-index:9;padding:12px;background:#fff;box-shadow:0 1px 0 #e4e4e7}.bar button{font:600 14px Inter,system-ui;min-height:44px;padding:0 20px;border:0;border-radius:99px;background:#16181b;color:#fff;cursor:pointer}.bar button:active{transform:scale(.97)}@media screen{html,body{background:#e8e8eb}.pg{margin:24px auto;background:#fff;box-shadow:0 10px 40px rgba(0,0,0,.14);overflow:hidden}}@media print{.bar{display:none}}</style>';
  w.document.open(); w.document.write(h.replace('</head>', function(){ return bar + '</head>'; }).replace('<body>', '<body><div class="bar">Im Druckfenster „Als PDF sichern“ wählen<button onclick="print()">Drucken oder als PDF sichern</button></div>')); w.document.close();
}
async function offerSave(l, o){
  if(REMOTE){ var r = await sb.rpc('offer_save', {p_lead:l.id, p_offer:o}); if(r.error) throw r.error; l.offer = r.data; return; }
  var k = offerConf(leadClient(l)), n = 0, no = l.offer && l.offer.no;
  if(!no){ db.leads.forEach(function(x){ var c = leadClient(x), m = x.offer && c === leadClient(l) && /(\d+)$/.exec(x.offer.no || ''); if(m) n = Math.max(n, +m[1]); }); no = (k.prefix || 'AN') + '-' + new Date().getFullYear() + '-' + ('000' + Math.max(n + 1, +k.start || 1)).slice(-4); }
  l.offer = Object.assign({}, o, {no:no, at:new Date().toISOString()}); save();
}
function offerSec(l, D){
  if(!offerOn(l)) return ''; var o = l.offer;
  return '<div class="ldsec"' + D() + ' data-offer><h3>Angebot</h3>' + offerSecIn(l, o) + '</div>';
}
function offerSecIn(l, o){ return '<button type="button" class="ofrow" data-ofopen>' + I('receipt', 18) + '<span><b>' + (o ? esc(o.no) : 'Angebot vorbereitet') + '</b><small>' + (o ? ofEur(offerSum(o).total) + ' · gültig bis ' + ofDate(o.until) : (function(){ var s = offerSum(offerNew(l)).total; return s ? ofEur(s) + ' · nur noch prüfen' : 'Nur der Preis fehlt noch'; })()) + '</small></span>' + '<i class="ofc">' + I('down', 14) + '</i>' + '</button>'; }
function offerModal(l, done){
  var o = l.offer ? clone(l.offer) : offerNew(l), c = leadClient(l), dirty = !l.offer, hasPic = !!offerPic(l);
  var fi = function(k, lb, ph, t){ return '<div class="fld"><label>' + lb + '</label><input class="inp" data-o="' + k + '" value="' + esc(o[k] == null ? '' : o[k]) + '" placeholder="' + esc(ph || '') + '"' + (t ? ' type="' + t + '"' : '') + '></div>'; }, ta = function(k, lb, n, h){ return '<div class="fld"><label>' + lb + '</label><textarea class="inp" rows="' + n + '" data-o="' + k + '">' + esc(o[k] || '') + '</textarea>' + (h ? '<div class="hint">' + h + '</div>' : '') + '</div>'; };
  var posH = function(){ return o.pos.map(function(p, i){ return '<div class="ofp" data-i="' + i + '"><input class="inp" data-p="t" value="' + esc(p.t) + '" placeholder="Leistung" aria-label="Leistung"><input class="inp" data-p="q" value="' + esc(p.q) + '" inputmode="decimal" aria-label="Menge"><input class="inp" data-p="p" value="' + esc(p.p) + '" inputmode="decimal" placeholder="0,00" aria-label="Einzelpreis in Euro"><button type="button" class="btn ghost sm icon" data-pdel aria-label="Position entfernen">' + I('trash', 14) + '</button><input class="inp" data-p="d" value="' + esc(p.d) + '" placeholder="Beschreibung (freiwillig)" aria-label="Beschreibung"><div class="ofnx" role="status"></div></div>'; }).join(''); };
  var mailH = function(){ return '<div class="ofmail"><div class="oft">' + I('mail', 14) + '<b>E-Mail an ' + esc(leadName(l)) + '</b></div>'
    + '<div class="ofln"><span>An</span><b data-mto>' + esc(l.email || 'Keine E-Mail-Adresse') + '</b>' + (l.email ? '<button type="button" class="btn ghost sm icon" data-mcp="to" aria-label="Adresse kopieren">' + I('dup', 14) + '</button>' : '') + '</div>'
    + '<div class="ofln"><label for="ofmsub">Betreff</label><input id="ofmsub" data-m="mSub"><button type="button" class="btn ghost sm icon" data-mcp="sub" aria-label="Betreff kopieren">' + I('dup', 14) + '</button></div>'
    + '<textarea data-m="mTxt" rows="12" aria-label="Text der E-Mail"></textarea><div class="ofmb"><button type="button" class="btn sm" data-mreset hidden>Text zurücksetzen</button><span></span>' + (l.email ? '<button type="button" class="btn sm" data-mopen>Im Mailprogramm öffnen</button>' : '') + '<button type="button" class="btn sm pri" data-mcp="txt">' + I('dup', 13) + 'Text kopieren</button></div></div>'; };
  var seg = '<div class="segf ofk" role="group" aria-label="Was bekommt der Interessent">' + [['pdf', 'Mit Angebot als PDF'], ['mail', 'Nur E-Mail mit Preis']].map(function(x){ return '<button type="button" data-omode="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
  var tplO = function(){ return [['', 'Standard']].concat((offerConf(c).tpl || []).map(function(t){ return [t.id, t.n]; })).map(function(x){ return '<option value="' + esc(x[0]) + '"' + ((ofTpl(c, o.tpl) ? o.tpl : '') === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join(''); };
  var tplH = '<div class="ofq"><label for="oftpl">Vorlage</label><select class="inp" id="oftpl">' + tplO() + '</select><button type="button" class="btn" data-oedit>' + I('edit', 13) + 'Anpassen</button></div>';
  var form = '<div class="dsec">Preis prüfen</div><div class="ofh"><span>Leistung</span><span>Menge</span><span>Einzelpreis €</span></div><div id="ofpos">' + posH() + '</div><button type="button" class="btn sm" data-padd>' + I('plus', 13) + 'Position</button>'
    + '<div class="dsec">Rabatt und Steuer</div><div class="row2">' + fi('disc', 'Rabatt in %', '15') + fi('discT', 'Bezeichnung', 'Rabatt') + '</div><div class="row2"><div class="fld"><label>MwSt.</label><select class="inp" data-o="vat">' + [['19', '19 %'], ['7', '7 %'], ['0', 'Keine (§ 19 UStG)']].map(function(x){ return '<option value="' + x[0] + '"' + (String(o.vat) === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div><div class="fld"><label>Preise sind</label><select class="inp" data-o="net"><option value="">inklusive MwSt.</option><option value="1"' + (o.net ? ' selected' : '') + '>netto</option></select></div></div>'
    + '<div class="dsec ofx">Gestaltung</div>'
    + '<div class="ofs ofx" role="radiogroup" aria-label="Vorlage">' + OF_STY.map(function(s){ return '<button type="button" role="radio" data-osty="' + s[0] + '" aria-checked="' + (o.style === s[0]) + '" class="' + (o.style === s[0] ? 'on' : '') + '"><i class="ofi ' + s[0] + '"></i>' + s[1] + '</button>'; }).join('') + '</div>'
    + (hasPic ? '<label class="tgl ofx"><span>Bild aus der Anfrage zeigen<small class="hint" style="display:block;margin:0">In „Bühne“ und „Karten“</small></span><input type="checkbox" data-ob="pic"' + (o.pic ? ' checked' : '') + '><span class="sw"></span></label>' : '')
    + '<div class="ofx">' + fi('title', 'Überschrift', 'Massivholztisch Eiche') + '</div>' + '<div class="dsec">Empfänger</div>' + fi('name', 'Name', 'Lena Hoffmann') + '<div class="row2 ofx">' + fi('street', 'Straße', '') + fi('city', 'PLZ und Ort', '') + '</div><div class="row2">' + fi('date', 'Datum', '', 'date') + fi('until', 'Gültig bis', '', 'date') + '</div><div class="ofx">' + ta('intro', 'Einleitung im Angebot', 4) + '</div>'
    + '<div class="dsec">Nächster Schritt</div><div class="ofx">' + fi('ctaT', 'Überschrift', '') + '</div>' + ta('ctaX', 'Text', 3) + fi('who', 'Ansprechpartner', '') + '<div class="row2">' + fi('tel', 'Telefon', '') + fi('mail', 'E-Mail', '') + '</div><div class="ofx"><div class="dsec">Kleingedrucktes</div>' + ta('cond', 'Gut zu wissen', 4, 'Eine Zeile je Punkt, z. B. Lieferzeit oder Anzahlung.') + ta('foot', 'Fußzeile', 6, 'Leerzeile = neue Spalte. Zum Beispiel Bankverbindung, Handelsregister, USt-IdNr.') + '</div>';
  modal({title:l.offer ? 'Angebot ' + l.offer.no : 'Angebot', sub:'Prüfen, Text kopieren, aus deinem Postfach senden', size:'wide ofm', body:'<div class="ofg"><div class="off">' + form + '</div><div class="ofv">' + seg + tplH + mailH() + '<div class="ofx"><div class="oft">' + I('file', 14) + '<b>Anhang</b><button type="button" class="btn ghost sm" data-oprint>Drucken</button></div><div class="ofpp"><iframe title="Vorschau des Angebots" tabindex="-1"></iframe></div></div></div></div>', foot:'<button class="btn" data-close>Schließen</button><span style="flex:1"></span><button class="btn" data-osave>Speichern</button><button class="btn pri" data-opdf>' + I('file', 14) + '<span>' + (matchMedia('(pointer:coarse)').matches && navigator.canShare ? 'Angebot teilen' : 'PDF herunterladen') + '</span></button>',
    onOpen:function(el, close){
      var fr = el.querySelector('iframe'), box = el.querySelector('.ofpp'), t = null;
      var fit = function(){ var s = box.clientWidth / 794, d = fr.contentDocument, h = d && d.body ? Math.max(1077, d.body.scrollHeight) : 1077; fr.style.transform = 'scale(' + s + ')'; if(s) fr.style.height = h + 'px', box.style.height = h * s + 'px'; };
      var q = function(s){ return el.querySelector(s); }, mt = q('[data-m=mTxt]'), ms = q('[data-m=mSub]'), grow = function(){ mt.style.height = 'auto'; mt.style.height = mt.scrollHeight + 2 + 'px'; };
      var mail = function(){ var m = offerMail(l, o); if(document.activeElement !== ms) ms.value = m.sub; if(document.activeElement !== mt){ mt.value = m.txt; grow(); } q('[data-mreset]').hidden = o.mTxt == null && o.mSub == null; };
      var mode = function(){ var m = o.mode === 'mail'; q('.ofg').classList.toggle('only', m); q('[data-opdf]').hidden = m; $$('[data-omode]', el).forEach(function(b){ var on = b.dataset.omode === (m ? 'mail' : 'pdf'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); };
      var paint = function(){ mail(); if(o.mode === 'mail') return; var y = el.querySelector('.ofv').scrollTop, d = fr.contentDocument; d.open(); d.write(offerHtml(l, o).replace('</head>', '<style>html{overflow:hidden}</style></head>')); d.close(); fit(); setTimeout(fit, 250); el.querySelector('.ofv').scrollTop = y; };
      var soon = function(){ dirty = true; clearTimeout(t); t = setTimeout(paint, 160); };
      var ro = window.ResizeObserver && new ResizeObserver(function(){ if(!el.isConnected) return ro.disconnect(); fit(); }); if(ro) ro.observe(el.querySelector('.ofv')); mode(); paint(); requestAnimationFrame(grow); var nx = offerNx(el, l, o); nx.now();
      if(!offerSum(o).total && matchMedia('(pointer:fine)').matches) setTimeout(function(){ var x = q('.ofp [data-p=p]'); if(x) x.focus(); }, 80);
      el.addEventListener('input', function(e){ var x = e.target, k = x.getAttribute('data-o'), p = x.getAttribute('data-p'), m = x.getAttribute('data-m'); if(m){ o[m] = x.value; dirty = true; if(x === mt) grow(); q('[data-mreset]').hidden = false; return; } if(k) o[k] = k === 'net' ? !!x.value : x.value; else if(p) o.pos[+x.closest('.ofp').dataset.i][p] = x.value; else if(x.hasAttribute('data-ob')) o.pic = x.checked; else return; soon(); if(p || k === 'net') nx.soon(); });
      var sync = function(){ $$('[data-o]', el).forEach(function(x){ var k = x.getAttribute('data-o'); x.value = k === 'net' ? (o.net ? '1' : '') : o[k] == null ? '' : o[k]; }); $$('[data-osty]', el).forEach(function(b){ var on = b.dataset.osty === o.style; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); q('#oftpl').innerHTML = tplO(); };
      var useTpl = function(id){ o.tpl = id; delete o.mTxt; delete o.mSub; Object.assign(o, ofContact(l, id)); ofLast(c, id); };
      q('#oftpl').onchange = function(){ useTpl(this.value); dirty = true; sync(); paint(); };
      /* Nach dem Anpassen: neue Angebote übernehmen geänderte Vorgaben, soweit hier nichts eigenes steht; gespeicherte bleiben, wie sie sind */
      q('[data-oedit]').onclick = function(){ var was = offerNew(l); offerSetup(c, {l:l, tpl:ofTpl(c, o.tpl) ? o.tpl : '', mode:o.mode, done:function(id){
        if(!el.isConnected) return; var now = offerNew(l); if(!l.offer) Object.keys(now).forEach(function(k){ if(k !== 'pos' && k !== 'mode' && k !== 'tpl' && JSON.stringify(o[k]) === JSON.stringify(was[k])) o[k] = now[k]; });
        if(!l.offer || id !== (o.tpl || '')){ useTpl(id); dirty = true; } sync(); paint(); } }); };
      var sv = async function(b){ if(!dirty) return true; if(!o.pos.some(function(p){ return p.t && ofNum(p.p); })){ toast('Bitte mindestens eine Position mit Preis eintragen'); return false; } b.disabled = true; try{ await offerSave(l, o); dirty = false; el.querySelector('.mh h2').textContent = 'Angebot ' + l.offer.no; mail(); if(done) done(); return true; }catch(err){ toast(/offer_save|schema cache/i.test(err.message || '') ? 'Datenbank-Update fehlt: supabase/angebote.sql ausführen.' : 'Nicht gespeichert: ' + (err.message || err)); return false; }finally{ b.disabled = false; } };
      el.addEventListener('click', async function(e){
        var x;
        if((x = e.target.closest('[data-osty]'))){ o.style = x.getAttribute('data-osty'); $$('[data-osty]', el).forEach(function(b){ b.classList.toggle('on', b === x); b.setAttribute('aria-checked', b === x); }); soon(); }
        else if((x = e.target.closest('[data-omode]'))){ if((o.mode === 'mail') !== (x.dataset.omode === 'mail')){ o.mode = x.dataset.omode; delete o.mTxt; delete o.mSub; dirty = true; mode(); paint(); } }
        else if(e.target.closest('[data-mreset]')){ delete o.mTxt; delete o.mSub; dirty = true; mail(); }
        else if((x = e.target.closest('[data-mcp]'))){ var w0 = x.dataset.mcp; if(w0 === 'txt' && !await sv(x)) return; var m0 = offerMail(l, o); copyText(m0[w0], {to:'Adresse kopiert', sub:'Betreff kopiert', txt:'E-Mail-Text kopiert'}[w0]); }
        else if((x = e.target.closest('[data-mopen]'))){ if(await sv(x)){ var m1 = offerMail(l, o); location.href = 'mailto:' + encodeURIComponent(m1.to).replace(/%40/g, '@') + '?subject=' + encodeURIComponent(m1.sub) + '&body=' + encodeURIComponent(m1.txt.replace(/\n/g, '\r\n')); } }
        else if(e.target.closest('[data-padd]')){ o.pos.push({t:'', d:'', q:'1', p:''}); el.querySelector('#ofpos').innerHTML = posH(); var li = $$('.ofp', el).pop(); li.querySelector('input').focus(); soon(); nx.now(); }
        else if((x = e.target.closest('[data-pdel]'))){ o.pos.splice(+x.closest('.ofp').dataset.i, 1); el.querySelector('#ofpos').innerHTML = posH(); soon(); nx.now(); }
        else if((x = e.target.closest('[data-osave]'))){ if(await sv(x)){ paint(); toast('Angebot gespeichert'); } }
        else if((x = e.target.closest('[data-oprint]'))){ var w = window.open('', '_blank'); if(!w) return toast('Bitte Pop-ups für TapTell erlauben, um das Angebot zu drucken'); if(await sv(x)){ paint(); offerPrint(l, w); } else w.close(); }
        else if((x = e.target.closest('[data-opdf]'))){
          if(!await sv(x)) return; paint(); x.disabled = true;
          try{ var m2 = offerMail(l, o), how = await offerGive(await offerPdf(offerHtml(l, o), 'Angebot ' + l.offer.no), offerFile(l, o), m2.sub, m2.txt); if(how === 'file') toast('Angebot heruntergeladen'); }
          catch(err){ console.error(err); toast(err && err.message === 'zeichen' ? 'Bitte über „Drucken“ als PDF sichern, der Name enthält besondere Zeichen' : 'PDF nicht möglich, bitte über „Drucken“ sichern'); }
          x.disabled = false;
        }
      });
    }});
}
function offerBind(d, l){ var s = d.querySelector('[data-offer]'), b = d.querySelector('[data-ofact]'); if(b && s) b.onclick = function(){ s.querySelector('[data-ofopen]').click(); }; if(s) s.addEventListener('click', function(e){ if(e.target.closest('[data-ofopen]')) offerModal(l, function(){ if(s.isConnected) s.innerHTML = '<h3>Angebot</h3>' + offerSecIn(l, l.offer); }); }); }

/* ---- Kundenfenster → Angebote: Modul an/aus und die Vorgaben für jedes neue Angebot ---- */
function offerTab(c){
  var k = offerConf(c), n = (k.tpl || []).length;
  return '<label class="tgl crow"><span style="flex:1"><b>Angebote aus Anfragen erstellen</b><span class="sub" style="display:block">In jeder Anfrage liegen E-Mail-Text und Angebot fertig bereit, für dich und für den Kunden. Gesendet wird aus dem eigenen Postfach.</span></span><input type="checkbox" data-ofon' + (k.on ? ' checked' : '') + '><span class="sw"></span></label>'
    + (k.on ? '<div class="crow"><div style="flex:1;min-width:0"><b>E-Mail und Angebot</b><div class="sub">' + (n ? 'Standard und ' + n + (n === 1 ? ' weitere Vorlage' : ' weitere Vorlagen') : 'Ein Text für alle, auf Wunsch je Mitarbeiter ein eigener') + '</div></div><button type="button" class="btn pri" data-ofsetup>' + I('edit', 13) + 'Anpassen</button></div><p class="hint">Der Kunde kann das auch selbst: in jeder Anfrage unter „Angebot“ und unter „Meine Daten“.</p>'
      + '<label class="tgl crow"><span style="flex:1"><b>Kunde darf Preise für neue Anfragen ändern</b><span class="sub" style="display:block">Ändert er im Angebot einen Preis, kann er ihn in den Funnel übernehmen. Besucher sehen dann auch den neuen. Aus: Das kannst nur du.</span></span><input type="checkbox" data-ofpr' + (k.prices ? ' checked' : '') + '><span class="sw"></span></label><div data-oflog></div>' : '');
}
function offerWire(el, c, re){
  el.addEventListener('change', function(e){ if(e.target.hasAttribute('data-ofon')){ c.data = c.data || {}; var o = c.data.offer = Object.assign({}, c.data.offer || {}); if(e.target.checked) o.on = true; else delete o.on; save(); re(); toast(e.target.checked ? 'Angebote an' : 'Angebote aus'); }
    if(e.target.hasAttribute('data-ofpr')){ c.data.offer = Object.assign({}, c.data.offer); if(e.target.checked) c.data.offer.prices = true; else delete c.data.offer.prices; save(); toast(e.target.checked ? 'Der Kunde darf Preise übernehmen' : 'Preise für neue Anfragen änderst nur du'); } });
  el.addEventListener('click', function(e){ if(e.target.closest('[data-ofsetup]')) offerSetup(c, {done:re}); });
}
