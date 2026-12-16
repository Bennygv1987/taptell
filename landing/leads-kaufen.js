/* TapTell – Skript der Seite taptell.de/leads-kaufen: Beispiel im Handy und Rechner. Popup und Einblenden: branche.js */
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };

  /* ----- Handy: Anfrage freischalten (Beispiel, es wird nichts gekauft) ----- */
  var ph = $('lph'), go = $('lgo'), price = 29, start = 150;
  go.addEventListener('click', function(){
    var on = ph.classList.toggle('open');
    ph.querySelector('.lk').setAttribute('aria-hidden', on); ph.querySelector('.op').setAttribute('aria-hidden', !on);
    go.querySelector('.a').setAttribute('aria-hidden', on); go.querySelector('.b').setAttribute('aria-hidden', !on);
    $('lbal').textContent = (on ? start - price : start) + ' €';
  });

  /* ----- Rechner: Regler und Eingabefeld gehören zusammen, eingetippt darf mehr als der Regler hergibt ----- */
  var de = function(n, d){ return n.toLocaleString('de-DE', {maximumFractionDigits:d || 0}); }, eur = function(n){ return de(Math.round(n)) + ' €'; };
  var MAX = [1000000, 500, 100, 1000], val = [];
  function calc(){
    var job = val[0], leads = val[1], n = val[2], price = val[3], jobs = leads / n, share = price * n / job;
    $('rev').textContent = eur(jobs * job);
    $('jobs').textContent = de(jobs, 1) + (de(jobs, 1) === '1' ? ' Auftrag' : ' Aufträge');
    $('spend').textContent = eur(leads * price); $('cost').textContent = eur(price * n); $('pct').textContent = de(share * 100, share < .1 ? 1 : 0) + ' %';
  }
  MAX.forEach(function(max, i){
    var r = $('r' + (i + 1)), f = $('f' + (i + 1));
    var fill = function(){ r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min)); };
    var show = function(){ f.value = de(val[i]); };
    val[i] = +r.value; fill();
    r.addEventListener('input', function(){ val[i] = +r.value; fill(); show(); calc(); });
    f.addEventListener('focus', function(){ f.select(); });
    f.addEventListener('input', function(){
      var x = parseInt(f.value.replace(/,.*$/, '').replace(/\D/g, ''), 10); if(!x) return; /* leer oder 0: letzter Wert bleibt */
      val[i] = Math.min(max, x); r.value = val[i]; fill(); calc();
    });
    f.addEventListener('blur', show);
    f.addEventListener('keydown', function(e){ if(e.key === 'Enter') f.blur(); });
  });
  calc();
})();
