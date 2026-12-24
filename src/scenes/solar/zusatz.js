/* Weiche Beigaben der Szene als fertige Bilder (Schatten, Sonnenstrahlen, Wolken), damit Handys sie nicht in jedem Bild neu berechnen.
   In der Browser-Konsole auf einer Seite von localhost:8080 ausführen; liefert {name: data-URL}, ablegen als assets/scenes/solar/<name>.webp */
(async function(){
  var out = {}, D = '/assets/scenes/solar/';
  function cv(w, h){ var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function url(c, q){ return c.toDataURL('image/webp', q || .9); }
  [['sh', 'rgba(54,60,96,.30)'], ['shn', 'rgba(4,7,26,.62)']].forEach(function(s){
    var c = cv(600, 492), g = c.getContext('2d'); g.scale(.5, .5); g.filter = 'blur(13px)'; g.fillStyle = s[1];
    g.fill(new Path2D('M70 700L600 985L1130 700L600 420Z')); out[s[0]] = url(c);
  });
  var r = cv(720, 720), g = r.getContext('2d'), k = g.createConicGradient(-Math.PI / 2, 360, 360), n = 15, col = 'rgba(255,228,150,.62)', no = 'rgba(255,228,150,0)';
  for(var i = 0; i < n; i++) [[0, col], [5, col], [11, no], [24, no]].forEach(function(s){ k.addColorStop(Math.min(1, (i * 24 + s[0]) / 360), s[1]); });
  g.fillStyle = k; g.fillRect(0, 0, 720, 720); g.globalCompositeOperation = 'destination-in';
  var m = g.createRadialGradient(360, 360, 0, 360, 360, 360); m.addColorStop(.2, 'transparent'); m.addColorStop(.26, '#000'); m.addColorStop(.88, 'transparent'); g.fillStyle = m; g.fillRect(0, 0, 720, 720); out.ray = url(r);
  for(var w of ['w1', 'w2']){ var x = new Image(); x.src = D + w + '.webp'; await x.decode(); var c = cv(x.naturalWidth, x.naturalHeight), q = c.getContext('2d'); q.filter = 'brightness(1.24) saturate(.55)'; q.drawImage(x, 0, 0); out[w + 'h'] = url(c, .92); }
  return out;
})()
