/* ---------- Werbe-Wächter (supabase/werbe-waechter.sql, nur Admin) ----------
   Läuft auf einen Funnel Werbung, passt TapTell auf, dass Besucher ankommen. Bleiben sie ungewöhnlich lange aus, werden es deutlich weniger oder
   lädt die Seite nicht, kommt eine Mitteilung. Der Admin gibt den Grund an, und der bestimmt, wie es weitergeht. Gerechnet wird nur auf dem Server. */
var WWT = {rows:[], cand:[], at:0, err:''};
/* [Schlüssel, Titel, was danach passiert] – dieselben Schlüssel prüft watch_reason */
var WWT_WHY = [['budget', 'Werbebudget verringert', 'Der Wächter lernt die neuen Zahlen und vergleicht erst ab jetzt.'], ['pause', 'Werbung pausiert', 'Es kommt keine Meldung mehr, bis wieder Besucher eintreffen. Dann läuft er von selbst weiter.'],
  ['beendet', 'Werbung ist beendet', 'Der Wächter wird für diesen Funnel ausgeschaltet.'], ['behoben', 'Problem behoben', 'Die Zeit zählt ab jetzt neu.'], ['normal', 'Ist normal, z. B. Feiertag', 'Die Zeit zählt ab jetzt neu.'], ['sonst', 'Anderer Grund', 'Die Zeit zählt ab jetzt neu.']];
var WWT_BAD = {none:'Keine Besucher mehr', low:'Deutlich weniger Besucher', page:'Seite lädt nicht'};
function wwtOk(){ return isAdmin() && !S.as; }
async function wwtLoad(){
  if(!realAdmin()) return;
  if(!REMOTE){ wwtDemo(); return; }
  WWT.at = Date.now();
  var r = await sb.rpc('watch_list'), old = JSON.stringify([WWT.rows, WWT.cand]);
  WWT.err = r.error ? r.error.message : ''; if(r.error) return;
  WWT.rows = r.data.rows || []; WWT.cand = r.data.cand || [];
  if(JSON.stringify([WWT.rows, WWT.cand]) !== old){ LIVE.dirty = true; livePaint(); }
}
function wwtRow(id){ return WWT.rows.filter(function(w){ return w.funnel_id === id; })[0]; }
function wwtWhen(t){ var d = new Date(t), n = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5);
  return (n === 0 ? 'heute' : n === -1 ? 'gestern' : n === 1 ? 'morgen' : d.toLocaleDateString('de-DE', {weekday:'short', day:'numeric', month:'numeric'})) + ', ' + d.toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'}) + ' Uhr'; }
/* Stand in Worten: [Ton, Titel, Erklärung] */
function wwtState(w){
  var c = w.calc || {}, last = c.last ? 'Letzter Besucher ' + wwtWhen(c.last) : 'Noch kein Besucher';
  if(!w.active) return ['idle', 'Ausgeschaltet', ''];
  if(w.alarm) return ['bad', WWT_BAD[w.alarm], w.alarm === 'page' ? w.page_err || '' : w.alarm === 'low' ? c.n48 + ' in den letzten 48 Stunden' : last];
  if(w.paused_at) return ['idle', 'Werbung pausiert', 'Meldet sich wieder, sobald Besucher kommen'];
  if(c.state === 'none' || c.state === 'low') return ['warn', c.state === 'none' ? 'Auffällig ruhig' : 'Weniger als sonst', last];
  if(c.learn) return ['ok', 'Lernt noch', last];
  return ['ok', 'Läuft', last];
}
function wwtDot(t){ return '<i class="wwt-dot ' + t + '" aria-hidden="true"></i>'; }
function wwtBars(days){
  var mx = Math.max.apply(null, days.concat([1])), now = new Date(); now.setHours(12);
  return '<div class="wwt-bars" role="img" aria-label="Besucher der letzten 14 Tage: ' + days.join(', ') + '">' + days.map(function(n, i){ var d = new Date(now - (days.length - 1 - i) * 864e5);
    return '<span title="' + esc(d.toLocaleDateString('de-DE', {weekday:'short', day:'numeric', month:'short'}) + ': ' + n + ' Besucher') + '"><i' + (n ? '' : ' class="z"') + ' style="height:' + (n / mx * 100).toFixed(1) + '%"></i></span>'; }).join('') + '</div>';
}
/* Karte auf der Startseite: nur, wenn etwas überwacht wird oder gerade Besucher aus Werbung kommen */
function wwtCard(){
  if(!wwtOk()) return '';
  var ids = {}; scopedFunnels().forEach(function(f){ ids[f.id] = f; });
  var rows = WWT.rows.filter(function(w){ return w.active && ids[w.funnel_id]; }), cand = WWT.cand.filter(function(x){ return ids[x.id] && !wwtRow(x.id); }).slice(0, 3);
  if(!rows.length && !cand.length) return '';
  rows.sort(function(a, b){ return (b.alarm ? 1 : 0) - (a.alarm ? 1 : 0); });
  return '<section class="card wwt hrv" aria-label="Werbe-Wächter"><div class="hch"><h2>Werbe-Wächter</h2></div><div class="wwt-list">' + rows.map(function(w){
    var f = ids[w.funnel_id], s = wwtState(w), c = w.calc || {}, us = Math.round(c.usual || 0);
    return '<button class="wwt-row" data-a="wwt" data-id="' + esc(w.funnel_id) + '">' + wwtDot(s[0]) + '<span class="wwt-n"><b>' + esc(f.name) + '</b><small>' + esc(s[1] + (s[2] ? ' · ' + s[2] : '')) + '</small></span>' + wwtBars(c.days || [])
      + '<span class="wwt-t"><b>' + fmtNum(c.today || 0) + ' heute</b><small>' + (c.learn || w.paused_at ? '&nbsp;' : 'sonst etwa ' + us + ' bis jetzt') + '</small></span>' + I('right', 15) + '</button>'; }).join('')
    + cand.map(function(x){ return '<div class="wwt-row cand">' + wwtDot('idle') + '<span class="wwt-n"><b>' + esc(ids[x.id].name) + '</b><small>' + x.n + ' Besucher aus Werbung in 3 Tagen. Soll TapTell aufpassen?</small></span><span class="wwt-b"><button class="btn sm ghost" data-a="wwtNo" data-id="' + esc(x.id) + '">Nein</button><button class="btn sm" data-a="wwtOn" data-id="' + esc(x.id) + '">' + I('bell', 13) + 'Überwachen</button></span></div>'; }).join('')
    + '</div></section>';
}
async function wwtSave(id, on, o){
  o = o || {};
  if(!REMOTE){ var w = wwtRow(id); if(!w){ w = wwtFake(id, 0); WWT.rows.push(w); } if(on && !w.active) w.log.unshift({t:new Date().toISOString(), k:'an'}); if(!on){ w.alarm = null; w.log.unshift({t:new Date().toISOString(), k:'aus'}); } Object.assign(w, {active:on, scope:o.scope || 'ads', hours:o.hours || null, until:o.until || null}); }
  else { var r = await sb.rpc('watch_save', {p_funnel:id, p_on:on, p_scope:o.scope || 'ads', p_hours:o.hours || null, p_until:o.until || null}); if(r.error){ toast(/watch_save/.test(r.error.message) ? 'Datenbank-Update fehlt: supabase/werbe-waechter.sql ausführen.' : 'Nicht gespeichert: ' + r.error.message); return false; } }
  if(!on) wwtGone(id);
  WWT.cand = WWT.cand.filter(function(x){ return x.id !== id; }); if(REMOTE) await wwtLoad(); render(); return true;
}
/* Meldung auf der Startseite verschwindet sofort mit */
function wwtGone(id){ BTR.alerts = BTR.alerts.filter(function(a){ return a.key !== 'besuche:' + id; }); }
async function wwtReason(id, k, note){
  if(!REMOTE){ var w = wwtRow(id), now = new Date().toISOString(); w.log.unshift({t:now, k:'g:' + k, n:note || undefined}); w.alarm = null; w.active = k !== 'beendet'; w.paused_at = k === 'pause' ? now : null; w.calc.state = 'ok'; w.calc.due = new Date(Date.now() + 9 * 36e5).toISOString(); if(k === 'budget') w.calc.learn = true; }
  else { var r = await sb.rpc('watch_reason', {p_funnel:id, p_reason:k, p_note:note || null}); if(r.error){ toast('Nicht gespeichert: ' + r.error.message); return false; } }
  wwtGone(id); if(REMOTE) await wwtLoad(); render(); return true;
}
function wwtLog(w){
  var T = {an:'Eingeschaltet', aus:'Ausgeschaltet', ende:'Werbung zu Ende, ausgeschaltet', weiter:'Besucher kommen wieder, läuft weiter', wieder:'Wieder normal'};
  return (w.log || []).slice().sort(function(a, b){ return Date.parse(b.t) - Date.parse(a.t); }).slice(0, 12).map(function(x){ var g = /^g:(.+)/.exec(x.k), y = g && WWT_WHY.filter(function(z){ return z[0] === g[1]; })[0];
    return '<li><time>' + esc(wwtWhen(x.t)) + '</time><span>' + esc(x.k === 'alarm' ? WWT_BAD[x.n] || 'Meldung' : y ? y[1] + (x.n ? ': ' + x.n : '') : T[x.k] || x.k) + '</span></li>'; }).join('');
}
function wwtBox(id){
  var f = getF(id); if(!f || !wwtOk()) return;
  if($('.mbg.wwtm')) return;
  var w = wwtRow(id) || {funnel_id:id, active:false, scope:'ads', log:[]}, on = w.active, c = w.calc || {}, s = wwtState(w), why = '', o = {scope:w.scope || 'ads', hours:w.hours || null, until:w.until || ''};
  var due = c.due && !w.paused_at && !w.alarm ? (Date.parse(c.due) > Date.now() ? 'Kommt bis ' + wwtWhen(c.due) + ' niemand, bekommst du eine Mitteilung' + (/^(2[2-3]|0[0-6])/.test(new Date(c.due).toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'})) ? ', nachts erst ab 7 Uhr.' : '.') : 'Die Mitteilung kommt in den nächsten Minuten, nachts erst ab 7 Uhr.') : '';
  var opts = [['', 'Automatisch (empfohlen)'], ['3', 'Nach 3 Stunden'], ['6', 'Nach 6 Stunden'], ['12', 'Nach 12 Stunden'], ['24', 'Nach 24 Stunden']];
  var set = '<div class="fld"><label>Welche Besucher zählen?</label><div class="seg useg" role="group" aria-label="Welche Besucher zählen?">' + [['ads', 'Nur aus Werbung'], ['all', 'Alle']].map(function(x){ return '<button type="button" data-ws="' + x[0] + '" class="' + (o.scope === x[0] ? 'on' : '') + '" aria-pressed="' + (o.scope === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>'
    + '<div class="wwt-2"><div class="fld"><label for="wwh">Melden, wenn niemand kommt</label><select class="inp" id="wwh">' + opts.map(function(x){ return '<option value="' + x[0] + '"' + (String(o.hours || '') === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div><div class="fld"><label for="wwu">Werbung endet am (optional)</label><input class="inp" type="date" id="wwu" value="' + esc(o.until) + '"></div></div>'
    + '<p class="hint" id="wwhi"></p>';
  var body = on ? '<div class="wwt-st ' + s[0] + '">' + wwtDot(s[0]) + '<div><b>' + esc(s[1]) + '</b><p>' + esc([s[2], w.alarm && w.alarm !== 'page' && !c.learn ? 'sonst rund ' + Math.round(c.rate || 0) + ' am Tag' : ''].filter(Boolean).join(', ')) + '</p></div></div>'
      + (w.alarm && w.alarm !== 'page' ? '<p class="wwt-tip">' + (w.page_at && !w.page_fail ? 'Die Seite selbst lädt' + (c.other > 2 && w.scope === 'ads' ? ', und über andere Wege kommen Besucher an. Es liegt also eher an der Anzeige.' : '. Schau am besten in den Werbeanzeigenmanager: Läuft die Anzeige noch, ist Budget da, stimmt der Link?') : 'Schau am besten in den Werbeanzeigenmanager: Läuft die Anzeige noch, ist Budget da, stimmt der Link?') + '</p>' : '')
      + wwtBars(c.days || []) + '<div class="wwt-ax"><span>vor 14 Tagen</span><span>heute ' + fmtNum(c.today || 0) + '</span></div>' + (due ? '<p class="wwt-due">' + esc(due) + '</p>' : '')
      + '<h3>' + (w.alarm ? 'Woran liegt es?' : 'Hat sich etwas geändert?') + '</h3><div class="chipsel wwt-why" role="group" aria-label="Grund">' + WWT_WHY.map(function(x){ return '<button type="button" data-ww="' + x[0] + '" aria-pressed="false">' + x[1] + '</button>'; }).join('') + '</div><div class="wwt-more" hidden><p class="hint"></p><div class="fld"><label for="wwn">Notiz (optional)</label><input class="inp" id="wwn" maxlength="200" autocomplete="off"></div></div>'
      + '<details class="wwt-d"><summary>Einstellungen</summary>' + set + '<button type="button" class="btn sm" data-wset>Einstellungen speichern</button></details><details class="wwt-d"><summary>Verlauf</summary><ul class="wwt-log">' + wwtLog(w) + '</ul></details>'
    : '<p class="wwt-in">Solange Werbung auf diesen Funnel läuft, passt TapTell auf: Kommen ungewöhnlich lange keine oder deutlich weniger Besucher an oder lädt die Seite nicht, bekommst du sofort eine Mitteilung und eine Mail.</p>' + (f.status === 'live' ? '' : '<p class="wwt-tip">Der Funnel ist noch nicht live. Schalte ihn zuerst live.</p>') + set;
  modal({title:'Werbe-Wächter', sub:f.name, body:body, foot:on ? '<button class="btn" data-woff>Ausschalten</button><span style="flex:1"></span><button class="btn pri" data-wgo disabled>Grund speichern</button>' : '<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-won' + (f.status === 'live' ? '' : ' disabled') + '>' + I('bell', 14) + 'Einschalten</button>',
    onOpen:function(el, close){
      el.classList.add('wwtm');
      var q = function(x){ return el.querySelector(x); }, hint = function(){ q('#wwhi').textContent = o.hours ? 'Gezählt werden nur die Stunden zwischen 6 und 23 Uhr. Bei kleinem Budget sind Pausen von mehreren Stunden normal, dann meldet er sich öfter ohne Grund.' : 'TapTell lernt, wie viele Besucher zu welcher Uhrzeit üblich sind. Bei viel Betrieb meldet er sich schon nach 3 Stunden, bei wenigen Besuchern am Tag später.'; };
      hint(); q('#wwh').onchange = function(){ o.hours = +this.value || null; hint(); }; q('#wwu').onchange = function(){ o.until = this.value; };
      el.addEventListener('click', async function(e){
        var b = e.target.closest('button'); if(!b || b.disabled) return;
        if(b.dataset.ws){ o.scope = b.dataset.ws; $$('[data-ws]', el).forEach(function(x){ x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); return; }
        if(b.dataset.ww){ why = why === b.dataset.ww ? '' : b.dataset.ww; $$('[data-ww]', el).forEach(function(x){ var y = x.dataset.ww === why; x.classList.toggle('on', y); x.setAttribute('aria-pressed', y); });
          q('.wwt-more').hidden = !why; q('[data-wgo]').disabled = !why; if(why) q('.wwt-more .hint').textContent = WWT_WHY.filter(function(x){ return x[0] === why; })[0][2]; return; }
        var run = async function(p, msg){ b.disabled = true; if(await p){ close(); toast(msg); } else b.disabled = false; };
        if(b.hasAttribute('data-wgo')) run(wwtReason(id, why, q('#wwn').value.trim()), why === 'beendet' ? 'Wächter ist ausgeschaltet' : 'Grund gespeichert');
        else if(b.hasAttribute('data-won')) run(wwtSave(id, true, o), 'TapTell passt jetzt auf');
        else if(b.hasAttribute('data-wset')) run(wwtSave(id, true, o), 'Gespeichert');
        else if(b.hasAttribute('data-woff')) run(wwtSave(id, false, o), 'Wächter ist ausgeschaltet');
      });
    }});
}
/* Aus der Mitteilung oder Mail (#watch=<funnel>): Fenster öffnen, sobald die Daten da sind */
function wwtPending(){ var id = S.pendingWatch; if(!id || !S.user || !getF(id) || (REMOTE && !WWT.at)) return; S.pendingWatch = null; setTimeout(async function(){ if(REMOTE) await wwtLoad(); wwtBox(id); }, 120); }
/* Lokale Demo mit erfundenen Zahlen */
function wwtFake(id, k){
  var t = function(h){ return new Date(Date.now() + h * 36e5).toISOString(); }, d = [[9, 11, 8, 12, 10, 9, 13, 11, 10, 12, 9, 14, 11, 6], [12, 14, 11, 13, 15, 12, 10, 14, 13, 12, 11, 13, 4, 0]][k];
  return {funnel_id:id, active:true, scope:'ads', hours:null, until:null, slug:'demo', alarm:k ? 'none' : null, alarm_at:k ? t(-1) : null, page_fail:0, page_at:t(0), paused_at:null, log:(k ? [{t:t(-1), k:'alarm', n:'none'}] : []).concat([{t:t(-200), k:'an'}]),
    calc:{state:k ? 'none' : 'ok', learn:false, last:t(k ? -19 : -1.4), due:t(k ? -3 : 8), rate:k ? 12.5 : 10.5, usual:5.2, today:d[13], n48:k ? 4 : 17, n24:d[13], other:k ? 5 : 1, days:d}};
}
function wwtDemo(){
  if(WWT.at) return; WWT.at = 1;
  var fs = db.funnels.filter(function(f){ return f.status === 'live'; }); if(!fs.length) return;
  WWT.rows = fs.slice(0, 2).map(function(f, i){ return wwtFake(f.id, i); }); if(fs[2]) WWT.cand = [{id:fs[2].id, n:22}];
  if(fs[1]) BTR.alerts.push({id:'dw', key:'besuche:' + fs[1].id, title:'„' + fs[1].name + '“: keine Besucher mehr aus der Werbung', body:'Letzter Besuch: gestern 20:10 Uhr\nSonst: rund 13 Besucher am Tag', count:1, last_at:new Date(Date.now() - 36e5).toISOString()});
}
