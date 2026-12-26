/* TapTell – Preisseite taptell.de/preise: wählt im Popup das Thema des angeklickten Pakets vor.
   Popup, Fragen und Einblenden kommen aus landing/branche.js (vorher geladen). */
(function(){
  'use strict';
  document.querySelectorAll('[data-pick]').forEach(function(a){
    a.addEventListener('click', function(){
      document.querySelectorAll('#dmUse button').forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-v') === a.getAttribute('data-pick') ? 'true' : 'false'); });
    });
  });
})();
