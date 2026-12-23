/* ================= Nachfassen: TapTell fragt per Mail nach dem Stand offener Anfragen =================
   Je Kunde in clients.data.follow, je Funnel in settings.automation.follow (mode client/off/own). Standardmäßig aus.
   Was fällig ist, entscheidet supabase/nachfassen.sql, Mail und Vorschau kommen aus TTMail.followMail. */
/* Hauptschalter je Kunde (c.data.followUse, Standard aus): ohne ihn keine Mails, kein „Heute dran“, keine Erinnerungen. Eigene Funnels ohne Kunden haben es immer.
   Gleiche Regel wie follow_ui in supabase/nachfassen.sql. Status, Grund und Verlauf hängen nicht daran. */
function fuClient(c){ return !c || !!(c.data || {}).followUse; }
function fuOn(l){ return fuClient(leadClient(l)); }
var FO_DAYS = [[0,'Nicht nachfragen'],[1,'nach 1 Tag'],[2,'nach 2 Tagen'],[3,'nach 3 Tagen'],[4,'nach 4 Tagen'],[5,'nach 5 Tagen'],[7,'nach 1 Woche'],[10,'nach 10 Tagen'],[14,'nach 2 Wochen'],[21,'nach 3 Wochen'],[30,'nach 30 Tagen']];
function foSel(path, opts, cur){
  if(!opts.some(function(o){ return o[0] === cur; })) opts = opts.concat([[cur, String(cur)]]);
  return '<select class="inp" data-fo="'+path+'" data-num>'+opts.map(function(o){ return '<option value="'+o[0]+'"'+(o[0] === cur ? ' selected' : '')+'>'+o[1]+'</option>'; }).join('')+'</select>';
}
/* x: {raw, fs (Funnels für die Vorschau), client, contact, art} */
function followPrev(x){
  var fs = x.fs.filter(function(f){ return fKind(f) !== 'feedback'; }); if(!fs.length) return null;
  return TTMail.followMail({config:x.raw, items:TTMail.followSamples(fs.map(function(f){ return Object.assign({}, f, {client_stages:clientStages(f)}); }), fKind, x.raw), client:x.client, origin:location.origin});
}
function followPanel(x){
  var c = TTMail.followConfig(x.raw), d = c.design || {}, M = followPrev(x), st = x.status, dz = TTMail.mailDesign(c, x.fs[0] || {}, true);
  var tg = function(k, on, label){ return '<label class="tgl"><span>'+label+'</span><input type="checkbox" data-fo="'+k+'" data-bool'+(on ? ' checked' : '')+'><span class="sw"></span></label>'; };
  var fld = function(label, inner, hint){ return '<div class="fld"><label>'+label+'</label>'+inner+(hint ? '<div class="hint">'+hint+'</div>' : '')+'</div>'; };
  var txt = function(k, ph){ return '<input class="inp" data-fo="'+k+'" value="'+esc(c[k] == null ? '' : c[k])+'" placeholder="'+esc(ph || '')+'">'; };
  var seg = function(k, opts, cur){ return '<div class="segf">'+opts.map(function(o){ return '<button type="button" data-fod="'+k+'" data-v="'+o[0]+'" class="'+(cur === o[0] ? 'on' : '')+'" aria-pressed="'+(cur === o[0])+'">'+o[1]+'</button>'; }).join('')+'</div>'; };
  var col = function(k, val, label, def){ return '<div class="mdzc"><input type="color" aria-label="'+label+'" data-fo="design.'+k+'" value="'+esc(val)+'">'+(d[k] ? '<button type="button" class="btn ghost sm" data-fod="'+k+'" data-v="">'+def+'</button>' : '<span class="hint" style="margin:0">'+def+'</span>')+'</div>'; };
  var left = '<div class="dsec">Nachfass-Mails</div>' + tg('on', c.on, 'Nach dem Stand offener Anfragen fragen')
    + '<p class="hint" style="margin:0 0 14px">Ändert sich der Status eine Weile nicht, kommt eine Mail mit Knöpfen für den aktuellen Stand, ganz ohne Login. Jede Änderung im Dashboard zählt mit und startet die Frist neu.</p>'
    + fld('Empfänger', '<input class="inp" data-fo="to" inputmode="email" autocapitalize="none" value="'+esc(c.to || '')+'" placeholder="'+esc(x.contact || 'vertrieb@firma.de')+'">', (x.contact ? 'Leer lassen für '+esc(x.contact)+'. ' : '')+'Mehrere Adressen mit Komma trennen.')
    + '<div class="dsec">Wann nachfragen</div>'
    + '<div class="fod">'+st.slice(0, 3).map(function(s){ return '<label><span>'+stIcon(s[0])+'„'+esc(s[1])+'“</span>'+foSel('days.'+s[0], FO_DAYS, +c.days[s[0]] || 0)+'</label>'; }).join('')+'</div>'
    + '<p class="hint" style="margin:0 0 14px">Diese Fristen gelten auch für „Heute dran“ im Dashboard, selbst wenn die Mails aus sind.</p>'
    + '<div class="row2">'+fld('Wie oft höchstens', foSel('max', [[1,'1-mal'],[2,'2-mal'],[3,'3-mal'],[5,'5-mal'],[10,'10-mal']], +c.max), 'Je Status, im gleichen Abstand.')+fld('Uhrzeit', foSel('hour', [6,7,8,9,10,11,12,13,14,15,16,17,18].map(function(h){ return [h, 'ab '+h+' Uhr']; }), +c.hour), 'Höchstens eine Runde am Tag.')+'</div>'
    + tg('weekdays', c.weekdays !== false, 'Nur montags bis freitags')
    + tg('digest', c.digest !== false, 'Mehrere Anfragen in einer Mail sammeln')
    + tg('old', c.old === true, 'Auch Anfragen der 30 Tage vor dem Einschalten')
    + '<div class="dsec">Mail</div>'
    + fld('Betreff bei einer Anfrage', txt('subjectOne'))
    + (c.digest !== false ? fld('Betreff bei mehreren', txt('subjectMany')) : '')
    + fld('Text', '<textarea class="inp" rows="3" data-fo="body">'+esc(c.body || '')+'</textarea>', 'Platzhalter: {{name}}, {{vorname}}, {{anzahl}}, {{art}}, {{tage}}, {{funnel}}, {{kunde}}')
    + tg('contact', c.contact !== false, 'Knöpfe für Anruf, WhatsApp und E-Mail') + tg('miss', c.miss !== false, 'Link „Nicht erreicht“') + tg('note', c.note !== false, 'Link „Notiz hinzufügen“')
    + fld('Link „Später erinnern“', foSel('later', [[0,'Nicht zeigen'],[1,'Morgen'],[2,'In 2 Tagen'],[3,'In 3 Tagen'],[5,'In 5 Tagen'],[7,'In 7 Tagen'],[14,'In 14 Tagen']], +c.later || 0))
    + fld('Fußzeile', txt('footerText'), 'Zum Ausblenden leer lassen.')
    + tg('showLogo', c.showLogo !== false, 'Logo des Funnels zeigen')
    + '<div class="fld mdz"><label>Design</label><div class="mdzr"><span>Button-Farbe</span>'+col('color', dz.main, 'Button-Farbe', 'Funnel-Farbe')+'</div><div class="mdzr"><span>Stil</span>'+seg('style', [['voll','Gefüllt'],['weich','Getönt'],['kontur','Kontur']], dz.style)+'</div><div class="mdzr"><span>Form</span>'+seg('shape', [['eckig','Eckig'],['rund','Rund'],['pille','Pille']], d.shape || 'rund')+'</div><div class="mdzr"><span>Hintergrund</span>'+col('bg', dz.bg, 'Hintergrund der Mail', 'Hellgrau')+'</div></div>';
  var right = M ? '<div class="au-prev"><div class="au-subj">'+I('mail', 13)+'<span>'+esc(M.subject)+'</span></div><iframe sandbox="" title="Vorschau der Nachfass-Mail" data-fprev></iframe></div>' + (REMOTE ? '<button class="btn sm" data-fotest style="margin-top:10px">'+I('send', 13)+'Testmail an mich</button>' : '')
    : '<div class="emptyp" style="padding:18px">'+I('mail', 18)+'<div>Für eine Vorschau fehlt ein freigeschalteter Funnel für Anfragen oder Bewerbungen.</div></div>';
  return {left:left, right:right};
}
function followPaint(el, x){
  var M = followPrev(x), fr = el.querySelector('iframe[data-fprev]'); if(!M || !fr) return;
  fr.srcdoc = M.html; el.querySelector('.au-subj span').textContent = M.subject;
}
/* Beim ersten Einschalten alle Werte festschreiben, dazu das Datum: Ältere Anfragen bleiben außen vor */
function followPut(raw, path, v){
  if(path === 'on' && v){ var n = TTMail.followConfig(raw); Object.keys(n).forEach(function(k){ raw[k] = n[k]; }); raw.from = dayKey(Date.now()); }
  var p = path.split('.'), o = raw; for(var i = 0; i < p.length - 1; i++) o = o[p[i]] = Object.assign({}, o[p[i]] || {});
  if(v === undefined) delete o[p[p.length - 1]]; else o[p[p.length - 1]] = v;
}
/* get: liefert x mit der echten Einstellung · done: speichern · re: neu zeichnen */
function followWire(el, get, done, re, test){
  el.addEventListener('input', function(e){
    var t = e.target; if(!t.hasAttribute('data-fo')) return;
    var k = t.getAttribute('data-fo'), v = t.hasAttribute('data-bool') ? t.checked : t.hasAttribute('data-num') ? +t.value : t.value, x = get(), p = k.split('.'), old = p[1] ? (x.raw[p[0]] || {})[p[1]] : x.raw[k];
    if(old === v) return; /* Automationen melden Auswahl und Schalter doppelt */
    followPut(x.raw, k, v); done();
    if(k === 'on'){ var c = TTMail.followConfig(x.raw); toast(!v ? 'Nachfassen aus' : splitMails(c.to || x.contact).length ? 'Nachfassen an, für Anfragen ab heute' : 'Bitte noch einen Empfänger eintragen'); }
    if(k === 'digest') re(); else followPaint(el, x);
  });
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-fod]'), s = e.target.closest('[data-fotest]'), x;
    if(b){ x = get(); followPut(x.raw, 'design.' + b.getAttribute('data-fod'), b.getAttribute('data-v') || undefined); done(); re(); }
    else if(s){ x = get(); s.disabled = true; sb.functions.invoke('lead-notify', {body:Object.assign({action:'follow-test', config:x.raw}, test)}).then(function(r){ var err = r.error || (r.data && r.data.error); toast(err ? 'Testmail nicht gesendet: ' + (err.message || err) : 'Testmail ist unterwegs'); }).catch(function(){ toast('Testmail nicht gesendet'); }).then(function(){ s.disabled = false; }); }
  });
}
/* Reiter „Nachfassen“ im Kundenfenster */
function followClient(c, make){
  var raw = (c.data || {}).follow; if(!raw && make){ c.data = c.data || {}; raw = c.data.follow = {}; }
  return {raw:raw || {}, fs:db.funnels.filter(function(f){ return f.clientId === c.id && f.shared; }), client:c.name, contact:c.contact || '', art:'anfrage', status:TTMail.leadStages('anfrage', null, (c.data || {}).stages).status};
}
function followTab(c){
  var p = followPanel(followClient(c)), own = db.funnels.filter(function(f){ var o = ((f.settings || {}).automation || {}).follow || {}; return f.clientId === c.id && (o.mode === 'own' || o.mode === 'off'); });
  var on = fuClient(c), main = '<div class="dsec">Nachfassen</div><label class="tgl"><span>Nachfassen für '+esc(c.name)+' nutzen</span><input type="checkbox" data-fouse'+(on ? ' checked' : '')+'><span class="sw"></span></label><p class="hint" style="margin:0 0 14px">'+(on ? 'Der Kunde sieht „Heute dran“ und kann sich an Anfragen erinnern lassen. Mails schaltest du darunter extra ein.' : 'Aus: keine Mails, kein „Heute dran“, keine Erinnerungen. Status, Gründe und Verlauf bleiben.')+'</p>';
  if(!on) return stagesPanel((c.data || {}).stages, TTMail.leadStages('anfrage')) + main;
  return stagesPanel((c.data || {}).stages, TTMail.leadStages('anfrage')) + main + p.left + '<p class="hint">Gilt für alle freigeschalteten Funnels mit Anfragen oder Bewerbungen. Feedback ist nie dabei.'+(own.length ? ' Eigene Einstellung: '+own.map(function(f){ return esc(f.name); }).join(', ')+'.' : ' Einzelne Funnels lassen sich im Editor unter Automationen abweichend einstellen.')+'</p><div class="dsec">Vorschau</div>' + p.right;
}
/* Reiter „Nachfassen“ in den Automationen eines Funnels */
function followFunnel(f, make){
  var a = auto(f), c = f.clientId ? clientById(f.clientId) : null; if(!a.follow && make) a.follow = {};
  return {raw:a.follow || {}, fs:[f], client:c ? c.name : '', contact:(c && c.contact) || '', art:fKind(f), status:TTMail.leadStages(fKind(f), f, clientStages(f)).status};
}
function followState(f){
  var o = auto(f).follow || {}, c = f.clientId ? clientById(f.clientId) : null;
  if(o.mode === 'off' || !fuClient(c)) return ['aus', false]; if(o.mode === 'own') return [o.on ? 'eigene Einstellung' : 'aus', !!o.on];
  var on = !!(c && f.shared && ((c.data || {}).follow || {}).on); return [on ? 'wie beim Kunden' : 'aus', on];
}
function followFunnelTab(f){
  var x = followFunnel(f), m = x.raw.mode || 'client', c = f.clientId ? clientById(f.clientId) : null, on = !!(c && ((c.data || {}).follow || {}).on), p = m === 'own' ? followPanel(x) : null;
  var head = '<div class="fld"><label>Einstellung für diesen Funnel</label><select class="inp" data-fomode>'+[['client','Wie beim Kunden'],['own','Eigene Einstellung'],['off','Immer aus']].map(function(o){ return '<option value="'+o[0]+'"'+(m === o[0] ? ' selected' : '')+'>'+o[1]+'</option>'; }).join('')+'</select><div class="hint">'
    + (m === 'client' ? (!c ? 'Der Funnel gehört zu keinem Kunden, es wird also nicht nachgefragt.' : !on ? 'Bei '+esc(c.name)+' ist Nachfassen aus.' : !f.shared ? 'Bei '+esc(c.name)+' ist Nachfassen an, dieser Funnel ist aber nicht freigeschaltet.' : 'Bei '+esc(c.name)+' ist Nachfassen an.')+' Ändern unter Kunden → Nachfassen.' : m === 'off' ? 'Für diesen Funnel wird nie nachgefragt.' : 'Gilt nur für diesen Funnel, unabhängig vom Kunden.')+'</div></div>';
  if(!fuClient(c)){ p = null; head = '<div class="dsec">Nachfassen</div><p class="hint" style="margin:0">Bei '+esc(c.name)+' ausgeschaltet. Ändern unter Kunden → Nachfassen.</p>'; }
  head = stagesPanel(auto(f).stages, TTMail.leadStages(fKind(f), null, clientStages(f)), fKind(f) === 'bewerbung') + head;
  return p ? '<div class="au2"><div>'+head+p.left+'</div><div>'+p.right+'</div></div>' : head;
}
/* Am Handy scrollen die Reiter seitlich: den aktiven in den sichtbaren Bereich holen */
function tabShow(el){ var t = el.querySelector('.tabs2'), b = t && t.querySelector('.on'); if(b && t.scrollWidth > t.clientWidth) t.scrollLeft = b.offsetLeft - t.offsetLeft - (t.clientWidth - b.offsetWidth) / 2; }

/* ---------- Status, Wiedervorlage, Grund ----------
   Drei getrennte Fragen: Wo steht die Anfrage (fünf feste Stufen, Namen einstellbar), wann muss jemand wieder ran
   (l.followOn, sonst automatisch nach den Tagen aus dem Nachfassen), warum hat es nicht geklappt (l.lostReason, nur bei „Verloren“).
   l.stageAt setzt der Server bei jedem Statuswechsel. Bewerbungen haben keine Gründe. */
function clientStages(f){ var c = f && f.clientId ? clientById(f.clientId) : null; return ((c && c.data) || {}).stages; }
function stagesOf(l){ var f = getF(l.funnelId); return TTMail.leadStages(leadKind(l), f, clientStages(f)); }
/* Namen über einer gemischten Liste: nur eigene zeigen, wenn alle Einträge denselben haben */
function stScope(ls, std){
  var by = {}, seen = {};
  ls.forEach(function(l){ if(isFb(l) || seen[l.funnelId]) return; seen[l.funnelId] = 1; stagesOf(l).status.forEach(function(s){ (by[s[0]] = by[s[0]] || {})[s[1]] = 1; }); });
  return (std || STATUSES).map(function(s){ var n = Object.keys(by[s[0]] || {}); return [s[0], n.length === 1 ? n[0] : s[1]]; });
}
function stageOn(){ return !REMOTE || HAS_STAGE; }
function isOpenSt(l){ return ['neu', 'kontaktiert', 'angebot'].indexOf(l.status || 'neu') >= 0; }
/* Verlauf: führt die Datenbank selbst (Trigger lead_stage in supabase/nachfassen.sql), hier nur dieselbe Rechnung für die sofortige Anzeige */
function histAdd(l, e){
  var h = (l.history || []).slice(), la = h[h.length - 1] || {};
  if(e.t && la.f === e.t && la.t === e.f && Date.now() - Date.parse(la.at) < 12e4){ h.pop(); l.history = h; return; }
  if(e.d && la.d || e.a !== undefined && la.a !== undefined && Date.now() - Date.parse(la.at) < 12e4) h.pop();
  e.at = new Date().toISOString(); e.by = realAdmin() ? 'admin' : (S.user && S.user.name) || 'Kunde'; h.push(e); l.history = h;
}
function histBy(b){ return b === 'admin' ? (realAdmin() && !S.as ? 'Admin' : 'TapTell') : b === 'link' ? 'über den Link, ohne Login' : b || ''; }
function histHtml(l){
  if(!stageOn()) return '';
  var h = l.history || [], n = {}, last = -1, row = function(ic, txt, at, by){ return '<li>'+ic+'<div><p>'+txt+'</p><small>'+(at ? '<time>'+esc(fmtDT(at))+'</time>' : 'Zeitpunkt nicht aufgezeichnet')+(by ? ' · '+esc(by) : '')+'</small></div></li>'; };
  stList(l).forEach(function(s){ n[s[0]] = s[1]; }); h.forEach(function(e, i){ if(e.t) last = i; });
  var R = [row(I('inbox', 16), 'Eingegangen', l.createdAt)];
  if(l.confirmedAt) R.push(row(I('check', 16), 'Als gelesen markiert', l.confirmedAt));
  /* Vor dem 22.12.2026 wurde nichts mitgeschrieben: dann nur zeigen, wo die Anfrage beim ersten bekannten Schritt stand */
  var st = l.status || 'neu', from = last < 0 ? st : h.filter(function(e){ return e.t; })[0].f;
  if(from !== 'neu') R.push(row(stIcon(from), '<b>'+esc(n[from] || from)+'</b>', last < 0 ? l.stageAt : 0));
  h.forEach(function(e, i){
    if(e.a !== undefined) return R.push(row(I('user', 16), e.a ? 'Zuständig: <b>'+esc(e.a)+'</b>' : 'Niemand mehr zuständig', Date.parse(e.at), histBy(e.by)));
    if(e.d) return R.push(row(I('clock', 16), 'Erinnerung für '+esc(dayTxt(e.d)), Date.parse(e.at), histBy(e.by)));
    var g = i === last && st === 'verloren' ? l.lostReason : e.g;
    R.push(row(stIcon(e.t), '<span>'+esc(n[e.f] || e.f)+' → </span><b>'+esc(n[e.t] || e.t)+'</b>'+(g ? '<span> · '+esc(g)+'</span>' : ''), Date.parse(e.at), histBy(e.by)));
  });
  return '<h3>Verlauf</h3><ol class="lhist">'+R.reverse().join('')+'</ol>';
}
function stSet(l, v){ if(l.status === v) return; histAdd(l, {f:l.status || 'neu', t:v}); l.status = v; l.stageAt = Date.now(); l.followOn = ''; if(v !== 'verloren') l.lostReason = ''; }
function followOf(l){
  var f = getF(l.funnelId), o = ((f && f.settings.automation) || {}).follow || {}, c = f && f.clientId ? clientById(f.clientId) : null;
  return TTMail.followConfig(o.mode === 'own' ? o : ((c && c.data) || {}).follow);
}
function dayDiff(a, b){ return Math.round((new Date(b).setHours(12, 0, 0, 0) - new Date(a).setHours(12, 0, 0, 0)) / 864e5); }
/* Fällig? {l, at, txt, last} oder null. Ohne Wiedervorlage zählt der letzte Statuswechsel; nach 60 Tagen drängt nichts mehr von selbst */
function dueOf(l){
  if(!fuOn(l)) return null;
  var now = Date.now(), age = now - l.createdAt, hrs = 'wartet seit ' + (age < 1728e5 ? Math.floor(age / 36e5) + ' Std.' : Math.floor(age / 864e5) + ' Tagen');
  if(isFb(l)) return l.status === 'neu' && age > 864e5 && fbCrit(l) ? {l:l, at:l.createdAt, txt:hrs} : null; /* Lob muss niemand abarbeiten, Kritik schon */
  if(!isOpenSt(l)) return null;
  if(l.followOn){ var fd = new Date(l.followOn + 'T12:00:00').getTime(), late = dayDiff(fd, now); return late < 0 ? null : {l:l, at:fd, txt:late ? 'Erinnerung seit ' + (late === 1 ? 'gestern' : late + ' Tagen') + ' fällig' : 'Erinnerung für heute'}; }
  var c = followOf(l), st = l.status || 'neu', days = +c.days[st] || 0;
  if(st === 'neu') return age > Math.max(1, days) * 864e5 ? {l:l, at:l.createdAt, txt:hrs, neu:true} : null;
  var from = l.stageAt || l.createdAt, n = dayDiff(from, now);
  if(!days || n < days || n > 60) return null;
  return {l:l, at:from + days * 864e5, txt:l.stageAt ? '„' + stName(l) + '“ seit ' + (n === 1 ? 'gestern' : n + ' Tagen') : '„' + stName(l) + '“, eingegangen vor ' + n + (n === 1 ? ' Tag' : ' Tagen'), last:n >= days * (+c.max || 3)};
}
/* Neue zuerst, danach was am längsten überfällig ist */
function dueList(ls){ return ls.map(dueOf).filter(Boolean).sort(function(a, b){ return (b.neu ? 1 : 0) - (a.neu ? 1 : 0) || a.at - b.at; }); }

var FO_LATER = [[1, 'Morgen'], [3, 'In 3 Tagen'], [7, 'In 1 Woche'], [14, 'In 2 Wochen']];
function dayTxt(iso){ return new Date(iso + 'T12:00:00').toLocaleDateString('de-DE', {weekday:'long', day:'numeric', month:'long'}); }
/* Gleiche Rechnung wie lead_link_later: Wochenende rückt auf Montag */
function laterSet(l, days, miss){
  var c = followOf(l), d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + (days || +c.days[l.status || 'neu'] || 3));
  if(c.weekdays !== false && (d.getDay() === 6 || d.getDay() === 0)) d.setDate(d.getDate() + (d.getDay() === 6 ? 2 : 1));
  l.followOn = dayKey(d); histAdd(l, {d:l.followOn}); if(miss) fbNote(l, 'Nicht erreicht'); save();
}
/* Menü „Status“ in „Heute dran“ */
function dueMenu(btn){
  var id = btn.getAttribute('data-id'), l = db.leads.filter(function(x){ return x.id === id; })[0]; if(!l) return;
  var due = dueOf(l) || {}, R = stagesOf(l).reasons, now = l.status || 'neu', it = function(v, ic, t){ return '<button role="menuitem" data-v="'+esc(v)+'">'+ic+esc(t)+'</button>'; };
  var h = stList(l).filter(function(s){ return s[0] !== now; }).map(function(s){ return '<button role="menuitem" data-s="'+s[0]+'" data-v="s:'+s[0]+'">'+stIcon(s[0])+esc(s[1])+'</button>'; }).join('')
    + (due.last && R.indexOf('Keine Antwort') >= 0 ? it('none', stIcon('verloren'), 'Keine Antwort, abschließen') : '')
    + (stageOn() ? '<hr>'+it('miss', I('tel', 14), 'Nicht erreicht')+FO_LATER.map(function(x){ return it('d:' + x[0], I('clock', 14), x[1] + ' erinnern'); }).join('') : '');
  ddMenu(btn, h, 0, function(v){
    var o = {status:l.status, stageAt:l.stageAt, followOn:l.followOn, lostReason:l.lostReason, notes:l.notes, history:l.history}, li = btn.closest('li'), box = btn.closest('.hneed');
    var fin = function(msg){
      S.ldDirty = true; if(li) li.classList.add('out');
      var n = dueList(scopedLeads()).length, c = box && box.querySelector('[data-hcnt]'); if(c) c.textContent = n ? n + ' offen' : 'erledigt';
      setTimeout(function(){ if(S.view === 'home' && !$('.drw,.mbg,.dd')) dueRepaint(); }, 340);
      toast(msg, 'Rückgängig', function(){ Object.assign(l, o); save(); if(S.view === 'home') dueRepaint(); });
    };
    if(v === 'miss'){ laterSet(l, 0, true); return fin('Notiert, Erinnerung am ' + dayTxt(l.followOn)); }
    if(v.slice(0, 2) === 'd:'){ laterSet(l, +v.slice(2)); return fin('Erinnerung am ' + dayTxt(l.followOn)); }
    var none = v === 'none', to = none ? 'verloren' : v.slice(2); stSet(l, to); if(none) l.lostReason = 'Keine Antwort'; save(); leadFx(l, btn, to);
    var msg = '„' + leadName(l) + '“: ' + stName(l);
    if(to === 'verloren' && !none && R.length) setTimeout(function(){ lostMenu(l, btn, function(){ fin(msg + (l.lostReason ? ', ' + l.lostReason : '')); }); }, 0); else fin(msg);
  });
}
/* Nur die Karte neu zeichnen, damit die Startseite nicht noch einmal einläuft */
function dueRepaint(){
  var box = $('.hneed'); if(!box) return;
  var w = dueList(scopedLeads()), t = document.createElement('div'); t.innerHTML = dueCard(w); var nb = t.firstElementChild; nb.classList.remove('hrv'); box.replaceWith(nb);
}
function dueCard(wait){
  return '<div class="card hneed hrv"><div class="hch"><h2>Heute dran</h2><span class="hcnt" data-hcnt>'+(wait.length ? wait.length + ' offen' : 'erledigt')+'</span></div><p class="hsub">Wartet auf dich oder auf eine Erinnerung</p><ul class="htodo">'
    + wait.slice(0, S.hdue ? 50 : 4).map(function(x){ var l = x.l; return '<li data-id="'+l.id+'"><div><div class="htd" data-a="lead" data-id="'+l.id+'">'+leadAv(l)+asPick(l)+'<div><b><button type="button" class="hnm" data-a="lead" data-id="'+l.id+'">'+leadNameH(l)+'</button></b><p>'+esc(l.funnelName || '')+'</p><span class="hwt">'+I('clock', 13)+esc(x.txt)+'</span></div><div class="hac">'
      + (l.phone ? '<a class="btn sm pri" data-stop href="tel:'+esc(String(l.phone).replace(/\s/g, ''))+'">'+I('tel', 13)+'Anrufen</a>' : '<button class="btn sm pri" data-a="lead" data-id="'+l.id+'">Öffnen</button>')
      + (isFb(l) ? '<button class="btn sm" data-a="homeDone" data-id="'+l.id+'">Erledigt</button>' : '<button class="btn sm" data-a="homeStand" data-id="'+l.id+'" aria-haspopup="menu" aria-expanded="false">Status'+I('chevDown', 12)+'</button>')+'</div></div></div></li>'; }).join('')
    + '</ul>'+(wait.length > 4 ? '<button class="btn ghost sm hmore" data-a="homeMore">'+(S.hdue ? 'Weniger zeigen' : 'Alle '+wait.length+' zeigen')+'</button>' : '')
    + '<div class="hdone"'+(wait.length ? ' hidden' : '')+'><span class="ok">'+doneIcon()+'</span><b>Alles erledigt</b><span>Heute wartet keine Anfrage auf dich.</span></div></div>';
}
/* Eigener Grund als Freitext; schreibt jemand einen der festen Gründe, zählt der mit */
function ownWhy(){ return '<form class="ownw"><input class="inp" maxlength="60" placeholder="Eigener Grund" aria-label="Eigener Grund" enterkeyhint="done" autocomplete="off"><button class="btn sm" aria-label="Eigenen Grund speichern">'+I('check', 14)+'</button></form>'; }
function whyOf(l, v){ v = v.trim().slice(0, 60); return stagesOf(l).reasons.filter(function(r){ return r.toLowerCase() === v.toLowerCase(); })[0] || v; }
/* Grund wählen, direkt nach „Verloren“; Schließen ohne Wahl ist erlaubt */
function lostMenu(l, btn, done){
  var R = stagesOf(l).reasons; if(!stageOn() || !R.length || !btn.isConnected){ if(done) done(); return; }
  ddMenu(btn, '<div class="ddh">Woran lag es?</div>'+R.map(function(r){ return '<button role="menuitem" data-v="'+esc(r)+'">'+esc(r)+'</button>'; }).join('')+ownWhy(), 0, function(v){ l.lostReason = whyOf(l, v); S.ldDirty = true; save(); if(done) done(); else if(btn.isConnected) btn.focus({preventScroll:true}); }, done);
}
/* Gründe zusammengezählt, über der Liste im Filter „Verloren“ */
function lostSum(ls){
  var n = {}, k = 0; ls.forEach(function(l){ if(l.lostReason){ n[l.lostReason] = (n[l.lostReason] || 0) + 1; k++; } });
  return k ? '<div class="lsum"><b>Woran es lag</b>'+Object.keys(n).sort(function(a, b){ return n[b] - n[a]; }).map(function(r){ return '<span>'+esc(r)+' <b>'+n[r]+'</b></span>'; }).join('')+(ls.length > k ? '<span class="dim">ohne Angabe '+(ls.length - k)+'</span>' : '')+'</div>' : '';
}
/* Im Anfrage-Fenster unter dem Status */
function stxHtml(l){
  if(!stageOn()) return '';
  if(l.status === 'verloren'){ var R = stagesOf(l).reasons; if(l.lostReason && R.indexOf(l.lostReason) < 0) R = R.concat([l.lostReason]); return R.length ? '<h3>Woran lag es?</h3><div class="chips-l">'+R.map(function(r){ return '<button type="button" class="chip'+(l.lostReason === r ? ' on' : '')+'" aria-pressed="'+(l.lostReason === r)+'" data-why="'+esc(r)+'">'+esc(r)+'</button>'; }).join('')+'</div>'+ownWhy() : ''; }
  if(!isOpenSt(l) || !fuOn(l)) return '';
  var due = dueOf(l), days = +followOf(l).days[l.status || 'neu'] || 0;
  return '<h3>Nachfassen</h3><p class="stxp">'+(due ? I('clock', 13)+'Heute dran: '+esc(due.txt) : l.followOn ? 'Erinnerung am '+dayTxt(l.followOn) : days ? 'Kommt von selbst unter „Heute dran“, wenn sich '+(days === 1 ? 'einen Tag' : days + ' Tage')+' nichts ändert.' : 'Keine automatische Erinnerung für diesen Status.')+'</p>'
    + '<div class="chips-l"><button type="button" class="chip" data-lat="0">Nicht erreicht</button>'+FO_LATER.map(function(x){ return '<button type="button" class="chip" data-lat="'+x[0]+'">'+x[1]+'</button>'; }).join('')+'<input type="date" class="inp stxd" aria-label="Datum der Erinnerung" min="'+dayKey(Date.now() + 864e5)+'" value="'+esc(l.followOn || '')+'"></div>';
}
function stxPaint(d, l){ var a = d.querySelector('[data-asx]'); if(a) a.innerHTML = asHtml(l); var b = d.querySelector('[data-stx]'); if(b) b.innerHTML = stxHtml(l); b = d.querySelector('[data-hist]'); if(b) b.innerHTML = histHtml(l); }
function stxBind(d, l){
  var b = d.querySelector('[data-stx]'), a = d.querySelector('[data-asx]');
  if(a) a.onclick = function(e){
    if(e.target.closest('[data-team]')) return teamModal(leadClient(l), function(){ S.ldDirty = true; stxPaint(d, l); });
    var w = e.target.closest('[data-who]'); if(!w) return; var id = w.getAttribute('data-who'); whoSet(l, l.assignee === id ? '' : id); stxPaint(d, l); asPaint(l);
  };
  if(!b) return;
  b.onclick = function(e){
    var w = e.target.closest('[data-why]'), t = e.target.closest('[data-lat]'), n = d.querySelector('#dnote');
    if(w){ var r = w.getAttribute('data-why'); l.lostReason = l.lostReason === r ? '' : r; save(); }
    else if(t){ laterSet(l, +t.getAttribute('data-lat'), t.getAttribute('data-lat') === '0'); if(n) n.value = l.notes; }
    else return;
    S.ldDirty = true; stxPaint(d, l);
  };
  b.onsubmit = function(e){ e.preventDefault(); var i = b.querySelector('.ownw input'), v = i.value.trim(); if(!v) return i.focus(); l.lostReason = whyOf(l, v); save(); S.ldDirty = true; stxPaint(d, l); };
  b.onchange = function(e){ if(!e.target.classList.contains('stxd')) return; l.followOn = e.target.value && e.target.value > dayKey(Date.now()) ? e.target.value : ''; if(l.followOn) histAdd(l, {d:l.followOn}); save(); S.ldDirty = true; stxPaint(d, l); };
}
/* Einstellung der Namen und Gründe; inh: Namen und Gründe, die ohne eigene Eingabe gelten */
function stagesPanel(raw, inh, bw){
  var n = (raw && raw.names) || {};
  return '<div class="dsec">Status</div><div class="fod">'+inh.status.map(function(s){ return '<label><span>'+stIcon(s[0])+esc(s[1])+'</span><input class="inp" maxlength="24" data-sg="'+s[0]+'" value="'+esc(n[s[0]] || '')+'" placeholder="'+esc(s[1])+'" aria-label="Eigener Name für '+esc(s[1])+'"></label>'; }).join('')+'</div><p class="hint" style="margin:0 0 14px">Leer lassen für den Standard. Die Namen gelten im Dashboard, auf der Anfrage-Seite und in Mails.</p>'
    + (bw ? '' : '<div class="fld"><label>Gründe bei „'+esc(n.verloren || inh.status[4][1])+'“</label><input class="inp" data-sgr value="'+esc(raw && raw.reasons ? raw.reasons.join(', ') : '')+'" placeholder="'+esc(inh.reasons.join(', '))+'"><div class="hint">Mit Komma trennen, höchstens 8.</div></div>');
}
/* get(): Objekt, in dem .stages liegt */
function stagesWire(el, get, done){
  el.addEventListener('change', function(e){
    var t = e.target, k = t.getAttribute('data-sg'), r = t.hasAttribute('data-sgr'); if(!k && !r) return;
    var o = get(), s = Object.assign({}, o.stages || {}), v = t.value.trim();
    if(k){ s.names = Object.assign({}, s.names || {}); if(v) s.names[k] = v.slice(0, 24); else delete s.names[k]; }
    else { var L = v.split(',').map(function(x){ return x.trim().slice(0, 60); }).filter(function(x, i, a){ return x && a.indexOf(x) === i; }).slice(0, 8); if(L.length) s.reasons = L; else delete s.reasons; }
    o.stages = s; done();
  });
}
