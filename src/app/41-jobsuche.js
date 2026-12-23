/* ---------- Google-Jobsuche je Bewerbungs-Funnel (settings.job, Regeln und Ausgabe: api/_job.js) ----------
   Standard aus. An geht es nur mit der Bestätigung, dass die Stelle noch nicht bei Google steht, und nie für zwei Funnels mit derselben Stelle. */
function jobOf(f){ return (f && f.settings && f.settings.job) || {}; }
function jobTwin(f, j){ var k = TTJob.jobKey(j); return db.funnels.filter(function(x){ return x.id !== f.id && jobOf(x).on && TTJob.jobKey(jobOf(x)) === k; })[0]; }
function jobPanel(f){
  if(fKind(f) !== 'bewerbung' || FP.isDlg(f)) return '';
  var j = jobOf(f), on = !!j.on, old = on && j.until && j.until < dayKey(Date.now());
  return '<div class="psec"><h5>'+I('search',13)+'Google-Jobsuche</h5><div class="ausum"><div class="aus'+(on && !old ? ' on' : '')+'">'+I('globe',13)+'<span>'+(on ? esc(j.title) : 'Stelle bei Google zeigen')+'</span><b>'+(old ? 'abgelaufen' : on ? 'bis ' + new Date(j.until + 'T12:00').toLocaleDateString('de-DE') : 'aus')+'</b></div></div><button class="btn sm" style="width:100%;justify-content:center;margin-top:8px" data-a="jobEdit">'+I('settings',13)+(on ? 'Bearbeiten' : 'Einrichten')+'</button><div class="hint">Bewerber finden die Stelle dann auch direkt in der Google-Suche.</div></div>';
}
function jobModal(f){
  var c = f.clientId && clientById(f.clientId), d = (c && c.data) || {}, u = new Date(); u.setDate(u.getDate() + 60);
  var j = Object.assign({title:f.name.replace(/^(Bewerbung|Recruiting)\s*[:–-]?\s*/i, ''), org:c ? c.name : '', site:d.website || '', street:d.street || '', zip:d.zip || '', city:d.city || '', type:['FULL_TIME'], unit:'MONTH', until:dayKey(u), desc:''}, clone(jobOf(f)));
  if(!Array.isArray(j.type)) j.type = j.type ? [j.type] : [];
  var seen = j.on ? 'no' : '', fi = function(k, l, ph, t){ return '<div class="fld"><label>'+l+'</label><input class="inp" data-j="'+k+'" value="'+esc(j[k] || '')+'" placeholder="'+esc(ph || '')+'"'+(t ? ' type="'+t+'"' : '')+'></div>'; };
  var body = function(){
    return '<div class="dsec" style="margin-top:0">Steht die Stelle schon bei Google?</div><p class="hint" style="margin:0 0 10px">Anzeigen auf der Website des Betriebs, bei Indeed, StepStone oder der Arbeitsagentur landen oft von selbst dort. Eine zweite Anzeige für dieselbe Stelle soll es nicht geben.</p>'
      + '<div class="jobq"><a class="btn sm" data-jg target="_blank" rel="noopener" href="#">'+I('search',13)+'Bei Google nachsehen</a><div class="segf"><button type="button" data-seen="no" class="'+(seen === 'no' ? 'on' : '')+'">Nein, noch nicht</button><button type="button" data-seen="yes" class="'+(seen === 'yes' ? 'on' : '')+'">Ja, steht schon da</button></div></div>'
      + (seen === 'yes' ? '<div class="callout" style="margin-top:12px">'+I('info',15)+'<div>Dann bleibt es hier aus. Der Funnel funktioniert ganz normal weiter, er taucht nur nicht zusätzlich bei Google auf. Tipp: Verlinke in der bestehenden Anzeige auf den Funnel.</div></div>'
        : '<fieldset class="jobf"'+(seen === 'no' ? '' : ' disabled')+'><div class="dsec">Die Stelle</div>'+fi('title', 'Berufsbezeichnung', 'Tischler (m/w/d)')
        + '<div class="fld"><label>Beschäftigung</label><div class="chipsel">'+Object.keys(TTJob.JOB_TYPES).map(function(k){ return '<button type="button" data-jt="'+k+'" aria-pressed="'+(j.type.indexOf(k) >= 0)+'" class="'+(j.type.indexOf(k) >= 0 ? 'on' : '')+'">'+TTJob.JOB_TYPES[k]+'</button>'; }).join('')+'</div></div>'
        + '<div class="row3">'+fi('min', 'Gehalt ab (€)', '2.800')+fi('max', 'bis (€)', '3.600')+'<div class="fld"><label>Zeitraum</label><select class="inp" data-j="unit">'+Object.keys(TTJob.JOB_UNITS).map(function(k){ return '<option value="'+k+'"'+(j.unit === k ? ' selected' : '')+'>'+TTJob.JOB_UNITS[k]+'</option>'; }).join('')+'</select></div></div><p class="hint" style="margin:-4px 0 10px">Gehalt ist freiwillig, Anzeigen mit Gehalt werden aber häufiger angeklickt.</p>'
        + '<div class="fld"><label>Beschreibung</label><textarea class="inp" rows="7" data-j="desc" placeholder="Was macht man bei euch? Was bringt man mit? Was bietet ihr?&#10;&#10;- Punkte mit Bindestrich werden zur Liste">'+esc(j.desc)+'</textarea><div class="hint">Steht genauso für Bewerber auf der ersten Seite, ausklappbar unter „Alle Infos zur Stelle“. Google verlangt das.</div></div>'
        + '<div class="dsec">Der Betrieb</div><div class="row2">'+fi('org', 'Name', 'Muster GmbH')+fi('site', 'Website', 'https://kunde.de', 'url')+'</div>'+fi('street', 'Straße und Hausnummer', 'Musterstraße 1')+'<div class="row2" style="grid-template-columns:120px minmax(0,1fr)">'+fi('zip', 'PLZ', '12345')+fi('city', 'Ort', 'Musterstadt')+'</div>'
        + '<div class="row2">'+fi('until', 'Stelle endet am', '', 'date')+'</div><p class="hint" style="margin:-4px 0 0">Danach verschwindet sie von selbst bei Google. Ist sie früher besetzt, nimm den Funnel offline oder schalte es hier aus.</p></fieldset>');
  };
  modal({title:'Google-Jobsuche', sub:'„'+f.name+'“ als Stellenanzeige bei Google zeigen.', size:'mid', body:'<div id="jobb">'+body()+'</div>', foot:(jobOf(f).on ? '<button class="btn" data-joff>Ausschalten</button>' : '<button class="btn" data-close>Abbrechen</button>')+'<span style="flex:1"></span><button class="btn pri" data-jok>'+(jobOf(f).on ? 'Speichern' : 'Einschalten')+'</button>',
    onOpen:function(el, close){
      var link = function(){ var a = el.querySelector('[data-jg]'); if(a) a.href = 'https://www.google.com/search?q=' + encodeURIComponent([j.title, j.org, j.city, 'Jobs'].filter(Boolean).join(' ')); el.querySelector('[data-jok]').disabled = !seen; };
      var re = function(){ el.querySelector('#jobb').innerHTML = body(); link(); }; link();
      var put = function(e){ var k = e.target.getAttribute && e.target.getAttribute('data-j'); if(k){ j[k] = e.target.value; link(); } };
      el.addEventListener('input', put); el.addEventListener('change', put);
      el.addEventListener('click', function(e){
        var b = e.target.closest('[data-seen]'); if(b){ seen = b.getAttribute('data-seen'); re(); return; }
        b = e.target.closest('[data-jt]'); if(b){ var k = b.getAttribute('data-jt'), ix = j.type.indexOf(k); if(ix >= 0) j.type.splice(ix, 1); else j.type.push(k); b.classList.toggle('on', ix < 0); b.setAttribute('aria-pressed', ix < 0); return; }
        if(e.target.closest('[data-joff]') || (e.target.closest('[data-jok]') && seen === 'yes')){ if(f.settings.job){ snap(true); f.settings.job.on = false; f.settings.job.sure = false; touch(); } close(); renderRight(); toast('Google-Jobsuche ist aus' + (f.status === 'live' && pubDirty(f) ? '. Noch veröffentlichen.' : '')); return; }
        if(!e.target.closest('[data-jok]')) return;
        var miss = TTJob.jobMissing(j); if(miss.length) return toast('Es fehlt noch: ' + miss.join(', '));
        if(j.until < dayKey(Date.now())) return toast('Das Ablaufdatum liegt in der Vergangenheit');
        var tw = jobTwin(f, j); if(tw) return toast('Diese Stelle läuft schon über „' + tw.name + '“. Zwei Anzeigen für dieselbe Stelle gehen nicht.');
        snap(true); j.on = true; j.sure = true; j.posted = j.posted || dayKey(Date.now()); f.settings.job = j; touch(); close(); renderCanvas(true); renderRight();
        toast(f.status === 'live' ? 'Gespeichert. Mit dem Veröffentlichen sieht Google die Stelle.' : 'Gespeichert. Sobald der Funnel live ist, kann Google die Stelle aufnehmen.');
      });
    }});
}
