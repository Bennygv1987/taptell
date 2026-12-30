/* ---------- Problem melden (supabase/meldungen.sql) ----------
   Fragezeichen in der Kopfzeile eines Eingangs, für Kunden (und den Admin in „Portal ansehen“). Der Admin bekommt Mail und Mitteilung,
   die Meldung steht bei ihm auf der Startseite und im Eingang, bis er sie erledigt. Gespeichert in admin_alerts, key „meldung:…“. */
/* Kurze Nummer, z. B. G1538A: vergibt die Datenbank beim Eingang (supabase/nummern.sql), sie ändert sich nie. In der Demo wird sie nur gerechnet. */
function nrCode(c){
  var k = c && c.data && c.data.code; if(/^[a-z]{1,2}$/i.test(k || '')) return k.toUpperCase();
  return ((c && c.name || '').replace(/^\s*(holz|elektro|solar|tischlerei|schreinerei|restaurant|hotel|autohaus|praxis|firma|die|der|das)\s+(?=[a-zäöüß])/i, '').toUpperCase().replace(/Ä/g, 'A').replace(/Ö/g, 'O').replace(/Ü/g, 'U').replace(/[^A-Z]/g, '')[0]) || 'T';
}
function leadNo(l){
  if(l.nr || REMOTE) return l.nr || '';
  var h = 7; String(l.id).split('').forEach(function(x){ h = (h * 31 + x.charCodeAt(0)) % 9000; });
  return nrCode(leadClient(l)) + (1000 + h) + ({feedback:'F', bewerbung:'B'}[leadKind(l)] || 'A');
}
function repWord(l){ return {feedback:'diesem Feedback', bewerbung:'dieser Bewerbung'}[leadKind(l)] || 'dieser Anfrage'; }
var REP_WHY = ['Kontaktdaten stimmen nicht', 'Spam oder Scherz', 'Doppelt eingegangen', 'Sonstiges']; /* „Sonstiges“ nur mit Text */
function repBtn(l){ return isAdmin() ? '' : '<button class="btn ghost sm ic" data-ldrep title="Problem melden" aria-label="Problem melden">' + I('help') + '</button>'; }
function repModal(l){
  var why = '';
  modal({title:'Problem mit ' + repWord(l) + ' melden', sub:[leadName(l), leadNo(l) && 'Nummer ' + leadNo(l)].filter(Boolean).join(' · '), size:'rpm bwpm', body:repArt(esc(leadNo(l))) + '<h2>Problem mit ' + repWord(l) + '</h2><p>Sag uns kurz, was nicht stimmt. Wir kümmern uns.</p><div class="rpw" role="group" aria-label="Was stimmt nicht?">' + REP_WHY.map(function(x){ return '<button type="button" class="chip" aria-pressed="false" data-rpw="' + x + '">' + x + '</button>'; }).join('') + '</div>'
    + '<div class="fld"><label for="rpt">Was ist das Problem?</label><textarea class="inp" id="rpt" rows="4" maxlength="600" placeholder="Kurz beschreiben"></textarea></div>',
    foot:'<button class="btn" data-close>Abbrechen</button><button class="btn pri" data-rpgo disabled>' + I('send', 14) + 'Melden</button>',
    onOpen:function(el, close){
      el.classList.add('bwpg');
      var t = el.querySelector('#rpt'), go = el.querySelector('[data-rpgo]'), ok = function(){ go.disabled = !(t.value.trim() || (why && why !== 'Sonstiges')); };
      t.oninput = ok; if(matchMedia('(pointer:fine)').matches) t.focus();
      el.addEventListener('click', async function(e){
        var c = e.target.closest('[data-rpw]');
        if(c){ why = why === c.dataset.rpw ? '' : c.dataset.rpw; $$('[data-rpw]', el).forEach(function(x){ var on = x.dataset.rpw === why; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); if(why === 'Sonstiges') t.focus(); return ok(); }
        if(!e.target.closest('[data-rpgo]') || go.disabled) return;
        go.disabled = true;
        try{ await repSend(l, why, t.value.trim()); repDone(el, l); }
        catch(err){ go.disabled = false; toast(/lead_report|schema cache/i.test(err.message || '') ? 'Datenbank-Update fehlt: supabase/meldungen.sql ausführen.' : 'Nicht gesendet: ' + (err.message || err)); }
      });
    }});
}
/* Dasselbe Fenster zeigt, dass die Meldung angekommen ist */
function repDone(el, l){
  el.querySelector('.mb').innerHTML = repArt(esc(leadNo(l)), true) + '<h2 role="status">Ist angekommen</h2><p>Danke für den Hinweis' + (leadNo(l) ? ' zu ' + esc(leadNo(l)) : '') + '. Wir schauen uns das an und kümmern uns.</p>';
  el.querySelector('.mf').innerHTML = '<button class="btn pri" data-close>Alles klar</button>'; el.querySelector('.mf .btn').focus({preventScroll:true});
}
async function repSend(l, why, note){
  if(REMOTE){ var r = await sb.rpc('lead_report', {p_lead:l.id, p_reason:why, p_note:note}); if(r.error) throw r.error; return; }
  var c = leadClient(l), at = new Date().toISOString();
  BTR.alerts.unshift({id:'d' + Date.now(), key:'meldung:' + l.id, title:'Problem mit ' + ({feedback:'einem Feedback', bewerbung:'einer Bewerbung'}[leadKind(l)] || 'einer Anfrage') + ' gemeldet', lead_id:l.id, count:1, last_at:at,
    body:[c && 'Kunde: ' + c.name, why && 'Grund: ' + why, note && 'Nachricht: ' + note.replace(/\s*\n+\s*/g, ' / '), 'Nummer: ' + leadNo(l)].filter(Boolean).join('\n')});
}
/* Offene Meldungen im Eingang, nur für den Admin */
function repHtml(l, D){
  if(!isAdmin()) return '';
  return BTR.alerts.filter(function(a){ return a.lead_id === l.id && /^meldung:/.test(a.key || ''); }).map(function(a){
    var g = function(k){ var x = String(a.body || '').split('\n').filter(function(y){ return y.indexOf(k + ': ') === 0; })[0]; return x ? x.slice(k.length + 2) : ''; };
    return '<div class="ldsec ldrp"' + D() + ' data-al="' + esc(a.id) + '"><div>' + I('help', 18) + '<div><b>Problem gemeldet</b><p>' + esc([g('Grund'), g('Nachricht')].filter(Boolean).join(': ')) + '</p><small>' + esc([g('Von'), fmtRel(Date.parse(a.last_at))].filter(Boolean).join(' · ')) + '</small></div><button class="btn sm" data-a="alertDone" data-id="' + esc(a.id) + '">' + I('check', 13) + 'Erledigt</button></div></div>'; }).join('');
}
