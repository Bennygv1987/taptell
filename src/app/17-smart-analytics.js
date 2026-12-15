/* ---------- Smart Analytics: Verlauf pro Seite mit Miniaturen, Seitendetails und Empfehlungen ----------
   Daten aus funnel_flow (supabase/smart-analytics.sql). Ohne die Datei: Erreicht, Absprung und Zeit aus funnel_insights.
   Im Demo-Modus erzeugt flowDemo gleichbleibende Beispielzahlen. */
var SA_DAYS = [[7, '7 Tage'], [30, '30 Tage'], [90, '90 Tage']], SA_DEV = [['', 'Alle Geräte'], ['Handy', 'Handy'], ['Desktop', 'Desktop']];
function saKey(){ return (S.adays || 30) + '|' + (S.asrc || '') + '|' + (S.adev || ''); }
function loadFlow(f){
  if(!REMOTE || !sb || f.demo) return;
  var k = saKey(); f._flow = f._flow || {}; var c = f._flow[k];
  if(c && (c.loading || Date.now() - c.at < 60000)) return;
  f._flow[k] = {loading:true, at:Date.now(), data:c && c.data};
  var args = {p_funnel:f.id, p_days:S.adays || 30}; if(S.asrc) args.p_source = S.asrc; if(S.adev) args.p_device = S.adev;
  sb.rpc('funnel_flow', args).then(function(r){
    f._flow[k] = r.error ? {missing:true, at:Date.now()} : {data:r.data || {}, at:Date.now()};
    if(S.view === 'analytics' && S.afid === f.id && S.amode === 'smart') render();
  });
}
/* Gleichbleibende Beispielzahlen für Demo-Funnels (gleicher Funnel, gleiche Zahlen) */
function flowDemo(f){
  var seed = 0; String(f.id).split('').forEach(function(ch){ seed = (seed * 31 + ch.charCodeAt(0)) >>> 0; });
  var rnd = function(){ seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  var days = S.adays || 30, dv = S.adev === 'Handy' ? .72 : S.adev === 'Desktop' ? .28 : 1;
  var vis = f.pages.filter(function(p){ return !p.hidden; }), n = Math.round((days * 38 + rnd() * 40) * dv), cur = n;
  var d = {days:days, sessions:n, reach:{}, exits:{}, secs:{}, trans:[], focus:{}, errors:{}, quit:{}, picks:[], devices:{}, demo:true};
  vis.forEach(function(p, i){
    var forms = p.blocks.filter(function(b){ return b.type === 'input'; });
    d.reach[p.id] = cur; d.secs[p.id] = Math.round(6 + rnd() * 14 + forms.length * 9);
    var drop = i === vis.length - 1 ? 0 : (forms.length ? .3 + rnd() * .2 : .06 + rnd() * .16);
    if(i === 0) drop = .22 + rnd() * .1;
    var ex = Math.round(cur * drop); d.exits[p.id] = ex;
    if(i > 0) d.trans.push({f:p.id, t:vis[i - 1].id, n:Math.round(cur * (forms.length ? .14 : .04 + rnd() * .05))});
    if(i > 0) d.trans.push({f:vis[i - 1].id, t:p.id, n:cur});
    forms.forEach(function(b, j){ var fo = Math.round(cur * (.9 - j * .08)); d.focus[b.id] = fo;
      var ip = (b.props || {}).inputType; if(ip === 'tel' || ip === 'email') d.errors[b.id] = Math.round(fo * (ip === 'tel' ? .17 : .06));
      d.quit[b.id] = Math.round(ex * (ip === 'tel' ? .55 : .45 / forms.length)); });
    p.blocks.forEach(function(b){ var o = (b.props || {}).options; if(!o || !o.length || b.type === 'input') return;
      var left = cur - ex; o.slice(0, 8).forEach(function(op, k){ var sh = Math.max(.04, (o.length - k) / (o.length * (o.length + 1) / 2) + (rnd() - .5) * .08), cnt = Math.round(left * sh);
        d.picks.push({k:b.id + '=' + op.id, n:cnt, l:Math.round(cnt * (.06 + rnd() * .22))}); }); });
    cur = Math.max(0, cur - ex);
  });
  d.leads = cur; d.starts = Math.round(n * .74);
  d.devices = {Handy:{n:Math.round(n * .72), l:Math.round(cur * .58)}, Desktop:{n:Math.round(n * .28), l:Math.round(cur * .42)}};
  return d;
}
/* Daten für die gewählten Filter: echt, Ersatz aus funnel_insights oder Demo */
function flowData(f){
  if(f.demo || !REMOTE) return {data:flowDemo(f)};
  loadFlow(f); var c = (f._flow || {})[saKey()];
  if(c && c.data) return {data:c.data, loading:c.loading};
  if(c && c.missing){ loadInsights(f); var ins = f._ins && f._ins.data; return {fallback:true, data:ins ? {days:90, sessions:ins.sessions, starts:ins.starts, leads:ins.leads, reach:ins.reach, exits:ins.exits, secs:ins.secs} : null, loading:!ins}; }
  return {loading:true, data:null};
}
function saPct(a, b, dig){ if(!b) return '–'; var v = a / b * 100; return (dig ? v.toFixed(dig).replace('.', ',') : Math.round(v)) + ' %'; }
function saTxt(s){ return FP.stripInk(String(s || '')).replace(/\*\*|==|__/g, '').replace(/<[^>]+>/g, '').trim(); }
/* Seitenmodell: Reichweite, Absprung, Zeit, Zurückklicks, Felder und Antworten je sichtbarer Seite */
function flowModel(f, d){
  var vis = [], order = {}; f.pages.forEach(function(p, i){ if(!p.hidden){ order[p.id] = vis.length; vis.push({p:p, idx:i}); } });
  var reach = d.reach || {}, exits = d.exits || {}, secs = d.secs || {}, base = +d.sessions || (vis[0] ? +reach[vis[0].p.id] || 0 : 0);
  var back = {}, outs = {}; (d.trans || []).forEach(function(t){ if(order[t.f] == null) return; (outs[t.f] = outs[t.f] || []).push(t); if(order[t.t] != null && order[t.t] < order[t.f]) back[t.f] = (back[t.f] || 0) + (+t.n || 0); });
  var picks = {}; (d.picks || []).forEach(function(x){ var i = String(x.k).indexOf('='); if(i < 0) return; var b = x.k.slice(0, i); (picks[b] = picks[b] || {})[x.k.slice(i + 1)] = {n:+x.n || 0, l:+x.l || 0}; });
  var steps = vis.map(function(v, k){
    var p = v.p, r = +reach[p.id] || 0, e = +exits[p.id] || 0;
    var fields = p.blocks.filter(function(b){ return b.type === 'input'; }).map(function(b){ var pr = b.props || {};
      return {b:b, name:saTxt(pr.label || pr.placeholder || 'Feld'), req:!!pr.required, focus:+(d.focus || {})[b.id] || 0, err:+(d.errors || {})[b.id] || 0, quit:+(d.quit || {})[b.id] || 0}; });
    var choices = p.blocks.filter(function(b){ var o = (b.props || {}).options; return o && o.length && b.type !== 'input'; }).map(function(b){ var pr = b.props || {}, pk = picks[b.id] || {}, tot = 0;
      var opts = pr.options.map(function(o){ var x = pk[o.id] || {n:0, l:0}; tot += x.n; return {o:o, name:saTxt(o.label || o.title || o.id), n:x.n, l:x.l}; });
      return {b:b, q:saTxt(pr.question || pr.label || pr.title || 'Auswahl'), opts:opts, tot:tot}; });
    return {k:k, p:p, idx:v.idx, name:p.name || ('Seite ' + (k + 1)), r:r, e:e, share:base ? r / base : 0, rate:r ? e / r : 0, secs:secs[p.id], back:back[p.id] || 0, backRate:r ? (back[p.id] || 0) / r : 0, outs:outs[p.id] || [], fields:fields, choices:choices};
  });
  var worst = null; steps.forEach(function(s){ if(s.e && s.k < steps.length - 1 && (!worst || s.e > worst.e)) worst = s; });
  return {steps:steps, base:base, leads:+d.leads || 0, starts:+d.starts || 0, worst:worst, devices:d.devices || {}, order:order};
}
/* Empfehlungen: aus den Zahlen abgeleitet, nach verlorenen Besuchern sortiert. lvl: hi (dringend), mid, ok (läuft gut), info */
function flowTips(f, m, d, fallback){
  var T = [], N = 20, conv = m.base ? m.leads / m.base : 0;
  var add = function(lvl, s, title, text, act, w){ T.push({lvl:lvl, s:s, title:title, text:text, act:act, w:w || 0}); };
  if(m.base < 30) add('info', null, 'Noch wenig Besuche', 'Mit ' + fmtNum(m.base) + ' Besuchen im Zeitraum sind die Muster noch wackelig. Belastbar wird es ab etwa 100 Besuchen.', 'Zeitraum vergrößern oder abwarten.', 0);
  var first = m.steps[0];
  if(first && first.r >= N && first.rate >= .35) add('hi', first, 'Die erste Seite verliert ' + saPct(first.e, first.r) + ' der Besucher', 'Wer gar nicht erst startet, hat meist nicht sofort verstanden, was er bekommt und wie lange es dauert.', 'Überschrift mit konkretem Nutzen, ein starkes Bild und ein klarer Start-Button wie „In 60 Sekunden zum Preis“.', first.e * 1.2);
  m.steps.forEach(function(s){
    if(s.k === 0 || s.k === m.steps.length - 1 || s.r < N) return;
    var hasForm = s.fields.length > 0, big = s.choices.some(function(c){ return c.opts.length > 6; });
    if(s.rate >= .25){
      var why = hasForm ? 'Auf Formularseiten springen viele ab, wenn zu viel verlangt wird oder unklar ist, was danach passiert.' : big ? 'Viele Auswahlmöglichkeiten auf einmal machen die Entscheidung schwer.' : (s.secs > 40 ? 'Die Seite dauert lange. Das deutet auf zu viel Text oder eine schwierige Frage hin.' : 'Hier geht überdurchschnittlich viel verloren.');
      var act = hasForm ? 'Nur Pflichtfelder abfragen, die du wirklich brauchst, und kurz sagen, was als Nächstes passiert („Wir melden uns innerhalb von 24 h, unverbindlich“).' : big ? 'Auf die 4 bis 6 häufigsten Antworten kürzen oder in zwei Fragen aufteilen.' : 'Text kürzen, die Frage einfacher stellen oder ein Bild als Orientierung ergänzen.';
      add(s === m.worst || s.rate >= .4 ? 'hi' : 'mid', s, saTxt(s.name) + ': ' + saPct(s.e, s.r) + ' springen hier ab', why, act, s.e);
    }
    if(s.backRate >= .12 && s.back >= 5) add('mid', s, 'Viele klicken auf „' + saTxt(s.name) + '“ zurück', saPct(s.back, s.r) + ' gehen von hier einen Schritt zurück. Das ist ein Zeichen von Unsicherheit, oft beim Preis oder bei einer unklaren Frage.', 'Erkläre, wie der Preis zustande kommt, oder zeige die bisherige Auswahl als Zusammenfassung an.', s.back * .6);
  });
  m.steps.forEach(function(s){
    s.fields.forEach(function(x){
      if(x.focus >= 10 && x.err / x.focus >= .1) add('mid', s, 'Feld „' + x.name + '“ wird oft abgelehnt', saPct(x.err, x.focus) + ' der Besucher bekommen hier eine Fehlermeldung. Das frustriert kurz vor dem Ziel.', (x.b.props || {}).inputType === 'tel' ? 'Telefonformat locker prüfen, Beispiel als Platzhalter zeigen („0171 1234567“) oder das Feld optional machen.' : 'Platzhalter mit Beispiel ergänzen und die Fehlermeldung freundlich und konkret formulieren.', x.err);
      if(s.e >= 8 && x.quit / s.e >= .3) add('hi', s, 'Abbruch meist am Feld „' + x.name + '“', saPct(x.quit, s.e) + ' der Abbrüche auf dieser Seite passieren direkt an diesem Feld.', x.req ? 'Mach das Feld optional oder sag in einem Satz, wofür du es brauchst.' : 'Rück das Feld ans Ende oder lass es weg, wenn du es nicht zwingend brauchst.', x.quit * 1.1);
    });
    s.choices.forEach(function(c){
      if(c.tot < 30) return;
      var cr = c.opts.reduce(function(a, o){ return a + o.l; }, 0) / c.tot;
      c.opts.forEach(function(o){
        if(o.n < 15 || !cr) return;
        var q = o.l / o.n;
        if(q < cr * .5) add('mid', s, 'Wer „' + o.name + '“ wählt, fragt selten an', 'Nur ' + saPct(o.l, o.n) + ' von ihnen senden eine Anfrage, im Schnitt sind es ' + saPct(cr * 100, 100) + '. Vielleicht passt das Folgende nicht zu ihrer Erwartung.', 'Prüfe die Seite nach dieser Antwort: eigener Hinweis, angepasster Preis oder eine passende Folgefrage.', o.n * (cr - q));
        else if(q > cr * 1.6 && o.n >= 20) add('ok', s, '„' + o.name + '“ bringt die meisten Anfragen', saPct(o.l, o.n) + ' Abschlussquote, deutlich über dem Schnitt von ' + saPct(cr * 100, 100) + '.', 'Diese Variante in Anzeigen und auf der ersten Seite stärker zeigen.', 0);
      });
    });
  });
  var dv = m.devices, H = dv.Handy, D = dv.Desktop;
  if(!S.adev && H && D && H.n >= 30 && D.n >= 30){ var qh = H.l / H.n, qd = D.l / D.n;
    if(qd && qh < qd * .6) add('hi', null, 'Auf dem Handy deutlich schwächer', 'Handy ' + saPct(H.l, H.n, 1) + ' gegenüber Desktop ' + saPct(D.l, D.n, 1) + ' Abschlussquote. Meist liegt es an der Darstellung, nicht am Inhalt.', 'Funnel auf dem Handy durchklicken (Testlink): Buttons erreichbar, Bilder nicht zu groß, Formular ohne Zoomen bedienbar.', H.n * (qd - qh));
  }
  if(m.base >= 50 && conv >= .08) add('ok', null, 'Starke Abschlussquote', saPct(m.leads, m.base, 1) + ' der Besucher senden eine Anfrage. Für Funnels dieser Art ist das ein guter Wert.', 'Mehr Besucher hineinschicken lohnt sich: Anzeigenbudget testweise erhöhen.', 0);
  if(fallback) add('info', null, 'Feld- und Antwortauswertung noch nicht aktiv', 'Bisher sind nur Erreicht, Absprung und Zeit pro Seite verfügbar.', isAdmin() ? 'Einmal supabase/smart-analytics.sql in Supabase ausführen. Ab dann wird mitgezählt.' : 'Wird bald freigeschaltet.', 0);
  var rank = {hi:0, mid:1, ok:2, info:3};
  return T.sort(function(a, b){ return rank[a.lvl] - rank[b.lvl] || b.w - a.w; }).slice(0, 8);
}
function saMini(f, s, big){ return '<div class="sa-th'+(big ? ' big' : '')+'" aria-hidden="true">'+mini(f, s.idx)+'</div>'; }
function smartHtml(f){
  var fd = flowData(f), d = fd.data, h = '<div class="sa'+(S._saK === f.id + saKey() ? '' : ' sa-in')+'">';
  S._saK = f.id + saKey();
  var seg = function(list, cur, a){ return '<div class="seg" role="group">' + list.map(function(x){ return '<button class="'+(String(cur || '') === String(x[0]) ? 'on' : '')+'" data-a="'+a+'" data-v="'+x[0]+'" aria-pressed="'+(String(cur || '') === String(x[0]))+'">'+x[1]+'</button>'; }).join('') + '</div>'; };
  h += '<div class="sa-bar">'+seg(SA_DAYS, S.adays || 30, 'saDays')+seg(SA_DEV, S.adev || '', 'saDev')
    + (S.asrc ? '<span class="sa-chip">'+I('sliders', 13)+'Nur '+esc(srcName(S.asrc))+'<button data-a="asrc" data-v="" aria-label="Quellenfilter entfernen">'+I('x', 12)+'</button></span>' : '')
    + '<span class="sp"></span>'+(fd.loading && d ? '<span class="sa-upd">Aktualisiere …</span>' : '')+(d && d.demo ? '<span class="demo-note">'+I('info', 13)+'Beispielzahlen</span>' : '')+'</div>';
  if(!d) return h + '<div class="sa-skel"><i></i><i></i><i></i><i></i></div></div>';
  if(fd.fallback && (S.adays || 30) !== 90) h += '<div class="callout">'+I('info')+'<div>Bis Smart Analytics freigeschaltet ist, zeigen die Zahlen die letzten 90 Tage'+(S.adev ? ', alle Geräte' : '')+'.</div></div>';
  var m = flowModel(f, d), tips = flowTips(f, m, d, fd.fallback);
  if(!m.base) return h + '<div class="card sa-empty">'+I('sparkles', 22)+'<h3>Noch keine Besuche im Zeitraum</h3><p>Sobald Besucher den Live-Funnel öffnen, erscheint hier der Verlauf Seite für Seite.</p></div></div>';
  /* Kennzahlen */
  var tile = function(l, v, s){ return '<div class="sa-k"><span>'+l+'</span><b>'+v+'</b><em>'+s+'</em></div>'; };
  h += '<div class="sa-ks">'+tile('Besuche', fmtNum(m.base), 'letzte '+(d.days || S.adays || 30)+' Tage')
    + tile('Gestartet', saPct(m.starts, m.base), fmtNum(m.starts)+' Besucher')
    + tile('Anfragen', fmtNum(m.leads), saPct(m.leads, m.base, 1)+' Abschlussquote')
    + tile('Größter Verlust', m.worst ? esc(saTxt(m.worst.name)) : '–', m.worst ? fmtNum(m.worst.e)+' Besucher springen ab' : 'kein Ausreißer')+'</div>';
  /* Verlauf */
  var sel = m.steps.filter(function(s){ return s.p.id === S.apg; })[0] || m.worst || m.steps[0];
  h += '<div class="card sa-flow"><div class="ch"><h3>Verlauf</h3><p>Wie viele Besucher jede Seite erreichen. Seite anklicken für Details.</p></div><div class="sa-track">';
  m.steps.forEach(function(s, i){
    var last = i === m.steps.length - 1, lvl = last ? '' : s.rate >= .4 ? 'hi' : s.rate >= .25 ? 'mid' : '';
    h += (i ? '<div class="sa-arr" aria-hidden="true">'+I('down', 14)+'</div>' : '')
      + '<div class="sa-step'+(s === sel ? ' on' : '')+(s === m.worst ? ' worst' : '')+'" role="button" tabindex="0" data-a="saPg" data-id="'+esc(s.p.id)+'" style="--i:'+i+'" aria-pressed="'+(s === sel)+'" aria-label="Seite '+(i + 1)+': '+esc(saTxt(s.name))+', '+saPct(s.r, m.base)+' erreichen sie">'
      + saMini(f, s)
      + '<span class="sa-n">Seite '+(i + 1)+(s === m.worst ? '<i class="sa-flag">Größter Verlust</i>' : '')+'</span><span class="sa-nm">'+esc(saTxt(s.name))+'</span>'
      + '<span class="sa-pc">'+saPct(s.r, m.base)+'</span><span class="sa-sub">'+fmtNum(s.r)+' erreichen diese Seite</span>'
      + '<span class="sa-bar2"><i style="transform:scaleX('+Math.min(1, s.share).toFixed(3)+')"></i></span>'
      + '<span class="sa-meta">'+(last ? '<span class="sa-pill ok">'+I('check', 11)+'Ziel</span>' : '<span class="sa-pill '+lvl+'">'+saPct(s.e, s.r)+' springen ab</span>')
      + (s.secs != null ? '<span>'+I('history', 12)+fmtSecs(s.secs)+'</span>' : '')+(s.back ? '<span>'+I('undo', 12)+saPct(s.back, s.r)+' zurück</span>' : '')+'</span></div>';
  });
  h += '</div></div>';
  /* Seitendetails und Empfehlungen */
  h += '<div class="sa-grid"><div class="card sa-det"><div class="ch"><h3>'+esc(saTxt(sel.name))+'</h3><p>Seite '+(sel.k + 1)+' von '+m.steps.length+'</p></div><div class="cb"><div class="sa-dw">'+saMini(f, sel, true)+'<div class="sa-dm">';
  h += '<div class="sa-ds">'+[['Erreicht', fmtNum(sel.r), saPct(sel.r, m.base)+' aller Besuche'], ['Abgesprungen', fmtNum(sel.e), saPct(sel.e, sel.r)+' dieser Seite'], ['Zeit auf der Seite', sel.secs != null ? fmtSecs(sel.secs) : '–', 'Median'], ['Zurückgeklickt', fmtNum(sel.back), saPct(sel.back, sel.r)]].map(function(x){ return '<div><span>'+x[0]+'</span><b>'+x[1]+'</b><em>'+x[2]+'</em></div>'; }).join('')+'</div>';
  if(sel.fields.length){
    var ex = Math.max(1, sel.e);
    h += '<div class="sa-sec"><h4>'+I('pen', 14)+'Formularfelder</h4><table class="sa-t"><thead><tr><th>Feld</th><th class="r">Angetippt</th><th class="r">Abgelehnt</th><th>Letztes Feld vor Abbruch</th></tr></thead><tbody>'
      + sel.fields.map(function(x){ var q = x.quit / ex; return '<tr><td>'+esc(x.name)+(x.req ? '<span class="sa-req">Pflicht</span>' : '')+'</td><td class="r">'+fmtNum(x.focus)+'</td><td class="r'+(x.focus && x.err / x.focus >= .1 ? ' bad' : '')+'">'+fmtNum(x.err)+'</td><td><span class="sa-mb'+(q >= .3 ? ' hi' : '')+'"><i style="transform:scaleX('+Math.min(1, q).toFixed(3)+')"></i></span><span class="sa-mv">'+(sel.e ? saPct(x.quit, sel.e) : '–')+'</span></td></tr>'; }).join('')
      + '</tbody></table></div>';
  }
  sel.choices.forEach(function(c){
    var cr = c.tot ? c.opts.reduce(function(a, o){ return a + o.l; }, 0) / c.tot : 0, mx = Math.max.apply(null, c.opts.map(function(o){ return o.n; }).concat([1]));
    h += '<div class="sa-sec"><h4>'+I('choice', 14)+esc(c.q)+'</h4>'+(c.tot ? '<div class="sa-ans">'+c.opts.map(function(o){ var q = o.n ? o.l / o.n : 0, tag = o.n >= 15 && cr ? (q > cr * 1.6 ? '<span class="sa-pill ok">stark</span>' : q < cr * .5 ? '<span class="sa-pill mid">schwach</span>' : '') : '';
        return '<div class="sa-a"><span class="sa-al"><span class="sa-at" title="'+esc(o.name)+'">'+esc(o.name)+'</span>'+tag+'</span><span class="sa-mb n"><i style="transform:scaleX('+(o.n / mx).toFixed(3)+')"></i></span><span class="sa-av">'+saPct(o.n, c.tot)+'</span><span class="sa-ac" title="Davon senden eine Anfrage">'+(o.n ? saPct(o.l, o.n) : '–')+'</span></div>'; }).join('')
      + '<div class="sa-al2"><span></span><span></span><span>gewählt</span><span>fragen an</span></div></div>' : '<p class="sub">'+(fd.fallback ? 'Wird gezählt, sobald Smart Analytics freigeschaltet ist.' : 'Im Zeitraum noch nicht gewählt.')+'</p>')+'</div>';
  });
  if(sel.outs.length){
    var tot = sel.outs.reduce(function(a, t){ return a + (+t.n || 0); }, 0) || 1;
    h += '<div class="sa-sec"><h4>'+I('split', 14)+'Wohin es danach geht</h4><div class="sa-outs">'+sel.outs.slice().sort(function(a, b){ return b.n - a.n; }).slice(0, 5).map(function(t){ var to = m.steps[m.order[t.t]], bk = to && to.k < sel.k;
      return '<div><span>'+(bk ? I('undo', 12) : I('right', 12))+esc(to ? saTxt(to.name) : 'Andere Seite')+(bk ? ' <em>zurück</em>' : '')+'</span><b>'+saPct(t.n, tot)+'</b></div>'; }).join('')+'</div></div>';
  }
  h += '</div></div></div></div>';
  h += '<div class="card sa-tips"><div class="ch">'+I('sparkles', 16)+'<h3>Empfehlungen</h3></div><div class="cb">'
    + (tips.length ? tips.map(function(t){ return '<div class="sa-tip '+t.lvl+'"'+(t.s ? ' data-a="saPg" data-id="'+esc(t.s.p.id)+'" role="button" tabindex="0"' : '')+'><span class="sa-dot"></span><div><b>'+esc(t.title)+'</b><p>'+esc(t.text)+'</p><p class="sa-do">'+I('zap', 12)+esc(t.act)+'</p></div></div>'; }).join('')
      : '<p class="sub" style="margin:0">Keine Auffälligkeiten. Der Funnel läuft gleichmäßig.</p>')
    + '</div></div></div>';
  return h + '</div>';
}

