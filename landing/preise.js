/* TapTell – Preisseite taptell.de/preise: Umschalter „Nur System“ / „Mit Anzeigen“ und passende Vorauswahl im Popup.
   Popup, Fragen und Einblenden kommen aus landing/branche.js (vorher geladen). */
(function(){
  'use strict';
  var sec = document.getElementById('pakete');
  function set(){
    var ads = document.getElementById('sw-ads').checked;
    sec.classList.toggle('ads', ads);
    /* Unsichtbarer Zusatz im Button: steht für Screenreader und in der Anfrage unter „Geklickt auf“ */
    sec.querySelectorAll('[data-mode]').forEach(function(s){ s.textContent = ads ? ' mit Anzeigen' : ' ohne Anzeigen'; });
  }
  sec.querySelectorAll('.psw input').forEach(function(i){ i.addEventListener('change', set); });
  set();
  sec.querySelectorAll('[data-pick]').forEach(function(a){
    a.addEventListener('click', function(){
      document.querySelectorAll('#dmUse button').forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-v') === a.getAttribute('data-pick') ? 'true' : 'false'); });
    });
  });
})();
