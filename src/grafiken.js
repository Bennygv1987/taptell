/* ================= Bewegte Grafiken für Bewerbung, Konfigurator und Feedback =================
   Gleiche Bühne wie die Popups (popArt, 320 × 168), Stile in src/grafiken.css. Dieser Code läuft nur beim Erzeugen, nicht im Dashboard oder Funnel:
   node src/grafiken.mjs macht daraus assets/grafik/<name>.svg für das Element „Grafik“ im Funnel, node src/mail-grafiken.mjs cf die Bilder für die Mail.
   Jede Grafik erzählt eine kleine Geschichte in 2 bis 3 Sekunden und bleibt auf dem Endbild stehen. Namen und Gruppen: CF_ARTS in _shared/automation-mail.mjs. */
function grfArt(k){
  var S = ' filter="url(#popS)"', g = function(c, d, h){ return '<g class="' + c + '" style="--d:' + d + 'ms">' + h + '</g>'; };
  var badge = function(x, y, r, d, h, c){ return g('n-pop', d, '<circle class="kb" cx="' + x + '" cy="' + y + '" r="' + r + '"' + S + '/>' + (c ? g(c, d + 450, h) : h)); };
  var tick = function(x, y, r, d){ return badge(x, y, r, d, '<path class="kh n-draw" style="--d:' + (d + 300) + 'ms" pathLength="1" d="M' + (x - r * .4) + ' ' + y + 'l' + r * .28 + ' ' + r * .28 + ' ' + r * .52 + '-' + r * .56 + '"/>'); };
  var ava = function(x, y, r){ return '<circle class="a" cx="' + x + '" cy="' + y + '" r="' + r + '"/><circle class="p" cx="' + x + '" cy="' + (y - r * .3) + '" r="' + r * .35 + '"/><path class="p" d="M' + (x - r * .62) + ' ' + (y + r * .6) + 'a' + r * .62 + ' ' + r * .54 + ' 0 01' + r * 1.24 + ' 0a' + r + ' ' + r + ' 0 01-' + r * 1.24 + ' 0z"/>'; };
  var pt = function(x, y, r, n, q){ var h = ''; for(var i = 0; i < n * 2; i++){ var a = i * Math.PI / n - Math.PI / 2, w = i % 2 ? r * q : r; h += (i ? 'L' : 'M') + (x + Math.cos(a) * w).toFixed(1) + ' ' + (y + Math.sin(a) * w).toFixed(1); } return h + 'z'; };
  var spark = function(x, y, r, d){ return g('n-star', d, '<path class="p" d="' + pt(x, y, r, 4, .3) + '"/>'); };
  var heart = function(x, y, s, c){ return '<path class="' + c + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0 11.500C-6.500 6.900-11 3-11-2.100A6 6 0 010-5.400 6 6 0 0111-2.100C11 3 6.500 6.900 0 11.500z"/>'; };
  var box = function(x, y, w, h, r, c){ return '<rect class="' + (c || 'w') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '"' + (c ? '' : S) + '/>'; };

  /* ---- Bewerbung ---- */
  /* Zwischen zwei Kollegen ist noch Platz, das neue Gesicht kommt dazu */
  if(k === 'team') return popArt('g-n', g('n-up', 100, box(46, 44, 82, 88, 15) + ava(87, 77, 19) + '<path class="l d" d="M74 108h26"/><path class="l" d="M68 120h38"/>') + g('n-up', 220, box(192, 44, 82, 88, 15) + ava(233, 77, 19) + '<path class="l d" d="M220 108h26"/><path class="l" d="M214 120h38"/>')
    + g('n-drop', 950, box(112, 18, 96, 122, 17) + ava(160, 61, 26) + '<path class="l d" d="M142 101h36"/><path class="l" d="M134 116h52"/>') + spark(64, 22, 10, 1750) + spark(260, 24, 8, 1900) + tick(206, 134, 21, 1750));
  /* Kennenlernen: zwei Sprechblasen, dazu ein Kaffee */
  if(k === 'gespraech') return popArt('g-n', g('n-up', 100, '<path class="w" d="M66 12h112q17 0 17 17v44q0 17-17 17H98l-19 18q-5 4-5-3V90h-8q-17 0-17-17V29q0-17 17-17z"' + S + '/>' + ava(80, 47, 17) + '<path class="l d" d="M110 41h50"/><path class="l" d="M110 56h66"/>')
    + g('n-up', 800, '<path class="p" d="M150 82h98q16 0 16 16v24q0 16-16 16h-7v13q0 7-5 3l-19-16h-67q-16 0-16-16V98q0-16 16-16z"' + S + '/>' + [170, 199, 228].map(function(x, i){ return g('n-dot', 1350 + i * 140, '<circle class="kk" cx="' + x + '" cy="110" r="6"/>'); }).join(''))
    + badge(254, 60, 25, 1900, '<path class="kh" d="M244 56h17v8a7 7 0 01-7 7h-3a7 7 0 01-7-7zM261 58h2.500a3.500 3.500 0 010 7H261"/><path class="kh n-draw" style="--d:2300ms" pathLength="1" d="M249 51q-2-2.500 0-5M256 51q-2-2.500 0-5"/>'));
  /* Vertrag: Die Unterschrift schreibt sich, danach der Haken */
  if(k === 'vertrag') return popArt('g-n', g('n-up', 100, box(98, 8, 124, 148, 15) + box(114, 24, 26, 26, 8, 'p') + '<path class="l d" d="M152 32h46"/><path class="l" d="M152 44h30M117 68h86M117 82h86M117 96h54"/><path class="n-ln" d="M116 138h84"/>')
    + '<path class="n-sig n-draw s" style="--d:900ms" pathLength="1" d="M120 132c8-18 15-22 16-14s-8 18-5 15 9-13 13-12-1 11 4 11 6-10 11-10 0 10 5 9 8-6 15-7 10-1 17-2"/>'
    + g('n-pen', 900, '<g transform="translate(196 122) rotate(38)"><path class="p" d="M-7-62h14v46H-7z"/><path class="a" d="M-7-62a7 7 0 0114 0v7H-7z"/><path class="kb" d="M-7-16H7L0 0z"/></g>') + tick(108, 40, 21, 2350));
  /* Stellenanzeige am Handy, ein Tipp auf „Bewerben“ */
  if(k === 'stelle') return popArt('g-n', g('n-up', 100, box(108, 4, 104, 158, 21) + '<path class="l d" d="M150 16h20"/>') + g('n-up', 500, box(120, 28, 80, 52, 12, 'a') + '<path class="p" d="M142 47h36q5 0 5 5v14q0 5-5 5h-36q-5 0-5-5V52q0-5 5-5z"/><path class="n-bag" d="M152 47v-4q0-4 4-4h8q4 0 4 4v4"/><path class="kh t" d="M137 57h46"/>')
    + g('n-fade', 800, '<path class="l d" d="M124 93h50"/><path class="l" d="M124 105h70"/>') + g('n-press', 1500, box(120, 118, 80, 26, 13, 'kb') + '<path class="kh" d="M143 131h34"/>')
    + g('n-tap', 1350, '<circle class="n-ring" cx="194" cy="142" r="17"/>') + g('n-hand', 900, '<circle class="p" cx="194" cy="142" r="11"' + S + '/>') + spark(236, 40, 11, 2000) + spark(82, 60, 8, 2120) + spark(246, 88, 6, 2240));
  /* Stufe für Stufe nach oben, oben steht die Fahne */
  if(k === 'karriere') return popArt('g-n', [[66, 118], [114, 94], [162, 70], [210, 46]].map(function(s, i){ return g('n-grow', 100 + i * 130, '<path class="' + (i === 3 ? 'p' : i === 2 ? 'a2' : i ? 'a' : 'w') + '" d="M' + s[0] + ' ' + (s[1] + 10) + 'q0-10 10-10h30q10 0 10 10V152h-50z"' + S + '/>'); }).join('')
    + g('n-fade', 700, '<path class="n-pole" d="M246 46V6"/>') + g('n-flag', 2100, '<path class="kb" d="M246 6h30l-8 10 8 10h-30z"/>') + g('n-hop', 750, '<circle class="kb" cx="226" cy="30" r="14"' + S + '/><circle class="kk" cx="221.500" cy="28" r="1.900"/><circle class="kk" cx="230.500" cy="28" r="1.900"/><path class="kh t" d="M221 33.500q5 4 10 0"/>'));

  /* ---- Konfigurator ---- */
  /* Die Auswahl wandert über die Farben, der Tisch färbt sich mit */
  if(k === 'farben'){
    var table = function(c){ return '<path class="' + c + '" d="M104 46h112q7 0 7 7v3q0 7-7 7H104q-7 0-7-7v-3q0-7 7-7zM110 63h12l-5 33h-9zM198 63h12l2 33h-9z"/>'; };
    return popArt('g-n', g('n-up', 100, box(72, 8, 176, 144, 19) + table('n-c1')) + g('n-fade', 1100, table('a2')) + g('n-fade', 1800, table('p'))
      + g('n-up', 400, '<circle class="n-c1" cx="120" cy="125" r="12"/><circle class="a2" cx="160" cy="125" r="12"/><circle class="p" cx="200" cy="125" r="12"/>') + g('n-fade', 700, g('n-pick', 1000, '<circle class="n-sel" cx="200" cy="125" r="17"/>'))
      + badge(246, 36, 23, 2300, '<path class="kk" d="M246 24.500c5 6 8.500 9.800 8.500 14.300a8.500 8.500 0 01-17 0c0-4.500 3.500-8.300 8.500-14.300z"/>'));
  }
  /* Die Platte zieht sich auf Maß, die Maßlinie wächst mit */
  if(k === 'masse') return popArt('g-n', g('n-up', 100, box(52, 14, 216, 134, 19)) + g('n-up', 300, g('n-ml', 1000, '<path class="a2" d="M88 90h13l-4 38h-9z"/>') + g('n-mr', 1000, '<path class="a2" d="M219 90h13v38h-9z"/>') + g('n-wide', 1000, box(80, 76, 160, 16, 6, 'p')))
    + g('n-fade', 700, g('n-wide', 1000, '<path class="n-dim" d="M80 50h160"/>') + g('n-ml', 1000, '<path class="n-dim" d="M80 42v16"/>') + g('n-mr', 1000, '<path class="n-dim" d="M240 42v16"/>'))
    + badge(160, 50, 21, 2000, '<path class="kh" d="M150.500 50h19M154.500 45.500l-4.500 4.500 4.500 4.500M165.500 45.500l4.500 4.500-4.500 4.500"/>'));
  /* Drei Regler finden ihre Stellung */
  if(k === 'regler') return popArt('g-n', g('n-up', 100, box(66, 10, 188, 142, 19) + [44, 81, 118].map(function(y){ return '<path class="l" d="M92 ' + y + 'h136"/>'; }).join(''))
    + [[44, 96], [81, 46], [118, 118]].map(function(r, i){ var d = 750 + i * 260; return g('n-bar', d, '<path class="n-fill" d="M92 ' + r[0] + 'h' + r[1] + '"/>') + '<g class="n-knob" style="--d:' + d + 'ms;--x:-' + r[1] + 'px"><circle class="w" cx="' + (92 + r[1]) + '" cy="' + r[0] + '" r="12"' + S + '/><circle class="p" cx="' + (92 + r[1]) + '" cy="' + r[0] + '" r="5"/></g>'; }).join('') + tick(250, 24, 23, 2100));
  /* Jede Position wird abgehakt, unten steht der Preis */
  if(k === 'preis') return popArt('g-n', g('n-up', 100, '<path class="w" d="M104 22q0-14 14-14h84q14 0 14 14v130l-11.200-8-11.200 8-11.200-8-11.200 8-11.200-8-11.200 8-11.200-8-11.200 8-11.200-8-11.200 8z"' + S + '/>' + [32, 55, 78].map(function(y, i){ return '<circle class="mt" cx="126" cy="' + y + '" r="8"/><path class="l d" d="M144 ' + y + 'h' + [30, 22, 34][i] + '"/><path class="l" d="M194 ' + y + 'h6"/>'; }).join('') + '<path class="n-ln" d="M118 97h84"/>')
    + [32, 55, 78].map(function(y, i){ return g('n-pop', 750 + i * 260, '<circle class="p" cx="126" cy="' + y + '" r="8"/><path class="kh t" d="M122.800 ' + y + 'l2.300 2.300 4.300-4.600"/>'); }).join('') + g('n-bar', 1550, box(118, 108, 84, 20, 8, 'p'))
    + badge(222, 112, 26, 1950, '<path class="kh" d="M231 103.500a11 11 0 100 17M212.500 109.500H226M212.500 115H224"/>', 'n-turn'));
  /* Bausteine setzen sich zusammen */
  if(k === 'bausteine'){
    var cube = function(x, y, s, c){ var w = s * .866, h = s * .5; return '<path class="' + c[0] + '" d="M' + x + ' ' + y + 'l' + w + ' ' + h + ' ' + -w + ' ' + h + ' ' + -w + ' ' + -h + 'z"/><path class="' + c[1] + '" d="M' + (x - w) + ' ' + (y + h) + 'l' + w + ' ' + h + 'v' + s + 'l' + -w + ' ' + -h + 'z"/><path class="' + c[2] + '" d="M' + (x + w) + ' ' + (y + h) + 'l' + -w + ' ' + h + 'v' + s + 'l' + w + ' ' + -h + 'z"/>'; };
    var A1 = ['w', 'n-i1', 'n-i2'], P1 = ['a2', 'p', 'n-i3'];
    return popArt('g-n', '<g' + S + '>' + g('n-fall', 150, cube(160, 34, 46, A1)) + g('n-fall', 500, cube(120.2, 57, 46, A1)) + g('n-fall', 800, cube(199.800, 57, 46, P1)) + g('n-fall', 1150, cube(160, 80, 46, A1)) + g('n-fall', 1650, cube(160, 4, 30, P1)) + '</g>' + tick(236, 40, 23, 2250));
  }

  /* ---- Feedback ---- */
  /* Von unzufrieden bis begeistert: Die Auswahl landet beim Lächeln */
  if(k === 'smileys'){
    var face = function(x, m, c, i){ return '<circle class="' + c + '" cx="' + x + '" cy="80" r="22"/><circle class="' + i + ' f" cx="' + (x - 7.5) + '" cy="75" r="2.600"/><circle class="' + i + ' f" cx="' + (x + 7.5) + '" cy="75" r="2.600"/><path class="' + i + '" d="M' + (x - 8.5) + ' ' + m + '"/>'; };
    return popArt('g-n', g('n-up', 100, box(48, 34, 224, 92, 46) + face(98, '90q8.500-8 17 0', 'mt', 'n-fi') + face(160, '87h17', 'mt', 'n-fi') + face(222, '85q8.500 9 17 0', 'a2', 'n-fi')) + g('n-fade', 650, g('n-walk', 900, '<circle class="n-sel" cx="222" cy="80" r="28"/>'))
      + g('n-pop', 2100, '<circle class="kb" cx="222" cy="80" r="32"' + S + '/><circle class="kk" cx="211.500" cy="73" r="3.500"/><circle class="kk" cx="232.500" cy="73" r="3.500"/><path class="kh n-draw" style="--d:2350ms" pathLength="1" d="M209 84q13 14 26 0"/>') + spark(268, 34, 11, 2500) + spark(182, 22, 8, 2620) + spark(272, 132, 7, 2740));
  }
  /* Daumen hoch, das Herz schlägt */
  if(k === 'daumen') return popArt('g-n', g('n-up', 100, box(92, 14, 136, 136, 34)) + g('n-thumb', 700, '<path class="p" transform="translate(113 33) scale(3.900)" d="M15 5.880 14 10h5.830a2 2 0 011.920 2.560l-2.330 8A2 2 0 0117.500 22H9V10l3-8a3.130 3.130 0 013 3.880z"/><path class="a2" transform="translate(113 33) scale(3.900)" d="M4.500 10H7v12H4.500A2 2 0 012.500 20v-8a2 2 0 012-2z"/>')
    + g('n-rise', 1300, heart(70, 62, .95, 'p')) + g('n-rise', 1450, heart(256, 92, .7, 'a2')) + g('n-rise', 1600, heart(50, 104, .6, 'a2')) + badge(226, 38, 24, 1700, heart(226, 38, 1, 'kk'), 'n-beat'));
  /* Kundenstimmen schieben sich übereinander */
  if(k === 'stimmen'){
    var voice = function(x, y, c){ return box(x, y, 158, 74, 16) + ava(x + 26, y + 26, 13) + [0, 1, 2, 3, 4].map(function(i){ return '<path class="' + c + '" d="' + pt(x + 53 + i * 15, y + 21, 6.6, 5, .5) + '"/>'; }).join('') + '<path class="l d" d="M' + (x + 49) + ' ' + (y + 37) + 'h40"/><path class="l" d="M' + (x + 18) + ' ' + (y + 56) + 'h118"/>'; };
    return popArt('g-n', g('n-left', 100, voice(48, 4, 'a2')) + g('n-right', 550, voice(114, 42, 'a2')) + g('n-left', 1000, voice(66, 86, 'p')) + badge(226, 126, 24, 1750, '<path class="kk" d="M215 127c0-6 3-10 8-11.500v3.500c-2.300 1-3.500 2.700-3.500 5H223v9h-8zM227.500 127c0-6 3-10 8-11.500v3.500c-2.300 1-3.500 2.700-3.500 5h3.500v9h-8z"/>'));
  }
  /* Der Zeiger schwingt nach oben */
  if(k === 'skala') return popArt('g-n', g('n-up', 100, box(62, 10, 196, 142, 22) + '<path class="n-arc" d="M98 112a62 62 0 01124 0"/>') + '<path class="n-arc p2 n-draw s" style="--d:800ms" pathLength="1" d="M98 112a62 62 0 01108.900-40.600"/>'
    + g('n-swing', 800, '<circle cx="160" cy="112" r="60" fill="none"/><path class="kb" d="M157.200 109.200L197 70l-31.200 46.200a5 5 0 01-8.600-7z"/>') + '<circle class="kb" cx="160" cy="112" r="10"/><circle class="kk" cx="160" cy="112" r="3.500"/>' + g('n-fade', 1700, '<path class="l d" d="M142 137h36"/>') + spark(232, 40, 11, 2000) + spark(252, 66, 7, 2120));
  return '';
}
