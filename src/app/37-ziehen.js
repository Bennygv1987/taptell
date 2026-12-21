/* ---------- Handy: nach unten ziehen lädt die Seite neu ----------
   Am Handy scrollt .main, nicht die Seite; als Web-App vom Homebildschirm gibt es kein eigenes Neuladen.
   Nur bei Touch, nur oben am Anfang, nicht im Editor und nicht in Fenstern. */
(function(){
  var PTR_MAX = 120, PTR_GO = 72, ptr = null, el = null;
  function dock(){
    if(el) return el;
    el = document.createElement('div'); el.className = 'ptr'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span>' + I('refresh', 18) + '</span>';
    document.body.appendChild(el); return el;
  }
  // Liegt ein inneres scrollbares Element dazwischen, das nicht ganz oben ist, gehört die Geste ihm
  function atTop(t, main){
    for(var n = t; n && n !== main; n = n.parentElement){ if(n.scrollTop > 0 && n.scrollHeight > n.clientHeight) return false; }
    return main.scrollTop <= 0;
  }
  function set(d, anim){
    var p = Math.min(1, d / PTR_GO), e = dock();
    e.style.transition = anim ? 'transform 260ms var(--ease-out), opacity 200ms ease' : 'none';
    e.style.opacity = d > 4 ? Math.min(1, .3 + p) : 0;
    e.style.transform = 'translate(-50%,' + (d * .85 - 44) + 'px)';
    e.firstChild.style.transform = 'rotate(' + Math.round(p * 270) + 'deg)';
    e.classList.toggle('go', p >= 1);
  }
  document.addEventListener('touchstart', function(ev){
    ptr = null;
    if(ev.touches.length !== 1 || !matchMedia('(max-width:900px)').matches || S.view === 'editor' || $('.mbg, .dd, .emopop')) return;
    var main = ev.target.closest && ev.target.closest('.main');
    if(!main || !atTop(ev.target, main)) return;
    var top = $('.mtop'), r = top && top.getBoundingClientRect();
    dock().style.top = (r && r.height ? r.bottom : 0) + 'px';
    ptr = {y:ev.touches[0].clientY, x:ev.touches[0].clientX, d:0, main:main, on:false};
  }, {passive:true});
  document.addEventListener('touchmove', function(ev){
    if(!ptr) return;
    var dy = ev.touches[0].clientY - ptr.y, dx = ev.touches[0].clientX - ptr.x;
    if(!ptr.on){
      if(Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)){ ptr = null; return; } // seitlich: Liste oder Karussell
      if(dy < 8 || ptr.main.scrollTop > 0){ if(dy < -4) ptr = null; return; }
      ptr.on = true; ptr.y += 8; dy -= 8;
    }
    // Gummiband: je weiter, desto zäher
    dy = Math.max(0, dy); ptr.d = PTR_MAX * dy / (dy + PTR_MAX);
    set(ptr.d);
  }, {passive:true});
  function end(){
    if(!ptr) return; var go = ptr.on && ptr.d >= PTR_GO; ptr = null;
    if(!go){ set(0, true); return; }
    set(PTR_GO, true); el.classList.add('spin');
    try{ if(navigator.vibrate) navigator.vibrate(8); }catch(e){}
    setTimeout(function(){ location.reload(); }, 220);
  }
  document.addEventListener('touchend', end, {passive:true});
  document.addEventListener('touchcancel', function(){ if(ptr){ ptr = null; set(0, true); } }, {passive:true});
})();
