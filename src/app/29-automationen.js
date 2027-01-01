/* ================= AUTOMATIONEN (E-Mails, Regeln, Webhooks, Domain) ================= */
// Texte passend zur Art des Funnels (Anfrage, Bewerbung, Feedback, Bericht); alte Standardtexte für Anfragen werden ersetzt
function auto(f){
  f.settings.automation = f.settings.automation || {}; var a = f.settings.automation, art = fKind(f), W = TTMail.mailWords(art);
  a.notify = a.notify || {enabled:false, to:'', lists:[], subject:W.subject, body:W.body}; a.confirm = a.confirm || {enabled:false, subject:W.confirmSubject, body:W.confirmBody, replyTo:''}; if(!a.confirm.enabled && a.confirm.format == null && !a.confirm.customLayout) a.confirm.format = 'bild'; nfInit(f, a.notify); a.rules = a.rules || []; a.webhooks = a.webhooks || [];
  [['notify', 'subject', 'subject'], ['notify', 'body', 'body'], ['notify', 'html', 'body'], ['notify', 'plainBody', 'body'], ['confirm', 'subject', 'confirmSubject'], ['confirm', 'body', 'confirmBody'], ['confirm', 'html', 'confirmBody'], ['confirm', 'plainBody', 'confirmBody']].forEach(function(x){
    var v = a[x[0]][x[1]]; if(typeof v === 'string') a[x[0]][x[1]] = TTMail.kindText(v, x[2], art);
  });
  return a;
}
function lists(){ db.lists = db.lists || []; return db.lists; }
function genSecret(){ var a = new Uint8Array(24); (window.crypto || window.msCrypto).getRandomValues(a); return 'whsec_' + Array.prototype.map.call(a, function(b){ return ('0'+b.toString(16)).slice(-2); }).join(''); }
function splitMails(s){ return String(s||'').split(/[\s,;]+/).map(function(x){ return x.trim(); }).filter(function(x){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x); }); }
function autoSummary(f){
  var a = auto(f), n = splitMails(a.notify.to).length + (a.notify.lists||[]).reduce(function(s, id){ var l = lists().filter(function(x){ return x.id === id; })[0]; return s + (l ? l.emails.length : 0); }, 0);
  return [
    ['mail', 'E-Mail an Betrieb', a.notify.enabled ? (n ? n + ' Empfänger' : 'aktiv – Empfänger fehlen') : 'aus', a.notify.enabled && n],
    ['send', 'Bestätigung an Interessent', a.confirm.enabled ? (+a.confirm.delay ? 'aktiv · nach '+(+a.confirm.delay >= 60 ? (+a.confirm.delay/60)+' Std.' : (+a.confirm.delay)+' Min.') : 'aktiv') : 'aus', a.confirm.enabled],
    ['branch', 'Regeln', a.rules.length ? a.rules.length + ' aktiv' : 'keine', a.rules.length],
    fKind(f) === 'feedback' ? null : ['clock', 'Nachfassen'].concat(followState(f)),
    ['zap', 'Webhooks', a.webhooks.filter(function(h){ return h.url && h.active !== false; }).length ? a.webhooks.filter(function(h){ return h.url && h.active !== false; }).length + ' aktiv' : 'keine', a.webhooks.length],
    ['globe', 'Eigene Domain', (f.settings.domain && f.settings.domain.hostname) ? f.settings.domain.hostname : 'keine', f.settings.domain && f.settings.domain.status === 'active']
  ].filter(Boolean);
}
/* ================= E-MAIL-EDITOR (formatierbar, Emojis, Platzhalter) =================
   Gespeichert wird bereinigtes HTML mit {{platzhalter}} (Positivliste: p, br, b/strong, i/em, u, a, ul/ol/li, h2/h3, hr).
   mailRender() macht daraus E-Mail-taugliches HTML mit Inline-Styles – identisch in der Edge Function. */
var MAIL_EMOJI = ['😊','🙌','🎉','✅','👍','🙏','👋','⭐','💚','❤️','🔥','🚀','✨','💡','👉','📞','📧','💬','📅','⏰','📍','🏠','🛠️','🪵','🌿','☀️','💶','📝','🤝','📎','🎁','🏆'];
function mailVars(f){
  var out = [{key:'vorname', label:'Vorname'},{key:'name', label:'Name'},{key:'email', label:'E-Mail'},{key:'telefon', label:'Telefon'},{key:'funnel', label:'Funnel-Name'},{key:'total', label:'Preis'},{key:'datum', label:'Datum'},{key:'link', label:'Link zum Dashboard'}];
  FP.vars(f).forEach(function(v){ if(v.type !== 'calc' && !out.some(function(x){ return x.key === v.key; })) out.push({key:v.key, label:v.label}); });
  return out;
}
function mailSanitize(html){
  var box = document.createElement('div'); box.innerHTML = html || '';
  var ok = {P:1, BR:1, B:1, STRONG:1, I:1, EM:1, U:1, A:1, UL:1, OL:1, LI:1, H2:1, H3:1, HR:1};
  (function walk(n){ Array.prototype.slice.call(n.childNodes).forEach(function(c){
    if(c.nodeType === 3) return;
    if(c.nodeType !== 1){ c.remove(); return; }
    walk(c);
    var tag = c.tagName;
    if(tag === 'DIV'){ var pp = document.createElement('p'); while(c.firstChild) pp.appendChild(c.firstChild); c.replaceWith(pp); return; }
    if(!ok[tag]){ while(c.firstChild) c.parentNode.insertBefore(c.firstChild, c); c.remove(); return; }
    Array.prototype.slice.call(c.attributes).forEach(function(at){ if(!(tag === 'A' && (at.name === 'href' || at.name === 'data-btn'))) c.removeAttribute(at.name); });
    if(tag === 'A' && !/^(https?:|mailto:|tel:|\{\{)/i.test(c.getAttribute('href') || '')) c.removeAttribute('href');
  }); })(box);
  return box.innerHTML.replace(/<p><br><\/p>$/,'').trim();
}
/* {{schluessel}} im Text als nicht editierbaren Chip anzeigen */
function mailToEditor(html, f){
  var labels = {}; mailVars(f).forEach(function(v){ labels[v.key] = v.label; });
  var box = document.createElement('div'); box.innerHTML = html || '';
  var re = /\{\{\s*([\w.-]+)\s*(?:\|([^}]*))?\}\}/g;
  (function walk(n){ Array.prototype.slice.call(n.childNodes).forEach(function(c){
    if(c.nodeType === 1){ walk(c); return; }
    if(c.nodeType !== 3 || !re.test(c.nodeValue)) return; re.lastIndex = 0;
    var frag = document.createDocumentFragment(), txt = c.nodeValue, last = 0, m;
    while((m = re.exec(txt))){ frag.appendChild(document.createTextNode(txt.slice(last, m.index))); var sp = document.createElement('span'); sp.className = 'rv'; sp.contentEditable = 'false'; sp.setAttribute('data-v', m[1] + (m[2] != null ? '|' + m[2] : '')); sp.textContent = labels[m[1]] || m[1]; frag.appendChild(sp); last = m.index + m[0].length; }
    frag.appendChild(document.createTextNode(txt.slice(last))); c.replaceWith(frag);
  }); })(box);
  return box.innerHTML;
}
function mailFromEditor(ed){
  var box = ed.cloneNode(true);
  box.querySelectorAll('span.rv').forEach(function(sp){ sp.replaceWith(document.createTextNode('{{' + sp.getAttribute('data-v') + '}}')); });
  return mailSanitize(box.innerHTML);
}
function mailTextFromHtml(html){
  var box = document.createElement('div'); box.innerHTML = html;
  box.querySelectorAll('p,div,h2,h3,li').forEach(function(block){
    if(block.childNodes.length === 1 && block.firstChild.nodeName === 'BR') block.firstChild.remove();
    block.appendChild(document.createTextNode('\n'));
  });
  box.querySelectorAll('br').forEach(function(br){ br.replaceWith(document.createTextNode('\n')); });
  return box.textContent.replace(/\n$/, '');
}
function insertMailChip(ed, range, variable){
  ed.focus();
  if(!range || !ed.contains(range.commonAncestorContainer)){
    range = document.createRange();
    var lastLine = ed.lastElementChild;
    var end = lastLine && lastLine === ed.lastChild && lastLine.matches('p,div,h2,h3,li') ? lastLine : ed;
    range.selectNodeContents(end);
    range.collapse(false);
    if(end.lastChild && end.lastChild.nodeName === 'BR') range.setStartBefore(end.lastChild);
    range.collapse(true);
  }
  var chip = document.createElement('span');
  chip.className = 'rv'; chip.contentEditable = 'false';
  chip.setAttribute('data-v',variable.key); chip.textContent = variable.label;
  range.deleteContents(); range.insertNode(chip);
  range.setStartAfter(chip); range.collapse(true);
  restoreSel(range);
}
function plainToMail(t){ return t ? '<p>' + esc(t).replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>') + '</p>' : ''; }
function rte(path, html, f){
  var b = function(cmd, ic, title, extra){ return '<button type="button" class="rtb'+(extra||'')+'" data-rc="'+cmd+'" title="'+title+'" tabindex="-1">'+ic+'</button>'; };
  return '<div class="rte" data-rte="'+path+'"><div class="rte-tb">'
    + b('bold','<b>B</b>','Fett (⌘B)') + b('italic','<i>I</i>','Kursiv (⌘I)') + b('underline','<u>U</u>','Unterstrichen') + '<span class="rsep"></span>'
    + b('h2','<b>Ü</b>','Überschrift') + b('ul',I('list',14),'Liste') + b('ol','1.','Nummerierte Liste') + '<span class="rsep"></span>'
    + b('link',I('link',14),'Link') + b('btn',I('pointer',14),'Button einfügen') + b('hr',I('minus',14),'Trennlinie') + '<span class="rsep"></span>'
    + b('emoji','😊','Emoji', ' emo') + b('var',I('user',13)+'<span>Platzhalter</span>','Eingabe des Interessenten einfügen', ' var')
    + '</div><div class="rte-ed" contenteditable="true" spellcheck="true">'+mailToEditor(html, f)+'</div></div>';
}
function saveSel(ed){ var sl = window.getSelection(); if(!sl || !sl.rangeCount) return null; var rg = sl.getRangeAt(0); return ed && !ed.contains(rg.commonAncestorContainer) ? null : rg.cloneRange(); }
function restoreSel(rg){ if(!rg) return; var sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(rg); }
/* Emoji-Auswahl: wächst aus dem Knopf, schließt bei Klick daneben oder Esc */
function emojiPop(btn, fn){
  var old = document.querySelector('.emopop'); if(old){ old.remove(); if(old._for === btn) return; }
  var p = document.createElement('div'); p.className = 'emopop'; p._for = btn;
  p.innerHTML = MAIL_EMOJI.map(function(e){ return '<button type="button" data-em="'+e+'">'+e+'</button>'; }).join('');
  document.body.appendChild(p);
  var r = btn.getBoundingClientRect(), w = p.offsetWidth, x = Math.min(Math.max(8, r.left), innerWidth - w - 8), up = r.bottom + p.offsetHeight + 12 > innerHeight;
  p.style.left = x + 'px'; p.style.top = (up ? r.top - p.offsetHeight - 6 : r.bottom + 6) + 'px';
  p.style.transformOrigin = (r.left + r.width/2 - x) + 'px ' + (up ? '100%' : '0');
  var close = function(){ p.remove(); document.removeEventListener('mousedown', out, true); document.removeEventListener('keydown', esc_); };
  var out = function(e){ if(!p.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(); };
  var esc_ = function(e){ if(e.key === 'Escape') close(); };
  p.addEventListener('mousedown', function(e){ e.preventDefault(); });
  p.addEventListener('click', function(e){ var b = e.target.closest('[data-em]'); if(b){ fn(b.getAttribute('data-em')); close(); } });
  setTimeout(function(){ document.addEventListener('mousedown', out, true); document.addEventListener('keydown', esc_); }, 0);
}
function btnBox(cb){
  modal({title:'Button einfügen', sub:'Erscheint in der Mail als farbiger Button in deiner Funnel-Farbe.', body:'<div class="fld"><label>Beschriftung</label><input class="inp" id="bbl" placeholder="Zu unserer Website"></div><div class="fld"><label>Ziel-Adresse</label><input class="inp" id="bbu" placeholder="https://… , mailto:… oder tel:…"></div>',
    foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-bbok>Einfügen</button>',
    onOpen:function(el, close){ setTimeout(function(){ el.querySelector('#bbl').focus(); }, 30); el.querySelector('[data-bbok]').onclick = function(){ var l = el.querySelector('#bbl').value.trim(), u = el.querySelector('#bbu').value.trim(); if(!l || !u) return toast('Bitte Beschriftung und Adresse eingeben'); if(!/^(https?:|mailto:|tel:)/i.test(u)) u = 'https://' + u; close(); cb(l, u); }; }});
}
/* own = {c, lead}: Vorschau mit eigener Einstellung und echtem Eingang (43-nachsenden.js), sonst Beispieldaten */
function emailPreview(f, kind, own, still){
  var c = own ? own.c : auto(f)[kind], lead = own ? own.lead : TTMail.sampleLead(f), vars = TTMail.varsFor(lead,f,location.origin);
  if(kind === 'notify') vars = TTMail.withLeadLink(vars, c, location.origin, 'demo');
  var subject = TTMail.renderText(c.subject,vars);
  var message = TTMail.automationMessage({config:c, vars:vars, kind:kind, fields:lead.data.fields || [], funnel:Object.assign({}, f, {client_stages:clientStages(f), client_team:teamOf(clientById(f.clientId)).filter(function(m){ return mayWho(m, fKind(f)); }).map(function(m){ return {id:m.id, n:m.n, img:m.pic}; })}), origin:location.origin, subject:subject, lead:lead, art:fKind(f), sender:kind === 'confirm' ? cfmSender(f, c) : null, still:!!still, namePic:kind === 'notify' && c.format === 'brief' ? nfNamePic(f, c, lead) : null, avatar:'data:image/svg+xml,' + encodeURIComponent(avSvg(avStyleOf(f && f.clientId), lead.name || lead.email || '?').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))});
  var html = message.html ?? '<pre style="white-space:pre-wrap;overflow-wrap:anywhere;font:inherit"><span>'+esc(message.text)+'</span></pre>';
  return {subject:subject, html:html};
}
function autoModal(f, tab){
  tab = tab || 'notify';
  var a = auto(f);
  var fld = function(label, inner, hint){ return '<div class="fld"><label>'+label+'</label>'+inner+(hint?'<div class="hint">'+hint+'</div>':'')+'</div>'; };
  var flds = function(label, inner){ return '<div class="fld"><div class="flh"><label>'+label+'</label><span style="display:flex;gap:4px"><button class="varbtn" data-subj-emoji title="Emoji einfügen">😊</button><button class="varbtn" data-a="insVar">'+I('user',12)+'Variable</button></span></div>'+inner+'</div>'; };
  var tgl = function(k, on, label){ return '<label class="tgl"><span>'+label+'</span><input type="checkbox" data-au="'+k+'" data-bool'+(on?' checked':'')+'><span class="sw"></span></label>'; };
  function messageEditor(kind){
    var c = a[kind], plain = c.format === 'plain';
    var format = fld('E-Mail-Format', '<select class="inp" data-au="'+kind+'.format"><option value="html"'+(plain || TTMail.leadCardFmt(c) || c.format === 'bild'?'':' selected')+'>Formatiert</option>'+(kind === 'notify' ? '<option value="card"'+(c.format === 'card'?' selected':'')+'>Kartenansicht</option><option value="brief"'+(c.format === 'brief'?' selected':'')+'>Karte mit Animation</option>' : '<option value="bild"'+(c.format === 'bild'?' selected':'')+'>Karte mit Grafik</option>')+'<option value="plain"'+(plain?' selected':'')+'>Klartext</option></select>');
    if(!plain) return format + fld('Nachricht', rte(kind, c.html ?? plainToMail(c.body), f));
    return format + '<div class="fld"><div class="flh"><label for="plain-mail-'+kind+'">Nachricht</label><button type="button" class="varbtn" data-mail-var>Platzhalter</button></div>'
      + '<textarea class="inp" rows="8" id="plain-mail-'+kind+'" data-au="'+kind+'.plainBody">'+esc((c.plainBody ?? c.body ?? '').replace(/^\n/,'\n\n'))+'</textarea></div>';
  }
  function layoutControls(kind){
    var c = a[kind], card = kind === 'notify' && TTMail.leadCardFmt(c);
    function textOption(key,label,fallback){
      return fld(label,'<input class="inp" data-au="'+kind+'.'+key+'" value="'+esc(c[key] ?? fallback)+'">','Zum Ausblenden leer lassen.');
    }
    var ruleSubject = kind === 'notify' && a.rules.length ? tgl('notify.ruleSubject', c.ruleSubject !== false, 'Passende Regeln im Betreff nennen') : '';
    if(c.format === 'plain') return ruleSubject;
    if(kind === 'confirm' && c.format === 'bild') return cfmControls(f, c).more;
    return (c.customLayout && !card ? '' : designControls(kind))
      + tgl(kind+'.fields', c.fields !== false, 'Antworten anhängen')
      + tgl(kind+'.total', c.total ?? (c.fields !== false), 'Gesamtpreis anhängen')
      + ruleSubject
      + (card ? '' : tgl(kind+'.customLayout', !!c.customLayout, 'Eigenes HTML-Layout verwenden'))
      + (card || !c.customLayout ? tgl(kind+'.showLogo',c.showLogo !== false,'Funnel-Logo anzeigen')
        + (card ? '' : textOption('headingText','Überschrift','{{betreff}}'))
        + textOption('footerText','Fußzeile',kind === 'confirm' ? '{{funnel}}' : 'Gesendet mit TapTell')
        + (kind === 'notify' ? textOption('buttonText',card && a.notify.leadLink ? 'Link ins Dashboard (unten in der Mail)' : 'Dashboard-Button','Im Dashboard öffnen') : '') : '')
      + (c.customLayout && !card ? fld('HTML der gesamten E-Mail', '<textarea class="inp" rows="8" data-au="'+kind+'.layoutHtml">'+esc(c.layoutHtml ?? '{{nachricht_html}}')+'</textarea>',
        'Eigene Texte, Links, Bilder und Inline-CSS. Verfügbar sind deine Variablen sowie {{betreff}}, {{nachricht_html}}, {{antworten_html}}, {{preis_html}}'+(kind === 'notify' ? ' und {{lead_html}} für die Buttons ohne Login' : '')+'. Nur eingefügte Bausteine erscheinen.') : '');
  }
  /* Design der Mail wie im Funnel-Builder: Button-Farbe, Stil, Form, Hintergrund (TTMail.mailDesign) */
  function designControls(kind){
    var c = a[kind], d = c.design || {}, card = kind === 'notify' && TTMail.leadCardFmt(c), dz = TTMail.mailDesign(c, f, card); var nf = kind === 'notify' && c.format === 'brief'; if(kind === 'notify' && !d.bg) dz.bg = nf ? '#f3f2f7' : '#ffffff';
    var seg = function(k, opts, cur){ return '<div class="segf">' + opts.map(function(o){ return '<button type="button" data-a="auDz" data-k="'+kind+'|'+k+'" data-v="'+o[0]+'" class="'+(cur === o[0] ? 'on' : '')+'">'+o[1]+'</button>'; }).join('') + '</div>'; };
    var col = function(k, val, label, def){ return '<div class="mdzc"><input type="color" aria-label="'+label+'" data-au="'+kind+'.design.'+k+'" value="'+esc(val)+'">'
      + (d[k] ? '<button type="button" class="btn ghost sm" data-a="auDz" data-k="'+kind+'|'+k+'" data-v="">'+def+'</button>' : '<span class="hint" style="margin:0">'+def+'</span>') + '</div>'; };
    return '<div class="fld mdz"><label>Design</label>'
      + '<div class="mdzr"><span>Button-Farbe</span>' + col('color', dz.main, 'Button-Farbe', 'Funnel-Farbe') + '</div>'
      + '<div class="mdzr"><span>Stil</span>' + seg('style', [['voll','Gefüllt'],['weich','Getönt'],['kontur','Kontur']], dz.style) + '</div>'
      + '<div class="mdzr"><span>Form</span>' + seg('shape', [['eckig','Eckig'],['rund','Rund'],['pille','Pille']], d.shape || '') + '</div>'
      + '<div class="mdzr"><span>Hintergrund</span>' + col('bg', dz.bg, 'Hintergrund der Mail', nf ? 'Passend zum Farbton' : 'Hellgrau') + '</div>'
      + (kind === 'notify' ? '<div class="hint">Gilt auch für die Seite hinter „'+TTMail.mailWords(fKind(f)).open+'“.</div>' : '') + '</div>';
  }
  var listChips = function(sel, path){ return lists().length ? '<div class="chips-l">'+lists().map(function(l){ var on = (sel||[]).indexOf(l.id) >= 0; return '<button class="chip'+(on?' on':'')+'" data-a="auList" data-path="'+path+'" data-id="'+l.id+'">'+esc(l.name)+' <span style="opacity:.6">('+l.emails.length+')</span></button>'; }).join('')+'</div>' : '<div class="hint" style="margin:0">Noch keine Listen. Lege sie unter <b>Einstellungen → Empfängerlisten</b> an.</div>'; };
  var demoNote = REMOTE ? '' : '<div class="callout" style="margin-bottom:14px">'+I('info')+'<div><b>Demo-Modus:</b> Du kannst alles einrichten und als Vorschau ansehen. Echt versendet wird, sobald TapTell mit Supabase verbunden ist.</div></div>';
  var body = function(){
    var h = '<div class="tabs2">'+[['notify','E-Mail an Betrieb'],['confirm','Bestätigung'],['rules','Regeln']].concat(fKind(f) === 'feedback' ? [] : [['follow','Nachfassen']], [['hooks','Webhooks'],['domain','Domain']]).map(function(x){ return '<button class="'+(tab===x[0]?'on':'')+'" data-at="'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</div>' + demoNote;
    if(tab === 'notify'){
      h += '<div class="au2"><div>' + tgl('notify.enabled', a.notify.enabled, {feedback:'Bei jedem neuen Feedback eine E-Mail senden', bewerbung:'Bei jeder neuen Bewerbung eine E-Mail senden', bericht:'Bei jedem neuen Bericht eine E-Mail senden'}[fKind(f)] || 'Bei jeder neuen Anfrage eine E-Mail senden')
        + critHtml(f, a)
        + fld('Empfänger', '<input class="inp" data-au="notify.to" value="'+esc(a.notify.to||'')+'" placeholder="info@firma.de, vertrieb@firma.de">', 'Mehrere Adressen mit Komma trennen.')
        + fld('Empfängerlisten', listChips(a.notify.lists, 'notify.lists'))
        + flds('Betreff', '<input class="inp" data-au="notify.subject" value="'+esc(a.notify.subject||'')+'">')
        + messageEditor('notify')
        + (a.notify.format === 'brief' ? nfLook(f, a.notify) : '')
        + '<div class="fld"><label>Ohne Login</label>' + tgl('notify.leadLink', a.notify.leadLink, 'Button „'+TTMail.mailWords(fKind(f)).open+'“') + tgl('notify.confirmBtn', a.notify.confirmBtn, TTMail.leadCardFmt(a.notify) ? 'Link „Als gelesen markieren“ unten in der Mail' : 'Button „Als gelesen markieren“') + (TTMail.leadCardFmt(a.notify) ? tgl('notify.statusBtns', a.notify.statusBtns !== false, 'Leiste zum Ändern des Status') + (fKind(f) === 'feedback' ? '' : tgl('notify.teamBtns', a.notify.teamBtns !== false, 'Mitarbeiter zum Zuweisen')) : '')
        + '<div class="hint">Öffnet nur diesen einen Eingang, 90 Tage lang. Dort lässt sich auch der Status ändern. Wer die E-Mail weiterleitet, gibt den Zugriff mit weiter.</div></div>'
        + layoutControls('notify')
        + '<div style="display:flex;gap:8px"><button class="btn sm" data-a="auTest" data-k="email">'+I('send',13)+'Testmail an mich</button></div></div>'
        + '<div class="au-prev"><div class="au-subj">'+I('mail',13)+'<span>'+esc(emailPreview(f,'notify').subject)+'</span></div><iframe sandbox="allow-same-origin" title="Vorschau" data-prev="notify"></iframe></div></div>';
    } else if(tab === 'confirm'){
      var dl = String(+a.confirm.delay || 0);
      h += '<div class="au2"><div>' + tgl('confirm.enabled', a.confirm.enabled, {feedback:'Absender erhält eine Bestätigung', bewerbung:'Bewerber erhält eine Bestätigung'}[fKind(f)] || 'Interessent erhält eine Bestätigung')
        + fld('Senden', '<select class="inp" data-au="confirm.delay">'+[['0','Sofort nach dem Absenden'],['5','Nach 5 Minuten'],['10','Nach 10 Minuten'],['30','Nach 30 Minuten'],['60','Nach 1 Stunde']].map(function(o){ return '<option value="'+o[0]+'"'+(dl===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select>', 'Mit kurzer Pause wirkt die Antwort persönlicher. Die Testmail kommt immer sofort.')
        + flds('Betreff', '<input class="inp" data-au="confirm.subject" value="'+esc(a.confirm.subject||'')+'">')
        + senderRow(cfmClient(f), f)
        + (a.confirm.format === 'bild' ? cfmControls(f, a.confirm).look : '')
        + messageEditor('confirm')
        + layoutControls('confirm')
        + fld('Antworten gehen an', '<input class="inp" data-au="confirm.replyTo" value="'+esc(a.confirm.replyTo||'')+'" placeholder="'+esc(cfmSender(f, {}).reply || 'info@firma.de')+'">', 'Leer lassen für die Adresse des Betriebs. Gilt, wenn '+({feedback:'der Absender', bewerbung:'der Bewerber'}[fKind(f)] || 'der Interessent')+' auf die Mail antwortet.')
        + '<div class="hint">Wird nur verschickt, wenn im Funnel ein E-Mail-Feld ausgefüllt wurde.</div>'
        + '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn sm" data-a="auTest" data-k="confirm">'+I('send',13)+'Testmail an mich</button></div></div>'
        + '<div class="au-prev"><div class="au-from"></div><div class="au-subj">'+I('mail',13)+'<span>'+esc(emailPreview(f,'confirm').subject)+'</span></div><iframe sandbox="allow-same-origin" title="Vorschau" data-prev="confirm"></iframe></div></div>';
    } else if(tab === 'rules'){
      var vars = FP.vars(f).filter(function(x){ return x.key !== 'total_exakt' && x.key !== 'total'; }).concat([{key:'total', label:'Gesamtpreis (€)'}]);
      h += '<p class="hint" style="margin:0 0 12px">Zusätzliche Empfänger, wenn eine Bedingung zutrifft – z. B. <b>Sofort-Alarm</b> an den Chef bei schlechter Bewertung oder an die Verkaufsleitung ab einem bestimmten Preis. Der Betreff erhält dann einen Hinweis.</p>'
        + (a.rules.length ? '' : '<div class="emptyp" style="padding:18px">'+I('branch',18)+'<div>Noch keine Regeln.</div></div>')
        + a.rules.map(function(r, i){ return '<div class="rule"><div class="rule-r"><span class="rl">Wenn</span><select class="inp" data-ar="'+i+'" data-rk="field">'+vars.map(function(x){ return '<option value="'+esc(x.key)+'"'+(r.field===x.key?' selected':'')+'>'+esc(x.label)+'</option>'; }).join('')+'</select>'
          + '<select class="inp" data-ar="'+i+'" data-rk="op" style="width:150px">'+[['lte','kleiner/gleich'],['gte','größer/gleich'],['eq','ist gleich'],['contains','enthält'],['any','ausgefüllt']].map(function(o){ return '<option value="'+o[0]+'"'+(r.op===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select>'
          + (r.op !== 'any' ? '<input class="inp" data-ar="'+i+'" data-rk="value" value="'+esc(r.value||'')+'" placeholder="Wert" style="width:110px">' : '') + '<button class="ibtn" data-a="auRuleDel" data-i="'+i+'" title="Regel löschen">'+I('trash')+'</button></div>'
          + '<div class="rule-r"><span class="rl">dann an</span><input class="inp" data-ar="'+i+'" data-rk="to" value="'+esc(r.to||'')+'" placeholder="chef@firma.de"><select class="inp" data-ar="'+i+'" data-rk="list" style="width:190px"><option value="">+ Liste (optional)</option>'+lists().map(function(l){ return '<option value="'+l.id+'"'+((r.lists||[])[0]===l.id?' selected':'')+'>'+esc(l.name)+'</option>'; }).join('')+'</select></div>'
          + '<div class="rule-r"><span class="rl">Hinweis</span><input class="inp" data-ar="'+i+'" data-rk="label" value="'+esc(r.label||'')+'" placeholder="z. B. Schlechte Bewertung"></div></div>'; }).join('')
        + '<button class="btn sm" data-a="auRuleAdd">'+I('plus',13)+'Regel hinzufügen</button>';
    } else if(tab === 'follow'){
      h += followFunnelTab(f);
    } else if(tab === 'hooks'){
      h += '<p class="hint" style="margin:0 0 12px">Jede neue Anfrage wird als JSON an diese Adressen gesendet – z. B. an Make, Zapier, n8n oder dein CRM. Mit Signatur, 3 Zustellversuchen und Protokoll.</p>'
        + (a.webhooks.length ? '' : '<div class="emptyp" style="padding:18px">'+I('zap',18)+'<div>Noch keine Webhooks.</div></div>')
        + a.webhooks.map(function(w, i){ return '<div class="rule"><div class="rule-r"><input class="inp" data-aw="'+i+'" data-wk="name" value="'+esc(w.name||'')+'" placeholder="Name, z. B. Make – CRM" style="width:180px"><input class="inp" data-aw="'+i+'" data-wk="url" value="'+esc(w.url||'')+'" placeholder="https://hook.eu1.make.com/…"><label class="tgl" style="margin:0;flex:none"><input type="checkbox" data-aw="'+i+'" data-wk="active" data-bool'+(w.active!==false?' checked':'')+'><span class="sw"></span></label><button class="ibtn" data-a="auHookDel" data-i="'+i+'" title="Webhook löschen">'+I('trash')+'</button></div>'
          + '<div class="rule-r"><span class="rl">Signatur</span><code class="sec">'+esc(w.secret ? w.secret.slice(0,10)+'••••••••'+w.secret.slice(-4) : '–')+'</code><button class="btn ghost sm" data-a="auSecCopy" data-i="'+i+'">'+I('copy',13)+'Kopieren</button><button class="btn ghost sm" data-a="auSecNew" data-i="'+i+'">'+I('refresh',13)+'Neu</button><span style="flex:1"></span><button class="btn sm" data-a="auTest" data-k="webhook" data-i="'+i+'"'+(w.url?'':' disabled')+'>'+I('play',13)+'Testen</button></div></div>'; }).join('')
        + '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-a="auHookAdd">'+I('plus',13)+'Webhook hinzufügen</button><button class="btn ghost sm" data-a="auLog">'+I('list',13)+'Zustell-Protokoll</button></div>'
        + '<details class="advx"><summary>'+I('code',13)+'Signatur prüfen (für Entwickler)</summary><pre class="code" style="font-size:var(--fs-12);white-space:pre-wrap">Header:  X-TapTell-Signature: t=&lt;timestamp&gt;,v1=&lt;hmac&gt;\nPrüfung: hmac_sha256(secret, t + "." + rohe_body) == v1\nEvent:   X-TapTell-Event: lead.created</pre></details>';
    } else {
      var d = f.settings.domain || {}, tgt = 'cname.vercel-dns.com';
      h += '<p class="hint" style="margin:0 0 12px">Zeige den Funnel unter einer eigenen Adresse, z. B. <b>konfigurator.firma.de</b>. Nach dem Verbinden muss beim Domain-Anbieter ein DNS-Eintrag gesetzt werden – TapTell prüft ihn und das SSL-Zertifikat wird automatisch ausgestellt.</p>';
      if(!d.hostname) h += '<div class="fld"><label>Domain</label><div style="display:flex;gap:8px"><input class="inp" id="audom" placeholder="konfigurator.firma.de"><button class="btn pri sm" data-a="auDomAdd">Verbinden</button></div><div class="hint">Am besten eine Subdomain verwenden, damit die Firmen-Website unverändert bleibt.</div></div>';
      else h += '<div class="dombox"><div class="domh"><b>'+esc(d.hostname)+'</b><span class="pill '+(d.status==='active'?'live':'draft')+'">'+(d.status==='active'?'Aktiv':'Wartet auf DNS')+'</span></div>'
        + '<table class="dnst"><tr><th>Typ</th><th>Name</th><th>Ziel</th></tr><tr><td>CNAME</td><td><code>'+esc(d.hostname.split('.').slice(0,-2).join('.') || '@')+'</code></td><td><code>'+esc(d.target || tgt)+'</code> <button class="ibtn" data-a="auDnsCopy" title="Ziel kopieren">'+I('copy',12)+'</button></td></tr></table>'
        + (d.note ? '<div class="hint">'+esc(d.note)+'</div>' : '<div class="hint">Diesen Eintrag beim Domain-Anbieter des Kunden setzen (z. B. IONOS, Strato, All-Inkl). Änderungen brauchen meist wenige Minuten, selten bis zu 24 Stunden.</div>')
        + '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn sm" data-a="auDomCheck">'+I('refresh',13)+'Jetzt prüfen</button><button class="btn ghost sm danger" data-a="auDomDel">Entfernen</button></div></div>';
    }
    return h;
  };
  var m = modal({title:'Automationen', sub:'„'+f.name+'“ – was nach einer neuen Anfrage passiert.', size:'wide au-modal', body:'<div id="aub">'+body()+'</div>', foot:'<span class="hint" style="margin:0 auto 0 0">Änderungen werden automatisch gespeichert.</span><button class="btn pri" data-close>Fertig</button>',
    onOpen:function(el){
      var rerender = function(keepFocus){ var act = document.activeElement, sel = act && (act.getAttribute('data-au') || act.getAttribute('data-ar') || act.getAttribute('data-aw')) ? act : null, key = sel ? ['data-au','data-ar','data-aw','data-rk','data-wk'].map(function(k){ return sel.getAttribute(k); }).join('|') : null, pos = sel && sel.selectionStart;
        el.querySelector('#aub').innerHTML = body(); paint();
        if(key){ var n = Array.prototype.filter.call(el.querySelectorAll('input,textarea,select'), function(x){ return ['data-au','data-ar','data-aw','data-rk','data-wk'].map(function(k){ return x.getAttribute(k); }).join('|') === key; })[0]; if(n){ n.focus(); try{ n.setSelectionRange(pos, pos); }catch(e){} } } };
      var paint = function(still){ if(tab === 'follow'){ followPaint(el, followFunnel(f)); tabShow(el); return; } var fr = el.querySelector('iframe[data-prev]'); if(fr){ fr.srcdoc = emailPreview(f, fr.getAttribute('data-prev'), null, still).html; } var ff = el.querySelector('.au-from'); if(ff){ var sd = cfmSender(f, a.confirm); ff.innerHTML = 'Von <b>' + esc(sd.name || 'TapTell') + '</b> &lt;' + esc(sd.from || 'anfragen@taptell.de') + '&gt;' + (sd.reply ? ' · Antwort an ' + esc(sd.reply) : ''); } var s = el.querySelector('.au-subj span'); if(s) s.textContent = emailPreview(f, tab === 'confirm' ? 'confirm' : 'notify').subject; };
      var setPath = function(path, val){ var p = path.split('.'), o = a; for(var i=0;i<p.length-1;i++) o = o[p[i]] = o[p[i]] || {}; o[p[p.length-1]] = val; };
      var changed = function(full){ touch(); if(S.view === 'editor') renderRight(); if(full) rerender(); else paint(true); };
      paint(); NB.on = function(){ if(el.isConnected && tab === 'notify') paint(); };
      cfmWire(el, f, function(){ return tab === 'notify' ? a.notify : a.confirm; }, changed);
      stagesWire(el, function(){ return auto(f); }, function(){ touch(); rerender(); });
      followWire(el, function(){ return followFunnel(f, true); }, function(){ touch(); if(S.view === 'editor') renderRight(); }, function(){ rerender(); }, {funnel_id:f.id});
      /* Editor: speichern, Werkzeugleiste, Emojis, Platzhalter */
      var rteSave = function(ed){ var k = ed.closest('[data-rte]').getAttribute('data-rte'); a[k].html = mailFromEditor(ed); a[k].body = ed.innerText.trim(); changed(false); };
      var caret = new WeakMap();
      function rememberCaret(e){
        var ed = e.target.closest && e.target.closest('.rte-ed');
        if(ed){ var r = saveSel(ed); if(r) caret.set(ed,r); }
      }
      ['keyup','pointerup','input','focusout'].forEach(function(type){ el.addEventListener(type,rememberCaret); });
      el.addEventListener('focusin', function(e){ if(e.target.classList && e.target.classList.contains('rte-ed')){ try{ document.execCommand('defaultParagraphSeparator', false, 'p'); }catch(x){} } });
      el.addEventListener('mousedown', function(e){ if(e.target.closest('.rtb,[data-mail-var]') || e.target.closest('.emopop')) e.preventDefault(); });
      el.addEventListener('keydown', function(e){ if(e.target.classList && e.target.classList.contains('rte-ed') && (e.metaKey || e.ctrlKey) && /^[biu]$/i.test(e.key)){ setTimeout(function(){ rteSave(e.target); }, 0); } });
      el.addEventListener('click', function(e){
        var plainVar = e.target.closest('[data-mail-var]');
        if(plainVar){
          e.stopPropagation();
          var field = plainVar.closest('.fld').querySelector('textarea');
          var start = field.selectionStart, end = field.selectionEnd;
          dropdown(plainVar, mailVars(f).map(function(v,i){ return {k:String(i), ic:'user', l:v.label, fn:function(){
            field.focus(); field.setRangeText('{{'+v.key+'}}',start,end,'end');
            field.dispatchEvent(new Event('input',{bubbles:true}));
          }}; }));
          return;
        }
        var sj = e.target.closest('[data-subj-emoji]');
        if(sj){ e.stopPropagation(); var inp = sj.closest('.fld').querySelector('input.inp'); emojiPop(sj, function(em){ var st = inp.selectionStart != null ? inp.selectionStart : inp.value.length; inp.value = inp.value.slice(0, st) + em + inp.value.slice(inp.selectionEnd != null ? inp.selectionEnd : st); inp.focus(); inp.setSelectionRange(st + em.length, st + em.length); inp.dispatchEvent(new Event('input', {bubbles:true})); }); return; }
        var rb = e.target.closest('[data-rc]'); if(!rb) return;
        e.stopPropagation(); /* sonst schließt der Dokument-Klick das Platzhalter-Menü sofort wieder */
        var ed = rb.closest('[data-rte]').querySelector('.rte-ed'), c = rb.getAttribute('data-rc'), r = saveSel(ed) || caret.get(ed);
        ed.focus(); restoreSel(r);
        var ins = function(htm){ ed.focus(); restoreSel(r); document.execCommand('insertHTML', false, htm); rteSave(ed); };
        if(c === 'bold' || c === 'italic' || c === 'underline') document.execCommand(c);
        else if(c === 'h2'){ var blk = String(document.queryCommandValue('formatBlock') || ''); document.execCommand('formatBlock', false, /h2/i.test(blk) ? 'p' : 'h2'); }
        else if(c === 'ul') document.execCommand('insertUnorderedList');
        else if(c === 'ol') document.execCommand('insertOrderedList');
        else if(c === 'hr') document.execCommand('insertHTML', false, '<hr><p><br></p>');
        else if(c === 'link'){ var txt = r ? r.toString() : ''; promptBox('Link einfügen', 'Adresse (https://, mailto: oder tel:)', 'https://', function(u){ u = String(u||'').trim(); if(!u || u === 'https://') return; if(!/^(https?:|mailto:|tel:)/i.test(u)) u = 'https://' + u; if(txt){ ed.focus(); restoreSel(r); document.execCommand('createLink', false, u); rteSave(ed); } else ins('<a href="'+esc(u)+'">'+esc(u.replace(/^(https?:\/\/|mailto:|tel:)/,''))+'</a>&nbsp;'); }); return; }
        else if(c === 'btn'){ btnBox(function(label, url){ ins('<p><a data-btn="1" href="'+esc(url)+'">'+esc(label)+'</a></p><p><br></p>'); }); return; }
        else if(c === 'emoji'){ emojiPop(rb, function(em){ ed.focus(); restoreSel(r); document.execCommand('insertText', false, em); r = saveSel(ed); rteSave(ed); }); return; }
        else if(c === 'var'){
          dropdown(rb, mailVars(f).map(function(v,i){ return {k:String(i), ic:'user', l:v.label, fn:function(){
            insertMailChip(ed,r,v); caret.set(ed,saveSel(ed)); rteSave(ed);
          }}; }));
          return;
        }
        rteSave(ed);
      });
      el.addEventListener('input', function(e){
        var t = e.target;
        if(t.classList && t.classList.contains('rte-ed')){ rteSave(t); return; }
        if(t.hasAttribute('data-fomode')){ followFunnel(f, true).raw.mode = t.value; changed(true); return; }
        if(t.hasAttribute('data-crit')){ if(!!critRule(f, a) !== t.checked){ critSet(f, a, t.checked); changed(true); } return; }
        if(t.hasAttribute('data-au')){
          var path = t.getAttribute('data-au');
          if(path.endsWith('.fields') && a[tab].total == null) a[tab].total = a[tab].fields !== false;
          if(path.endsWith('.format') && t.value === 'plain' && a[tab].plainBody == null){
            a[tab].plainBody = a[tab].html != null ? mailTextFromHtml(a[tab].html) : (a[tab].body || '');
          }
          setPath(path, t.hasAttribute('data-bool') ? t.checked : t.value);
          changed(path.endsWith('.customLayout') || path.endsWith('.stepsOn') || path.endsWith('.format'));
        }
        else if(t.hasAttribute('data-ar')){ var r = a.rules[+t.getAttribute('data-ar')], rk = t.getAttribute('data-rk'); if(rk === 'list') r.lists = t.value ? [t.value] : []; else r[rk] = t.value; changed(rk === 'op'); }
        else if(t.hasAttribute('data-aw')){ var w = a.webhooks[+t.getAttribute('data-aw')], wk = t.getAttribute('data-wk'); w[wk] = t.hasAttribute('data-bool') ? t.checked : t.value.trim(); changed(false); if(wk === 'url'){ var tb = t.closest('.rule').querySelector('[data-a="auTest"]'); if(tb) tb.disabled = !w.url; } }
      });
      el.addEventListener('change', function(e){ var t = e.target; if(t.tagName === 'SELECT' || t.type === 'checkbox') t.dispatchEvent(new Event('input', {bubbles:true})); });
      el.addEventListener('click', function(e){
        var at = e.target.closest('[data-at]'); if(at){ tab = at.getAttribute('data-at'); rerender(); return; }
        var b = e.target.closest('[data-a]'); if(!b || !el.contains(b)) return; var act = b.getAttribute('data-a'), i = +b.getAttribute('data-i');
        if(act === 'auList'){ e.stopPropagation(); var path = b.getAttribute('data-path'), id = b.getAttribute('data-id'), arr = (path === 'notify.lists' ? a.notify.lists : []) || []; var ix = arr.indexOf(id); if(ix >= 0) arr.splice(ix, 1); else arr.push(id); a.notify.lists = arr; changed(true); }
        else if(act === 'auRuleAdd'){ var v0 = FP.vars(f).filter(function(x){ return x.type === 'rating'; })[0]; a.rules.push({id:uid(), field:v0 ? v0.key : 'total', op:v0 ? 'lte' : 'gte', value:v0 ? '3' : '3000', to:'', lists:[], label:v0 ? 'Schlechte Bewertung' : 'Großer Auftrag'}); changed(true); }
        else if(act === 'auDz'){ var kk = b.getAttribute('data-k').split('|'), dd = a[kk[0]].design = a[kk[0]].design || {}, vv = b.getAttribute('data-v'); if(vv) dd[kk[1]] = vv; else delete dd[kk[1]]; changed(true); }
        else if(act === 'auRuleDel'){ a.rules.splice(i, 1); changed(true); }
        else if(act === 'auHookAdd'){ a.webhooks.push({id:uid(), name:'', url:'', active:true, secret:genSecret(), events:['lead.created']}); changed(true); }
        else if(act === 'auHookDel'){ confirmBox('Webhook löschen?', 'Dieser Webhook erhält danach keine Anfragen mehr.', 'Löschen', function(){ a.webhooks.splice(i, 1); changed(true); }, true); }
        else if(act === 'auSecCopy'){ copyText(a.webhooks[i].secret, 'Signatur-Geheimnis kopiert'); }
        else if(act === 'auSecNew'){ confirmBox('Neues Geheimnis erzeugen?', 'Der Empfänger muss danach das neue Geheimnis zur Prüfung verwenden.', 'Erzeugen', function(){ a.webhooks[i].secret = genSecret(); changed(true); }); }
        else if(act === 'auTest'){ autoTest(f, b.getAttribute('data-k'), a.webhooks[i]); }
        else if(act === 'auLog'){ deliveryLog(f); }
        else if(act === 'auDomAdd'){ domainAdd(f, el.querySelector('#audom').value, rerender); }
        else if(act === 'auDomCheck'){ domainCheck(f, rerender); }
        else if(act === 'auDomDel'){ confirmBox('Domain entfernen?', 'Der Funnel ist danach nur noch unter seinem TapTell-Link erreichbar.', 'Entfernen', function(){ domainRemove(f, rerender); }, true); }
        else if(act === 'auDnsCopy'){ copyText((f.settings.domain||{}).target || 'cname.vercel-dns.com', 'DNS-Ziel kopiert'); }
      }, true);
    }});
  return m;
}
function autoTest(f, kind, hook){
  if(kind === 'meta'){
    var cm = (f.settings.automation && f.settings.automation.meta) || {};
    if(!REMOTE) return toast('Demo-Modus: Der Test an Meta geht erst mit Supabase.');
    if(!cm.testCode) return toast('Trag erst den Test-Code aus dem Events Manager ein.');
    toast('Sende Test-Event an Meta …');
    sb.functions.invoke('lead-notify', {body:{test:'meta', funnel_id:f.id, pixel:String(f.settings.pixel || ''), automation:auto(f)}}).then(function(r){
      var err = r.error || (r.data && r.data.error); if(err) return toast('Test fehlgeschlagen: ' + (err.message || err));
      var x = ((r.data && r.data.results) || [])[0];
      if(!x) return toast('Nichts gesendet. Prüfe Pixel-ID und Zugriffsschlüssel.');
      toast(x.status === 'ok' || x.status === 'test' ? 'Meta hat das Test-Event angenommen. Es erscheint gleich unter Ereignisse testen.' : 'Meta meldet: ' + (x.error || x.status));
    });
    return;
  }
  if(!REMOTE){
    if(kind === 'webhook'){ toast('Demo-Modus: Webhook-Test geht erst mit Supabase. Beispiel-Daten stehen unter Veröffentlichen → Erweitert.'); return; }
    var pv = emailPreview(f, kind === 'confirm' ? 'confirm' : 'notify');
    modal({title:'Test-E-Mail (Vorschau)', sub:'Im Demo-Modus wird nichts versendet – so käme die Mail an.', size:'mid', body:'<div class="au-subj">'+I('mail',13)+'<span>'+esc(pv.subject)+'</span></div><iframe sandbox="allow-same-origin" class="au-big" title="Vorschau" srcdoc="'+esc(pv.html)+'"></iframe>', foot:'<button class="btn pri" data-close>Schließen</button>'});
    return;
  }
  toast(kind === 'webhook' ? 'Sende Test an Webhook …' : 'Sende Testmail …');
  sb.functions.invoke('lead-notify', {body:{test:kind, funnel_id:f.id, webhook_id:hook && hook.id, automation:auto(f)}}).then(function(r){
    var err = r.error || (r.data && r.data.error); if(err) return toast('Test fehlgeschlagen: ' + (err.message || err));
    var res = (r.data && r.data.results) || []; if(!res.length) return toast('Nichts gesendet – prüfe Empfänger bzw. URL.');
    var bad = res.filter(function(x){ return x.status !== 'ok' && x.status !== 'test'; });
    toast(bad.length ? 'Fehler: ' + (bad[0].error || bad[0].status) : (kind === 'webhook' ? 'Webhook antwortet ' + (res[0].http || 'OK') : 'Testmail verschickt an ' + res[0].target));
  });
}
function deliveryLog(f){
  var draw = function(rows){ return rows.length ? '<table class="t"><thead><tr><th>Zeit</th><th>Art</th><th>Ziel</th><th>Status</th></tr></thead><tbody>'+rows.map(function(r){ return '<tr><td>'+fmtDT(new Date(r.created_at).getTime())+'</td><td>'+(r.kind==='email'?'E-Mail':r.kind==='push'?'Push':/^Meta/.test(r.target)?'Meta':'Webhook')+'</td><td style="max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(r.target)+'</td><td><span class="pill '+(r.status==='ok'||r.status==='test'?'live':'draft')+'">'+(r.status==='ok'?'zugestellt':r.status==='test'?'Test':r.status==='skipped'?'übersprungen':'fehlgeschlagen')+(r.http_status?' · '+r.http_status:'')+'</span>'+(r.error?'<div class="sub">'+esc(r.error.slice(0,120))+'</div>':'')+(r.attempts>1?'<div class="sub">'+r.attempts+' Versuche</div>':'')+'</td></tr>'; }).join('')+'</tbody></table>' : '<div class="emptyp">'+I('list',18)+'<div>Noch keine Zustellungen.</div></div>'; };
  var m = modal({title:'Zustell-Protokoll', sub:'Die letzten 50 E-Mails und Webhooks von „'+f.name+'“.', size:'mid', body:'<div id="dlog">'+(REMOTE?'<div class="emptyp">Lädt …</div>':'<div class="emptyp">'+I('info',18)+'<div>Das Protokoll füllt sich, sobald TapTell mit Supabase verbunden ist.</div></div>')+'</div>', foot:'<button class="btn pri" data-close>Schließen</button>'});
  if(REMOTE) sb.from('deliveries').select('*').eq('funnel_id', f.id).order('created_at', {ascending:false}).limit(50).then(function(r){ var box = m.el.querySelector('#dlog'); if(box) box.innerHTML = r.error ? '<div class="emptyp">'+esc(r.error.message)+'</div>' : draw(r.data || []); });
}
function domainAdd(f, host, done){
  host = String(host||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/\/.*$/,'');
  if(!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(host)) return toast('Bitte eine gültige Domain eingeben, z. B. konfigurator.firma.de');
  if(!REMOTE){ f.settings.domain = {hostname:host, status:'pending', target:'cname.vercel-dns.com'}; touch(); done(); return; }
  sb.functions.invoke('domain-manage', {body:{action:'add', hostname:host, funnel_id:f.id}}).then(function(r){ var err = r.error || (r.data && r.data.error); if(err) return toast(err.message || err); var d = r.data.domain; f.settings.domain = {id:d.id, hostname:d.hostname, status:d.status, target:((d.detail||{}).dns||{}).value}; touch(); done(); });
}
function domainCheck(f, done){
  var d = f.settings.domain || {};
  if(!REMOTE){ d.note = 'Demo-Modus: Die Prüfung läuft, sobald TapTell mit Supabase verbunden ist.'; touch(); done(); return; }
  toast('Prüfe DNS …');
  sb.functions.invoke('domain-manage', {body:{action:'verify', id:d.id}}).then(function(r){ var err = r.error || (r.data && r.data.error); if(err) return toast(err.message || err); d.status = r.data.status; d.note = r.data.note; touch(); done(); toast(d.status === 'active' ? 'Domain ist aktiv' : r.data.note); });
}
function domainRemove(f, done){
  var d = f.settings.domain || {};
  var fin = function(){ delete f.settings.domain; touch(); done(); };
  if(!REMOTE || !d.id) return fin();
  sb.functions.invoke('domain-manage', {body:{action:'remove', id:d.id}}).then(function(r){ var err = r.error || (r.data && r.data.error); if(err) return toast(err.message || err); fin(); });
}
/* Empfängerlisten in den Einstellungen */
function listsCard(){
  return '<div class="card"><div class="ch">'+I('users')+'<h3>Empfängerlisten</h3></div><div class="cb"><p class="hint" style="margin:0 0 12px">Gruppen von E-Mail-Adressen, die du in jedem Funnel für Benachrichtigungen und Regeln auswählen kannst – z. B. „Vertrieb Gehlen“ oder „Geschäftsführung“.</p>'
    + (lists().length ? lists().map(function(l, i){ return '<div class="rule"><div class="rule-r"><input class="inp" data-ll="'+i+'" data-lk="name" value="'+esc(l.name)+'" placeholder="Name der Liste" style="width:200px"><select class="inp" data-ll="'+i+'" data-lk="clientId" style="width:200px"><option value="">Alle Kunden</option>'+(db.clients||[]).map(function(c){ return '<option value="'+c.id+'"'+(l.clientId===c.id?' selected':'')+'>'+esc(c.name)+'</option>'; }).join('')+'</select><span style="flex:1"></span><button class="ibtn" data-a="listDel" data-i="'+i+'" title="Liste löschen">'+I('trash')+'</button></div><textarea class="inp" rows="2" data-ll="'+i+'" data-lk="emails" placeholder="a@firma.de, b@firma.de">'+esc(l.emails.join(', '))+'</textarea></div>'; }).join('') : '<div class="emptyp" style="padding:16px">'+I('users',18)+'<div>Noch keine Listen.</div></div>')
    + '<button class="btn sm" data-a="listAdd">'+I('plus',13)+'Liste anlegen</button></div></div>';
}
function listToRow(l){ return {id:l.id, client_id:l.clientId || null, name:l.name || 'Liste', emails:l.emails || []}; }
function rowToList(r){ return {id:r.id, clientId:r.client_id || '', name:r.name, emails:r.emails || []}; }
/* Kritik sofort melden: Kurzweg zu einer Regel „Bewertung kleiner/gleich 3 Sterne“ (bei anderen Skalen 60 %). Versand wie jede Regel über lead-notify */
function critBlock(f){ return FP.allBlocks(f).filter(function(b){ return b.type === 'rating'; })[0] || null; }
function critMax(b){ return Math.round(FP.rateMax(b.props) * .6); }
function critRule(f, a){ var b = critBlock(f), k = b && FP.keyOf(b); return (b && (a.rules || []).filter(function(r){ return r.field === k && r.op === 'lte'; })[0]) || null; }
function critSet(f, a, on){
  var b = critBlock(f), r = critRule(f, a); if(!b) return;
  if(!on){ if(r) a.rules.splice(a.rules.indexOf(r), 1); return; }
  var c = f.clientId && clientById(f.clientId); if(!r) a.rules.push({id:uid(), field:FP.keyOf(b), op:'lte', value:String(critMax(b)), to:a.notify.to || (c && c.contact) || '', lists:[], label:'Kritische Bewertung'});
}
function critHtml(f, a){
  var b = critBlock(f); if(!b) return '';
  var r = critRule(f, a), mx = FP.rateMax(b.props), n = r ? r.value : critMax(b), unit = mx === 5 ? 'Sternen' : 'Punkten';
  return '<div class="critb"><label class="tgl"><span>Kritik sofort melden <small>Mail bei 1 bis '+esc(n)+' '+unit+'</small></span><input type="checkbox" data-crit'+(r ? ' checked' : '')+'><span class="sw"></span></label>'
    + (r ? '<input class="inp" aria-label="Empfänger bei Kritik" data-ar="'+a.rules.indexOf(r)+'" data-rk="to" value="'+esc(r.to || '')+'" placeholder="chef@firma.de">' : '')+'</div>';
}
