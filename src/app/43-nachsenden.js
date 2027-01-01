/* ================= MAIL NACHSENDEN =================
   Einzelne Mail zu einem Eingang von Hand schicken, mit Vorschau aus den echten Daten (nur Admin).
   Betreff und Text gelten nur für diese Mail, die Vorlage im Funnel bleibt. Versand: lead-notify, Aktion „resend“. */
function rsCan(l){ var f = getF(l.funnelId); return !!(realAdmin() && !S.as && f && !l.test); }
/* Eingang in der Form, die der Server kennt */
function rsLead(l){ return {id:l.id, name:l.name, email:l.email, phone:l.phone, total:l.total, status:l.status, created_at:new Date(l.createdAt).toISOString(), data:l}; }
/* {{platzhalter}} durch die Werte dieses Eingangs ersetzen, damit im Textfeld schon alles ausgeschrieben steht */
function rsFill(tpl, vars, html){ return String(tpl || '').replace(/\{\{\s*([\w.-]+)\s*(?:\|([^}]*))?\}\}/g, function(m, k, fb){ var v = vars[k] || (fb || '').trim(); return html ? esc(v) : v; }); }
/* Einstellung der Mail als eigene Kopie, der Funnel selbst bleibt unverändert */
function rsConfig(f, l, kind){
  var copy = Object.assign({}, f, {settings:Object.assign({}, f.settings, {automation:JSON.parse(JSON.stringify(f.settings.automation || {}))})});
  var c = auto(copy)[kind], vars = TTMail.varsFor(rsLead(l), f, location.origin + '/app');
  c.subject = rsFill(c.subject, vars);
  if(c.format === 'plain') c.plainBody = rsFill(c.plainBody != null ? c.plainBody : c.body, vars);
  else c.html = rsFill(c.html != null ? c.html : plainToMail(c.body), vars, true);
  return c;
}
/* Eigenes HTML-Layout ohne Baustein für die Nachricht: dann hätte das Textfeld keine Wirkung */
function rsTextOff(c){ return c.format !== 'plain' && !TTMail.leadCardFmt(c) && c.format !== 'bild' && !!c.customLayout && !/\{\{\s*nachricht_html\b/.test(c.layoutHtml == null ? '{{nachricht_html}}' : c.layoutHtml); }
/* Zustell-Protokoll dieses Eingangs: letzte Zustellung und letzter Fehler je Mail-Art */
function rsLog(rows, l){
  var out = {notify:{}, confirm:{}}, own = String(l.email || '').trim().toLowerCase();
  rows.forEach(function(r){
    var t = String(r.target || '').toLowerCase(); if(/^(nachfass|test)/.test(t)) return;
    var o = out[own && t === own ? 'confirm' : 'notify'], at = Date.parse(r.created_at);
    if(r.status === 'ok'){ if(!o.ok || at > o.ok) o.ok = at; } else if(!o.bad || at > o.bad) o.bad = at;
  });
  return out;
}
/* Bestätigung mit Wartezeit, die noch von selbst rausgeht */
function rsWaits(l, c, now){ var at = l.createdAt + (+c.delay || 0) * 60000; return c.enabled && +c.delay && !l.quiet && at > now ? at : 0; }
function resendModal(l){
  var f = getF(l.funnelId); if(!f) return;
  var art = fKind(f), cl = f.clientId ? clientById(f.clientId) : null;
  var cfg = {notify:rsConfig(f, l, 'notify'), confirm:rsConfig(f, l, 'confirm')}, kind = 'notify', log = null, logErr = false, busy = false, t0 = null, picked = false;
  var own = splitMails(l.email)[0] || '';
  var to = splitMails(cfg.notify.to).concat((cfg.notify.lists || []).reduce(function(a, id){ var x = lists().filter(function(y){ return y.id === id; })[0]; return a.concat(x ? x.emails : []); }, [])).filter(function(x, i, a){ return a.indexOf(x) === i; }).join(', ');
  var tip = cl ? splitMails(cl.contact)[0] || '' : '';
  if(!splitMails(cfg.confirm.replyTo).length) cfg.confirm.replyTo = tip; /* sonst gingen Antworten an TapTell */
  var note = function(){
    var o = log && log[kind], w = kind === 'confirm' && rsWaits(l, cfg.confirm, Date.now()), h = '';
    if(logErr) h = '<div class="callout warn">'+I('info',15)+'<div>Ob diese Mail schon verschickt wurde, ließ sich gerade nicht prüfen.</div></div>';
    else if(!log) h = '<p class="rsn">Prüfe, ob die Mail schon verschickt wurde …</p>';
    else if(o.ok) h = '<div class="callout warn">'+I('info',15)+'<div>Schon verschickt am '+fmtDT(o.ok)+'. Wenn du jetzt sendest, kommt sie ein zweites Mal an.</div></div>';
    else if(w) h = '<div class="callout">'+I('clock',15)+'<div>Diese Mail geht um '+new Date(w).toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'})+' Uhr von selbst raus.</div></div>';
    else if(o.bad) h = '<div class="callout warn">'+I('info',15)+'<div>Der letzte Versuch am '+fmtDT(o.bad)+' ist fehlgeschlagen.</div></div>';
    else h = '<p class="rsn">Noch nicht verschickt.</p>';
    if(!cfg[kind].enabled) h += '<p class="rsn">Automatisch ist diese Mail im Funnel aus. Für neue Eingänge schaltest du sie im Funnel unter Automationen ein.</p>';
    return h;
  };
  var form = function(){
    var c = cfg[kind], conf = kind === 'confirm';
    if(conf && !own) return '<div class="emptyp">'+I('mail',18)+'<div>In diesem Eingang steht keine gültige E-Mail-Adresse.</div></div>';
    return '<div data-rsn>'+note()+'</div>'
      + '<div class="fld"><label for="rsto">Empfänger</label>'+(conf ? '<div class="rsto">'+esc(own)+'</div>' : '<input class="inp" id="rsto" inputmode="email" autocomplete="off" autocapitalize="none" value="'+esc(to)+'" placeholder="info@firma.de">'+(tip && splitMails(to).indexOf(tip) < 0 ? '<button type="button" class="btn sm rstip" data-rstip>'+I('plus',13)+esc(tip)+'</button>' : '<div class="hint">Mehrere Adressen mit Komma trennen.</div>'))+'</div>'
      + '<div class="fld"><label for="rssub">Betreff</label><input class="inp" id="rssub" value="'+esc(c.subject || '')+'"></div>'
      + (rsTextOff(c) ? '<p class="hint">Der Text steht im eigenen HTML-Layout und lässt sich unter Automationen ändern.</p>'
        : '<div class="fld"><label id="rstxl">Text</label>'+(c.format === 'plain' ? '<textarea class="inp" rows="9" id="rstx" aria-labelledby="rstxl">'+esc(String(c.plainBody || '').replace(/^\n/, '\n\n'))+'</textarea>' : '<div class="rte"><div class="rte-ed" id="rstx" role="textbox" aria-multiline="true" aria-labelledby="rstxl" contenteditable="true" spellcheck="true">'+mailSanitize(c.html)+'</div></div>')
          + '<div class="hint">Änderungen gelten nur für diese eine Mail.</div></div>')
      + (conf ? '<div class="fld"><label for="rsrep">Antworten gehen an</label><input class="inp" id="rsrep" inputmode="email" autocomplete="off" autocapitalize="none" value="'+esc(c.replyTo || '')+'" placeholder="info@firma.de"><div class="hint">Leer lassen für die Adresse des Betriebs.</div></div>' : '');
  };
  modal({title:'Mail nachsenden', sub:leadName(l)+' · '+(l.funnelName || f.name), size:'wide rs-modal',
    body:'<div class="segf rsk" role="group" aria-label="An wen">'+[['notify','An den Betrieb'],['confirm','An '+({bewerbung:'den Bewerber', feedback:'den Absender'}[art] || 'den Interessenten')]].map(function(x){ return '<button type="button" data-rsk="'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</div>'
      + '<div class="au2 rs2"><div data-rsf></div><div class="au-prev" data-rsp><div class="au-subj">'+I('mail',13)+'<span></span></div><iframe sandbox="allow-same-origin" title="Vorschau der Mail"></iframe></div></div>',
    foot:'<span class="hint rse" role="status" style="margin:0 auto 0 0"></span><button class="btn" data-close>Abbrechen</button><button class="btn pri" data-rssend>'+I('send',14)+'<span>Jetzt senden</span></button>',
    onOpen:function(el, close){
      var q = function(s){ return el.querySelector(s); }, send = q('[data-rssend]'), msg = q('.rse');
      var ready = function(){ return kind === 'confirm' ? !!own && (!cfg.confirm.replyTo || splitMails(cfg.confirm.replyTo).length === 1) : splitMails(to).length > 0; };
      var state = function(){ send.disabled = busy || !ready() || !String(cfg[kind].subject || '').trim(); send.lastChild.textContent = busy ? 'Sende …' : log && log[kind].ok ? 'Erneut senden' : 'Jetzt senden'; };
      var prev = function(){ var p = emailPreview(f, kind, {c:cfg[kind], lead:rsLead(l)}); q('.au-subj span').textContent = p.subject; q('iframe').srcdoc = p.html; }; NB.on = function(){ if(el.isConnected && kind === 'notify') prev(); };
      var draw = function(){
        $$('[data-rsk]', el).forEach(function(b){ var on = b.dataset.rsk === kind; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        q('[data-rsf]').innerHTML = form(); q('[data-rsp]').hidden = kind === 'confirm' && !own; msg.textContent = ''; prev(); state();
      };
      draw();
      el.addEventListener('input', function(e){
        var c = cfg[kind], x = e.target; picked = true;
        if(x.id === 'rsto'){ to = x.value; state(); return; }
        if(x.id === 'rsrep'){ c.replyTo = x.value.trim(); state(); return; }
        if(x.id === 'rssub') c.subject = x.value;
        else if(x.id === 'rstx'){ if(c.format === 'plain') c.plainBody = x.value; else c.html = mailSanitize(x.innerHTML); }
        else return;
        state(); clearTimeout(t0); t0 = setTimeout(function(){ if(el.isConnected) prev(); }, 200);
      });
      el.addEventListener('click', function(e){
        var k = e.target.closest('[data-rsk]'); if(k){ if(busy || kind === k.dataset.rsk) return; picked = true; kind = k.dataset.rsk; draw(); return; }
        if(e.target.closest('[data-rstip]')){ picked = true; to = splitMails(to).concat([tip]).join(', '); draw(); }
      });
      send.onclick = function(){
        if(busy || send.disabled) return;
        var target = kind === 'confirm' ? own : splitMails(to).join(', ');
        if(!REMOTE){ toast('Demo-Modus: Es wurde nichts verschickt.'); close(); return; }
        busy = true; msg.textContent = ''; state();
        sb.functions.invoke('lead-notify', {body:{action:'resend', lead_id:l.id, kind:kind, to:target, config:cfg[kind]}}).then(function(r){
          var err = r.error || (r.data && r.data.error);
          if(err || !r.data || !r.data.ok) throw err || 'Keine Antwort vom Server';
          toast('Mail verschickt an '+target); if(el.isConnected) close();
        }).catch(function(e){ busy = false; var t = 'Nicht verschickt: '+((e && e.message) || e); if(!el.isConnected){ toast(t); return; } msg.textContent = t; state(); });
      };
      if(!REMOTE){ log = rsLog([], l); q('[data-rsn]').innerHTML = note(); state(); return; }
      sb.from('deliveries').select('target,status,created_at').eq('lead_id', l.id).eq('kind', 'email').then(function(r){
        if(r.error) logErr = true; else log = rsLog(r.data || [], l);
        if(!el.isConnected) return;
        /* Zuerst die Mail zeigen, die noch fehlt, solange noch nichts angefasst wurde */
        if(log && !picked && !busy && log.notify.ok && !log.confirm.ok && own){ kind = 'confirm'; draw(); return; }
        var n = q('[data-rsn]'); if(n) n.innerHTML = note(); state();
      });
    }});
}
