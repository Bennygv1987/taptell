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

  /* ----- Rechner ----- */
  var eur = function(n){ return Math.round(n).toLocaleString('de-DE') + ' €'; };
  var r = [$('r1'), $('r2'), $('r3')];
  function calc(){
    var p = +r[0].value, n = +r[1].value, v = +r[2].value, cost = p * n, share = cost / v;
    $('o1').textContent = eur(p); $('o2').textContent = '1 von ' + n + ' Anfragen'; $('o3').textContent = eur(v);
    $('cost').textContent = eur(cost);
    $('pct').textContent = (share * 100).toLocaleString('de-DE', {maximumFractionDigits:share < .1 ? 1 : 0}) + ' %';
    $('bar').style.transform = 'scaleX(' + Math.min(1, share) + ')';
    r.forEach(function(el){ el.style.setProperty('--p', (el.value - el.min) / (el.max - el.min)); });
    r[1].setAttribute('aria-valuetext', '1 von ' + n + ' Anfragen');
  }
  r.forEach(function(el){ el.addEventListener('input', calc); });
  calc();
})();
