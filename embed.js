/* TapTell Embed – automatisch erzeugt aus src/embed.runtime.js, src/player.js, src/player.css */
window.__TT_PLAYER_CSS="/* Inter von taptell.de selbst (statt Google): ein Server weniger im Ladeweg. Die Ersatzschrift hat Inters Ma\u00dfe, damit beim Wechsel nichts springt */\n@font-face{font-family:'Inter';font-style:normal;font-weight:100 900;font-display:swap;src:url(https://taptell.de/assets/fonts/inter-latin-var.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}\n@font-face{font-family:'Inter Fallback';src:local('Arial'),local('Helvetica'),local('Liberation Sans'),local('Roboto');size-adjust:107.12%;ascent-override:90.44%;descent-override:22.52%;line-gap-override:0%}\n.fp{--ease-out:cubic-bezier(.23,1,.32,1);--ease-in-out:cubic-bezier(.77,0,.175,1);container-type:inline-size;--p:#4353ff;--pt:#fff;--bg:#fff;--sf:#f4f5f7;--tx:#111318;--mt:#6b7280;--r:14px;--br:12px;--ff:Inter,'Inter Fallback',system-ui,sans-serif;--hf:var(--ff);font-family:var(--ff);color:var(--tx);background-color:var(--bg);background-size:cover;background-position:center;position:relative;min-height:100%;display:flex;flex-direction:column;-webkit-font-smoothing:antialiased;line-height:1.4}\n.fp *{box-sizing:border-box}\n.fp-ov{position:absolute;inset:0;pointer-events:none;z-index:0}\n.fp-top,.fp-body{position:relative;z-index:1}\n.fp-top{padding:var(--tpt,16px) var(--pad,20px) 6px}\n.fp-head{display:flex;align-items:center;justify-content:center;position:relative;min-height:var(--hmh,30px)}\n.fp-back{position:absolute;left:-6px;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:50%;border:0;background:transparent;color:var(--tx);display:grid;place-items:center;cursor:pointer}\n.fp-back:hover{background:color-mix(in srgb,var(--tx) 7%,transparent)}\n.fp-back svg{width:20px;height:20px}\n.fp-bkl{display:flex;margin:6px 0 -6px}\n.fp-bk{appearance:none;border:0;background:none;margin:0 0 0 -4px;padding:6px 8px 6px 2px;display:inline-flex;align-items:center;gap:3px;border-radius:8px;font:500 calc(13px*var(--sc,1))/1 var(--ff);color:color-mix(in srgb,var(--tx) 45%,transparent);cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:color 150ms ease,transform 160ms var(--ease-out)}\n.fp-bk svg{width:15px;height:15px;transition:transform 200ms var(--ease-out)}\n.fp-bk:active{transform:scale(.97)}\n@media (hover:hover) and (pointer:fine){.fp-bk:hover{color:var(--tx)}.fp-bk:hover svg{transform:translateX(-2px)}}\n.fp.has-cv .fp-bk{color:rgba(255,255,255,.75)}\n.fp-logo{font-family:var(--hf);font-weight:700;font-size:16px;letter-spacing:-.01em}\n.fp-logo img{max-height:28px;max-width:150px;display:block}\n.fp-logo-l{appearance:none;background:none;border:0;padding:4px;margin:-4px;border-radius:8px;color:inherit;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform 160ms var(--ease-out),opacity 150ms ease}\n.fp-logo-l:active{transform:scale(.97)}\n.fp-logo-l:focus-visible{outline:2px solid var(--p);outline-offset:2px}\n@media (hover:hover) and (pointer:fine){.fp-logo-l:hover{opacity:.8}}\n.fp-prog{position:relative;height:var(--prh,5px);background:color-mix(in srgb,var(--tx) 9%,transparent);border-radius:var(--prr,9px);overflow:hidden;margin-top:var(--hg,12px)}\n.fp-prog i{position:relative;display:block;height:100%;background:var(--p);border-radius:var(--prr,9px);transition:width 600ms var(--ease-out)}\n.fp-prog.pa-spring i{transition:width 720ms var(--ease-out);transition-timing-function:linear(0,.25 9%,.68 21%,.97 33%,1.04 43%,1.035 52%,1.01 66%,1)}\n.fp-prog.pa-none i{transition:none}\n.fp-steps{display:flex;gap:5px;margin-top:var(--hg,12px)}\n.fp-steps i{flex:1;height:var(--prh,5px);border-radius:var(--prr,9px);background:color-mix(in srgb,var(--tx) 9%,transparent);transition:background .3s}\n.fp-steps i.on{background:var(--p)}\n/* Aktuelles Segment f\u00fcllt sich beim \u00d6ffnen der Seite von links */\n.fp:not(.is-edit) .fp-steps:not(.pa-none) i.cur,.fp-steps.demo:not(.pa-none) i.cur{background:linear-gradient(var(--p),var(--p)) 0 0/100% 100% no-repeat,color-mix(in srgb,var(--tx) 9%,transparent);animation:fpSeg 560ms var(--ease-out) both}\n@keyframes fpSeg{from{background-size:0 100%,auto}}\n/* F\u00fcllung: Verlauf, Leuchten, Schimmer */\n:is(.fp-prog,.fp-steps).pf-gradient :is(i,i.on){background:linear-gradient(90deg,color-mix(in srgb,var(--p) 45%,#fff),var(--p))}\n.fp-steps.pf-gradient i:not(.on){background:color-mix(in srgb,var(--tx) 9%,transparent)}\n.fp-prog.pf-glow{overflow:visible}.fp-prog.pf-glow i{box-shadow:0 0 0 1px color-mix(in srgb,var(--p) 30%,transparent),0 0 14px color-mix(in srgb,var(--p) 60%,transparent)}\n.fp-steps.pf-glow i.on{box-shadow:0 0 10px color-mix(in srgb,var(--p) 55%,transparent)}\n.fp-prog.pf-shimmer i::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:translateX(-100%);animation:fpShim 1.8s ease-in-out infinite}\n@keyframes fpShim{60%,100%{transform:translateX(100%)}}\n.fp-progw{display:flex;flex-direction:column;gap:6px;margin-top:var(--hg,12px)}\n.fp-progw>:is(.fp-prog,.fp-steps){margin-top:0}\n.fp-progl{align-self:flex-end;font-size:12px;font-weight:600;color:var(--mt);font-variant-numeric:tabular-nums;line-height:1}\n/* Beta \u201eBalken f\u00fcllt sich\u201c (fxFull): l\u00e4uft voll, wird kurz dicker, ein Glanz l\u00e4uft durch, ein Haken ploppt am Ende */\n.fp-prog.fx-filling i{transition:width 380ms var(--ease-out)}\n.fp-prog.fx-full{overflow:visible;animation:fpFullBar 340ms var(--ease-out)}\n.fp-prog.fx-full i{box-shadow:0 0 0 1px color-mix(in srgb,var(--p) 25%,transparent),0 0 12px color-mix(in srgb,var(--p) 45%,transparent);transition:box-shadow 200ms var(--ease-out)}\n.fp-prog.fx-full i::after{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(90deg,transparent,rgba(255,255,255,.7),transparent);transform:translateX(-100%);animation:fpFullGlint 520ms var(--ease-out) forwards}\n.fx-fullck{position:absolute;right:-2px;top:50%;width:20px;height:20px;margin-top:-10px;border-radius:50%;background:var(--p);color:var(--pt,#fff);display:grid;place-items:center;box-shadow:0 2px 8px color-mix(in srgb,var(--p) 40%,transparent);animation:fpFullCk 300ms var(--ease-out) both}\n.fx-fullck svg{width:12px;height:12px}\n.fx-fullck path{stroke-dasharray:1;stroke-dashoffset:1;animation:fpFullDraw 260ms var(--ease-out) 120ms forwards}\n.fp-steps.fx-full i{animation:fpFullBar 340ms var(--ease-out)}\n@keyframes fpFullBar{40%{transform:scaleY(1.7)}100%{transform:none}}\n@keyframes fpFullGlint{to{transform:translateX(100%)}}\n@keyframes fpFullCk{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}\n@keyframes fpFullDraw{to{stroke-dashoffset:0}}\n@media (prefers-reduced-motion:reduce){.fp-prog.fx-full,.fp-steps.fx-full i{animation:none}.fp-prog.fx-full i::after{animation:none;opacity:0}.fx-fullck{animation:fpFullFade 200ms ease both}.fx-fullck path{animation:none;stroke-dashoffset:0}}\n@keyframes fpFullFade{from{opacity:0}}\n@media (prefers-reduced-motion:reduce){.fp-prog i{transition-duration:200ms}.fp-prog.pf-shimmer i::after{animation:none}.fp-steps i.cur{animation:none}}\n.fp-body{flex:1;padding:var(--cg,14px) var(--pad,20px) var(--bpb,32px);display:flex;flex-direction:column}\n.fp-page{display:flex;flex-direction:row;flex-wrap:wrap;column-gap:12px;align-content:flex-start;flex:1}\n.fp-page>.fp-b,.fp-page>.fp-empty-drop,.fp-page>.fp-sticky{width:100%}\n.fp-page>.fp-b.half{width:calc(50% - 6px)}\n/* Paar \u201ezur Mitte\u201c: beide nur so breit wie ihr Inhalt, als Gruppe zentriert */\n.fp-pair{width:100%;display:flex;justify-content:center;gap:var(--hgp,16px)}\n.fp-pair>.fp-b{flex:0 1 auto;min-width:0;width:auto}\n.fp-pair>.fp-b:is([data-type=input],[data-type=image],[data-type=button],[data-type=choice],[data-type=video]){flex:1 1 0}\n.fp-page.v-center{align-content:center}\n.fp-anim-slide{animation:fpSlide var(--pgd,320ms) var(--ease-out)}\n.fp-anim-slide.back{animation-name:fpSlideB}\n.fp-anim-fade{animation:fpFade var(--pgd,260ms) ease}\n.fp-anim-up{animation:fpUp var(--pgd,340ms) var(--ease-out)}\n.fp-anim-zoom{animation:fpZoom var(--pgd,300ms) var(--ease-out)}\n@keyframes fpSlide{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:none}}\n@keyframes fpSlideB{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:none}}\n@keyframes fpFade{from{opacity:0}to{opacity:1}}\n@keyframes fpUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}\n@keyframes fpZoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}\n/* Weitere Seiten\u00fcberg\u00e4nge: Blur, Federnd, Wischen, Kippen, Gestaffelt */\n.fp-anim-blur{animation:fpBlur var(--pgd,380ms) var(--ease-out)}\n.fp-anim-spring{animation:fpSpring var(--pgd,520ms) var(--ease-out);animation-timing-function:linear(0,.22 8%,.6 18%,.94 30%,1.035 40%,1.045 46%,1.02 58%,.997 72%,1)}\n.fp-anim-spring.back{animation-name:fpSpringB}\n.fp-anim-wipe{animation:fpWipe var(--pgd,440ms) var(--ease-in-out)}\n.fp-anim-tilt{animation:fpTilt var(--pgd,420ms) var(--ease-out);transform-origin:50% 0}\n.fp-anim-stagger>*{animation:fpStag var(--pgd,380ms) var(--ease-out) both}\n.fp-anim-stagger>*:nth-child(2){animation-delay:45ms}.fp-anim-stagger>*:nth-child(3){animation-delay:90ms}.fp-anim-stagger>*:nth-child(4){animation-delay:130ms}\n.fp-anim-stagger>*:nth-child(5){animation-delay:165ms}.fp-anim-stagger>*:nth-child(6){animation-delay:195ms}.fp-anim-stagger>*:nth-child(n+7){animation-delay:220ms}\n@keyframes fpBlur{from{opacity:0;filter:blur(8px);transform:scale(1.015)}to{opacity:1;filter:none;transform:none}}\n@keyframes fpSpring{from{opacity:0;transform:translateX(36px)}35%{opacity:1}to{opacity:1;transform:none}}\n@keyframes fpSpringB{from{opacity:0;transform:translateX(-36px)}35%{opacity:1}to{opacity:1;transform:none}}\n@keyframes fpWipe{from{clip-path:inset(0 0 100% 0);transform:translateY(10px)}to{clip-path:inset(0 0 0 0);transform:none}}\n@keyframes fpTilt{from{opacity:0;transform:perspective(1200px) rotateX(9deg) translateY(14px)}to{opacity:1;transform:none}}\n@keyframes fpStag{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}\n.fp-b{position:relative}\n.fp-h1,.fp-h2,.fp-h3{font-family:var(--hf);font-weight:var(--hw,700);letter-spacing:var(--hls,-.02em);text-transform:var(--htt,none);margin:0;line-height:var(--hlh,1.15)}\n.fp-h1{font-size:calc(28px*var(--sc,1))}.fp-h2{font-size:calc(23px*var(--sc,1))}.fp-h3{font-size:calc(18px*var(--sc,1))}\n.fp-txt{font-size:calc(15.5px*var(--sc,1));line-height:var(--lh,1.55);font-weight:var(--tw,400);color:var(--mt);margin:0}\n.fp-txt strong,.fp-h1 strong,.fp-h2 strong{color:var(--tx)}\n.fp-hl{color:var(--p)}\n.fp-img{width:100%;display:block;object-fit:cover}\n.fp-ph{background:var(--sf);display:flex;flex-direction:column;gap:6px;align-items:center;justify-content:center;color:var(--mt);font-size:13px}\n.fp-ph svg{width:26px;height:26px;opacity:.6}\n.fp-vid{position:relative;aspect-ratio:16/9;width:100%;overflow:hidden;background:#000}\n.fp-vid iframe{position:absolute;inset:0;width:100%;height:100%;border:0}\n.fp-vid .play{position:absolute;inset:0;display:grid;place-items:center;background:linear-gradient(135deg,#1f2433,#0b0d12)}\n.fp-vid .play span{width:62px;height:62px;border-radius:50%;background:var(--p);display:grid;place-items:center;box-shadow:0 10px 30px -6px var(--p)}\n.fp-vid .play svg{width:24px;height:24px;fill:var(--pt);margin-left:3px}\n.fp-vid .cap{position:absolute;left:12px;bottom:10px;color:#fff;font-size:12px;opacity:.8}\n.fp-vid .play.vld{all:unset;position:absolute;inset:0;display:grid;place-items:center;background:linear-gradient(135deg,#1f2433,#0b0d12);cursor:pointer;touch-action:manipulation}\n.fp-vid .play.vld span{transition:transform 160ms cubic-bezier(.23,1,.32,1)}.fp-vid .play.vld:active span{transform:scale(.94)}\n.fp-vid .play.vld:focus-visible span{outline:2px solid #fff;outline-offset:3px}\n.fp-vid .cap.vnote{right:12px;pointer-events:none;line-height:1.35}\n.fp-btn{appearance:none;border:0;width:100%;padding:var(--bpy,16px) var(--bpx,22px);border-radius:var(--br);background:var(--p);color:var(--pt);font:var(--bw,600) calc(16px*var(--sc,1))/1.2 var(--ff);text-transform:var(--btt,none);letter-spacing:var(--bls,normal);cursor:pointer;display:inline-flex;gap:8px;align-items:center;justify-content:center;transition:transform 160ms var(--ease-out),filter 150ms ease,box-shadow 200ms ease;text-decoration:none}\n@media (hover:hover) and (pointer:fine){.fp-btn:hover{filter:brightness(1.06)}}\n.fp-btn:active{transform:scale(.97)}\n.fp-btn svg{width:18px;height:18px}\n.fp-btn.outline{background:transparent;color:var(--p);box-shadow:inset 0 0 0 2px var(--p)}\n.fp-btn.soft{background:color-mix(in srgb,var(--p) 13%,transparent);color:var(--p)}\n.fp-btn.ghost{background:transparent;color:var(--mt);font-weight:500;padding:10px}\n.fp-btn.auto{width:auto;padding-inline:calc(var(--bpx,22px) + 8px)}\n.fp-btn.shadow{box-shadow:0 10px 26px -10px color-mix(in srgb,var(--p) 75%,transparent)}\n/* Puls: weicher Schein ohne harte Kante (wirkt sonst wie ein Rahmen), \u00fcbernimmt die Rundung und ersetzt den Button-Schatten nicht */\n.fp-btn.pulse{position:relative;--pls:12px;--plo:45%}\n.fp-btn.pulse.pl-soft{--pls:7px;--plo:30%}\n.fp-btn.pulse.pl-strong{--pls:20px;--plo:65%}\n.fp-btn.pulse::before{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;animation:fpPulse 2.2s var(--ease-out) infinite}\n@keyframes fpPulse{0%{box-shadow:0 0 6px 0 color-mix(in srgb,var(--pc,var(--p)) var(--plo),transparent)}70%,100%{box-shadow:0 0 calc(var(--pls)*1.6) var(--pls) transparent}}\n@keyframes fpPulseR{0%,100%{box-shadow:0 0 10px 0 transparent}50%{box-shadow:0 0 16px 2px color-mix(in srgb,var(--pc,var(--p)) var(--plo),transparent)}}\n/* Hervorheben: weitere CTA-Effekte. Bewegung \u00fcber translate/rotate/scale statt transform, damit das Druck-Feedback (:active) erhalten bleibt.\n   Jeder Effekt spielt kurz und ruht dann, damit der Button auff\u00e4llt, ohne zu nerven. St\u00e4rke \u00fcber --atk (Sanft/Mittel/Stark). */\n.fp-btn.pl-soft{--atk:.6}.fp-btn.pl-strong{--atk:1.5}\n.fp-btn.at-shine{position:relative;overflow:hidden;isolation:isolate}\n.fp-btn.at-shine::after{content:'';position:absolute;top:0;bottom:0;left:0;width:45%;pointer-events:none;background:linear-gradient(100deg,transparent 10%,color-mix(in srgb,var(--shc,#fff) calc(var(--sha,34%)*var(--atk,1)),transparent) 50%,transparent 90%);transform:translateX(-130%) skewX(-18deg);animation:fpShine 3.4s var(--ease-in-out) infinite}\n.fp-btn.outline.at-shine,.fp-btn.soft.at-shine,.fp-btn.ghost.at-shine{--shc:currentColor;--sha:14%} /* helle Buttons: Schimmer in Textfarbe, wei\u00df w\u00e4re unsichtbar */\n@keyframes fpShine{0%{transform:translateX(-130%) skewX(-18deg)}38%,100%{transform:translateX(340%) skewX(-18deg)}}\n.fp-btn.at-bounce{animation:fpBounce 2.6s infinite}\n@keyframes fpBounce{0%{translate:0 0;animation-timing-function:var(--ease-out)}11%{translate:0 calc(-7px*var(--atk,1));animation-timing-function:cubic-bezier(.45,0,.55,1)}22%{translate:0 0;animation-timing-function:var(--ease-out)}30%{translate:0 calc(-3px*var(--atk,1));animation-timing-function:cubic-bezier(.45,0,.55,1)}38%,100%{translate:0 0}}\n.fp-btn.at-wiggle{animation:fpWiggle 3.2s cubic-bezier(.45,0,.55,1) infinite}\n@keyframes fpWiggle{0%,26%,100%{rotate:0deg}4%{rotate:calc(-1.2deg*var(--atk,1))}9%{rotate:calc(1.2deg*var(--atk,1))}14%{rotate:calc(-.8deg*var(--atk,1))}19%{rotate:calc(.5deg*var(--atk,1))}23%{rotate:calc(-.2deg*var(--atk,1))}}\n.fp-btn.at-breathe{animation:fpBreathe 2.8s cubic-bezier(.45,0,.55,1) infinite}\n@keyframes fpBreathe{0%,100%{scale:1}50%{scale:calc(1 + .03*var(--atk,1))}}\n.fp-btn.at-nudge svg,.fp-btn.at-nudge:not(:has(svg)){animation:fpNudge 2.4s var(--ease-out) infinite}\n@keyframes fpNudge{0%,38%,100%{translate:0 0}9%{translate:calc(5px*var(--atk,1)) 0}19%{translate:0 0}28%{translate:calc(2.5px*var(--atk,1)) 0}}\n.fp-sub{display:block;text-align:center;font-size:12.5px;color:var(--mt);margin-top:8px}\n.fp-q{font-family:var(--hf);font-weight:650;font-size:calc(17px*var(--sc,1));margin:0 0 4px;letter-spacing:-.01em}\n.fp-qd{font-size:14px;color:var(--mt);margin:0 0 12px}\n.fp-q+.fp-opts,.fp-q+.fp-field{margin-top:10px}\n.fp-opts{display:grid;gap:10px}\n.fp-opts.grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}\n.fp-opts.grid3{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)}\n.fp-opt{position:relative;display:flex;align-items:center;gap:12px;padding:14px 15px;border-radius:var(--r);background:var(--sf);border:2px solid transparent;cursor:pointer;text-align:left;font:500 calc(15.5px*var(--sc,1))/1.3 var(--ff);color:var(--tx);transition:border-color 150ms ease,background-color 150ms ease,transform 160ms var(--ease-out),box-shadow 150ms ease;width:100%}\n@media (hover:hover) and (pointer:fine){.fp-opt:hover{border-color:color-mix(in srgb,var(--p) 30%,transparent)}}\n.fp-opt:active{transform:scale(.97)}\n.fp-opt.sel{border-color:var(--p);background:color-mix(in srgb,var(--p) 8%,var(--sf))}\n.fp-opt .ico{font-size:21px;width:38px;height:38px;flex:none;display:grid;place-items:center;border-radius:10px;background:var(--bg)}\n.fp-opt .lbl{flex:1;min-width:0}\n.fp-opt .sub{display:block;font-size:12.5px;color:var(--mt);font-weight:400;margin-top:2px}\n.fp-opt .pr{display:block;font-size:12.5px;color:var(--p);font-weight:650;margin-top:3px}\n.fp-opt .chk{width:22px;height:22px;border-radius:50%;border:2px solid color-mix(in srgb,var(--tx) 18%,transparent);flex:none;display:grid;place-items:center;transition:background-color 150ms ease,border-color 150ms ease;background:var(--bg)}\n.fp-opt .chk.sq{border-radius:7px}\n.fp-opt .chk svg{width:13px;height:13px;stroke:var(--pt);opacity:0}\n.fp-opt.sel .chk{background:var(--p);border-color:var(--p)}\n.fp-opt.sel .chk svg{opacity:1}\n.fp-opts.grid .fp-opt,.fp-opts.grid3 .fp-opt{flex-direction:column;text-align:center;padding:18px 10px 14px;gap:8px}\n.fp-opts.grid .fp-opt .ico,.fp-opts.grid3 .fp-opt .ico{font-size:30px;width:56px;height:56px;border-radius:16px}\n.fp-opts.grid .fp-opt .chk,.fp-opts.grid3 .fp-opt .chk{position:absolute;top:8px;right:8px;width:20px;height:20px}\n.fp-opts.image{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}\n.fp-opts.image .fp-opt{padding:0;overflow:hidden;flex-direction:column;align-items:stretch;gap:0}\n.fp-opts.image .fp-opt .im{aspect-ratio:var(--ir,4/3);background:var(--bg) center/cover;display:grid;place-items:center;font-size:40px}\n.fp-opts.image .fp-opt .lbl{padding:10px 12px 12px;text-align:left}\n.fp-opts.image .fp-opt .chk{position:absolute;top:8px;right:8px}\n.fp-opts.image.one{grid-template-columns:minmax(0,1fr)}\n.fp-opts.image.one .fp-opt .im{aspect-ratio:16/8}\n.fp-field{display:block}\n.fp-lbl{display:block;font-family:var(--lff,inherit);font-weight:var(--lfw,600);font-size:calc(var(--lfs,14px)*var(--sc,1));color:var(--lc,inherit);text-transform:var(--ltt,none);letter-spacing:var(--lls,normal);margin:0 0 7px}\n.fp-lbl .rq{color:var(--p);margin-left:2px}\n.fp-in{width:100%;padding:15px 16px;border-radius:var(--r);border:1.5px solid color-mix(in srgb,var(--tx) 12%,transparent);background:var(--bg);font:calc(16px*var(--sc,1)) var(--ff);color:var(--tx);outline:none;transition:border-color .15s,box-shadow .15s}\n.fp-in::placeholder{color:color-mix(in srgb,var(--mt) 75%,transparent)}\n.fp-in:focus{border-color:var(--p);box-shadow:0 0 0 4px color-mix(in srgb,var(--p) 14%,transparent)}\ntextarea.fp-in{min-height:110px;resize:vertical}\n.fp-iw{position:relative}\n\n/* Optionales Feld, zugeklappt: Zeile mit Plus, klappt weich auf */\n.fp-fold{--fc:var(--p);--fs:14px}\n.fp-foldb{display:inline-flex;align-items:center;gap:9px;max-width:100%;padding:7px 2px;border:0;background:none;color:var(--tx);font:500 calc(var(--fs)*var(--sc,1))/1.35 var(--ff);text-align:left;cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none;border-radius:8px;transition:transform 160ms var(--ease-out),background-color 200ms ease,border-color 200ms ease}\n.fp-foldb:active{transform:scale(.97)}\n.fp-foldb:focus-visible{outline:2px solid var(--fc);outline-offset:3px}\n.fp-foldb .fi{flex:none;display:grid;place-items:center;width:1.6em;height:1.6em;border-radius:50%;background:color-mix(in srgb,var(--fc) 15%,transparent);color:color-mix(in srgb,var(--fc) 78%,var(--tx));transition:rotate 300ms var(--ease-out),background-color 200ms ease}\n.fp-foldb .fi svg{width:72%;height:72%}\n.fp-foldb .fi.pl{width:1.15em;height:1.15em;background:none}.fp-foldb .fi.pl svg{width:100%;height:100%}\n.fp-foldb .fh{color:var(--mt);font-weight:400;font-size:.9em;transition:opacity 200ms ease}\n.fp-fold.open .fi{rotate:135deg}\n.fp-fold.open .fh{opacity:.55}\n.fp-foldw{display:grid;grid-template-rows:0fr;margin:0 -6px;transition:grid-template-rows 280ms var(--ease-out)}\n.fp-foldc{min-height:0;overflow:hidden}\n.fp-foldc>.fp-field{padding:7px 6px 6px;opacity:0;translate:0 -8px;transition:opacity 160ms ease,translate 280ms var(--ease-out)}\n.fp-fold.open .fp-foldw{grid-template-rows:1fr}\n.fp-fold.open .fp-foldc>.fp-field{opacity:1;translate:0 0;transition:opacity 220ms ease 50ms,translate 280ms var(--ease-out)}\n.fp-fold.fd-pill .fp-foldb{padding:8px 15px 8px 9px;border-radius:var(--fr,99px);background:color-mix(in srgb,var(--fc) 10%,transparent)}\n.fp-fold.fd-pill .fp-foldb:not(:has(.fi)){padding-left:15px}\n.fp-fold:is(.fd-row,.fd-dash) .fp-foldb{display:flex;width:100%;padding:13px 15px;border-radius:var(--fr,var(--r));border:1.5px solid color-mix(in srgb,var(--tx) 11%,transparent)}\n.fp-fold:is(.fd-row,.fd-dash) .fh{margin-left:auto}\n.fp-fold.fd-dash .fp-foldb{border-style:dashed;border-color:color-mix(in srgb,var(--fc) 45%,transparent)}\n.fp-fold:is(.fd-row,.fd-dash).open .fp-foldb{border-color:color-mix(in srgb,var(--fc) 55%,transparent)}\n@media (hover:hover) and (pointer:fine){.fp-foldb:hover .fi:not(.pl){background:color-mix(in srgb,var(--fc) 26%,transparent)}.fp-fold:is(.fd-row,.fd-dash) .fp-foldb:hover{border-color:color-mix(in srgb,var(--fc) 45%,transparent)}}\n@media (prefers-reduced-motion:reduce){.fp-foldw,.fp-foldb .fi{transition:none}.fp-foldc>.fp-field{translate:none!important;transition:opacity 200ms ease!important}}\n.fp-iw .ii{position:absolute;left:15px;top:50%;transform:translateY(-50%);width:18px;height:18px;color:var(--mt)}\n.fp-iw .ii+.fp-in{padding-left:44px}\n.fp-err .fp-in,.fp-err .fp-sig,.fp-err .fp-opt,.fp-err .fp-up,.fp-err .fp-day{border-color:#ef4444!important}\n.fp-err .fp-cb .box{border-color:#ef4444}\n.fp-errmsg{color:#ef4444;font-size:13px;margin-top:7px;font-weight:500}\n/* E-Mail-Hinweis: freundlich, kein Fehler */\n.fp-mhint{font-size:13px;line-height:1.4;margin-top:7px;color:var(--mt);animation:fpMh 200ms cubic-bezier(.23,1,.32,1)}\n.fp-mfix{font:inherit;font-weight:600;color:var(--p);background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;text-underline-offset:2px;touch-action:manipulation}\n.fp-mfix:active{transform:scale(.97)}\n@keyframes fpMh{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:none}}\n@media (prefers-reduced-motion:reduce){.fp-mhint{animation:fpMhF 200ms ease}@keyframes fpMhF{from{opacity:0}}}\n.fp-rv{font-family:var(--hf);font-size:calc(34px*var(--sc,1));font-weight:700;text-align:center;letter-spacing:-.02em;margin:4px 0 12px}\n.fp-rv small{font-size:16px;color:var(--mt);font-weight:500;margin-left:4px}\n.fp-range{-webkit-appearance:none;appearance:none;width:100%;height:8px;border-radius:9px;background:linear-gradient(to right,var(--p) var(--fill,50%),color-mix(in srgb,var(--tx) 10%,transparent) var(--fill,50%));outline:none;margin:-6px 0;padding:12px 0;background-clip:content-box;box-sizing:content-box;touch-action:pan-y}\n.fp-range::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;border-radius:50%;background:#fff;border:3px solid var(--p);box-shadow:0 3px 10px rgba(0,0,0,.18);cursor:grab}\n.fp-range::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:#fff;border:3px solid var(--p);cursor:grab}\n.fp-rl{display:flex;justify-content:space-between;font-size:12.5px;color:var(--mt);margin-top:6px}\n.fp-stars{display:flex;gap:6px;justify-content:center}\n.fp-star{background:none;border:0;padding:2px;cursor:pointer;transition:transform 160ms var(--ease-out)}\n@media (hover:hover) and (pointer:fine){.fp-star:hover{transform:scale(1.1)}}\n.fp-star:active{transform:scale(.92)}\n.fp-star svg{width:40px;height:40px;fill:color-mix(in srgb,var(--tx) 12%,transparent);transition:fill .15s}\n.fp-star.on svg{fill:var(--star,#f5b301)}\n.fp-rlab{display:flex;justify-content:space-between;font-size:12.5px;color:var(--mt);margin-top:8px}\n.fp-nps{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:4px}\n.fp-nps button{aspect-ratio:1;min-width:0;border-radius:8px;border:0;background:var(--sf);font:600 13px var(--ff);color:var(--tx);cursor:pointer}\n.fp-nps button.on{background:var(--p);color:var(--pt)}\n.fp-sig{position:relative;border:1.5px dashed color-mix(in srgb,var(--tx) 22%,transparent);border-radius:var(--r);background:var(--bg);height:170px;touch-action:none;overflow:hidden}\n.fp-sig canvas{position:absolute;inset:0;width:100%;height:100%;cursor:crosshair}\n.fp-sig .fp-sigh{position:absolute;left:0;right:0;bottom:34px;text-align:center;color:var(--mt);font-size:13px;pointer-events:none}\n.fp-sig .line{position:absolute;left:24px;right:24px;bottom:28px;border-bottom:1.5px solid color-mix(in srgb,var(--tx) 15%,transparent);pointer-events:none}\n.fp-sig .clr{position:absolute;top:8px;right:8px;border:0;background:var(--sf);color:var(--mt);font:500 12px var(--ff);padding:10px 12px;min-height:36px;border-radius:8px;cursor:pointer;z-index:2}\n.fp-sig.has .fp-sigh{display:none}\n.fp-cb{display:flex;gap:12px;align-items:flex-start;font-size:14px;line-height:1.45;color:var(--mt);cursor:pointer;text-align:left;background:none;border:0;padding:0;font-family:var(--ff);width:100%}\n.fp-cb .box{width:22px;height:22px;border-radius:7px;border:2px solid color-mix(in srgb,var(--tx) 20%,transparent);flex:none;display:grid;place-items:center;margin-top:-1px;transition:background-color 150ms ease,border-color 150ms ease,transform 160ms var(--ease-out);background:var(--bg)}\n.fp-cb .box svg{width:13px;height:13px;stroke:var(--pt);opacity:0}\n.fp-cb.on .box{background:var(--p);border-color:var(--p)}\n.fp-cb.on .box svg{opacity:1}\n.fp-cb a{color:var(--tx)}\n.fp-hr{border:0;border-top:1px solid color-mix(in srgb,var(--tx) 10%,transparent);margin:0}\n.fp-list{list-style:none;padding:0;margin:0;display:grid;gap:11px;text-align:left}\n.fp-list li > :last-child{text-wrap:pretty}.fp-b.la-c .fp-list{width:fit-content;max-width:100%;margin-inline:auto}.fp-b.la-n .fp-list{max-width:min(84%,19em);margin-inline:auto}.fp-b.lj .fp-list li > :last-child{text-align:justify;text-wrap:wrap;hyphens:auto;-webkit-hyphens:auto}\n.fp-b.lg-tight .fp-list{gap:5px}.fp-b.lg-wide .fp-list{gap:20px}\n.fp-list li{display:flex;gap:12px;align-items:flex-start;font-size:calc(15px*var(--sc,1));line-height:1.45}\n.fp-list .fp-li{width:24px;height:24px;flex:none;border-radius:50%;background:color-mix(in srgb,var(--p) 14%,transparent);color:var(--p);display:grid;place-items:center;font-size:12px;font-weight:700}\n.fp-list .fp-li svg{width:13px;height:13px;stroke:var(--p)}\n.fp-testi{background:var(--sf);border-radius:var(--r);padding:18px;text-align:left}\n.fp-testi .st{color:#f5b301;font-size:15px;letter-spacing:2px;margin-bottom:8px}\n.fp-testi p{margin:0 0 14px;font-size:calc(15px*var(--sc,1));line-height:1.5}\n.fp-testi .au{display:flex;align-items:center;gap:10px}\n.fp-testi .av{width:38px;height:38px;border-radius:50%;background:var(--p) center/cover;color:var(--pt);display:grid;place-items:center;font-weight:700;font-size:14px}\n.fp-testi .nm{font-weight:600;font-size:14px}.fp-testi .ro{font-size:12.5px;color:var(--mt)}\n.fp-faq{display:grid;gap:8px;text-align:left}\n.fp-faq details{background:var(--sf);border-radius:var(--r);padding:0 16px}\n.fp-faq summary{list-style:none;cursor:pointer;padding:15px 0;font-weight:600;font-size:15px;display:flex;justify-content:space-between;gap:10px;align-items:center}\n.fp-faq summary::-webkit-details-marker{display:none}\n.fp-faq summary:after{content:\"+\";font-size:20px;color:var(--mt);font-weight:400;transition:transform .2s}\n.fp-faq details[open] summary:after{transform:rotate(45deg)}\n.fp-faq details p{margin:0 0 15px;color:var(--mt);font-size:14.5px;line-height:1.5}\n.fp-sum{background:var(--sf);border-radius:var(--r);padding:18px;text-align:left}\n.fp-sum h4{margin:0 0 12px;font-family:var(--hf);font-size:16px}\n.fp-sum .row{display:flex;justify-content:space-between;gap:12px;font-size:14px;padding:7px 0;border-bottom:1px dashed color-mix(in srgb,var(--tx) 10%,transparent)}\n.fp-sum .row span:first-child{color:var(--mt)}\n.fp-sum .row small{display:block;font-size:12px;color:var(--mt);opacity:.8}\n.fp-sum .tot{display:flex;justify-content:space-between;align-items:baseline;margin-top:12px}\n.fp-sum .tot b{font-family:var(--hf);font-size:28px;letter-spacing:-.02em;color:var(--p)}\n.fp-sum .nt{font-size:12px;color:var(--mt);margin-top:6px}\n.fp-sum.compact{text-align:center;padding:16px}\n.fp-sum.compact .lab{font-size:13px;color:var(--mt)}\n.fp-sum.compact b{display:block;font-family:var(--hf);font-size:30px;color:var(--p);letter-spacing:-.02em;margin-top:2px}\n.fp-trust{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}\n.fp-trust span{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:550;padding:7px 11px;border-radius:99px;background:var(--sf);color:var(--tx)}\n.fp-days{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none;scroll-snap-type:x proximity;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch}.fp-days>*{scroll-snap-align:start}\n.fp-days::-webkit-scrollbar{display:none}\n.fp-day{flex:none;width:62px;padding:10px 0;border-radius:12px;background:var(--sf);text-align:center;cursor:pointer;border:2px solid transparent;font-family:var(--ff);color:var(--tx)}\n.fp-day small{display:block;font-size:11.5px;color:var(--mt);text-transform:uppercase;letter-spacing:.04em}\n.fp-day b{display:block;font-size:19px;margin-top:2px}\n.fp-day.sel{border-color:var(--p);background:color-mix(in srgb,var(--p) 9%,var(--sf))}\n.fp-slots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}\n.fp-slot{padding:11px 0;border-radius:10px;border:1.5px solid color-mix(in srgb,var(--tx) 12%,transparent);background:var(--bg);font:600 14px var(--ff);color:var(--tx);cursor:pointer}\n.fp-slot.sel{background:var(--p);border-color:var(--p);color:var(--pt)}\n.fp-up{display:flex;flex-direction:column;align-items:center;gap:6px;padding:22px 16px;border:1.5px dashed color-mix(in srgb,var(--tx) 22%,transparent);border-radius:var(--r);cursor:pointer;text-align:center;color:var(--mt);font-size:14px;background:var(--bg)}\n.fp-up svg{width:26px;height:26px;color:var(--p)}\n.fp-up b{color:var(--tx);font-weight:600}\n.fp-up input{display:none}\n.fp-up img{max-width:100%;max-height:140px;border-radius:10px}\n.fp-up{transition:transform 160ms var(--ease-out),border-color 200ms ease,background-color 200ms ease}\n.fp-up:active{transform:scale(.97)}\n.fp-up:focus-within{outline:2px solid color-mix(in srgb,var(--p) 55%,transparent);outline-offset:2px}\n/* Kompakt: eine Zeile in H\u00f6he eines Eingabefelds */\n.fp-up.cp{flex-direction:row;align-items:center;gap:12px;padding:9px 14px 9px 9px;text-align:left;border-style:solid;border-color:color-mix(in srgb,var(--tx) 12%,transparent)}\n.fp-up.cp .ui{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:calc(var(--r) * .6);background:color-mix(in srgb,var(--p) 12%,transparent);overflow:hidden}\n.fp-up.cp .ui svg{width:18px;height:18px;stroke:currentColor}\n.fp-up.cp .ui img{width:100%;height:100%;max-height:none;object-fit:cover;border-radius:0}\n.fp-up.cp .ut{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}\n.fp-up.cp .ut b{font-size:14px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fp-up.cp .ut span{font-size:12px;line-height:1.3}\n.fp-up.cp.has{border-color:color-mix(in srgb,var(--p) 45%,transparent)}\n@media (hover:hover) and (pointer:fine){.fp-up:hover{border-color:color-mix(in srgb,var(--p) 45%,transparent)}.fp-up.cp:hover .ui{background:color-mix(in srgb,var(--p) 20%,transparent)}}\n.fp-cd{display:flex;gap:8px;justify-content:center}\n.fp-cd div{background:var(--sf);border-radius:12px;padding:10px 0;width:64px;text-align:center}\n.fp-cd b{display:block;font-family:var(--hf);font-size:24px}\n.fp-cd small{font-size:11px;color:var(--mt);text-transform:uppercase}\n.fp-badge{display:inline-flex;align-items:center;gap:6px;font-size:calc(12.5px*var(--sc,1));font-weight:600;padding:6px 12px;border-radius:99px;background:color-mix(in srgb,var(--p) 12%,transparent);color:color-mix(in srgb,var(--p) 50%,var(--tx))} /* Schrift etwas zur Textfarbe gezogen: helle Markenfarben (z. B. Hellgr\u00fcn) w\u00e4ren auf dem get\u00f6nten Grund sonst schlecht lesbar */\n.fp-done{display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;padding-top:40px}\n.fp-done .ok{width:72px;height:72px;border-radius:50%;background:color-mix(in srgb,var(--p) 14%,transparent);display:grid;place-items:center}\n.fp-done .ok svg{width:34px;height:34px;stroke:var(--p)}\n.fp-foot{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;font-size:12px;line-height:1.4;color:var(--mt);padding:4px 16px calc(16px + env(safe-area-inset-bottom,0px))}\n.fp-foot .fp-ft{opacity:.8}.fp-foot .fp-ft p{margin:0}\n.fp-fls{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;column-gap:8px;row-gap:2px}\n.fp-fsep{opacity:.5}\n.fp-fl{all:unset;cursor:pointer;color:inherit;font:inherit;text-decoration:underline;text-decoration-color:color-mix(in srgb,currentColor 40%,transparent);text-underline-offset:3px;padding:6px 0;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:color 150ms ease,text-decoration-color 150ms ease}\n.fp-fl:focus-visible,.fp-tt:focus-visible{outline:2px solid var(--p);outline-offset:2px;border-radius:4px}\n@media (hover:hover) and (pointer:fine){.fp-fl:hover{color:var(--tx);text-decoration-color:currentColor}}\nspan.fp-fl{cursor:default}\n.fp-tt{display:inline-flex;align-items:center;gap:8px;padding:6px 13px 6px 6px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px rgba(15,23,42,.05),0 1px 2px rgba(15,23,42,.06),0 4px 14px rgba(15,23,42,.07);color:rgba(28,46,61,.72);font-size:12.5px;font-weight:500;text-decoration:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;-webkit-user-select:none;user-select:none;transition:transform 160ms var(--ease-out,cubic-bezier(.23,1,.32,1)),box-shadow 150ms ease}\n.fp-tt .fp-ttl{width:26px;height:26px;flex:none;border-radius:7px;display:block}\n.fp-tt .wm{font-weight:400;letter-spacing:.06em;color:#1c2e3d}.fp-tt .wm b{font-weight:800}\na.fp-tt:active{transform:scale(.97)}\n@media (hover:hover) and (pointer:fine){a.fp-tt:hover{box-shadow:0 0 0 1px rgba(15,23,42,.06),0 2px 4px rgba(15,23,42,.07),0 8px 20px rgba(15,23,42,.09)}}\n.fp-html{overflow:hidden}\n\n/* ---- extended design ---- */\n.fp-head.left{justify-content:flex-start}.fp-head.left.hb{padding-left:34px}\n.fp.in-filled .fp-in{background:var(--sf);border-color:transparent}\n.fp.in-filled .fp-in:focus{background:var(--bg);border-color:var(--p)}\n.fp.in-line .fp-in{border-width:0 0 2px;border-radius:0;background:transparent;padding-left:2px;padding-right:2px}\n.fp.in-line .fp-iw .ii{left:2px}.fp.in-line .fp-iw .ii+.fp-in{padding-left:28px}\n.fp.in-line .fp-in:focus{box-shadow:none}\n.fp.opt-outline .fp-opt{background:transparent;border-color:color-mix(in srgb,var(--tx) 13%,transparent)}\n.fp.opt-outline .fp-opt.sel{border-color:var(--p);background:color-mix(in srgb,var(--p) 6%,transparent)}\n.fp.opt-outline .fp-opt .ico{background:var(--sf)}\n/* ---- Kartenstile f\u00fcr alles Antippbare: Antworten, Smileys, Bildkacheln, NPS, Termine, Checkboxen ----\n   Karte = wei\u00df mit weichem Au\u00dfenschatten \u00b7 Glas = Milchglas mit Lichtkante \u00b7 Soft = Soft UI (Neumorphismus, gew\u00e4hlt = eingedr\u00fcckt) */\n.fp:is(.opt-shadow,.opt-glass,.opt-soft) :is(.fp-opt,.fp-emo button,.fp-sopt,.fp-nps button,.fp-day){border-color:transparent;background:var(--tile);box-shadow:var(--tsh);transition:transform 160ms var(--ease-out),box-shadow 200ms var(--ease-out),background-color 150ms ease,border-color 150ms ease}\n.fp:is(.opt-shadow,.opt-glass,.opt-soft) :is(.fp-opt.sel,.fp-emo button.on,.fp-sopt.sel,.fp-day.sel){border-color:transparent;background:var(--tile-on);box-shadow:var(--tsh-on)}\n.fp:is(.opt-shadow,.opt-glass,.opt-soft) .fp-nps button.on{background:var(--p);color:var(--pt);box-shadow:var(--tsh-on)}\n.fp:is(.opt-shadow,.opt-glass,.opt-soft) .fp-opts.checklist .fp-opt{border:0}\n.fp:is(.opt-shadow,.opt-glass,.opt-soft) .fp-opt .ico{background:var(--sf)}\n.fp:is(.opt-shadow,.opt-glass,.opt-soft) .fp-cb .box{border-color:transparent;background:var(--tile);box-shadow:var(--tsh)}\n.fp:is(.opt-shadow,.opt-glass,.opt-soft) .fp-cb.on .box{background:var(--p);box-shadow:0 4px 10px -4px color-mix(in srgb,var(--p) 70%,transparent)}\n@media (hover:hover) and (pointer:fine){.fp:is(.opt-shadow,.opt-glass,.opt-soft) :is(.fp-opt,.fp-sopt,.fp-day):not(.sel):hover{border-color:transparent;box-shadow:var(--tsh-hv)}}\n\n.fp.opt-shadow{--tile:color-mix(in srgb,var(--bg) 85%,#fff);--tile-on:color-mix(in srgb,var(--p) 6%,var(--tile));\n  --tsh:0 0 0 1px color-mix(in srgb,var(--tx) 5%,transparent),0 1px 2px color-mix(in srgb,var(--tx) 6%,transparent),0 6px 16px -6px color-mix(in srgb,var(--tx) 14%,transparent);\n  --tsh-hv:0 0 0 1px color-mix(in srgb,var(--tx) 6%,transparent),0 2px 4px color-mix(in srgb,var(--tx) 6%,transparent),0 12px 24px -10px color-mix(in srgb,var(--tx) 22%,transparent);\n  --tsh-on:0 0 0 2px var(--p),0 10px 24px -12px color-mix(in srgb,var(--p) 70%,transparent)}\n\n.fp.opt-glass{--tile:linear-gradient(180deg,color-mix(in srgb,var(--tx) 4%,rgba(255,255,255,.72)),color-mix(in srgb,var(--tx) 7%,rgba(255,255,255,.5)));--tile-on:linear-gradient(205deg,var(--p) 0%,color-mix(in srgb,var(--p) 45%,#fff) 48%,rgba(255,255,255,.85) 100%);\n  --tsh:inset 0 0 0 1.5px rgba(255,255,255,.95),0 0 0 1px color-mix(in srgb,var(--tx) 9%,transparent),0 10px 24px -12px color-mix(in srgb,var(--tx) 26%,transparent);\n  --tsh-hv:inset 0 0 0 1.5px #fff,0 0 0 1px color-mix(in srgb,var(--tx) 11%,transparent),0 16px 30px -14px color-mix(in srgb,var(--tx) 32%,transparent);\n  --tsh-on:inset 0 0 0 1.5px rgba(255,255,255,.75),0 0 0 1px color-mix(in srgb,var(--p) 35%,transparent),0 14px 28px -12px color-mix(in srgb,var(--p) 60%,transparent)}\n.fp.opt-glass :is(.fp-opt,.fp-emo button,.fp-sopt,.fp-nps button,.fp-day,.fp-cb .box){-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%)}\n.fp.opt-glass .fp-opt .ico{background:rgba(255,255,255,.6)}\n\n.fp.opt-soft{--tile:var(--bg);--tile-on:var(--bg);\n  --tsh:-5px -5px 12px rgba(255,255,255,.95),6px 7px 14px color-mix(in srgb,var(--tx) 13%,transparent),inset 0 1px 0 rgba(255,255,255,.8);\n  --tsh-hv:-6px -6px 14px #fff,8px 9px 18px color-mix(in srgb,var(--tx) 16%,transparent),inset 0 1px 0 rgba(255,255,255,.85);\n  --tsh-on:inset 4px 4px 9px color-mix(in srgb,var(--tx) 14%,transparent),inset -4px -4px 9px rgba(255,255,255,.95),0 0 0 1px rgba(255,255,255,.6)}\n.fp.opt-soft :is(.fp-opt.sel,.fp-sopt.sel){color:var(--p)}\n.fp.opt-soft .fp-emo button.on{transform:none}\n.fp-sticky{position:sticky;bottom:0;z-index:4;margin:auto calc(-1*var(--pad,20px)) calc(-1*var(--bpb,32px));padding:16px var(--pad,20px) calc(18px + env(safe-area-inset-bottom,0px));background:linear-gradient(to bottom,transparent,var(--sbg,var(--bg)) 26%)}\n.fp-sticky .fp-b{margin-bottom:0!important}\n.fp-ea-fade{animation:fpFade 400ms ease both}.fp-ea-up{animation:fpUp 420ms var(--ease-out) both}.fp-ea-zoom{animation:fpZoom 400ms var(--ease-out) both}.fp-ea-left{animation:fpSlide 400ms var(--ease-out) both}\n@container (min-width:640px){.fp-top,.fp-body{width:100%;max-width:560px;margin-left:auto;margin-right:auto}.fp-vis-mobile{display:none}}\n@container (min-width:640px){.fp.wide .fp-top,.fp.wide .fp-body{max-width:1200px}.fp-opts.cd3{grid-template-columns:repeat(3,minmax(0,1fr))}.fp-opts.cd4{grid-template-columns:repeat(4,minmax(0,1fr))}.fp-opts.cd5{grid-template-columns:repeat(5,minmax(0,1fr))}.fp-opts.checklist.cd2{grid-template-columns:repeat(2,minmax(0,1fr))}}\n.fp-btn svg.bi-g{width:1.4em;height:1.4em;flex:none}\n@container (max-width:639px){.fp-vis-desktop{display:none}}\n/* Desktop: dieselbe Gestaltung, nur etwas gr\u00f6\u00dfer \u2013 sonst wirkt der Handy-Funnel auf gro\u00dfen Bildschirmen winzig.\n   zoom skaliert alles gleichm\u00e4\u00dfig (auch eigenes CSS und feste Pixelwerte). Nur auf der echten Funnel-Seite\n   (.tt-live aus f.runtime.js), nicht im Editor und nicht eingebettet. Kopfzeile (Logo, Fortschritt) bleibt, wie sie ist;\n   breite Seiten behalten ungef\u00e4hr ihre sichtbare Breite. */\n@container (min-width:1024px){.tt-live .fp:not(.is-edit):not(.split)>:is(.fp-body,.fp-foot){zoom:1.15}.tt-live .fp.wide:not(.split)>.fp-body{max-width:1000px}.tt-live .fp:not(.is-edit) .fp-sl{max-width:560px;margin-inline:auto}.tt-live .fp:not(.is-edit):not(.split) .fp-body .fp-img.fh{object-fit:contain;background-image:none!important;zoom:1.3}}\n@container (min-width:1500px){@media (min-height:940px){.tt-live .fp:not(.is-edit):not(.split)>:is(.fp-body,.fp-foot){zoom:1.25}.tt-live .fp.wide:not(.split)>.fp-body{max-width:960px}}}\n.fp.is-edit .fp-vis-mobile,.fp.is-edit .fp-vis-desktop{display:block!important;opacity:.4}\n\n.fp-ul{position:relative;white-space:nowrap;display:inline-block;z-index:0}\n.fp-ulsv{position:absolute;display:none;overflow:visible;pointer-events:none;color:var(--hl-ink,var(--p));z-index:-1}\n.fp-ulsv path{fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:max(2px,.08em)}\n/* Schwung \u2013 wie im Onepage-Original: flacher Bogen unter dem ganzen Ausdruck */\n.hl-swoosh .fp-ulsv.u{display:block;left:0;width:100%;bottom:-.04em;height:.26em}\n/* Kreis \u2013 handgezeichnete Ellipse um das Wort */\n.hl-circle .fp-ul{padding:0 .1em}\n.hl-circle .fp-ulsv.c{display:block;left:-.28em;width:calc(100% + .56em);top:-.1em;height:calc(100% + .2em)}\n.hl-circle .fp-ulsv.c path{stroke-width:max(2px,.065em)}\n/* Linie \u2013 gerade, kr\u00e4ftige Unterstreichung */\n.hl-line .fp-ul{background:linear-gradient(var(--hl-ink,var(--p)),var(--hl-ink,var(--p))) 0 92%/100% .1em no-repeat;padding-bottom:.06em}\n/* Marker \u2013 Fl\u00e4che mit runden Ecken */\n.hl-marker .fp-ul{background:color-mix(in srgb,var(--hl-ink,var(--p)) 22%,transparent);border-radius:.3em;padding:0 .22em;margin:0 -.04em}\n/* Textmarker \u2013 untere H\u00e4lfte wie mit dem Stift markiert */\n.hl-half .fp-ul{background:linear-gradient(color-mix(in srgb,var(--hl-ink,var(--p)) 42%,transparent),color-mix(in srgb,var(--hl-ink,var(--p)) 42%,transparent)) 0 86%/100% .48em no-repeat;padding:0 .1em;border-radius:.12em}\n/* Fl\u00e4che \u2013 volle Farbe, Text in Kontrastfarbe */\n.hl-pill .fp-ul{background:var(--hl-ink,var(--p));color:var(--pt);border-radius:.3em;padding:0 .24em;margin:0 .02em}\n/* Rahmen \u2013 Kontur mit runden Ecken */\n.hl-stroke .fp-ul{box-shadow:inset 0 0 0 max(2px,.06em) var(--hl-ink,var(--p));border-radius:.32em;padding:0 .22em}\n/* Farbe \u2013 nur in der Akzentfarbe */\n.hl-color .fp-ul{color:var(--hl-ink,var(--p))}\n/* Nur der Farbauftrag wird geneigt. Die Schrift beh\u00e4lt ihre Grundlinie. */\n:is(.hl-marker-tilt,.hl-half-tilt,.hl-brush-ink,.hl-brush-dry) .fp-ul{max-width:100%;white-space:normal;overflow-wrap:anywhere;padding:0 .12em}\n:is(.hl-marker-tilt,.hl-half-tilt,.hl-brush-ink,.hl-brush-dry) .fp-ul::before{content:\"\";position:absolute;z-index:-1;pointer-events:none;inset:.09em -.04em;background:var(--hl-ink,var(--p))}\n.hl-marker-tilt .fp-ul::before{background:color-mix(in srgb,var(--hl-ink,var(--p)) 25%,transparent);border-radius:.22em;transform:rotate(-1.6deg) skewX(-5deg)}\n.hl-half-tilt .fp-ul::before{inset:auto -.04em 12%;height:.46em;background:color-mix(in srgb,var(--hl-ink,var(--p)) 46%,transparent);border-radius:.09em;transform:rotate(-1.8deg) skewX(-8deg)}\n:is(.hl-brush-ink,.hl-brush-dry) .fp-ul{padding:0 .25em}\n:is(.hl-brush-ink,.hl-brush-dry) .fp-ul::before{inset:.02em -.05em;transform:rotate(-1deg);-webkit-mask:var(--brush-mask) center/100% 100% no-repeat;mask:var(--brush-mask) center/100% 100% no-repeat}\n.hl-brush-ink{--brush-mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 40' preserveAspectRatio='none'%3E%3Cpath fill-rule='evenodd' d='M7 8 Q29 4 57 6 T127 5 Q158 3 189 5 L217 3 202 6 225 5 218 8 232 8 224 11 236 12 226 15 238 16 226 18 233 20 223 22 230 24 217 26 224 28 199 31 217 31 195 34 Q158 32 129 35 T60 35 L26 36 32 34 8 34 14 31 5 31 9 28 3 27 9 23 3 22 8 18 2 17 10 14 5 12 14 10 Z M16 10 Q37 7 65 8 Q36 9 16 11 Z M81 32 Q111 30 134 31 L103 32 Z M177 8 L212 6 192 8 Z M200 25 L225 21 213 24 Z M9 26 L25 23 19 25 Z M143 33 L172 30 164 32 Z'/%3E%3Cpath d='M5 10l10 -2 -5 2z M199 35l17 -2 -9 2z M228 27l9 -2 -6 2z'/%3E%3C/svg%3E\")}\n.hl-brush-dry{--brush-mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 40' preserveAspectRatio='none'%3E%3Cpath fill-rule='evenodd' d='M12 8 L38 7 18 6 47 5 Q73 3 100 5 T156 4 L197 4 211 3 207 5 228 5 215 7 235 7 224 9 237 10 217 12 231 13 223 15 238 16 230 18 237 19 221 21 234 22 224 24 235 25 218 27 229 28 214 30 222 31 192 32 201 34 171 33 Q145 36 120 34 T72 35 L36 35 50 33 11 34 35 31 6 31 29 28 8 29 16 26 3 26 24 23 6 23 27 20 8 19 19 17 3 16 27 14 10 13 28 11 4 11 20 9 Z M10 15 L62 10 42 13 Z M38 8 L73 6 65 7 Z M16 20 Q47 15 59 16 L42 18 Z M23 23 L53 20 45 22 Z M15 28 L64 24 49 26 Z M42 30 Q67 26 83 27 L62 29 Z M48 33 L83 30 73 32 Z M80 9 L109 7 103 8 Z M139 32 L169 29 161 31 Z M173 8 L214 6 198 8 Z M195 14 L225 10 215 13 Z M193 26 L231 20 212 24 Z M180 31 L217 27 204 30 Z'/%3E%3Cpath d='M2 9l14 -1 -7 2z M3 13l7 -1 -5 2z M0 21l12 -1 -8 2z M1 30l13 -2 -9 2z M12 35l24 -2 -14 2z M60 37l27 -1 -15 2z M209 33l20 -2 -10 2z M230 8l8 -2 -5 2z M234 23l6 -1 -4 2z'/%3E%3C/svg%3E\")}\n/* Beim \u00d6ffnen einer Seite zeichnet sich die Hervorhebung einmal ein (nicht im Editor, nicht bei reduzierter Bewegung) */\n@keyframes fpHlDraw{from{clip-path:inset(-20% 100% -20% 0)}to{clip-path:inset(-20% 0 -20% 0)}}\n@keyframes fpHlGrow{from{background-size:0 var(--hlh,100%)}}\n@keyframes fpHlPop{from{opacity:0;transform:scale(.94)}}\n@media (prefers-reduced-motion:no-preference){\n  .fp-page:is([class*=\"fp-anim-\"],.chat-in) :is(.hl-swoosh .fp-ulsv.u,.hl-circle .fp-ulsv.c){animation:fpHlDraw 620ms var(--ease-out) 260ms both}\n  .fp-page:is([class*=\"fp-anim-\"],.chat-in) .hl-line .fp-ul{--hlh:.1em;animation:fpHlGrow 520ms var(--ease-out) 260ms both}\n  .fp-page:is([class*=\"fp-anim-\"],.chat-in) .hl-half .fp-ul{--hlh:.48em;animation:fpHlGrow 560ms var(--ease-out) 260ms both}\n}\n.fp-mk{background:linear-gradient(transparent 58%,color-mix(in srgb,var(--p) 38%,transparent) 58%);color:inherit;padding:0 .08em}\n.fp-badge.filled{background:var(--p);color:var(--pt)}\n.fp-badge.outline{background:transparent;color:var(--tx);box-shadow:inset 0 0 0 1.5px var(--p);padding:9px 16px;border-radius:12px;font-size:calc(14px*var(--sc,1))}\n.fp-badge.grey{background:var(--sf);color:var(--tx)}\n.fp-badge.up{text-transform:uppercase;letter-spacing:.05em}\n.fp-scale{display:flex;gap:8px}\n.fp-sopt{flex:1;min-width:0;aspect-ratio:1.12;border-radius:var(--r);background:var(--sf);border:1px solid var(--bdr,color-mix(in srgb,var(--tx) 14%,transparent));display:grid;place-items:center;cursor:pointer;transition:transform .12s,border-color .15s,background .15s;font-family:var(--ff);color:var(--tx);padding:0}\n@media (hover:hover) and (pointer:fine){.fp-sopt:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--p) 50%,transparent)}}\n.fp-sopt:active{transform:scale(.95)}\n.fp-sopt.sel{border:2px solid var(--p);background:color-mix(in srgb,var(--p) 10%,var(--sf))}\n.fp-sopt .si{font-size:calc(24px*var(--sc,1));line-height:1}\n.fp-sopt .sl{font-weight:600;font-size:calc(15px*var(--sc,1))}\n.fp-opts.checklist{gap:8px}\n.fp-opts.checklist .fp-opt{padding:10px 12px;gap:11px;font-size:calc(14px*var(--sc,1));font-weight:400;border:1px solid var(--bdr,color-mix(in srgb,var(--tx) 14%,transparent));border-radius:var(--r)}\n.fp-opts.checklist .fp-opt .chk{order:-1;width:19px;height:19px;border-radius:5px;border-width:1.5px}\n.fp-opts.checklist .fp-opt .chk svg{width:11px;height:11px}\n.fp-opts.checklist .fp-opt .ico{width:auto;height:auto;background:none;font-size:17px}\n.fp-opts.checklist .fp-opt.sel{border-color:var(--p)}\n.fp-btn.gradient{--pc:var(--g2,var(--p));background:linear-gradient(var(--ga,135deg),var(--g1,color-mix(in srgb,var(--p) 70%,#fff)),var(--g2,color-mix(in srgb,var(--p) 80%,#000)))}\n.fp-btn.gradient.shadow{box-shadow:0 .5px 1px rgba(0,0,0,.05),0 15px 30px -6px color-mix(in srgb,var(--g2,var(--p)) 40%,transparent),0 12px 26px -10px color-mix(in srgb,var(--g2,var(--p)) 55%,transparent)}\n.fp-btn span{display:inline-block}\n.fp.prog-top .fp-top{padding-top:var(--tpt,14px)}\n.fp.prog-top .fp-prog,.fp.prog-top .fp-steps,.fp.prog-top .fp-progw{margin:0 0 var(--hg,22px)}\n.fp.prog-top .fp-prog{height:var(--prh,6px)}\n.fp.prog-top .fp-prog,.fp.prog-top .fp-prog i{border-radius:var(--prr,0)}\n.fp.prog-top .fp-progw .fp-progl{padding-right:var(--pad,20px)}\n\n.fp-btn.two{flex-direction:row}.fp-btn.two .tx{display:flex;flex-direction:column;align-items:center;gap:2px}.fp-btn.two .sb{font-size:.78em;font-weight:400;opacity:1;text-transform:none;letter-spacing:normal}\n.fp-txt a,.fp-h1 a,.fp-h2 a,.fp-h3 a,.fp-cb a{color:inherit;text-decoration:underline;text-underline-offset:2px}\n\n.fp-var{border-radius:.2em;box-shadow:0 0 0 .12em color-mix(in srgb,var(--p) 12%,transparent);background:color-mix(in srgb,var(--p) 12%,transparent);color:inherit;font-weight:inherit;white-space:pre-line} /* nur im Editor: Beispielantwort, flie\u00dft wie echter Text */\n.fp-var.miss{background:rgba(239,68,68,.12);box-shadow:inset 0 0 0 1px rgba(239,68,68,.45)}\n\n/* Bewertung: Emoji-Skala & Slider */\n.fp-emo{display:grid;grid-template-columns:repeat(var(--n,5),minmax(0,1fr));gap:calc(10px*var(--sc,1))}\n.fp-emo.n2{--n:2}.fp-emo.n3{--n:3}.fp-emo.n4{--n:4}.fp-emo.n5{--n:5}.fp-emo.n6{--n:6}.fp-emo.n7{--n:7}\n.fp-emo button{appearance:none;border:2px solid transparent;background:var(--sf);border-radius:var(--r);height:calc(52px*var(--sc,1));font-size:calc(26px*var(--sc,1));line-height:1;cursor:pointer;display:grid;place-items:center;transition:transform 160ms var(--ease-out),border-color 150ms ease,background-color 150ms ease,opacity 150ms ease;font-family:'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif}\n@media (hover:hover) and (pointer:fine){.fp-emo button:hover{transform:translateY(-2px)}}\n.fp-emo button:active{transform:scale(.94)}\n.fp-emo button.on{border-color:var(--p);background:color-mix(in srgb,var(--p) 10%,var(--sf));transform:scale(1.06)}\n.fp-emo button.dim{opacity:.55}\n.fp-face{font-size:calc(72px*var(--sc,1));line-height:1;text-align:center;margin:4px 0 6px;transition:transform .2s;font-family:'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif}\n.fp-face.idle{opacity:.85}\n.fp-face.pop{animation:fpPop 260ms cubic-bezier(.34,1.4,.64,1)}\n@keyframes fpPop{0%{transform:scale(.9)}100%{transform:scale(1)}}\n.fp-rv-c{justify-content:center;text-align:center}\n.fp-hint-c{text-align:center;font-size:12.5px;color:var(--mt);margin-top:8px}\n\n.fp-sum.offer{border:1px solid color-mix(in srgb,var(--tx) 10%,transparent);background:var(--bg);box-shadow:0 10px 30px -14px rgba(0,0,0,.18)}\n.fp-sum.offer .oh{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding-bottom:12px;margin-bottom:6px;border-bottom:1px dashed color-mix(in srgb,var(--tx) 14%,transparent)}\n.fp-sum.offer .oh h4{margin:0}\n.fp-sum.offer .od{font-size:12px;color:var(--mt);margin-top:3px}\n.fp-sum.offer .ok{width:26px;height:26px;padding:5px;border-radius:50%;background:var(--p);stroke:var(--pt);flex:none}\n.fp-sum .row svg{width:15px;height:15px;stroke:var(--p)}\n\n/* ---- Bewegung & Feinschliff (Emil-Kowalski-Regeln) ---- */\n/* Haken in Auswahl & Checkbox: kurzer, kr\u00e4ftiger Einblend-Effekt statt hartem Umschalten */\n.fp-opt .chk svg,.fp-cb .box svg{transform:scale(.6);transition:opacity 150ms ease,transform 200ms var(--ease-out)}\n.fp-opt.sel .chk svg,.fp-cb.on .box svg{transform:none}\n.fp-cb:active .box{transform:scale(.92)}\n/* Antworten erscheinen beim Seitenwechsel leicht versetzt (30\u201380 ms) \u2013 blockiert keine Klicks */\n.fp-anim-slide .fp-opts>*,.fp-anim-up .fp-opts>*,.fp-anim-zoom .fp-opts>*,.fp-anim-fade .fp-opts>*,.fp-anim-blur .fp-opts>*,.fp-anim-spring .fp-opts>*,.fp-anim-tilt .fp-opts>*{animation:fpItem 300ms var(--ease-out) both}\n.fp-opts>*:nth-child(2){animation-delay:40ms}.fp-opts>*:nth-child(3){animation-delay:75ms}.fp-opts>*:nth-child(4){animation-delay:105ms}\n.fp-opts>*:nth-child(5){animation-delay:130ms}.fp-opts>*:nth-child(6){animation-delay:150ms}.fp-opts>*:nth-child(n+7){animation-delay:165ms}\n@keyframes fpItem{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\n.fp-faq summary:after{transition:transform 200ms var(--ease-out)}\n@media (prefers-reduced-motion:reduce){\n  .fp-anim-slide,.fp-anim-slide.back,.fp-anim-up,.fp-anim-zoom,.fp-anim-blur,.fp-anim-spring,.fp-anim-spring.back,.fp-anim-wipe,.fp-anim-tilt,.fp-ea-up,.fp-ea-zoom,.fp-ea-left{animation-name:fpFade;animation-duration:260ms;animation-timing-function:ease}\n  .fp-anim-stagger>*{animation-name:fpFade;animation-delay:0ms!important}\n  .fp-opts>*{animation:none!important}\n  .fp-opt:active,.fp-btn:active,.fp-emo button:active,.fp-star:active,.fp-sopt:active{transform:none}\n  .fp-face.pop{animation:none}.fp-btn.pulse::before{animation:fpPulseR 2.2s ease infinite}\n  .fp-btn.attn,.fp-btn.attn svg{animation:none}.fp-btn.at-shine{overflow:visible}.fp-btn.at-shine::after{display:none} /* statt Bewegung: sanft auf- und abblendender Schein */\n  .fp-btn.attn{position:relative;--plo:40%}.fp-btn.attn::before{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;animation:fpPulseR 2.2s ease infinite}\n}\n\n/* Ziffern/Buchstaben in Kreisen optisch exakt mittig (unabh\u00e4ngig von den Schrift-Metriken) */\n.fp-list .fp-li,.fp-testi .av,.fp-steps i{line-height:1;font-variant-numeric:tabular-nums;text-box:trim-both cap alphabetic}\n.fp-list .fp-li svg,.fp-opt .chk svg,.fp-cb .box svg,.fp-emo button{display:block}\n\n/* ---- Handy: f\u00fchlt sich nativ an (Emil Kowalski, mobile-native) ----\n   kein grauer Tipp-Blitz, sofortige Reaktion ohne Doppeltipp-Verz\u00f6gerung,\n   Steuerelemente nicht per langem Dr\u00fccken markierbar, Inhalt \u00fcber der Home-Leiste,\n   Eingabefelder auf Touch-Ger\u00e4ten mind. 16 px \u2013 sonst zoomt iOS beim Antippen in die Seite. */\n.fp{-webkit-tap-highlight-color:transparent;padding-bottom:env(safe-area-inset-bottom,0px);padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)}\n.fp button,.fp a,.fp label,.fp input,.fp textarea,.fp [data-act]{touch-action:manipulation}\n.fp button,.fp [data-act],.fp .fp-badge{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}\n.fp-opt .lbl,.fp-sopt,.fp-h1,.fp-h2,.fp-h3{overflow-wrap:break-word}\n.fp-opt .lbl{hyphens:auto;-webkit-hyphens:auto}\n.fp-cb{padding:9px 0;margin:-9px 0}\n@media (pointer:coarse){.fp input.fp-in,.fp textarea.fp-in,.fp select{font-size:16px!important}.fp .fp-b.half .fp-in{padding-left:10px;padding-right:10px}.fp .fp-b.half .fp-in::placeholder{font-size:14px}}\n@container (max-width:439px){.fp-nps{grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}.fp-nps button{aspect-ratio:auto;height:44px}}\n@media (hover:none){.fp-back:hover{background:none}}\n\n/* ---- Cookie-Banner (wie Onepage/Perspective: Karte, 4 Kategorien, 3 Buttons) ----\n   Handy: von unten (Sheet, 320 ms Schubladen-Kurve) \u00b7 Desktop: mittig \u00b7 Raus schneller (200 ms) */\n.fp-cc{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;padding:12px;padding-top:calc(12px + env(safe-area-inset-top,0px));padding-bottom:calc(12px + env(safe-area-inset-bottom,0px));font-family:var(--cc-ff);-webkit-tap-highlight-color:transparent}\n.fp-cc.inl{position:absolute}\n.fp-cc .cc-bd{position:absolute;inset:0;background:rgba(0,0,0,.24);animation:ccFade 360ms cubic-bezier(.65,0,.35,1) both}\n/* Einblendung: weich von unten mit kurzem Nachfedern; Abgang schnell und ohne Federn */\n.fp-cc .cc-card{position:relative;container-type:inline-size;width:min(520px,100%);max-height:calc(100% - 8px);overflow:auto;overscroll-behavior:contain;background:var(--cc-bg);color:var(--cc-ink);border-radius:22px;box-shadow:0 24px 60px -18px rgba(0,0,0,.4),0 0 0 1px color-mix(in srgb,var(--cc-ink) 6%,transparent);animation:ccSpring 620ms cubic-bezier(.65,0,.35,1) both}\n.fp-cc.still .cc-card,.fp-cc.still .cc-bd{animation:none}\n.fp-cc.out .cc-bd{animation:ccFadeOut 220ms ease both}.fp-cc.out .cc-card{animation:ccDown 240ms cubic-bezier(.23,1,.32,1) both}\n.fp-cc .cc-ck{position:absolute;top:-22px;right:-20px;width:96px;height:96px;transform:rotate(-18deg);pointer-events:none;filter:drop-shadow(0 6px 10px rgba(107,63,34,.18));animation:ccCookie 900ms cubic-bezier(.34,1.56,.64,1) 180ms both}\n.fp-cc .cc-cr{position:absolute;top:52px;right:84px;width:7px;height:7px;border-radius:2px;background:#d9a06b;transform:rotate(24deg);pointer-events:none;animation:ccFade 400ms ease 500ms both}\n.fp-cc .cc-cr.b{top:66px;right:76px;width:4px;height:4px;border-radius:50%;background:#c4864f}\n.fp-cc .cc-in{padding:26px 24px 6px}\n.fp-cc h3{margin:0 64px 12px 0;font-size:20px;line-height:1.25;font-weight:700;letter-spacing:-.01em;color:var(--cc-ink)}\n.fp-cc .cc-tx{margin:0;font-size:14.5px;line-height:1.6;color:color-mix(in srgb,var(--cc-ink) 70%,transparent)}\n.fp-cc .cc-tx a{color:inherit}\n.fp-cc .cc-links{display:flex;flex-wrap:wrap;gap:4px 20px;margin:14px 0 4px}\n.fp-cc .cc-link{display:inline-block;font-size:14px;color:color-mix(in srgb,var(--cc-ink) 72%,transparent);text-decoration:underline;text-decoration-color:color-mix(in srgb,var(--cc-ink) 30%,transparent);text-underline-offset:3px}\n.fp-cc .cc-cats{display:flex;flex-direction:column;padding:6px 24px 0}\n.fp-cc .cc-cat{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:12px;border-bottom:1px solid color-mix(in srgb,var(--cc-ink) 7%,transparent)}\n.fp-cc .cc-cat:last-child{border-bottom:0}\n.fp-cc .cc-tg{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;min-height:50px;padding:8px 0;font-size:15px;color:var(--cc-ink);-webkit-user-select:none;user-select:none;touch-action:manipulation}\n.fp-cc .cc-tg i{flex:none;width:0;height:0;border-left:6px solid currentColor;border-top:5px solid transparent;border-bottom:5px solid transparent;opacity:.7;transition:transform 200ms cubic-bezier(.23,1,.32,1)}\n.fp-cc .cc-cat.open .cc-tg i{transform:rotate(90deg)}\n.fp-cc .cc-tg span{display:flex;flex-direction:column;gap:1px;min-width:0}\n.fp-cc .cc-tg small{font-size:12.5px;color:color-mix(in srgb,var(--cc-ink) 55%,transparent)}\n.fp-cc .cc-tg:focus-visible{outline:2px solid var(--cc-btn);outline-offset:2px;border-radius:6px}\n.fp-cc .cc-det{grid-column:1/-1;padding:0 0 14px 18px;font-size:13px;line-height:1.5;color:color-mix(in srgb,var(--cc-ink) 65%,transparent)}\n.fp-cc .cc-det p{margin:0 0 6px}\n.fp-cc .cc-sw{all:unset;box-sizing:border-box;flex:none;position:relative;width:44px;height:26px;border-radius:99px;background:color-mix(in srgb,var(--cc-ink) 14%,transparent);cursor:pointer;transition:background-color 200ms ease;touch-action:manipulation}\n.fp-cc .cc-sw i{position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform 220ms cubic-bezier(.34,1.56,.64,1)}\n.fp-cc .cc-sw.on{background:var(--cc-btn)}.fp-cc .cc-sw.on i{transform:translateX(18px)}\n.fp-cc .cc-sw[disabled]{cursor:default;opacity:.55}\n.fp-cc .cc-sw:focus-visible{outline:2px solid var(--cc-btn);outline-offset:2px}\n.fp-cc .cc-svc{margin-top:6px;border-radius:12px;background:color-mix(in srgb,var(--cc-ink) 4%,transparent);font-size:13px;line-height:1.45}\n.fp-cc .cc-svc summary{cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;font-weight:500;color:var(--cc-ink);-webkit-user-select:none;user-select:none}\n.fp-cc .cc-svc summary::-webkit-details-marker{display:none}\n.fp-cc .cc-svc summary:after{content:\"\";flex:none;width:7px;height:7px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:translateY(-2px) rotate(45deg);opacity:.5;transition:transform 200ms cubic-bezier(.23,1,.32,1)}\n.fp-cc .cc-svc[open] summary:after{transform:translateY(2px) rotate(225deg)}\n.fp-cc .cc-svc dl{margin:0;padding:0 12px 2px;color:color-mix(in srgb,var(--cc-ink) 72%,transparent)}\n.fp-cc .cc-svc dt{font-size:11.5px;font-weight:600;letter-spacing:.02em;color:color-mix(in srgb,var(--cc-ink) 55%,transparent)}.fp-cc .cc-svc dd{margin:1px 0 9px}\n.fp-cc .cc-svc .cc-link{margin:2px 12px 12px;font-size:13px}\n.fp-cc .cc-acts{display:flex;flex-direction:column;gap:10px;padding:16px 24px 22px}\n.fp-cc .cc-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}\n.fp-cc .cc-b{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:center;min-height:52px;padding:10px 14px;border-radius:var(--cc-r);font-weight:600;font-size:15.5px;line-height:1.2;text-align:center;touch-action:manipulation;-webkit-user-select:none;user-select:none;transition:transform 160ms cubic-bezier(.23,1,.32,1),filter 150ms ease}\n.fp-cc .cc-b.pri{background:var(--cc-btn);color:var(--cc-btnt)}\n.fp-cc .cc-b.sec{padding:8px 10px;background:color-mix(in srgb,var(--cc-btn) 12%,var(--cc-bg));color:color-mix(in srgb,var(--cc-btn) 82%,var(--cc-ink));font-weight:500;font-size:14.5px;white-space:nowrap}\n.fp-cc .cc-b:active{transform:scale(.97)}\n.fp-cc .cc-b:focus-visible{outline:2px solid var(--cc-btn);outline-offset:2px}\n@media (hover:hover) and (pointer:fine){.fp-cc .cc-b:hover{filter:brightness(.96)}.fp-cc .cc-link:hover{color:var(--cc-ink)}}\n@container (max-width:330px){.fp-cc .cc-row{grid-template-columns:minmax(0,1fr)}}\n/* Kompakt: schmale Karte unten, ohne Abdunkeln, der Funnel bleibt sichtbar. Geladen wird trotzdem erst nach Einwilligung. */\n.fp-cc.nodim{pointer-events:none}.fp-cc.nodim .cc-card{pointer-events:auto}\n.fp-cc.cmp .cc-card{width:min(440px,100%);border-radius:20px;box-shadow:0 18px 48px -14px rgba(0,0,0,.4),0 0 0 1px color-mix(in srgb,var(--cc-ink) 8%,transparent)}\n.fp-cc.cmp .cc-in{padding:20px 18px 2px}\n.fp-cc.cmp h3{font-size:17px;margin-bottom:8px}\n.fp-cc.cmp .cc-tx{font-size:14px}\n.fp-cc.cmp .cc-ck{width:66px;height:66px;top:-20px;right:-16px}\n.fp-cc.cmp .cc-cr{display:none}\n.fp-cc.cmp .cc-acts{padding:12px 18px 16px;gap:8px}\n.fp-cc.cmp .cc-b{min-height:46px}\n@media (min-width:640px){.fp-cc:not(.sheet):not(.cmp){align-items:center}.fp-cc:not(.sheet):not(.cmp) .cc-card{animation-name:ccPop}.fp-cc.out:not(.sheet):not(.cmp) .cc-card{animation-name:ccPopOut}}\n@keyframes ccFade{from{opacity:0}}@keyframes ccFadeOut{to{opacity:0}}\n@keyframes ccSpring{0%{transform:translateY(105%)}68%{transform:translateY(-10px)}84%{transform:translateY(3px)}100%{transform:translateY(0)}}\n@keyframes ccDown{to{transform:translateY(105%)}}\n@keyframes ccPop{0%{opacity:0;transform:translateY(16px) scale(.96)}65%{opacity:1;transform:translateY(-3px) scale(1.01)}100%{transform:none}}\n@keyframes ccPopOut{to{opacity:0;transform:scale(.97)}}\n@keyframes ccCookie{0%{opacity:0;transform:rotate(-60deg) scale(.6)}100%{opacity:1;transform:rotate(-18deg) scale(1)}}\n@media (prefers-reduced-motion:reduce){.fp-cc .cc-card,.fp-cc.out .cc-card{animation-name:ccFade}.fp-cc.out .cc-card{animation-name:ccFadeOut}.fp-cc .cc-ck{animation-name:ccFade}.fp-cc .cc-svc summary:after,.fp-cc .cc-tg i,.fp-cc .cc-sw i{transition:none}}\n\n\n/* ---- Vorher/Nachher-Regler ---- */\n.fp-cmp{position:relative;overflow:hidden;isolation:isolate;background:var(--sf);touch-action:pan-y;cursor:ew-resize;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;outline:none}\n.fp-cmp img,.fp-cmp .fp-ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;-webkit-user-drag:none;background-size:cover;background-position:center}\n.fp-cmp .fp-ph{background:color-mix(in srgb,var(--tx) 8%,var(--sf))}\n.fp-cmp .af{position:absolute;inset:0;clip-path:inset(0 0 0 var(--x,50%))}\n.fp-cmp .af .fp-ph{background:color-mix(in srgb,var(--p) 14%,var(--sf))}\n.fp-cmp .hd{position:absolute;top:0;bottom:0;left:var(--x,50%);width:2px;margin-left:-1px;background:#fff;box-shadow:0 0 0 .5px rgba(0,0,0,.12),0 0 14px rgba(0,0,0,.28);pointer-events:none}\n.fp-cmp .hd i{position:absolute;top:50%;left:50%;width:42px;height:42px;margin:-21px 0 0 -21px;border-radius:50%;display:grid;place-items:center;color:#111;background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 0 0 1px rgba(255,255,255,.6) inset,0 6px 18px -4px rgba(0,0,0,.35);transition:transform 160ms var(--ease-out)}\n.fp-cmp .hd svg{width:20px;height:20px}\n.fp-cmp.drag .hd i,.fp-cmp:active .hd i{transform:scale(.92)}\n.fp-cmp .fp-tag{position:absolute;top:12px;z-index:2;padding:5px 10px;border-radius:99px;background:rgba(0,0,0,.42);color:#fff;font:600 12px/1.2 var(--ff);letter-spacing:.01em;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);pointer-events:none}\n.fp-cmp .fp-tag.l{left:12px}.fp-cmp .fp-tag.r{right:12px}\n.fp-cmp.anim .af{transition:clip-path 280ms var(--ease-out)}.fp-cmp.anim .hd{transition:left 280ms var(--ease-out)}\n.fp-cmp:focus-visible{box-shadow:0 0 0 3px color-mix(in srgb,var(--p) 55%,transparent)}\n@media (prefers-reduced-motion:reduce){.fp-cmp.anim .af,.fp-cmp.anim .hd{transition-duration:120ms}}\n\n/* ---- Laufender Preis und fixierte Preisleiste ---- */\n[data-tot]{font-variant-numeric:tabular-nums}\n.fp-b.fp-stk{position:sticky;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);z-index:4}\n.fp-stk .fp-sum{background:color-mix(in srgb,var(--bg) 84%,transparent);-webkit-backdrop-filter:blur(16px) saturate(160%);backdrop-filter:blur(16px) saturate(160%);box-shadow:0 0 0 1px color-mix(in srgb,var(--tx) 8%,transparent),0 12px 30px -14px rgba(0,0,0,.35)}\n\n/* ---- Flie\u00dfender Seitenwechsel (View Transitions): Antwortbild \u2192 Titelbild ---- */\n::view-transition-group(fp-hero){animation-duration:460ms;animation-timing-function:cubic-bezier(.23,1,.32,1)}\n::view-transition-old(fp-hero),::view-transition-new(fp-hero){width:100%;height:100%;object-fit:cover;animation-duration:460ms;animation-timing-function:cubic-bezier(.23,1,.32,1)}\n::view-transition-old(root),::view-transition-new(root){animation-duration:240ms}\n\n/* ---- Chat-Modus ---- */\n.fp-chathd{display:flex;align-items:center;gap:10px;min-width:0;text-align:left}\n.fp-chathd .av{position:relative;flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:var(--p) center/cover no-repeat;color:var(--pt);font:700 13px/1 var(--ff)}\n.fp-chathd .av::after{content:'';position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 2px var(--bg)}\n.fp-chathd .nm{display:flex;flex-direction:column;min-width:0}\n.fp-chathd b{font:600 calc(15px*var(--sc,1))/1.25 var(--ff);color:var(--tx);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fp-chathd small{font-size:12px;color:var(--mt);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fp-page.chat .fp-b.bot{position:relative;width:fit-content;max-width:calc(100% - 44px);margin:0 0 6px 40px !important;padding:10px 14px;border-radius:18px;background:var(--sf);text-align:left !important;transform-origin:0 100%}\n.fp-page.chat .fp-b.bot:not(:has(+ .fp-b.bot)){border-bottom-left-radius:6px;margin-bottom:14px !important}\n.fp-page.chat .fp-b.bot:not(:has(+ .fp-b.bot))::before,.fp-typing::before{content:var(--cini,'');position:absolute;left:-40px;bottom:0;width:30px;height:30px;border-radius:50%;background:var(--p) var(--cav,none) center/cover no-repeat;color:var(--pt);font:700 11px/30px var(--ff);text-align:center;letter-spacing:0}\n.fp-page.chat .fp-b.bot :is(.fp-h1,.fp-h2,.fp-h3){font-size:calc(17px*var(--sc,1)) !important;line-height:1.35 !important;letter-spacing:-.01em;margin:0;text-align:left}\n.fp-page.chat .fp-b.bot .fp-txt{font-size:calc(15px*var(--sc,1)) !important;line-height:1.45 !important;margin:0;color:var(--tx);text-align:left}\n.fp-page.chat .fp-b.bot[data-type=badge]{background:none;padding:0}\n.fp-page.chat .fp-b.bot:is([data-type=image],[data-type=video]){padding:4px;width:min(280px,calc(100% - 44px))}\n.fp-page.chat .fp-b.bot .fp-img{border-radius:14px !important;height:auto !important;aspect-ratio:4/3;width:100%}\n.fp-chist{display:flex;flex-direction:column;gap:6px;margin-bottom:16px}\n.fp-chist .q{align-self:flex-start;margin-left:40px;max-width:calc(100% - 64px);padding:8px 12px;border-radius:16px 16px 16px 6px;background:var(--sf);color:var(--mt);font-size:13.5px;line-height:1.4}\n.fp-chist .a{align-self:flex-end;max-width:80%;padding:8px 12px;border-radius:16px 16px 6px 16px;background:var(--p);color:var(--pt);font-size:14px;font-weight:500;line-height:1.4;margin-bottom:4px}\n.fp-typing{position:relative;margin:0 0 6px 40px;width:58px;height:36px;max-height:36px;overflow:visible;border-radius:18px 18px 18px 6px;background:var(--sf);display:flex;gap:4px;align-items:center;justify-content:center;animation:fpTypeOut 780ms ease forwards}\n.fp-typing i{width:6px;height:6px;border-radius:50%;background:var(--mt);animation:fpDot 900ms ease-in-out infinite}\n.fp-typing i:nth-child(2){animation-delay:150ms}.fp-typing i:nth-child(3){animation-delay:300ms}\n@keyframes fpDot{0%,60%,100%{opacity:.35;transform:none}30%{opacity:1;transform:translateY(-3px)}}\n@keyframes fpTypeOut{0%{opacity:0;transform:translateY(4px)}14%{opacity:1;transform:none}82%{opacity:1;max-height:36px;margin-bottom:6px}100%{opacity:0;max-height:0;margin-bottom:0;visibility:hidden}}\n@keyframes fpBub{from{opacity:0;transform:translateY(8px) scale(.96)}to{opacity:1;transform:none}}\n@keyframes fpChatFade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\n.fp-page.chat-in .fp-b.bot{animation:fpBub 320ms var(--ease-out) both;animation-delay:calc(720ms + var(--d,0) * 420ms)}\n.fp-page.chat-in :is(.fp-b.ans,.fp-auto,.fp-sticky){animation:fpChatFade 300ms var(--ease-out) both;animation-delay:calc(720ms + var(--dn,0) * 420ms)}\n@media (prefers-reduced-motion:reduce){\n  .fp-typing{display:none}\n  .fp-page.chat-in .fp-b.bot,.fp-page.chat-in :is(.fp-b.ans,.fp-auto,.fp-sticky){animation-name:fpFadeOnly;animation-delay:calc(var(--d,0) * 120ms)}\n}\n@keyframes fpFadeOnly{from{opacity:0}to{opacity:1}}\n\n/* ---- Unscharfe Vorschau, bis das Foto geladen ist ---- */\n.fp-img{background-size:cover;background-position:center;background-repeat:no-repeat}\n\n/* ---- Ladeseite ---- */\n.fp-ld{display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;padding:8px 0}\n.fp-ld-a{position:relative;display:grid;place-items:center;max-width:100%}\n.fp-ld-a svg{display:block}\n.fp-ld-a:not(.on)::before{content:'';width:42%;height:42%;border-radius:50%;border:4px solid color-mix(in srgb,var(--p) 18%,transparent);border-top-color:var(--p);animation:fpSpin 900ms linear infinite}\n@keyframes fpSpin{to{transform:rotate(360deg)}}\n.fp-ld-t{margin:0;min-height:1.4em;font-size:calc(15px*var(--sc,1));color:var(--mt);line-height:1.4}\n.fp-ld-t.in{animation:fpLdT 360ms var(--ease-out) both}\n@keyframes fpLdT{from{opacity:0;transform:translateY(5px)}}\n.fp-ld-bar{width:min(240px,80%);height:5px;border-radius:99px;background:color-mix(in srgb,var(--tx) 9%,transparent);overflow:hidden}\n.fp-ld-bar i{display:block;height:100%;width:100%;border-radius:inherit;background:var(--p);transform-origin:0 50%;animation:fpLdBar var(--ld-d,3s) cubic-bezier(.25,.6,.3,1) both}\n.fp-ld-bar.still i{animation:none;transform:scaleX(.62)}\n@keyframes fpLdBar{from{transform:scaleX(0)}}\n@media (prefers-reduced-motion:reduce){.fp-ld-a:not(.on)::before{animation-duration:2s}.fp-ld-t.in{animation-name:fpFadeOnly}}\n\n/* ---- Icon-Set in Antworten und Listen ---- */\n.fp-opt .ico.ic{color:var(--p);background:color-mix(in srgb,var(--p) 11%,var(--bg))}\n.fp-opt .ico.ic svg{width:21px;height:21px}\n.fp-opts.grid .fp-opt .ico.ic svg,.fp-opts.grid3 .fp-opt .ico.ic svg{width:28px;height:28px}\n.fp-opts.checklist .fp-opt .ico.ic{background:none;width:auto;height:auto}.fp-opts.checklist .fp-opt .ico.ic svg{width:18px;height:18px}\n.fp-opts.image .fp-opt .im.ic{color:var(--p);background:color-mix(in srgb,var(--p) 10%,var(--sf))}\n.fp-opts.image .fp-opt .im.ic svg{width:34%;max-width:56px;height:auto}\n.fp-opt.sel .ico.ic{background:var(--p);color:var(--pt)}\n.fp-list.sic .fp-li{background:none;color:var(--p)}.fp-list.sic .fp-li svg{width:20px;height:20px}\n/* ---- Flache Smileys mit Text ---- */\n.fp-faces{display:grid;grid-template-columns:repeat(var(--n,5),minmax(0,1fr));gap:calc(8px*var(--sc,1))}\n.fp-fc{appearance:none;border:2px solid transparent;background:var(--sf);border-radius:calc(var(--r,14px) + 4px);padding:14px 4px 12px;display:flex;flex-direction:column;align-items:center;gap:8px;cursor:pointer;font:500 calc(12.5px*var(--sc,1))/1.2 var(--ff);color:var(--tx);text-align:center;transition:transform 160ms var(--ease-out),border-color 150ms ease,background-color 150ms ease,box-shadow 200ms var(--ease-out),opacity 200ms ease;-webkit-tap-highlight-color:transparent;touch-action:manipulation;min-width:0}\n.fp-fc .fc{display:block;width:clamp(30px,10cqw,50px);aspect-ratio:1;transition:transform 260ms var(--ease-out),filter 200ms ease}\n.fp-fc .fc svg{display:block;width:100%;height:100%}\n.fp-fc .fl{overflow-wrap:anywhere;hyphens:auto}\n.fp-fc:active{transform:scale(.96)}\n@media (hover:hover) and (pointer:fine){.fp-fc:hover .fc{transform:translateY(-2px) scale(1.04)}}\n.fp-fc:is(.on,.sel){border-color:var(--p);background:color-mix(in srgb,var(--p) 8%,var(--sf))}\n.fp-fc:is(.on,.sel) .fc{transform:scale(1.1)}\n.fp-fc.dim .fc{filter:grayscale(.55);opacity:.6}\n@container (max-width:380px){.fp-fc{padding:12px 2px 10px;font-size:calc(11px*var(--sc,1))}}\n.fp:is(.opt-shadow,.opt-glass,.opt-soft) .fp-fc{border-color:transparent;background:var(--tile);box-shadow:var(--tsh)}\n.fp:is(.opt-shadow,.opt-glass,.opt-soft) .fp-fc:is(.on,.sel){background:var(--tile-on);box-shadow:var(--tsh-on)}\n.fp.opt-outline .fp-fc{background:transparent;border-color:color-mix(in srgb,var(--tx) 13%,transparent)}.fp.opt-outline .fp-fc:is(.on,.sel){border-color:var(--p)}\n/* ---- Desktop: geteilter Bildschirm ---- */\n.fp-sp{flex:1;display:flex;flex-direction:column;min-height:0}.fp-spc{flex:1;display:flex;flex-direction:column}\n.fp-spm{display:none}\n@container (min-width:900px){\n  .fp.split .fp-sp{display:grid;grid-template-columns:minmax(0,1fr) minmax(440px,46%);min-height:100%;flex:1}\n  .fp.split.sp-r .fp-sp{grid-template-columns:minmax(440px,46%) minmax(0,1fr)}\n  .fp.split.sp-r .fp-spm{order:2}\n  .fp.split .fp-spm{display:block;position:sticky;top:0;height:min(100vh,100%);min-height:520px;max-height:100vh;background-size:cover;background-position:center}\n  .fp.split .fp-spc{display:flex;flex-direction:column;min-width:0}\n  .fp.split .fp-spc .fp-top,.fp.split .fp-spc .fp-body{max-width:520px;width:100%;margin-left:auto;margin-right:auto;padding-left:clamp(24px,4cqw,56px);padding-right:clamp(24px,4cqw,56px)}\n  .fp.split .fp-spc .fp-body{justify-content:center}\n}\n\n/* ---- Danke-Seite: Auswahl-Karte ---- */\n.fp-recap{border-radius:calc(var(--r,14px) + 4px);overflow:hidden;background:var(--sf);text-align:left}\n.fp-recap .ri{aspect-ratio:16/8;background-size:cover;background-position:center}\n.fp-recap .rb{padding:16px 18px 18px}\n.fp-recap .rh{font:600 calc(15px*var(--sc,1))/1.3 var(--hf);margin-bottom:8px}\n.fp-recap .rr{display:flex;justify-content:space-between;gap:16px;padding:8px 0;border-top:1px solid color-mix(in srgb,var(--tx) 8%,transparent);font-size:calc(13.5px*var(--sc,1))}\n.fp-recap .rr span{color:var(--mt)}.fp-recap .rr b{font-weight:600;text-align:right;overflow-wrap:anywhere}\n.fp-recap .rt{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-top:6px;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--tx) 12%,transparent)}\n.fp-recap .rt span{font-size:13px;color:var(--mt)}.fp-recap .rt b{font:700 calc(20px*var(--sc,1)) var(--hf);color:var(--p);font-variant-numeric:tabular-nums}\n/* ---- Zeitleiste ---- */\n.fp-tlh{font:600 calc(15px*var(--sc,1)) var(--hf);margin:0 0 12px;text-align:left}\n.fp-tl{--mk:26px;--lg:color-mix(in srgb,var(--tx) 11%,transparent);list-style:none;margin:0;padding:0;text-align:left;display:flex;flex-direction:column}\n.fp-tl li{position:relative;display:flex;gap:14px;padding-bottom:20px;min-width:0}\n.fp-tl li:last-child{padding-bottom:0}\n.fp-tl .ln{position:absolute;left:calc(var(--mk)/2 - 1px);top:calc(var(--mk) + 5px);bottom:calc(5px - var(--igap,0px));width:2px;border-radius:2px;background:var(--lg);transform-origin:top}\n.fp-tl li.done .ln{background:var(--p)}\n.fp-tl li.now .ln{background:linear-gradient(var(--p),var(--lg) 75%)}\n.fp-tl.ln-dash .ln{-webkit-mask:repeating-linear-gradient(#000 0 4px,transparent 4px 9px);mask:repeating-linear-gradient(#000 0 4px,transparent 4px 9px)}\n.fp-tl.ln-none .ln{display:none}\n.fp-tl .dt{position:relative;flex:none;width:var(--mk);height:var(--mk);border-radius:50%;display:grid;place-items:center;font:600 calc(var(--mk)*.48)/1 var(--ff);font-variant-numeric:tabular-nums;color:var(--mt);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--tx) 16%,transparent)}\n.fp-tl .dt svg{width:54%;height:54%;stroke:currentColor}\n.fp-tl li.done .dt{background:var(--p);color:var(--pt);box-shadow:none}\n.fp-tl li.now .dt{color:var(--p);box-shadow:inset 0 0 0 2px var(--p)}\n.fp-tl li.now .dt::before{content:'';position:absolute;inset:0;border-radius:50%;background:var(--p);opacity:0;animation:fpNow 2.4s var(--ease-out) infinite}\n.fp-tl.mk-status li.now .dt::after{content:'';position:absolute;inset:32%;border-radius:50%;background:var(--p)}\n.fp-tl.mk-icon .dt svg{width:62%;height:62%}\n.fp-tl.flat .dt,.fp-tl.mk-icon li.now .dt{background:color-mix(in srgb,var(--p) 12%,transparent);color:color-mix(in srgb,var(--p) 80%,var(--tx));box-shadow:none}\n.fp-tl.mk-dot{--mk:14px}.fp-tl.mk-dot li{gap:16px}\n.fp-tl.mk-dot .dt{margin-top:3px}.fp-tl.mk-dot .ln{top:calc(var(--mk) + 8px);bottom:calc(2px - var(--igap,0px))}\n.fp-tl.mk-dot.flat .dt{background:var(--p)}\n@keyframes fpNow{0%{opacity:.28;transform:scale(1)}70%,to{opacity:0;transform:scale(1.75)}}\n.fp-tl .tx{flex:1;min-width:0}\n.fp-tl .th{display:flex;align-items:baseline;gap:10px;padding-top:calc((var(--mk) - 19px)/2)}\n.fp-tl.mk-dot .th{padding-top:0}\n.fp-tl b{flex:1;min-width:0;font-weight:600;font-size:calc(14.5px*var(--sc,1));line-height:1.3;overflow-wrap:break-word}\n.fp-tl em{flex:none;font:500 calc(12px*var(--sc,1))/1.3 var(--ff);color:var(--mt);font-variant-numeric:tabular-nums}\n.fp-tl li.now em{color:color-mix(in srgb,var(--p) 80%,var(--tx))}\n.fp-tl small{display:block;color:var(--mt);font-size:calc(13px*var(--sc,1));margin-top:3px;line-height:1.45}\n/* Karten */\n.fp-tl.tv-card{gap:10px}\n.fp-tl.tv-card li{padding:14px 15px;border-radius:var(--r);background:color-mix(in srgb,var(--tx) 4%,transparent)}\n.fp-tl.tv-card li.now{background:color-mix(in srgb,var(--p) 8%,transparent);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--p) 45%,transparent)}\n.fp-tl.tv-card .ln{left:calc(15px + var(--mk)/2 - 1px);top:100%;bottom:auto;height:var(--igap,10px);border-radius:0}\n.fp-tl.tv-card li.now .ln{background:var(--lg)}\n/* Waagerecht */\n.fp-tl.tv-row{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(84px,1fr);overflow-x:auto;scrollbar-width:none;margin:-14px calc(var(--mk)/-2);padding:14px 0}\n.fp-tl.tv-row::-webkit-scrollbar{display:none}\n.fp-tl.tv-row li{flex-direction:column;align-items:center;gap:10px;padding:0 6px;text-align:center}\n.fp-tl.tv-row .ln{left:calc(50% + var(--mk)/2 + 5px);right:calc(-50% + var(--mk)/2 + 5px - var(--igap,0px));width:auto;top:calc(var(--mk)/2 - 1px);bottom:auto;height:2px;transform-origin:left}\n.fp-tl.tv-row li.now .ln{background:linear-gradient(90deg,var(--p),var(--lg) 75%)}\n.fp-tl.tv-row.ln-dash .ln{-webkit-mask-image:repeating-linear-gradient(90deg,#000 0 4px,transparent 4px 9px);mask-image:repeating-linear-gradient(90deg,#000 0 4px,transparent 4px 9px)}\n.fp-tl.tv-row .tx{width:100%}.fp-tl.tv-row .th{flex-direction:column;align-items:center;gap:3px;padding:0}\n.fp-tl.tv-row b{flex:none;max-width:100%;font-size:calc(13px*var(--sc,1));hyphens:auto}.fp-tl.tv-row small{font-size:calc(12px*var(--sc,1))}\n/* Gro\u00dfe Zahlen */\n.fp-tl.tv-big{--mk:40px}\n.fp-tl.tv-big .ln{display:none}\n.fp-tl.tv-big li{gap:12px;padding:15px 0;align-items:flex-start}\n.fp-tl.tv-big li+li{border-top:1px solid color-mix(in srgb,var(--tx) 9%,transparent)}\n.fp-tl.tv-big li:first-child{padding-top:0}.fp-tl.tv-big li:last-child{padding-bottom:0}\n.fp-tl.tv-big .dt{height:auto;border-radius:0;place-items:start;font:600 var(--mk)/1 var(--hf);letter-spacing:-.03em;color:color-mix(in srgb,var(--tx) 22%,transparent);background:none;box-shadow:none}\n.fp-tl.tv-big:is(.flat) .dt,.fp-tl.tv-big li.now .dt{color:var(--p);background:none;box-shadow:none}\n.fp-tl.tv-big li.done .dt{color:color-mix(in srgb,var(--p) 45%,transparent);background:none}\n.fp-tl.tv-big .dt::before,.fp-tl.tv-big .dt::after{display:none}\n.fp-tl.tv-big .th{padding-top:2px}.fp-tl.tv-big b{font-size:calc(15.5px*var(--sc,1))}\n/* Zum Antippen */\n.fp-tl .tb{display:block;width:100%;margin:0;padding:0 0 2px;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none;border-radius:6px;position:relative;transform-origin:left center;transition:transform 160ms var(--ease-out)}\n.fp-tl .tb::after{content:'';position:absolute;inset:-9px 0}\n.fp-tl .tb:active{transform:scale(.97)}\n.fp-tl .tb:focus-visible{outline:2px solid var(--p);outline-offset:3px}\n.fp-tl .cv{flex:none;align-self:center;width:17px;height:17px;color:var(--mt);transition:rotate 260ms var(--ease-out)}\n.fp-tl li.open .cv{rotate:180deg}\n.fp-tl .tw{display:grid;grid-template-rows:0fr;transition:grid-template-rows 260ms var(--ease-out)}\n.fp-tl .tw>div{min-height:0;overflow:hidden;opacity:0;transition:opacity 160ms ease}\n.fp-tl li.open .tw{grid-template-rows:1fr}.fp-tl li.open .tw>div{opacity:1;transition:opacity 220ms ease 40ms}\n/* Aufbau: Punkt, Text, dann l\u00e4uft die Linie zum n\u00e4chsten Schritt */\n.fp-tl{--st:150ms}\n.fp-tl.pre :is(.dt,.tx,.ln){opacity:0}\n.fp-tl.pre li.now .dt::before{animation:none}\n.fp-tl.pre[data-mo=build] .dt{scale:.7}.fp-tl.pre[data-mo=build] .tx{translate:0 8px}\n.fp-tl.pre[data-mo=build] .ln{scale:1 0}.fp-tl.tv-row.pre[data-mo=build] .ln{scale:0 1}\n.fp-tl.pre[data-mo=build] li.done .dt path{stroke-dasharray:1;stroke-dashoffset:1}\n.fp-tl.go :is(.dt,.tx){transition:opacity 260ms ease calc(var(--i)*var(--st)),scale 380ms var(--ease-out) calc(var(--i)*var(--st)),translate 380ms var(--ease-out) calc(var(--i)*var(--st))}\n.fp-tl.go .ln{transition:opacity 80ms ease calc(var(--i)*var(--st) + 130ms),scale 320ms var(--ease-in-out) calc(var(--i)*var(--st) + 130ms)}\n.fp-tl.go li.done .dt path{stroke-dasharray:1;transition:stroke-dashoffset 280ms var(--ease-out) calc(var(--i)*var(--st) + 180ms)}\n.fp-tl.go li.now .dt::before{animation-delay:calc(var(--i)*var(--st) + 500ms)}\n.fp-tl.mk-icon.go li.done .dt path,.fp-tl.mk-icon.pre li.done .dt path{stroke-dasharray:none!important;stroke-dashoffset:0!important}\n.fp.is-edit .fp-tl li.now .dt::before{animation:none}\n@media (prefers-reduced-motion:reduce){.fp-tl li.now .dt::before{animation:none}.fp-tl :is(.dt,.tx,.ln),.fp-tl .dt path{scale:none!important;translate:none!important;stroke-dashoffset:0!important}.fp-tl.go :is(.dt,.tx,.ln){transition:opacity 240ms ease!important}.fp-tl .tw,.fp-tl .cv{transition:none}}\n/* ---- Bewertungs-Abzeichen ---- */\n.fp-rev{display:inline-flex;align-items:center;gap:calc(8px*var(--rk,1));flex-wrap:wrap;justify-content:center;font-size:calc(13.5px*var(--sc,1)*var(--rk,1));color:var(--mt)}\n.fp-rev.card{display:flex;border:0;box-shadow:none;padding:calc(12px*var(--rk,1)) calc(16px*var(--rk,1));border-radius:var(--rr,var(--r,14px));background:var(--sf)}\n.fp-rev .rs{position:relative;display:inline-block;line-height:0}\n.fp-rev .sb{display:inline-flex;gap:calc(2px*var(--rk,1))}.fp-rev .sb svg{width:calc(17px*var(--rk,1));height:calc(17px*var(--rk,1));fill:color-mix(in srgb,var(--tx) 14%,transparent)}\n.fp-rev .sf{position:absolute;inset:0 auto 0 0;overflow:hidden;white-space:nowrap}.fp-rev .sf svg{fill:#f5b301}\n.fp-rev b{font-size:calc(16px*var(--sc,1)*var(--rk,1));color:var(--tx);font-weight:700;font-variant-numeric:tabular-nums}\n/* ---- Kundenstapel ---- */\n.fp-rev .rl{display:inline-grid;place-items:center;line-height:0}\n.fp-rev .rl :is(svg,img){width:calc(20px*var(--rk,1));height:calc(20px*var(--rk,1));object-fit:contain}\n.fp-rev.lgray .rl{filter:grayscale(1);opacity:.6}\na.fp-rev{text-decoration:none;transition:transform 160ms var(--ease-out)}\na.fp-rev:active{transform:scale(.97)}\n.fp-rev.rv-pill{padding:calc(8px*var(--rk,1)) calc(14px*var(--rk,1));border-radius:var(--rr,99px);background:var(--bg);border:1px solid color-mix(in srgb,var(--tx) 10%,transparent);box-shadow:0 2px 8px -4px color-mix(in srgb,var(--tx) 22%,transparent)}\n.fp-rev.rv-stack{display:inline-grid;justify-items:center;gap:calc(6px*var(--rk,1))}\n.fp-rev.rv-stack .rl :is(svg,img){width:calc(28px*var(--rk,1));height:calc(28px*var(--rk,1))}\n.fp-testi .vo-l{margin-left:auto;line-height:0;flex:none}\n.fp-testi .vo-l svg{width:18px;height:18px}\n/* Kundenstimmen: wischen mit Einrasten, die n\u00e4chste Karte schaut heraus */\n.fp-voices{display:flex;flex-direction:column;gap:12px}\n.fp-voices.vo-sw{flex-direction:row;overflow-x:auto;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;scrollbar-width:none;border-radius:var(--r)}\n@media (hover:none){.fp-voices.vo-sw::-webkit-scrollbar{display:none}}\n/* Mit der Maus l\u00e4sst sich nicht wischen: dort eine schmale Leiste zeigen */\n@media (hover:hover) and (pointer:fine){.fp-voices.vo-sw{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--tx) 25%,transparent) transparent;padding-bottom:8px}}\n.fp-voices.vo-sw .fp-testi{flex:0 0 86%;scroll-snap-align:start;box-sizing:border-box;display:flex;flex-direction:column}\n.fp-voices.vo-sw .fp-testi:last-child{scroll-snap-align:end}\n.fp-voices.vo-sw .fp-testi .au{margin-top:auto}\n.fp-voices:focus-visible{outline:2px solid var(--p);outline-offset:3px}\n/* Garantien & Siegel */\n.fp-seals{display:grid;gap:10px}\n.fp-seals.se-gr{grid-template-columns:repeat(2,minmax(0,1fr))}\n.fp-seals.se-gr .fp-seal:last-child:nth-child(odd){grid-column:1/-1}\n.fp-seal{display:flex;align-items:center;gap:12px;padding:14px;border-radius:var(--r);background:var(--sf);text-align:left;min-width:0}\n.fp-seals.se-gr .fp-seal{flex-direction:column;text-align:center;gap:8px}\n.fp-seal .se-i{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:var(--p);background:color-mix(in srgb,var(--p) 12%,transparent)}\n.fp-seal .se-i svg{width:21px;height:21px}\n.fp-seal .se-i.se-im{width:56px;height:56px;border-radius:0;background:none}\n.fp-seal .se-i.se-im img{width:100%;height:100%;object-fit:contain}\n.fp-seal .se-x{min-width:0;overflow-wrap:break-word}\n.fp-seal b{display:block;font-size:calc(14px*var(--sc,1));font-weight:650;line-height:1.3;color:var(--tx)}\n.fp-seal small{display:block;margin-top:2px;font-size:calc(12.5px*var(--sc,1));line-height:1.35;color:var(--mt)}\n/* Ansprechpartner */\n.fp-person{padding:16px;border-radius:var(--r);background:var(--sf);text-align:left}\n.fp-person .pe-pt{display:flex;align-items:center;gap:14px}\n.fp-person .pe-pv{flex:none;width:68px;height:68px;border-radius:50%;background:var(--p) center/cover no-repeat;color:var(--pt);display:grid;place-items:center;font-weight:700;font-size:20px}\n.fp-person .pe-pn{min-width:0}\n.fp-person .pe-pn b{display:block;font-size:calc(16px*var(--sc,1));font-weight:650;color:var(--tx)}\n.fp-person .pe-pn small{display:block;font-size:calc(13px*var(--sc,1));color:var(--mt)}\n.fp-person .pe-pr{display:inline-flex;align-items:center;gap:5px;margin-top:5px;font-size:calc(12.5px*var(--sc,1));color:var(--tx)}\n.fp-person .pe-pr svg{width:14px;height:14px;color:var(--p);flex:none}\n.fp-person p{margin:12px 0 0;font-size:calc(14.5px*var(--sc,1));line-height:1.5;color:var(--tx)}\n.fp-person .pe-bs{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}\n.fp-person .pe-pb{flex:1 1 auto;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:0 14px;box-sizing:border-box;border-radius:var(--r);background:var(--bg);border:1px solid color-mix(in srgb,var(--tx) 12%,transparent);color:var(--tx);font-size:calc(14px*var(--sc,1));font-weight:600;text-decoration:none;transition:transform 160ms var(--ease-out),border-color 160ms ease}\n.fp-person .pe-pb svg{width:17px;height:17px;color:var(--p)}\n.fp-person .pe-pb:active{transform:scale(.97)}\n@media (hover:hover) and (pointer:fine){.fp-person .pe-pb:hover{border-color:var(--p)}}\n/* Zahlen & Fakten */\n.fp-facts{display:grid;grid-template-columns:repeat(var(--fc,3),minmax(0,1fr));gap:14px 10px;text-align:center}\n.fp-facts.fa-card{padding:16px 12px;border-radius:var(--r);background:var(--sf)}\n.fp-facts b{display:block;font-family:var(--hf);font-size:calc(26px*var(--sc,1));font-weight:var(--hw,700);letter-spacing:-.02em;line-height:1.15;color:var(--p)}\n.fp-facts span{display:block;margin-top:3px;font-size:calc(12.5px*var(--sc,1));line-height:1.35;color:var(--mt)}\n.fp-avs{display:inline-flex;align-items:center;gap:12px;text-align:left}\n.fp-avs .as{display:flex}\n.fp-avs .av{width:36px;height:36px;border-radius:50%;margin-left:-10px;border:2.5px solid var(--bg);background:center/cover no-repeat;flex:none;display:grid;place-items:center;font:700 12px var(--ff);color:var(--p)}\n.fp-avs .av:first-child{margin-left:0}\n.fp-avs .av.ini{background-color:color-mix(in srgb,var(--p) calc(16% + var(--k,0%)),var(--bg))}\n.fp-avs .av.more{background:var(--tx);color:var(--bg);font-size:11px}\n.fp-avs .at{display:flex;flex-direction:column;gap:1px;font-size:calc(13px*var(--sc,1));color:var(--mt);line-height:1.3}\n.fp-avs .ast{color:#f5b301;letter-spacing:1px;font-size:13px}\n/* ---- Logo-Leiste ---- */\n.fp-lgt{margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--mt);text-align:center}\n.fp-logos{overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}\n.fp-logos .lr{display:flex;width:max-content;animation:fpMarq var(--ls,28s) linear infinite}\n.fp-logos .dup{display:contents}\n.fp-logos .lg{flex:none;display:grid;place-items:center;height:34px;padding:0 22px}\n.fp-logos .lg img{max-height:28px;max-width:110px;object-fit:contain}\n.fp-logos .lg.tx{font:700 15px/1 var(--hf);letter-spacing:-.01em;color:var(--tx)}\n.fp-logos.gray .lg{opacity:.55;filter:grayscale(1)}\n@keyframes fpMarq{to{transform:translateX(-50%)}}\n@media (hover:hover) and (pointer:fine){.fp-logos:hover .lr{animation-play-state:paused}}\n@media (prefers-reduced-motion:reduce){.fp-logos{-webkit-mask-image:none;mask-image:none}.fp-logos .lr{animation:none;width:auto;flex-wrap:wrap;justify-content:center;row-gap:8px}.fp-logos .dup{display:none}}\n/* ---- Konfigurator-Leiste ---- */\n.fp:has(>.fp-body>.fp-dock){overflow:clip}\n.fp-dock{--o:0;--h:0px;--dkbg:var(--dkb,var(--bg));--dktx:var(--dkc,var(--tx));--dkmt:color-mix(in srgb,var(--dktx) 60%,transparent);--dkln:color-mix(in srgb,var(--dktx) 10%,transparent);--dkH:calc(min(var(--o),1.06)*min(var(--h),var(--dkm,60vh)));position:sticky;bottom:0;z-index:7;margin:auto calc(-1*var(--pad,20px)) calc(-1*var(--bpb,32px));padding:18px 10px calc(10px + env(safe-area-inset-bottom,0px));color:var(--dktx);pointer-events:none}\n.fp-dock.dk-dark{--dkbg:var(--dkb,#201f1d);--dktx:var(--dkc,#fff)}\n.fp-dock>.dk{position:relative;pointer-events:auto;margin-top:calc(-1*var(--dkH));transition:margin-top 380ms cubic-bezier(.32,.72,0,1);border-radius:calc(var(--br) + 10px);background:color-mix(in srgb,var(--dkbg) 94%,transparent);-webkit-backdrop-filter:blur(20px) saturate(160%);backdrop-filter:blur(20px) saturate(160%);box-shadow:0 0 0 1px color-mix(in srgb,var(--dktx) 7%,transparent),0 16px 40px -12px rgba(0,0,0,.28);text-align:left}\n/* Feste H\u00f6he im Seitenfluss: die Liste w\u00e4chst nach oben, die Seite darunter springt nicht */\n.fp-dock .dk-w{height:var(--dkH);overflow:hidden;transition:height 380ms cubic-bezier(.32,.72,0,1)}\n.fp-dock .dk-i{max-height:var(--dkm,60vh);overflow-y:auto;overscroll-behavior:contain;padding:2px 0 8px;opacity:calc(var(--o)*1.7 - .6)}\n.fp-dock .dk-sc{position:absolute;left:-100vw;right:-100vw;bottom:-100vh;height:400vh;background:rgba(20,19,17,.42);opacity:var(--o);transition:opacity 380ms cubic-bezier(.32,.72,0,1)}\n.fp-dock.open .dk-sc{pointer-events:auto}\n.fp-dock.drag :is(.dk,.dk-w,.dk-sc){transition:none}\n.dk-g{display:block;padding:8px 0 4px;cursor:grab;touch-action:none}.dk-g i{display:block;width:36px;height:4px;margin:0 auto;border-radius:9px;background:color-mix(in srgb,var(--dktx) 18%,transparent)}\n.dk-b{display:flex;align-items:center;gap:10px;padding:0 9px 9px 13px}\n.dk-m{appearance:none;flex:1;min-width:0;display:flex;align-items:center;gap:11px;min-height:48px;margin:0;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;transform-origin:left center;transition:transform 160ms var(--ease-out)}\n.dk-m:active{transform:scale(.97)}.drag .dk-m:active{transform:none}\n:is(.dk-m,button.dk-r):focus-visible{outline:2px solid var(--p);outline-offset:2px;border-radius:10px}\n.dk-st{display:flex;flex:none}.dk-st:empty{display:none}\n.dk-t{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:color-mix(in srgb,var(--dktx) 7%,var(--dkbg)) center/cover no-repeat;color:color-mix(in srgb,var(--dktx) 75%,transparent);font-size:17px;line-height:1}.dk-t svg{width:54%;height:54%;stroke:currentColor}\n.dk-s{display:block;width:34px;height:34px;border-radius:50%;box-shadow:0 0 0 2.5px var(--dkbg)}.dk-s+.dk-s{margin-left:-13px}\n.dk-s.new{box-shadow:none;animation:dkGrow 240ms var(--ease-out)}@keyframes dkGrow{from{width:0}}\n.dk-m>.dk-x{position:relative;flex:1;min-width:0}.dk-m small{display:block;font-size:12px;line-height:1.3;color:var(--dkmt);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.dk-p{display:flex;font:700 20px/1.2 var(--hf);letter-spacing:-.02em;font-variant-numeric:tabular-nums;white-space:nowrap}.dk-p.lg{font-size:15.5px;letter-spacing:-.01em}.dk-p.tx{display:block;font-size:15.5px;letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis}\n.dk-p>*{flex:none}.dk-p b{display:block;height:1.2em;overflow:hidden;font-weight:inherit}.dk-p b>span{display:block;transition:transform 480ms var(--ease-out);transition-delay:calc(var(--k)*28ms)}.dk-p u{display:block;height:1.2em;text-decoration:none}.dk-p s{text-decoration:none;white-space:pre}\n.dk-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\n.dk-plus{position:absolute;left:0;bottom:calc(100% + 3px);padding:3px 9px;border-radius:99px;background:var(--p);color:var(--pt);font:600 12px/1.35 var(--ff);font-variant-numeric:tabular-nums;white-space:nowrap;opacity:0;pointer-events:none}\n.dk-c{flex:none;width:18px;height:18px;margin-right:6px;color:var(--dkmt);rotate:calc(var(--o)*180deg)}.fp-dock:not(.nob):not(.tall) .dk-c{display:none}\n.dk-a{flex:none;max-width:58%}.dk-a:empty{display:none}\n.fp-dock .dk-a .fp-b{margin:0!important;padding:0;width:auto;animation:none}.fp-dock .dk-a .fp-btn{width:auto;min-height:48px;height:auto;margin:0;padding:12px 18px;font-size:calc(15px*var(--sc,1));box-shadow:none}\n.fp-dock.tall .dk-b{flex-wrap:wrap;padding-left:9px}.fp-dock.tall .dk-m{flex-basis:100%;min-height:42px;padding-left:4px}.fp-dock.tall .dk-a{flex:1 1 100%;max-width:none}.fp-dock.tall .dk-a .fp-btn{width:100%}\n.dk-hd{padding:6px 16px 6px;font:650 17px/1.3 var(--hf);letter-spacing:-.015em}\n.dk-r{appearance:none;display:flex;align-items:center;gap:12px;width:100%;margin:0;padding:9px 16px;border:0;background:none;color:inherit;font:inherit;text-align:left;position:relative}\nbutton.dk-r{cursor:pointer;touch-action:manipulation;transition:background-color 160ms ease}button.dk-r:active{background:color-mix(in srgb,var(--dktx) 6%,transparent)}\n.dk-r+.dk-r::before{content:'';position:absolute;top:0;left:72px;right:16px;height:1px;background:var(--dkln)}\n.dk-r .dk-t{width:44px;height:44px;border-radius:min(calc(var(--r)*.8),14px)}.dk-r.no .dk-t{background:none;border:1.5px dashed color-mix(in srgb,var(--dktx) 26%,transparent)}\n.dk-r .dk-x{flex:1;min-width:0}.dk-r small{display:block;font-size:12.5px;line-height:1.35;color:var(--dkmt)}.dk-r strong{display:block;font-weight:600;font-size:14.5px;line-height:1.35;overflow-wrap:break-word}.dk-r.no strong{font-weight:450;color:var(--dkmt)}\n.dk-r em{flex:none;font-style:normal;font-size:13.5px;color:var(--dkmt);font-variant-numeric:tabular-nums}.dk-e{flex:none;width:15px;height:15px;color:var(--dkmt)}.dk-e svg{display:block}\n.dk-n{margin:6px 16px 6px;font-size:12px;line-height:1.45;color:var(--dkmt)}\n.dk-fly{position:absolute;z-index:3;border-radius:999px;background:center/cover no-repeat;pointer-events:none;box-shadow:0 14px 30px -10px rgba(0,0,0,.4);will-change:transform}\n.fp-dock.enter>.dk{animation:dkIn 360ms var(--ease-out) both}@keyframes dkIn{from{opacity:0;transform:translateY(24px)}}\n.fp.is-edit .fp-dock>.dk{animation:none}\n.fp:has(.fp-dock.tall) .fp-fabw{bottom:calc(150px + env(safe-area-inset-bottom,0px))}\n.fp:has(.fp-dock) .fp-fabw{transition:opacity 160ms ease,visibility 0s}.fp:has(.fp-dock.open) .fp-fabw{opacity:0;visibility:hidden;transition:opacity 160ms ease,visibility 0s 160ms}\n/* Tastatur offen: Leiste bleibt am Seitenende, statt Felder zu verdecken */\n@media (pointer:coarse){.fp:has(.fp-in:focus) .fp-dock{position:relative}}\n@media (hover:hover) and (pointer:fine){button.dk-r:hover{background:color-mix(in srgb,var(--dktx) 4%,transparent)}}\n@media (prefers-reduced-motion:reduce){.fp-dock :is(.dk,.dk-w){transition:none}.fp-dock .dk-i{transition:opacity 200ms ease}.dk-p b>span,.dk-m{transition:none}.dk-s.new{animation:none}.fp-dock.enter>.dk{animation-name:fpFade}}\n/* ---- Kontakt-Knopf ---- */\n.fp-fabw{position:sticky;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:6;height:60px;margin-top:-60px;display:flex;justify-content:flex-end;align-items:flex-end;padding:0 16px;pointer-events:none}\n.fp-fabw.up{bottom:calc(96px + env(safe-area-inset-bottom,0px))}\n.fp-fab{position:relative;display:flex;align-items:center;gap:10px;pointer-events:auto}\n.fp-fabb{appearance:none;border:0;width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:var(--p);color:var(--pt);box-shadow:0 10px 26px -8px color-mix(in srgb,var(--p) 70%,transparent),0 2px 6px rgba(0,0,0,.12);cursor:pointer;text-decoration:none;transition:transform 160ms var(--ease-out);-webkit-tap-highlight-color:transparent;touch-action:manipulation}\n.fp-fabb svg{width:25px;height:25px}\n.fp-fabb .fp-ph{width:100%;height:100%;border-radius:50%;background:center/cover no-repeat;box-shadow:inset 0 0 0 2.5px var(--p)}\n.fp-fabb:active{transform:scale(.94)}\n.fp-fabb:focus-visible,.fp-fabo:focus-visible{outline:2px solid var(--p);outline-offset:3px}\n.fp-fabl{padding:8px 12px;border-radius:99px;background:var(--bg);color:var(--tx);font:600 13px var(--ff);box-shadow:0 6px 18px -6px rgba(0,0,0,.25),0 0 0 1px color-mix(in srgb,var(--tx) 6%,transparent);white-space:nowrap}\n.fp-fab.open .fp-fabl{opacity:0}\n.fp-fabm{position:absolute;right:0;bottom:66px;display:flex;flex-direction:column;align-items:flex-end;gap:8px;transform-origin:100% 100%;transform:scale(.92) translateY(6px);opacity:0;visibility:hidden;transition:transform 200ms var(--ease-out),opacity 160ms ease,visibility 0s 200ms}\n.fp-fab.open .fp-fabm{transform:none;opacity:1;visibility:visible;transition:transform 200ms var(--ease-out),opacity 160ms ease,visibility 0s}\n.fp-fabo{display:flex;align-items:center;gap:8px;padding:10px 16px 10px 12px;border-radius:99px;background:var(--bg);color:var(--tx);text-decoration:none;font:600 14px var(--ff);box-shadow:0 8px 22px -8px rgba(0,0,0,.3),0 0 0 1px color-mix(in srgb,var(--tx) 6%,transparent);transition:transform 160ms var(--ease-out)}\n.fp-fabo svg{width:19px;height:19px;color:var(--p)}\n.fp-fabo:active{transform:scale(.97)}\n.fp.is-edit .fp-fab{pointer-events:none}\n/* ---- Weitermachen ---- */\n.fp-resume{position:absolute;z-index:40;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 10px);max-width:440px;margin:0 auto;padding:12px 12px 10px 14px;border-radius:22px;background:rgba(255,255,255,.96);-webkit-backdrop-filter:blur(20px) saturate(180%);backdrop-filter:blur(20px) saturate(180%);color:#1d1d1f;box-shadow:0 0 0 .5px rgba(0,0,0,.06),0 2px 6px rgba(0,0,0,.05),0 14px 34px -10px rgba(0,0,0,.22);text-align:left;font-family:var(--ff);touch-action:none;-webkit-user-select:none;user-select:none;cursor:grab;transition:transform 220ms cubic-bezier(.32,.72,0,1),opacity 200ms ease;animation:fpRsIn 520ms cubic-bezier(.32,.72,0,1) 280ms both}\n.fp-resume.out{transform:translateY(calc(-100% - 24px));opacity:0;transition:transform 200ms cubic-bezier(.23,1,.32,1),opacity 200ms ease}\n@keyframes fpRsIn{from{transform:translateY(calc(-100% - 24px))}}\n.fp-resume .rc{display:flex;align-items:center;gap:11px}\n.fp-resume .ri{flex:none;width:38px;height:38px;border-radius:10px;background:#fff center/contain no-repeat;box-shadow:inset 0 0 0 .5px rgba(0,0,0,.1)}\n.fp-resume .ri-t{display:grid;place-items:center;background:var(--p);color:var(--pt);font-weight:700;font-size:17px;box-shadow:none}\n.fp-resume .rt{display:flex;flex-direction:column;gap:1px;min-width:0;font-size:14px;line-height:1.3;color:rgba(29,29,31,.66)}\n.fp-resume .rt b{color:#1d1d1f;font-size:15px;font-weight:600;letter-spacing:-.01em}\n.fp-resume .ra{display:flex;justify-content:flex-end;gap:6px;margin-top:10px}\n.fp-resume .rg{display:block;width:36px;height:4px;border-radius:99px;background:rgba(0,0,0,.14);margin:8px auto 0}\n.fp-rsb,.fp-rsx{appearance:none;border:0;border-radius:99px;padding:8px 15px;font:600 14px/1.2 var(--ff);cursor:pointer;transition:transform 160ms var(--ease-out),background-color 150ms ease;touch-action:manipulation;-webkit-tap-highlight-color:transparent}\n.fp-rsb{background:var(--p);color:var(--pt)}.fp-rsx{background:rgba(0,0,0,.05);color:#1d1d1f}\n.fp-rsb:active,.fp-rsx:active{transform:scale(.97)}\n@media (hover:hover) and (pointer:fine){.fp-rsx:hover{background:rgba(0,0,0,.08)}}\n@media (prefers-reduced-motion:reduce){.fp-resume{animation:fpRsFade 200ms ease 200ms both}.fp-resume.out{transform:none}@keyframes fpRsFade{from{opacity:0}}}\n@media (prefers-reduced-transparency:reduce){.fp-resume{background:#fff;-webkit-backdrop-filter:none;backdrop-filter:none}}\n/* ---- Auswahl-Feedback ---- */\n.fp-opt .chk svg path,.fp-cb .box svg path{stroke-dasharray:22;stroke-dashoffset:22;transition:stroke-dashoffset 260ms var(--ease-out) 40ms}\n.fp-opt.sel .chk svg path,.fp-cb.on .box svg path{stroke-dashoffset:0}\n.fp-opts.image .fp-opt .im{transition:transform 520ms var(--ease-out),clip-path 520ms var(--ease-out);clip-path:inset(0)}\n.fp-opts.image .fp-opt.sel .im{transform:scale(1.06);clip-path:inset(2.83%)}\n.fp-cnt{display:inline-block;margin-left:8px;padding:0 8px;border-radius:99px;font-size:12px;font-weight:600;line-height:20px;vertical-align:2px;background:var(--p);color:var(--pt);opacity:0;transform:scale(.8);transition:opacity 160ms ease,transform 200ms var(--ease-out)}\n.fp-cnt.on{opacity:1;transform:none}.fp-cnt.pop{animation:fpCnt 300ms var(--ease-out)}\n@keyframes fpCnt{40%{transform:scale(1.12)}}\n.fp-btn{position:relative}\n.fp-btn.busy>*,.fp-btn.ok>*{opacity:0}\n.fp-btn.busy::after,.fp-btn.ok::after{content:'';position:absolute;left:50%;top:50%;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%}\n.fp-btn.busy::after{border:2.5px solid currentColor;border-right-color:transparent;animation:fpSpin 700ms linear infinite}\n.fp-btn.ok::after{width:24px;height:24px;margin:-12px 0 0 -12px;background:currentColor;-webkit-mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E\") center/contain no-repeat;mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E\") center/contain no-repeat;animation:fpOk 320ms var(--ease-out) both}\n@keyframes fpOk{from{transform:scale(.4);opacity:0}}\n@media (prefers-reduced-motion:reduce){.fp-opts.image .fp-opt.sel .im{transform:none;clip-path:inset(0)}}\n\n/* ---- Bild in voller Breite (ohne Seitenrand) ---- */\n.fp-b.bleed{margin-left:calc(var(--pad,20px) * -1) !important;margin-right:calc(var(--pad,20px) * -1) !important;width:calc(100% + var(--pad,20px) * 2) !important;max-width:none}\n.fp-b.bleed :is(.fp-img,.fp-cmp,.fp-vid){border-radius:0 !important}\n.fp-b.bleed.half{margin:0 !important}\n/* ---- Smileys: ohne Text / ohne Hintergrund ---- */\n/* Smiley-Pille: farbiger Knopf auf einer Spur aus zarten Smileys, wird gezogen */\n.fp-pill{--th:calc(52px*var(--sc,1));position:relative;margin:calc(16px*var(--sc,1)) 0 calc(16px*var(--sc,1));touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;cursor:grab;outline:none;border-radius:999px}\n.fp-pill:focus-visible{box-shadow:0 0 0 3px color-mix(in srgb,var(--p) 35%,transparent)}\n.fp-pill.drag{cursor:grabbing}\n.fp-pill .pt{display:grid;grid-template-columns:repeat(var(--n,5),minmax(0,1fr));height:var(--th);border-radius:999px;background:var(--tile,var(--sf));box-shadow:0 1px 2px rgba(0,0,0,.05),0 8px 20px -10px rgba(0,0,0,.22)}\n.fp:not(.opt-shadow):not(.opt-glass):not(.opt-soft) .fp-pill .pt{background:var(--bg);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--tx) 9%,transparent),0 8px 20px -12px rgba(0,0,0,.2)}\n.fp-pill .pc{position:relative;display:grid;place-items:center;color:color-mix(in srgb,var(--tx) 24%,transparent)}\n.fp-pill .pc+.pc::before{content:'';position:absolute;left:-.75px;top:30%;bottom:30%;width:1.5px;border-radius:2px;background:color-mix(in srgb,var(--tx) 9%,transparent)}\n.fp-pill .pc i{display:block;width:calc(26px*var(--sc,1));aspect-ratio:1}\n.fp-pill .pc svg{display:block;width:100%;height:100%}\n.fp-pill .pc svg g{stroke-width:3}\n.fp-pill .pkw{position:absolute;left:0;top:0;bottom:0;width:calc(100% / var(--n,5));pointer-events:none;transform:translateX(calc(var(--i,2) * 100%));transition:transform 280ms cubic-bezier(.3,1.3,.5,1)}\n.fp-pill.drag .pkw{transition:none}\n.fp-pill.drag.jump .pkw{transition:transform 150ms var(--ease-out)}\n.fp-pill .pk{position:absolute;left:50%;top:50%;translate:-50% -50%;width:min(126%,calc(74px*var(--sc,1)));aspect-ratio:1;border-radius:50%;transition:transform 200ms var(--ease-out),box-shadow 200ms ease;box-shadow:0 8px 18px -6px rgba(0,0,0,.24),0 2px 5px -1px rgba(0,0,0,.1)}\n.fp-pill.drag .pk{transform:scale(1.08) rotate(var(--tilt,0deg));box-shadow:0 16px 28px -8px rgba(0,0,0,.28),0 4px 8px -2px rgba(0,0,0,.1)}\n.fp-pill .pkb{position:absolute;inset:0;border-radius:50%;transition:filter 200ms ease}\n.fp-pill .pf{position:absolute;inset:0;opacity:0;transform:scale(.82) rotate(-10deg);transition:opacity 160ms ease,transform 240ms var(--ease-out)}\n.fp-pill .pf.on{opacity:1;transform:none}\n.fp-pill .pf svg{display:block;width:100%;height:100%;overflow:visible}\n.fp-pill .pf svg g{transform:translateX(var(--look,0px));transition:transform 200ms var(--ease-out)}\n.fp-pill .pkb.pop{animation:fpPillPop 280ms var(--ease-out)}\n@keyframes fpPillPop{0%{transform:scale(1)}35%{transform:scale(1.1,.92)}100%{transform:scale(1)}}\n.fp-pill .pk.ring::after{content:'';position:absolute;inset:-2px;border-radius:50%;border:2px solid var(--p);animation:fpPillRing 520ms var(--ease-out) forwards;pointer-events:none}\n@keyframes fpPillRing{from{opacity:.55;transform:scale(1)}to{opacity:0;transform:scale(1.45)}}\n.fp-pill.idle:not(.drag) .pkb{filter:grayscale(.5)}\n.fp-pill.idle:not(.drag) .pkb{animation:fpPillNudge 1.5s var(--ease-in-out) .7s 2}\n@keyframes fpPillNudge{0%,100%{transform:translateX(0)}25%{transform:translateX(-9%) rotate(-6deg)}60%{transform:translateX(9%) rotate(6deg)}}\n.fp-pw{text-align:center;font:600 calc(14px*var(--sc,1))/1.3 var(--ff);color:var(--tx);min-height:1.3em;margin-top:calc(4px*var(--sc,1))}\n.fp-pw .pwh{font-weight:500;color:var(--mt)}\n.fp-pw.pop{animation:fpPillWord 220ms var(--ease-out)}\n@keyframes fpPillWord{from{opacity:0;transform:translateY(4px);filter:blur(2px)}}\n.fp-pill+.fp-pw+.fp-rlab,.fp-pill+.fp-rlab{margin-top:6px}\n@media (prefers-reduced-motion:reduce){.fp-pill .pkw{transition:transform 200ms ease}.fp-pill .pf{transform:none}.fp-pill.drag .pk{transform:none}.fp-pill .pkb.pop,.fp-pill.idle:not(.drag) .pkb,.fp-pill .pk.ring::after{animation:none}.fp-pw.pop{animation:fpFadeOnly 200ms ease}}\n.fp-faces.notext .fp-fc{gap:0;padding-top:12px;padding-bottom:12px}\n.fp-faces.bare .fp-fc,.fp:is(.opt-shadow,.opt-glass,.opt-soft,.opt-outline) .fp-faces.bare .fp-fc{background:none !important;box-shadow:none !important;border-color:transparent !important;padding:6px 0 4px;-webkit-backdrop-filter:none;backdrop-filter:none}\n.fp-faces.bare .fc{width:clamp(38px,12.5cqw,60px)}\n.fp-faces.bare .fp-fc:is(.on,.sel) .fc{transform:scale(1.16)}\n.fp-faces.bare:has(.sel) .fp-fc:not(.sel) .fc{filter:grayscale(.55);opacity:.6}\n.fp-faces.bare .fp-fc:is(.on,.sel) .fl{color:var(--p);font-weight:600}\n\n/* ---- 3D-Ladeanimationen (1em = ein Zehntel der Gr\u00f6\u00dfe) ---- */\n.l3{position:relative;width:100%;height:100%;display:grid;place-items:center;perspective:28em;--pl:color-mix(in srgb,var(--p) 55%,#fff);--pd:color-mix(in srgb,var(--p) 70%,#000)}\n.l3 *{box-sizing:border-box}\n.l3sh{position:absolute;left:50%;bottom:.4em;width:4.4em;height:.7em;margin-left:-2.2em;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--p) 35%,transparent),transparent);animation:l3sh 3.2s ease-in-out infinite}\n@keyframes l3sh{50%{transform:scale(.8);opacity:.6}}\n/* W\u00fcrfel: dreht sich in Vierteln, Fl\u00e4chen aus Glas */\n.l3-cube .c3{position:relative;width:3.6em;height:3.6em;transform-style:preserve-3d;animation:l3cube 3.2s infinite;margin-bottom:.8em}\n.l3-cube i{position:absolute;inset:0;border-radius:.45em;background:linear-gradient(140deg,color-mix(in srgb,var(--p) 55%,#fff),var(--p));box-shadow:inset 0 0 0 .06em rgba(255,255,255,.45),inset 0 0 1.4em rgba(255,255,255,.25);opacity:.93}\n.l3-cube .f1{transform:translateZ(1.8em)}.l3-cube .f2{transform:rotateY(180deg) translateZ(1.8em)}\n.l3-cube .f3{transform:rotateY(90deg) translateZ(1.8em);filter:brightness(.82)}.l3-cube .f4{transform:rotateY(-90deg) translateZ(1.8em);filter:brightness(.82)}\n.l3-cube .f5{transform:rotateX(90deg) translateZ(1.8em);filter:brightness(1.12)}.l3-cube .f6{transform:rotateX(-90deg) translateZ(1.8em);filter:brightness(.7)}\n@keyframes l3cube{0%{transform:translateY(0) rotateX(-24deg) rotateY(45deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}25%{transform:translateY(-.5em) rotateX(-24deg) rotateY(135deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}50%{transform:translateY(0) rotateX(-24deg) rotateY(225deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}75%{transform:translateY(-.5em) rotateX(-24deg) rotateY(315deg);animation-timing-function:cubic-bezier(.65,0,.35,1)}100%{transform:translateY(0) rotateX(-24deg) rotateY(405deg)}}\n/* Orbit: leuchtender Kern, drei geneigte Bahnen mit Teilchen */\n.l3-orbit .o3{position:relative;width:7em;height:7em;transform-style:preserve-3d;animation:l3turn 14s linear infinite}\n.l3-orbit .core{position:absolute;inset:2.5em;border-radius:50%;background:radial-gradient(circle at 34% 30%,color-mix(in srgb,var(--p) 25%,#fff),var(--p) 58%,color-mix(in srgb,var(--p) 65%,#000));box-shadow:0 0 1.6em color-mix(in srgb,var(--p) 55%,transparent);animation:l3core 2.4s ease-in-out infinite}\n.l3-orbit i{position:absolute;inset:0;border-radius:50%;border:.09em solid color-mix(in srgb,var(--p) 40%,transparent);transform-style:preserve-3d}\n.l3-orbit .r1{transform:rotateZ(0deg) rotateX(72deg)}.l3-orbit .r2{transform:rotateZ(60deg) rotateX(72deg)}.l3-orbit .r3{transform:rotateZ(120deg) rotateX(72deg)}\n.l3-orbit u{position:absolute;inset:0;border-radius:50%;animation:l3spin 1.8s linear infinite}\n.l3-orbit .r2 u{animation-duration:2.3s;animation-direction:reverse}.l3-orbit .r3 u{animation-duration:2.9s}\n.l3-orbit u::before{content:'';position:absolute;top:-.32em;left:50%;width:.64em;height:.64em;margin-left:-.32em;border-radius:50%;background:var(--p);box-shadow:0 0 .8em var(--p)}\n@keyframes l3spin{to{transform:rotate(360deg)}}\n@keyframes l3turn{from{transform:rotateZ(0)}to{transform:rotateZ(360deg)}}\n@keyframes l3core{50%{transform:scale(1.08)}}\n/* Globus: Drahtgitter-Kugel dreht sich */\n.l3-globe .g3{position:relative;width:6.2em;height:6.2em;transform-style:preserve-3d;animation:l3globe 7s linear infinite;margin-bottom:.6em}\n.l3-globe i{position:absolute;inset:0;border-radius:50%;border:.08em solid color-mix(in srgb,var(--p) 75%,transparent);transform:rotateY(calc(var(--a) * 30deg))}\n.l3-globe s{position:absolute;left:50%;top:50%;width:calc(6.2em * var(--r));height:calc(6.2em * var(--r));border-radius:50%;border:.08em solid color-mix(in srgb,var(--p) 45%,transparent);transform:translate(-50%,-50%) rotateX(90deg) translateZ(var(--z))}\n.l3-globe b{position:absolute;top:50%;left:50%;width:.7em;height:.7em;margin:-.35em;border-radius:50%;background:var(--p);box-shadow:0 0 1em var(--p);transform:translateZ(3.1em)}\n@keyframes l3globe{from{transform:rotateX(-16deg) rotateY(0)}to{transform:rotateX(-16deg) rotateY(360deg)}}\n/* Helix: Doppelstrang wie DNA */\n.l3-helix .h3{position:relative;width:1em;height:7em;transform-style:preserve-3d;animation:l3helix 4s linear infinite}\n.l3-helix i{position:absolute;left:0;right:0;top:calc(var(--i) * .5em);height:.5em;transform-style:preserve-3d;transform:rotateY(calc(var(--i) * 26deg))}\n.l3-helix i::before{content:'';position:absolute;left:50%;top:.2em;width:3.4em;height:.07em;margin-left:-1.7em;background:color-mix(in srgb,var(--p) 30%,transparent)}\n.l3-helix b{position:absolute;left:50%;top:0;width:.5em;height:.5em;margin-left:-.25em;border-radius:50%;background:var(--p);transform:translateX(-1.7em)}\n.l3-helix b+b{background:var(--pl);transform:translateX(1.7em)}\n@keyframes l3helix{from{transform:rotateX(8deg) rotateY(0)}to{transform:rotateX(8deg) rotateY(360deg)}}\n/* Karten: drei Karten drehen sich nacheinander um */\n.l3-flip .fl3{position:relative;width:4.2em;height:5.4em;transform-style:preserve-3d;transform:rotateX(14deg) rotateZ(-4deg);margin-bottom:.8em}\n.l3-flip i{position:absolute;inset:0;border-radius:.6em;background:linear-gradient(150deg,color-mix(in srgb,var(--p) 50%,#fff),var(--p));box-shadow:inset 0 0 0 .06em rgba(255,255,255,.4),0 .8em 1.6em -.6em color-mix(in srgb,var(--p) 70%,transparent);transform:translateX(calc((var(--k) - 1) * 1.1em)) translateZ(calc(var(--k) * .3em));animation:l3flip 3s cubic-bezier(.65,0,.35,1) infinite;animation-delay:calc(var(--k) * .22s)}\n@keyframes l3flip{0%,15%{transform:translateX(calc((var(--k) - 1) * 1.1em)) translateZ(calc(var(--k) * .3em)) rotateY(0)}55%,70%{transform:translateX(calc((var(--k) - 1) * 1.1em)) translateZ(calc(var(--k) * .3em + 1em)) rotateY(180deg)}100%{transform:translateX(calc((var(--k) - 1) * 1.1em)) translateZ(calc(var(--k) * .3em)) rotateY(360deg)}}\n/* Ebenen: drei schwebende Schichten in Isometrie */\n.l3-stack .s3{position:relative;width:4.4em;height:4.4em;transform-style:preserve-3d;transform:rotateX(58deg) rotateZ(45deg)}\n.l3-stack i{position:absolute;inset:0;border-radius:.7em;background:linear-gradient(135deg,color-mix(in srgb,var(--p) calc(45% + var(--k) * 25%),#fff),var(--p));box-shadow:inset 0 0 0 .07em rgba(255,255,255,.4),0 0 2em -.4em color-mix(in srgb,var(--p) 60%,transparent);opacity:calc(.55 + var(--k) * .2);transform:translateZ(calc(var(--k) * 1em));animation:l3stack 2.4s ease-in-out infinite;animation-delay:calc(var(--k) * -.25s)}\n@keyframes l3stack{50%{transform:translateZ(calc(var(--k) * 1.7em))}}\n@media (prefers-reduced-motion:reduce){.l3 *,.l3sh{animation-play-state:paused !important}}\n\n/* ---- Hinweis-Pfeil ---- */\n.fp-b[data-type=arrow]{height:0;margin:0 !important;padding:0 !important;z-index:7}\n.fp-arw{position:absolute;left:50%;top:0;display:flex;flex-direction:column;align-items:center;gap:var(--atg,2px);transform:translate(calc(-50% + var(--ax,0px)),var(--ay,0px));color:var(--ac,var(--p));pointer-events:none;width:max-content;max-width:min(280px,80vw)}\n.fp-arw .at{font:600 calc(15px*var(--sc,1))/1.15 var(--ff);text-align:center;white-space:pre-line;max-width:var(--atw,none);transform:translate(var(--atx,0px),var(--aty,0px)) rotate(var(--atr,0deg))}\n.fp-arw .at.bg{padding:.4em .7em;border-radius:.6em}\n/* Text links/rechts: h\u00e4ngt am Pfeil, ohne ihn zu verschieben */\n.fp-arw:is(.t-left,.t-right) .at{position:absolute;top:50%;width:max-content;max-width:var(--atw,150px);transform:translate(var(--atx,0px),calc(-50% + var(--aty,0px))) rotate(var(--atr,0deg))}\n.fp-arw.t-left .at{right:calc(100% + var(--atg,6px));text-align:right}\n.fp-arw.t-right .at{left:calc(100% + var(--atg,6px));text-align:left}\n.fp-arw .at.hand{font:700 calc(var(--asz,90px) * .27 + 4px)/1 'Caveat',cursive}\n.fp-arw:not([style*=\"--atr:\"]) .at.hand{--atr:-4deg}\n.fp-arw .ar{display:block;line-height:0}\n.fp-arw svg{display:block;overflow:visible}\n.fp-arw path{fill:none;stroke:currentColor;stroke-width:var(--alw,4.2);stroke-linecap:round;stroke-linejoin:round}\n.fp-arw path.ah.f{fill:currentColor}\n/* Abheben auf Bildern und bunten Fl\u00e4chen */\n.fp-arw.li-light :is(svg,.at:not(.bg)){filter:drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 3px #fff)}\n.fp-arw.li-dark :is(svg,.at:not(.bg)){filter:drop-shadow(0 0 1.5px rgba(0,0,0,.75)) drop-shadow(0 0 4px rgba(0,0,0,.6))}\n.fp-arw.li-shadow :is(svg,.at){filter:drop-shadow(0 3px 5px rgba(0,0,0,.28))}\n.fp-arw.a-bounce svg{animation:fpArwB 1.5s ease-in-out infinite}\n.fp-arw.a-wiggle svg{animation:fpArwW 1.8s ease-in-out infinite;transform-origin:30% 10%}\n@keyframes fpArwB{50%{transform:translateY(7%)}}\n@keyframes fpArwW{25%{transform:rotate(-5deg)}75%{transform:rotate(5deg)}}\n.fp:not(.is-edit) .fp-arw.a-draw.ds .ap{animation:fpFadeOnly 500ms ease 350ms both}\n.fp:not(.is-edit) .fp-arw.a-draw:not(.ds) .ap{stroke-dasharray:1;stroke-dashoffset:1;animation:fpArwD 700ms var(--ease-out) 350ms forwards}\n.fp:not(.is-edit) .fp-arw.a-draw .ah{stroke-dasharray:1;stroke-dashoffset:1;animation:fpArwD 260ms var(--ease-out) 1000ms forwards}\n.fp:not(.is-edit) .fp-arw.a-draw .at{animation:fpFadeOnly 400ms ease 200ms both}\n@keyframes fpArwD{to{stroke-dashoffset:0}}\n.fp.is-edit .fp-b[data-type=arrow] .fp-arw{pointer-events:auto;cursor:move;touch-action:none}\n.fp.is-edit .fp-b[data-type=arrow] .fp-arw .at{pointer-events:auto;cursor:grab;touch-action:none}\n@media (prefers-reduced-motion:reduce){.fp-arw svg{animation:none !important}.fp:not(.is-edit) .fp-arw.a-draw :is(.ap,.ah){animation:none;stroke-dashoffset:0}}\n\n/* Auswahl: Ausrichtung und St\u00e4rke von Titel/Untertitel der Antworten */\n.fp-opts.ta-c .fp-opt .lbl,.fp-opts.ta-c.image .fp-opt .lbl{text-align:center}\n.fp-opts.ta-l .fp-opt,.fp-opts.ta-l .fp-opt .lbl{text-align:left}\n.fp-opts.ta-l.grid .fp-opt,.fp-opts.ta-l.grid3 .fp-opt{align-items:flex-start}\n.fp-opts.ofw .fp-opt .lbl{font-weight:var(--ofw)}\n.fp-opts.osfw .fp-opt .sub{font-weight:var(--osfw)}\n/* Kontakt-Knopf: wei\u00df mit dezentem Schatten, WhatsApp-Gr\u00fcn oder Markenfarbe; links oder rechts */\n.fp-fabw.left{justify-content:flex-start}\n.fp-fabw.left .fp-fabm{right:auto;left:0;align-items:flex-start;transform-origin:0 100%}\n.fp-fabw.fs-white .fp-fabb{background:#fff;color:#25d366;box-shadow:0 8px 24px -10px rgba(0,0,0,.28),0 1px 3px rgba(0,0,0,.08),0 0 0 1px rgba(0,0,0,.04)}\n.fp-fabw.fs-white .fp-fabb:has(svg:not(.wa)){color:var(--p)}\n.fp-fabw.fs-green .fp-fabb{background:#25d366;color:#fff;box-shadow:0 10px 26px -8px rgba(37,211,102,.55),0 2px 6px rgba(0,0,0,.12)}\n.fp-fabb svg.wa{width:28px;height:28px}\n.fp-fabo svg.wa{color:#25d366}\n.fp-fabw.sm .fp-fabb{width:48px;height:48px}\n.fp-fabw.sm .fp-fabb svg{width:22px;height:22px}\n.fp-fab{animation:fpFabIn 320ms var(--ease-out) 600ms both}\n@keyframes fpFabIn{from{opacity:0;transform:translateY(10px) scale(.92)}}\n@media (hover:hover) and (pointer:fine){.fp-fabb{transition:transform 200ms var(--ease-out),box-shadow 200ms ease}.fp-fabb:hover{transform:translateY(-2px)}}\n@media (prefers-reduced-motion:reduce){.fp-fab{animation-name:fpFade}}\n.fp-btn svg.wa{width:20px;height:20px}\n\n/* Termin: Monatskalender + Uhrzeiten (Calendly-Stil). Alles \u00fcber Variablen gestaltbar:\n   --ca Akzent, --cat Text auf Akzent, --cbg Karte, --ctx Text, --cr Rundung der Karte, --cdr Form der Tage, --csr Form der Uhrzeiten, --scol Spalten */\n.fp-cal{--ca:var(--p);--cat:var(--pt);--ctx:var(--tx);--cdr:50%;--csr:12px;display:grid;gap:10px;padding:14px;border-radius:var(--cr,calc(var(--r,14px) + 4px));background:var(--cbg,var(--bg));color:var(--ctx);text-align:left}\n.fp-cal.cc-card{box-shadow:0 0 0 1px color-mix(in srgb,var(--ctx) 9%,transparent),0 8px 24px -14px rgba(0,0,0,.18)}\n.fp-cal.cc-shadow{box-shadow:0 18px 40px -16px rgba(0,0,0,.28),0 2px 6px rgba(0,0,0,.06)}\n.fp-cal.cc-flat{padding:0;background:var(--cbg,transparent)}\n.fp-cal.cc-flat[style*=\"--cbg\"]{padding:14px}\n.fp-cal.cs-rounded{--cdr:12px}\n.fp-cal.cs-square{--cdr:6px;--csr:6px}\n.fp-cal.cs-pill{--csr:99px}\n.fp-calm{display:flex;flex-wrap:wrap;gap:6px}\n.fp-calm span{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:color-mix(in srgb,var(--ca) 8%,transparent);color:color-mix(in srgb,var(--ctx) 72%,transparent);font:500 12.5px var(--ff)}\n.fp-calm svg{width:14px;height:14px;color:var(--ca)}\n.fp-calh{display:flex;align-items:center;justify-content:space-between;padding:2px 2px 0}\n.fp-calh b{font:650 calc(16px*var(--sc,1)) var(--hf);color:var(--ctx);text-transform:capitalize;letter-spacing:-.01em}\n.fp-calh div{display:flex;gap:4px}\n.fp-calh .cn{appearance:none;width:34px;height:34px;border-radius:var(--cdr);border:0;background:color-mix(in srgb,var(--ca) 10%,transparent);color:var(--ca);display:grid;place-items:center;cursor:pointer;touch-action:manipulation;transition:transform 160ms var(--ease-out),background-color 150ms ease,opacity 150ms ease}\n.fp-calh .cn svg{width:17px;height:17px}\n.fp-calh .cn:active{transform:scale(.92)}\n.fp-calh .cn:disabled{background:none;color:var(--ctx);opacity:.3;cursor:default}\n.fp-calw,.fp-calg{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));justify-items:center}\n.fp-calw span{font:600 11px var(--ff);letter-spacing:.06em;text-transform:uppercase;color:color-mix(in srgb,var(--ctx) 55%,transparent);padding:2px 0}\n.fp-calg{row-gap:4px}\n.fp-calg .cd{position:relative;width:100%;max-width:44px;aspect-ratio:1;border-radius:var(--cdr);display:grid;place-items:center;font:500 calc(15px*var(--sc,1)) var(--ff);color:var(--ctx);opacity:.35}\n.fp-calg button.cd{appearance:none;border:0;opacity:1;cursor:pointer;color:var(--ca);font-weight:700;background:color-mix(in srgb,var(--ca) 11%,transparent);touch-action:manipulation;transition:transform 160ms var(--ease-out),background-color 150ms ease,color 150ms ease,box-shadow 200ms ease}\n.fp-cal.cd-outline .fp-calg button.cd{background:none;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--ca) 45%,transparent)}\n.fp-cal.cd-plain .fp-calg button.cd{background:none}\n.fp-cal.cd-solid .fp-calg button.cd{background:color-mix(in srgb,var(--ca) 22%,var(--cbg,var(--bg)));color:color-mix(in srgb,var(--ca) 80%,var(--ctx))}\n.fp-cal.dsh .fp-calg button.cd:not(.sel){background:var(--cbg,var(--bg));box-shadow:0 4px 12px -4px rgba(0,0,0,.16),0 0 0 1px color-mix(in srgb,var(--ctx) 6%,transparent)}\n.fp-calg button.cd:active{transform:scale(.92)}\n@media (hover:hover) and (pointer:fine){.fp-calg button.cd:not(.sel):hover{background:color-mix(in srgb,var(--ca) 18%,transparent)}.fp-calh .cn:not(:disabled):hover{background:color-mix(in srgb,var(--ca) 16%,transparent)}}\n.fp-cal[class] .fp-calg button.cd.sel{background:var(--ca);color:var(--cat);box-shadow:0 6px 16px -6px color-mix(in srgb,var(--ca) 70%,transparent)}\n.fp-cal.nosh[class] .fp-calg button.cd.sel,.fp-cal.nosh[class] .fp-slots2 .fp-slot.sel{box-shadow:none}\n.fp-calg .cd.td::after{content:'';position:absolute;bottom:5px;left:50%;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:currentColor}\n.fp-calg.in-n{animation:fpCalN 240ms var(--ease-out)}\n.fp-calg.in-p{animation:fpCalP 240ms var(--ease-out)}\n@keyframes fpCalN{from{opacity:0;transform:translateX(14px)}}\n@keyframes fpCalP{from{opacity:0;transform:translateX(-14px)}}\n.fp-calt{display:grid;gap:10px;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--ctx) 8%,transparent)}\n.fp-calth{margin:0;font:600 14px var(--ff);color:var(--ctx)}\n.fp-slots2{display:grid;grid-template-columns:repeat(var(--scol,3),minmax(0,1fr));gap:8px}\n.fp-slots2 .fp-slot{padding:12px 0;border-radius:var(--csr);border:1.5px solid color-mix(in srgb,var(--ca) 35%,transparent);background:var(--cbg,var(--bg));color:var(--ca);font:650 14.5px var(--ff);cursor:pointer;touch-action:manipulation;transition:transform 160ms var(--ease-out),background-color 150ms ease,color 150ms ease,border-color 150ms ease,box-shadow 200ms ease}\n.fp-cal.ss-tint .fp-slots2 .fp-slot{border-color:transparent;background:color-mix(in srgb,var(--ca) 10%,transparent)}\n.fp-cal.ss-shadow .fp-slots2 .fp-slot{border-color:transparent;box-shadow:0 4px 12px -4px rgba(0,0,0,.16),0 0 0 1px color-mix(in srgb,var(--ctx) 6%,transparent)}\n.fp-slots2 .fp-slot:active{transform:scale(.96)}\n@media (hover:hover) and (pointer:fine){.fp-slots2 .fp-slot:not(.sel):hover{border-color:var(--ca);background:color-mix(in srgb,var(--ca) 8%,var(--cbg,var(--bg)))}}\n.fp-cal[class] .fp-slots2 .fp-slot.sel{background:var(--ca);border-color:var(--ca);color:var(--cat);box-shadow:0 6px 16px -8px color-mix(in srgb,var(--ca) 70%,transparent)}\n.fp-calt.in .fp-slot{animation:fpUp 260ms var(--ease-out) both;animation-delay:calc(var(--k,0) * 28ms)}\n.fp-calt.in .fp-calth{animation:fpFade 200ms ease both}\n.fp-calhint{margin:2px 0 0;padding-top:10px;border-top:1px solid color-mix(in srgb,var(--ctx) 8%,transparent);font-size:13px;color:color-mix(in srgb,var(--ctx) 60%,transparent);text-align:center}\n.fp-calok{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:var(--csr);background:color-mix(in srgb,var(--ca) 9%,transparent);color:var(--ctx);font:600 13.5px var(--ff);animation:fpFade 200ms ease}\n.fp-calok svg{width:18px;height:18px;flex:none;stroke:var(--ca)}\n.fp-err .fp-cal{box-shadow:0 0 0 1.5px #ef4444}\n.fp.is-edit .fp-cal *{animation:none !important}\n@media (prefers-reduced-motion:reduce){.fp-calg.in-n,.fp-calg.in-p,.fp-calt.in .fp-slot{animation-name:fpFade}}\n\n/* Innere Gestaltung pro Element (Stil-Tab \u201eElemente im Block\u201c) */\n.fp-b.ix-line :is(.fp-opt,.fp-sopt,.fp-emo button,.fp-nps button,.fp-fc,.fp-in,.fp-day,.fp-slot,.fp-up,.fp-sig,.fp-faq details,.fp-testi,.fp-person,.fp-seal,.fp-sum,.fp-recap,.fp-cd div,.fp-cb .box,.fp-tl li,.fp-cal){border-style:solid !important;border-width:var(--ibw,1.5px) !important;border-color:var(--iline,color-mix(in srgb,var(--tx) 14%,transparent)) !important}\n.fp-b.ix-line :is(.fp-opt.sel,.fp-sopt.sel,.fp-day.sel,.fp-slot.sel,.fp-fc.sel,.fp-fc.on,.fp-emo button.on,.fp-nps button.on),.fp-b.ix-line .fp-in:focus{border-color:var(--p) !important}\n.fp-b.ix-sh-none :is(.fp-opt,.fp-sopt,.fp-emo button,.fp-nps button,.fp-fc,.fp-in,.fp-day,.fp-slot,.fp-up,.fp-sig,.fp-faq details,.fp-testi,.fp-person,.fp-seal,.fp-sum,.fp-recap,.fp-cd div,.fp-cb .box,.fp-tl li,.fp-cal){box-shadow:none !important}\n.fp-b.ix-sh-sm :is(.fp-opt,.fp-sopt,.fp-emo button,.fp-nps button,.fp-fc,.fp-in,.fp-day,.fp-slot,.fp-up,.fp-sig,.fp-faq details,.fp-testi,.fp-person,.fp-seal,.fp-sum,.fp-recap,.fp-cd div,.fp-cb .box,.fp-tl li,.fp-cal){box-shadow:0 1px 2px rgba(0,0,0,.06),0 2px 6px -2px rgba(0,0,0,.08) !important}\n.fp-b.ix-sh-md :is(.fp-opt,.fp-sopt,.fp-emo button,.fp-nps button,.fp-fc,.fp-in,.fp-day,.fp-slot,.fp-up,.fp-sig,.fp-faq details,.fp-testi,.fp-person,.fp-seal,.fp-sum,.fp-recap,.fp-cd div,.fp-cb .box,.fp-tl li,.fp-cal){box-shadow:0 2px 4px rgba(0,0,0,.04),0 8px 20px -8px rgba(0,0,0,.18) !important}\n.fp-b.ix-sh-lg :is(.fp-opt,.fp-sopt,.fp-emo button,.fp-nps button,.fp-fc,.fp-in,.fp-day,.fp-slot,.fp-up,.fp-sig,.fp-faq details,.fp-testi,.fp-person,.fp-seal,.fp-sum,.fp-recap,.fp-cd div,.fp-cb .box,.fp-tl li,.fp-cal){box-shadow:0 4px 8px rgba(0,0,0,.04),0 18px 38px -14px rgba(0,0,0,.28) !important}\n.fp-b.ix-sh-glow :is(.fp-opt.sel,.fp-sopt.sel,.fp-day.sel,.fp-slot.sel,.fp-fc.sel,.fp-fc.on,.fp-emo button.on,.fp-nps button.on){box-shadow:0 8px 22px -8px color-mix(in srgb,var(--p) 65%,transparent) !important}\n.fp-b.ix-rad :is(.fp-day,.fp-slot,.fp-cd div,.fp-opt .ico,.fp-up,.fp-sig,.fp-sum,.fp-recap,.fp-testi,.fp-person,.fp-seal){border-radius:var(--r) !important}\n.fp-b.ix-gap :is(.fp-opts,.fp-scale,.fp-emo,.fp-nps,.fp-faces,.fp-faq,.fp-slots,.fp-slots2,.fp-days,.fp-list,.fp-stars,.fp-cd,.fp-tl){gap:var(--igap) !important}\n.fp-b.ix-inbg .fp-in{background:var(--inbg) !important}\n.fp-b.nochk .fp-opt .chk{display:none}\n.fp-b.oic-sm .fp-opt .ico{width:30px;height:30px;font-size:17px}.fp-b.oic-sm .fp-opt .ico svg{width:17px;height:17px}\n.fp-b.oic-lg .fp-opt .ico{width:50px;height:50px;font-size:27px;border-radius:14px}.fp-b.oic-lg .fp-opt .ico svg{width:26px;height:26px}\n.fp-b.oic-none .fp-opt .ico{display:none}\n.fp-b.li-solid .fp-list .fp-li{background:var(--p);color:var(--pt)}.fp-b.li-solid .fp-list .fp-li svg{stroke:var(--pt)}\n.fp-b.li-plain .fp-list .fp-li{background:none}\n.fp-b.li-ring .fp-list .fp-li{background:none;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--p) 55%,transparent)}\n.fp-b.ix-surf :is(.fp-opt:not(.sel) .chk,.fp-opt:not(.sel) .ico){background:color-mix(in srgb,var(--tx) 7%,transparent)}\n.fp-b.ix-surf .fp-opt.sel .chk{background:var(--p)}\n\n/* Textfarbe aus dem Stil-Tab gilt auch f\u00fcr Elemente mit eigener Schriftfarbe */\n.fp-b.uc :is(.fp-badge,.fp-btn,.fp-sum.compact b,.fp-progl){color:var(--uc)}\n\n/* Eigener Schatten (Farbe, Unsch\u00e4rfe, Ausweitung, Versatz) */\n.fp-b.ix-sh-custom :is(.fp-opt,.fp-sopt,.fp-emo button,.fp-nps button,.fp-fc,.fp-in,.fp-day,.fp-slot,.fp-up,.fp-sig,.fp-faq details,.fp-testi,.fp-person,.fp-seal,.fp-sum,.fp-recap,.fp-cd div,.fp-cb .box,.fp-tl li,.fp-cal){box-shadow:var(--ishd) !important}\n/* Eingabefelder: Schnell-Stile pro Element */\n.fp-b.ins-card .fp-in{background:var(--inbg,var(--bg)) !important;border-color:transparent !important;box-shadow:0 1px 2px rgba(0,0,0,.05),0 6px 18px -8px rgba(0,0,0,.16)}\n.fp-b.ins-outline .fp-in{background:transparent;border:1.5px solid color-mix(in srgb,var(--tx) 16%,transparent)}\n.fp-b.ins-filled .fp-in{background:var(--sf);border-color:transparent}\n.fp-b.ins-soft .fp-in{background:var(--sf);border-color:transparent;box-shadow:inset 3px 3px 7px color-mix(in srgb,var(--tx) 10%,transparent),inset -3px -3px 7px rgba(255,255,255,.9)}\n.fp-b.ins-glass .fp-in{background:color-mix(in srgb,var(--bg) 55%,transparent);border:1px solid rgba(255,255,255,.6);-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);box-shadow:0 8px 24px -12px rgba(0,0,0,.2)}\n.fp-b.ins-line .fp-in{border-width:0 0 2px;border-radius:0;background:transparent;padding-left:2px;padding-right:2px;box-shadow:none}\n.fp-b.ins-line .fp-iw .ii{left:2px}.fp-b.ins-line .fp-iw .ii+.fp-in{padding-left:30px}\n.fp-b:is(.ins-card,.ins-outline,.ins-filled,.ins-soft,.ins-glass,.ins-line) .fp-in:focus{border-color:var(--p)}\n.fp-iw .ii .ie{font-size:18px;line-height:1;font-style:normal;filter:saturate(1.05)}\n/* Einwilligung: Links darin sind klickbar und unterstrichen */\n.fp-cb a{color:inherit;text-decoration:underline;text-underline-offset:2px;font-weight:600}\n.fp-cb:focus-visible{outline:2px solid var(--p);outline-offset:4px;border-radius:6px}\n/* Bildkarten kompakt: 3 oder 4 pro Reihe */\n.fp-opts.image.c3,.fp-opts.image.c4{gap:8px}\n.fp-opts.image.c3{grid-template-columns:repeat(3,minmax(0,1fr))}\n.fp-opts.image.c4{grid-template-columns:repeat(4,minmax(0,1fr))}\n.fp-opts.image:is(.c3,.c4) .fp-opt .lbl{padding:7px 8px 9px;font-size:calc(12.5px*var(--sc,1));line-height:1.25}\n.fp-opts.image:is(.c3,.c4) .fp-opt .sub{font-size:11px}\n.fp-opts.image:is(.c3,.c4) .fp-opt .pr{font-size:11px}\n.fp-opts.image:is(.c3,.c4) .fp-opt .chk{width:18px;height:18px;top:6px;right:6px}\n.fp-opts.image.c4 .fp-opt .sub{display:none}\n/* Lupe auf der Bildkarte */\n.fp-opt .im{position:relative}\n.fp-opt .zm{position:absolute;left:6px;bottom:6px;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:rgba(17,17,20,.55);color:#fff;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);cursor:zoom-in;transition:transform 160ms var(--ease-out),background-color 150ms ease}\n.fp-opt .zm svg{width:15px;height:15px}\n.fp-opt .zm:active{transform:scale(.9)}\n@media (hover:hover) and (pointer:fine){.fp-opt .zm:hover{background:rgba(17,17,20,.75)}}\n.fp-opts.image.c4 .fp-opt .zm{width:24px;height:24px;left:4px;bottom:4px}\n.fp.is-edit .fp-opt .zm{pointer-events:none}\n/* Lightbox */\n.fp-lb{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:16px;animation:fpFade 200ms ease}\n.fp-lb.out{opacity:0;transition:opacity 180ms ease}\n.fp-lb .lbbg{position:absolute;inset:0;background:rgba(10,10,14,.78);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}\n.fp-lb .lbc{position:relative;width:min(560px,100%);max-height:100%;display:grid;gap:12px;animation:fpLbIn 240ms var(--ease-out)}\n@keyframes fpLbIn{from{opacity:0;transform:scale(.96)}}\n.fp-lb .lbi{border-radius:18px;overflow:hidden;background:#111;aspect-ratio:1;max-height:70vh}\n.fp-lb .lbi img{width:100%;height:100%;object-fit:cover;display:block}\n.fp-lb .lbi.in-n{animation:fpCalN 220ms var(--ease-out)}\n.fp-lb .lbi.in-p{animation:fpCalP 220ms var(--ease-out)}\n.fp-lb .lbt{display:flex;align-items:center;gap:12px;padding:12px 12px 12px 16px;border-radius:16px;background:var(--bg);color:var(--tx)}\n.fp-lb .lbt > div{flex:1;min-width:0;display:grid;gap:2px}\n.fp-lb .lbt b{font:650 15px var(--ff)}\n.fp-lb .lbt span{font-size:13px;color:var(--mt)}\n.fp-lb .lbt .pr{color:var(--p);font-weight:650}\n.fp-lb .lbs{appearance:none;border:0;display:inline-flex;align-items:center;gap:6px;padding:11px 16px;border-radius:12px;background:var(--p);color:var(--pt);font:650 14px var(--ff);cursor:pointer;flex:none;transition:transform 160ms var(--ease-out)}\n.fp-lb .lbs svg{width:16px;height:16px;stroke:currentColor}\n.fp-lb .lbs.on{background:color-mix(in srgb,var(--p) 14%,var(--bg));color:var(--p)}\n.fp-lb .lbs:active{transform:scale(.97)}\n.fp-lb .lbx{position:absolute;top:10px;right:10px;z-index:2;width:36px;height:36px;border-radius:50%;border:0;display:grid;place-items:center;background:rgba(17,17,20,.55);color:#fff;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);transition:transform 160ms var(--ease-out)}\n.fp-lb .lbx svg{width:18px;height:18px}\n.fp-lb .lbn{position:absolute;top:calc(35vh - 20px);top:min(calc(35vh - 20px),calc(50% - 60px));width:40px;height:40px;border-radius:50%;border:0;display:grid;place-items:center;background:rgba(255,255,255,.92);color:#111;cursor:pointer;box-shadow:0 6px 18px -6px rgba(0,0,0,.4);transition:transform 160ms var(--ease-out)}\n.fp-lb .lbn svg{width:20px;height:20px}\n.fp-lb .lbn.p{left:10px}\n.fp-lb .lbn.n{right:10px}\n.fp-lb .lbn.n svg{transform:rotate(180deg)}\n.fp-lb :is(.lbn,.lbx):active{transform:scale(.92)}\n.fp-lb .lbd{position:absolute;top:12px;left:12px;padding:4px 10px;border-radius:99px;background:rgba(17,17,20,.55);color:#fff;font:600 12px var(--ff)}\n@media (prefers-reduced-motion:reduce){.fp-lb .lbc,.fp-lb .lbi.in-n,.fp-lb .lbi.in-p{animation-name:fpFade}}\n\n/* Box: Rahmen um mehrere Elemente \u2013 Stil-Vorlagen, alles \u00fcber den Stil-Tab \u00fcberschreibbar */\n.fp-b.fp-box{padding:22px 20px;border-radius:18px}\n.fp-box > .fp-boxin > .fp-b:last-child{margin-bottom:0 !important}\n.fp-box > .fp-boxin > .fp-b:first-child{margin-top:0}\n.fp-b.bx-card{background:var(--bg);box-shadow:0 0 0 1px color-mix(in srgb,var(--tx) 8%,transparent),0 10px 30px -14px rgba(0,0,0,.18)}\n.fp-b.bx-sand{background:color-mix(in srgb,#efe6d8 55%,var(--bg));box-shadow:inset 0 0 0 1px color-mix(in srgb,#cdbfa8 55%,transparent)}\n.fp-b.bx-tint{background:color-mix(in srgb,var(--p) 8%,var(--bg))}\n.fp-b.bx-outline{box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--tx) 14%,transparent)}\n.fp-b.bx-glass{background:color-mix(in srgb,var(--bg) 55%,transparent);-webkit-backdrop-filter:blur(16px) saturate(160%);backdrop-filter:blur(16px) saturate(160%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.6),0 12px 32px -16px rgba(0,0,0,.25)}\n.fp-b.bx-soft{background:var(--sf);box-shadow:-6px -6px 14px rgba(255,255,255,.9),8px 8px 18px color-mix(in srgb,var(--tx) 12%,transparent)}\n.fp-b.bx-solid{background:var(--p);--tx:var(--pt);--mt:color-mix(in srgb,var(--pt) 78%,transparent);color:var(--pt)}\n.fp-b.bx-solid .fp-btn{--p:var(--pt);--pt:var(--bgp,#111)}\n.fp-b.bx-plain{padding:0;border-radius:0}\n.fp-boxph{display:block;padding:14px;border:1.5px dashed color-mix(in srgb,var(--tx) 18%,transparent);border-radius:12px;font-size:13px;color:var(--mt);text-align:center}\n/* Umriss der Box im Editor nur beim \u00dcberfahren, ausgew\u00e4hlt gilt der normale Rahmen */\n@media (hover:hover) and (pointer:fine){.fp.is-edit .fp-b.fp-box:hover:not(.sel):not(:has(.fp-b:hover)){outline:1px dashed color-mix(in srgb,var(--tx) 24%,transparent);outline-offset:2px}}\n/* Social-Media-Leiste */\n.fp-soc{display:flex;flex-wrap:wrap;gap:12px;justify-content:inherit}\n.fp-b[style*=\"text-align:center\"] .fp-soc{justify-content:center}\n.fp-b[style*=\"text-align:right\"] .fp-soc{justify-content:flex-end}\n.fp-soc .si{display:inline-flex;align-items:center;gap:8px;text-decoration:none;color:var(--tx);font:600 14px var(--ff);transition:transform 160ms var(--ease-out)}\n.fp-soc .si svg{width:var(--ssz);height:var(--ssz);flex:none;display:block}\n.fp-soc .si:active{transform:scale(.94)}\n@media (hover:hover) and (pointer:fine){.fp-soc .si:hover{transform:translateY(-2px)}}\n.fp-soc.fp-socc .si{padding:8px;border-radius:99px;background:var(--bg);box-shadow:0 0 0 1px color-mix(in srgb,var(--tx) 7%,transparent),0 6px 16px -8px rgba(0,0,0,.2)}\n.fp-soc.fp-socc .si:has(span){padding-right:16px}\n.fp.is-edit .fp-soc .si{pointer-events:none}\n/* Button: Icon-Farbe, Marken-Icons in Originalfarben */\n.fp-btn svg:not(.br){color:var(--bic,currentColor)}\n.fp-btn svg:not(.br) *{stroke:var(--bic,currentColor)}\n.fp-btn svg.br{width:1.45em;height:1.45em;flex:none}\n/* Button mit Icon: drei Spalten (1fr \u00b7 Text \u00b7 1fr) \u2013 der Text bleibt genau mittig, egal wie breit das Icon ist */\n.fp-btn.hic{display:inline-grid;grid-template-columns:1fr auto 1fr;column-gap:8px;justify-items:start;align-items:center;align-content:center}\n.fp-btn.hic>:not(svg,img,.bie){grid-column:2;grid-row:1;text-align:center}\n.fp-btn.hic>:is(svg,img,.bie){grid-column:3;grid-row:1;justify-self:start}\n.fp-btn.hic.il>:is(svg,img,.bie){grid-column:1;justify-self:end}\n.fp-btn.hic.ie>:is(svg,img,.bie){justify-self:end}\n.fp-btn.hic.ie.il>:is(svg,img,.bie){justify-self:start}\n.fp-btn .bie{font-size:1.2em;line-height:1;display:inline-block;font-family:\"Apple Color Emoji\",\"Segoe UI Emoji\",\"Noto Color Emoji\",sans-serif}\n.fp-btn .bii{width:1.5em;height:1.5em;object-fit:contain;flex:none;margin-block:-.15em;pointer-events:none;-webkit-user-drag:none}\n/* Icon-Farben bei Antworten und Listen */\n.fp-b.oic-c .fp-opt .ico{color:var(--oic)}\n.fp-b.oic-c .fp-opt .ico svg{stroke:var(--oic)}\n.fp-b[style*=\"--lic\"] .fp-list .fp-li{color:var(--lic)}\n.fp-b[style*=\"--lic\"] .fp-list .fp-li svg{stroke:var(--lic)}\n\n/* Konfetti */\n.fp-conf{position:fixed;inset:0;z-index:2147482000;pointer-events:none}\n.fp-conf.in{position:absolute;inset:0 auto auto 0;z-index:19}\n\n/* Duotone-Icons */\nsvg.dt .o{opacity:.35}\n/* Chips */\n.fp-opts.fp-chips{display:flex;flex-wrap:wrap;gap:10px;grid-template-columns:none}\n.fp-chips.ca-center{justify-content:center}\n.fp-chips.ca-left{justify-content:flex-start}\n.fp-chips.ca-scroll{display:grid;grid-auto-flow:column;grid-template-rows:repeat(2,auto);justify-content:start;overflow-x:auto;scrollbar-width:none;margin:0 calc(-1*var(--pad,20px));padding:4px var(--pad,20px) 8px;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y}\n.fp-chips.ca-scroll::-webkit-scrollbar{display:none}\n.fp-chips.ca-scroll .fp-chip:nth-child(even){transform:translateX(34px)}\n.fp-chips.ca-scroll .fp-chip:nth-child(even):active{transform:translateX(34px) scale(.96)}\n.fp-chip{--cc:var(--p);appearance:none;border:0;display:inline-flex;align-items:center;gap:.5em;padding:.66em 1.2em;border-radius:var(--chr,999px);font:650 calc(var(--chs,15px)*var(--sc,1))/1.2 var(--ff);white-space:nowrap;cursor:pointer;color:var(--ctx2,var(--cc));background:var(--cbg,color-mix(in srgb,var(--cc) 13%,var(--bg)));-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform 160ms var(--ease-out),background-color 160ms ease,color 160ms ease,box-shadow 200ms ease}\n.fp-chip .ci{display:inline-grid;place-items:center;color:var(--cc)}\n.fp-chip .ci svg{width:1.3em;height:1.3em}\n.fp-chip .ci.e{font-size:1.15em;line-height:1}\n.fp-chip small{font-size:.8em;opacity:.75;font-weight:600}\n.fp-chip:active{transform:scale(.96)}\n.fp-chips.cs-outline .fp-chip{background:var(--cbg,transparent);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--cc) 35%,transparent)}\n.fp-chips.cs-white .fp-chip{background:var(--cbg,var(--bg));color:var(--ctx2,var(--tx));box-shadow:0 0 0 1px color-mix(in srgb,var(--tx) 6%,transparent),0 4px 12px -4px rgba(0,0,0,.14)}\n.fp-chips.cs-solid .fp-chip{background:var(--cbg,var(--cc));color:var(--ctx2,#fff)}\n.fp-chips.cs-solid .fp-chip .ci{color:inherit}\n.fp-chips.cg .fp-chip{background-image:linear-gradient(135deg,color-mix(in srgb,var(--cc) 20%,transparent),color-mix(in srgb,var(--cc) 4%,transparent))}\n.fp-chips .fp-chip.sel{background:var(--cc);background-image:none;color:#fff;box-shadow:0 8px 18px -8px color-mix(in srgb,var(--cc) 70%,transparent)}\n.fp-chips .fp-chip.sel .ci{color:#fff}\n.fp-chips.cs-solid .fp-chip.sel{box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--cc)}\n@media (hover:hover) and (pointer:fine){.fp-chip:not(.sel):hover{box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--cc) 40%,transparent)}}\n/* Bildkarten vollfl\u00e4chig */\n.fp-opts.fp-cover{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}\n.fp-cover.cc1{grid-template-columns:1fr}\n.fp-cover.cc3{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}\n.fp-cv{position:relative;appearance:none;border:0;padding:0;aspect-ratio:var(--cvr,4/5);border-radius:var(--cvrad,18px);overflow:hidden;cursor:pointer;background:var(--sf);isolation:isolate;-webkit-tap-highlight-color:transparent;transition:transform 160ms var(--ease-out),box-shadow 200ms ease}\n.fp-cv .cvi{position:absolute;inset:0;background:center/cover no-repeat;transition:transform 400ms var(--ease-out)}\n.fp-cv .cvo{position:absolute;left:0;right:0;bottom:0;height:var(--cvf,55%);z-index:1;pointer-events:none}\n.fp-cover.fd-white .cvo{background:linear-gradient(to top,rgba(255,255,255,.97) 8%,rgba(255,255,255,.6) 45%,rgba(255,255,255,0))}\n.fp-cover.fd-black .cvo{background:linear-gradient(to top,rgba(0,0,0,.72) 5%,rgba(0,0,0,.35) 50%,rgba(0,0,0,0))}\n.fp-cover.cva-center .cvo{height:100%;background:rgba(0,0,0,.28)}\n.fp-cover.fd-white.cva-center .cvo{background:rgba(255,255,255,.45)}\n.fp-cover.fd-white{--cvt0:#111}.fp-cover.fd-black,.fp-cover.fd-none{--cvt0:#fff}\n.fp-cv .cvl{position:absolute;left:10px;right:10px;bottom:14px;z-index:2;display:grid;gap:2px;text-align:center;color:var(--cvt,var(--cvt0))}\n.fp-cover.cva-center .cvl{bottom:auto;top:50%;transform:translateY(-50%)}\n.fp-cover.fd-none .cvl{text-shadow:0 1px 10px rgba(0,0,0,.45)}\n.fp-cv .cvl b{font:750 var(--cvs,17px)/1.15 var(--hf);letter-spacing:-.01em}\n.fp-cv .cvl span{font-size:12.5px;opacity:.82}\n.fp-cv .cvl .pr{font-weight:650;opacity:1}\n.fp-cv .chk{position:absolute;top:10px;right:10px;z-index:2;opacity:0;transform:scale(.8);transition:opacity 150ms ease,transform 200ms var(--ease-out)}\n.fp-cv.sel{box-shadow:0 0 0 3px var(--p),0 10px 24px -10px color-mix(in srgb,var(--p) 60%,transparent)}\n.fp-cv.sel .chk{opacity:1;transform:none;background:var(--p);border-color:var(--p)}\n.fp-cv.sel .chk svg{opacity:1}\n.fp-cv .zm{z-index:3;top:10px;left:10px;bottom:auto}\n.fp-cv:active{transform:scale(.97)}\n@media (hover:hover) and (pointer:fine){.fp-cv:hover .cvi{transform:scale(1.04)}}\n.fp-cover.cc3 .cvl b{font-size:var(--cvs,13.5px)}.fp-cover.cc3 .cvl span{display:none}\n.fp.is-edit .fp-cv .cvi{transition:none}\n@media (prefers-reduced-motion:reduce){.fp-cv .cvi{transition:none}}\n\n/* ===== Animierte Icons im Text ({anim:name}) ===== */\n.fp-ai{display:inline-block;width:calc(1.15em * var(--ais,1));height:calc(1.15em * var(--ais,1));vertical-align:calc(-.2em - (var(--ais,1) - 1) * .42em);color:var(--p);line-height:0;margin:0 .04em}\n.fp-ai svg{width:100%;height:100%;overflow:visible;display:block}\n.fp-ai svg *{transform-box:view-box}\n.fp-ail{width:1.3em;height:1.3em;vertical-align:-.28em}\n@media (prefers-reduced-motion:no-preference){\n  .ai-check .ai-draw{stroke-dasharray:20;animation:aiDraw 2.6s cubic-bezier(.23,1,.32,1) infinite}\n  .ai-herz svg{animation:aiBeat 1.5s ease-in-out infinite;transform-origin:50% 55%}\n  .ai-stern svg{animation:aiTwinkle 2.4s ease-in-out infinite}\n  .ai-funkeln .ai-s1,.ai-funkeln .ai-s2{transform-box:fill-box;transform-origin:center;animation:aiSpark 1.8s ease-in-out infinite}\n  .ai-funkeln .ai-s2{animation-delay:-.9s}\n  .ai-glocke .ai-bell{transform-origin:12px 3px;animation:aiRing 2.6s ease-in-out infinite}\n  .ai-pfeil .ai-arr{animation:aiNudge 1.4s cubic-bezier(.77,0,.175,1) infinite}\n  .ai-daumen .ai-thumb{transform-origin:6px 20px;animation:aiThumb 2.2s ease-in-out infinite}\n  .ai-feuer .ai-flame{transform-origin:12px 22px;animation:aiFlicker 1.1s ease-in-out infinite alternate}\n  .ai-uhr .ai-hand{transform-origin:12px 12px;animation:aiSpin 3s linear infinite}\n  .ai-geschenk .ai-gift{transform-origin:12px 21px;animation:aiShake 2.6s ease-in-out infinite}\n  .ai-blitz .ai-bolt{animation:aiFlash 1.8s ease-in-out infinite}\n  .ai-rakete .ai-rocket{animation:aiFloat 1.8s ease-in-out infinite}\n  .ai-punkt .ai-ring{transform-origin:12px 12px;animation:aiPulse 1.6s cubic-bezier(.23,1,.32,1) infinite}\n}\n@keyframes aiDraw{0%{stroke-dashoffset:20;opacity:1}40%,82%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}\n@keyframes aiBeat{0%,45%,100%{transform:scale(1)}15%{transform:scale(1.18)}30%{transform:scale(1.04)}}\n@keyframes aiTwinkle{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.14) rotate(16deg)}}\n@keyframes aiSpark{0%,100%{transform:scale(.62);opacity:.55}50%{transform:scale(1);opacity:1}}\n@keyframes aiRing{0%,55%,100%{transform:rotate(0)}10%{transform:rotate(14deg)}20%{transform:rotate(-12deg)}30%{transform:rotate(8deg)}40%{transform:rotate(-4deg)}}\n@keyframes aiNudge{0%,100%{transform:translateX(0)}50%{transform:translateX(3px)}}\n@keyframes aiThumb{0%,60%,100%{transform:rotate(0)}18%{transform:rotate(-14deg)}34%{transform:rotate(5deg)}}\n@keyframes aiFlicker{0%{transform:scale(1,1)}50%{transform:scale(.95,1.06)}100%{transform:scale(1.04,.96)}}\n@keyframes aiSpin{to{transform:rotate(360deg)}}\n@keyframes aiShake{0%,68%,100%{transform:rotate(0)}74%{transform:rotate(-9deg)}80%{transform:rotate(8deg)}86%{transform:rotate(-5deg)}92%{transform:rotate(3deg)}}\n@keyframes aiFlash{0%,100%{opacity:1}45%{opacity:.35}55%{opacity:1}}\n@keyframes aiFloat{0%,100%{transform:translate(0,0)}50%{transform:translate(1.5px,-2px)}}\n@keyframes aiPulse{0%{transform:scale(.55);opacity:.7}100%{transform:scale(1.5);opacity:0}}\n\n/* ===== Block \u201eAnimation\u201c (Lottie) ===== */\n.fp-lot{display:inline-block;max-width:100%;vertical-align:top}\n.fp-lot svg{display:block}\n.fp-graf{display:inline-grid;place-items:center;max-width:100%;aspect-ratio:320/192;vertical-align:top}\n.fp-graf svg{display:block;width:100%;height:auto;overflow:visible;pointer-events:none}\n.fp-graf.hz{background:radial-gradient(54% 52% at 50% 50%,color-mix(in srgb,var(--gP) 34%,transparent),transparent)}\n.fp-graf.dk .kb{stroke:#fff;stroke-width:2}\n.fp-lot.empty{display:inline-grid;place-items:center;border:1.5px dashed color-mix(in srgb,var(--tx) 22%,transparent);border-radius:var(--r);color:var(--mt);font-size:12px;line-height:1.4;text-align:center;padding:8px}\n\n/* ===== Gl\u00fcckslos (Gewinnspiel) ===== */\n.fp-los{position:relative;display:flex;justify-content:center;align-items:center;height:220px;margin:6px 0 4px;perspective:900px}\n.fp-tk{appearance:none;border:0;padding:0;background:none;cursor:pointer;width:104px;height:150px;margin:0 -14px;position:relative;z-index:calc(5 - var(--i));transform:rotate(calc(var(--o) * 9deg)) translateY(calc(var(--o) * var(--o) * 8px));transition:transform 520ms var(--ease-out),opacity 320ms ease;-webkit-tap-highlight-color:transparent;touch-action:manipulation;animation:fpTkIn 600ms var(--ease-out) both;animation-delay:calc(var(--i) * 70ms)}\n.fp-tk .in{position:absolute;inset:0}\n.fp-tk .bk,.fp-tk .fr{position:absolute;inset:0;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;overflow:hidden;\n  -webkit-mask:radial-gradient(circle 9px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 9px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat;mask:radial-gradient(circle 9px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 9px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat}\n.fp-tk .bk{background:linear-gradient(150deg,color-mix(in srgb,var(--p) 70%,#fff),var(--p) 55%,color-mix(in srgb,var(--p) 72%,#000));color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}\n.fp-tk .bk .dots{position:absolute;inset:0;background:radial-gradient(rgba(255,255,255,.22) 1.2px,transparent 1.4px) 0 0/12px 12px;opacity:.7}\n.fp-tk .bk .tq{width:46px;height:46px;position:relative;padding:8px;border-radius:50%;background:rgba(255,255,255,.18)}\n.fp-tk .bk b,.fp-tk .fr b{position:relative;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}\n.fp-tk .fr{opacity:0}\n.fp-tk .fr svg{width:40px;height:40px}\n.fp-tk .fr.w{background:linear-gradient(150deg,#fff3c4,#ffd36b 55%,#f5a623);color:#7a4a00}\n.fp-tk .fr.l{background:linear-gradient(150deg,#f4f4f5,#e4e4e7);color:#52525b}\n.fp-los.won .fp-tk .fr.l,.fp-los.lost .fp-tk .fr.w{display:none}\n.fp-tk::after{content:\"\";position:absolute;inset:8px 6px -10px;border-radius:18px;background:rgba(17,19,24,.22);filter:blur(14px);z-index:-1}\n.fp-tk:active{transform:rotate(calc(var(--o) * 9deg)) translateY(calc(var(--o) * var(--o) * 8px)) scale(.97)}\n@media (hover:hover) and (pointer:fine){.fp-los:not(.picked) .fp-tk:hover{transform:rotate(calc(var(--o) * 9deg)) translateY(calc(var(--o) * var(--o) * 8px - 10px))}}\n.fp-los.picked .fp-tk{pointer-events:none}\n.fp-los.picked .fp-tk:not(.chosen){opacity:0;transform:rotate(calc(var(--o) * 14deg)) translateY(40px) scale(.9)}\n.fp-los.picked .fp-tk.chosen{z-index:9;transform:translateX(var(--dx,0)) scale(1.18);animation:fpTkShake 520ms var(--ease-in-out) 520ms}\n/* Umdrehen: Los klappt flach zusammen und mit der R\u00fcckseite wieder auf (ohne 3D \u2013 l\u00e4uft in jedem Browser) */\n.fp-los.picked .fp-tk.chosen .in{animation:fpTkFlip 640ms var(--ease-in-out) 1080ms both}\n.fp-los.picked .fp-tk.chosen .bk{animation:fpTkOff 640ms linear 1080ms both}\n.fp-los.picked .fp-tk.chosen .fr{animation:fpTkOn 640ms linear 1080ms both}\n@keyframes fpTkFlip{0%{transform:scaleX(1)}50%{transform:scaleX(0) scaleY(1.04)}100%{transform:scaleX(1)}}\n@keyframes fpTkOff{0%,49%{opacity:1}50%,100%{opacity:0}}\n@keyframes fpTkOn{0%,49%{opacity:0}50%,100%{opacity:1}}\n.fp-los.won .fp-tk.chosen .fr.w{box-shadow:0 0 0 0 rgba(255,200,60,.6);animation:fpTkOn 640ms linear 1080ms both,fpTkGlow 1200ms var(--ease-out) 1720ms}\n@keyframes fpTkIn{from{opacity:0;transform:translateY(24px) rotate(0) scale(.94)}}\n@keyframes fpTkShake{0%,100%{rotate:0deg}20%{rotate:-6deg}40%{rotate:5deg}60%{rotate:-3deg}80%{rotate:2deg}}\n@keyframes fpTkGlow{from{box-shadow:0 0 0 0 rgba(255,200,60,.7)}to{box-shadow:0 0 0 22px rgba(255,200,60,0)}}\n.fp-los-h{text-align:center;font-size:13px;color:var(--mt);margin:14px 0 0}\n@media (prefers-reduced-motion:reduce){\n  .fp-tk{animation:fpTkFade 300ms ease both;transition:opacity 300ms ease}\n  .fp-los.picked .fp-tk:not(.chosen){transform:rotate(calc(var(--o) * 9deg)) translateY(calc(var(--o) * var(--o) * 8px))}\n  .fp-los.picked .fp-tk.chosen{transform:translateX(var(--dx,0));animation:none}\n  .fp-los.picked .fp-tk.chosen .in{animation:none}\n  .fp-los.picked .fp-tk.chosen .bk{animation:none;opacity:0;transition:opacity 400ms ease 300ms}\n  .fp-los.picked .fp-tk.chosen .fr{animation:none;opacity:1;transition:opacity 400ms ease 300ms}\n}\n@keyframes fpTkFade{from{opacity:0}}\n/* ===== Gutschein ===== */\n.fp-cp{position:relative;border-radius:22px;overflow:hidden;background:var(--bg);box-shadow:0 0 0 1px color-mix(in srgb,var(--tx) 10%,transparent),0 24px 50px -24px color-mix(in srgb,var(--p) 55%,transparent);animation:fpCpIn 700ms var(--ease-out) both}\n.fp-cp .cp-top{position:relative;padding:24px 22px 20px;text-align:center;color:#fff;background:linear-gradient(150deg,color-mix(in srgb,var(--p) 72%,#fff),var(--p) 50%,color-mix(in srgb,var(--p) 70%,#000));overflow:hidden}\n.fp-cp .cp-top::after{content:\"\";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.35) 50%,transparent 65%);transform:translateX(-120%);animation:fpCpShine 1400ms var(--ease-in-out) 700ms}\n.fp-cp .cp-t{display:block;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;opacity:.85}\n.fp-cp .cp-v{display:block;font-size:56px;line-height:1;font-weight:800;letter-spacing:-.04em;margin:8px 0 6px}\n.fp-cp .cp-x{display:block;font-size:15px;opacity:.92}\n.fp-cp .cp-cut{position:relative;height:0;border-top:2px dashed color-mix(in srgb,var(--tx) 14%,transparent);margin:0 18px}\n.fp-cp .cp-cut::before,.fp-cp .cp-cut::after{content:\"\";position:absolute;top:-12px;width:22px;height:22px;border-radius:50%;background:var(--pbg,var(--bg));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--tx) 10%,transparent)}\n.fp-cp .cp-cut::before{left:-30px}.fp-cp .cp-cut::after{right:-30px}\n.fp-cp .cp-bot{display:flex;flex-direction:column;align-items:center;gap:8px;padding:18px 20px 20px;text-align:center}\n.fp-cp .cp-lb{font-size:12px;color:var(--mt);font-weight:600;letter-spacing:.04em;text-transform:uppercase}\n.fp-cp .cp-code{appearance:none;border:1.5px dashed color-mix(in srgb,var(--p) 55%,transparent);background:color-mix(in srgb,var(--p) 7%,var(--bg));color:var(--tx);border-radius:14px;padding:10px 14px 10px 18px;display:flex;align-items:center;gap:12px;cursor:pointer;font:700 22px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.08em;transition:transform 160ms var(--ease-out),background-color 160ms ease;touch-action:manipulation}\n.fp-cp .cp-code small{font:600 12px/1 var(--ff,system-ui);letter-spacing:0;color:var(--p);padding:6px 8px;border-radius:8px;background:var(--bg)}\n.fp-cp .cp-code:active{transform:scale(.97)}\n.fp-cp .cp-code.ok small{color:#1f9a63}\n.fp-cp .cp-valid{font-size:13px;color:var(--mt)}\n.fp-cp .cp-h{font-size:13px;color:var(--tx)}\n@keyframes fpCpIn{from{opacity:0;transform:translateY(18px) scale(.96)}}\n@keyframes fpCpShine{to{transform:translateX(120%)}}\n@media (prefers-reduced-motion:reduce){.fp-cp{animation:fpTkFade 400ms ease both}.fp-cp .cp-top::after{display:none}}\n\n/* ===================== Beta-Effekte (Editor \u2192 Beta) =====================\n   Jeder Effekt h\u00e4ngt an einer Klasse auf .fp (fx-sub, fx-mic, fx-in, fx-prog, fx-next) bzw. am Block .fp-aic.\n   Bewegung \u00fcber translate/scale/rotate, damit :active { transform: scale(.97) } weiter greift. */\n@keyframes fxDraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}\n@keyframes fxPop{0%{scale:.96}45%{scale:1.025}100%{scale:1}}\n\n/* Absende-Moment: Button \u2192 Kreis \u2192 Laden \u2192 Haken, dann Fl\u00e4che aus dem Button */\n.fp-btn.fx-morph{transition:clip-path 400ms var(--ease-in-out),transform 160ms var(--ease-out);animation:none}\n.fp-btn.fx-morph>*:not(.fx-ck){opacity:0;transition:opacity 120ms var(--ease-out)}\n.fp-btn.fx-morph::before{display:none}\n.fp-btn.fx-morph:not(.busy)::after{display:none}\n.fp-btn .fx-ck{position:absolute;left:50%;top:50%;width:24px;height:24px;margin:-12px 0 0 -12px;display:block}\n.fp-btn .fx-ck svg{display:block;width:100%;height:100%}\n.fp-btn .fx-ck path{stroke-dasharray:1;stroke-dashoffset:1;animation:fxDraw 380ms var(--ease-out) 40ms forwards}\n.fp-btn.fx-done{animation:fxPop 360ms var(--ease-out)}\n.fx-sent{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:var(--p,#111);color:var(--pt,#fff);font-family:var(--ff,inherit);clip-path:circle(0 at var(--x,50%) var(--y,50%));pointer-events:none}\n.fx-sent.in{position:absolute;inset:auto 0 auto 0}\n.fx-sent.on{clip-path:circle(142% at var(--x,50%) var(--y,50%));transition:clip-path 600ms var(--ease-in-out)}\n.fx-sent.out{opacity:0;transition:opacity 400ms var(--ease-out)}\n.fxs-c{display:flex;flex-direction:column;align-items:center;gap:14px;opacity:0;translate:0 10px;transition:opacity 320ms var(--ease-out) 280ms,translate 320ms var(--ease-out) 280ms}\n.fx-sent.on .fxs-c{opacity:1;translate:0 0}\n.fxs-k{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--pt,#fff) 16%,transparent)}\n.fxs-k svg{width:44px;height:44px}\n.fxs-k path{stroke-dasharray:1;stroke-dashoffset:1}\n.fx-sent.on .fxs-k path{animation:fxDraw 420ms var(--ease-out) 460ms forwards}\n.fxs-c b{font-size:22px;font-weight:700;letter-spacing:-.01em}\n.fx-sent.rm{clip-path:none;opacity:0;transition:opacity 260ms ease}\n.fx-sent.rm.on{opacity:1}.fx-sent.rm.out{opacity:0}\n.fx-sent.rm .fxs-c{translate:none;transition:opacity 200ms ease}\n.fx-sent.rm .fxs-k path{stroke-dashoffset:0;animation:none}\n\n/* Mikroanimationen: Welle ab dem Fingerpunkt, Federn, andere Karten treten zur\u00fcck, Sterne nacheinander */\n.fx-mic .fp-opt,.fx-mic .fp-cv,.fx-mic .fp-chip,.fx-mic .fp-sopt,.fx-mic .fp-fc{position:relative;overflow:hidden;isolation:isolate}\n.fx-rip{position:absolute;z-index:-1;border-radius:50%;pointer-events:none;background:color-mix(in srgb,var(--p) 20%,transparent);translate:-50% -50%;scale:.12;animation:fxRip 600ms var(--ease-out) forwards}\n.fp-cv .fx-rip{z-index:1;background:rgba(255,255,255,.28)}\n@keyframes fxRip{to{scale:1;opacity:0}}\n.fx-mic .fx-pop{animation:fxPop 340ms var(--ease-out)}\n.fx-mic .fx-dim{opacity:.45;scale:.98;transition:opacity 220ms var(--ease-out),scale 220ms var(--ease-out)}\n.fx-mic .fp-star.fx-pop{animation:none}\n.fx-mic .fp-star.fx-pop svg{animation:fxStar 440ms var(--ease-out) var(--d,0ms) both}\n@keyframes fxStar{0%{scale:.6;rotate:-14deg}55%{scale:1.18;rotate:6deg}100%{scale:1;rotate:0deg}}\n.fx-mic .fp-cb .box.fx-pop{animation:fxPop 320ms var(--ease-out)}\n\n/* Schiebe-Regler (Button \u2192 \"Als Schiebe-Regler\"): wei\u00dfe Spur, Knopf in Hauptfarbe, Text schimmert dezent */\n.fp-sl{--sp:0;--kw:52px;--kp:5px;position:relative;height:calc(var(--kw) + var(--kp) * 2);border-radius:999px;background:#fff;box-shadow:0 10px 24px -12px rgba(0,0,0,.24),0 2px 6px -2px rgba(0,0,0,.08),inset 0 0 0 1px rgba(0,0,0,.05);font-family:var(--ff);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:pan-y;clip-path:inset(-40px -40px -40px -40px round 999px);transition:clip-path 440ms var(--ease-in-out)}\n.fp-sl .slf{position:absolute;inset:0;border-radius:inherit;background:color-mix(in srgb,var(--p) 14%,#fff);clip-path:inset(0 calc((1 - var(--sp)) * (100% - var(--kw) - var(--kp) * 2)) 0 0 round 999px);transition:clip-path 340ms var(--ease-out),background-color 260ms var(--ease-out)}\n.fp-sl .slt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:0 22px 0 calc(var(--kw) + var(--kp) * 2 + 6px);font-size:15px;font-weight:500;letter-spacing:.005em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:rgba(29,29,31,.46);background:linear-gradient(90deg,rgba(29,29,31,.42) 0%,rgba(29,29,31,.42) 40%,rgba(29,29,31,.9) 50%,rgba(29,29,31,.42) 60%,rgba(29,29,31,.42) 100%) 100% 0/250% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;opacity:calc(1 - var(--sp) * 1.7);transition:opacity 200ms var(--ease-out);animation:slShim 2.8s linear infinite;pointer-events:none}\n@keyframes slShim{to{background-position:-50% 0}}\n.fp-sl .slk{position:absolute;left:var(--kp);top:var(--kp);width:var(--kw);height:var(--kw);border-radius:50%;border:0;padding:0;display:grid;place-items:center;background:var(--p);color:var(--pt,#fff);box-shadow:0 8px 16px -8px color-mix(in srgb,var(--p) 80%,transparent),0 1px 2px rgba(0,0,0,.14);cursor:grab;touch-action:none;-webkit-tap-highlight-color:transparent;transition:transform 340ms var(--ease-out),scale 160ms var(--ease-out),background-color 240ms var(--ease-out),color 240ms var(--ease-out),opacity 240ms var(--ease-out)}\n.fp-sl .slk:active{scale:.96}\n.fp-sl .slk:focus-visible{outline:2px solid var(--p);outline-offset:3px}\n.fp-sl .slk i{grid-area:1/1;display:grid;place-items:center;transition:opacity 180ms var(--ease-out),scale 220ms var(--ease-out)}\n.fp-sl .slk svg{width:24px;height:24px}\n.fp-sl .slk .slck{opacity:0;scale:.6}\n.fp-sl.drag .slk,.fp-sl.drag .slf{transition:none}\n.fp-sl.drag .slk{cursor:grabbing}\n.fp-sl:not(.touched):not(.nohint):not(.done) .slk{animation:slNudge 4.2s var(--ease-out) 800ms infinite}\n.fp-sl.nudge .slk{animation:slNudge1 700ms var(--ease-out)}\n@keyframes slNudge{0%{translate:0}7%{translate:24px}13%{translate:0}18%{translate:9px}23%,100%{translate:0}}\n@keyframes slNudge1{0%{translate:0}30%{translate:24px}55%{translate:0}75%{translate:9px}100%{translate:0}}\n.fp-sl .sld{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 calc(var(--kw) + var(--kp) * 2 + 6px);color:var(--pt,#fff);font-size:15.5px;font-weight:650;letter-spacing:-.005em;white-space:nowrap;opacity:0;translate:0 6px;pointer-events:none;transition:opacity 260ms var(--ease-out),translate 260ms var(--ease-out)}\n.fp-sl .sld .slck{display:none;width:22px;height:22px}\n.fp-sl .sld svg{width:100%;height:100%}\n.fp-sl .slck path{stroke-dasharray:1;stroke-dashoffset:1}\n/* Ende: Spur f\u00fcllt sich, Knopf wird wei\u00df mit Haken, eigener Text erscheint */\n.fp-sl.done .slf{background-color:var(--p)}\n.fp-sl.done .slt{opacity:0}\n.fp-sl.done .sld{opacity:1;translate:0 0;transition-delay:140ms}\n.fp-sl.done .slk{background:var(--pt,#fff);color:var(--p);box-shadow:0 6px 14px -8px rgba(0,0,0,.3)}\n.fp-sl.done .slk .slar{opacity:0;scale:.6}\n.fp-sl.done .slk .slck{opacity:1;scale:1}\n.fp-sl.done .slck path{animation:fxDraw 320ms var(--ease-out) 160ms forwards}\n/* Zusammenziehen: Spur schrumpft zur Pille mit Haken und Text */\n.fp-sl.sa-pill.done{clip-path:inset(0 calc((100% - var(--cw,60%)) / 2) round 999px);transition-delay:220ms}\n.fp-sl.sa-pill.done .slk{opacity:0;scale:.8;transition-delay:120ms}\n.fp-sl.sa-pill.done .sld{padding:0;transition-delay:420ms}\n.fp-sl.sa-pill.done .sld .slck{display:block}\n.fp-sl.sa-pill.done .sld .slck path{animation-delay:520ms}\n/* Leuchten: Lichthof um die Spur */\n.fp-sl.sa-glow.done{animation:slGlow 900ms var(--ease-out) 120ms}\n@keyframes slGlow{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--p) 50%,transparent)}100%{box-shadow:0 0 0 18px transparent}}\n.fp-sl.is-ed .slk{cursor:default}\n@media (prefers-reduced-motion:reduce){\n  .fp-sl .slt{animation:none;background:none;-webkit-text-fill-color:rgba(29,29,31,.5)}\n  .fp-sl:not(.touched):not(.nohint):not(.done) .slk,.fp-sl.nudge .slk{animation:none}\n  .fp-sl.sa-pill.done{clip-path:inset(-40px -40px -40px -40px round 999px)}\n  .fp-sl.sa-pill.done .slk{opacity:1;scale:1}\n  .fp-sl.sa-pill.done .sld{padding:0 calc(var(--kw) + var(--kp) * 2 + 6px)}\n  .fp-sl.sa-glow.done{animation:none}\n  .fp-sl .slck path{stroke-dasharray:none}\n  .fp-sl.done .slck path{animation:none}\n  .fp-sl .sld{translate:none}\n}\n\n/* Tipp-Effekte (FP.fxHit): Haken zeichnet sich, dazu einer von 9 Effekten. Farben \u00fcber --fx1/--fx2 (Standard: Hauptfarbe) */\n.fx-ck .chk svg path,.fp-cb.fx-ck .box svg path{stroke-dasharray:1;stroke-dashoffset:1;animation:fxDraw 300ms var(--ease-out) 50ms forwards}\n.fx-ck .chk,.fp-cb.fx-ck .box{animation:fxCk 360ms var(--ease-out)}\n@keyframes fxCk{0%{scale:.7}55%{scale:1.15}100%{scale:1}}\n.fx-jel.fx-jel.fx-jel{animation:fxJel 440ms var(--ease-out)}\n@keyframes fxJel{0%{scale:.95}30%{scale:1.04 .95}52%{scale:.98 1.03}74%{scale:1.01 .99}100%{scale:1}}\n.fp-cb .box.fx-jel.fx-jel{animation:fxJelS 420ms var(--ease-out)}\n@keyframes fxJelS{0%{scale:.8}35%{scale:1.22 .86}60%{scale:.92 1.1}100%{scale:1}}\n.fx-tlt.fx-tlt.fx-tlt{animation:fxTilt 520ms var(--ease-out)}\n@keyframes fxTilt{0%{transform:perspective(520px) rotateX(var(--trx,0deg)) rotateY(var(--try,0deg)) scale(.97)}45%{transform:perspective(520px) rotateX(calc(var(--trx,0deg) * -.3)) rotateY(calc(var(--try,0deg) * -.3)) scale(1.01)}100%{transform:perspective(520px) rotateX(0deg) rotateY(0deg) scale(1)}}\n.fx-ring,.fx-shn,.fx-spk,.fx-pls,.fx-fil{position:absolute;z-index:5;pointer-events:none;--c1:var(--fx1,var(--p));--c2:var(--fx2,var(--c1))}\n.fx-ring{filter:drop-shadow(0 0 5px color-mix(in srgb,var(--c1) 55%,transparent));animation:fxRingOut 760ms linear forwards}\n.fx-ring i{position:absolute;inset:0;border-radius:inherit;padding:2.5px;overflow:hidden;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}\n.fx-ring b{position:absolute;left:50%;top:50%;translate:-50% -50%;background:conic-gradient(transparent 0 40%,color-mix(in srgb,var(--c2) 45%,transparent) 62%,var(--c2) 78%,var(--c1) 92%,color-mix(in srgb,var(--c1) 35%,#fff) 97%,transparent 100%);animation:fxSpin 560ms var(--ease-in-out) forwards}\n@keyframes fxSpin{from{rotate:-90deg}to{rotate:270deg}}\n@keyframes fxRingOut{0%,74%{opacity:1}100%{opacity:0}}\n.fx-shn{overflow:hidden;animation:fxHalo 620ms var(--ease-out) forwards}\n.fx-shn i{position:absolute;top:-20%;bottom:-20%;left:0;width:45%;background:linear-gradient(100deg,transparent,color-mix(in srgb,var(--c1) 26%,rgba(255,255,255,.7)) 45%,color-mix(in srgb,var(--c2) 26%,rgba(255,255,255,.7)) 55%,transparent);translate:-110% 0;rotate:12deg;animation:fxShine 600ms var(--ease-in-out) forwards}\n@keyframes fxShine{to{translate:260% 0}}\n@keyframes fxHalo{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--c1) 38%,transparent)}100%{box-shadow:0 0 0 12px transparent}}\n.fx-pls{border:2px solid var(--c1);opacity:.9;animation:fxPulse 620ms var(--ease-out) forwards}\n.fx-pls.b2{border-color:var(--c2)}\n@keyframes fxPulse{to{opacity:0;scale:var(--psx,1.06) var(--psy,1.3)}}\n.fx-fil{overflow:hidden}\n.fx-fil i{position:absolute;border-radius:50%;translate:-50% -50%;scale:.05;opacity:.42;background:linear-gradient(120deg,var(--c1),var(--c2));animation:fxFill 700ms var(--ease-out) forwards}\n@keyframes fxFill{60%{scale:1;opacity:.38}100%{scale:1;opacity:0}}\n.fx-spk{overflow:visible}\n.fx-spk i,.fx-spk u,.fx-spk s,.fx-spk em{position:absolute;translate:-50% -50%}\n.fx-spk i,.fx-spk u{border-radius:50%}\n.fx-spk i{background:var(--c1);animation:fxSpark 480ms cubic-bezier(.2,.7,.3,1) both}\n.fx-spk i.lt{background:color-mix(in srgb,var(--c2) 55%,#fff)}\n.fx-spk u{width:16px;height:16px;border:2px solid var(--c1);scale:.4;animation:fxShock 380ms var(--ease-out) forwards}\n.fx-spk s{display:block;color:var(--c1);animation:fxStar 760ms var(--ease-out) both}\n.fx-spk s.b{color:var(--c2)}\n.fx-spk s svg{display:block;width:100%;height:100%;fill:currentColor}\n.fx-spk em{width:6px;height:9px;border-radius:1.5px;background:var(--c1);animation:fxConf 900ms cubic-bezier(.2,.6,.4,1) both}\n.fx-spk em.c1{background:var(--c2)}\n.fx-spk em.c2{background:color-mix(in srgb,var(--c1) 50%,#fff);width:7px;height:7px;border-radius:50%}\n.fx-spk em.c3{background:color-mix(in srgb,var(--c2) 60%,#fff);width:4px;height:10px}\n@keyframes fxSpark{0%{transform:translate(0,0) scale(1);opacity:1}70%{opacity:1}100%{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}\n@keyframes fxShock{to{scale:2.6;opacity:0}}\n@keyframes fxStar{0%{transform:translate(0,0) scale(.3) rotate(0deg);opacity:0}20%{opacity:1}100%{transform:translate(var(--x),var(--y)) scale(1) rotate(var(--r));opacity:0}}\n@keyframes fxConf{0%{transform:translate(0,0) rotate(0deg);opacity:1}45%{transform:translate(calc(var(--x) * .8),var(--y)) rotate(calc(var(--r) * .5));opacity:1}100%{transform:translate(var(--x),calc(var(--y) + var(--f) + 30px)) rotate(var(--r));opacity:0}}\n@keyframes fxSoft{from{opacity:.55}to{opacity:1}}\n@keyframes fxSoftIO{0%{opacity:0}35%{opacity:1}100%{opacity:0}}\n\n/* Eingabefelder: Beschriftung im Feld, gleitet nach oben; Haken bei g\u00fcltiger Eingabe; Sch\u00fctteln bei Fehler */\n.fx-in .fp-field{position:relative}\n.fp-field.fx-fl .fp-lbl{position:relative;z-index:2;pointer-events:none;transform-origin:0 0;transition:transform 220ms var(--ease-out),color 220ms var(--ease-out)}\n.fp-field.fx-fl:not(.has):not(:focus-within) .fp-lbl{transform:translate(var(--flx),var(--fly)) scale(var(--fls));color:var(--mt);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:calc((100% - var(--flx) - 44px) / var(--fls))}\n.fp-field.fx-fl:not(.has):not(:focus-within) .fp-in::placeholder{color:transparent}\n.fp-field.fx-fl .fp-in::placeholder{transition:color 160ms var(--ease-out)}\n.fx-in .fp-iw .fx-v{position:absolute;right:14px;top:50%;width:20px;height:20px;margin-top:-10px;color:var(--p);pointer-events:none;opacity:0;transition:opacity 160ms var(--ease-out)}\n.fx-in .fp-iw .fx-v path{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 320ms var(--ease-out)}\n.fx-in .fp-iw.fx-ok .fx-v{opacity:1}\n.fx-in .fp-iw.fx-ok .fx-v path{stroke-dashoffset:0;transition-delay:60ms}\n.fx-in .fp-iw:has(.fx-v) .fp-in{padding-right:44px}\n.fx-in .fp-b.fx-shake{animation:fxShake 380ms var(--ease-out)}\n@keyframes fxShake{0%,100%{translate:0}18%{translate:-7px 0}36%{translate:6px 0}54%{translate:-4px 0}72%{translate:2px 0}}\n\n/* Fortschrittsbalken: federnd, mit Lichtkante, \u201eFast geschafft\u201c kurz vor dem Ende */\n.fx-prog .fp-prog i{transition:width 780ms linear(0,.25 9%,.68 21%,.97 33%,1.04 43%,1.035 52%,1.01 66%,1)}\n.fx-prog .fp-prog i::before{content:'';position:absolute;right:0;top:0;bottom:0;width:40px;max-width:100%;border-radius:inherit;background:linear-gradient(90deg,transparent,rgba(255,255,255,.8));opacity:0;pointer-events:none}\n.fx-prog .fp-prog.fx-go i::before{animation:fxGlint 1000ms var(--ease-out)}\n@keyframes fxGlint{0%{opacity:0}25%{opacity:1}100%{opacity:0}}\n.fx-almost{position:absolute;right:var(--pad,20px);top:100%;z-index:5;padding:6px 11px;border-radius:999px;background:var(--p);color:var(--pt);font:600 12px/1 var(--ff);box-shadow:0 6px 18px -6px color-mix(in srgb,var(--p) 60%,transparent);pointer-events:none;animation:fxChipIn 340ms var(--ease-out) both}\n.fx-almost.out{opacity:0;translate:0 -4px;transition:opacity 260ms var(--ease-out),translate 260ms var(--ease-out)}\n@keyframes fxChipIn{from{opacity:0;translate:0 -6px;scale:.96}}\n\n/* Weiter-Button: einmal Federn plus weicher Lichtschein, sobald alles ausgef\u00fcllt ist */\n.fx-next .fp-btn.fx-ready{animation:fxReady 440ms var(--ease-out),fxReadyG 1000ms var(--ease-out) 2}\n@keyframes fxReady{0%{scale:1}35%{scale:1.04}70%{scale:.99}100%{scale:1}}\n@keyframes fxReadyG{0%{outline:2px solid color-mix(in srgb,var(--pc,var(--p)) 50%,transparent);outline-offset:0}100%{outline:2px solid transparent;outline-offset:12px}}\n\n/* Animiertes Icon (Element) */\n.fp-aic{--aic:var(--p);position:relative;display:inline-grid;place-items:center;width:var(--aisz,72px);height:var(--aisz,72px);border-radius:50%;color:var(--aic);vertical-align:middle}\n.fp-aic.al-soft{background:color-mix(in srgb,var(--aic) 13%,transparent)}\n.fp-aic.al-solid{background:var(--aic);color:var(--pt)}\n.fp-aic svg{width:52%;height:52%;overflow:visible}\n.fp-aic.al-plain svg{width:100%;height:100%}\n.fp-aic.ak-draw svg *{stroke-dasharray:1;stroke-dashoffset:0}\n.fp-aic:not(.still){animation:fxAicIn 520ms var(--ease-out) both}\n@keyframes fxAicIn{from{opacity:0;scale:.85}}\n.fp-aic.ak-draw:not(.still) svg *{animation:fxDraw 1000ms var(--ease-out) both}\n.fp-aic.ak-draw.aic-lp:not(.still) svg *{animation:fxDraw 1000ms var(--ease-out) both,fxDrawL 4.6s var(--ease-in-out) 1.6s infinite}\n.fp-aic.ak-draw.aic-lp.still svg *{animation:fxDrawL 4.6s var(--ease-in-out) infinite}\n.fp-aic.ak-draw:not(.still) svg :nth-child(2){animation-delay:120ms,1.72s}\n.fp-aic.ak-draw:not(.still) svg :nth-child(3){animation-delay:240ms,1.84s}\n.fp-aic.ak-draw:not(.still) svg :nth-child(n+4){animation-delay:360ms,1.96s}\n@keyframes fxDrawL{0%,70%{stroke-dashoffset:0;opacity:1}78%{stroke-dashoffset:0;opacity:0}79%{stroke-dashoffset:1;opacity:1}100%{stroke-dashoffset:0}}\n.fp-aic.ak-pop:not(.still){animation:fxAicPop 640ms var(--ease-out) both}\n.fp-aic.ak-pop.aic-lp:not(.still){animation:fxAicPop 640ms var(--ease-out) both,fxAicBeat 3.6s var(--ease-out) 1.4s infinite}\n.fp-aic.ak-pop.aic-lp.still{animation:fxAicBeat 3.6s var(--ease-out) infinite}\n@keyframes fxAicPop{0%{scale:.5;opacity:0}55%{scale:1.1;opacity:1}75%{scale:.96}100%{scale:1}}\n@keyframes fxAicBeat{0%,24%,100%{scale:1}8%{scale:1.1}16%{scale:.97}}\n.fp-aic.ak-float{animation:fxAicIn 520ms var(--ease-out) both,fxAicFloat 3.2s var(--ease-in-out) infinite}\n.fp-aic.ak-float.still{animation:fxAicFloat 3.2s var(--ease-in-out) infinite}\n@keyframes fxAicFloat{0%,100%{translate:0 0}50%{translate:0 -7px}}\n.fp-aic.ak-wiggle svg{animation:fxAicWig 3s var(--ease-in-out) 600ms infinite;transform-origin:50% 60%}\n@keyframes fxAicWig{0%,60%,100%{rotate:0deg}66%{rotate:-10deg}74%{rotate:8deg}82%{rotate:-5deg}90%{rotate:2deg}}\n.fp-aic.aic-lp:not(.al-plain)::after{content:'';position:absolute;inset:0;border-radius:50%;pointer-events:none;animation:fxAicGlow 3.2s var(--ease-in-out) infinite}\n@keyframes fxAicGlow{0%,100%{box-shadow:0 0 0 0 transparent}50%{box-shadow:0 0 calc(var(--aisz,72px)*.32) calc(var(--aisz,72px)*.04) color-mix(in srgb,var(--aic) 30%,transparent)}}\n\n@media (prefers-reduced-motion:reduce){\n  .fp-aic svg,.fp-aic svg *{animation:none!important}\n  .fp-aic,.fp-aic.aic-lp,.fp-aic.ak-float{animation:fpFade 300ms ease both}\n  .fp-aic.still{animation:none}\n  .fp-aic::after{animation:none}\n  .fx-rip{display:none}\n  .fx-mic .fx-pop,.fx-mic .fp-star.fx-pop svg,.fx-mic .fp-cb .box.fx-pop,.fp-btn.fx-done{animation:none}\n  .fx-mic .fx-dim{scale:none}\n  .fx-ck .chk svg path,.fp-cb.fx-ck .box svg path{stroke-dasharray:none;animation:none}\n  .fx-ck .chk,.fp-cb.fx-ck .box,.fx-jel.fx-jel.fx-jel,.fp-cb .box.fx-jel.fx-jel,.fx-tlt.fx-tlt.fx-tlt{animation:fxSoft 260ms ease}\n  .fx-ring{filter:none;animation:fxSoftIO 600ms ease forwards}\n  .fx-ring b{animation:none;background:linear-gradient(90deg,var(--c1),var(--c2))}\n  .fx-shn{animation:fxSoftIO 520ms ease forwards;background:color-mix(in srgb,var(--c1) 10%,transparent)}\n  .fx-shn i{display:none}\n  .fx-pls{animation:fxSoftIO 520ms ease forwards}\n  .fx-fil i{scale:1;animation:fxSoftIO 520ms ease forwards}\n  .fx-next .fp-btn.fx-ready{animation:fxReadyG 1000ms ease 1}\n  .fx-prog .fp-prog i{transition:width 240ms ease}\n  .fx-prog .fp-prog.fx-go i::before{animation:none}\n  .fx-almost{animation:fpFade 200ms ease both}\n  .fx-almost.out{translate:none}\n}\n\n/* ===== Beta: Titelbild \u00fcber die ganze Seite (Block \u201ecover\u201c) ===== */\n.fp.has-cv .fp-top{position:absolute;top:0;left:0;right:0;z-index:6;pointer-events:none}\n.fp.has-cv .fp-top>*{pointer-events:auto}\n.fp.has-cv .fp-head{color:#fff}\n.fp.has-cv:has(.fp-tcv:not(.still)) .fp-top{animation:cvFade 700ms ease .2s both}\n.fp.has-cv :is(.fp-prog,.fp-steps,.fp-progw){display:none}\n.fp.has-cv .fp-back{background:rgba(255,255,255,.16);color:#fff;border-color:transparent;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}\n.fp.has-cv .fp-page{flex-direction:column;flex-wrap:nowrap}\n.fp-page>.fp-b.fp-cvw{margin-left:calc(var(--pad,20px) * -1);margin-right:calc(var(--pad,20px) * -1);width:calc(100% + var(--pad,20px) * 2);max-width:none;display:flex;flex-direction:column}\n.fp.has-cv .fp-page>.fp-b.fp-cvw:first-child{margin-top:calc(var(--cg,14px) * -1);flex:1 0 auto}\n.fp.cv-solo .fp-body{padding:0}\n.fp.cv-solo .fp-page>.fp-b.fp-cvw:first-child{margin:0 !important;width:100%}\n.fp.cv-solo .fp-foot{position:absolute;left:0;right:0;bottom:0;z-index:6;color:rgba(255,255,255,.72)}\n.fp.cv-solo .fp-foot :is(.fp-fl,.fp-fsep,.fp-ft){color:inherit}\n.fp-tcv{--cvpb:calc(26px + env(safe-area-inset-bottom,0px));position:relative;flex:1 0 auto;display:flex;flex-direction:column;min-height:calc(520px*var(--sc,1));overflow:hidden;isolation:isolate;color:var(--cvink,#fff);background:#15161a;user-select:none;-webkit-user-select:none}\n.fp-tcv .cv-media{position:absolute;inset:0;z-index:0;overflow:hidden}\n.fp-tcv .cv-media::after{content:'';position:absolute;left:0;right:0;top:0;height:26%;background:linear-gradient(to bottom,rgba(0,0,0,.26),rgba(0,0,0,.08) 55%,transparent);pointer-events:none}\n.fp-tcv .cv-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:var(--cvpos,center);background-size:cover;background-position:center;transform-origin:50% 60%;-webkit-user-drag:none}\n.fp-tcv .cv-ph{display:grid;place-items:center;background:linear-gradient(165deg,#d8c7b4 0%,#8f9a98 42%,#3a4447 78%,#1d2224 100%)}\n.fp-tcv .cv-phl{display:flex;flex-direction:column;align-items:center;gap:8px;margin-bottom:30%;font:600 13px/1.3 var(--ff);color:rgba(255,255,255,.9)}\n.fp-tcv .cv-phl svg{width:28px;height:28px}\n.fp-tcv .cv-dim{position:absolute;inset:0;z-index:1;background:#000;opacity:var(--cvdim,0);pointer-events:none}\n.fp-tcv .cv-grad{position:absolute;left:0;right:0;bottom:0;height:var(--cvgh,62%);z-index:2;background:var(--cvg);pointer-events:none}\n.fp-tcv .cv-grad.soft{opacity:.7}\n.fp-tcv .cv-blur{position:absolute;left:0;right:0;bottom:0;height:var(--cvgh,62%);z-index:2;pointer-events:none}\n.fp-tcv .cv-blur i{position:absolute;inset:0}\n.fp-tcv .cv-blur i:nth-child(1){-webkit-backdrop-filter:blur(calc(var(--cvb) * .06));backdrop-filter:blur(calc(var(--cvb) * .06));-webkit-mask-image:linear-gradient(to bottom,transparent 0%,#000 20%,#000 40%,transparent 60%);mask-image:linear-gradient(to bottom,transparent 0%,#000 20%,#000 40%,transparent 60%)}\n.fp-tcv .cv-blur i:nth-child(2){-webkit-backdrop-filter:blur(calc(var(--cvb) * .15));backdrop-filter:blur(calc(var(--cvb) * .15));-webkit-mask-image:linear-gradient(to bottom,transparent 20%,#000 40%,#000 60%,transparent 80%);mask-image:linear-gradient(to bottom,transparent 20%,#000 40%,#000 60%,transparent 80%)}\n.fp-tcv .cv-blur i:nth-child(3){-webkit-backdrop-filter:blur(calc(var(--cvb) * .3));backdrop-filter:blur(calc(var(--cvb) * .3));-webkit-mask-image:linear-gradient(to bottom,transparent 40%,#000 60%,#000 80%,transparent 100%);mask-image:linear-gradient(to bottom,transparent 40%,#000 60%,#000 80%,transparent 100%)}\n.fp-tcv .cv-blur i:nth-child(4){-webkit-backdrop-filter:blur(calc(var(--cvb) * .6));backdrop-filter:blur(calc(var(--cvb) * .6));-webkit-mask-image:linear-gradient(to bottom,transparent 60%,#000 80%);mask-image:linear-gradient(to bottom,transparent 60%,#000 80%)}\n.fp-tcv .cv-blur i:nth-child(5){-webkit-backdrop-filter:blur(var(--cvb));backdrop-filter:blur(var(--cvb));-webkit-mask-image:linear-gradient(to bottom,transparent 80%,#000 100%);mask-image:linear-gradient(to bottom,transparent 80%,#000 100%)}\n.fp-tcv .cv-top{position:absolute;left:50%;top:calc(var(--tpt,16px) + 58px);z-index:3;width:calc(38px*var(--sc,1));aspect-ratio:1;translate:-50% 0;color:#fff;filter:drop-shadow(0 0 8px rgba(255,255,255,.9)) drop-shadow(0 0 22px rgba(255,255,255,.5))}\n.fp-tcv .cv-top svg{display:block;width:100%;height:100%}\n.fp-tcv .cv-in{position:relative;z-index:4;flex:1;display:flex;flex-direction:column;justify-content:flex-end;padding:calc(var(--tpt,16px) + 118px) calc(var(--pad,20px) + 4px) calc(var(--cvpb) + var(--cvfh,0px))}\n.fp-tcv.pl-center .cv-in{justify-content:center}\n.fp-tcv.pl-top .cv-in{justify-content:flex-start}\n.fp-tcv .cv-txt{display:flex;flex-direction:column;align-items:center;text-align:center;gap:calc(12px*var(--sc,1))}\n.fp-tcv.al-left .cv-txt{align-items:flex-start;text-align:left}\n.fp-tcv .cv-q{display:block;width:calc(20px*var(--sc,1));opacity:.92}\n.fp-tcv .cv-q svg{display:block;width:100%;height:auto}\n.fp-tcv .cv-k{margin:0;font:600 calc(11.5px*var(--sc,1))/1.3 var(--ff);letter-spacing:.14em;text-transform:uppercase;opacity:.78}\n.fp-tcv .cv-t{margin:0;font-family:var(--cvff,var(--hf));font-weight:500;font-size:calc(var(--cvts,30px)*var(--sc,1));line-height:1.16;letter-spacing:-.012em;text-wrap:balance;text-shadow:0 1px 24px rgba(0,0,0,.22)}\n.fp-tcv .cv-s{margin:0;max-width:34ch;font:400 calc(15px*var(--sc,1))/1.5 var(--ff);opacity:.84;text-wrap:pretty}\n.fp-tcv .cv-btns{display:flex;gap:10px;width:100%;margin-top:calc(16px*var(--sc,1))}\n.fp-tcv .cv-btns.lay-row{justify-content:center}\n.fp-tcv .cv-btns.lay-row.two{justify-content:space-between;align-items:center}\n.fp-tcv .cv-btns.lay-stack{flex-direction:column;align-items:stretch;gap:4px}\n.fp-tcv .cv-btn{appearance:none;border:0;margin:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:calc(54px*var(--sc,1));padding:0 calc(28px*var(--sc,1));border-radius:999px;background:transparent;color:var(--cvink,#fff);font:600 calc(15px*var(--sc,1))/1 var(--ff);-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform 160ms var(--ease-out),background-color 200ms ease,opacity 200ms ease}\n.fp-tcv .cv-btn svg{width:18px;height:18px;flex:none}\n.fp-tcv .cv-btn:active{transform:scale(.97)}\n.fp-tcv .cv-btns.lay-row:not(.two) .cv-btn.b1{min-width:min(100%,232px)}\n.fp-tcv .cv-btns.lay-row.two .cv-btn.b1{min-width:48%}\n.fp-tcv .cv-btns.lay-stack .cv-btn{width:100%}\n.fp-tcv.bs-glass .cv-btn.b1{background:rgba(255,255,255,.17);-webkit-backdrop-filter:blur(18px) saturate(160%);backdrop-filter:blur(18px) saturate(160%);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),inset 0 0 0 1px rgba(255,255,255,.14),0 12px 32px -14px rgba(0,0,0,.45)}\n.fp-tcv.bs-light .cv-btn.b1{background:#fff;color:#141414;box-shadow:0 12px 32px -14px rgba(0,0,0,.45)}\n.fp-tcv.bs-brand .cv-btn.b1{background:var(--p);color:var(--pt);box-shadow:0 12px 32px -14px rgba(0,0,0,.45)}\n.fp-tcv .cv-btn.b2{padding:0 calc(14px*var(--sc,1));opacity:.88}\n.fp-tcv .cv-btns.lay-stack .cv-btn.b2{min-height:calc(46px*var(--sc,1))}\n@media (hover:hover) and (pointer:fine){.fp-tcv.bs-glass .cv-btn.b1:hover{background:rgba(255,255,255,.25)}.fp-tcv .cv-btn.b2:hover{opacity:1}}\n.fp-tcv .cv-glass{width:100%;padding:calc(22px*var(--sc,1)) calc(20px*var(--sc,1)) calc(18px*var(--sc,1));border-radius:calc(28px*var(--sc,1));background:var(--cvgl);-webkit-backdrop-filter:blur(26px) saturate(150%);backdrop-filter:blur(26px) saturate(150%);box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 0 0 1px rgba(255,255,255,.12),0 24px 60px -24px rgba(0,0,0,.5)}\n@keyframes cvZoomIn{from{transform:scale(1.14)}to{transform:scale(1)}}\n@keyframes cvZoomOut{from{transform:scale(1)}to{transform:scale(1.1)}}\n@keyframes cvDrift{from{transform:scale(1.06) translate(0,0)}to{transform:scale(1.14) translate(-2%,-1.5%)}}\n@keyframes cvVeil{from{opacity:1}to{opacity:0}}\n@keyframes cvRise{from{opacity:0;transform:translateY(18px);filter:blur(8px)}to{opacity:1;transform:none;filter:none}}\n@keyframes cvRiseSoft{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}\n@keyframes cvFade{from{opacity:0}to{opacity:1}}\n@keyframes cvTopIn{from{opacity:0;transform:scale(.55) rotate(-35deg)}to{opacity:1;transform:none}}\n@keyframes cvTwinkle{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(.86) rotate(14deg)}}\n.fp-tcv:not(.still)::after{content:'';position:absolute;inset:0;z-index:5;background:#000;pointer-events:none;animation:cvVeil 900ms ease-out both}\n.fp-tcv:not(.still).mv-in .cv-img{animation:cvZoomIn 2.6s cubic-bezier(.16,1,.3,1) both}\n.fp-tcv:not(.still).mv-out .cv-img{animation:cvZoomOut 3.4s cubic-bezier(.16,1,.3,1) both}\n.fp-tcv:not(.still).mv-drift .cv-img{animation:cvDrift 18s ease-in-out infinite alternate both}\n.fp-tcv:not(.still) .cv-top{animation:cvTopIn 900ms var(--ease-out) .25s both}\n.fp-tcv:not(.still) .cv-top svg{animation:cvTwinkle 4.2s ease-in-out 1.3s infinite}\n.fp-tcv:not(.still) .cv-glass{animation:cvRiseSoft 800ms cubic-bezier(.16,1,.3,1) .32s both}\n.fp-tcv:not(.still):is(.ta-slide,.ta-words) .cv-a{animation:cvRise 800ms cubic-bezier(.16,1,.3,1) calc(.45s + var(--cvi,0) * .12s) both}\n.fp-tcv:not(.still).ta-words .cv-w{display:inline-block;animation:cvRise 700ms cubic-bezier(.16,1,.3,1) calc(.45s + var(--cvi,0) * .12s + var(--cvw,0) * .06s) both}\n.fp-tcv:not(.still).ta-fade .cv-a{animation:cvFade 700ms ease calc(.4s + var(--cvi,0) * .12s) both}\n@media (prefers-reduced-motion:reduce){\n  .fp-tcv:not(.still) .cv-img{animation:none !important}\n  .fp-tcv:not(.still) :is(.cv-a,.cv-w,.cv-glass,.cv-top){animation-name:cvFade !important}\n  .fp-tcv:not(.still) .cv-top svg{animation:none}\n  .fp.has-cv .fp-top{animation-duration:300ms !important}\n}\n@media (prefers-reduced-transparency:reduce){.fp-tcv .cv-glass{background:rgba(12,12,16,.72);-webkit-backdrop-filter:none;backdrop-filter:none}.fp-tcv.bs-glass .cv-btn.b1{background:rgba(255,255,255,.3)}}\n\n/* Testmodus (Testlink aus dem Dashboard): schmaler Streifen oben, der Funnel r\u00fcckt darunter */\nhtml.tt-test body{padding-top:calc(env(safe-area-inset-top, 0px) + 28px)}\n.tt-testbar{position:fixed;left:0;right:0;top:0;z-index:2147483000;pointer-events:none;height:calc(env(safe-area-inset-top, 0px) + 28px);padding:env(safe-area-inset-top, 0px) 12px 0;\n  display:flex;align-items:center;justify-content:center;background:#111827;color:#fff;font:600 12px/1 Inter,system-ui,sans-serif;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;\n  animation:ttTestIn .3s cubic-bezier(.23,1,.32,1) both}\n@keyframes ttTestIn{from{transform:translateY(-100%)}}\n@media (prefers-reduced-motion:reduce){.tt-testbar{animation:ttTestFade .2s ease both}@keyframes ttTestFade{from{opacity:0}}}\n\n/* Rufnummer per SMS-Code best\u00e4tigen (FP.phoneCheck). Oben statt mittig: darunter \u00f6ffnet sich die Tastatur */\n.fp-sms{position:absolute;inset:0;z-index:40;display:flex;justify-content:center;align-items:flex-start;padding:max(24px,10%) 16px 24px;background:color-mix(in srgb,var(--bg) 72%,transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);animation:fpFade 200ms ease}\n.fp-smsc{width:100%;max-width:380px;padding:26px 22px 14px;border-radius:calc(var(--r) + 8px);background:var(--bg);color:var(--tx);text-align:center;box-shadow:0 0 0 1px color-mix(in srgb,var(--tx) 8%,transparent),0 24px 60px -20px color-mix(in srgb,var(--tx) 35%,transparent);animation:fpUp 340ms var(--ease-out)}\n.fp-smsc .fp-h2{margin:0 0 8px}.fp-smsc .fp-txt{margin:0 0 18px}\n.fp-code{display:block;width:100%;height:60px;border:0;border-radius:var(--r);background:var(--sf);box-shadow:inset 0 0 0 1.5px transparent;color:var(--tx);font:600 28px/1 var(--ff);letter-spacing:.32em;text-indent:.32em;text-align:center;font-variant-numeric:tabular-nums;outline:0;transition:box-shadow 160ms ease}\n.fp-code::placeholder{color:color-mix(in srgb,var(--tx) 18%,transparent)}.fp-code:focus{box-shadow:inset 0 0 0 1.5px var(--p)}\n.fp-smse{min-height:20px;margin:8px 0 10px;font-size:13.5px;line-height:20px;color:var(--tx)}\n.fp-smsf{display:flex;justify-content:space-between;margin-top:6px}\n.fp-smsl{appearance:none;border:0;background:none;padding:12px 6px;color:var(--mt);font:500 14px/1.2 var(--ff);font-variant-numeric:tabular-nums;cursor:pointer;touch-action:manipulation;transition:transform 160ms var(--ease-out)}.fp-smsl:active{transform:scale(.97)}.fp-smsl:disabled{opacity:.6;cursor:default}\n.fp-sms.out{opacity:0;transition:opacity 200ms ease}\n@media (prefers-reduced-motion:reduce){.fp-smsc{animation:fpFade 200ms ease}.fp-smsl:active{transform:none}}\n/* ---------- Chat-Funnel (settings.dialog) ----------\n   Ruhig und klein: weicher Verlauf im Fenster, zarte Blasen ohne Schatten, Uhrzeit und Avatar nur an der letzten Nachricht einer Gruppe */\n.fp.dlg{--ln:color-mix(in srgb,var(--tx) 8%,transparent);--gl:rgba(255,255,255,.72);height:var(--dlh,100vh);min-height:0;display:flex;flex-direction:row;align-items:stretch;justify-content:center;padding:0;overflow:hidden;background:linear-gradient(160deg,var(--b1),var(--b2));color:var(--tx)}\n@supports (height:100dvh){.fp.dlg{height:var(--dlh,100dvh)}}\n.fp.dlg.fix{position:fixed;top:0;left:0;right:0;z-index:1}\n.fp.dlg.inl{height:min(680px,86vh);border-radius:28px}\n.dlg button{font-family:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation;user-select:none;-webkit-user-select:none}\n.dl-app{position:relative;display:flex;flex-direction:column;width:100%;min-height:0;overflow:hidden;background:radial-gradient(110% 55% at 0 0,var(--g1),transparent 70%),radial-gradient(90% 50% at 100% 42%,var(--g2),transparent 72%),radial-gradient(120% 55% at 20% 100%,var(--g3),transparent 72%),var(--cbg)}\n/* Kopf: frei auf dem Verlauf, Name mittig */\n.dl-h{position:relative;z-index:4;flex:none;display:grid;grid-template-columns:minmax(72px,1fr) minmax(0,auto) minmax(72px,1fr);align-items:center;gap:8px;padding:calc(12px + env(safe-area-inset-top,0px)) 14px 10px}\n.dl-av{display:inline-grid;place-items:center;flex:none;width:34px;height:34px;border-radius:50%;background:var(--gl) center/cover no-repeat;color:var(--p);font-weight:600;font-size:12px}\n.dl-avs{display:flex;flex:none}.dl-avs .dl-av{box-shadow:0 0 0 2px rgba(255,255,255,.9)}.dl-avs .dl-av+.dl-av{margin-left:-12px}\n.dl-nm{min-width:0;display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center}\n.dl-nm b{max-width:100%;font-family:var(--hf);font-weight:600;font-size:calc(14px*var(--sc,1));line-height:1.2;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.dl-st{display:flex;align-items:center;gap:5px;max-width:100%;font-size:11px;line-height:1.2;color:var(--mt);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.dl-st::before{content:'';flex:none;width:5px;height:5px;border-radius:50%;background:#35b56a}\n.dl-hb{display:flex;justify-content:flex-end;gap:6px}\n.dl-ib{appearance:none;border:0;position:relative;flex:none;display:grid;place-items:center;width:34px;height:34px;padding:0;border-radius:50%;background:var(--gl);color:var(--tx);cursor:pointer;transition:transform 160ms var(--ease-out),background-color 160ms ease}\n.dl-ib::after{content:'';position:absolute;inset:-5px -3px}\n.dl-ib svg{width:15px;height:15px}.dl-ib:active{transform:scale(.94)}\n.dl-pr{position:absolute;left:50%;bottom:2px;width:44px;margin-left:-22px;height:2px;overflow:hidden;border-radius:2px;background:color-mix(in srgb,var(--tx) 9%,transparent)}\n.dl-pr b{display:block;height:100%;background:color-mix(in srgb,var(--p) 80%,transparent);transform-origin:0 50%;transition:transform 500ms var(--ease-out);border-radius:2px}\n.dl-mn{position:absolute;right:12px;top:calc(100% - 2px);min-width:170px;padding:5px;border-radius:14px;background:#fff;box-shadow:0 16px 40px -16px rgba(30,16,50,.3),0 0 0 1px rgba(30,16,50,.05);display:flex;flex-direction:column;transform-origin:calc(100% - 18px) 0;transform:scale(.95);opacity:0;pointer-events:none;transition:transform 180ms var(--ease-out),opacity 140ms ease}\n.dl-app.mn .dl-mn{transform:none;opacity:1;pointer-events:auto}\n.dl-mn>*{appearance:none;border:0;background:none;display:block;width:100%;padding:12px 11px;border-radius:10px;text-align:left;text-decoration:none;font:500 13px/1.2 var(--ff)!important;color:var(--tx)!important;cursor:pointer;opacity:1}\n.dl-mn>:active{background:var(--cbg)}\n.dl-sc{position:relative;flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:18px 14px 14px;display:flex;flex-direction:column;outline:none;scrollbar-width:none;-webkit-mask-image:linear-gradient(transparent,#000 22px);mask-image:linear-gradient(transparent,#000 22px)}\n.dl-sc::-webkit-scrollbar{display:none}\n.dl-log{display:flex;flex-direction:column;flex:none;align-items:flex-start;width:100%;margin-top:auto}\n.fp-page.dl-log{flex-wrap:nowrap}\n/* Nachrichten */\n.dlg .dl-m{position:relative;display:block;flex:none;width:fit-content;max-width:min(80%,340px);margin:0 0 4px 30px!important;padding:9px 13px;border-radius:15px;background:color-mix(in srgb,var(--bot) 94%,transparent);color:var(--bott);text-align:left!important;font-size:calc(13.5px*var(--sc,1));line-height:1.5;overflow-wrap:anywhere}\n.dlg .dl-m.first{margin-top:14px!important}\n.dlg .dl-log>.dl-m.first:first-child{margin-top:4px!important}\n.dlg .dl-bot:not(:has(+.dl-bot)){border-bottom-left-radius:4px;margin-bottom:24px!important}\n.dl-who{position:absolute;left:-30px;bottom:-9px;line-height:0}\n.dl-who .dl-av{width:22px;height:22px;font-size:8.5px;box-shadow:0 0 0 1.5px rgba(255,255,255,.9)}.dl-who b{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}\n.dlg .dl-bot:has(+.dl-bot)>:is(.dl-who,.dl-tm),.dlg .dl-bot:has(+.dl-ask>.dl-bot)>:is(.dl-who,.dl-tm){display:none}\n.dlg .dl-bot:has(+.dl-ask>.dl-bot){margin-bottom:4px!important;border-bottom-left-radius:15px}\n.dlg .dl-m:is(.dl-bot,.dl-me):not(.dl-card)>:is(p,h1,h2,h3){margin:0;font:400 1em/1.5 var(--ff);letter-spacing:0;text-transform:none;color:inherit;text-align:left}\n.dlg .dl-m:is(.dl-bot,.dl-me)>:is(h1,h2,h3){font-weight:600}\n.fp.dlg.is-edit .dl-m:not(.dl-pic){border-radius:15px}.fp.dlg.is-edit .dl-me{border-bottom-right-radius:4px}\n.dl-tm{position:absolute;left:2px;top:calc(100% + 5px);display:flex;align-items:center;gap:4px;font-size:10.5px;line-height:1;font-variant-numeric:tabular-nums;color:var(--mt);white-space:nowrap}\n.dl-tk{width:14px;height:8px;transition:color 200ms ease}\n.dl-me.read .dl-tk{color:#2474d8}\n.dlg .dl-me{align-self:flex-end;margin:8px 0 24px!important;background:color-mix(in srgb,var(--me) 88%,transparent);color:var(--met);border-bottom-right-radius:4px}\n.dl-me .dl-tm{left:auto;right:2px}\n.dl-me[data-act]{cursor:pointer;touch-action:manipulation;transition:transform 160ms var(--ease-out)}.dl-me[data-act]:active{transform:scale(.97)}\n.dl-me:focus-visible,.dlg button:focus-visible{outline:2px solid var(--p);outline-offset:2px}\n.dl-em{position:absolute;left:-9px;bottom:-9px;display:grid;place-items:center;width:23px;height:23px;border-radius:50%;background:#fff;font-size:12px;line-height:1;box-shadow:0 2px 8px -2px rgba(30,16,50,.22);animation:dlEm 260ms var(--ease-out) both}\n@keyframes dlEm{from{opacity:0;transform:scale(.8) translateY(4px)}}\n.dl-up{display:block;max-width:150px;max-height:170px;border-radius:10px;margin:0 0 6px}\n.dlg .dl-m.dl-card{width:calc(100% - 30px);max-width:none;background:var(--gl);color:var(--tx);padding:14px;border-radius:18px}\n/* Bild als leicht gekippter Stapel */\n.dlg .dl-m.dl-pic{width:min(58%,210px);max-width:none;padding:0;background:none;margin:10px 0 22px 40px!important}\n.dlg .dl-m.dl-pic.first{margin-top:20px!important}\n.dl-pic .dl-who{left:-40px}\n.dl-pic::before,.dl-pic::after{content:'';position:absolute;inset:0;border-radius:16px;background:var(--me);transform:rotate(5deg) translate(6px,2px)}\n.dl-pic::after{background:color-mix(in srgb,var(--p) 22%,#fff);transform:rotate(-5deg) translate(-5px,3px)}\n.dl-pic>:not(.dl-who){position:relative;z-index:1}\n.dlg .dl-pic img{display:block;width:100%;height:auto;aspect-ratio:1;object-fit:cover;border-radius:16px!important;box-shadow:0 0 0 2px rgba(255,255,255,.85)}\n.dlg .dl-m.in{animation:dlIn 260ms var(--ease-out) both;transform-origin:0 100%}.dlg .dl-me.in{transform-origin:100% 100%}\n@keyframes dlIn{from{opacity:0;transform:translateY(8px) scale(.97)}}\n.dlg .dl-typ{display:flex;gap:4px;padding:13px 14px}\n.dl-typ>i{width:5px;height:5px;border-radius:50%;background:currentColor;opacity:.35;animation:dlDot 1.1s ease-in-out infinite}.dl-typ>i:nth-child(2){animation-delay:.14s}.dl-typ>i:nth-child(3){animation-delay:.28s}\n@keyframes dlDot{0%,60%,100%{opacity:.3;transform:none}30%{opacity:.9;transform:translateY(-3px)}}\n/* Antworten */\n.dl-tray{flex:none;padding-top:4px;display:flex;flex-direction:column;gap:8px;align-items:stretch}\n.dl-tray:empty{display:none}\n.dl-os{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px}\n.dl-o{appearance:none;border:0;margin:0;cursor:pointer;position:relative;display:inline-flex;align-items:center;gap:8px;min-height:38px;padding:8px 14px;border-radius:19px;background:var(--gl);color:var(--tx);text-align:left;font-size:calc(13px*var(--sc,1));line-height:1.35;box-shadow:inset 0 0 0 1px var(--ln);transition:transform 160ms var(--ease-out),background-color 160ms ease,color 160ms ease}\n.dl-o::after{content:'';position:absolute;inset:-4px 0}\n.dl-o:active{transform:scale(.97)}\n.dl-o b{font-weight:500;overflow-wrap:anywhere}.dl-o small{font-size:11.5px;line-height:1.35;color:color-mix(in srgb,currentColor 74%,transparent)}.dl-o em{font-style:normal;font-size:12px;font-weight:500;color:color-mix(in srgb,currentColor 80%,transparent);font-variant-numeric:tabular-nums}\n.dl-ol{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}\n.dl-ic{flex:none;display:grid;place-items:center;font-size:15px;line-height:1}.dl-ic svg{width:17px;height:17px;fill:none;stroke:currentColor}\n.dl-o.sel{background:var(--p);color:var(--pt);box-shadow:none}\n.dl-ck{display:none;flex:none;width:16px;height:16px;border-radius:50%;box-shadow:inset 0 0 0 1.25px color-mix(in srgb,currentColor 32%,transparent);place-items:center}\n.o-multi .dl-ck{display:grid}.dl-ck svg{width:10px;height:10px;stroke:var(--p);opacity:0}.dl-o.sel .dl-ck{background:var(--pt);box-shadow:none}.dl-o.sel .dl-ck svg{opacity:1}\n.dl-os.o-row{flex-direction:column;align-items:stretch;gap:6px;padding-left:30px}.dl-os.o-row .dl-o{border-radius:14px;min-height:46px;padding:9px 13px}.dl-os.o-row .dl-o::after{inset:-3px 0}\n.dl-os.o-row .dl-ol:has(em){display:grid;grid-template-columns:1fr auto;column-gap:10px;align-items:center}.dl-os.o-row em{grid-column:2;grid-row:1/span 2}\n.dl-os.o-pic{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding-left:30px}\n.dl-os.o-pic .dl-o{flex-direction:column;align-items:stretch;gap:0;padding:4px;border-radius:16px;overflow:hidden}\n.dl-os.o-pic .dl-ol{padding:7px 8px 6px}\n.dl-im{display:grid;place-items:center;aspect-ratio:3/2;border-radius:12px;background:var(--g1) center/cover no-repeat;font-size:22px}\n.dl-os.o-pic .dl-ck{position:absolute;top:10px;right:10px;width:20px;height:20px;background:rgba(255,255,255,.9)}\n.dl-bar{display:flex;justify-content:flex-end;align-items:center;gap:4px}.dl-bar:empty{display:none}\n.dl-sk{appearance:none;border:0;background:none;min-height:40px;padding:0 12px;font:500 12.5px/1 var(--ff);color:var(--mt);cursor:pointer;transition:transform 160ms var(--ease-out)}.dl-sk:active{transform:scale(.97)}\n.dl-ok,.dl-go{appearance:none;border:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:0 16px;border-radius:20px;background:var(--p);color:var(--pt);font-weight:500;font-size:calc(13px*var(--sc,1));line-height:1.2;transition:transform 160ms var(--ease-out),opacity 160ms ease}\n:is(.dl-ok,.dl-go):active{transform:scale(.97)}.dl-ok:disabled{opacity:.4;cursor:default;transform:none}:is(.dl-ok,.dl-go) svg{width:13px;height:13px}\n.dl-go{align-self:flex-end;min-height:44px;padding:0 20px;border-radius:22px;font-size:calc(13.5px*var(--sc,1))}\n.dl-box{--sc:.86;margin-left:30px;padding:14px;border-radius:18px;background:var(--gl);box-shadow:inset 0 0 0 1px var(--ln)}\n.dl-box .fp-cal{border:0!important;background:none!important;box-shadow:none!important;padding:0!important}\n.dl-box>.fp-b,.dl-tray>.fp-b{margin:0!important;padding:0;background:none}\n.dl-tray>.fp-b[data-type=checkbox]{--sc:.84;margin-left:30px!important;padding:2px 0 4px}\n.dl-fk{align-self:flex-end;display:flex;align-items:center;gap:9px;padding:9px 14px;border-radius:19px;background:var(--gl);box-shadow:inset 0 0 0 1px var(--ln);color:var(--mt);font-size:13px}.dl-fk svg{width:12px;height:12px;color:var(--p)}\n.dlg:not(.is-edit) .dl-tray.in:not(.stay)>:not(.dl-os){animation:dlIn 240ms var(--ease-out) both}\n.dlg:not(.is-edit) .dl-tray.in:not(.stay) .dl-o{animation:dlIn 240ms var(--ease-out) both;animation-delay:calc(min(var(--d),7)*38ms);transform-origin:100% 50%}\n/* Eingabe */\n.dl-f{flex:none;position:relative;z-index:2;padding:4px 12px calc(10px + env(safe-area-inset-bottom,0px))}\n.dl-c{display:flex;align-items:center;gap:8px;margin:0;padding:5px 5px 5px 17px;min-height:46px;border-radius:23px;background:var(--gl);box-shadow:inset 0 0 0 1px var(--ln);transition:box-shadow 180ms ease,background-color 180ms ease}\n.dl-c:focus-within{background:rgba(255,255,255,.92);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--p) 34%,transparent)}\n/* 16 px nur beim Tippen auf dem Handy: darunter zoomt iOS in das Feld */\n.dl-in,.dl-ph{flex:1;min-width:0;border:0;background:none;outline:none;padding:0;height:36px;line-height:36px;font:400 13.5px var(--ff);color:var(--tx);-webkit-appearance:none;appearance:none}\n@media (pointer:coarse){.dl-in{font-size:16px}}\n.dl-ph,.dl-in::placeholder{color:var(--mt);opacity:1;font-size:13.5px}.dl-ph{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:36px}\n.dl-in:disabled{opacity:1;-webkit-text-fill-color:var(--mt);cursor:default}\n.dl-snd{appearance:none;border:0;position:relative;flex:none;display:grid;place-items:center;width:36px;height:36px;padding:0;border-radius:50%;background:var(--p);color:var(--pt);cursor:pointer;transition:transform 160ms var(--ease-out),background-color 160ms ease,color 160ms ease}\n.dl-snd::after{content:'';position:absolute;inset:-5px}\n.dl-snd svg{width:14px;height:14px;margin:1px 2px 0 0}.dl-snd:active{transform:scale(.94)}.dl-snd:disabled,span.dl-snd{background:color-mix(in srgb,var(--tx) 7%,transparent);color:color-mix(in srgb,var(--tx) 42%,transparent);cursor:default;transform:none}\n.dl-er{max-height:0;opacity:0;padding:0 16px;font-size:12px;line-height:1.35;color:#a3243b;font-weight:500;transition:opacity 160ms ease}.dl-er.on{max-height:60px;opacity:1;padding-bottom:7px}\n.dl-c.shake{animation:dlShake 280ms ease}@keyframes dlShake{20%,60%{transform:translateX(-5px)}40%,80%{transform:translateX(4px)}}\n.dl-l{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 12px;padding:7px 8px 0;font-size:10.5px;line-height:1.35;color:var(--mt);text-align:center}.dl-l:empty{display:none}\n.dl-l nav{display:flex;gap:12px}.dl-l .fp-fl{font:inherit;color:inherit;opacity:1}\n.dl-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}\n/* Editor und feste Ansichten */\n.fp.dlg.is-edit{height:auto;min-height:100%;overflow:visible}.dlg.is-edit .dl-app{height:auto;min-height:100%;overflow:visible}.dlg.is-edit .dl-sc{overflow:visible;-webkit-mask-image:none;mask-image:none}\n.dlg.is-edit .dl-m{animation:none}.dl-prev{display:flex;flex-direction:column;width:100%;opacity:.5;pointer-events:none}\n.dlg.is-edit .dl-sc{scrollbar-width:thin}.dlg.is-edit .dl-log{margin-top:0}\n.dlg .dl-ask{width:100%;margin:0 0 10px!important}\n.dlg.is-edit .dl-tray.in button,.dlg.is-edit .dl-tray.in input{pointer-events:none}\n.dl-off{align-self:center;padding:8px 14px;margin:8px 0!important;border-radius:12px;border:1.5px dashed color-mix(in srgb,var(--tx) 20%,transparent);font-size:12px;color:var(--mt)}\n/* Rechner: schmales Fenster auf dem Verlauf */\n@container (min-width:640px){\n  .dl-app{align-self:center;width:min(420px,calc(100% - 48px));height:min(760px,calc(100% - 48px));border-radius:32px;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.85),0 30px 80px -40px rgba(30,16,50,.35)}\n  .full .dl-app{align-self:stretch;width:100%;height:auto;border-radius:0;box-shadow:none}\n  .full :is(.dl-h,.dl-f,.dl-log,.dl-tray){width:min(640px,100% - 20px);margin-left:auto;margin-right:auto}\n}\n@media (hover:hover) and (pointer:fine){.dl-o:not(.sel):hover,.dl-ib:hover{background:#fff}.dl-mn>:hover{background:var(--cbg)}.dl-sk:hover{color:var(--tx)}}\n@media (prefers-reduced-motion:reduce){.dlg .dl-m.in,.dl-em,.dlg .dl-tray.in *{animation:fpFadeOnly 180ms ease both!important;animation-delay:0s!important}.dl-typ>i{animation:dlDotF 1.1s ease infinite!important}.dl-c.shake{animation:none}.dl-mn{transform:none}.dl-pr b{transition:none}}\n@keyframes dlDotF{50%{opacity:.9}}\n\n/* Alle Infos zur Stelle (Google-Jobsuche) */\n.fp-job{margin:22px 0 4px;border-top:1px solid color-mix(in srgb,var(--tx,#111) 12%,transparent);font-size:15px;line-height:1.55;text-align:left}\n.fp-job summary{display:flex;align-items:center;justify-content:space-between;min-height:48px;cursor:pointer;font-weight:600;list-style:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent}\n.fp-job summary::-webkit-details-marker{display:none}\n.fp-job summary::after{content:\"\";width:8px;height:8px;margin:-4px 4px 0 0;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform 200ms var(--ease-out)}\n.fp-job[open] summary::after{transform:translateY(4px) rotate(225deg)}\n.fp-job h2{margin:4px 0 12px;font-size:19px;line-height:1.3}\n.fp-job dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 16px;margin:0 0 14px}.fp-job dt{opacity:.65}.fp-job dd{margin:0;font-weight:500}\n.fp-job p{margin:0 0 12px}.fp-job ul{margin:0 0 12px;padding-left:20px}\n\n/* ===== Karten zum Durchwischen (Karten-Slider und Bildkarten als Slider) ===== */\n.fp-slw{position:relative}\n.fp-slw>.sl-tr,.fp-opts.fp-cover.sl-tr{display:flex;grid-template-columns:none;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding-inline:var(--pad,20px);overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;margin:0 calc(-1*var(--pad,20px));padding:6px var(--pad,20px) 14px;outline:none}\n.fp-slw>.sl-tr::-webkit-scrollbar{display:none}\n.fp-slw>.sl-tr>*{flex:0 0 min(82%,340px);width:auto;min-width:0;scroll-snap-align:start}\n.fp-slw>.slw-m>*{flex-basis:min(62%,260px)}\n.fp-slw>.slw-s>*{flex-basis:min(43%,190px)}\n.fp-slw>.sl-tr:focus-visible{outline:2px solid var(--p);outline-offset:-2px;border-radius:var(--r)}\n@media (hover:hover) and (pointer:fine){.fp:not(.is-edit) .fp-slw>.sl-tr{cursor:grab}}\n.fp-slw>.sl-tr.drag{scroll-snap-type:none;cursor:grabbing;user-select:none;-webkit-user-select:none}\n.fp-slw>.sl-tr.drag *{cursor:grabbing}\n.sl-n{display:flex;align-items:center;justify-content:center;gap:14px;min-height:20px}\n.sl-d{display:flex;gap:6px;align-items:center}\n.sl-d i{width:7px;height:7px;border-radius:9px;background:color-mix(in srgb,var(--tx) 18%,transparent);transition:transform 220ms var(--ease-out),background-color 220ms ease}\n.sl-d i.on{background:var(--p);transform:scale(1.3)}\n.sl-a{display:none;appearance:none;border:0;width:36px;height:36px;border-radius:50%;padding:9px;cursor:pointer;background:var(--sf);color:var(--tx);transition:transform 160ms var(--ease-out),opacity 160ms ease}\n.sl-a svg{display:block;width:18px;height:18px}\n.sl-a:active{transform:scale(.94)}\n.sl-a:disabled{opacity:.3;cursor:default}\n@media (hover:hover) and (pointer:fine){.sl-a{display:block}}\n.sl-c{position:relative;display:flex;flex-direction:column;overflow:hidden;border-radius:var(--r);background:var(--sf);isolation:isolate}\n.sl-i{display:block;aspect-ratio:var(--slr,4/3);overflow:hidden;flex:none}\n.sl-i img{display:block;width:100%;height:100%;object-fit:cover;background-size:cover;-webkit-user-drag:none}\n.sl-x{display:flex;flex-direction:column;gap:5px;flex:1;padding:14px 16px 16px;font-size:calc(14.5px*var(--sc,1));line-height:1.45;color:var(--mt)}\n.sl-x b{font:650 calc(17px*var(--sc,1))/1.25 var(--hf);color:var(--tx)}\n.sl-b{appearance:none;border:0;align-self:flex-start;margin-top:auto;min-height:44px;padding:0 18px;border-radius:var(--br,12px);background:var(--p);color:var(--pt,#fff);font:600 calc(14.5px*var(--sc,1))/1 var(--ff);cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform 160ms var(--ease-out)}\n.sl-x>*+.sl-b{transform-origin:left center}\n.sl-x>span+.sl-b,.sl-x>b+.sl-b{margin-top:10px}\n.sl-b:active{transform:scale(.97)}\n.fp-sls.ov .sl-c:not(.ni){aspect-ratio:var(--slr,4/5)}\n.fp-sls.ov .sl-c:not(.ni) .sl-i{position:absolute;inset:0;aspect-ratio:auto;z-index:-1}\n.fp-sls.ov .sl-c:not(.ni) .sl-x{justify-content:flex-end;flex:1;color:rgba(255,255,255,.88);background:linear-gradient(to top,rgba(0,0,0,.76),rgba(0,0,0,.32) 42%,transparent 72%)}\n.fp-sls.ov .sl-c:not(.ni) .sl-x b{color:#fff}\n\n/* ===== Wisch-Karten ===== */\n.fp-sw{--swr:4/5}\n.fp:has(.sw-dk){overflow-x:clip}\n.sw-dk{position:relative;width:min(100%,340px);aspect-ratio:var(--swr);margin:4px auto 44px;outline:none;border-radius:22px;user-select:none;-webkit-user-select:none}\n.sw-dk:focus-visible{outline:2px solid var(--p);outline-offset:6px}\n.sw-c{position:absolute;inset:0;transform-origin:50% 100%;touch-action:pan-y;cursor:grab;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;transition:transform 340ms var(--ease-out),opacity 220ms ease}\n.sw-c.drag{transition:none;cursor:grabbing}\n.sw-c.far{opacity:0}\n.sw-c.out{pointer-events:none;transition-property:transform,opacity}\n.is-edit .sw-c{cursor:inherit}\n.sw-in{position:absolute;inset:0;overflow:hidden;border-radius:22px;background:var(--sf);box-shadow:0 0 0 1px color-mix(in srgb,var(--tx) 7%,transparent),0 14px 30px -16px rgba(17,19,24,.4)}\n.sw-im{position:absolute;inset:0;background:var(--sf) center/cover no-repeat;display:grid;place-items:center}\n.sw-in.ni .sw-im{background:linear-gradient(150deg,color-mix(in srgb,var(--p) 26%,var(--bg)),color-mix(in srgb,var(--p) 7%,var(--bg)))}\n.sw-e{font-size:76px;line-height:1;color:var(--p);transform:translateY(-18%)}\n.sw-e svg{display:block;width:76px;height:76px}\n.sw-l{position:absolute;inset:auto 0 0;padding:64px 20px 20px;display:flex;flex-direction:column;gap:3px;color:#fff;background:linear-gradient(to top,rgba(0,0,0,.74),rgba(0,0,0,.36) 52%,transparent)}\n.sw-l b,.sl-x b{overflow-wrap:anywhere;hyphens:auto}\n.sw-l b{font:700 calc(22px*var(--sc,1))/1.15 var(--hf);letter-spacing:-.015em}\n.sw-l small{font-size:calc(14px*var(--sc,1));line-height:1.35;opacity:.9}\n.sw-in.ni .sw-l{background:none;color:var(--tx)}\n.sw-s{position:absolute;top:20px;padding:8px 13px;border-radius:12px;font:700 15px/1 var(--ff);font-style:normal;background:#fff;opacity:0;box-shadow:0 6px 18px -6px rgba(0,0,0,.4);transition:opacity 160ms ease}\n.sw-c.drag .sw-s{transition:none}\n.sw-s.y{left:18px;color:#16834f;transform:rotate(-8deg)}\n.sw-s.n{right:18px;color:#c03636;transform:rotate(8deg)}\n.sw-c.out.y .sw-s.y,.sw-c.out.n .sw-s.n{opacity:1}\n.sw-in.hint{animation:swHint 1100ms var(--ease-in-out) 700ms 1}\n@keyframes swHint{0%,100%{transform:none}28%{transform:translateX(26px) rotate(4deg)}64%{transform:translateX(-22px) rotate(-3.5deg)}}\n.sw-b{display:flex;align-items:center;justify-content:center;gap:22px}\n.sw-k{appearance:none;border:0;width:62px;height:62px;border-radius:50%;display:grid;place-items:center;cursor:pointer;background:var(--bg);box-shadow:0 0 0 1px color-mix(in srgb,var(--tx) 10%,transparent),0 10px 22px -12px rgba(17,19,24,.45);-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform 160ms var(--ease-out)}\n.sw-k svg{width:27px;height:27px}\n.sw-k.n{color:#d64545}\n.sw-k.y{color:#1f9a63}\n.sw-k:active{transform:scale(.92)}\n.sw-m{display:flex;flex-direction:column;align-items:center;min-width:74px}\n.sw-ct{font-size:13px;color:var(--mt);font-variant-numeric:tabular-nums;white-space:nowrap}\n.sw-u,.sw-ag,.rb-o{appearance:none;border:0;background:none;min-height:44px;padding:0 12px;font:500 13.5px/1 var(--ff);color:var(--tx);cursor:pointer;border-radius:10px;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform 160ms var(--ease-out),opacity 160ms ease}\n.sw-u{margin:-6px 0 -14px}\n.sw-u:disabled{opacity:0;pointer-events:none}\n.sw-u:active,.sw-ag:active,.rb-o:active{transform:scale(.97)}\n.sw-r{display:flex;flex-direction:column;align-items:center;text-align:center;padding:24px 16px 10px;border-radius:22px;background:var(--sf)}\n.sw-rt{font-size:13.5px;color:var(--mt)}\n.sw-rs{font:700 calc(23px*var(--sc,1))/1.2 var(--hf);letter-spacing:-.015em;margin:4px 0 0;color:var(--tx);text-wrap:balance}\n.sw-rs::first-letter{text-transform:uppercase}\n.sw-rm{font-size:13.5px;line-height:1.45;color:var(--mt);margin-top:8px}\n.sw-rf{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:18px;width:100%}\n.sw-rc{width:calc((100% - 24px)/3);max-width:96px;display:flex;flex-direction:column;gap:6px}\n.sw-ri{aspect-ratio:1;border-radius:14px;background:color-mix(in srgb,var(--p) 12%,var(--bg)) center/cover no-repeat;display:grid;place-items:center}\n.sw-ri .sw-e{font-size:30px;transform:none}\n.sw-ri .sw-e svg{width:30px;height:30px}\n.sw-rc small{font-size:12px;line-height:1.3;color:var(--tx);overflow-wrap:anywhere}\n.sw-ag{margin-top:8px;color:var(--p)}\n.fp-sw.end.in .sw-r{animation:swIn 280ms var(--ease-out) both}\n.fp-sw.end.in .sw-rc{animation:swIn 280ms var(--ease-out) both;animation-delay:calc(90ms + var(--i)*45ms)}\n@keyframes swIn{from{opacity:0;transform:translateY(8px) scale(.97)}}\n\n/* ===== Rubbelkarte ===== */\n.fp-rub{position:relative;width:min(100%,360px);aspect-ratio:16/10;margin:4px auto 0;border-radius:20px;overflow:hidden;isolation:isolate;user-select:none;-webkit-user-select:none;box-shadow:0 0 0 1px color-mix(in srgb,var(--tx) 9%,transparent),0 18px 36px -22px rgba(17,19,24,.5)}\n.rb-r{position:absolute;inset:0;background:#fff}\n.fp-rub .fr{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;padding:14px;visibility:hidden}\n.fp-rub.won .fr.w,.fp-rub.lost .fr.l{visibility:visible}\n.fp-rub .fr.w{background:radial-gradient(circle at 50% 38%,#fffaf0,#ffe9b4);color:#6b4100}\n.fp-rub .fr.l{background:#f4f4f5;color:#52525b}\n.fp-rub .fr svg{width:38px;height:38px}\n.fp-rub .fr small{font:650 16px/1.25 var(--ff)}\n.fp-rub .fr b{font:800 46px/1 var(--hf);letter-spacing:-.035em}\n.rb-c{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab;color:#d9a93c;background:linear-gradient(135deg,rgba(255,255,255,.42),transparent 38%,rgba(255,255,255,.3) 52%,transparent 66%,rgba(0,0,0,.2)),currentColor;transition:opacity 420ms ease;-webkit-tap-highlight-color:transparent}\n.lk-silver .rb-c{color:#b4b9c2}\n.lk-brand .rb-c{color:var(--p)}\n.fp-rub.rd .rb-c{background:none}\n.is-edit .rb-c{touch-action:auto;cursor:inherit}\n.rb-l{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;pointer-events:none;font:700 17px/1.2 var(--ff);color:#3f2a00;transition:opacity 200ms ease}\n.rb-l svg{width:34px;height:34px}\n.lk-silver .rb-l{color:#23262c}\n.lk-brand .rb-l{color:var(--pt,#fff)}\n.fp:not(.is-edit) .fp-rub.rd:not(.go) .rb-l svg{animation:rbHint 1300ms var(--ease-in-out) 600ms 2}\n@keyframes rbHint{0%,100%{transform:none}25%{transform:translateX(16px)}75%{transform:translateX(-16px)}}\n.fp-rub.go .rb-l{opacity:0}\n.fp-rub.done .rb-c{opacity:0;pointer-events:none}\n.fp-rub.done.won .fr.w :is(svg,b){animation:rbWin 280ms var(--ease-out)}\n@keyframes rbWin{from{transform:scale(.9)}60%{transform:scale(1.05)}}\n.rb-o{display:block;margin:8px auto 0;color:var(--mt);transition:opacity 200ms ease,transform 160ms var(--ease-out)}\n.fp-rub.go+.rb-o{opacity:0;pointer-events:none}\n.rb-o+.fp-los-h{margin-top:2px}\n@media (prefers-reduced-motion:reduce){\n  .sw-in.hint,.fp:not(.is-edit) .fp-rub.rd:not(.go) .rb-l svg,.fp-rub.done.won .fr.w :is(svg,b){animation:none}\n  .sw-c:not(.drag){transition:opacity 200ms ease}\n  .fp-sw.end.in .sw-r,.fp-sw.end.in .sw-rc{animation:fpTkFade 200ms ease both}\n  .sl-d i{transition:background-color 200ms ease}\n}\n\n/* ---------- Lebendige Szene (FP.scene in player.js) ---------- */\n.sc-sky{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}\n.sc-sky>i{position:absolute;inset:0}\n.sc-sky .a{background:linear-gradient(#b9cef5 0,#dcd6ee 17%,#ffdcc2 40%,#fff3e8 64%,#fffcf9)}\n.sc-sky .b{background:linear-gradient(#97ccff 0,#c4e2ff 34%,#eef7ff 62%,#fbfdff);opacity:0}\n.sc-sky .c{background:linear-gradient(#0f1533 0,#1c2550 40%,#262f60 70%,#222a55);opacity:0}\n.sc-sky .c i{position:absolute;width:var(--z);height:var(--z);border-radius:50%;background:#fff}\n/* Sterne funkeln in drei Gruppen: drei Ebenen statt 26 */\n.sc-sky .c b{position:absolute;inset:0 0 auto;height:34svh;opacity:.75;animation:scTw 4.4s ease-in-out infinite alternate}.sc-sky .c b:nth-child(2){animation-delay:-1.6s}.sc-sky .c b:nth-child(3){animation-delay:-3.1s}\n/* Szene auf wei\u00dfem Grund (\u201ewerkstatt\u201c): kein Himmel, Figuren laufen als Bildstreifen */\n.fp-sc.cl{--sh:min(82cqw,46svh,500px);height:var(--sh);margin:0 0 -8px;-webkit-mask-image:linear-gradient(transparent 0,#000 5%,#000 95%,transparent);mask-image:linear-gradient(transparent 0,#000 5%,#000 95%,transparent)}\n.fp-sc.cl.md{--sh:min(74cqw,36svh,440px)}\n.fp-sc.cl.sm{--sh:min(54cqw,25svh,280px)}\n.fp-sc.cl .sc-v{margin-left:calc(var(--sh)*-.60976)}\n.sc-ls{position:absolute;inset:0}.fp-sc.cl:not(.on) .sc-ls{opacity:0}\n.sc-l{position:absolute;opacity:0;transition:opacity 180ms ease}\n.sc-l>div{position:absolute;inset:0;overflow:hidden}\n.sc-l img{position:absolute;left:0;top:0;height:100%;max-width:none;display:block}\n.sc-t{position:absolute;opacity:0;z-index:2;max-width:none}\n.sc-l>b{position:absolute;bottom:calc(100% + .5em);transform:translateX(-50%);padding:.34em .7em .36em;border-radius:99px;background:var(--tx);color:var(--bg);font:700 clamp(7px,1.9cqw,10px)/1 var(--ff);box-shadow:0 3px 10px -3px rgba(40,44,24,.5)}\n.sc-l>b::after{content:'';position:absolute;left:50%;bottom:-.22em;width:.5em;height:.5em;margin-left:-.25em;background:inherit;transform:rotate(45deg);border-radius:1px}\n@keyframes scTw{from{opacity:.2}to{opacity:.85}}\n.fp.has-sc>:is(.fp-foot,.fp-top){position:relative;z-index:2}\n.fp-sc{position:relative;z-index:1;flex:none;height:min(80cqw,42svh,430px);margin:2px 0 6px;overflow:hidden;pointer-events:none;transition:height 520ms var(--ease-in-out);-webkit-mask-image:linear-gradient(transparent 0,#000 7%,#000 93%,transparent);mask-image:linear-gradient(transparent 0,#000 7%,#000 93%,transparent)}\n.fp-sc.sm{height:min(50cqw,25svh,250px)}\n.sc-v{position:absolute;left:50%;top:0;height:100%;aspect-ratio:1200/984;margin-left:calc(min(80cqw,42svh,430px)*-.60976);transition:transform 1100ms var(--ease-in-out),margin 520ms var(--ease-in-out);will-change:transform}\n.fp-sc.sm .sc-v{margin-left:calc(min(50cqw,25svh,250px)*-.60976)}\n.sc-v>*{position:absolute}\n:is(.sc-i,.sc-c,.sc-sh,.sc-k,.sc-f){inset:0;width:100%;height:100%;display:block}\n.sc-c{opacity:0}.fp-sc.on .sc-c{opacity:1}.fp-sc.on .sc-i{visibility:hidden}\n.sc-sh{transition:opacity 500ms ease}.sc-sh.n,.fp-sc.nt .sc-sh{opacity:0}.fp-sc.nt .sc-sh.n{opacity:1}\n/* Sonne: Scheibe, Hof und langsam drehende Strahlen */\n.sc-sun{left:4%;top:34%;width:19%;aspect-ratio:1}\n.sc-sun i{position:absolute;border-radius:50%}\n.sc-sun .d{inset:21%;background:radial-gradient(circle at 36% 32%,#fffdf2,#ffe08a 46%,#ffc23d 78%,#ffb02e);box-shadow:0 0 26px 6px rgba(255,205,96,.75)}\n.sc-sun .d.w{background:radial-gradient(circle at 36% 32%,#ffe6c2,#ffa95e 52%,#ff8440);box-shadow:none}\n.sc-sun .h{inset:-95%;background:radial-gradient(closest-side,rgba(255,226,140,.78),rgba(255,214,120,.30) 38%,rgba(255,214,120,.10) 64%,transparent)}\n.sc-sun .r{inset:-150%;opacity:0}.sc-sun .r img{display:block;width:100%;height:100%;animation:scSpin 90s linear infinite}\n@keyframes scSpin{to{transform:rotate(1turn)}}\n.sc-moon{left:8%;top:6%;width:11%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 34% 30%,#fff,#e6e9f7 52%,#b9c1e2);box-shadow:0 0 34px 8px rgba(190,203,255,.34),0 0 90px 30px rgba(150,168,255,.18);opacity:0}\n.sc-moon::before{content:'';position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 62% 38%,rgba(140,150,190,.42) 0 9%,transparent 10%),radial-gradient(circle at 40% 66%,rgba(140,150,190,.34) 0 13%,transparent 14%),radial-gradient(circle at 70% 70%,rgba(140,150,190,.3) 0 6%,transparent 7%)}\n.sc-gl{inset:-20%;background:radial-gradient(circle at 27% 22%,rgba(255,240,196,.62),rgba(255,236,184,.22) 30%,transparent 58%);opacity:0}\n.sc-w{height:auto;opacity:.95}\n.sc-w.w1{left:-9%;top:8%;width:36%}.sc-w.w2{left:78%;top:-1%;width:27%}\n/* Strom: feine Leitung, Lichtpunkte laufen in Flussrichtung */\n.sc-f .fl{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity 400ms ease,visibility 0s 400ms;--c:63,240,154}.sc-f .f1{--c:255,205,70}\n.sc-f i{position:absolute;inset:0;animation:6s linear infinite paused}\n.sc-f i::before{content:'';position:absolute;left:-1.6%;top:-1.95%;width:3.2%;aspect-ratio:1;border-radius:50%;background:radial-gradient(closest-side,#fff 0,rgb(var(--c)) 26%,rgba(var(--c),.55) 44%,transparent)}\n.fp-sc.e2 .f2,.fp-sc.e3 .f3,.fp-sc.e1[data-roof=sattel] .f1.sattel,.fp-sc.e1[data-roof=pult] .f1.pult,.fp-sc.e1[data-roof=flach] .f1.flach{opacity:1;visibility:visible;transition-delay:0s}\n:is(.fp-sc.e2 .f2,.fp-sc.e3 .f3,.fp-sc.e1 .f1) i{animation-play-state:running}\n.sc-k .cb{stroke:#20242c;stroke-width:8;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:100;opacity:0}\n.fp-sc.cbl .cb{stroke-dashoffset:0;opacity:1;transition:stroke-dashoffset 420ms var(--ease-out),opacity 60ms linear}\n.sc-chip{position:absolute;right:max(16px,calc(50% - min(46cqw,320px)));top:9%;display:flex;align-items:baseline;gap:6px;padding:9px 14px 9px 12px;border-radius:99px;background:rgba(255,255,255,.88);box-shadow:0 0 0 1px rgba(255,255,255,.75),0 10px 26px -10px rgba(40,56,96,.38);color:#17203a;font:600 13px/1 var(--ff)}\n.sc-chip b{min-width:1.25em;text-align:right;font-size:21px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}\n/* Text und Karten auf Abendhimmel */\n/* Zwei Spalten ohne Bild: Rahmen und Farbe zeigen die Wahl, der Kreis h\u00e4tte neben langen W\u00f6rtern keinen Platz */\n.fp.has-sc .fp-opts.grid .fp-opt:not(:has(.ico,.im)){padding:16px 8px;justify-content:center;min-height:56px}.fp.has-sc .fp-opts.grid .fp-opt:not(:has(.ico,.im)) .chk{display:none}\n.fp.has-sc .fp-facts b{color:var(--tx)}.fp.has-sc:not(.sc-n) .fp-facts.fa-card{--sf:rgba(255,255,255,.82)}\n.fp.has-sc .fp-body{padding-top:8px}\n.fp.sc-n{--tx:#fff;--mt:#c3cae8;--sf:rgba(255,255,255,.10);--bg:#1c2550;color:var(--tx)}\n/* Abendseiten: Bild-Logos sind meist f\u00fcr hellen Grund gemacht, eine helle Fl\u00e4che h\u00e4lt sie lesbar */\n.fp.sc-n .fp-logo img{background:#fff;border-radius:2px;box-shadow:0 0 0 7px #fff}\n.fp.has-sc:not(.sc-n) .fp-opt:not(.sel){--sf:rgba(255,255,255,.78)}\n/* L\u00fcfter der W\u00e4rmepumpe: sechs Stellungen, die Grafikkarte schiebt den Streifen */\n.sc-fan{overflow:hidden;opacity:0;visibility:hidden;transition:opacity 300ms ease,visibility 0s 300ms}\n.sc-fan img{position:absolute;left:0;top:0;width:600%;height:100%;max-width:none;animation:scFan .42s steps(6) infinite paused}.sc-fan .fn,.fp-sc.nt .sc-fan .fd{opacity:0}.fp-sc.nt .sc-fan .fn{opacity:1}\n.fp-sc.e4 .sc-fan{opacity:1;visibility:visible;transition-delay:0s}.fp-sc.e4 .sc-fan img{animation-play-state:running}\n@keyframes scFan{to{transform:translateX(-100%)}}\n.fp-sc.e4.e1 .f4,.fp-sc.e4.e2 .f4,.fp-sc.e4.nt .f4{opacity:1;visibility:visible;transition-delay:0s}.fp-sc.e4 .f4 i{animation-play-state:running}\n/* Schl\u00fcssel: schwebt vor dem Haus, fliegt zum Schloss oder verschwindet nach oben */\n.sc-key{left:57%;top:43%;width:13%;opacity:0;visibility:hidden;transform:translateY(8%) scale(.92);transition:transform 420ms var(--ease-out),opacity 220ms ease,visibility 0s 420ms}\n.sc-key canvas{display:block;width:100%;height:auto;animation:scHov 3.4s ease-in-out infinite alternate}\n.sc-key i{position:absolute;left:8%;bottom:-9%;width:84%;aspect-ratio:3.2;border-radius:50%;background:radial-gradient(closest-side,rgba(30,24,40,.42),rgba(30,24,40,.16) 55%,transparent)}\n.sc-key.a{opacity:1;visibility:visible;transform:none;transition-delay:0s}\n.sc-key.in{opacity:0;visibility:hidden;transform:translate(-150%,-4%) scale(.3);transition:transform 560ms var(--ease-in-out),opacity 140ms ease 440ms,visibility 0s 600ms}\n.sc-key.weg{transform:translateY(-34%) scale(.94);transition:transform 420ms var(--ease-out),opacity 280ms ease,visibility 0s 420ms}\n@keyframes scHov{from{transform:translateY(-3%)}to{transform:translateY(3%)}}\n/* Schnellwahl \u00fcber dem Regler */\n.fp-mrl{font-size:13px;color:var(--mt);margin:0 0 8px;text-align:center}\n.fp-mrk{display:flex;gap:8px;margin:0 0 14px}\n.fp-mrk button{flex:1;min-width:0;height:44px;border:1px solid color-mix(in srgb,var(--tx) 12%,transparent);border-radius:calc(var(--r)*.8);background:var(--sf);color:var(--tx);font:600 15px/1 var(--ff);font-variant-numeric:tabular-nums;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;transition:transform 140ms var(--ease-out),background-color 160ms ease,border-color 160ms ease}\n.fp-mrk button[aria-pressed=true]{background:color-mix(in srgb,var(--p) 26%,#fff);border-color:var(--p)}\n.fp-mrk button:active{transform:scale(.97)}\n@media (hover:hover) and (pointer:fine){.fp-mrk button:hover{border-color:var(--p)}}\n.fp.has-sc:not(.sc-n) .fp-mrk button:not([aria-pressed=true]){--sf:rgba(255,255,255,.78)}\n@media (prefers-reduced-motion:reduce){.fp-sc,.sc-v{transition:none}.sc-sun .r img,.sc-sky .c b,.sc-fan img,.sc-key canvas{animation:none}.sc-f{display:none}.sc-key,.sc-key.in,.sc-key.weg{transform:none;transition:opacity 250ms ease,visibility 0s 250ms}}\n";
(function(){
"use strict";
var FP = {};
var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
/* Hervorhebung __Wort__: Schwung (wie Onepage: flacher Bogen, feine Linie) und Kreis als SVG; Marker, Fläche, Rahmen usw. per CSS (Klasse hl-* am Element) */
var UL = '<svg class="fp-ulsv u" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M 0,30 q 50,-35 100,0"/></svg><svg class="fp-ulsv c" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M 54,4 C 82,3 99,10 98,21 C 97,33 74,38 48,37 C 20,36 2,30 3,19 C 4,9 22,3 44,4 C 50,4 57,6 62,8"/></svg>';
function stripInk(text){ return String(text).replace(/\{farbe:#[0-9a-f]{6}\}|\{\/farbe\}/gi, '').replace(/\{anim:@?[\w-]{1,40}(?:\*[\d.]{1,4})?\}\s?/g, ''); }
FP.stripInk = stripInk;
/* Nur Textknoten einfärben. Generierte Linkattribute und SVGs bleiben intakt. */
function renderInk(html){
  if(html.indexOf('{farbe:') < 0) return html;
  var ink = '';
  return html.split(/(<[^>]+>)/g).map(function(part){
    if(part.charAt(0) === '<') return part;
    return part.split(/(\{farbe:#[0-9a-f]{6}\}|\{\/farbe\})/gi).map(function(run){
      if(/^\{farbe:#[0-9a-f]{6}\}$/i.test(run)){ ink = run.slice(7, -1); return ''; }
      if(run === '{/farbe}'){ ink = ''; return ''; }
      return ink && run ? '<span style="color:'+ink+'">'+run+'</span>' : run;
    }).join('');
  }).join('');
}
var md = function(s){ return renderInk(esc(s).replace(/\*\*\*(.+?)\*\*\*/g,'<strong><em>$1</em></strong>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*\w])\*(?![\s*])([^*\n]+?)\*(?![*\w])/g,'$1<em>$2</em>').replace(/\+\+(.+?)\+\+/g,'<u>$1</u>').replace(/==(.+?)==/g,'<span class="fp-hl">$1</span>').replace(/__(.+?)__/g,'<span class="fp-ul">$1'+UL+'</span>').replace(/\[\[(.+?)\]\]/g,'<mark class="fp-mk">$1</mark>').replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\{anim:(@?[\w-]{1,40})(?:\*(\d(?:\.\d{1,2})?))?\}/g, animTok).replace(/\n/g,'<br>')); };
FP.esc = esc; FP.md = md;

/* Animierte Icons im Text, eingefügt wie ein Emoji: {anim:herz}. Eingebaute Icons sind SVG mit CSS-Animation
   (Akzentfarbe, so groß wie der Text), {anim:@id} spielt eine eigene Lottie-Datei aus theme.anims ab. */
var AI_SVG = function(body){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>'; };
FP.ANIM_ICONS = {
  check:['Haken', '<circle cx="12" cy="12" r="9" opacity=".25"/><path class="ai-draw" pathLength="20" d="M7.5 12.5l3 3 6-6.5"/>'],
  herz:['Herz', '<path fill="currentColor" stroke="none" d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 00-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 000-7.8z"/>'],
  stern:['Stern', '<path fill="currentColor" stroke-width="1.2" d="M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36 6.3 20.36l1.09-6.35-4.62-4.5 6.38-.93z"/>'],
  funkeln:['Funkeln', '<path class="ai-s1" fill="currentColor" stroke="none" d="M11 2l1.9 5.1L18 9l-5.1 1.9L11 16l-1.9-5.1L4 9l5.1-1.9z"/><path class="ai-s2" fill="currentColor" stroke="none" d="M18.5 13.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/>'],
  glocke:['Glocke', '<g class="ai-bell"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 01-3.4 0"/></g>'],
  pfeil:['Pfeil', '<path class="ai-arr" d="M5 12h14M13 6l6 6-6 6"/>'],
  daumen:['Daumen hoch', '<g class="ai-thumb"><path d="M7 10v11H3V10h4z"/><path d="M7 10l4-8a3 3 0 013 3v4h5.5a2 2 0 012 2.3l-1.4 8a2 2 0 01-2 1.7H7"/></g>'],
  feuer:['Feuer', '<path class="ai-flame" fill="currentColor" fill-opacity=".18" d="M12 22c4 0 7-2.7 7-7 0-4-3-6.5-4-9.5-1 2.5-2.5 3.5-4 4 0-2.5-1-5-3-7.5C8 6 5 9.5 5 15c0 4.3 3 7 7 7z"/>'],
  uhr:['Uhr', '<circle cx="12" cy="12" r="9"/><path class="ai-hand" d="M12 12V6.5"/><path d="M12 12l3 2"/>'],
  geschenk:['Geschenk', '<g class="ai-gift"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 010-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 010 5"/></g>'],
  blitz:['Blitz', '<path class="ai-bolt" fill="currentColor" fill-opacity=".2" d="M13 2L4 14h7l-1 8 9-12h-7z"/>'],
  rakete:['Rakete', '<g class="ai-rocket"><path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 00-2.9-.1z"/><path d="M12 15l-3-3a22 22 0 012-4A12.9 12.9 0 0122 2c0 2.7-.8 7.5-6 11a22 22 0 01-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/></g>'],
  punkt:['Live-Punkt', '<circle class="ai-ring" cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>']
};
/* Größe als Faktor zur Textgröße: {anim:herz*2} = doppelt so groß (0,5 bis 4) */
function animTok(all, name, scale){
  var sc = scale ? Math.max(0.5, Math.min(4, +scale)) : 1, da = name + (sc !== 1 ? '*' + sc : ''), sty = sc !== 1 ? ' style="--ais:'+sc+'"' : '';
  if(name.charAt(0) === '@') return '<span class="fp-ai fp-ail" data-ai="'+da+'" data-ail="'+esc(name.slice(1))+'"'+sty+' contenteditable="false" aria-hidden="true"></span>';
  var ic = FP.ANIM_ICONS[name]; if(!ic) return all;
  return '<span class="fp-ai ai-'+name+'" data-ai="'+da+'"'+sty+' contenteditable="false" role="img" aria-label="'+ic[0]+'">'+AI_SVG(ic[1])+'</span>';
}

/* Lottie im Block „Animation“ und als Icon im Text abspielen. Gibt eine Aufräumfunktion zurück. */
FP.playAnims = function(root, f){
  var anims = [], reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, lib = (f && f.theme && f.theme.anims) || [];
  var parse = function(raw){ if(!raw) return null; try{ return typeof raw === 'string' ? JSON.parse(raw) : raw; }catch(e){ return null; } };
  var load = function(el, data, src, loop, speed){
    if(!data && !src) return;
    FP.lottieLib(function(L){
      if(!el.isConnected || el.getAttribute('data-on')) return;
      try{ var a = L.loadAnimation({container:el, renderer:'svg', loop:loop, autoplay:!reduce, animationData:data || undefined, path:data ? undefined : src}); if(speed && speed !== 1) a.setSpeed(speed); anims.push(a); el.setAttribute('data-on', '1'); }catch(e){}
    });
  };
  root.querySelectorAll('[data-lot]').forEach(function(el){ load(el, parse(el.getAttribute('data-json')), el.getAttribute('data-src'), el.getAttribute('data-loop') !== '0', +el.getAttribute('data-speed') || 1); });
  root.querySelectorAll('[data-ail]').forEach(function(el){ var it = lib.filter(function(x){ return x.id === el.getAttribute('data-ail'); })[0]; if(it) load(el, parse(it.json), it.src, true, 1); });
  return function(){ anims.forEach(function(a){ try{ a.destroy(); }catch(e){} }); };
};
/* Bewegte Grafik (Element „Grafik“): lädt nur die eine Zeichnung und setzt sie als SVG ein, damit sie die Farben des Funnels annimmt.
   Spielt einmal, sobald sie zu sehen ist; wird dieselbe Seite nur neu gezeichnet, steht sofort das Endbild. Dateien erzeugt src/grafiken.mjs. */
FP.GRAF_T = {lila:'#c9bfff', blau:'#c3dcff', gruen:'#bde9d8', warm:'#ffd8ad', grau:'#d6d6dc'};
FP.grafC = {}; FP.grafN = 0; var grafOff = {};
FP.grafLoad = function(k){
  if(FP.grafC[k]) return FP.grafC[k];
  var h = location.hostname, own = location.protocol !== 'file:' && /(^|\.)taptell\.de$|^localhost$|^127\./.test(h);
  var c = FP.grafC[k] = {t:'', p:fetch((own ? '' : 'https://taptell.de') + '/assets/grafik/' + k + '.svg').then(function(r){ if(!r.ok) throw 0; return r.text(); }).then(function(t){ if(t.slice(0, 4) !== '<svg') throw 0; c.t = t; })};
  c.p.catch(function(){ delete FP.grafC[k]; }); return c;
};
if(window.customElements && !customElements.get('tt-graf')) (function(){
  function G(){ return Reflect.construct(HTMLElement, [], G); }
  G.prototype = Object.create(HTMLElement.prototype); G.prototype.constructor = G;
  G.prototype.connectedCallback = function(){
    var el = this, k = el.getAttribute('art'), c = FP.grafLoad(k), id = el.getAttribute('data-id') + k, mini = el.hasAttribute('still'), last = grafOff[id], still = mini || !!last && last !== el && !last.isConnected && (!last._off || Date.now() - last._off < 500); el._off = 0; if(!mini) grafOff[id] = el;
    var put = function(){ if(!el.isConnected || !c.t) return; el.innerHTML = c.t.replace(/(id="|url\(#)(pop\w*)/g, '$1$2-g' + (++FP.grafN)).replace(/-g(\d+)/g, '-g' + FP.grafN); el.play(still); };
    if(c.t) put(); else c.p.then(put, function(){});
  };
  G.prototype.disconnectedCallback = function(){ this._off = Date.now(); if(this._io) this._io.disconnect(); clearTimeout(this._t); };
  G.prototype.play = function(still){
    var el = this, s = el.firstElementChild, A = s && s.getAnimations ? s.getAnimations({subtree:true}) : []; if(!A.length) return;
    if(still) A.forEach(function(a){ a.finish(); });
    if(el.hasAttribute('still') || (still && !el.hasAttribute('loop'))) return;
    var end = Math.max.apply(null, A.map(function(a){ return a.effect.getComputedTiming().endTime; })), seen = false, ran = still;
    var run = function(){ ran = true; A.forEach(function(a){ a.currentTime = 0; a.play(); }); next(); };
    var next = function(){ clearTimeout(el._t); if(el.hasAttribute('loop')) el._t = setTimeout(function(){ if(!seen || document.hidden) return next(); s.animate([{opacity:1}, {opacity:0}], {duration:250, easing:'ease', fill:'forwards'}).onfinish = function(){ this.cancel(); run(); }; }, end + 3200); };
    if(!still) A.forEach(function(a){ a.pause(); a.currentTime = 0; }); else next();
    if(!window.IntersectionObserver){ seen = true; if(!ran) run(); return; }
    el._io = new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen && !ran) run(); }, {threshold:.35}); el._io.observe(el);
  };
  customElements.define('tt-graf', G);
})();
/* Stile für die Hervorhebung __Wort__ (Design-Tab und pro Überschrift) */
FP.HL_STYLES = [['swoosh','Schwung'],['line','Linie'],['marker','Marker'],['half','Textmarker'],['marker-tilt','Marker schräg'],['half-tilt','Textmarker schräg'],['brush-ink','Breitpinsel'],['brush-dry','Trockenpinsel'],['pill','Fläche'],['stroke','Rahmen'],['circle','Kreis'],['color','Farbe']];


var IC = {
  check:'<svg viewBox="0 0 24 24" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  star:'<svg viewBox="0 0 24 24"><path d="M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36 6.3 20.36l1.09-6.35-4.62-4.5 6.38-.93z"/></svg>',
  play:'<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>',
  img:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',
  up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg>',
  mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>',
  phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/></svg>',
  user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/></svg>',
  ok:'<svg viewBox="0 0 24 24" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
};
var BI = function(d){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>'; };
/* Icon-Set für Antworten und Listen: schlichte Strich-Icons, Farbe aus dem Theme */
var SI = function(d){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'; };
FP.ICONS = {
  home:SI('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>'),
  building:SI('<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>'),
  factory:SI('<path d="M3 21V10l6 3.5V10l6 3.5V6l6 3v12z"/><path d="M7 17h2M12 17h2M17 17h1"/>'),
  sun:SI('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  leaf:SI('<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15z"/><path d="M5 19 13 11"/>'),
  drop:SI('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'),
  flame:SI('<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 0 2 1 3 2 3 0-3-1-5.5.5-8z"/>'),
  bolt:SI('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  wrench:SI('<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5"/><path d="M14.5 6.5 17 4l3 3-2.5 2.5"/>'),
  hammer:SI('<path d="M14 6 4 16l4 4 10-10"/><path d="M13 3h4l4 4v3l-3-1-5-5z"/>'),
  ruler:SI('<rect x="2.5" y="8" width="19" height="8" rx="1.5"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/>'),
  paint:SI('<rect x="4" y="3" width="13" height="6" rx="1.5"/><path d="M17 6h2.5v5H11v3"/><rect x="9.5" y="14" width="3" height="7" rx="1"/>'),
  tree:SI('<path d="M12 21v-5"/><path d="M12 3 6 11h3l-4 5h14l-4-5h3z"/>'),
  car:SI('<path d="M5 16h14M3.5 16v-4l2-5h13l2 5v4"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/>'),
  truck:SI('<path d="M2 6h11v10H2zM13 9h4.5l3.5 3.5V16h-8"/><circle cx="6" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/>'),
  calendar:SI('<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>'),
  clock:SI('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  euro:SI('<path d="M17 6.5A6.5 6.5 0 1 0 17 17.5"/><path d="M4 10h9M4 14h9"/>'),
  piggy:SI('<path d="M5 11a7 6 0 0 1 12-3h2l-1 3 2 1v3h-2.5L16 18h-2l-.5-1.5h-4L9 18H7l-.5-2.5A6 6 0 0 1 5 11z"/><circle cx="15" cy="10.5" r=".6"/>'),
  chart:SI('<path d="M4 20V4M4 20h16"/><path d="M8 15l3-4 3 2 5-6"/>'),
  shield:SI('<path d="M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6z"/><path d="M9 12l2 2 4-4"/>'),
  star:SI('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
  heart:SI('<path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21.5l8.8-8.8a5 5 0 0 0 0-7.1z"/>'),
  thumb:SI('<path d="M7 11v9H4v-9zM7 11l4-8a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.3 20H7"/>'),
  user:SI('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  users:SI('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 13.5a6 6 0 0 1 3.5 6.5"/>'),
  phone:SI('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
  mail:SI('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 7 8.5-7"/>'),
  chat:SI('<path d="M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5A8 8 0 1 1 21 12z"/>'),
  map:SI('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  key:SI('<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>'),
  box:SI('<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>'),
  gift:SI('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>'),
  rocket:SI('<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2"/><path d="M9 15 6 12l2-4h5l3-3c2-2 5-2 5-2s0 3-2 5l-3 3v5l-4 2z"/><circle cx="15" cy="9" r="1.5"/>'),
  sparkle:SI('<path d="M12 3c.7 4.2 2.8 6.3 7 7-4.2.7-6.3 2.8-7 7-.7-4.2-2.8-6.3-7-7 4.2-.7 6.3-2.8 7-7z"/><path d="M19 15.5c.3 1.6 1 2.3 2.5 2.5-1.6.3-2.3 1-2.5 2.5-.3-1.6-1-2.3-2.5-2.5 1.6-.3 2.3-1 2.5-2.5z"/>'),
  check:SI('<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'),
  x:SI('<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>'),
  question:SI('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>')
};
/* Flache Smileys für die Bewertungsskala (feste, freundliche Farben – unabhängig vom Theme) */
var FC = function(bg, d){ return '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="'+bg+'"/><g fill="none" stroke="#2b211e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+d+'</g></svg>'; };
FP.FACES = [
  FC('#E8786B','<path d="M13.5 15.5l7 3M34.5 15.5l-7 3"/><circle cx="18" cy="21.5" r="1.2" fill="#2b211e"/><circle cx="30" cy="21.5" r="1.2" fill="#2b211e"/><path d="M16 34c4.5-5.5 11.5-5.5 16 0"/>'),
  FC('#EFA24C','<circle cx="17.5" cy="20" r="1.6" fill="#2b211e"/><circle cx="30.5" cy="20" r="1.6" fill="#2b211e"/><path d="M16.5 33c4-4.5 11-4.5 15 0"/>'),
  FC('#F5C451','<circle cx="17.5" cy="20" r="1.6" fill="#2b211e"/><circle cx="30.5" cy="20" r="1.6" fill="#2b211e"/><path d="M17 30.5h14"/>'),
  FC('#A9D58F','<circle cx="17.5" cy="19.5" r="1.6" fill="#2b211e"/><circle cx="30.5" cy="19.5" r="1.6" fill="#2b211e"/><path d="M16 27.5c4.5 5.5 11.5 5.5 16 0"/>'),
  FC('#8ED1AC','<path d="M17.5 13.6l1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5z" fill="#3a9a6e" stroke="none"/><path d="M30.5 13.6l1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5z" fill="#3a9a6e" stroke="none"/><path d="M14.5 27h19c0 6-4.3 9.5-9.5 9.5S14.5 33 14.5 27z" fill="#2b211e" stroke="none"/>')
];
FP.FACE_LABELS = ['Sehr schlecht','Schlecht','Okay','Gut','Super'];
/* Titelbild: weiches Funkeln oben und Anführungszeichen */
FP.CV_SPARK = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2c1.3 11.2 5.2 18.4 22 22-16.8 3.6-20.7 10.8-22 22-1.3-11.2-5.2-18.4-22-22 16.8-3.6 20.7-10.8 22-22z" fill="currentColor"/><g stroke="currentColor" stroke-width="1.2" stroke-linecap="round" opacity=".7"><path d="M24 0v48M0 24h48M7 7l34 34M41 7L7 41"/></g></svg>';
FP.CV_QUOTE = '<svg viewBox="0 0 32 24" aria-hidden="true"><path fill="currentColor" d="M0 24V14C0 6.4 3.6 1.7 10.4 0l1.5 3c-3.6 1.3-5.5 3.9-5.7 7.6H12V24H0zm19.6 0V14C19.6 6.4 23.2 1.7 30 0l1.5 3c-3.6 1.3-5.5 3.9-5.7 7.6h5.8V24H19.6z"/></svg>';
/* Dieselben Smileys als zarte Linien – Spur der Smiley-Pille */
FP.faceGhost = function(i){ return FP.FACES[i].replace('viewBox="0 0 48 48"', 'viewBox="10 10 28 28"').replace(/<circle cx="24" cy="24" r="22" fill="[^"]+"\/>/, '').replace(/#2b211e|#3a9a6e/g, 'currentColor'); };
FP.faceIdx = function(n, i){ return n > 1 ? Math.round(i * 4 / (n - 1)) : 4; };

/* WhatsApp-Logo (gefüllt) und Link-Helfer: Nummer in internationales Format, erste Nachricht vorbefüllt */
FP.WA = '<svg class="wa" viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none"><path d="M12 2.2a9.8 9.8 0 00-8.4 14.8l-1.3 4.8 4.9-1.3A9.8 9.8 0 1012 2.2zm0 17.9a8.1 8.1 0 01-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8.1 8.1 0 1112 20.1zm4.5-6c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.6 6.6 0 01-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.7 11.8 11.8 0 004.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 001.8-1.2 2.2 2.2 0 00.1-1.3c0-.1-.2-.2-.5-.3z"/></svg>';
FP.waUrl = function(num, text){ var n = String(num || '').replace(/\D/g, '').replace(/^00/, '').replace(/^0/, '49'); return n ? 'https://wa.me/' + n + (text ? '?text=' + encodeURIComponent(text) : '') : ''; };
/* ---------- Marken-Icons in Originalfarben (für Buttons und die Social-Media-Leiste) ---------- */
FP.BRANDS = {
  whatsapp:{n:'WhatsApp', c:'#25D366', svg:'<svg class="br" viewBox="0 0 24 24" aria-hidden="true"><path fill="#25D366" d="M12 1.6a10.3 10.3 0 00-8.9 15.6L1.7 22.4l5.3-1.4A10.4 10.4 0 1012 1.6z"/><path fill="#fff" d="M17.1 14.3c-.3-.1-1.6-.8-1.8-.9s-.4-.1-.6.1-.7.9-.9 1.1-.3.2-.6.1a7.2 7.2 0 01-3.6-3.1c-.3-.5.3-.5.8-1.5.1-.2 0-.3 0-.5l-.8-2c-.2-.5-.4-.5-.6-.5h-.5a1 1 0 00-.8.4 3.2 3.2 0 00-1 2.4 5.6 5.6 0 001.2 3 12.8 12.8 0 004.9 4.3c1.8.8 2.5.8 3.4.7a2.9 2.9 0 001.9-1.3 2.4 2.4 0 00.2-1.4c-.1-.1-.3-.2-.6-.4z"/></svg>'},
  instagram:{n:'Instagram', c:'#E4405F', svg:'<svg class="br" viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="tt-ig" cx="30%" cy="107%" r="150%"><stop offset="0" stop-color="#fdf497"/><stop offset=".05" stop-color="#fdf497"/><stop offset=".45" stop-color="#fd5949"/><stop offset=".6" stop-color="#d6249f"/><stop offset=".9" stop-color="#285AEB"/></radialGradient></defs><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="url(#tt-ig)"/><rect x="6" y="6" width="12" height="12" rx="3.6" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="12" cy="12" r="2.9" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="16.3" cy="7.7" r="1" fill="#fff"/></svg>'},
  facebook:{n:'Facebook', c:'#1877F2', svg:'<svg class="br" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#1877F2"/><path fill="#fff" d="M15.3 8.4h-1.6c-.7 0-.9.4-.9 1v1.5h2.4l-.4 2.5h-2V22a10.6 10.6 0 01-2.8 0v-8.6H8v-2.5h2V9.1c0-2.1 1.2-3.3 3.1-3.3.9 0 1.8.1 2.2.2z"/></svg>'},
  tiktok:{n:'TikTok', c:'#000000', svg:'<svg class="br" viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#000"/><path fill="#25F4EE" d="M14.6 4.6c.3 1.9 1.5 3.2 3.4 3.4v2.5a5.7 5.7 0 01-3.3-1.1v5a4.5 4.5 0 11-4.5-4.5h.5v2.5a2 2 0 102 2V4.6z" transform="translate(-.6 -.5)"/><path fill="#FE2C55" d="M14.6 4.6c.3 1.9 1.5 3.2 3.4 3.4v2.5a5.7 5.7 0 01-3.3-1.1v5a4.5 4.5 0 11-4.5-4.5h.5v2.5a2 2 0 102 2V4.6z" transform="translate(.6 .5)"/><path fill="#fff" d="M14.6 4.6c.3 1.9 1.5 3.2 3.4 3.4v2.5a5.7 5.7 0 01-3.3-1.1v5a4.5 4.5 0 11-4.5-4.5h.5v2.5a2 2 0 102 2V4.6z"/></svg>'},
  linkedin:{n:'LinkedIn', c:'#0A66C2', svg:'<svg class="br" viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="21" rx="4" fill="#0A66C2"/><rect x="6" y="9.6" width="2.6" height="8.4" fill="#fff"/><circle cx="7.3" cy="6.8" r="1.5" fill="#fff"/><path fill="#fff" d="M10.6 9.6h2.5v1.2c.4-.7 1.3-1.4 2.7-1.4 2.5 0 3 1.6 3 3.8V18h-2.6v-4.3c0-1-.1-2.3-1.5-2.3s-1.6 1.1-1.6 2.2V18h-2.5z"/></svg>'},
  youtube:{n:'YouTube', c:'#FF0000', svg:'<svg class="br" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4.8" width="22" height="14.4" rx="4.3" fill="#FF0000"/><path fill="#fff" d="M9.8 8.7v6.6l5.7-3.3z"/></svg>'},
  x:{n:'X', c:'#000000', svg:'<svg class="br" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#000"/><path fill="#fff" d="M6.6 6.5h3.5l2.8 3.9 3.4-3.9h1.4l-4.2 4.8 4.9 6.7h-3.5l-3-4.2-3.7 4.2H6.8l4.5-5.1z"/></svg>'},
  telegram:{n:'Telegram', c:'#229ED9', svg:'<svg class="br" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#229ED9"/><path fill="#fff" d="M5.4 11.7l11.2-4.3c.5-.2 1 .1.8.9l-1.9 9c-.1.6-.5.8-1 .5l-2.8-2.1-1.4 1.3c-.2.2-.3.3-.6.3l.2-2.9 5.3-4.8c.2-.2 0-.3-.3-.1L8.4 13.6l-2.8-.9c-.6-.2-.6-.6.1-.9z"/></svg>'},
  mail:{n:'E-Mail', c:'#6B7280', svg:'<svg class="br" viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#6B7280"/><rect x="5.5" y="7.5" width="13" height="9" rx="1.6" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M6 8.3l6 4.4 6-4.4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>'}
};
FP.SOCIAL_ORDER = ['whatsapp','instagram','facebook','tiktok','linkedin','youtube','x','telegram','mail'];
/* Moderne Duotone-Icons (gefüllt, Farbe aus currentColor, helle Fläche mit 35 % Deckkraft) */
var DI = function(d){ return '<svg viewBox="0 0 24 24" class="dt" fill="currentColor" aria-hidden="true">'+d+'</svg>'; };
Object.assign(FP.ICONS, {
  'd-coffee':DI('<path d="M4 9h12v4.5A5.5 5.5 0 0110.5 19h-1A5.5 5.5 0 014 13.5z"/><path d="M16 10.5h1.2a2.8 2.8 0 010 5.6h-1.6v-2h1.6a.8.8 0 000-1.6H16z"/><path class="o" d="M3 20.5h14V22H3z"/><path class="o" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M8 3c-.8 1 .8 2 0 3.2M12 3c-.8 1 .8 2 0 3.2"/>'),
  'd-music':DI('<path class="o" d="M9 5.5L20 3v3.5L9 9z"/><path d="M9 5.5V17a3 3 0 11-2-2.8V5.5zM20 3v11.5a3 3 0 11-2-2.8V3.5z"/>'),
  'd-bike':DI('<circle class="o" cx="6" cy="16" r="4"/><circle class="o" cx="18" cy="16" r="4"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M6 16l3.5-7h5l3.5 7M9.5 9L12 16l2.5-7M13 6h3"/><circle cx="6" cy="16" r="1.6"/><circle cx="18" cy="16" r="1.6"/>'),
  'd-palette':DI('<path class="o" d="M12 3a9 9 0 000 18c1.4 0 2-1 2-2 0-1.5-1.2-1.6-1.2-2.8 0-1 .8-1.7 1.8-1.7H17a4 4 0 004-4C21 6.5 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.6"/><circle cx="10" cy="7" r="1.6"/><circle cx="14.5" cy="7" r="1.6"/><circle cx="17" cy="10.5" r="1.4"/>'),
  'd-ball':DI('<circle class="o" cx="12" cy="12" r="9"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M3.5 9.5c5 .5 10.5 3.5 14 10M8 3.8c4 4 6 9 6.2 16.9M20.6 9.5c-4.5-.8-9.2.5-15.5 7.5"/>'),
  'd-glove':DI('<path d="M7 4h7a5 5 0 015 5v3a4 4 0 01-4 4H8a3 3 0 01-3-3V6a2 2 0 012-2z"/><path class="o" d="M7 16h8v4a1 1 0 01-1 1H8a1 1 0 01-1-1z"/><path class="o" d="M5 9h-.5A1.5 1.5 0 003 10.5v1A1.5 1.5 0 004.5 13H5z"/>'),
  'd-design':DI('<path d="M15.5 3.5l5 5-11 11H4.5v-5z"/><path class="o" d="M3 7l4-4 4 4-1.5 1.5L8 7 6.5 8.5 8 10 7 11 5.5 9.5 4 11zM13 17l4-4 4 4-4 4z"/>'),
  'd-heart':DI('<path d="M12 20.5s-8-4.6-8-10.4A4.6 4.6 0 0112 7.2a4.6 4.6 0 018 2.9c0 5.8-8 10.4-8 10.4z"/><path class="o" d="M7.2 8.2a2.6 2.6 0 00-1.4 2.3h1.6a1 1 0 01.6-.9z"/>'),
  'd-star':DI('<path d="M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3-4.6-4.5 6.4-.9z"/>'),
  'd-home':DI('<path class="o" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1z"/><path d="M9.5 21v-6a1 1 0 011-1h3a1 1 0 011 1v6z"/>'),
  'd-sun':DI('<circle cx="12" cy="12" r="4.5"/><path class="o" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'),
  'd-leaf':DI('<path class="o" d="M20 4C10 4 4 8.5 4 15a5 5 0 005 5c6.5 0 11-6 11-16z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4 20c3-5 7-8 11-10"/>'),
  'd-drop':DI('<path d="M12 3s-6.5 7-6.5 11.2a6.5 6.5 0 0013 0C18.5 10 12 3 12 3z"/>'),
  'd-bolt':DI('<path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z"/>'),
  'd-flame':DI('<path class="o" d="M12 2.5s6.5 5 6.5 11a6.5 6.5 0 01-13 0c0-3 1.5-5 3-6.5 0 2 1 3.5 2.5 3.5C11 7.5 12 2.5 12 2.5z"/><path d="M12 13s3 2 3 4.3a3 3 0 01-6 0c0-1.5 1-2.6 3-4.3z"/>'),
  'd-camera':DI('<path class="o" d="M3 8a2 2 0 012-2h2.5l1.5-2h6l1.5 2H19a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><circle cx="12" cy="13" r="4"/>'),
  'd-gift':DI('<path class="o" d="M4 11h16v9a1 1 0 01-1 1H5a1 1 0 01-1-1z"/><path d="M3 7.5h18V11H3zM11 7.5h2V21h-2z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 7.5C10 3.5 6.5 4.5 7.5 6.5S12 7.5 12 7.5zm0 0c2-4 5.5-3 4.5-1S12 7.5 12 7.5z"/>'),
  'd-car':DI('<path class="o" d="M5 11l1.6-4.2A2 2 0 018.5 5.5h7a2 2 0 011.9 1.3L19 11z"/><path d="M3 12.5A1.5 1.5 0 014.5 11h15a1.5 1.5 0 011.5 1.5V17a1 1 0 01-1 1h-1v1.5a1.5 1.5 0 01-3 0V18H8v1.5a1.5 1.5 0 01-3 0V18H4a1 1 0 01-1-1z"/>'),
  'd-plane':DI('<path class="o" d="M9 12l2.5 6.5L21 3z"/><path d="M3 10l18-7-12 9z"/>'),
  'd-cart':DI('<path class="o" d="M6 6h15l-2 8H8z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M2.5 3.5H5l3 11h10"/><circle cx="9.5" cy="19" r="1.8"/><circle cx="17" cy="19" r="1.8"/>'),
  'd-chat':DI('<path class="o" d="M4 5h12a2 2 0 012 2v7a2 2 0 01-2 2H9l-4 3.5V16H4a2 2 0 01-2-2V7a2 2 0 012-2z"/><path d="M20 8.5a2 2 0 012 2V16a2 2 0 01-2 2h-1v3l-3.5-3H11a2 2 0 01-1.7-1H16a3 3 0 003-3V8.5z"/>'),
  'd-calendar':DI('<path class="o" d="M3 9h18v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M5 4.5h14a2 2 0 012 2V9H3V6.5a2 2 0 012-2zM7 2.5h2v4H7zM15 2.5h2v4h-2zM7 12.5h3v3H7z"/>'),
  'd-clock':DI('<circle class="o" cx="12" cy="12" r="9"/><path d="M11 6.5h2V12l3.5 2.2-1 1.7L11 13z"/>'),
  'd-check':DI('<circle class="o" cx="12" cy="12" r="9"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M8 12.3l2.7 2.7L16 9.5"/>'),
  'd-sparkle':DI('<path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/><path class="o" d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'),
  'd-rocket':DI('<path class="o" d="M7 14l-3 1 2-4 3-1zM10 17l-1 3 4-2 1-3z"/><path d="M20.5 3.5S15 3 11 7.5L8.5 12l3.5 3.5 4.5-2.5C21 9 20.5 3.5 20.5 3.5z"/>'),
  'd-crown':DI('<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5z"/><path class="o" d="M5 19.5h14V21H5z"/>'),
  'd-diamond':DI('<path class="o" d="M7 4h10l4 5-9 11L3 9z"/><path d="M3 9h18l-9 11z"/>'),
  'd-paw':DI('<ellipse cx="6.5" cy="10" rx="1.9" ry="2.5"/><ellipse cx="10.2" cy="6.3" rx="1.9" ry="2.5"/><ellipse cx="13.8" cy="6.3" rx="1.9" ry="2.5"/><ellipse cx="17.5" cy="10" rx="1.9" ry="2.5"/><path class="o" d="M12 12c-3 0-5.5 3.5-5.5 5.5 0 2 2 2.5 3 2s1.5-.5 2.5-.5 1.5.5 2.5.5 3 0 3-2C17.5 15.5 15 12 12 12z"/>'),
  'd-tree':DI('<path class="o" d="M12 2.5l6 8h-3l4 5.5H5l4-5.5H6z"/><path d="M11 15h2v6.5h-2z"/>'),
  'd-food':DI('<path d="M6 3v6a2 2 0 002 2v10h1.6V11a2 2 0 002-2V3h-1.3v5H9.4V3H8.2v5H7.3V3z"/><path class="o" d="M16 3c2 0 3 2.5 3 6s-1 4-2 4v8h-2V3z"/>'),
  'd-fitness':DI('<path d="M2.5 10h2v4h-2zM19.5 10h2v4h-2zM5 7.5h2.5v9H5zM16.5 7.5H19v9h-2.5z"/><path class="o" d="M7.5 11h9v2h-9z"/>'),
  'd-book':DI('<path class="o" d="M4 4.5A1.5 1.5 0 015.5 3H18a1 1 0 011 1v13H6a2 2 0 00-2 2z"/><path d="M6 17h14v3H6a1.5 1.5 0 010-3z"/>'),
  'd-work':DI('<path class="o" d="M3 9a2 2 0 012-2h14a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M9 4.5h6a1 1 0 011 1V7h-2v-.5h-4V7H8V5.5a1 1 0 011-1zM3 11.5l9 3 9-3V13l-9 3-9-3z"/>'),
  'd-tool':DI('<path d="M20.5 7a5 5 0 01-6.6 4.7L6.5 19a2 2 0 01-2.8-2.8l7.3-7.4A5 5 0 0116.9 2.3L14 5.2l.8 3.2 3.2.8z"/>'),
  'd-roller':DI('<path d="M4 3.5h12a1 1 0 011 1V8a1 1 0 01-1 1H4a1 1 0 01-1-1V4.5a1 1 0 011-1z"/><path class="o" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M17 6h3v5.5l-8 1.5v2"/><path d="M10.5 15h3v6.5h-3z"/>'),
  'd-key':DI('<circle class="o" cx="8" cy="15" r="5"/><path d="M11.5 11.8L19 4.3 20.7 6l-1.6 1.6 1.6 1.6-1.6 1.6-1.6-1.6-4.3 4.3z"/>'),
  'd-shield':DI('<path class="o" d="M12 2.5l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10v-6z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M8.5 12l2.5 2.5 4.5-5"/>'),
  'd-euro':DI('<circle class="o" cx="12" cy="12" r="9"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M15.5 8.2A4.5 4.5 0 008.5 12a4.5 4.5 0 007 3.8M7 10.8h6M7 13.2h6"/>'),
  'd-phone':DI('<path d="M6.6 3h3l1.6 4.5-2.1 1.3a11 11 0 006.1 6.1l1.3-2.1L21 14.4v3A2.6 2.6 0 0118.4 20 15.4 15.4 0 014 5.6 2.6 2.6 0 016.6 3z"/>'),
  'd-mail':DI('<path class="o" d="M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M3.5 7.2l8.5 6 8.5-6V9l-8.5 6-8.5-6z"/>'),
  'd-user':DI('<circle cx="12" cy="8" r="4"/><path class="o" d="M4 20a8 8 0 0116 0v1H4z"/>')
});
/* Button-Icon: Linien-Icon, Marke, Emoji oder Bild (3D-Icon / eigenes Bild, als data-URL im Funnel gespeichert) */
FP.btnIcon = function(p){
  var ic = p.icon != null && p.icon !== '' ? p.icon : (p.action === 'wa' ? 'whatsapp' : p.arrow === false ? 'none' : 'arrow');
  if(ic === 'emoji') return p.iconEmoji ? '<span class="bie" aria-hidden="true">'+esc(String(p.iconEmoji).slice(0, 16))+'</span>' : '';
  if(ic === 'img') return p.iconImg && /^(data:image\/|https:\/\/)/.test(p.iconImg) ? '<img class="bii" src="'+esc(p.iconImg)+'" alt="" aria-hidden="true">' : '';
  if(ic === 'whatsapp') return FP.WA;
  if(/^br-/.test(ic) && FP.BRANDS[ic.slice(3)]) return FP.BRANDS[ic.slice(3)].svg;
  return ic !== 'none' && FP.BTN_ICONS[ic] ? FP.BTN_ICONS[ic] : '';
};
/* Mit Icon: Raster aus drei Spalten, damit der Text genau in der Mitte bleibt.
   Das Icon steht neben dem Text oder (iconEdge) am Rand des Buttons. */
FP.btnIcCls = function(icH, p){ return icH ? ' hic'+(p && p.iconLeft ? ' il' : '')+(p && p.iconEdge ? ' ie' : '') : ''; };
FP.BTN_ICONS = {
  arrow:BI('<path d="M5 12h14M13 6l6 6-6 6"/>'), chevron:BI('<path d="M9 6l6 6-6 6"/>'), send:BI('<path d="M21.5 2.5L10.5 13.5"/><path d="M21.5 2.5l-7 19-4-8-8-4z"/>'),
  check:BI('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), calendar:BI('<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>'),
  phone:BI('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/>'), download:BI('<path d="M12 4v12M6 10l6 6 6-6"/><path d="M4 20h16"/>'),
  star:BI('<path d="M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36 6.3 20.36l1.09-6.35-4.62-4.5 6.38-.93z"/>'), heart:BI('<path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 00-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 000-7.8z"/>'),
  gift:BI('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 010-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 010 5"/>'), lock:BI('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>'),
  sparkle:BI('<path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/>'), mail:BI('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>'),
  plane:'<svg viewBox="0 0 48 48" aria-hidden="true" style="fill:currentColor"><path opacity=".55" d="M13 43c-.2 0 4.05-17.3 4.05-17.3.1-.33.37-.59.71-.67a1 1 0 01.95.26l7 7a1 1 0 01-.11 1.51l-12 9a1 1 0 01-.6.2z"/><path d="M36 45a1 1 0 01-.6-.2l-32-24a1 1 0 01.23-1.73l40-16a1 1 0 011.35 1.13l-8 40a1 1 0 01-.98.8z"/></svg>',
  google:'<svg class="bi-g" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.27c0-.82-.07-1.6-.21-2.36H12v4.47h6.46a5.52 5.52 0 01-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.73z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0012 24z"/><path fill="#FBBC05" d="M5.29 14.29a7.2 7.2 0 010-4.58v-3.1H1.28a12 12 0 000 10.78z"/><path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.94 11.94 0 0012 0 12 12 0 001.28 6.61l4.01 3.1C6.23 6.88 8.88 4.77 12 4.77z"/></svg>'
};
FP.IC = IC;

var W5 = '400;500;600;700;800', W4 = '400;500;600;700';
FP.FONT_META = {
  'Inter':['sans',W5],'Inter Tight':['sans',W5],'Onest':['sans',W5],'Geist':['sans',W5],'Plus Jakarta Sans':['sans',W5],'DM Sans':['sans',W5],'Manrope':['sans',W5],'Outfit':['sans',W5],'Poppins':['sans',W5],
  'Montserrat':['sans',W5],'Open Sans':['sans',W5],'Roboto':['sans',W5],'Nunito':['sans',W5],'Raleway':['sans',W5],'Work Sans':['sans',W5],'Rubik':['sans',W5],'Lexend':['sans',W5],
  'Figtree':['sans',W5],'Sora':['sans',W5],'Archivo':['sans',W5],'Barlow':['sans',W5],'Lato':['sans','400;700'],'Space Grotesk':['sans',W4],'Bricolage Grotesque':['sans',W5],'Syne':['sans',W5],
  'Fraunces':['serif',W5],'Playfair Display':['serif',W5],'Lora':['serif',W4],'Cormorant Garamond':['serif',W4],'Libre Baskerville':['serif','400;700'],'Instrument Serif':['serif',''],'DM Serif Display':['serif',''],
  'Bebas Neue':['display',''],'Caveat':['display',W4],'Pacifico':['display','']
};
FP.FONTS = Object.keys(FP.FONT_META);
FP.SYSTEM_FONTS = {'System':"-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif"};
/* Lizenzpflichtige Schriften: kommen aus eigenen Dateien (Upload) oder einem Adobe-Fonts-Projekt.
   Der zweite Name ist der Familienname, unter dem Adobe Fonts die Schrift bereitstellt. */
FP.FONT_ALIAS = {'Proxima Nova':'proxima-nova'};
FP.fontWeightOf = function(n){ n = String(n).toLowerCase().replace(/[-_]+/g, ' '); return /thin|hairline/.test(n) ? 100 : /(extra|ultra) ?light/.test(n) ? 200 : /light/.test(n) ? 300 : /medium/.test(n) ? 500 : /(semi|demi) ?bold/.test(n) ? 600 : /(extra|ultra) ?bold/.test(n) ? 800 : /black|heavy/.test(n) ? 900 : /bold/.test(n) ? 700 : 400; };
FP.fontFaceCss = function(list){
  list = list || [];
  return list.filter(function(x){ return x.css; }).map(function(x){ return '@import url("' + FP.gf(x.css).replace(/"/g, '') + '");'; })
    .concat(list.filter(function(x){ return !x.css && x.data; }).map(function(x){ return "@font-face{font-family:'" + String(x.name).replace(/'/g, '') + "';src:url(" + x.data + ");font-weight:" + (+x.weight || 400) + ";font-style:" + (x.style === 'italic' ? 'italic' : 'normal') + ";font-display:swap}"; })).join('\n');
};
/* Schriften, die TapTell selbst ausliefert (@font-face in player.css, mit maßgleicher Ersatzschrift) */
FP.SELF_FONTS = {'Inter':'Inter Fallback'};
/* Google-Schriften laufen über den eigenen Schrift-Proxy (api/gf.js unter /gf): keine Besucher-IP an Google,
   keine Verbindung zu fremden Servern. Nur lokal ohne Vercel direkt von Google. Embed und Export setzen die volle Adresse. */
FP.GF = 'https://fonts.googleapis.com';
FP.FONT_BASE = (typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) ? FP.GF : '/gf';
FP.gf = function(u){ u = String(u || ''); return FP.FONT_BASE !== FP.GF && u.indexOf(FP.GF + '/') === 0 ? FP.FONT_BASE + u.slice(FP.GF.length) : u; };
FP.fontLink = function(f){ if(!f || FP.SYSTEM_FONTS[f] || FP.FONT_ALIAS[f] || FP.SELF_FONTS[f]) return ''; var m = FP.FONT_META[f]; return FP.gf(FP.GF + '/css2?family=' + f.replace(/ /g,'+') + (m && m[1] ? ':wght@' + m[1] : '') + '&display=swap'); };
FP.fontsUrl = function(list){ return FP.fontLink((list||[]).filter(Boolean)[0]); };
FP.fontStack = function(f){ return FP.SYSTEM_FONTS[f] || ("'"+f+"'"+(FP.FONT_ALIAS[f] ? ",'"+FP.FONT_ALIAS[f]+"'" : '')+(FP.SELF_FONTS[f] ? ",'"+FP.SELF_FONTS[f]+"'" : '')+",system-ui,sans-serif"); };
FP.usedFonts = function(f){ var t = f.theme || {}, out = [t.font, t.headingFont]; FP.allBlocks(f).forEach(function(b){ if(b.props && b.props.ff) out.push(b.props.ff); if(b.type === 'cover' && b.props && b.props.cvFf) out.push(b.props.cvFf); if(b.type === 'arrow' && b.props && b.props.hand !== false && b.props.textSide !== 'none') out.push('Caveat'); }); return out.filter(function(x, i, a){ return x && a.indexOf(x) === i; }); };

FP.themeVars = function(t){
  t = t || {};
  return '--p:'+(t.primary||'#4353ff')+';--pt:'+(t.primaryText||'#fff')+';--bg:'+(t.bg||'#fff')+';--sf:'+(t.surface||'#f4f5f7')+';--tx:'+(t.text||'#111318')+';--mt:'+(t.muted||'#6b7280')+';--r:'+(t.radius!=null?t.radius:14)+'px;--br:'+(t.btnRadius!=null?t.btnRadius:12)+'px;--ff:'+FP.fontStack(t.font||'Inter')+';--hf:'+FP.fontStack(t.headingFont||t.font||'Inter')+';'+(t.btnG1?'--g1:'+t.btnG1+';':'')+(t.btnG2?'--g2:'+t.btnG2+';':'')+(t.btnGAng!=null&&t.btnGAng!==''?'--ga:'+(+t.btnGAng)+'deg;':'')
    +'--sc:'+((+t.scale||100)/100)+';'+(t.lblFont==='heading'?'--lff:var(--hf);':'')+(+t.lblSize?'--lfs:'+(+t.lblSize)+'px;':'')+(+t.lblWeight?'--lfw:'+(+t.lblWeight)+';':'')+(t.lblColor?'--lc:'+t.lblColor+';':'')+(t.lblUpper?'--ltt:uppercase;--lls:.06em;':'')+'--hw:'+(t.headingWeight||700)+';--hls:'+((t.headingLs!=null&&t.headingLs!==''?+t.headingLs:-2)/100)+'em;--htt:'+(t.headingUpper?'uppercase':'none')+';--lh:'+(t.lineHeight||1.55)+';'+(t.headingLh?'--hlh:'+t.headingLh+';':'')+'--bpy:'+(t.btnPad!=null&&t.btnPad!==''?t.btnPad:16)+'px;--bpx:'+(t.btnPadX!=null&&t.btnPadX!==''?t.btnPadX:22)+'px;--bw:'+(t.btnWeight||600)+';--btt:'+(t.btnUpper?'uppercase':'none')+';--bls:'+(t.btnUpper?'.05em':'normal')+';--pad:'+(t.pad!=null&&t.pad!==''?t.pad:20)+'px;'
    + [['spTop','tpt'],['spHead','hg'],['spContent','cg'],['spBlock','bk'],['spBottom','bpb']].map(function(x){ var v = t[x[0]]; return v != null && v !== '' ? '--'+x[1]+':'+(+v)+'px;' : ''; }).join('')
    /* kleineres Logo → flacherer Kopf (Mindesthöhe sonst 30px für den Zurück-Button) */
    + (t.logoImg && +t.logoH ? '--hmh:'+Math.min(30, +t.logoH)+'px;' : '')
    /* Dauer des Seitenübergangs (0,1–2 s), sonst der Standard der jeweiligen Animation */
    + (+t.animDur ? '--pgd:'+Math.min(2, Math.max(.1, +t.animDur))+'s;' : '');
};

/* Logik-Regeln: Bedingungen auf beliebige frühere Antworten (und/oder) */
FP.logicTest = function(rule, f, answers){
  var cs = (rule.cond || []).filter(function(c){ return c.bid; }); if(!cs.length) return false;
  var res = cs.map(function(c){
    var b = FP.allBlocks(f).filter(function(x){ return x.id === c.bid; })[0]; if(!b) return false;
    var v = answers[(b.props && b.props.key) || b.id], arr = [].concat(v == null ? [] : v), filled = arr.length > 0 && arr.some(function(x){ return x !== '' && x !== false; });
    var n = +v, cv = c.val, num = +cv;
    switch(c.op){
      case 'is': return arr.some(function(x){ return String(x).trim().toLowerCase() === String(cv == null ? '' : cv).trim().toLowerCase(); });
      case 'isnot': return !arr.some(function(x){ return String(x).trim().toLowerCase() === String(cv == null ? '' : cv).trim().toLowerCase(); });
      case 'contains': return arr.some(function(x){ return String(x).toLowerCase().indexOf(String(cv || '').toLowerCase()) >= 0; });
      case 'filled': return filled;
      case 'empty': return !filled;
      case 'eq': return v != null && v !== '' && n === num;
      case 'gt': return v != null && v !== '' && n > num;
      case 'lt': return v != null && v !== '' && n < num;
      case 'gte': return v != null && v !== '' && n >= num;
      case 'lte': return v != null && v !== '' && n <= num;
    }
    return false;
  });
  return rule.join === 'or' ? res.some(Boolean) : res.every(Boolean);
};
FP.allBlocks = function(f){ var out=[]; (f.pages||[]).forEach(function(p){ (p.blocks||[]).forEach(function(b){ out.push(b); }); }); return out; };
var keyOf = function(b){ return (b.props && b.props.key) || b.id; };
FP.keyOf = keyOf;
/* Nur Antworten von Seiten, die der Besucher zuletzt tatsächlich durchlaufen hat.
   Wer zurückgeht und einen anderen Zweig wählt (z. B. Außen- statt Zentralgestell), schickt die Antwort aus dem verlassenen Zweig nicht mit. */
FP.pathAnswers = function(f, answers, path){
  var onPath = {}, known = {}, out = {};
  (f.pages||[]).forEach(function(pg){ var hit = path.indexOf(pg.id) >= 0; (pg.blocks||[]).forEach(function(b){ var k = keyOf(b); known[k] = 1; if(hit) onPath[k] = 1; }); });
  Object.keys(answers || {}).forEach(function(k){ if(onPath[k] || !known[k]) out[k] = answers[k]; });
  return out;
};
/* Letzter Durchgang: Wer per Button auf eine frühere Seite springt („Kleinere Größe wählen“), beginnt ab dort neu; die alte Runde zählt nicht mehr */
FP.lastPath = function(ids){ var out = []; (ids || []).forEach(function(id){ if(!id) return; var i = out.indexOf(id); if(i >= 0) out.length = i; out.push(id); }); return out; };
/* Nur die besuchten Seiten: Zwei Zweige dürfen denselben Feld-Schlüssel haben, im Eingang steht die Antwort trotzdem nur einmal */
FP.onPath = function(f, path){ return Object.assign({}, f, {pages:(f.pages||[]).filter(function(pg){ return path.indexOf(pg.id) >= 0; })}); };

FP.money = function(n, cur){
  try { return new Intl.NumberFormat('de-DE',{style:'currency',currency:cur||'EUR',maximumFractionDigits:0}).format(n||0); }
  catch(e){ return Math.round(n||0) + ' €'; }
};
var WD = ['So','Mo','Di','Mi','Do','Fr','Sa'];
var hv0 = function(x){ return x != null && x !== ''; };
var fmtDate = function(iso){ if(!iso) return ''; var d = new Date(iso+'T12:00:00'); return WD[d.getDay()]+', '+d.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'}); };
FP.fmtDate = fmtDate;
/* ---------- Übergänge an Bildkanten (wie Shape-Divider): Maske oben/unten, die Seite scheint durch ---------- */
FP.EDGE_LIST = [['','Keiner'],['slant','Schräg'],['curve','Rund nach außen'],['curveIn','Rund nach innen'],['wave','Welle'],['peak','Spitze'],['valley','Kerbe'],['zigzag','Zickzack'],['brush','Pinselstrich'],['torn','Gerissen']];
FP.edgePath = function(kind){
  var rnd = (function(seed){ return function(){ seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; })(kind === 'torn' ? 7 : 42), d, i, n;
  switch(kind){
    case 'slant': return 'M0 10 L100 0 V10 Z';
    case 'curve': return 'M0 10 C25 0 75 0 100 10 Z';
    case 'curveIn': return 'M0 0 C25 10 75 10 100 0 V10 H0 Z';
    case 'wave': return 'M0 5 Q12.5 0 25 5 T50 5 T75 5 T100 5 V10 H0 Z';
    case 'peak': return 'M0 10 L50 0 L100 10 Z';
    case 'valley': return 'M0 0 L50 10 L100 0 V10 H0 Z';
    case 'zigzag': d = 'M0 10'; n = 16; for(i = 0; i <= n; i++) d += ' L' + (i * 100 / n).toFixed(2) + ' ' + (i % 2 ? 0 : 10); return d + ' L100 10 Z';
    case 'brush': /* weiche, wellige Kante wie ein Pinselstrich, mit vereinzelten feinen Borsten */
      d = 'M0 10'; n = 160;
      for(i = 0; i <= n; i++){
        var x = i * 100 / n, y = 4.2 + 1.5 * Math.sin(x * .085 + 1.3) + .9 * Math.sin(x * .27 + .4) + rnd() * .7;
        if(rnd() < .07){ d += ' L' + x.toFixed(2) + ' ' + Math.min(9.6, y + 2 + rnd() * 2.6).toFixed(2); continue; } /* feine Borste */
        d += ' L' + x.toFixed(2) + ' ' + Math.max(.3, Math.min(9.4, y)).toFixed(2);
      }
      return d + ' L100 10 Z';
    case 'torn': /* wenige große Risse wie gerissenes Papier */
      d = 'M0 10 L0 ' + (2 + rnd() * 4).toFixed(2); n = 26;
      for(i = 1; i <= n; i++) d += ' L' + (i * 100 / n - rnd() * 1.5).toFixed(2) + ' ' + (1 + rnd() * 7).toFixed(2);
      return d + ' L100 10 Z';
  }
  return '';
};
FP.edgeMask = function(p){
  var top = p.edgeTop && FP.edgePath(p.edgeTop), bot = p.edgeBot && FP.edgePath(p.edgeBot); if(!top && !bot) return '';
  var svg = function(path, flipV, flipH){ var tr = (flipH ? 'translate(100 0) scale(-1 1) ' : '') + (flipV ? 'translate(0 10) scale(1 -1)' : ''); return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 10" preserveAspectRatio="none"><path fill="#000" d="' + path + '"' + (tr ? ' transform="' + tr.trim() + '"' : '') + '/></svg>') + '")'; };
  var th = top ? Math.max(4, +p.edgeTopH || 40) : 0, bh = bot ? Math.max(4, +p.edgeBotH || 40) : 0, layers = [];
  if(top) layers.push(svg(top, false, !!p.edgeTopFlip) + ' 0 0/100% ' + (th + 1) + 'px no-repeat');
  layers.push('linear-gradient(#000 0 0) 0 ' + th + 'px/100% calc(100% - ' + (th + bh) + 'px) no-repeat');
  if(bot) layers.push(svg(bot, true, !!p.edgeBotFlip) + ' 0 100%/100% ' + (bh + 1) + 'px no-repeat');
  var m = layers.join(',');
  return '-webkit-mask:' + m + ';mask:' + m + ';';
};
/* ---------- Termin: Monatskalender wie bei Calendly, danach die Uhrzeiten des Tages ---------- */
FP.calView = {}; FP.calAnim = {};
/* ---------- Zeitleiste ----------
   Schritte als Objekte {t, s, tag, icon}; ältere Funnels und der KI-Entwurf liefern „Titel | Beschreibung“.
   Ansichten: Linie, Karten, Waagerecht, Große Zahlen, Zum Antippen. Baut sich einmal auf, sobald man sie sieht. */
FP.tlOpen = {};
FP.tlItem = function(x){ if(x && typeof x === 'object') return x; var a = String(x == null ? '' : x).split('|'); return {t:a[0].trim(), s:a.slice(1).join('|').trim()}; };
/* Welcher Schritt läuft gerade? 0 = keiner (reiner Ablauf), n + 1 = alles erledigt */
FP.tlNow = function(p, n){ return p.now === 'none' ? 0 : p.now === 'all' ? n + 1 : Math.min(n + 1, Math.max(1, Math.round(+p.now) || 2)); };
FP.tlHtml = function(b, ctx, T){
  var p = b.props, its = (p.items || []).map(FP.tlItem).filter(function(x){ return x.t || x.s; }), n = its.length, now = FP.tlNow(p, n);
  var view = ['card','row','big','tap'].indexOf(p.view) >= 0 ? p.view : 'line', mark = ['num','icon','dot'].indexOf(p.marker) >= 0 ? p.marker : 'status';
  if(now === 0 && mark === 'status') mark = 'num';
  var open = FP.tlOpen[b.id] != null ? FP.tlOpen[b.id] : Math.max(0, Math.min(n, now || 1) - 1), still = ctx.edit || ctx.noAnim, mo = p.motion === 'none' ? '' : p.motion === 'soft' ? 'soft' : 'build';
  return '<ol class="fp-tl tv-'+view+' mk-'+mark+(p.line === 'dash' ? ' ln-dash' : p.line === 'none' ? ' ln-none' : '')+(now ? '' : ' flat')+'"'+(mo ? ' data-mo="'+mo+'"' : '')+(still ? ' data-still' : '')+' style="--n:'+n+(+p.mSize ? ';--mk:'+Math.max(16, Math.min(52, +p.mSize))+'px' : '')+'">'+its.map(function(x, i){
    var cl = !now ? '' : i + 1 < now ? 'done' : i + 1 === now ? 'now' : 'next', tap = view === 'tap' && x.s, on = tap && i === open;
    var ic = view === 'big' ? i + 1 : mark === 'icon' ? (FP.ICONS[x.icon] || FP.ICONS.check) : cl === 'done' && mark !== 'dot' ? IC.check : mark === 'num' ? i + 1 : '';
    var hd = '<span class="th"><b>'+T(x.t || '')+'</b>'+(x.tag ? '<em>'+T(x.tag)+'</em>' : '')+(tap ? '<svg class="cv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' : '')+'</span>';
    return '<li class="'+cl+(on ? ' open' : '')+'" style="--i:'+i+'"'+(cl === 'now' ? ' aria-current="step"' : '')+'>'+(i < n - 1 ? '<i class="ln" aria-hidden="true"></i>' : '')+'<span class="dt" aria-hidden="true">'+ic+'</span><div class="tx">'
      + (tap ? '<button type="button" class="tb" data-act="tl" data-bid="'+b.id+'" data-v="'+i+'" aria-expanded="'+on+'">'+hd+'</button><div class="tw"'+(on ? '' : ' inert')+'><div><small>'+T(x.s)+'</small></div></div>' : hd+(x.s ? '<small>'+T(x.s)+'</small>' : ''))+'</div></li>'; }).join('')+'</ol>';
};
/* Aufbau abspielen: erst verstecken, dann gestaffelt einblenden. Ohne Skript bleibt alles sichtbar. */
FP.tlPlay = function(el){ el.classList.remove('go'); el.classList.add('pre'); void el.offsetWidth; el.classList.add('go'); el.classList.remove('pre'); };
FP.tlWatch = function(root){
  if(typeof IntersectionObserver === 'undefined') return;
  [].forEach.call(root.querySelectorAll('.fp-tl[data-mo]:not([data-still])'), function(el){
    el.setAttribute('data-still', ''); el.classList.add('pre');
    var io = new IntersectionObserver(function(es){ if(!es.some(function(e){ return e.isIntersecting; })) return; io.disconnect(); FP.tlPlay(el); }, {threshold:.2}); io.observe(el);
  });
};
/* ---------- Optionales Feld, zugeklappt ----------
   Startet als kleine Zeile („Telefonnummer hinzufügen“) und klappt beim Antippen weich auf. Die Zeile bleibt als
   Überschrift stehen, das Plus dreht sich zum Kreuz; erneutes Antippen klappt zu und nimmt die Eingabe zurück
   (beim nächsten Öffnen ist sie wieder da). Pflichtfelder klappen nie ein. */
FP.foldOpen = {}; FP.foldKeep = {};
FP.foldable = function(b){ var p = b && b.props || {}; return !!(b && (b.type === 'input' || b.type === 'upload') && p.fold && !p.required); };
FP.foldText = function(p){ return p.foldText || (String(p.label || p.placeholder || 'Feld').replace(/^(dein|deine|ihr|ihre)\s+/i, '').replace(/\s*\(optional\)\s*$/i, '') + ' hinzufügen'); };
FP.foldHtml = function(b, ctx, field, T, v){
  var p = b.props, open = !ctx.edit && (!!FP.foldOpen[b.id] || (v != null && v !== '')), id = 'fold-' + esc(b.id), ic = p.foldIcon || '';
  var st = (p.foldColor ? '--fc:'+esc(p.foldColor)+';' : '') + (+p.foldSize ? '--fs:'+Math.max(11, Math.min(20, +p.foldSize))+'px;' : '') + (p.foldRad != null && p.foldRad !== '' && isFinite(+p.foldRad) ? '--fr:'+Math.max(0, +p.foldRad)+'px;' : '');
  return '<div class="fp-fold fd-'+esc(p.foldStyle || 'link')+(open ? ' open' : '')+'"'+(st ? ' style="'+st+'"' : '')+'>'
    + '<button type="button" class="fp-foldb" data-act="fold" data-bid="'+b.id+'" aria-expanded="'+open+'" aria-controls="'+id+'">'
    + (ic === 'none' ? '' : '<span class="fi'+(ic === 'plain' ? ' pl' : '')+'" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 6v12M6 12h12"/></svg></span>')
    + '<span class="fl">'+T(FP.foldText(p))+'</span>'+(p.foldHint ? '<span class="fh">'+T(p.foldHint)+'</span>' : '')+'</button>'
    + '<div class="fp-foldw" id="'+id+'"'+(open ? '' : ' inert')+'><div class="fp-foldc"><div class="fp-field">'+field.replace(/ class="fp-in"/, ' class="fp-in" aria-label="'+esc(stripInk(p.label || p.placeholder || 'Optional'))+'"')+'</div></div></div></div>';
};
/* Auf- oder zuklappen (auch für „Ansehen“ im Editor). Muss direkt im Tipp laufen, sonst öffnet das iPhone keine Tastatur. */
FP.foldSet = function(w, open, focus){
  var bt = w.querySelector('.fp-foldb'), bd = w.querySelector('.fp-foldw'), inp = w.querySelector('.fp-in');
  w.classList.toggle('open', open); bt.setAttribute('aria-expanded', open);
  if(open) bd.removeAttribute('inert'); else bd.setAttribute('inert', '');
  if(open && focus && inp){ try{ inp.focus({preventScroll:true}); }catch(x){ inp.focus(); } setTimeout(function(){ if(w.isConnected && w.classList.contains('open') && w.scrollIntoView) w.scrollIntoView({block:'nearest', behavior:'smooth'}); }, 320); }
};
/* Zwei Elemente mit halber Breite: gehören die Nachbarn i und i+1 zusammen, und sollen sie zur Mitte rücken? */
FP.halfPartner = function(arr, i){ var s = i; while(s > 0 && arr[s - 1].props && arr[s - 1].props.half) s--; var j = (i - s) % 2 ? i - 1 : i + 1, o = arr[j]; return arr[i] && arr[i].props && arr[i].props.half && o && o.props && o.props.half ? o : null; };

var isoOf = function(x){ return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); };
/* Bundesweite Feiertage (inkl. Ostern-abhängiger Tage), damit sie nicht buchbar sind */
FP.holidays = function(y){
  var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  var mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1, easter = new Date(y, mo - 1, da, 12);
  var rel = function(n){ var x = new Date(easter); x.setDate(x.getDate() + n); return isoOf(x); };
  return [y+'-01-01', rel(-2), rel(1), y+'-05-01', rel(39), rel(50), y+'-10-03', y+'-12-25', y+'-12-26'];
};
FP.calDays = function(p){
  var out = [], d = new Date(), ex = p.excludeDays || [0], bl = (p.blocked || []).map(function(s){ return String(s).trim(); }), n = Math.max(1, Math.min(120, +p.days || 20)), guard = 0;
  d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + (p.offset != null && p.offset !== '' ? +p.offset : 1));
  var hol = {}; if(p.noHolidays !== false){ var y0 = d.getFullYear(); FP.holidays(y0).concat(FP.holidays(y0 + 1)).forEach(function(x){ hol[x] = 1; }); }
  while(out.length < n && guard++ < 500){ var iso = isoOf(d); if(ex.indexOf(d.getDay()) < 0 && bl.indexOf(iso) < 0 && !hol[iso]) out.push(iso); d.setDate(d.getDate() + 1); }
  return out;
};
FP.calMonth = function(b, p, v, ctx, label){
  var avail = FP.calDays(p), cv = v || {}, set = {}; avail.forEach(function(x){ set[x] = 1; });
  var selDate = cv.date || (ctx.edit && avail[0]) || '';
  var first = avail[0] || isoOf(new Date()), last = avail[avail.length - 1] || first;
  var view = FP.calView[b.id] || (selDate || first).slice(0, 7);
  if(view < first.slice(0, 7)) view = first.slice(0, 7); if(view > last.slice(0, 7)) view = last.slice(0, 7);
  var y = +view.slice(0, 4), m = +view.slice(5, 7) - 1, start = new Date(y, m, 1, 12), lead = (start.getDay() + 6) % 7, dim = new Date(y, m + 1, 0).getDate(), today = isoOf(new Date());
  var anim = FP.calAnim[b.id] || ''; FP.calAnim[b.id] = '';
  var cells = '';
  for(var i = 0; i < lead; i++) cells += '<span></span>';
  for(var dd = 1; dd <= dim; dd++){
    var iso = view + '-' + String(dd).padStart(2, '0'), on = !!set[iso], sel = iso === selDate;
    cells += on ? '<button type="button" class="cd'+(sel ? ' sel' : '')+(iso === today ? ' td' : '')+'" data-act="day" data-bid="'+b.id+'" data-v="'+iso+'" aria-pressed="'+sel+'" aria-label="'+esc(new Date(iso+'T12:00:00').toLocaleDateString('de-DE',{weekday:'long', day:'numeric', month:'long'}))+'">'+dd+'</button>'
      : '<span class="cd off'+(iso === today ? ' td' : '')+'">'+dd+'</span>';
  }
  var mName = start.toLocaleDateString('de-DE', {month:'long', year:'numeric'});
  var canPrev = view > first.slice(0, 7), canNext = view < last.slice(0, 7);
  var chev = function(dir){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+(dir < 0 ? 'M15 18l-6-6 6-6' : 'M9 6l6 6-6 6')+'"/></svg>'; };
  var meta = (p.dur ? '<span>'+FP.ICONS.clock+esc(p.dur)+'</span>' : '') + (p.where ? '<span>'+(/video|zoom|teams|online|meet/i.test(p.where) ? FP.ICONS.chat : /telefon|anruf/i.test(p.where) ? FP.ICONS.phone : FP.ICONS.map)+esc(p.where)+'</span>' : '');
  /* Gestaltung: Farben, Form, Stil der Tage und Uhrzeiten, Karte, Schatten */
  var cst = (p.calAcc ? '--ca:'+esc(p.calAcc)+';' : '') + (p.calAccText ? '--cat:'+esc(p.calAccText)+';' : '') + (p.calBg ? '--cbg:'+esc(p.calBg)+';' : '') + (p.calText ? '--ctx:'+esc(p.calText)+';' : '') + (p.calRadius != null && p.calRadius !== '' ? '--cr:'+(+p.calRadius)+'px;' : '') + (+p.slotCols ? '--scol:'+(+p.slotCols)+';' : '');
  var ccl = ' cs-'+(p.calShape || 'circle')+' cd-'+(p.calDays || 'tint')+' cc-'+(p.calCard || 'card')+' ss-'+(p.slotStyle || 'outline')+(p.calDayShadow ? ' dsh' : '')+(p.calSelShadow === false ? ' nosh' : '');
  var h = label(p.label) + '<div class="fp-cal'+ccl+'" data-cal="'+b.id+'"'+(cst ? ' style="'+cst+'"' : '')+'>'
    + (meta ? '<div class="fp-calm">'+meta+'</div>' : '')
    + '<div class="fp-calh"><b>'+esc(mName)+'</b><div><button type="button" class="cn" data-act="calnav" data-bid="'+b.id+'" data-v="-1" aria-label="Voriger Monat"'+(canPrev ? '' : ' disabled')+'>'+chev(-1)+'</button><button type="button" class="cn" data-act="calnav" data-bid="'+b.id+'" data-v="1" aria-label="Nächster Monat"'+(canNext ? '' : ' disabled')+'>'+chev(1)+'</button></div></div>'
    + '<div class="fp-calw"><span>Mo</span><span>Di</span><span>Mi</span><span>Do</span><span>Fr</span><span>Sa</span><span>So</span></div>'
    + '<div class="fp-calg'+(anim === 'n' || anim === 'p' ? ' in-'+anim : '')+'">'+cells+'</div>';
  if(selDate){
    var slots = p.slots || [], dl = new Date(selDate+'T12:00:00').toLocaleDateString('de-DE', {weekday:'long', day:'numeric', month:'long'});
    h += '<div class="fp-calt'+(anim === 'd' ? ' in' : '')+'"><p class="fp-calth">'+esc(dl)+'</p><div class="fp-slots2">' + slots.map(function(sl, k){ return '<button type="button" class="fp-slot'+(cv.time === sl && cv.date === selDate ? ' sel' : '')+'" data-act="slot" data-bid="'+b.id+'" data-v="'+esc(sl)+'" style="--k:'+Math.min(k, 9)+'">'+esc(sl)+'</button>'; }).join('') + '</div></div>';
  } else h += '<p class="fp-calhint">Wähle einen Tag, dann siehst du die freien Uhrzeiten.</p>';
  if(cv.date && cv.time) h += '<div class="fp-calok">'+IC.ok+'<span>'+esc(fmtDate(cv.date))+' · '+esc(cv.time)+' Uhr</span></div>';
  return h + '</div>';
};

FP.computeTotal = function(f, answers){
  var s = f.settings || {}, items = [], fixed = 0, unitSum = 0, qty = null, unit = '', score = 0;
  if(+s.basePrice){ fixed += +s.basePrice; items.push({label:s.baseLabel||'Grundpreis', amount:+s.basePrice}); }
  var unitItems = [];
  FP.allBlocks(f).forEach(function(b){
    var v = answers[keyOf(b)];
    if(b.type === 'choice' && v != null){
      [].concat(v).forEach(function(id){
        var o = (b.props.options||[]).filter(function(o){ return o.id === id; })[0];
        if(!o) return;
        if(+o.score) score += +o.score;
        if(+o.price){ fixed += +o.price; items.push({label:o.label, amount:+o.price}); }
        if(+o.unitPrice){ unitSum += +o.unitPrice; unitItems.push(o); }
      });
    }
    if((b.type === 'slider' || (b.type === 'input' && b.props.inputType === 'number')) && b.props.isQuantity){
      var raw = v != null && v !== '' && !isNaN(+v) ? +v : +b.props.def || 0, fac = +b.props.qtyFactor || 1, qv = raw * fac;
      qty = qty == null ? qv : qty * qv; if(b.props.unit && !unit) unit = b.props.unit;
    }
  });
  if(qty != null) qty = Math.round(qty * 100) / 100;
  var q = qty == null ? 1 : qty;
  unitItems.forEach(function(o){ items.push({label:o.label, amount:o.unitPrice*q, detail: FP.money(o.unitPrice, s.currency)+(unit?'/'+unit:'')+(qty!=null?' × '+q.toLocaleString('de-DE')+' '+unit:'')}); });
  return {items:items, total: fixed + unitSum*q, qty:qty, unit:unit, score:score};
};

/* Preisanzeige nach außen: exakt, Spanne oder „ab“ – intern bleibt der exakte Wert */
FP.roundPrice = function(n, r){ r = +r || 0; return r > 0 ? Math.round(n / r) * r : n; };
FP.priceText = function(f, total){
  var s = f.settings || {}, cur = s.currency, r = s.priceRound, mode = s.priceMode || 'exact';
  if(mode === 'range'){ var pct = s.priceRange != null && s.priceRange !== '' ? +s.priceRange : 10; return FP.money(FP.roundPrice(total * (1 - pct/100), r), cur) + ' – ' + FP.money(FP.roundPrice(total * (1 + pct/100), r), cur); }
  if(mode === 'from') return 'ab ' + FP.money(FP.roundPrice(total, r), cur);
  return FP.money(FP.roundPrice(total, r), cur);
};
FP.readable = function(f, answers){
  var out = [];
  (f.pages||[]).forEach(function(pg){ (pg.blocks||[]).forEach(function(b){
    var k = keyOf(b), v = answers[k], p = b.props || {};
    if(v == null || v === '' || (Array.isArray(v) && !v.length)) return;
    var label = p.question || p.label || (b.type === 'input' && p.placeholder ? String(p.placeholder).replace(/\s*\(optional\)\s*$/i,'') : '') || pg.name || k, val = v, extra = null;
    if(b.type === 'choice') val = [].concat(v).map(function(id){ var o=(p.options||[]).filter(function(o){return o.id===id;})[0]; return o?o.label:''; }).filter(Boolean).join(', ');
    else if(b.type === 'slider') val = v + (p.unit ? ' ' + p.unit : '');
    else if(b.type === 'rating') val = p.style === 'faces' || p.style === 'pill' ? v + ' / ' + FP.rateMax(p) + ' (' + ((p.faceLabels||[])[v-1] || FP.FACE_LABELS[FP.faceIdx(FP.rateMax(p), v-1)]) + ')' : p.style === 'nps' ? v + ' / 10' : p.style === 'emoji' || p.style === 'slider' ? v + ' / ' + FP.rateMax(p) + ' ' + FP.faceFor(p, +v) : v + ' / ' + (p.max||5) + ' ★';
    else if(b.type === 'calendar') val = fmtDate(v.date) + (v.time ? ' · ' + v.time + ' Uhr' : '');
    else if(b.type === 'checkbox'){ label = 'Einwilligung'; val = v ? 'Ja' : 'Nein'; }
    else if(b.type === 'signature'){ val = 'Unterschrieben'; extra = v; }
    else if(b.type === 'upload'){ val = v.name; extra = v.data || null; }
    else if(typeof v === 'object') return;
    out.push({key:k, label:stripInk(label).replace(/\*\*|==/g,''), value:String(val), type:b.type, image:extra, inputType:p.inputType, file:b.type === 'upload' && v.path || undefined});
    if(b.type === 'choice' && p.layout === 'swipe'){ var swt = FP.swTags(p, [].concat(v)); if(swt.length) out.push({key:k + '_stil', label:'Stil', value:swt.join(', '), type:'choice', image:null}); }
  }); });
  /* 3D-Szene: die Schätzung aus dem Ergebnis steht auch in der Anfrage */
  var sq = FP.scCalc(f, answers), si = -1; if(sq){ out.forEach(function(x, i){ if(x.key === f.settings.scene.use) si = i; }); if(si >= 0) out.splice(si + 1, 0, {key:'anlage', label:'Schätzung', value:sq.text || sq.module+' Module, '+sq.kwp+' kWp, rund '+sq.ertrag+' kWh im Jahr', type:'choice', image:null}); }
  return out;
};

/* Webhook-Werte im Klartext, pro Feld-Schlüssel (kompatibel zu Onepage-Feldern):
   Bewertung/Zahl → Zahl · Einfachauswahl → Text · Mehrfachauswahl → Liste · Einwilligung → Einwilligungstext
   Schlüssel mit Punkt werden verschachtelt: name.firstName + name.lastName → {name:{firstName, lastName}} */
FP.values = function(f, answers){
  var out = {};
  var put = function(k, val){
    var parts = String(k).split('.'), o = out;
    for(var i = 0; i < parts.length - 1; i++){ if(typeof o[parts[i]] !== 'object' || o[parts[i]] === null) o[parts[i]] = {}; o = o[parts[i]]; }
    o[parts[parts.length-1]] = val;
  };
  (f.pages||[]).forEach(function(pg){ (pg.blocks||[]).forEach(function(b){
    var p = b.props || {}; if(!p.key) return;
    var v = answers[p.key];
    if(v == null || v === '' || (Array.isArray(v) && !v.length)) return;
    var label = function(id){ var o = (p.options||[]).filter(function(o){ return o.id === id; })[0]; return o ? (o.value != null && o.value !== '' ? o.value : o.label) : ''; };
    if(b.type === 'choice') put(p.key, p.multi ? [].concat(v).map(label).filter(Boolean) : label([].concat(v)[0]));
    else if(b.type === 'rating' || b.type === 'slider') put(p.key, +v);
    else if(b.type === 'checkbox') put(p.key, v ? stripInk(p.text||'').replace(/\*\*|==|__|\[\[|\]\]/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1') : '');
    else if(b.type === 'calendar') put(p.key, (v.date||'') + (v.time ? ' ' + v.time : ''));
    else if(b.type === 'upload') put(p.key, v.name || '');
    else if(b.type === 'signature') put(p.key, 'Unterschrieben');
    else if(typeof v !== 'object') put(p.key, b.type === 'input' && p.inputType === 'number' ? +v : String(v));
  }); });
  return out;
};

/* Webhook im Onepage-Format (für Empfänger, die bisher Onepage-Leads auswerten).
   Aufbau wie der Onepage-Webhook „lead.created“:
   {type, data:{id, formId, siteId, status, createdAt, updatedAt, source, fields:[{step,label,value,fieldType}], fieldsMap:{"Step N. Schritt -> slug": value}, leadInfo}}
   Step N = Position der Seite im Funnel (1-basiert), label = Feld-Schlüssel, nur besuchte Seiten in Besuchsreihenfolge.
   Auswahl → [{_id, value[, description]}] · Name (name.firstName/lastName) → {firstName, lastName, middleName} */
FP.onepagePayload = function(f, answers, path, meta){
  meta = meta || {};
  var s = f.settings || {}, pages = f.pages || [], now = new Date().toISOString();
  var plain = function(t){ return stripInk(t||'').replace(/\*\*|==|__|\[\[|\]\]/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1'); };
  var opt = function(o){ var r = {_id: o.oid || o.id, value: o.value != null && o.value !== '' ? o.value : o.label}; if(o.odesc !== undefined) r.description = o.odesc; else if(o.sub) r.description = o.sub; return r; };
  var fields = [], map = {};
  var show = function(v){ return Array.isArray(v) ? v.map(function(x){ return x && x.value; }).join(', ') : v && typeof v === 'object' ? [v.firstName, v.middleName, v.lastName].filter(Boolean).join(' ') : (v == null ? '' : String(v)); };
  var add = function(pg, label, value, type){
    var no = pg.opStep || pages.indexOf(pg) + 1; /* Onepage-Schrittnummer, falls bekannt (kann Lücken haben) */
    fields.push({step:pg.name, label:label, value:value, fieldType:type});
    map['Step ' + no + '. ' + pg.name + ' -> ' + label] = value;
  };
  (path || []).forEach(function(pid){
    var pg = pages.filter(function(p){ return p.id === pid; })[0]; if(!pg) return;
    var names = {};
    (pg.blocks||[]).forEach(function(b){
      var p = b.props || {}, k = p.key; if(!k) return;
      var v = answers[k];
      var dot = String(k).indexOf('.');
      if(b.type === 'input' && dot > 0){ /* name.firstName → ein Feld „name“ */
        var base = k.slice(0, dot), sub = k.slice(dot + 1);
        if(!names[base]){ names[base] = {firstName:'', lastName:'', middleName:''}; add(pg, base, names[base], 'form-name'); }
        names[base][sub] = v == null ? '' : String(v);
        return;
      }
      if(b.type === 'choice'){
        var sel = [].concat(v == null ? [] : v);
        add(pg, k, (p.options||[]).filter(function(o){ return sel.indexOf(o.id) >= 0; }).map(opt), 'form-select');
      } else if(b.type === 'rating' || b.type === 'slider'){
        add(pg, k, v == null ? null : +v, b.type === 'rating' ? 'form-option-scale' : 'form-range');
      } else if(b.type === 'checkbox'){
        add(pg, k, v ? [{_id: p.oid || b.id, value: plain(p.text)}] : [], 'form-select');
      } else if(b.type === 'input'){
        var it = p.inputType || 'text';
        add(pg, k, v == null ? '' : (it === 'number' && v !== '' ? +v : String(v)), it === 'email' ? 'form-email' : it === 'tel' ? 'form-phone' : it === 'textarea' ? 'form-textarea' : it === 'number' ? 'form-number' : it === 'date' ? 'form-date' : 'form-input');
      } else if(b.type === 'calendar'){
        add(pg, k, v ? (v.date||'') + (v.time ? ' ' + v.time : '') : '', 'form-date');
      }
    });
  });
  var ua = meta.userAgent || '';
  return {type:'lead.created', data:{
    id: meta.id, formId: s.onepageFormId || f.id, siteId: s.onepageSiteId || '', status:'new', createdAt: now, updatedAt: now,
    source: {device: /Mobi|Android|iPhone/i.test(ua) ? 'Mobile' : /iPad|Tablet/i.test(ua) ? 'Tablet' : 'Desktop', os: /Android/i.test(ua) ? 'Android' : /iPhone|iPad|iOS/i.test(ua) ? 'iOS' : /Mac OS/i.test(ua) ? 'macOS' : /Windows/i.test(ua) ? 'Windows' : '', browser: /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? (/Mobi/.test(ua) ? 'Mobile Chrome' : 'Chrome') : /Safari\//.test(ua) ? (/Mobi/.test(ua) ? 'Mobile Safari' : 'Safari') : /Firefox\//.test(ua) ? 'Firefox' : '',
      page: {id: f.id, title: s.onepageForm || f.name, slug: meta.slug ? '/' + String(meta.slug).replace(/^\//,'') : ''}},
    fields: fields, fieldsMap: map, leadInfo: fields.map(function(x){ return (s.onepageForm || f.name) + ' -> ' + x.step + ' -> ' + x.label + ': ' + show(x.value); }).join(' ')}};
};

/* Personalisierung: {{schluessel}} oder {{schluessel|Ersatztext}} */
FP.VAR_RE = /\{\{\s*([\w.-]+)\s*(?:\|([^}]*))?\}\}/g;
FP.vars = function(f){
  var out = [], seen = {}, add = function(k, l, t){ if(!k || seen[k]) return; seen[k] = 1; out.push({key:k, label:l, type:t}); };
  (f.pages||[]).forEach(function(pg){ (pg.blocks||[]).forEach(function(b){
    var p = b.props || {}; if(!p.key || ['choice','input','slider','rating','calendar'].indexOf(b.type) < 0) return;
    add(p.key, stripInk(p.label || p.question || pg.name || p.key).replace(/\*\*|==|__|\[\[|\]\]/g,'').replace(/\{\{[^}]*\}\}/g,'…').trim(), b.type);
  }); });
  if(seen.name && !seen.vorname) add('vorname', 'Vorname (aus Name)', 'input');
  if((f.settings || {}).scene && f.settings.scene.id === 'terrasse'){ add('dielen', 'Meter Dielen (Schätzung)', 'calc'); add('unterbau', 'Meter Unterkonstruktion (Schätzung)', 'calc'); }
  else if((f.settings || {}).scene){ add('module', 'Anzahl Module (Schätzung)', 'calc'); add('ertrag', 'kWh im Jahr (Schätzung)', 'calc'); add('kwp', 'Leistung in kWp (Schätzung)', 'calc'); }
  add('antworten', 'Alle Antworten (Liste)', 'calc');
  add('total', 'Gesamtpreis (wie angezeigt)', 'calc'); add('total_exakt', 'Gesamtpreis (exakt)', 'calc'); add('score', 'Punktzahl', 'calc');
  return out;
};
FP.varValue = function(k, f, answers, map){
  if(k === 'total') return FP.priceText(f, FP.computeTotal(f, answers).total);
  if(k === 'total_exakt') return FP.money(FP.computeTotal(f, answers).total, (f.settings||{}).currency);
  if(k === 'score') return String(FP.computeTotal(f, answers).score);
  if(k === 'vorname' && !map.vorname && map.name) return String(map.name).split(' ')[0];
  if(/^(module|ertrag|kwp|dielen|unterbau)$/.test(k) && !map[k]){ var sq = FP.scCalc(f, answers); return sq && sq[k] || ''; }
  if(k === 'antworten' && !map.antworten) return FP.answerList(f, answers);
  return map[k] != null ? String(map[k]) : '';
};
/* Alle bisherigen Eingaben als Liste, eine Zeile pro Frage („Form: Eckig“), z. B. für die erste WhatsApp-Nachricht.
   Einwilligungen, Unterschriften und Dateien bleiben draußen; „Dein Name“ wird zu „Name“. */
FP.answerList = function(f, answers){
  return FP.readable(f, answers || {}).filter(function(x){ return ['checkbox', 'signature', 'upload'].indexOf(x.type) < 0; }).map(function(x){
    var l = String(x.label || '').replace(/^(dein|deine|ihr|ihre)\s+/i, '').replace(/[?:]\s*$/, '').trim();
    return (l ? l.charAt(0).toUpperCase() + l.slice(1) + ': ' : '') + x.value;
  }).join('\n');
};
/* ---------- A/B-Test einer Seite ----------
   page.ab = {id, on, split (Anteil B in %), goal ('lead' | 'next' | 'click'), since, cur ('a' | 'b'), other (Blöcke der anderen Version)}.
   page.blocks ist immer die Version, die gerade im Editor offen ist (cur) – so funktioniert der Editor unverändert für beide Versionen.
   Seiten ohne ab laufen exakt wie bisher. */
FP.abBlocks = function(p, v){ var ab = p && p.ab; if(!ab) return p.blocks; return (ab.cur === 'b' ? 'b' : 'a') === v ? p.blocks : (ab.other || []); };
FP.abRunning = function(p){ return !!(p && p.ab && p.ab.on && p.ab.id); };
/* Für Besucher: jede getestete Seite auf eine Version festlegen (pro Seitenaufruf, nichts gespeichert). Ohne laufenden Test gilt A. */
FP.abResolve = function(f, rnd){
  rnd = rnd || Math.random; var pick = {};
  var pages = f.pages.map(function(p){
    if(!p.ab) return p;
    var on = FP.abRunning(p), split = p.ab.split != null ? Math.max(0, Math.min(100, +p.ab.split)) : 50;
    var v = on && rnd() * 100 < split ? 'b' : 'a';
    if(on) pick[p.id] = {id:p.ab.id, v:v};
    var q = Object.assign({}, p, {blocks:FP.abBlocks(p, v)}); delete q.ab; return q;
  });
  return {f:Object.assign({}, f, {pages:pages}), pick:pick};
};
/* Zusatzangabe zu einem Ereignis für track_event: Version zuerst, damit sie beim Kürzen auf 400 Zeichen nie abgeschnitten wird */
FP.eventMeta = function(type, d, viewMeta){
  d = d || {};
  if(type === 'view') return viewMeta;
  if(type === 'ux') return String(d.k || '').slice(0, 120);
  var o = d.ab ? {ab:d.ab} : null;
  if(type === 'click'){ o = o || {}; o.l = d.label || ''; o.u = d.url || ''; }
  return o ? JSON.stringify(o) : null;
};
/* Wahrscheinlichkeit, dass B besser ist als A (Beta-Verteilungen, Normal-Näherung) */
FP.abChance = function(nA, cA, nB, cB){
  var m = function(n, c){ return (c + 1) / (n + 2); }, v = function(n, c){ var x = m(n, c); return x * (1 - x) / (n + 3); };
  var z = (m(nB, cB) - m(nA, cA)) / Math.sqrt(v(nA, cA) + v(nB, cB));
  var t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2), e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2);
  return z >= 0 ? (1 + e) / 2 : (1 - e) / 2;
};
/* Besucher pro Version, um einen deutlichen Unterschied (+50 % gegenüber A) sicher zu erkennen (95 %, Power 80 %) */
FP.abNeeded = function(rateA){
  var p1 = rateA > 0 && rateA < 0.66 ? rateA : 0.1, p2 = p1 * 1.5, pb = (p1 + p2) / 2;
  var n = Math.pow(1.96 * Math.sqrt(2 * pb * (1 - pb)) + 0.8416 * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2)), 2) / Math.pow(p2 - p1, 2);
  return Math.max(100, Math.min(5000, Math.ceil(n / 10) * 10));
};
/* Urteil für die Auswertung: state = 'few' | 'lead' (vorläufig vorne) | 'win' | 'tie' */
FP.abVerdict = function(a, b){
  var p = FP.abChance(a.n, a.c, b.n, b.c), need = FP.abNeeded(a.n ? a.c / a.n : 0), min = Math.min(a.n, b.n);
  var lead = p >= 0.5 ? 'b' : 'a', conf = lead === 'b' ? p : 1 - p, state;
  if(min < 30) state = 'few';
  else if(conf >= 0.95 && min >= 100) state = 'win';
  else if(min >= need) state = 'tie';
  else state = 'lead';
  return {state:state, lead:lead, chance:conf, need:need, progress:Math.min(1, min / need)};
};
FP.interp = function(text, f, answers){
  if(!text || String(text).indexOf('{{') < 0) return text;
  var map = {}, empty = false;
  FP.readable(f, answers || {}).forEach(function(x){ map[x.key] = x.value; });
  var out = String(text).replace(FP.VAR_RE, function(m, k, fb){
    var v = FP.varValue(k, f, answers || {}, map);
    if(v === '' && fb != null) v = fb.trim();
    if(v === '') empty = true;
    return v;
  });
  /* leere Variablen ohne Ersatztext: Satzzeichen aufräumen („Danke, !“ → „Danke!“) */
  if(empty && /^\s*\{\{/.test(text)) out = out.replace(/^[ ,]+/, '').replace(/^\S/, function(c){ return c.toUpperCase(); });
  if(empty) out = out.replace(/[ \t]+([,.!?:;])/g, '$1').replace(/,([!?.])/g, '$1').replace(/[ \t]{2,}/g, ' ').replace(/^[ ,]+/, '');
  return out;
};
/* Beispielantworten für den Editor: aus den echten Antworten des Funnels zufällig gewählt, aber pro Sitzung gleich
   (FP.SEED), damit der Text beim Tippen nicht springt. „Noch offen“ und Ähnliches nur, wenn es nichts anderes gibt. */
FP.SEED = Math.floor(Math.random() * 1e6);
FP.sampleAnswers = function(f, seed, until){
  seed = seed == null ? FP.SEED : seed;
  var out = {}, names = ['Anna Becker', 'Lukas Schmidt', 'Marie Wagner', 'Jonas Weber'];
  var rnd = function(k, n){ var h = 2166136261 ^ seed; for(var i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619); h ^= h >>> 15; return (h >>> 0) % n; };
  var name = names[rnd('name', names.length)], first = name.split(' ')[0];
  (f.pages || []).slice(0, until == null ? undefined : until).forEach(function(pg){ (pg.blocks || []).forEach(function(b){
    var p = b.props || {}, k = keyOf(b), s = (k + ' ' + (p.label || '') + ' ' + (p.placeholder || '')).toLowerCase(), v = null;
    if(out[k] != null) return;
    if(b.type === 'choice'){
      var all = (p.options || []).filter(function(o){ return o.label; }), os = all.filter(function(o){ return !/unsicher|noch (offen|nicht)|weiß (ich )?(es )?nicht|keine ahnung|informiere mich/i.test(o.label); });
      if(!os.length) os = all; if(!os.length) return;
      v = os[rnd(k, os.length)].id; if(p.multi) v = [v];
    }
    else if(b.type === 'slider'){ var mn = +p.min || 0, mx = +p.max || 100, sp = +p.step || 1; v = mn + Math.round((mx - mn) * (3 + rnd(k, 5)) / 10 / sp) * sp; v = Math.min(mx, Math.round(v * 1000) / 1000); }
    else if(b.type === 'rating') v = FP.rateMax(p);
    else if(b.type === 'calendar') v = {date:new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10), time:'10:00'};
    else if(b.type === 'input'){
      var t = p.inputType || 'text';
      v = t === 'email' ? first.toLowerCase() + '@beispiel.de' : t === 'tel' ? '0170 1234567' : t === 'number' ? String(p.def || 25) : t === 'date' ? new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10)
        : /vor-? ?(und|&|\+) ?nachname/.test(s) ? name : /vorname/.test(s) ? first : /nachname/.test(s) ? name.split(' ')[1] : /firma|unternehmen|betrieb/.test(s) ? 'Muster GmbH' : /plz|postleitzahl/.test(s) ? '55116' : /\bort\b|stadt/.test(s) ? 'Mainz' : /stra(ß|ss)e|adresse/.test(s) ? 'Gartenweg 12' : /name/.test(s) ? name : 'Beispieltext';
    }
    if(v != null) out[k] = v;
  }); });
  return out;
};
/* Im Editor: Variablen mit Beispielantwort zeigen, unbekannte als rote Marke */
FP.interpEdit = function(text, f, seed){
  if(!text || String(text).indexOf('{{') < 0) return {text:text, tokens:[]};
  var vars = FP.vars(f), tokens = [], smp = FP.sampleAnswers(f, seed), map = {};
  FP.readable(f, smp).forEach(function(x){ map[x.key] = x.value; });
  var out = String(text).replace(FP.VAR_RE, function(m, k, fb){
    var v = vars.filter(function(x){ return x.key === k; })[0];
    tokens.push({label:v ? v.label : k, missing:!v, fb:fb, val:v ? FP.varValue(k, f, smp, map) : ''});
    return '\u0001' + (tokens.length - 1) + '\u0002';
  });
  return {text:out, tokens:tokens};
};

function ytId(u){ var m = String(u||'').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : null; }
function vimeoId(u){ var m = String(u||'').match(/vimeo\.com\/(?:video\/)?(\d+)/); return m ? m[1] : null; }

function initials(n){ return String(n||'?').split(' ').map(function(s){return s[0];}).join('').slice(0,2).toUpperCase(); }

/* Bewertung: Emoji-Sätze */
FP.EMO_SETS = {2:['👎','👍'], 3:['🙁','😐','😀'], 4:['😥','🙁','🙂','😀'], 5:['😥','🙁','😐','🙂','😀'], 6:['😫','😥','🙁','🙂','😀','🤩'], 7:['😫','😥','🙁','😐','🙂','😀','🤩']};
FP.emojiList = function(p){
  var custom = String(p.emojis || '').trim().split(/\s+/).filter(Boolean);
  if(custom.length >= 2) return custom;
  var n = Math.max(2, Math.min(7, +p.max || 5)); return FP.EMO_SETS[n] || FP.EMO_SETS[5];
};
FP.rateMax = function(p){ return p.style === 'emoji' ? FP.emojiList(p).length : p.style === 'nps' ? 10 : (+p.max || (p.style === 'slider' ? 10 : 5)); };
FP.faceFor = function(p, v){ var list = FP.emojiList(p), mx = FP.rateMax(p), mn = p.style === 'nps' ? 0 : 1; var t = mx > mn ? (v - mn) / (mx - mn) : 0; return list[Math.max(0, Math.min(list.length - 1, Math.round(t * (list.length - 1))))]; };
/* ---------- Hinweis-Pfeil: handgezeichnete Pfeile (zeigen in der Grundstellung nach unten) ---------- */
FP.ARROWS = {
  curve:{d:'M28 10 C 64 12, 92 40, 74 98'},
  loop:{d:'M18 12 C 66 2, 92 38, 62 50 C 38 58, 42 30, 62 34 C 88 40, 86 76, 70 100'},
  straight:{d:'M60 8 C 57 38, 63 68, 60 100'},
  swoop:{d:'M12 30 C 30 6, 70 4, 84 30 C 94 50, 86 78, 66 98'},
  wave:{d:'M58 8 C 98 26, 22 48, 58 68 C 74 77, 66 90, 60 102'},
  hook:{d:'M24 64 C 10 4, 98 -8, 92 48 C 90 68, 84 82, 72 98'},
  step:{d:'M24 10 C 24 48, 24 58, 44 58 C 70 58, 76 62, 76 100'},
  spiral:{d:'M14 10 C 70 0, 84 34, 58 40 C 36 44, 40 18, 62 26 C 92 36, 84 72, 58 70 C 38 68, 46 46, 66 54 C 90 64, 84 86, 70 104'}
};
/* Länge: nur die Höhe der Punkte strecken, damit Strichstärke und Spitze unverzerrt bleiben */
FP.arrowPath = function(style, k){ var d = (FP.ARROWS[style] || FP.ARROWS.curve).d, i = 0; return !k || k === 1 ? d : d.replace(/-?\d+(?:\.\d+)?/g, function(n){ return i++ % 2 ? +(n * k).toFixed(1) : n; }); };
/* gleicher Weg rückwärts, für die zweite Spitze am Anfang */
FP.arrowRev = function(d){ var n = String(d).match(/-?\d+(?:\.\d+)?/g), o = []; for(var i = n.length - 2; i >= 0; i -= 2) o.push(n[i] + ' ' + n[i + 1]); return 'M' + o[0] + ' C ' + o.slice(1).join(', '); };
/* Pfeilspitze exakt aus der Richtung am Linienende berechnen: zwei gleich lange Schenkel, symmetrisch zur Tangente */
FP.arrowHead = function(d, len){
  var n = String(d).match(/-?\d+(?:\.\d+)?/g).map(Number), k = n.length;
  var ex = n[k-2], ey = n[k-1], cx = n[k-4], cy = n[k-3], a = Math.atan2(ey - cy, ex - cx), L = len || 15, s = 32 * Math.PI / 180;
  var pt = function(t){ return (ex - L * Math.cos(a + t)).toFixed(1) + ' ' + (ey - L * Math.sin(a + t)).toFixed(1); };
  return 'M' + pt(-s) + ' L' + ex + ' ' + ey + ' L' + pt(s);
};

/* ---------- Ladeseite: eigene Lottie-Animationen (Farbe [1,0,1] wird zur Primärfarbe) ---------- */
FP.LOTTIE = {"ring":{"v":"5.7.4","fr":60,"ip":0,"op":90,"w":200,"h":200,"nm":"ring","ddd":0,"assets":[],"layers":[{"ddd":0,"ind":1,"ty":4,"sr":1,"ks":{"o":{"a":0,"k":100},"r":{"a":1,"k":[{"t":0,"s":[0],"i":{"x":[1],"y":[1]},"o":{"x":[0],"y":[0]}},{"t":90,"s":[360]}]},"p":{"a":0,"k":[100,100,0]},"a":{"a":0,"k":[0,0,0]},"s":{"a":0,"k":[100,100,100]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"el","d":1,"s":{"a":0,"k":[120,120]},"p":{"a":0,"k":[0,0]}},{"ty":"tm","s":{"a":1,"k":[{"t":0,"s":[0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":30,"s":[0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":90,"s":[100]}]},"e":{"a":1,"k":[{"t":0,"s":[0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":60,"s":[100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":90,"s":[100]}]},"o":{"a":0,"k":0},"m":1},{"ty":"st","c":{"a":0,"k":[1,0,1,1]},"o":{"a":0,"k":100},"w":{"a":0,"k":12},"lc":2,"lj":2,"ml":4},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":90,"st":0,"bm":0},{"ddd":0,"ind":2,"ty":4,"sr":1,"ks":{"o":{"a":0,"k":100},"r":{"a":0,"k":0},"p":{"a":0,"k":[100,100,0]},"a":{"a":0,"k":[0,0,0]},"s":{"a":0,"k":[100,100,100]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"el","d":1,"s":{"a":0,"k":[120,120]},"p":{"a":0,"k":[0,0]}},{"ty":"st","c":{"a":0,"k":[1,0,1,1]},"o":{"a":0,"k":16},"w":{"a":0,"k":12},"lc":2,"lj":2,"ml":4},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":90,"st":0,"bm":0}]},"dots":{"v":"5.7.4","fr":60,"ip":0,"op":60,"w":200,"h":200,"nm":"dots","ddd":0,"assets":[],"layers":[{"ddd":0,"ind":1,"ty":4,"sr":1,"ks":{"o":{"a":1,"k":[{"t":0,"s":[45],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":0,"s":[45],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":14,"s":[100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":28,"s":[45],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":60,"s":[45]}]},"r":{"a":0,"k":0},"p":{"a":1,"k":[{"t":0,"s":[62,108,0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":0,"s":[62,108,0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":14,"s":[62,86,0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":28,"s":[62,108,0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":60,"s":[62,108,0]}]},"a":{"a":0,"k":[0,0,0]},"s":{"a":0,"k":[100,100,100]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"el","d":1,"s":{"a":0,"k":[22,22]},"p":{"a":0,"k":[0,0]}},{"ty":"fl","c":{"a":0,"k":[1,0,1,1]},"o":{"a":0,"k":100},"r":1},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":60,"st":0,"bm":0},{"ddd":0,"ind":2,"ty":4,"sr":1,"ks":{"o":{"a":1,"k":[{"t":0,"s":[45],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":8,"s":[45],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":22,"s":[100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":36,"s":[45],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":60,"s":[45]}]},"r":{"a":0,"k":0},"p":{"a":1,"k":[{"t":0,"s":[100,108,0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":8,"s":[100,108,0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":22,"s":[100,86,0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":36,"s":[100,108,0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":60,"s":[100,108,0]}]},"a":{"a":0,"k":[0,0,0]},"s":{"a":0,"k":[100,100,100]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"el","d":1,"s":{"a":0,"k":[22,22]},"p":{"a":0,"k":[0,0]}},{"ty":"fl","c":{"a":0,"k":[1,0,1,1]},"o":{"a":0,"k":100},"r":1},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":60,"st":0,"bm":0},{"ddd":0,"ind":3,"ty":4,"sr":1,"ks":{"o":{"a":1,"k":[{"t":0,"s":[45],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":16,"s":[45],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":30,"s":[100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":44,"s":[45],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":60,"s":[45]}]},"r":{"a":0,"k":0},"p":{"a":1,"k":[{"t":0,"s":[138,108,0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":16,"s":[138,108,0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":30,"s":[138,86,0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":44,"s":[138,108,0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":60,"s":[138,108,0]}]},"a":{"a":0,"k":[0,0,0]},"s":{"a":0,"k":[100,100,100]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"el","d":1,"s":{"a":0,"k":[22,22]},"p":{"a":0,"k":[0,0]}},{"ty":"fl","c":{"a":0,"k":[1,0,1,1]},"o":{"a":0,"k":100},"r":1},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":60,"st":0,"bm":0}]},"pulse":{"v":"5.7.4","fr":60,"ip":0,"op":100,"w":200,"h":200,"nm":"pulse","ddd":0,"assets":[],"layers":[{"ddd":0,"ind":1,"ty":4,"sr":1,"ks":{"o":{"a":0,"k":100},"r":{"a":0,"k":0},"p":{"a":0,"k":[100,100,0]},"a":{"a":0,"k":[0,0,0]},"s":{"a":1,"k":[{"t":0,"s":[100,100,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":50,"s":[112,112,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":100,"s":[100,100,100]}]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"el","d":1,"s":{"a":0,"k":[30,30]},"p":{"a":0,"k":[0,0]}},{"ty":"fl","c":{"a":0,"k":[1,0,1,1]},"o":{"a":0,"k":100},"r":1},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":100,"st":0,"bm":0},{"ddd":0,"ind":2,"ty":4,"sr":1,"ks":{"o":{"a":0,"k":100},"r":{"a":0,"k":0},"p":{"a":0,"k":[100,100,0]},"a":{"a":0,"k":[0,0,0]},"s":{"a":0,"k":[100,100,100]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"el","d":1,"s":{"a":1,"k":[{"t":0,"s":[30,30],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":0,"s":[30,30],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":50,"s":[170,170],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":100,"s":[170,170]}]},"p":{"a":0,"k":[0,0]}},{"ty":"st","c":{"a":0,"k":[1,0,1,1]},"o":{"a":1,"k":[{"t":0,"s":[0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":0,"s":[70],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":50,"s":[0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":100,"s":[0]}]},"w":{"a":0,"k":6},"lc":2,"lj":2,"ml":4},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":100,"st":0,"bm":0},{"ddd":0,"ind":3,"ty":4,"sr":1,"ks":{"o":{"a":0,"k":100},"r":{"a":0,"k":0},"p":{"a":0,"k":[100,100,0]},"a":{"a":0,"k":[0,0,0]},"s":{"a":0,"k":[100,100,100]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"el","d":1,"s":{"a":1,"k":[{"t":0,"s":[30,30],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":50,"s":[30,30],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":100,"s":[170,170]}]},"p":{"a":0,"k":[0,0]}},{"ty":"st","c":{"a":0,"k":[1,0,1,1]},"o":{"a":1,"k":[{"t":0,"s":[0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":50,"s":[70],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":100,"s":[0]}]},"w":{"a":0,"k":6},"lc":2,"lj":2,"ml":4},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":100,"st":0,"bm":0}]},"search":{"v":"5.7.4","fr":60,"ip":0,"op":120,"w":200,"h":200,"nm":"search","ddd":0,"assets":[],"layers":[{"ddd":0,"ind":1,"ty":4,"sr":1,"ks":{"o":{"a":0,"k":100},"r":{"a":1,"k":[{"t":0,"s":[0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":30,"s":[8],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":60,"s":[-6],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":90,"s":[6],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":120,"s":[0]}]},"p":{"a":1,"k":[{"t":0,"s":[88,92,0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":30,"s":[118,80,0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":60,"s":[108,112,0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":90,"s":[80,104,0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":120,"s":[88,92,0]}]},"a":{"a":0,"k":[0,0,0]},"s":{"a":0,"k":[100,100,100]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"el","d":1,"s":{"a":0,"k":[56,56]},"p":{"a":0,"k":[0,0]}},{"ty":"st","c":{"a":0,"k":[1,0,1,1]},"o":{"a":0,"k":100},"w":{"a":0,"k":10},"lc":2,"lj":2,"ml":4},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]},{"ty":"gr","it":[{"ty":"sh","ks":{"a":0,"k":{"i":[[0,0],[0,0]],"o":[[0,0],[0,0]],"v":[[20,20],[46,46]],"c":false}}},{"ty":"st","c":{"a":0,"k":[1,0,1,1]},"o":{"a":0,"k":100},"w":{"a":0,"k":10},"lc":2,"lj":2,"ml":4},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":120,"st":0,"bm":0},{"ddd":0,"ind":2,"ty":4,"sr":1,"ks":{"o":{"a":0,"k":100},"r":{"a":0,"k":0},"p":{"a":0,"k":[100,100,0]},"a":{"a":0,"k":[0,0,0]},"s":{"a":0,"k":[100,100,100]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"rc","d":1,"s":{"a":0,"k":[120,8]},"p":{"a":0,"k":[0,58]},"r":{"a":0,"k":4}},{"ty":"fl","c":{"a":0,"k":[1,0,1,1]},"o":{"a":0,"k":14},"r":1},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":120,"st":0,"bm":0}]},"bars":{"v":"5.7.4","fr":60,"ip":0,"op":72,"w":200,"h":200,"nm":"bars","ddd":0,"assets":[],"layers":[{"ddd":0,"ind":1,"ty":4,"sr":1,"ks":{"o":{"a":1,"k":[{"t":0,"s":[55],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":0,"s":[55],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":18,"s":[100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":36,"s":[55],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":72,"s":[55]}]},"r":{"a":0,"k":0},"p":{"a":0,"k":[58,100,0]},"a":{"a":0,"k":[0,0,0]},"s":{"a":1,"k":[{"t":0,"s":[100,40,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":0,"s":[100,40,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":18,"s":[100,110,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":36,"s":[100,40,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":72,"s":[100,40,100]}]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"rc","d":1,"s":{"a":0,"k":[18,70]},"p":{"a":0,"k":[0,0]},"r":{"a":0,"k":9}},{"ty":"fl","c":{"a":0,"k":[1,0,1,1]},"o":{"a":0,"k":100},"r":1},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":72,"st":0,"bm":0},{"ddd":0,"ind":2,"ty":4,"sr":1,"ks":{"o":{"a":1,"k":[{"t":0,"s":[55],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":9,"s":[55],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":27,"s":[100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":45,"s":[55],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":72,"s":[55]}]},"r":{"a":0,"k":0},"p":{"a":0,"k":[86,100,0]},"a":{"a":0,"k":[0,0,0]},"s":{"a":1,"k":[{"t":0,"s":[100,40,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":9,"s":[100,40,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":27,"s":[100,110,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":45,"s":[100,40,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":72,"s":[100,40,100]}]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"rc","d":1,"s":{"a":0,"k":[18,70]},"p":{"a":0,"k":[0,0]},"r":{"a":0,"k":9}},{"ty":"fl","c":{"a":0,"k":[1,0,1,1]},"o":{"a":0,"k":100},"r":1},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":72,"st":0,"bm":0},{"ddd":0,"ind":3,"ty":4,"sr":1,"ks":{"o":{"a":1,"k":[{"t":0,"s":[55],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":18,"s":[55],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":36,"s":[100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":54,"s":[55],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":72,"s":[55]}]},"r":{"a":0,"k":0},"p":{"a":0,"k":[114,100,0]},"a":{"a":0,"k":[0,0,0]},"s":{"a":1,"k":[{"t":0,"s":[100,40,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":18,"s":[100,40,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":36,"s":[100,110,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":54,"s":[100,40,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":72,"s":[100,40,100]}]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"rc","d":1,"s":{"a":0,"k":[18,70]},"p":{"a":0,"k":[0,0]},"r":{"a":0,"k":9}},{"ty":"fl","c":{"a":0,"k":[1,0,1,1]},"o":{"a":0,"k":100},"r":1},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":72,"st":0,"bm":0},{"ddd":0,"ind":4,"ty":4,"sr":1,"ks":{"o":{"a":1,"k":[{"t":0,"s":[55],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":27,"s":[55],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":45,"s":[100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":63,"s":[55],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":72,"s":[55]}]},"r":{"a":0,"k":0},"p":{"a":0,"k":[142,100,0]},"a":{"a":0,"k":[0,0,0]},"s":{"a":1,"k":[{"t":0,"s":[100,40,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":27,"s":[100,40,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":45,"s":[100,110,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":63,"s":[100,40,100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":72,"s":[100,40,100]}]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"rc","d":1,"s":{"a":0,"k":[18,70]},"p":{"a":0,"k":[0,0]},"r":{"a":0,"k":9}},{"ty":"fl","c":{"a":0,"k":[1,0,1,1]},"o":{"a":0,"k":100},"r":1},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":72,"st":0,"bm":0}]},"check":{"v":"5.7.4","fr":60,"ip":0,"op":150,"w":200,"h":200,"nm":"check","ddd":0,"assets":[],"layers":[{"ddd":0,"ind":1,"ty":4,"sr":1,"ks":{"o":{"a":0,"k":100},"r":{"a":0,"k":-90},"p":{"a":0,"k":[100,100,0]},"a":{"a":0,"k":[0,0,0]},"s":{"a":0,"k":[100,100,100]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"el","d":1,"s":{"a":0,"k":[130,130]},"p":{"a":0,"k":[0,0]}},{"ty":"tm","s":{"a":0,"k":0},"e":{"a":1,"k":[{"t":0,"s":[0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":55,"s":[100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":150,"s":[100]}]},"o":{"a":0,"k":0},"m":1},{"ty":"st","c":{"a":0,"k":[1,0,1,1]},"o":{"a":0,"k":100},"w":{"a":0,"k":10},"lc":2,"lj":2,"ml":4},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":150,"st":0,"bm":0},{"ddd":0,"ind":2,"ty":4,"sr":1,"ks":{"o":{"a":0,"k":100},"r":{"a":0,"k":0},"p":{"a":0,"k":[100,100,0]},"a":{"a":0,"k":[0,0,0]},"s":{"a":0,"k":[100,100,100]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"sh","ks":{"a":0,"k":{"i":[[0,0],[0,0],[0,0]],"o":[[0,0],[0,0],[0,0]],"v":[[-30,2],[-9,23],[32,-20]],"c":false}}},{"ty":"tm","s":{"a":0,"k":0},"e":{"a":1,"k":[{"t":0,"s":[0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":55,"s":[0],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":80,"s":[100],"i":{"x":[0.3],"y":[1]},"o":{"x":[0.5],"y":[0]}},{"t":150,"s":[100]}]},"o":{"a":0,"k":0},"m":1},{"ty":"st","c":{"a":0,"k":[1,0,1,1]},"o":{"a":0,"k":100},"w":{"a":0,"k":12},"lc":2,"lj":2,"ml":4},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":150,"st":0,"bm":0},{"ddd":0,"ind":3,"ty":4,"sr":1,"ks":{"o":{"a":0,"k":100},"r":{"a":0,"k":0},"p":{"a":0,"k":[100,100,0]},"a":{"a":0,"k":[0,0,0]},"s":{"a":0,"k":[100,100,100]}},"ao":0,"shapes":[{"ty":"gr","it":[{"ty":"el","d":1,"s":{"a":0,"k":[130,130]},"p":{"a":0,"k":[0,0]}},{"ty":"st","c":{"a":0,"k":[1,0,1,1]},"o":{"a":0,"k":14},"w":{"a":0,"k":10},"lc":2,"lj":2,"ml":4},{"ty":"tr","p":{"a":0,"k":[0,0]},"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},"o":{"a":0,"k":100},"sk":{"a":0,"k":0},"sa":{"a":0,"k":0}}]}],"ip":0,"op":150,"st":0,"bm":0}]}};
/* Hervorheben: Puls (alt: pulse = true) oder ein weiterer CTA-Effekt, Stärke über pulseI */
FP.ATTN = ['shine','bounce','wiggle','breathe','nudge'];
FP.btnAttn = function(p){ var a = p.pulse === true || p.pulse === 'true' ? 'pulse' : (FP.ATTN.indexOf(p.pulse) >= 0 ? p.pulse : ''); if(!a) return '';
  return (a === 'pulse' ? ' pulse' : ' attn at-' + a) + (p.pulseI ? ' pl-' + (p.pulseI === 'strong' ? 'strong' : 'soft') : ''); };
FP.LOADERS = [['cube','3D · Würfel'],['orbit','3D · Orbit'],['globe','3D · Globus'],['helix','3D · Helix'],['flip','3D · Karten'],['stack','3D · Ebenen'],['ring','Kreis'],['dots','Punkte'],['pulse','Puls'],['search','Suche'],['bars','Balken'],['check','Fertig'],['custom','Eigene Lottie-Datei']];
/* 3D-Ladeanimationen: echte 3D-Szenen in CSS (Perspektive, preserve-3d), Farbe aus dem Theme, kein Script nötig */
FP.ld3d = function(kind){
  var rep = function(n, fn){ var o = ''; for(var i = 0; i < n; i++) o += fn(i); return o; };
  switch(kind){
    case 'cube': return '<div class="l3 l3-cube"><div class="c3">'+rep(6, function(i){ return '<i class="f'+(i+1)+'"></i>'; })+'</div><span class="l3sh"></span></div>';
    case 'orbit': return '<div class="l3 l3-orbit"><div class="o3"><b class="core"></b>'+rep(3, function(i){ return '<i class="r'+(i+1)+'"><u></u></i>'; })+'</div></div>';
    case 'globe': return '<div class="l3 l3-globe"><div class="g3">'+rep(6, function(i){ return '<i style="--a:'+i+'"></i>'; })+'<s style="--z:-1.6em;--r:.79"></s><s style="--z:0em;--r:1"></s><s style="--z:1.6em;--r:.79"></s><b></b></div><span class="l3sh"></span></div>';
    case 'helix': return '<div class="l3 l3-helix"><div class="h3">'+rep(14, function(i){ return '<i style="--i:'+i+'"><b></b><b></b></i>'; })+'</div></div>';
    case 'flip': return '<div class="l3 l3-flip"><div class="fl3">'+rep(3, function(i){ return '<i style="--k:'+i+'"></i>'; })+'</div><span class="l3sh"></span></div>';
    case 'stack': return '<div class="l3 l3-stack"><div class="s3">'+rep(3, function(i){ return '<i style="--k:'+i+'"></i>'; })+'</div></div>';
  }
  return '';
};
var lottieQ = null;
FP.lottieLib = function(cb){
  if(window.lottie) return cb(window.lottie);
  if(lottieQ){ lottieQ.push(cb); return; }
  lottieQ = [cb];
  var sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie_light.min.js'; sc.async = true;
  sc.onload = function(){ var q = lottieQ; lottieQ = null; q.forEach(function(f){ try{ f(window.lottie); }catch(e){} }); };
  sc.onerror = function(){ lottieQ = null; }; /* ohne Bibliothek bleibt der CSS-Kreisel sichtbar */
  document.head.appendChild(sc);
};
FP.hexRgb = function(hex){ var h = String(hex||'').replace('#',''); if(h.length === 3) h = h.replace(/./g, '$&$&'); var n = parseInt(h.slice(0,6), 16); return isNaN(n) ? [0.26,0.33,1] : [(n>>16&255)/255, (n>>8&255)/255, (n&255)/255]; };
/* Lade-Animationen auf einer Seite starten (Funnel und Editor-Vorschau). Gibt eine Aufräumfunktion zurück. */
FP.playLoaders = function(root, f){
  var anims = [], timers = [];
  root.querySelectorAll('[data-ld]').forEach(function(box){
    var holder = box.querySelector('.fp-ld-a'), kind = box.getAttribute('data-anim') || 'ring', cs = getComputedStyle(box).getPropertyValue('--p') || (f.theme||{}).primary;
    var tx = box.querySelector('.fp-ld-t'), lines = []; try{ lines = JSON.parse(box.getAttribute('data-lines') || '[]'); }catch(e){}
    var dur = +box.getAttribute('data-dur') || 3;
    if(tx && lines.length > 1){ var k = 0; timers.push(setInterval(function(){ k = (k + 1) % lines.length; tx.classList.remove('in'); void tx.offsetWidth; tx.textContent = lines[k]; tx.classList.add('in'); }, Math.max(900, dur * 1000 / lines.length))); }
    if(!holder) return;
    var data = null, src = box.getAttribute('data-src') || '';
    if(kind === 'custom'){ var raw = box.getAttribute('data-json'); if(raw){ try{ data = JSON.parse(raw); }catch(e){} } }
    else if(FP.LOTTIE[kind]){ var c = FP.hexRgb(String(cs).trim() || '#4353ff'); data = JSON.parse(JSON.stringify(FP.LOTTIE[kind]).replace(/\[1,0,1,1\]/g, '['+c.map(function(v){ return +v.toFixed(3); }).join(',')+',1]')); }
    if(!data && !src) return;
    FP.lottieLib(function(L){
      if(!holder.isConnected) return;
      try{ anims.push(L.loadAnimation({container:holder, renderer:'svg', loop:true, autoplay:!matchMedia('(prefers-reduced-motion: reduce)').matches, animationData:data || undefined, path:data ? undefined : src})); holder.classList.add('on'); }catch(e){}
    });
  });
  return function(){ anims.forEach(function(a){ try{ a.destroy(); }catch(e){} }); timers.forEach(clearInterval); };
};
FP.loaderOf = function(page){ return ((page && page.blocks) || []).filter(function(b){ return b.type === 'loader'; })[0] || null; };

/* Unscharfe Vorschau: winzige Version des Fotos als Hintergrund, bis das scharfe Bild geladen ist (Unsplash/imgix kann das per URL) */
/* Bildoptimierung (nur im ausgelieferten Funnel, wenn api/f.js window.__TT_IO setzt):
   eigene Bilder (/assets/…, /i/…) kommen über Vercels Bild-CDN in passender Breite als AVIF/WebP.
   Fremde Adressen, SVG und GIF bleiben unverändert. Schlägt das Bild-CDN fehl, lädt das <img> das Original. */
FP.IO_W = [128, 256, 384, 640, 828, 1080, 1200, 1920];
/* Animiertes Bild? WebP mit Animations-Flag (VP8X) oder GIF mit Schleifen-Block (NETSCAPE2.0).
   Solche Bilder bleiben beim Hochladen unverändert und laufen am Bild-CDN vorbei, sonst würden sie zum Standbild. */
FP.animData = function(d){
  d = String(d || ''); var m = /^data:image\/(webp|gif);base64,/i.exec(d.slice(0, 40)); if(!m) return false;
  var gif = m[1].toLowerCase() === 'gif', b;
  try{ b = atob(d.substr(m[0].length, gif ? 1200 : 32).replace(/=+$/, '').replace(/^((?:.{4})*).*$/, '$1')); }catch(e){ return false; }
  return gif ? b.indexOf('NETSCAPE2.0') >= 0 : b.slice(0, 4) === 'RIFF' && b.slice(8, 12) === 'WEBP' && b.slice(12, 16) === 'VP8X' && (b.charCodeAt(20) & 2) === 2;
};
FP.ioPath = function(src){
  if(typeof window === 'undefined' || !window.__TT_IO || !src) return '';
  var s = String(src), o = location.origin, I = /^\/(i\/[a-z0-9-]+|m)\/[0-9a-f]{16}\.(jpe?g|png|webp|avif)$/i;
  /* /i/… erzeugt api/f.js beim Aufruf: das Bild-CDN verkleinert es nur als entfernte Quelle unter https://taptell.de */
  if(/^https:\/\/[^\/]+\/(i|m)\//i.test(s) && I.test(s.replace(/^https:\/\/[^\/]+/, ''))) return 'https://taptell.de' + s.replace(/^https:\/\/[^\/]+/, '');
  if(s.indexOf(o + '/') === 0) s = s.slice(o.length);
  if(I.test(s)) return 'https://taptell.de' + s;
  if(!/^\/assets\/[^?#]+\.(jpe?g|png|webp|avif)$/i.test(s)) return '';
  return s;
};
FP.io = function(src, w){ var p = FP.ioPath(src); if(!p) return src; var ww = FP.IO_W.filter(function(x){ return x >= w; })[0] || 1920; return '/_vercel/image?url=' + encodeURIComponent(p) + '&w=' + ww + '&q=75'; };
FP.ioImg = function(src, sizes, maxW){
  var p = FP.ioPath(src); if(!p) return 'src="'+esc(src)+'"';
  var ws = FP.IO_W.filter(function(x){ return x <= (maxW || 1920); });
  return 'src="'+esc(FP.io(src, ws[ws.length - 1]))+'" srcset="'+ws.map(function(x){ return esc(FP.io(src, x))+' '+x+'w'; }).join(', ')+'" sizes="'+esc(sizes)+'" data-o="'+esc(src)+'" onerror="if(this.dataset.o){this.removeAttribute(\'srcset\');this.src=this.dataset.o;this.dataset.o=\'\'}"';
};
FP.lqSrc = function(src){ src = String(src || ''); if(!/^https:\/\/images\.unsplash\.com\//.test(src)) return ''; return src.replace(/([?&])w=\d+/, '$1w=24').replace(/([?&])q=\d+/, '$1q=30') + (/[?&]w=/.test(src) ? '' : (src.indexOf('?') < 0 ? '?' : '&') + 'w=24&q=30') + '&blur=40'; };
FP.lqStyle = function(src){ var lq = FP.lqSrc(src); return lq ? ' style="background-image:url(&quot;'+lq+'&quot;)"' : ''; };

/* Karten zum Durchwischen: natives Scrollen mit Einrasten, darunter Punkte; Pfeile nur mit Maus. inner = fertige Spur */
FP.slider = function(inner, n, cls){
  var ar = function(d, l){ return '<button type="button" class="sl-a" data-act="slp" data-v="'+d+'" aria-label="'+l+'"'+(d < 0 ? ' disabled' : '')+'><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(d < 0 ? 'M15 18l-6-6 6-6' : 'M9 6l6 6-6 6')+'"/></svg></button>'; };
  var dots = ''; for(var i = 0; i < n; i++) dots += '<i'+(i ? '' : ' class="on"')+'></i>';
  return '<div class="fp-slw'+(cls ? ' '+cls : '')+'" data-slw>'+inner+(n > 1 ? '<div class="sl-n">'+ar(-1, 'Vorherige Karte')+'<span class="sl-d" aria-hidden="true">'+dots+'</span>'+ar(1, 'Nächste Karte')+'</div>' : '')+'</div>';
};
/* Wisch-Karten: Stil aus den Stichworten der Favoriten, die häufigsten drei zuerst */
FP.swTags = function(p, ids){
  var cnt = {}, ord = [];
  (p.options || []).forEach(function(o){ if(ids.indexOf(o.id) < 0) return; String(o.tags || '').split(',').forEach(function(t){ t = t.trim(); if(!t) return; var k = t.toLowerCase(); if(!cnt[k]){ cnt[k] = {t:t, n:0, i:ord.length}; ord.push(cnt[k]); } cnt[k].n++; }); });
  return ord.sort(function(a, b){ return b.n - a.n || a.i - b.i; }).slice(0, 3).map(function(x){ return x.t; });
};
FP.swIsDone = function(b, seen, sel){ var n = ((b.props || {}).options || []).length; return !!n && (seen ? seen.length >= n : !!sel.length); };
FP.swPos = function(k){ return 'translateY('+(Math.min(k, 3) * 11)+'px) scale('+(1 - Math.min(k, 3) * .055)+')'; };
FP.swHtml = function(b, ctx, sel, T){
  var p = b.props || {}, all = p.options || [], seen = (ctx.sw || {})[b.id] || null, cur = ((ctx.f || {}).settings || {}).currency;
  var bgOf = function(o, w){ var lq = o.img ? FP.lqSrc(o.img) : ''; return o.img ? 'background-image:url(&quot;'+esc(FP.io(o.img, w))+'&quot;)'+(lq ? ',url(&quot;'+lq+'&quot;)' : '')+(o.pos ? ';background-position:'+esc(o.pos) : '') : ''; };
  var ic = function(o){ return o.img ? '' : '<span class="sw-e">'+(o.ic && FP.ICONS[o.ic] ? FP.ICONS[o.ic] : esc(o.icon || ''))+'</span>'; };
  if(!ctx.edit && ctx.hist && FP.swIsDone(b, seen, sel)){
    var fav = all.filter(function(o){ return sel.indexOf(o.id) >= 0; }), tg = FP.swTags(p, sel);
    return '<div class="fp-sw end" data-sw="'+b.id+'"><div class="sw-r" role="status">'
      + (fav.length ? '<span class="sw-rt">'+T(p.swTitle || (tg.length ? 'Dein Stil' : 'Deine Favoriten'))+'</span>'+(tg.length ? '<b class="sw-rs">'+esc(tg.join(' · '))+'</b>' : '')
        + '<div class="sw-rf">'+fav.slice(0, 6).map(function(o, i){ return '<span class="sw-rc" style="--i:'+i+'"><span class="sw-ri" style="'+bgOf(o, 256)+'">'+ic(o)+'</span><small>'+esc(o.label)+'</small></span>'; }).join('')+'</div>'+(fav.length > 6 ? '<span class="sw-rm">und '+(fav.length - 6)+' weitere</span>' : '')
        : '<b class="sw-rs">'+T(p.swNone || 'Noch nichts dabei')+'</b><span class="sw-rm">'+T(p.swNoneText || 'Kein Problem, wir finden gemeinsam das Passende.')+'</span>')
      + '<button type="button" class="sw-ag" data-act="swre" data-bid="'+b.id+'">Nochmal wischen</button></div></div>';
  }
  var left = all.filter(function(o){ return !seen || seen.indexOf(o.id) < 0; }), yes = p.swYes || 'Gefällt mir', no = p.swNo || 'Eher nicht', X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', H = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-8.6-5.3-8.6-11.4A4.9 4.9 0 0 1 12 6.4a4.9 4.9 0 0 1 8.6 3.2C20.6 15.7 12 21 12 21z"/></svg>';
  return '<div class="fp-sw" data-sw="'+b.id+'" style="--swr:'+esc(p.ratio ? String(p.ratio).replace(':', '/') : '4/5')+'"><div class="sw-dk" tabindex="0" role="group" aria-label="Karten zum Wischen. Pfeil rechts: '+esc(yes)+', Pfeil links: '+esc(no)+'">'
    + left.map(function(o, i){
      var pr = p.showPrices && (+o.price || +o.unitPrice) ? '<small class="sw-p">'+(+o.price ? '+ '+FP.money(o.price, cur) : FP.money(o.unitPrice, cur)+(o.unitLabel ? ' / '+esc(o.unitLabel) : ''))+'</small>' : '';
      return '<div class="sw-c'+(i > 2 ? ' far' : '')+'" data-oid="'+o.id+'"'+(i ? ' aria-hidden="true"' : '')+' style="z-index:'+(left.length - i)+';transform:'+FP.swPos(i)+'"><div class="sw-in'+(!seen && !i && !ctx.edit && !ctx.noAnim ? ' hint' : '')+(o.img ? '' : ' ni')+'"><span class="sw-im" style="'+bgOf(o, 828)+'">'+ic(o)+'</span><span class="sw-l"><b>'+esc(o.label)+'</b>'+(o.sub ? '<small>'+esc(o.sub)+'</small>' : '')+pr+'</span><i class="sw-s y">'+esc(yes)+'</i><i class="sw-s n">'+esc(no)+'</i></div></div>'; }).join('')
    + '</div><div class="sw-b"><button type="button" class="sw-k n" data-act="sw" data-bid="'+b.id+'" data-v="0" aria-label="'+esc(no)+'">'+X+'</button><span class="sw-m"><span class="sw-ct" aria-live="polite">'+Math.min(all.length, all.length - left.length + 1)+' von '+all.length+'</span><button type="button" class="sw-u" data-act="swun" data-bid="'+b.id+'"'+(seen && seen.length ? '' : ' disabled')+'>Zurück</button></span><button type="button" class="sw-k y" data-act="sw" data-bid="'+b.id+'" data-v="1" aria-label="'+esc(yes)+'">'+H+'</button></div></div>';
};

FP.renderBlock = function(b, ctx){
  var p = b.props || {}, a = ctx.answers || {}, k = keyOf(b), err = ctx.errors && ctx.errors[b.id], v = a[k], cur = (ctx.f.settings||{}).currency, h = '';
  var T = function(s){
    if(!ctx.edit) return md(FP.interp(s, ctx.f, a));
    var r = FP.interpEdit(s, ctx.f);
    return md(r.text).replace(/\u0001(\d+)\u0002/g, function(m, i){ var t = r.tokens[+i]; return '<span class="fp-var'+(t.missing?' miss':'')+'" title="'+(t.missing?'Unbekannte Variable':'Beispiel für „'+esc(t.label)+'“. Im Funnel steht hier die Antwort des Besuchers')+(t.fb?', sonst „'+esc(t.fb.trim())+'“':'')+'">'+esc(t.val || t.label)+'</span>'; });
  };
  var rq = p.required ? '<span class="rq">*</span>' : '';
  var label = function(t){ return t ? '<label class="fp-lbl">'+T(t)+rq+'</label>' : ''; };
  switch(b.type){
    case 'heading':
      var lv = p.level || 1;
      h = '<h'+lv+' class="fp-h'+lv+'" style="'+(p.color?'color:'+p.color+';':'')+(p.size?'font-size:'+p.size+'px;':'')+(p.lh?'line-height:'+p.lh+';':'')+'">'+T(p.text)+'</h'+lv+'>';
      break;
    case 'text':
      h = '<p class="fp-txt" style="'+(p.color?'color:'+p.color+';':'')+(p.size?'font-size:'+p.size+'px;':'')+(p.lh?'line-height:'+p.lh+';':'')+'">'+T(p.text)+'</p>';
      break;
    case 'badge':
      h = '<span class="fp-badge '+(p.variant||'')+(p.upper?' up':'')+'">'+T(p.text)+'</span>';
      break;
    case 'recap':
      /* Danke-Seite: Karte mit dem Bild der gewählten Antwort, den Antworten und dem Preis. Im Editor mit Beispielantworten */
      if(ctx.edit) a = FP.sampleAnswers(ctx.f);
      var rrows = FP.readable(ctx.f, a).filter(function(x){ return ['choice','slider','rating','calendar'].indexOf(x.type) >= 0; }).slice(0, +p.max || 6), rimg = '';
      FP.allBlocks(ctx.f).some(function(bb){ if(bb.type !== 'choice') return false; var vv = [].concat(a[keyOf(bb)] == null ? [] : a[keyOf(bb)]); var oo = (bb.props.options || []).filter(function(o){ return vv.indexOf(o.id) >= 0 && o.img; })[0]; if(oo){ rimg = oo.img; return true; } return false; });
      /* Kurze Beschriftung: Name der Seite (z. B. „Material“) statt der ganzen Frage */
      var rpn = {}; (ctx.f.pages || []).forEach(function(pg){ (pg.blocks || []).forEach(function(bb){ if(pg.name && !/^seite \d+$/i.test(pg.name)) rpn[keyOf(bb)] = pg.name; }); });
      if(ctx.edit && !rrows.length) rrows = [{label:'Deine Antworten', value:'erscheinen hier'}, {label:'zum Beispiel', value:'Material, Fläche, Extras'}];
      var rtot = FP.computeTotal(ctx.f, a), rexact = ((ctx.f.settings||{}).priceMode || 'exact') === 'exact';
      h = '<div class="fp-recap">' + (p.showImage !== false && rimg ? '<div class="ri" style="background-image:url(&quot;'+esc(rimg)+'&quot;)"></div>' : '')
        + '<div class="rb"><div class="rh">'+T(p.title || 'Deine Auswahl')+'</div>'
        + rrows.map(function(x){ return '<div class="rr"><span>'+esc(rpn[x.key] || x.label)+'</span><b>'+esc(x.value)+'</b></div>'; }).join('')
        + (p.showPrice !== false && (rtot.total > 0 || ctx.edit) ? '<div class="rt"><span>'+esc(p.totalLabel || 'Geschätzter Preis')+'</span><b>'+(rexact && p.prefix ? esc(p.prefix)+' ' : '')+esc(FP.priceText(ctx.f, rtot.total))+'</b></div>' : '')
        + '</div></div>';
      break;
    case 'steps':
      /* Zeitleiste „So geht's weiter“: erster Schritt erledigt, zweiter läuft, Rest folgt */
      h = (p.title ? '<p class="fp-tlh">'+T(p.title)+'</p>' : '') + FP.tlHtml(b, ctx, T);
      break;
    case 'reviews':
      /* Bewertungs-Abzeichen: Sterne (anteilig gefüllt), Note, Anzahl und Quelle */
      var rsc = Math.max(0, Math.min(5, +String(p.score || 4.9).replace(',', '.'))), rstars = '<span class="sb">'+'<svg viewBox="0 0 24 24"><path d="M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36 6.3 20.36l1.09-6.35-4.62-4.5 6.38-.93z"/></svg>'.repeat(5)+'</span>';
/* Logo (Google, Facebook, eigenes) und Text sind frei wählbar: Es geht auch nur Logo und Sterne, ohne Anzahl */
      var rlogo = FP.revLogo(p.logo, p.logoImg), rmode = p.rcMode || '';
      var rtxt = p.text ? T(p.text) : rmode === 'none' ? '' : rmode === 'src' ? esc(p.source ? p.source + '-Bewertungen' : 'Bewertungen') : esc((p.count ? Number(p.count).toLocaleString('de-DE') + ' Bewertungen' : 'Bewertungen') + (p.source ? ' auf ' + p.source : ''));
      var rurl = /^https?:\/\//.test(String(p.url || '').trim()) ? String(p.url).trim() : '', rtag = rurl ? 'a' : 'div';
      /* Größe des ganzen Abzeichens (--rk) und Abrundung (--rr); ohne Angabe wie bisher */
      var rk = +p.rvSize ? Math.max(50, Math.min(160, +p.rvSize)) / 100 : 1, rrd = p.rvRad == null || p.rvRad === '' || isNaN(+p.rvRad) ? '' : Math.max(0, Math.min(40, +p.rvRad));
      var rsty = (rk !== 1 ? '--rk:'+rk+';' : '') + (rrd !== '' ? '--rr:'+rrd+'px' : ''); rsty = rsty ? ' style="'+rsty+'"' : '';
      h = '<'+rtag+(rurl ? ' href="'+esc(rurl)+'" target="_blank" rel="noopener"' : '')+' class="fp-rev'+(p.variant === 'card' ? ' card' : p.variant ? ' rv-'+esc(p.variant) : '')+(p.logoGray ? ' lgray' : '')+'"'+rsty+'>'+(rlogo ? '<span class="rl">'+rlogo+'</span>' : '')+'<span class="rs" role="img" aria-label="'+rsc.toLocaleString('de-DE')+' von 5 Sternen">'+rstars+'<span class="sf" style="width:'+(rsc/5*100)+'%">'+rstars+'</span></span>'+(p.showScore === false ? '' : '<b>'+rsc.toLocaleString('de-DE', {minimumFractionDigits:1, maximumFractionDigits:1})+'</b>')+(rtxt ? '<span class="rc">'+rtxt+'</span>' : '')+'</'+rtag+'>';
      break;
    case 'avatars':
      /* Kundenstapel: Fotos oder Initialen, dazu Sterne und ein Satz */
      var avl = (p.photos || []).filter(Boolean).slice(0, 5), avn = (p.names || ['Anna K.','Markus T.','Sabine L.','Jonas W.']).slice(0, 5), avc = avl.length || avn.length;
      h = '<div class="fp-avs"><div class="as">' + (avl.length ? avl.map(function(u){ return '<span class="av" style="background-image:url(&quot;'+esc(u)+'&quot;)"></span>'; }) : avn.map(function(n, i){ return '<span class="av ini" style="--k:'+(i*18)+'%">'+esc(initials(n))+'</span>'; })).join('') + (p.more ? '<span class="av more">'+esc(p.more)+'</span>' : '') + '</div>'
        + '<div class="at">'+(p.stars !== false ? '<span class="ast">'+'★★★★★'+'</span>' : '')+'<span>'+T(p.text || 'Über 200 zufriedene Kunden')+'</span></div></div>';
      break;
    case 'logos':
      /* Logo-Leiste: läuft langsam durch (bei reduzierter Bewegung steht sie still) */
      var lgs = (p.items || []).filter(function(x){ return String(x).trim(); });
      var lgi = function(x){ return /^(https?:|data:|\/)/.test(x) ? '<span class="lg"><img src="'+esc(x)+'" alt="" loading="lazy"></span>' : '<span class="lg tx">'+esc(x)+'</span>'; };
      h = (p.title ? '<p class="fp-lgt">'+T(p.title)+'</p>' : '') + '<div class="fp-logos'+(p.gray !== false ? ' gray' : '')+'" style="--ls:'+Math.max(10, +p.speed || 28)+'s"><div class="lr">' + lgs.map(lgi).join('') + '<span class="dup" aria-hidden="true">'+lgs.map(lgi).join('')+'</span></div></div>';
      break;
    case 'arrow':
      /* Liegt über dem Inhalt (nimmt keinen Platz ein), frei verschiebbar über x/y, klickt nicht im Weg */
      var asz = Math.max(30, Math.min(260, +p.size || 90)), aside = p.textSide || 'start', ahv = function(x){ return x != null && x !== '' && isFinite(x); };
      var alen = Math.max(.5, Math.min(2.5, (+p.len || 100) / 100)), ad = FP.arrowPath(p.style, alen), alw = Math.max(1, Math.min(12, +p.lw || 4.2)), ahd = p.head || 'open', ahs = Math.max(6, Math.min(36, +p.headS || 15));
      var ats = ahv(p.tSize) ? 'font-size:calc('+(+p.tSize)+'px*var(--sc,1));' : '', atc = [p.tColor ? 'color:'+esc(p.tColor) : '', p.tBg ? 'background:'+esc(p.tBg) : '', p.tAlign ? 'text-align:'+esc(p.tAlign) : '', p.tFw ? 'font-weight:'+(+p.tFw || 600) : ''].filter(Boolean).join(';');
      var atx = aside === 'none' || !p.text ? '' : '<span class="at'+(p.hand !== false ? ' hand' : '')+(p.tBg ? ' bg' : '')+'" style="'+ats+atc+'">'+T(p.text)+'</span>';
      var ahp = function(d){ return '<path class="ah'+(ahd === 'fill' ? ' f' : '')+'" pathLength="1" d="'+FP.arrowHead(d, ahs)+(ahd === 'fill' ? ' Z' : '')+'"/>'; };
      var ads = p.dash === 'dash' ? ' stroke-dasharray="'+(alw * 2.2).toFixed(1)+' '+(alw * 2.4).toFixed(1)+'"' : p.dash === 'dot' ? ' stroke-dasharray="0.1 '+(alw * 2).toFixed(1)+'"' : ' pathLength="1"';
      var asvg = '<span class="ar" style="transform:rotate('+(+p.rotate||0)+'deg)'+(p.flip ? ' scaleX(-1)' : '')+'"><svg viewBox="0 0 120 '+Math.round(120 * alen)+'" width="'+asz+'" height="'+Math.round(asz * alen)+'" aria-hidden="true"><path class="ap"'+ads+' d="'+ad+'"/>'+(ahd === 'none' ? '' : ahp(ad) + (ahd === 'both' ? ahp(FP.arrowRev(ad)) : ''))+'</svg></span>';
      h = '<div class="fp-arw a-'+esc(p.anim || 'bounce')+' t-'+esc(aside)+(p.dash ? ' ds' : '')+(p.lift ? ' li-'+esc(p.lift) : '')+'" role="note" style="--ax:'+(+p.x||0)+'px;--ay:'+(+p.y||0)+'px;--asz:'+asz+'px'+(p.acolor ? ';--ac:'+esc(p.acolor) : '')+(+p.lw ? ';--alw:'+alw : '')+(+p.tx ? ';--atx:'+(+p.tx)+'px' : '')+(+p.ty ? ';--aty:'+(+p.ty)+'px' : '')+(ahv(p.tRot) ? ';--atr:'+(+p.tRot)+'deg' : '')+(ahv(p.tGap) ? ';--atg:'+(+p.tGap)+'px' : '')+(+p.tW ? ';--atw:'+(+p.tW)+'px' : '')+'">'+(aside === 'end' ? asvg + atx : atx + asvg)+'</div>';
      break;
    case 'lottie':
      /* Block „Animation“: eigene Lottie-Datei (Upload) oder Link zu einer .json-Datei */
      var lsz2 = Math.max(24, Math.min(640, +p.size || 160)), lsrc = /^https?:\/\//.test(p.src || '') ? p.src : '';
      h = p.json || lsrc ? '<div class="fp-lot" data-lot="'+b.id+'"'+(p.json ? ' data-json="'+esc(p.json)+'"' : ' data-src="'+esc(lsrc)+'"')+' data-loop="'+(p.loop === false ? 0 : 1)+'" data-speed="'+(+p.speed || 1)+'"'+(p.alt ? ' role="img" aria-label="'+esc(p.alt)+'"' : ' aria-hidden="true"')+' style="width:'+lsz2+'px;aspect-ratio:1"></div>'
        : (ctx.edit ? '<div class="fp-lot empty" style="width:'+lsz2+'px;height:'+lsz2+'px"><span>Lottie-Datei hochladen<br>oder Link einfügen</span></div>' : '');
      break;
    case 'graf':
      /* Bewegte Grafik aus assets/grafik: Farbe aus dem Theme, einem Farbton oder frei. Laden und Abspielen übernimmt <tt-graf> */
      var gsz = Math.max(120, Math.min(560, +p.size || 300)), gart = /^[a-z]+$/.test(p.art || '') ? p.art : 'ok', gbg = FP.hexRgb((ctx.f && ctx.f.theme || {}).bg || '#ffffff');
      var gcol = p.tone === 'eigen' ? esc(p.color || 'var(--p)') : FP.GRAF_T[p.tone] || 'var(--p)', gmix = !FP.GRAF_T[p.tone];
      h = '<tt-graf data-id="'+esc(b.id)+'" art="'+gart+'"'+(p.loop ? ' loop' : '')+(ctx.noAnim ? ' still' : '')+' class="fp-graf'+(p.haze === false ? '' : ' hz')+(gbg[0] * .3 + gbg[1] * .59 + gbg[2] * .11 < .45 ? ' dk' : '')+'" style="width:'+gsz+'px;--gP:'+(gmix ? 'color-mix(in srgb,'+gcol+' 36%,#fff)' : gcol)+';--gS:color-mix(in srgb,'+gcol+' '+(gmix ? 12 : 32)+'%,#fff)"'+(p.alt ? ' role="img" aria-label="'+esc(p.alt)+'"' : ' aria-hidden="true"')+'></tt-graf>';
      break;
    case 'cover':
      /* Beta: Titelbild über die ganze Seite. Bild mit sanftem Zoom, darüber Verlauf, Weichzeichner-Verlauf oder Glas,
         Text und Buttons gleiten nacheinander herein (wie der Startbildschirm einer App). */
      var cvOk = function(x){ return x != null && x !== ''; };
      var cvFx = ['grad','blur','glass','none'].indexOf(p.fx) >= 0 ? p.fx : 'grad', cvMv = ['in','out','drift','none'].indexOf(p.move) >= 0 ? p.move : 'in';
      var cvTa = ['slide','words','fade','none'].indexOf(p.textAnim) >= 0 ? p.textAnim : 'slide', cvPl = ['bottom','center','top'].indexOf(p.place) >= 0 ? p.place : 'bottom';
      var cvTone = cvOk(p.tone) ? String(p.tone) : '#0b0b0f', cvStr = cvOk(p.strength) ? Math.max(0, Math.min(100, +p.strength)) : 80;
      var cvMix = function(a){ return 'color-mix(in srgb,'+cvTone+' '+Math.round(cvStr * a)+'%,transparent)'; };
      var cvSt = '--cvink:'+(cvOk(p.ink) ? p.ink : '#fff')+';--cvts:'+Math.max(20, Math.min(56, +p.tSize || 30))+'px;--cvgh:'+Math.max(30, Math.min(100, +p.fxH || 62))+'%;--cvb:'+Math.max(4, Math.min(40, cvOk(p.blur) ? +p.blur : 18))+'px;--cvdim:'+(Math.max(0, Math.min(70, +p.dim || 0)) / 100)+';'
        + '--cvg:linear-gradient(to top,'+[cvMix(1)+' 0%',cvMix(.94)+' 22%',cvMix(.74)+' 42%',cvMix(.44)+' 62%',cvMix(.16)+' 82%','transparent 100%'].join(',')+');--cvgl:'+cvMix(.42)+';'
        + (p.cvFf || p.ff ? '--cvff:'+FP.fontStack(p.cvFf || p.ff)+';' : '') + (p.pos ? '--cvpos:'+esc(p.pos)+';' : '');
      var cvImg = p.src ? '<img class="cv-img" '+FP.ioImg(p.src, '100vw', 1920)+' alt="'+esc(p.alt || '')+'" decoding="async" fetchpriority="high" draggable="false"'+FP.lqStyle(p.src)+'>' : '<span class="cv-img cv-ph">'+(ctx.edit ? '<span class="cv-phl">'+IC.img+'Bild hochladen</span>' : '')+'</span>';
      var cvFxH = cvFx === 'grad' ? '<div class="cv-grad"></div>' : cvFx === 'blur' ? '<div class="cv-blur" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="cv-grad soft"></div>' : cvFx === 'glass' ? '<div class="cv-grad soft"></div>' : '';
      var cvTi = String(p.title == null ? '' : p.title), cvN = 0, cvD = function(){ return ' style="--cvi:'+(cvN++)+'"'; };
      var cvTitle = cvTi.trim() ? (cvTa === 'words' ? (function(){ var wn = 0; return cvTi.split('\n').map(function(line){ return line.split(/\s+/).filter(Boolean).map(function(w){ return '<span class="cv-w" style="--cvw:'+(wn++)+'">'+esc(w)+'</span>'; }).join(' '); }).join('<br>'); })() : esc(cvTi).replace(/\n/g, '<br>')) : '';
      var cvBtn = function(k, main){
        var l = p[k]; if(l == null) l = main ? 'Los geht’s' : ''; if(!String(l).trim()) return '';
        return '<button type="button" class="cv-btn '+(main ? 'b1' : 'b2')+'" data-act="cvb" data-bid="'+b.id+'" data-k="'+k+'">'+(!main && p.b2Icon && FP.BTN_ICONS[p.b2Icon] ? FP.BTN_ICONS[p.b2Icon] : '')+'<span>'+esc(l)+'</span>'+(main && p.b1Arrow ? FP.BTN_ICONS.arrow : '')+'</button>';
      };
      var cvB1 = cvBtn('b1', true), cvB2 = cvBtn('b2', false);
      var cvTop = p.topIcon === 'none' || p.topIcon === false ? '' : '<div class="cv-top'+(p.topIcon === 'icon' && FP.ICONS[p.icon] ? ' ic' : '')+'" aria-hidden="true">'+(p.topIcon === 'icon' && FP.ICONS[p.icon] ? FP.ICONS[p.icon] : FP.CV_SPARK)+'</div>';
      h = '<div class="fp-tcv fx-'+cvFx+' mv-'+cvMv+' ta-'+cvTa+' pl-'+cvPl+' bs-'+esc(p.btnStyle || 'glass')+(p.align === 'left' ? ' al-left' : '')+(ctx.edit || ctx.noAnim ? ' still' : '')+'" style="'+cvSt+'" data-cv="'+b.id+'">'
        + '<div class="cv-media">'+cvImg+'</div><div class="cv-dim"></div>'+cvFxH+cvTop
        + '<div class="cv-in"><div class="cv-txt'+(cvFx === 'glass' ? ' cv-glass' : '')+'">'
        + (p.quote ? '<span class="cv-q cv-a"'+cvD()+' aria-hidden="true">'+FP.CV_QUOTE+'</span>' : '')
        + (cvOk(p.kicker) ? '<p class="cv-k cv-a"'+cvD()+'>'+esc(p.kicker)+'</p>' : '')
        + (cvTitle ? '<h1 class="cv-t'+(cvTa === 'words' ? '' : ' cv-a')+'"'+cvD()+'>'+cvTitle+'</h1>' : '')
        + (cvOk(p.text) ? '<p class="cv-s cv-a"'+cvD()+'>'+T(p.text)+'</p>' : '')
        + (cvB1 || cvB2 ? '<div class="cv-btns cv-a lay-'+(p.btnLay === 'stack' ? 'stack' : 'row')+(cvB1 && cvB2 ? ' two' : '')+'"'+cvD()+'>'+(p.btnLay === 'stack' ? cvB1 + cvB2 : cvB2 + cvB1)+'</div>' : '')
        + '</div></div></div>';
      break;
    case 'aicon':
      /* Beta: Linien-Icon in der Hauptfarbe, zeichnet sich, ploppt, schwebt oder wackelt */
      var aisv = (FP.ICONS[p.icon] || FP.ICONS.sparkle).replace(/<(path|circle|rect|line|polyline|polygon|ellipse)\b/g, '<$1 pathLength="1"');
      var aisz = Math.max(24, Math.min(200, +p.size || 72)), aian = ['draw','pop','float','wiggle'].indexOf(p.anim) >= 0 ? p.anim : 'draw';
      h = '<span class="fp-aic ak-'+aian+' al-'+esc(p.look || 'soft')+(p.loop !== false ? ' aic-lp' : '')+(ctx.noAnim ? ' still' : '')+'" style="--aisz:'+aisz+'px'+(p.color ? ';--aic:'+esc(p.color) : '')+'"'+(p.alt ? ' role="img" aria-label="'+esc(p.alt)+'"' : ' aria-hidden="true"')+'>'+aisv+'</span>';
      break;
    case 'loader':
      /* Ladeseite: Animation, wechselnde Hinweise, Balken über die eingestellte Zeit; danach geht es automatisch weiter */
      var lines = (p.texts || []).filter(function(x){ return String(x).trim(); }), dur = Math.max(1, Math.min(20, +p.duration || 3)), lsz = Math.max(48, Math.min(260, +p.size || 120));
      h = '<div class="fp-ld" data-ld="'+b.id+'" data-anim="'+esc(p.anim || 'ring')+'" data-dur="'+dur+'" data-lines="'+esc(JSON.stringify(lines))+'"'+(p.anim === 'custom' && p.src ? ' data-src="'+esc(p.src)+'"' : '')+(p.anim === 'custom' && p.json ? ' data-json="'+esc(p.json)+'"' : '')+' style="--ld-d:'+dur+'s">'
        + (FP.ld3d(p.anim) ? '<div class="fp-ld-a on" style="width:'+lsz+'px;height:'+lsz+'px;font-size:'+(lsz/10)+'px" aria-hidden="true">'+FP.ld3d(p.anim)+'</div>' : '<div class="fp-ld-a" style="width:'+lsz+'px;height:'+lsz+'px" aria-hidden="true"></div>')
        + (lines.length ? '<p class="fp-ld-t in" role="status" aria-live="polite">'+esc(lines[0])+'</p>' : '')
        + (p.showBar !== false ? '<div class="fp-ld-bar'+(ctx.edit || ctx.noAnim ? ' still' : '')+'"><i></i></div>' : '') + '</div>';
      break;
    case 'compare':
      /* Vorher/Nachher: Nachher-Bild liegt oben und wird ab --x freigeschnitten; Ziehen, Tippen oder Pfeiltasten */
      var cr = p.ratio ? String(p.ratio).replace(':','/') : '4/3', cx = Math.max(0, Math.min(100, p.start != null && p.start !== '' ? +p.start : 50));
      var cim = function(src, cls){ return src ? '<img class="'+cls+'" src="'+esc(src)+'" alt="" draggable="false" decoding="async"'+FP.lqStyle(src)+'>' : '<span class="'+cls+' fp-ph"></span>'; };
      h = '<div class="fp-cmp" data-cmp="'+b.id+'" role="slider" tabindex="0" aria-label="Vorher-Nachher-Vergleich" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+cx+'" style="--x:'+cx+'%;aspect-ratio:'+esc(cr)+';border-radius:'+(p.radius!=null?p.radius:14)+'px">'
        + cim(p.before, 'bf') + '<div class="af">'+cim(p.after, 'ai')+'</div>'
        + (p.labelBefore ? '<span class="fp-tag l">'+esc(p.labelBefore)+'</span>' : '') + (p.labelAfter ? '<span class="fp-tag r">'+esc(p.labelAfter)+'</span>' : '')
        + '<span class="hd" aria-hidden="true"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg></i></span></div>';
      break;
    case 'image':
      var ih = p.ratio ? 'aspect-ratio:'+esc(String(p.ratio).replace(':','/'))+';height:auto;' : p.height ? 'height:'+p.height+'px;' : '';
      var ilq = p.fit === 'contain' ? '' : FP.lqSrc(p.src);
      /* Größe in % der Breite (nicht bei voller Breite); verkleinerte Bilder sitzen mittig, links oder rechts */
      var iw = !p.bleed && p.imgW != null && +p.imgW > 0 && +p.imgW < 100 ? 'width:'+(+p.imgW)+'%;margin-left:'+(p.imgAl === 'left' ? '0' : 'auto')+';margin-right:'+(p.imgAl === 'right' ? '0' : 'auto')+';' : '';
      /* fh: feste Höhe, randlos zugeschnitten – am Desktop (breitere Fläche) zeigt player.css dann das ganze Bild statt eines schmalen Streifens */
      var ifh = !p.ratio && p.height && !p.bleed && p.fit !== 'contain' ? ' fh' : '';
      h = p.src ? '<img class="fp-img'+ifh+'" '+FP.ioImg(p.src, '(max-width: 640px) 100vw, 640px', 1920)+' alt="'+esc(p.alt)+'" decoding="async" style="border-radius:'+(p.radius!=null?p.radius:14)+'px;'+iw+ih+(p.fit==='contain'?'object-fit:contain;':'')+(p.pos?'object-position:'+esc(p.pos)+';':'')+(ilq?'background-image:url(&quot;'+ilq+'&quot;);':'')+FP.edgeMask(p).replace(/"/g,'&quot;')+'">'
        : '<div class="fp-ph" style="border-radius:'+(p.radius!=null?p.radius:14)+'px;'+iw+'height:'+(p.height||180)+'px">'+IC.img+'Bild hochladen</div>';
      break;
    case 'video':
      var id = ytId(p.url), vid = vimeoId(p.url), src = id ? 'https://www.youtube-nocookie.com/embed/'+id+'?rel=0&modestbranding=1' : vid ? 'https://player.vimeo.com/video/'+vid : '';
      /* Zwei-Klick-Lösung: YouTube/Vimeo laden erst mit Einwilligung (Funktionale) oder nach Klick auf „Abspielen“ */
      var vOk = ctx.live && src && FP.consentOn(ctx.f) && FP.allowed(ctx.f, 'fun');
      h = '<div class="fp-vid" style="border-radius:'+(p.radius!=null?p.radius:14)+'px">' + (vOk ? '<iframe src="'+src+'" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>'
        : ctx.live && src ? '<button type="button" class="play vld" data-act="vidload" data-src="'+esc(src + (id ? '&' : '?') + 'autoplay=1')+'" aria-label="Video abspielen"><span>'+IC.play+'</span></button><div class="cap vnote">Beim Abspielen werden Daten an '+(id ? 'YouTube (Google)' : 'Vimeo')+' übertragen.</div>'
        : '<div class="play"><span>'+IC.play+'</span></div><div class="cap">'+esc(src ? (id?'YouTube':'Vimeo')+' · wird im Live-Funnel abgespielt' : 'YouTube- oder Vimeo-Link einfügen')+'</div>') + '</div>';
      break;
    case 'button':
      var th = ctx.f.theme || {}, bv = p.variant || th.btnVariant || '';
      if(p.slide){ h = FP.slideHtml(b, ctx.edit); break; }
      if(bv === 'filled') bv = '';
      var icH = FP.btnIcon(p);
      var cls = 'fp-btn ' + bv + (p.shadow!==false?' shadow':'') + (p.full===false?' auto':'') + FP.btnAttn(p);
      var bst = (p.btnBg ? '--p:'+p.btnBg+';' : '') + (p.btnColor ? '--pt:'+p.btnColor+';' : '') + (p.radiusOn ? '--br:'+(+p.radius||0)+'px;' : '');
      if(bv === 'gradient'){ if(p.gradA) bst += '--g1:'+esc(p.gradA)+';'; if(p.gradB) bst += '--g2:'+esc(p.gradB)+';'; if(p.gradAng != null && p.gradAng !== '') bst += '--ga:'+(+p.gradAng)+'deg;'; }
      if(+p.bSize) bst += 'font-size:'+(+p.bSize)+'px;';
      if(p.icColor) bst += '--bic:'+esc(p.icColor)+';';
      if(+p.btnBw || p.btnBc) bst += 'border:'+(p.btnBw !== '' && p.btnBw != null ? +p.btnBw : 1)+'px solid '+esc(p.btnBc || 'color-mix(in srgb,currentColor 25%,transparent)')+';'; /* eigener Rahmen, z. B. weißer Button mit feiner Linie */
      var bpd = FP.padSides(p, ['bpt','bpr','bpb','bpl']); if(bpd) bst += bpd + 'min-height:0;'; /* eigener Innenabstand schlägt Mindesthöhen aus Vorlagen-CSS */
      var subIn = p.sub && p.subIn;
      var lbl = subIn ? '<span class="tx"><span class="ln">'+T(p.label||'Weiter')+'</span><span class="sb">'+T(p.sub)+'</span></span>' : '<span>'+T(p.label||'Weiter')+'</span>';
      if(subIn) cls += ' two';
      h = '<button class="'+cls+FP.btnIcCls(icH, p)+'" style="'+bst+'" data-act="btn" data-bid="'+b.id+'">'+(p.iconLeft?icH+lbl:lbl+icH)+'</button>' + (p.sub && !subIn ? '<span class="fp-sub">'+T(p.sub)+'</span>' : '');
      break;
    case 'choice':
      var sel = [].concat(v == null ? [] : v), lay = p.layout || 'list';
      var cntH = p.multi ? '<span class="fp-cnt'+(sel.length?' on':'')+'" data-cnt="'+b.id+'">'+(sel.length ? sel.length+' gewählt' : '')+'</span>' : '';
      h = (p.question ? '<p class="fp-q">'+T(p.question)+rq+cntH+'</p>' : cntH) + (p.desc ? '<p class="fp-qd">'+T(p.desc)+'</p>' : '');
      if(lay === 'scale' && p.faceStyle === 'flat'){
        var sop = p.options || [];
        h += '<div class="fp-faces'+(p.faceBare?' bare':'')+(p.faceNoText?' notext':'')+'" style="--n:'+sop.length+'">' + sop.map(function(o, i){ return '<button class="fp-fc'+(sel.indexOf(o.id)>=0?' sel':'')+'" data-act="opt" data-bid="'+b.id+'" data-oid="'+o.id+'" aria-label="'+esc(o.label)+'"><span class="fc">'+FP.FACES[FP.faceIdx(sop.length, i)]+'</span>'+(p.faceNoText ? '' : '<span class="fl">'+esc(o.label)+'</span>')+'</button>'; }).join('') + '</div>';
        if(p.faceNoText && p.faceEnds && sop.length) h += '<div class="fp-rlab"><span>'+esc(p.minLabel || sop[0].label)+'</span><span>'+esc(p.maxLabel || sop[sop.length-1].label)+'</span></div>';
        break;
      }
      if(lay === 'scale'){
        h += '<div class="fp-scale">' + (p.options||[]).map(function(o){ return '<button class="fp-sopt'+(sel.indexOf(o.id)>=0?' sel':'')+'" data-act="opt" data-bid="'+b.id+'" data-oid="'+o.id+'" title="'+esc(o.label)+'">'+(o.icon?'<span class="si">'+esc(o.icon)+'</span>':'<span class="sl">'+esc(o.label)+'</span>')+'</button>'; }).join('') + '</div>';
        if(p.minLabel || p.maxLabel) h += '<div class="fp-rlab"><span>'+esc(p.minLabel)+'</span><span>'+esc(p.maxLabel)+'</span></div>';
        break;
      }
      if(lay === 'chips'){
        /* Chips: Pillen mit optionalem Icon, Farbe pro Antwort, versetzte oder wischbare Reihen */
        h += '<div class="fp-opts fp-chips ca-'+esc(p.chipArr||'center')+' cs-'+esc(p.chipStyle||'tint')+(p.chipGrad?' cg':'')+'" style="'+(hv0(p.chipRad)?'--chr:'+(+p.chipRad)+'px;':'')+(+p.chipSize?'--chs:'+(+p.chipSize)+'px;':'')+'">';
        (p.options||[]).forEach(function(o){
          var on = sel.indexOf(o.id) >= 0, cst = (o.col?'--cc:'+esc(o.col)+';':'')+(o.cbg?'--cbg:'+esc(o.cbg)+';':'')+(o.ctx?'--ctx2:'+esc(o.ctx)+';':'');
          var ci = p.chipIcon === false ? '' : (o.ic && FP.ICONS[o.ic] ? '<span class="ci">'+FP.ICONS[o.ic]+'</span>' : o.icon ? '<span class="ci e">'+esc(o.icon)+'</span>' : '');
          var pr0 = p.showPrices && (+o.price || +o.unitPrice) ? '<small>'+(+o.price ? '+ '+FP.money(o.price,cur) : FP.money(o.unitPrice,cur))+'</small>' : '';
          h += '<button class="fp-chip'+(on?' sel':'')+'" data-act="opt" data-bid="'+b.id+'" data-oid="'+o.id+'" aria-pressed="'+on+'"'+(cst?' style="'+cst+'"':'')+'>'+ci+'<span>'+esc(o.label)+'</span>'+pr0+'</button>';
        });
        h += '</div>';
        break;
      }
      if(lay === 'swipe'){ h = (p.question ? '<p class="fp-q">'+T(p.question)+rq+'</p>' : '') + (p.desc ? '<p class="fp-qd">'+T(p.desc)+'</p>' : '') + FP.swHtml(b, ctx, sel, T); break; }
      /* Bildkarten, Kacheln und Titelkarten auf Wunsch als Slider */
      var sld = p.slide && /^(image|cover|grid)$/.test(lay), slc = sld ? ' sl-tr slw-'+esc(p.slW || 'l') : '', slAt = sld ? ' data-sltr' : '';
      if(lay === 'cover'){
        /* Bildkarten vollflächig: Bild füllt die Karte, Text unten auf einem weißen oder schwarzen Verlauf */
        var cvr = p.ratio ? String(p.ratio).replace(':','/') : '4/5';
        var hc0 = h; h = '<div class="fp-opts fp-cover'+slc+' cc'+(+p.cols||2)+' fd-'+esc(p.coverFade||'white')+' cva-'+esc(p.coverAlign||'bottom')+'" style="--cvr:'+esc(cvr)+';'+(hv0(p.coverRad)?'--cvrad:'+(+p.coverRad)+'px;':'')+(p.coverTx?'--cvt:'+esc(p.coverTx)+';':'')+(+p.coverSize?'--cvs:'+(+p.coverSize)+'px;':'')+(hv0(p.coverFadeS)?'--cvf:'+(+p.coverFadeS)+'%;':'')+'"'+slAt+'>';
        (p.options||[]).forEach(function(o){
          var on = sel.indexOf(o.id) >= 0, clq = o.img ? FP.lqSrc(o.img) : '';
          var bg = o.img ? 'background-image:url(&quot;'+FP.io(o.img, 640)+'&quot;)'+(clq?',url(&quot;'+clq+'&quot;)':'')+(o.pos?';background-position:'+esc(o.pos):'') : 'background:linear-gradient(135deg,color-mix(in srgb,var(--p) 22%,var(--sf)),var(--sf))';
          var pr1 = p.showPrices && (+o.price || +o.unitPrice) ? '<span class="pr">'+(+o.price ? '+ '+FP.money(o.price,cur) : FP.money(o.unitPrice,cur)+(o.unitLabel?' / '+esc(o.unitLabel):''))+'</span>' : '';
          h += '<button class="fp-cv'+(on?' sel':'')+'" data-act="opt" data-bid="'+b.id+'" data-oid="'+o.id+'" aria-pressed="'+on+'"><span class="cvi" style="'+bg+'"></span><span class="cvo"></span>'
            + (o.img && p.zoom ? '<span class="zm" role="button" tabindex="0" data-act="zoom" data-bid="'+b.id+'" data-oid="'+o.id+'" aria-label="Bild vergrößern"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2M11 8.5v5M8.5 11h5"/></svg></span>' : '')
            + '<span class="cvl"><b>'+esc(o.label)+'</b>'+(o.sub?'<span>'+esc(o.sub)+'</span>':'')+pr1+'</span><span class="chk'+(p.multi?' sq':'')+'">'+IC.check+'</span></button>';
        });
        h += '</div>'; h = hc0 + (sld ? FP.slider(h, (p.options||[]).length) : h);
        break;
      }
      var ratio = lay==='image' && p.ratio ? String(p.ratio).replace(':','/') : '';
      var ho0 = h; h = '<div class="fp-opts '+lay+slc+((lay==='image'&&p.cols===1)?' one':'')+((lay==='image'&&(p.cols===3||p.cols===4))?' c'+p.cols:'')+((lay==='grid'&&p.cols===3)?' grid3':'')+((lay==='image'||lay==='grid'||lay==='checklist')&&+p.colsD>1?' cd'+(+p.colsD):'')+(p.optAlign?' ta-'+(p.optAlign==='center'?'c':'l'):'')+(p.optFw?' ofw':'')+(p.optSubFw?' osfw':'')+'"'+((ratio||p.optFw||p.optSubFw)?' style="'+(ratio?'--ir:'+esc(ratio)+';':'')+(p.optFw?'--ofw:'+(+p.optFw)+';':'')+(p.optSubFw?'--osfw:'+(+p.optSubFw)+';':'')+'"':'')+slAt+'>';
      (p.options||[]).forEach(function(o){
        var on = sel.indexOf(o.id) >= 0;
        var price = p.showPrices && (+o.price || +o.unitPrice) ? '<span class="pr">'+(+o.price ? '+ '+FP.money(o.price,cur) : FP.money(o.unitPrice,cur)+(o.unitLabel?' / '+esc(o.unitLabel):''))+'</span>' : '';
        var chk = '<span class="chk'+(p.multi?' sq':'')+'">'+IC.check+'</span>';
        if(lay === 'image'){
          var olq = o.img ? FP.lqSrc(o.img) : '';
          var bg = o.img ? 'background-image:url(&quot;'+FP.io(o.img, 640)+'&quot;)'+(olq?',url(&quot;'+olq+'&quot;)':'')+(o.pos?';background-position:'+esc(o.pos):'') :'background:linear-gradient(135deg,color-mix(in srgb,var(--p) 18%,var(--sf)),var(--sf))';
          h += '<button class="fp-opt'+(on?' sel':'')+'" data-act="opt" data-bid="'+b.id+'" data-oid="'+o.id+'"><span class="im'+(!o.img && o.ic && FP.ICONS[o.ic] ? ' ic' : '')+'" style="'+bg+'">'+(o.img?'':(o.ic && FP.ICONS[o.ic] ? FP.ICONS[o.ic] : esc(o.icon||'')))+(o.img && p.zoom ? '<span class="zm" role="button" tabindex="0" data-act="zoom" data-bid="'+b.id+'" data-oid="'+o.id+'" aria-label="Bild vergrößern"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2M11 8.5v5M8.5 11h5"/></svg></span>' : '')+'</span><span class="lbl">'+esc(o.label)+(o.sub?'<span class="sub">'+esc(o.sub)+'</span>':'')+price+'</span>'+chk+'</button>';
        } else {
          h += '<button class="fp-opt'+(on?' sel':'')+'" data-act="opt" data-bid="'+b.id+'" data-oid="'+o.id+'">'+(o.ic && FP.ICONS[o.ic] ? '<span class="ico ic">'+FP.ICONS[o.ic]+'</span>' : o.icon?'<span class="ico">'+esc(o.icon)+'</span>':'')+'<span class="lbl">'+esc(o.label)+(o.sub?'<span class="sub">'+esc(o.sub)+'</span>':'')+price+'</span>'+chk+'</button>';
        }
      });
      h += '</div>'; h = ho0 + (sld ? FP.slider(h, (p.options||[]).length) : h);
      break;
    case 'input':
      var it = p.inputType || 'text', icon = p.emoji ? '<span class="ie">'+esc(p.emoji)+'</span>' : it==='email'?IC.mail:it==='tel'?IC.phone:p.icon==='user'?IC.user:'';
      var val = v == null ? '' : esc(v);
      var field = it === 'textarea' ? '<textarea class="fp-in" data-key="'+esc(k)+'" data-bid="'+b.id+'"'+(+p.rows>0?' rows="'+(+p.rows)+'"':'')+' placeholder="'+esc(FP.interp(p.placeholder, ctx.f, ctx.edit?FP.sampleAnswers(ctx.f):a))+'">'+val+'</textarea>'
        : '<div class="fp-iw">'+(icon?'<span class="ii">'+icon+'</span>':'')+'<input class="fp-in" type="'+(it==='tel'?'tel':it==='email'?'email':it==='number'?'number':it==='date'?'date':'text')+'" data-key="'+esc(k)+'" data-bid="'+b.id+'" placeholder="'+esc(FP.interp(p.placeholder, ctx.f, ctx.edit?FP.sampleAnswers(ctx.f):a))+'" value="'+val+'" autocomplete="'+(it==='email'?'email':it==='tel'?'tel':/name/i.test(k)?'name':'on')+'"></div>';
      h = FP.foldable(b) ? FP.foldHtml(b, ctx, field, T, v) : '<div class="fp-field">'+label(p.label)+field+'</div>';
      break;
    case 'slider':
      var sv = v != null ? +v : +(p.def != null ? p.def : p.min);
      var pct = ((sv - p.min) / ((p.max - p.min) || 1)) * 100;
      h = label(p.label) + '<div class="fp-rv"><span data-rv="'+b.id+'">'+sv.toLocaleString('de-DE')+'</span><small>'+esc(p.unit)+'</small></div>'
        + '<input type="range" class="fp-range" data-key="'+esc(k)+'" data-bid="'+b.id+'" min="'+p.min+'" max="'+p.max+'" step="'+(p.step||1)+'" value="'+sv+'" style="--fill:'+pct+'%">'
        + '<div class="fp-rl"><span>'+(+p.min).toLocaleString('de-DE')+' '+esc(p.unit)+'</span><span>'+(+p.max).toLocaleString('de-DE')+' '+esc(p.unit)+'</span></div>';
      var mk = FP.marks(p); if(mk.length) h = label(p.label) + (p.marksLabel ? '<div class="fp-mrl">'+esc(p.marksLabel)+'</div>' : '') + '<div class="fp-mrk" role="group"'+(p.marksLabel ? ' aria-label="'+esc(p.marksLabel)+'"' : '')+'>'+mk.map(function(x, i){ return '<button type="button" data-act="mark" data-bid="'+b.id+'" data-v="'+x.v+'" aria-pressed="'+(i === FP.markAt(mk, sv))+'">'+esc(x.l)+'</button>'; }).join('')+'</div>' + h.slice(label(p.label).length);
      break;
    case 'rating':
      if(p.style === 'nps'){
        h = label(p.label) + '<div class="fp-nps">';
        for(var n=0;n<=10;n++) h += '<button class="'+(v===n?'on':'')+'" data-act="rate" data-bid="'+b.id+'" data-v="'+n+'">'+n+'</button>';
        h += '</div><div class="fp-rlab"><span>'+esc(p.minLabel||'Unwahrscheinlich')+'</span><span>'+esc(p.maxLabel||'Sehr wahrscheinlich')+'</span></div>';
      } else if(p.style === 'emoji'){
        var el2 = FP.emojiList(p);
        h = label(p.label) + '<div class="fp-emo n'+el2.length+'">' + el2.map(function(e, i){ return '<button class="'+(v===i+1?'on':'')+(v!=null&&v!==i+1?' dim':'')+'" data-act="rate" data-bid="'+b.id+'" data-v="'+(i+1)+'" aria-label="'+(i+1)+' von '+el2.length+'">'+esc(e)+'</button>'; }).join('') + '</div>'
          + (p.minLabel||p.maxLabel ? '<div class="fp-rlab"><span>'+esc(p.minLabel)+'</span><span>'+esc(p.maxLabel)+'</span></div>' : '');
      } else if(p.style === 'faces'){
        var fn = Math.max(2, Math.min(7, +p.max || 5)), fl = (p.faceLabels || []).filter(function(x){ return String(x).trim(); });
        h = label(p.label) + '<div class="fp-faces'+(p.faceBare?' bare':'')+(p.faceNoText?' notext':'')+'" style="--n:'+fn+'">';
        for(var fi = 0; fi < fn; fi++){ var fx = FP.faceIdx(fn, fi), ftxt = fl[fi] != null ? fl[fi] : FP.FACE_LABELS[fx]; h += '<button class="fp-fc'+(v===fi+1?' on':'')+(v!=null&&v!==fi+1?' dim':'')+'" data-act="rate" data-bid="'+b.id+'" data-v="'+(fi+1)+'" aria-label="'+esc(ftxt)+'"><span class="fc">'+FP.FACES[fx]+'</span>'+(p.faceNoText ? '' : '<span class="fl">'+esc(ftxt)+'</span>')+'</button>'; }
        h += '</div>';
        /* Ohne Text unter den Smileys: optional nur links und rechts beschriften */
        if(p.faceNoText && p.faceEnds) h += '<div class="fp-rlab"><span>'+esc(p.minLabel || fl[0] || FP.FACE_LABELS[0])+'</span><span>'+esc(p.maxLabel || fl[fn-1] || FP.FACE_LABELS[4])+'</span></div>';
      } else if(p.style === 'pill'){
        /* Smiley-Pille: ein farbiger Smiley-Knopf, den man über die Skala zieht */
        /* Text darunter: '' = wechselnder Text (+ Label links/rechts, falls gesetzt), 'ends' = nur links/rechts, 'none' = gar keiner */
        var pmode = p.pillText || '';
        var pn = Math.max(2, Math.min(7, +p.max || 5)), pl = (p.faceLabels || []).filter(function(x){ return String(x).trim(); }), pix = v != null ? Math.max(0, Math.min(pn - 1, v - 1)) : Math.floor((pn - 1) / 2), pcl = '', pfs = '', ptx = function(i){ return pl[i] != null ? pl[i] : FP.FACE_LABELS[FP.faceIdx(pn, i)]; };
        for(var pj = 0; pj < pn; pj++){ var pfx = FP.faceIdx(pn, pj); pcl += '<span class="pc"><i>'+FP.faceGhost(pfx)+'</i></span>'; pfs += '<span class="pf'+(pj === pix ? ' on' : '')+'">'+FP.FACES[pfx]+'</span>'; }
        h = label(p.label) + '<div class="fp-pill'+(v == null ? ' idle' : '')+'" data-pill="'+b.id+'" data-n="'+pn+'" data-i="'+pix+'" data-tx="'+esc(JSON.stringify(Array.apply(null, Array(pn)).map(function(_, i){ return ptx(i); })))+'" style="--n:'+pn+';--i:'+pix+'" role="slider" tabindex="0" aria-label="'+esc(p.label ? String(p.label).replace(/<[^>]*>/g, '') : 'Bewertung')+'" aria-valuemin="1" aria-valuemax="'+pn+'" aria-valuenow="'+(pix + 1)+'" aria-valuetext="'+esc(ptx(pix))+'">'
          + '<div class="pt">'+pcl+'</div><div class="pkw"><div class="pk"><div class="pkb">'+pfs+'</div></div></div></div>'
          + (pmode ? '' : '<div class="fp-pw" data-pw="'+b.id+'">'+(v == null && !ctx.edit ? '<span class="pwh">Zieh den Smiley</span>' : esc(ptx(pix)))+'</div>')
          + (pmode !== 'none' && (p.minLabel || p.maxLabel) ? '<div class="fp-rlab"><span>'+esc(p.minLabel)+'</span><span>'+esc(p.maxLabel)+'</span></div>' : '');
      } else if(p.style === 'slider'){
        var smx = FP.rateMax(p), sv2 = v != null ? +v : Math.round((1 + smx) / 2), pc2 = smx > 1 ? (sv2 - 1) / (smx - 1) * 100 : 0;
        h = label(p.label) + '<div class="fp-face'+(v==null?' idle':'')+'" data-face="'+b.id+'">'+esc(FP.faceFor(p, sv2))+'</div>'
          + (p.showValue !== false ? '<div class="fp-rv fp-rv-c"><span data-rv="'+b.id+'">'+(v==null?'–':sv2)+'</span><small>/ '+smx+'</small></div>' : '')
          + '<input type="range" class="fp-range fp-rate" data-key="'+esc(k)+'" data-bid="'+b.id+'" min="1" max="'+smx+'" step="1" value="'+sv2+'" style="--fill:'+pc2+'%" aria-label="Bewertung">'
          + (p.minLabel||p.maxLabel ? '<div class="fp-rlab"><span>'+esc(p.minLabel)+'</span><span>'+esc(p.maxLabel)+'</span></div>' : '')
          + (v==null && !ctx.edit ? '<div class="fp-hint-c">Regler bewegen</div>' : '');
      } else {
        var mx = p.max || 5;
        h = label(p.label) + '<div class="fp-stars">';
        for(var s=1;s<=mx;s++) h += '<button class="fp-star'+(v>=s?' on':'')+'" data-act="rate" data-bid="'+b.id+'" data-v="'+s+'" aria-label="'+s+' Sterne">'+IC.star+'</button>';
        h += '</div>' + (p.minLabel||p.maxLabel ? '<div class="fp-rlab"><span>'+esc(p.minLabel)+'</span><span>'+esc(p.maxLabel)+'</span></div>' : '');
      }
      break;
    case 'signature':
      h = label(p.label) + '<div class="fp-sig'+(v?' has':'')+'" data-sig="'+b.id+'"><canvas data-key="'+esc(k)+'" data-bid="'+b.id+'"></canvas><div class="line"></div><div class="fp-sigh">'+esc(p.hint||'Hier mit dem Finger unterschreiben')+'</div><button class="clr" data-act="sigclr" data-bid="'+b.id+'">Löschen</button></div>';
      break;
    case 'checkbox':
      h = '<div class="fp-cb'+(v?' on':'')+'" role="checkbox" tabindex="0" aria-checked="'+(!!v)+'" data-act="cb" data-bid="'+b.id+'"><span class="box">'+IC.check+'</span><span'+(+p.size > 0 && isFinite(+p.size) ? ' style="font-size:'+(+p.size)+'px"' : '')+'>'+T(p.text)+rq+'</span></div>';
      break;
    case 'box':
      /* Box: umschließt die nächsten Elemente (sie bleiben normale Elemente der Seite) */
      h = '<div class="fp-boxin">' + (ctx.boxKids || (ctx.edit ? '<div class="fp-boxph">Leere Box – Elemente darunter einfügen oder bei „Enthält“ erhöhen</div>' : '')) + '</div>';
      break;
    case 'social':
      var sn = FP.SOCIAL_ORDER.filter(function(k){ return p[k]; }), ssz = Math.max(24, Math.min(72, +p.size || 40));
      var shref = function(k){ var v = String(p[k] || '').trim(); if(k === 'whatsapp') return FP.waUrl(v, p.waText); if(k === 'mail') return 'mailto:' + v.replace(/^mailto:/, ''); return /^https?:\/\//.test(v) ? v : 'https://' + v.replace(/^\/+/, ''); };
      h = '<div class="fp-soc'+(p.chip ? ' fp-socc' : '')+'" style="--ssz:'+ssz+'px">' + (sn.length ? sn.map(function(k){ var B2 = FP.BRANDS[k]; return '<a class="si" href="'+esc(shref(k))+'" target="_blank" rel="noopener" aria-label="'+esc(B2.n)+'">'+B2.svg+(p.labels ? '<span>'+esc(B2.n)+'</span>' : '')+'</a>'; }).join('') : (ctx.edit ? '<span class="fp-boxph">Links rechts eintragen</span>' : '')) + '</div>';
      break;
    case 'spacer':
      h = '<div style="height:'+(p.height||24)+'px"></div>';
      break;
    case 'divider':
      h = '<hr class="fp-hr">';
      break;
    case 'list':
      h = '<ul class="fp-list'+(p.icon !== 'check' && FP.ICONS[p.icon] ? ' sic' : '')+'">' + (p.items||[]).map(function(it, i){ return '<li><span class="fp-li">'+(p.icon==='number'?(i+1):p.icon==='emoji'?'':p.icon !== 'check' && FP.ICONS[p.icon] ? FP.ICONS[p.icon] : IC.check)+'</span><span>'+T(it)+'</span></li>'; }).join('') + '</ul>';
      if(p.icon==='emoji') h = h.replace(/<span class="fp-li"><\/span>/g,'');
      break;
    case 'testimonial':
      h = FP.voiceCard(p, p.logo, T);
      break;
    case 'voices':
      /* Mehrere Kundenstimmen: zum Wischen (die nächste Karte schaut heraus) oder untereinander */
      var vcs = (p.items || []).filter(function(x){ return x && (x.quote || x.name); }), vsw = p.view !== 'stack' && vcs.length > 1;
      h = (p.title ? '<p class="fp-tlh">'+T(p.title)+'</p>' : '') + '<div class="fp-voices'+(vsw ? ' vo-sw' : '')+'"'+(vsw ? ' role="region" aria-label="Kundenstimmen" tabindex="0"' : '')+'>'+vcs.map(function(x){ return FP.voiceCard(x, p.logo, T); }).join('')+'</div>';
      break;
    case 'slides':
      /* Karten-Slider: Bild, Titel, Text und auf Wunsch ein Button je Karte */
      var sls = (p.items || []).filter(function(x){ return x && (x.img || x.t || x.s); }), sov = p.view === 'over', srt = p.ratio ? String(p.ratio).replace(':', '/') : (sov ? '4/5' : '4/3');
      h = (p.title ? '<p class="fp-tlh">'+T(p.title)+'</p>' : '') + FP.slider('<div class="fp-sls sl-tr slw-'+esc(p.slW || 'l')+(sov ? ' ov' : '')+'" data-sltr role="region" aria-label="'+esc(stripInk(p.title || 'Karten'))+'" tabindex="0" style="--slr:'+esc(srt)+'">'+(p.items || []).map(function(x, i){
        if(!x || !(x.img || x.t || x.s)) return '';
        return '<div class="sl-c'+(x.img ? '' : ' ni')+'">'+(x.img ? '<span class="sl-i"><img '+FP.ioImg(x.img, '(max-width:640px) 85vw, 420px', 1080)+' alt="" draggable="false" loading="'+(i > 1 ? 'lazy' : 'eager')+'" decoding="async"'+FP.lqStyle(x.img)+'></span>' : '')+'<span class="sl-x">'+(x.t ? '<b>'+T(x.t)+'</b>' : '')+(x.s ? '<span>'+T(x.s)+'</span>' : '')+(x.btn ? '<button type="button" class="sl-b" data-act="slgo" data-bid="'+b.id+'" data-i="'+i+'">'+T(x.btn)+'</button>' : '')+'</span></div>'; }).join('')+'</div>', sls.length);
      break;
    case 'seals':
      /* Garantien & Siegel: Symbol oder eigenes Siegel-Bild, Titel, kurzer Zusatz */
      h = (p.title ? '<p class="fp-tlh">'+T(p.title)+'</p>' : '') + '<div class="fp-seals '+(p.view === 'list' ? 'se-li' : 'se-gr')+'">'+(p.items || []).filter(function(x){ return x && (x.t || x.img); }).map(function(x){
        return '<div class="fp-seal"><span class="se-i'+(x.img ? ' se-im' : '')+'">'+(x.img ? '<img src="'+esc(FP.io(x.img, 256))+'" alt="" loading="lazy" decoding="async">' : FP.ICONS[x.icon] || FP.ICONS.shield)+'</span><span class="se-x">'+(x.t ? '<b>'+T(x.t)+'</b>' : '')+(x.s ? '<small>'+T(x.s)+'</small>' : '')+'</span></div>'; }).join('')+'</div>';
      break;
    case 'person':
      /* Ansprechpartner: Gesicht, Name, persönlicher Satz und direkter Draht */
      var ptel = String(p.phone || '').replace(/[^\d+]/g, ''), pbt = [];
      if(ptel) pbt.push('<a class="pe-pb" href="tel:'+esc(ptel)+'">'+FP.ICONS.phone+'<span>'+esc(p.phoneLabel || 'Anrufen')+'</span></a>');
      if(p.wa) pbt.push('<a class="pe-pb" href="'+esc(FP.waUrl(p.wa, p.waText))+'" target="_blank" rel="noopener">'+FP.ICONS.chat+'<span>WhatsApp</span></a>');
      if(p.mail) pbt.push('<a class="pe-pb" href="mailto:'+esc(String(p.mail).trim())+'">'+FP.ICONS.mail+'<span>E-Mail</span></a>');
      h = '<div class="fp-person"><div class="pe-pt"><span class="pe-pv"'+(p.img ? ' style="background-image:url(&quot;'+esc(FP.io(p.img, 256))+'&quot;)"' : '')+'>'+(p.img ? '' : esc(initials(p.name)))+'</span><div class="pe-pn"><b>'+T(p.name || '')+'</b>'+(p.role ? '<small>'+T(p.role)+'</small>' : '')+(p.reply ? '<span class="pe-pr">'+FP.ICONS.clock+T(p.reply)+'</span>' : '')+'</div></div>'+(p.text ? '<p>'+T(p.text)+'</p>' : '')+(pbt.length ? '<div class="pe-bs">'+pbt.join('')+'</div>' : '')+'</div>';
      break;
    case 'facts':
      /* Zahlen & Fakten: große Zahl, kurze Erklärung */
      var fct = (p.items || []).filter(function(x){ return x && x.v; });
      h = '<div class="fp-facts'+(p.view === 'card' ? ' fa-card' : '')+'" style="--fc:'+Math.min(3, Math.max(1, fct.length === 4 ? 2 : fct.length))+'">'+fct.map(function(x){ return '<div><b>'+T(x.v)+'</b><span>'+T(x.l || '')+'</span></div>'; }).join('')+'</div>';
      break;
    case 'faq':
      h = '<div class="fp-faq">' + (p.items||[]).map(function(it){ return '<details><summary>'+esc(it.q)+'</summary><p>'+md(it.a)+'</p></details>'; }).join('') + '</div>';
      break;
    case 'summary':
      var t = FP.computeTotal(ctx.f, a), sset = ctx.f.settings || {}, exact = (sset.priceMode||'exact') === 'exact';
      var tot = (p.prefix && exact ? esc(p.prefix)+' ' : '') + esc(FP.priceText(ctx.f, t.total));
      var row = function(it){ return '<div class="row"><span>'+esc(it.label)+(it.detail && exact?'<small>'+esc(it.detail)+'</small>':'')+'</span><span>'+(exact?FP.money(it.amount,cur):IC.check)+'</span></div>'; };
      if(p.compact){
        h = '<div class="fp-sum compact" data-sum="'+b.id+'"><div class="lab">'+esc(p.title||'Geschätzter Preis')+'</div><b data-tot="'+t.total+'" data-pre="'+(p.prefix && exact ? esc(p.prefix)+' ' : '')+'">'+tot+'</b>'+(p.note?'<div class="nt">'+T(p.note)+'</div>':'')+'</div>';
      } else if(p.variant === 'offer'){
        var d = new Date(), vd = +p.validDays || 14, until = new Date(d.getTime() + vd*864e5);
        h = '<div class="fp-sum offer" data-sum="'+b.id+'"><div class="oh"><div><h4>'+T(p.title||'Dein persönliches Angebot')+'</h4><div class="od">Erstellt am '+d.toLocaleDateString('de-DE')+' · gültig bis '+until.toLocaleDateString('de-DE')+'</div></div>'+IC.check.replace('<svg','<svg class="ok"')+'</div>';
        if(p.showItems !== false){ if(!t.items.length) h += '<div class="row"><span>Noch keine Auswahl</span><span>–</span></div>'; t.items.forEach(function(it){ h += row(it); }); }
        h += '<div class="tot"><span>'+esc(p.totalLabel||'Gesamtpreis')+'</span><b data-tot="'+t.total+'" data-pre="'+(p.prefix && exact ? esc(p.prefix)+' ' : '')+'">'+tot+'</b></div><div class="nt">'+(p.note?T(p.note):(exact?'Inkl. MwSt. · unverbindlich':'Unverbindliche Preisspanne – das genaue Angebot erhältst du nach kurzer Prüfung.'))+'</div></div>';
      } else {
        h = '<div class="fp-sum" data-sum="'+b.id+'"><h4>'+T(p.title||'Deine Zusammenfassung')+'</h4>';
        if(p.showItems !== false){ if(!t.items.length) h += '<div class="row"><span>Noch keine Auswahl</span><span>–</span></div>'; t.items.forEach(function(it){ h += row(it); }); }
        h += '<div class="tot"><span>'+esc(p.totalLabel||'Gesamt')+'</span><b data-tot="'+t.total+'" data-pre="'+(p.prefix && exact ? esc(p.prefix)+' ' : '')+'">'+tot+'</b></div>'+(p.note?'<div class="nt">'+T(p.note)+'</div>':'')+'</div>';
      }
      break;
    case 'trust':
      h = '<div class="fp-trust">' + (p.items||[]).map(function(it){ return '<span>'+esc(it)+'</span>'; }).join('') + '</div>';
      break;
    case 'calendar':
      if(p.calStyle !== 'strip'){ h = FP.calMonth(b, p, v, ctx, label); break; }
      var days = [], d = new Date(), ex = p.excludeDays || [0];
      d.setDate(d.getDate() + (+p.offset || 1));
      while(days.length < (+p.days || 10)){ if(ex.indexOf(d.getDay()) < 0) days.push(new Date(d)); d.setDate(d.getDate()+1); }
      var cv = v || {};
      h = label(p.label) + '<div class="fp-days">' + days.map(function(x){ var iso = x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); return '<button class="fp-day'+(cv.date===iso?' sel':'')+'" data-act="day" data-bid="'+b.id+'" data-v="'+iso+'"><small>'+WD[x.getDay()]+'</small><b>'+x.getDate()+'</b><small>'+x.toLocaleDateString('de-DE',{month:'short'}).replace('.','')+'</small></button>'; }).join('') + '</div>';
      if(cv.date || ctx.edit) h += '<div class="fp-slots">' + (p.slots||[]).map(function(sl){ return '<button class="fp-slot'+(cv.time===sl?' sel':'')+'" data-act="slot" data-bid="'+b.id+'" data-v="'+esc(sl)+'">'+esc(sl)+'</button>'; }).join('') + '</div>';
      break;
    case 'upload':
      /* Groß (Fläche) oder kompakt (eine Zeile wie ein Eingabefeld); optional zugeklappt wie ein Eingabefeld */
      var upHint = v && v.busy ? 'Wird hochgeladen …' : v && v.fail ? 'Hochladen fehlgeschlagen. Tippen, um es nochmal zu versuchen' : v ? 'Tippen zum Ersetzen' : (p.hint||'JPG, PNG oder PDF');
      var upIn = '<input type="file" data-up="'+b.id+'" accept="'+esc(p.accept||'image/*,.pdf')+'"'+(FP.foldable(b) ? ' aria-label="'+esc(stripInk(p.label || p.cta || 'Datei'))+'"' : '')+'>';
      var upH = p.upStyle === 'compact'
        ? '<label class="fp-up cp'+(v ? ' has' : '')+'"><span class="ui" aria-hidden="true">'+(v && v.data ? '<img src="'+v.data+'" alt="">' : (v ? IC.check : IC.up))+'</span><span class="ut"><b>'+esc(v ? v.name : (p.cta||'Datei auswählen'))+'</b><span data-uph>'+esc(upHint)+'</span></span>'+upIn+'</label>'
        : '<label class="fp-up">' + (v && v.data ? '<img src="'+v.data+'" alt="">' : IC.up) + '<b>'+esc(v ? v.name : (p.cta||'Datei auswählen'))+'</b><span data-uph>'+esc(upHint)+'</span>'+upIn+'</label>';
      h = FP.foldable(b) ? FP.foldHtml(b, ctx, upH, T, v) : label(p.label) + upH;
      break;
    case 'lottery':
      /* Glückslos: Lose fächern sich auf, Antippen zieht eines – Zufall entscheidet über Gewinn oder Niete */
      var lc = Math.max(2, Math.min(4, +p.count || 3)), lq = '<svg class="tq" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9.2 9a3 3 0 1 1 4.3 2.7c-.9.5-1.5 1.2-1.5 2.3M12 17.5h.01"/></svg>';
      var lw = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8c-2-4-6-4-6-1s6 1 6 1Zm0 0c2-4 6-4 6-1s-6 1-6 1Z"/></svg>';
      var ll = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 15.5c2-1.6 5-1.6 7 0M9 9.5h.01M15 9.5h.01"/></svg>';
      if(p.look === 'scratch'){
        /* Rubbelkarte: gleiche Gewinnlogik, das Ergebnis liegt unter der Deckschicht und steht erst beim ersten Rubbeln fest */
        h = '<div class="fp-rub lk-'+esc(p.rubLook || 'gold')+'" data-rub="'+b.id+'" role="group" aria-label="Rubbelkarte"><div class="rb-r" role="status"><span class="fr w">'+lw+'<small>'+esc(p.winText || 'Gewinn!')+'</small>'+(p.winBig ? '<b>'+esc(p.winBig)+'</b>' : '')+'</span><span class="fr l">'+ll+'<small>'+esc(p.loseText || 'Niete')+'</small></span></div><canvas class="rb-c" aria-hidden="true"></canvas><span class="rb-l" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15c3-7 5-8 5.5-6.5S6 16 8 16.5 13 7 14.500 8 11 15.500 13 16s3.500-3 7-5"/></svg>'+esc(p.rubText || 'Hier rubbeln')+'</span></div>'
          + '<button type="button" class="rb-o" data-act="rub" data-bid="'+b.id+'">Ohne Rubbeln aufdecken</button>' + (p.hint ? '<p class="fp-los-h">'+T(p.hint)+'</p>' : '');
        break;
      }
      h = '<div class="fp-los" style="--n:'+lc+'" role="group" aria-label="Glückslose">';
      for(var li = 0; li < lc; li++) h += '<button type="button" class="fp-tk" data-act="los" data-bid="'+b.id+'" data-i="'+li+'" style="--i:'+li+';--o:'+(li - (lc - 1) / 2)+'" aria-label="Los '+(li + 1)+' ziehen"><span class="in"><span class="bk"><i class="dots"></i>'+lq+'<b>Los</b></span><span class="fr w">'+lw+'<b>'+esc(p.winText || 'Gewinn!')+'</b></span><span class="fr l">'+ll+'<b>'+esc(p.loseText || 'Niete')+'</b></span></span></button>';
      h += '</div>' + (p.hint ? '<p class="fp-los-h">'+T(p.hint)+'</p>' : '');
      break;
    case 'coupon':
      /* Gutschein: Code aus dem Glückslos (oder Vorschau-Code), Gültigkeit ab heute */
      var cc = v || (ctx.edit || !ctx.live ? (p.prefix || 'CODE') + '-7K3F' : ''), cd = new Date(); cd.setDate(cd.getDate() + (+p.validDays || 30));
      h = '<div class="fp-cp"><div class="cp-top"><span class="cp-t">'+T(p.title || 'Gutschein')+'</span><b class="cp-v">'+esc(p.value || '15 %')+'</b><span class="cp-x">'+T(p.text || '')+'</span></div>'
        + '<div class="cp-cut" aria-hidden="true"></div><div class="cp-bot">'+(cc ? '<span class="cp-lb">Dein Code</span><button type="button" class="cp-code" data-act="copycode" data-code="'+esc(cc)+'" aria-label="Code '+esc(cc)+' kopieren"><span>'+esc(cc)+'</span><small data-cpok>Kopieren</small></button>' : '')
        + '<span class="cp-valid">Gültig bis '+fmtDate(cd.toISOString().slice(0, 10))+'</span>'+(p.hint ? '<span class="cp-h">'+T(p.hint)+'</span>' : '')+'</div></div>';
      break;
    case 'countdown':
      var end = ctx.startedAt ? ctx.startedAt + (+p.minutes||15)*60000 : Date.now() + (+p.minutes||15)*60000;
      var left = Math.max(0, end - Date.now()), mm = Math.floor(left/60000), ss = Math.floor(left%60000/1000);
      h = (p.label ? '<p class="fp-txt" style="margin-bottom:10px">'+T(p.label)+'</p>' : '') + '<div class="fp-cd" data-cd="'+end+'"><div><b data-mm>'+String(mm).padStart(2,'0')+'</b><small>Min</small></div><div><b data-ss>'+String(ss).padStart(2,'0')+'</b><small>Sek</small></div></div>';
      break;
    case 'html':
      h = '<div class="fp-html">'+(p.code||'')+'</div>';
      break;
    default: h = '';
  }
  var t0 = (ctx.f && ctx.f.theme) || {}, cl0 = '';
  if(b.type === 'heading' || b.type === 'text') cl0 += ' hl-' + (p.hl || t0.hlStyle || 'swoosh');
  if(b.type === 'box') cl0 += ' fp-box bx-' + esc(p.bxStyle || 'card');
  if(hv0(p.oIconC)) cl0 += ' oic-c';
  var st = 'text-align:'+(p.align||'left')+';margin-top:'+(+p.mt||0)+'px;margin-bottom:'+(p.mb!=null&&p.mb!==''?+p.mb+'px':'var(--bk,16px)')+';';
  if(p.hlColor && /^(?:#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|rgba?\([\d.,%\s]+\))$/i.test(p.hlColor)) st += '--hl-ink:'+p.hlColor+';';
  if(p.ff) st += '--ff:'+FP.fontStack(p.ff)+';--hf:'+FP.fontStack(p.ff)+';font-family:var(--ff);';
  if(p.fw) st += '--hw:'+p.fw+';--tw:'+p.fw+';--bw:'+p.fw+';font-weight:'+p.fw+';';
  if(p.scale && +p.scale !== 100) st += '--sc:'+((+t0.scale||100)/100*(+p.scale/100))+';';
  if(p.ls !== undefined && p.ls !== '' && p.ls !== null) st += '--hls:'+(p.ls/100)+'em;--bls:'+(p.ls/100)+'em;letter-spacing:'+(p.ls/100)+'em;';
  if(p.lh) st += '--lh:'+p.lh+';line-height:'+p.lh+';';
  if(p.tt) st += '--htt:'+p.tt+';--btt:'+p.tt+';text-transform:'+p.tt+';';
  if(p.it) st += 'font-style:italic;';
  /* Innere Gestaltung pro Element: überschreibt die Theme-Variablen nur für dieses Element */
  var hv = function(x){ return x != null && x !== ''; };
  if(hv(p.iAcc)) st += '--p:'+esc(p.iAcc)+';';
  if(hv(p.iAccText)) st += '--pt:'+esc(p.iAccText)+';';
  if(hv(p.iSurf)){ st += '--sf:'+esc(p.iSurf)+';--tile:'+esc(p.iSurf)+';--tile-on:color-mix(in srgb,var(--p) 16%,'+esc(p.iSurf)+');'; cl0 += ' ix-surf'; }
  if(hv(p.iMut)) st += '--mt:'+esc(p.iMut)+';';
  if(hv(p.iRad)){ st += '--r:'+(+p.iRad)+'px;'; cl0 += ' ix-rad'; }
  if(hv(p.iLine) || hv(p.iBw)){ st += (hv(p.iLine) ? '--iline:'+esc(p.iLine)+';' : '') + (hv(p.iBw) ? '--ibw:'+(+p.iBw)+'px;' : ''); cl0 += ' ix-line'; }
  if(p.iShd) cl0 += ' ix-sh-'+esc(p.iShd);
  if(p.iShd === 'custom') st += '--ishd:'+(+p.iShdX||0)+'px '+(hv(p.iShdY)?+p.iShdY:6)+'px '+(hv(p.iShdB)?+p.iShdB:18)+'px '+(+p.iShdS||0)+'px '+esc(p.iShdC||'rgba(0,0,0,.18)')+';';
  if(p.inStyle) cl0 += ' ins-'+esc(p.inStyle);
  if(hv(p.iGap)){ st += '--igap:'+(+p.iGap)+'px;'; cl0 += ' ix-gap'; }
  if(hv(p.inBg)){ st += '--inbg:'+esc(p.inBg)+';'; cl0 += ' ix-inbg'; }
  if(hv(p.lblColor)) st += '--lc:'+esc(p.lblColor)+';';
  if(hv(p.starColor)) st += '--star:'+esc(p.starColor)+';';
  if(hv(p.oIconC)) st += '--oic:'+esc(p.oIconC)+';';
  if(hv(p.liColor)) st += '--lic:'+esc(p.liColor)+';';
  if(p.oCheck === false) cl0 += ' nochk';
  if(p.oIcon) cl0 += ' oic-'+esc(p.oIcon);
  if(p.liStyle) cl0 += ' li-'+esc(p.liStyle);
  if(p.liGap === 'tight' || p.liGap === 'wide') cl0 += ' lg-'+p.liGap;
  if(p.liAlign === 'center') cl0 += ' la-c'; else if(p.liAlign === 'narrow') cl0 += ' la-n';
  if(p.liJust) cl0 += ' lj';
  if(p.color && b.type !== 'heading' && b.type !== 'text'){ st += '--tx:'+p.color+';--mt:'+p.color+';color:'+p.color+';--uc:'+p.color+';'; cl0 += ' uc'; } /* --uc: auch Elemente, die ihre Schriftfarbe sonst aus der Markenfarbe nehmen (Badge, Button) */
  /* Buttons haben eigene Farbe, Rahmen und Schatten. Eine Fläche dahinter (z. B. aus übernommenem Stil) lag als Kasten hinter dem gerundeten Button – darum hier ignorieren */
  var nobox = b.type === 'button';
  var boxed = !nobox && (p.bgc || +p.bwid || p.shd);
  if(p.bgc && !nobox) st += 'background:'+p.bgc+';';
  if(+p.pad) st += 'padding:'+p.pad+'px;';
  st += FP.padSides(p, ['padT','padR','padB','padL']);
  if(!nobox && (boxed || (p.brad !== undefined && p.brad !== ''))) st += 'border-radius:'+(p.brad !== undefined && p.brad !== '' ? p.brad+'px' : 'var(--r)')+';';
  if(+p.bwid && !nobox) st += 'border:'+p.bwid+'px solid '+(p.bc||'color-mix(in srgb,var(--tx) 14%,transparent)')+';';
  if(p.shd && !nobox) st += 'box-shadow:'+({sm:'0 1px 3px rgba(0,0,0,.08)',md:'0 8px 24px -8px rgba(0,0,0,.18)',lg:'0 20px 50px -14px rgba(0,0,0,.3)'}[p.shd]||'none')+';';
  if(ctx.chat){ if(FP.CHAT_BOT[b.type]){ cl0 += ' bot'; st += '--d:'+(ctx.chat.i++)+';'; } else cl0 += ' ans'; }
  var cl = 'fp-b'+cl0+(p.bleed && (b.type==='image'||b.type==='compare'||b.type==='video') ? ' bleed' : '')+(b.type==='cover' ? ' fp-cvw' : '')+(err?' fp-err':'')+(b.type==='summary'&&p.sticky&&!ctx.edit?' fp-stk':'')+(p.half?' half':'')+(p.vis&&p.vis!=='all'?' fp-vis-'+p.vis:'');
  if(p.anim && p.anim !== 'none' && !ctx.edit && !ctx.noAnim){ cl += ' fp-ea-'+p.anim; if(+p.delay) st += 'animation-delay:'+p.delay+'ms;'; }
  return '<div class="'+cl+'" data-bid="'+b.id+'" data-type="'+b.type+'" style="'+st+'"'+(ctx.edit && b.type !== 'arrow' ?' draggable="true"':'')+'>'+h+(err?'<div class="fp-errmsg">'+esc(err)+'</div>':'')+'</div>';
};

/* Innenabstand pro Seite: nur gesetzte Werte überschreiben den Standard (leer = Theme bzw. „alle Seiten“) */
FP.padSides = function(p, keys){ var out = '', side = ['top','right','bottom','left']; keys.forEach(function(k, i){ var v = p[k]; if(v !== undefined && v !== null && v !== '' && isFinite(+v)) out += 'padding-'+side[i]+':'+Math.max(0, +v)+'px;'; }); return out; };

/* Chat-Modus: diese Elemente erscheinen als Nachricht des Betriebs, alles andere als Antwortbereich */
FP.CHAT_BOT = {heading:1, text:1, badge:1, image:1, video:1, list:1};
FP.chatIni = function(n){ return String(n || 'Team').trim().split(/\s+/).map(function(w){ return w[0]; }).join('').slice(0, 2).toUpperCase(); };

/* Ende-Seiten: die letzte Seite und alle als „Ende“ markierten (z. B. verschiedene Danke-Seiten je nach Antwort).
   Sie liegen gesammelt am Schluss; endStart ist die erste davon (für Fortschritt und Schrittzahl). */
FP.isEnd = function(f, i){ var ps = f.pages || []; return i === ps.length - 1 || !!(ps[i] && ps[i].end); };
FP.endStart = function(f){ var ps = f.pages || [], i = ps.length - 1; while(i > 0 && ps[i - 1].end) i--; return Math.max(0, i); };
FP.hasButton = function(page){ return (page.blocks||[]).some(function(b){ return b.type==='button' || b.type==='loader' || (b.type==='choice' && b.props.autoNext && !b.props.multi) || (b.type==='rating' && b.props.autoNext) || (b.type==='slides' && (b.props.items || []).some(function(x){ return x && x.btn; })) || (b.type==='cover' && (b.props.b1 == null || String(b.props.b1).trim() || String(b.props.b2 || '').trim())); }); };

/* ---------- Lebendige Szene: ein gerendertes Diorama, das über alle Seiten stehen bleibt und auf Antworten reagiert ----------
   f.settings.scene = {id:'solar', roof, use, batt, car (Schlüssel der Fragen), per (kWh je Modul)}; je Seite page.sc (Zustand, siehe FP.scState).
   Welche Antwort was auslöst, steht an der Option: o.sc = 'sattel' | 'pult' | 'flach' | 'ja'.
   Bilder: assets/scenes/solar (Quelle und Ablauf: src/scenes/solar). Alles liegt deckungsgleich in einer Leinwand von W x H,
   deshalb lassen sich Licht, Speicher und Auto einzeln ein- und ausblenden. */
FP.SC = {solar:{W:1200, H:984, max:20, dir:'/assets/scenes/solar/', pts:{"box":{"bd":[727,418,127,247],"bn":[726,417,123,247],"cd":[529,0,671,857],"cn":[514,0,686,936],"cl":[54,22,1091,845],"nb-sattel-0":[150,101,439,501],"nb-sattel-1":[187,109,413,445],"nb-sattel-2":[187,109,412,487],"nb-sattel-3":[187,101,374,652],"nb-pult-0":[150,37,427,565],"nb-pult-1":[187,37,387,513],"nb-pult-2":[187,37,387,559],"nb-pult-3":[187,37,391,717],"nb-flach-0":[151,113,402,448],"nb-flach-1":[209,113,359,437],"nb-flach-2":[209,100,361,499],"nb-flach-3":[204,108,346,663],"t1":[458,527,229,222],"t2":[458,527,229,222],"t3":[458,527,229,222],"t4":[458,527,229,222],"wd":[786,491,137,156],"wn":[786,491,137,205],"p0-0":[395,526,256,209],"p0-1":[395,526,217,161],"p1-0":[424,567,203,188],"p1-1":[424,567,202,152],"p2-0":[363,611,240,160],"p2-1":[363,611,148,111],"p3-0":[414,662,173,127],"p3-1":[414,662,123,95],"p4-0":[318,559,308,187],"p4-1":[318,559,171,128],"hund-0":[272,621,180,128],"hund-1":[273,621,104,99],"g0-0":[221,394,414,370],"g0-1":[221,394,579,366],"g1-0":[231,398,385,210],"g1-1":[231,398,561,350],"g2-0":[228,345,351,419],"g2-1":[228,345,609,405]},"move":[-258,133],"flow":{"sattel":[[614,491],[763,368],[777,546]],"pult":[[667,446],[763,389],[777,546]],"flach":[[627,411],[763,411],[777,546]],"wb":[[777,631],[765,625],[694,662],[696,606]],"wp":[[777,631],[790,640],[806,618]]},"cable":"M696 606C702 699 666 733 700 674","fan":[826,533,80,104],"key":[150,309,60,10]}}};
FP.SC_STATES = [['','Keine Szene'],['start','Start (alles in Betrieb)'],['home','Haustyp'],['own','Schlüssel und Haustür'],['roof','Dachform'],['use','Verbrauch und Sonne'],['batt','Abend, Speicher'],['car','Abend, E-Auto und Wärmepumpe'],['when','Morgen, Gerüst und Montage'],['calc','Fertige Anlage am Tag'],['night','Abend, ruhig (klein)'],['end','Neuer Morgen']];
FP.scUrl = function(id, n){ if(FP.SC[id].share && /^(sh|shn|ray|w1h|w2h)$/.test(n)) id = FP.SC[id].share; var h = typeof location === 'undefined' ? '' : location.hostname; return (/(^|\.)taptell\.de$|^localhost$|^127\.|^$/.test(h) && !(typeof location !== 'undefined' && location.protocol === 'file:') ? '' : 'https://taptell.de') + FP.SC[id].dir + n + '.webp'; };
FP.scOn = function(f, idx){ var s = (f.settings || {}).scene, pg = (f.pages || [])[idx]; return !!(s && FP.SC[s.id] && pg && pg.sc && !(f.theme || {}).chat && !FP.isDlg(f)); };
/* Schnellwahl am Regler: „1=2000, 2=2800“; markiert ist die letzte erreichte Stufe */
FP.marks = function(p){ return String(p.marks || '').split(',').map(function(x){ var q = x.split('='); return {l:(q[0] || '').trim(), v:parseFloat(q[1])}; }).filter(function(x){ return x.l && !isNaN(x.v); }); };
FP.markAt = function(mk, v){ var r = 0; mk.forEach(function(x, i){ if(v >= x.v) r = i; }); return r; };
FP.scStates = function(f){ var s = (f.settings || {}).scene; return s && FP.SC[s.id] && FP.SC[s.id].states || FP.SC_STATES; };
FP.scCount = function(f, v){ var s = f.settings.scene; return Math.max(1, Math.min(FP.SC[s.id].max, Math.round((+v || 0) / (+s.per || 400)))); };
/* Zustand aus Seite und Antworten. h Haustyp, roof Dach, p Module, n Abend, b Speicher, l Licht, c Auto, w Wärmepumpe, y Schlüssel ('a' schwebt, 'in' sperrt auf, 'weg'),
   d Haustür offen, m Bewohner, g Gerüst (Lagen), z Module auf Mehrfamilienhaus und Halle */
FP.scState = function(f, idx, a){
  var s = f.settings.scene, k = f.pages[idx].sc, all = FP.allBlocks(f); a = a || {};
  function by(key){ return all.filter(function(b){ return key && keyOf(b) === key; })[0]; }
  function pick(key){ var b = by(key), v = a[key]; if(!b || v == null) return ''; var o = (b.props.options || []).filter(function(x){ return [].concat(v).indexOf(x.id) >= 0; })[0]; return o ? o.sc || 'x' : ''; }
  if(FP.SC[s.id].state) return FP.SC[s.id].state(k, {pick:pick, all:function(key){ var b = by(key), v = [].concat(a[key] == null ? [] : a[key]); return b ? (b.props.options || []).filter(function(x){ return v.indexOf(x.id) >= 0; }).map(function(x){ return x.sc; }) : []; }, num:function(key){ var b = by(key); return +(a[key] != null ? a[key] : b ? (b.props.def != null ? b.props.def : b.props.min) : 0) || 0; }}, s);
  var ub = by(s.use), u = a[s.use] != null ? a[s.use] : ub ? (ub.props.def != null ? ub.props.def : ub.props.min) : 4400, r = pick(s.roof), h = pick(s.home), e = pick(s.car), plus = s.plus || {}, late = /^(car|when|calc|night|end)$/.test(k);
  var car = /^(ja|auto|beide)$/.test(e), wp = /^(wp|beide)$/.test(e), big = h === 'mfh' || h === 'halle';
  var m = FP.scCount(f, +u + (late && !big ? (car ? +plus.auto || 0 : 0) + (wp ? +plus.wp || 0 : 0) : 0));
  var o = {k:k, h:/^(dhh|mfh|halle)$/.test(h) ? h : 'efh', roof:/^(sattel|pult|flach)$/.test(r) ? r : 'sattel', p:m, n:0, b:0, l:0, c:0, w:0, y:'', d:0, m:0, g:0, z:0};
  if(k === 'start'){ o.h = 'efh'; o.roof = 'sattel'; o.p = 17; o.b = o.c = 1; return o; }
  if(k === 'home'){ o.roof = 'sattel'; o.p = 0; return o; }
  if(k === 'own'){ var w = pick(s.own); o.roof = 'sattel'; o.p = 0; o.y = w === 'ja' ? 'in' : w ? 'weg' : 'a'; o.d = w === 'ja' ? 1 : 0; return o; }
  if(k === 'roof'){ o.p = 0; return o; }
  if(big){ var t = pick(s.when); o.p = m; o.z = k === 'when' && !t ? 0 : 1; if(k === 'night' || k === 'batt' || k === 'car') o.n = 1; return o; }
  if(k === 'use'){ if(s.people) o.m = [0, 2800, 3600, 4400, 5400, 6600].filter(function(x){ return +u >= x; }).length; return o; }
  o.b = pick(s.batt) === 'ja' ? 1 : 0; if(k !== 'batt'){ o.c = car ? 1 : 0; o.w = wp ? 1 : 0; }
  if(k === 'when'){ var q = pick(s.when); o.g = q === 'bald' || q === 'spaeter' ? 3 : 0; if(!q || q === 'spaeter') o.p = 0; return o; }
  if(k === 'end' || k === 'calc') return o;
  o.n = 1; o.l = o.b; return o;
};
/* Schätzung aus der Szene für Ergebnis und Anfrage: Module, Ertrag, Leistung. Bei Mehrfamilienhaus und Gewerbe bewusst keine Zahl */
FP.scCalc = function(f, a){
  var s = (f.settings || {}).scene; if(!s || !FP.SC[s.id] || !a || a[s.use] == null) return null;
  if(FP.SC[s.id].calc) return FP.SC[s.id].calc(+a[s.use] || 0);
  var o = FP.scState({settings:f.settings, pages:[{sc:'calc', blocks:FP.allBlocks(f)}]}, 0, a); if(o.h === 'mfh' || o.h === 'halle') return null;
  var nf = function(x, d){ return x.toLocaleString('de-DE', {maximumFractionDigits:d || 0}); };
  return {n:o.p, module:String(o.p), ertrag:nf(o.p * (+s.per || 400)), kwp:nf(Math.round(o.p * (+s.watt || 440) / 500) / 2, 1)};
};
/* Kamera je Zustand: Maßstab und Blickpunkt (Anteil von Breite und Höhe) */
FP.SC_CAM = {start:[1,.5,.5], home:[1,.5,.5], own:[1.3,.47,.57], when:[1.06,.48,.5], calc:[1,.5,.5], roof:[1.03,.5,.51], use:[1,.5,.5], batt:[1.34,.58,.5], car:[1.16,.55,.58], night:[1,.5,.5], end:[1,.5,.5], tbo:[1,.5,.5], tgr:[1.1,.47,.52], tma:[1.22,.46,.56], tda:[1.12,.49,.49], tex:[1.14,.47,.52], tmo:[1.12,.53,.55], twa:[1,.5,.5], wst:[1,.5,.5], wli:[1.04,.49,.5], wau:[1.42,.55,.6], wja:[1.6,.44,.46], wfa:[1.16,.57,.57], wte:[1.85,.27,.42], wpr:[1.5,.44,.55], wko:[1.7,.43,.54], wen:[1.06,.49,.5]};
FP.scCam = function(k){ var c = FP.SC_CAM[k] || FP.SC_CAM.start; return 'translate('+((.5 - c[1]) * c[0] * 100).toFixed(2)+'%,'+((.5 - c[2]) * c[0] * 100).toFixed(2)+'%) scale('+c[0]+')'; };
/* Himmel, Sonne, Mond und Wolken zu Sonnenstand s (0 früh, 1 volle Sonne) und Abend n; gilt für Standbild und laufende Szene */
FP.scAir = function(s, n){
  var d = 1 - n, W = 'translate(', x = function(v, k){ return v.toFixed(k == null ? 3 : k); }, ca = x((.96 - s * .5) * (1 - n * .86));
  return {sky:[x(d), x(d * Math.min(1, s * 1.25)), x(n)], warm:x(1 - s, 2), rays:x(Math.max(0, s - .12) * .95), glow:x(s * s * .8 * d),
    sun:[W + x(s * 34, 1) + '%,' + x(150 * n - s * 118, 1) + '%) scale(' + x(.82 + s * .42) + ')', x(Math.max(0, 1 - n * 1.5))],
    moon:[W + '0,' + x((1 - n) * 90, 1) + '%)', x(Math.max(0, n * 1.6 - .6))],
    w1:[W + x(-s * 46, 1) + '%,' + x(-s * 14, 1) + '%)', ca], w2:[W + x(s * 52, 1) + '%,' + x(-s * 10, 1) + '%)', ca]};
};
FP.scSun = function(o){ return o.su != null ? o.su : o.k === 'roof' ? .04 : /^(home|own)$/.test(o.k) ? (o.d ? .14 : .02) : /^(end|calc)$/.test(o.k) ? Math.max(.6, o.p / 20) : /^(mfh|halle)$/.test(o.h) ? (o.z ? .8 : .1) : o.p / 20; };
FP.scTop = function(o){ return o.cl ? '' : o.n ? '#0f1533' : FP.scSun(o) < .3 ? '#b9cef5' : '#97ccff'; };
/* Strom: vier Lichtpunkte je Leitung laufen als reine Verschiebung, das übernimmt die Grafikkarte */
FP.scFlow = function(id){
  var S = FP.SC[id], P = S.pts || {}, L = {}, css = '', html = ''; if(!P.flow) return ''; if(S.fl) return S.fl;
  ['sattel','pult','flach'].forEach(function(k){ L[k] = P.flow[k]; }); L.wb = P.flow.wb; if(P.flow.wp) L.wp = P.flow.wp;
  var c = (P.cable || '').match(/[\d.]+/g); if(c){ c = c.map(Number); L.kb = []; for(var i = 0; i <= 12; i++){ var t = i / 12, u = 1 - t, q = function(j){ return u*u*u*c[j] + 3*u*u*t*c[j+2] + 3*u*t*t*c[j+4] + t*t*t*c[j+6]; }; L.kb.push([q(0), q(1)]); } }
  Object.keys(L).forEach(function(k){
    var a = L[k], d = [0], n; if(!a) return; for(n = 1; n < a.length; n++) d[n] = d[n-1] + Math.hypot(a[n][0] - a[n-1][0], a[n][1] - a[n-1][1]);
    css += '@keyframes scf-'+k+'{'+a.map(function(p, j){ return (d[j] / d[a.length-1] * 100).toFixed(2)+'%{transform:translate('+(p[0] / S.W * 100).toFixed(3)+'%,'+(p[1] / S.H * 100).toFixed(3)+'%)}'; }).join('')+'}';
    html += '<span class="fl '+(k === 'wb' ? 'f2' : k === 'kb' ? 'f3' : k === 'wp' ? 'f4' : 'f1 '+k)+'">'+(k === 'wp' ? [0,2] : [0,1,2,3]).map(function(j){ return '<i style="animation-name:scf-'+k+';animation-delay:-'+(j * 1.5)+'s"></i>'; }).join('')+'</span>';
  });
  return S.fl = '<style>'+css+'</style><div class="sc-f">'+html+'</div>';
};
FP.scHtml = function(f, idx, ctx){
  if(!FP.scOn(f, idx)) return '';
  var id = f.settings.scene.id, S = FP.SC[id], P = S.pts || {}, o = FP.scState(f, idx, ctx.answers), still = {start:'s-start', roof:'s-roof', use:'s-use', batt:'s-batt', car:'s-car', night:'s-night', end:'s-start', home:'s-roof', own:'s-roof', when:'s-roof', calc:'s-start'}[o.k]; if(S.still) still = S.still(o); if(o.h === 'mfh' || o.h === 'halle') still = 'h-'+o.h+(o.n ? '-n' : o.z ? '-1' : '-0');
  if(S.clean) return '<div class="sc-sky" data-scsky hidden></div><div class="fp-sc cl'+(o.k === 'wko' ? ' sm' : o.k === 'wst' || o.k === 'wen' ? '' : ' md')+'" data-sc="'+id+'" aria-hidden="true"><div class="sc-v" style="transform:'+FP.scCam(o.k)+'"><img class="sc-i" alt="" width="'+S.W+'" height="'+S.H+'" src="'+esc(FP.scUrl(id, still))+'"'+(idx === 0 ? ' fetchpriority="high"' : '')+' decoding="async">'+(ctx.edit || ctx.noAnim ? '' : '<canvas class="sc-c" width="'+Math.round(S.W * S.q)+'" height="'+Math.round(S.H * S.q)+'"></canvas><div class="sc-ls"></div>')+'</div></div>';
  /* Im Funnel zeichnet die Leinwand; das Standbild ist nur der erste sichtbare Moment. Editor und Vorschau bleiben beim Standbild. */
  var d = P.cable || '', star = ['','',''], pic = function(c, n, a){ return '<img class="'+c+'" alt="" src="'+esc(FP.scUrl(id, n))+'" decoding="async"'+(a || '')+'>'; };
  for(var i = 0; i < 26; i++){ var x = (i * 61.8) % 100, y = (i * 37.3) % 33; star[i % 3] += '<i style="left:'+x.toFixed(1)+'%;top:'+y.toFixed(1)+'svh;--z:'+(i % 5 === 0 ? 3 : i % 2 ? 1.5 : 2)+'px"></i>'; }
  var A = FP.scAir(FP.scSun(o), o.n), st = function(x){ return ' style="transform:'+x[0]+';opacity:'+x[1]+'"'; }, op = function(x){ return ' style="opacity:'+x+'"'; };
  return '<div class="sc-sky" data-scsky aria-hidden="true"><i class="a"'+op(A.sky[0])+'></i><i class="b"'+op(A.sky[1])+'></i><i class="c"'+op(A.sky[2])+'>'+star.map(function(x){ return '<b>'+x+'</b>'; }).join('')+'</i></div>'
    + '<div class="fp-sc'+(o.k === 'night' ? ' sm' : '')+(o.b && !o.n && o.p ? ' e1' : '')+(o.b && o.c ? ' e2' : '')+(o.c ? ' cbl e3' : '')+(o.w ? ' e4' : '')+(o.n ? ' nt' : '')+'" data-roof="'+o.roof+'" data-sc="'+id+'" aria-hidden="true"><div class="sc-v" style="transform:'+FP.scCam(o.k)+'">'
    + '<div class="sc-sun" style="transform:'+A.sun[0]+';opacity:'+A.sun[1]+'"><i class="h"></i><i class="r"'+op(A.rays)+'>'+pic('', 'ray')+'</i><i class="d"></i><i class="d w"'+op(A.warm)+'></i></div><div class="sc-moon"'+st(A.moon)+'></div>'
    + pic('sc-sh', 'sh')+pic('sc-sh n', 'shn')
    + '<img class="sc-i" alt="" width="'+S.W+'" height="'+S.H+'" src="'+esc(FP.scUrl(id, still))+'"'+(idx === 0 ? ' fetchpriority="high"' : '')+' decoding="async">'
    + (ctx.edit || ctx.noAnim ? '' : '<canvas class="sc-c" width="'+S.W+'" height="'+S.H+'"></canvas>')
    + (d ? '<svg class="sc-k" viewBox="0 0 '+S.W+' '+S.H+'" fill="none"><path class="cb" pathLength="100" d="'+d+'"/></svg>' : '')+FP.scFlow(id)
    + pic('sc-w w1', 'w1h', st(A.w1))+pic('sc-w w2', 'w2h', st(A.w2))
    + (P.fan ? '<div class="sc-fan" style="left:'+(P.fan[0] / S.W * 100).toFixed(3)+'%;top:'+(P.fan[1] / S.H * 100).toFixed(3)+'%;width:'+(P.fan[2] / S.W * 100).toFixed(3)+'%;height:'+(P.fan[3] / S.H * 100).toFixed(3)+'%">'+(ctx.edit || ctx.noAnim ? '' : pic('fd', 'fd')+pic('fn', 'fn'))+'</div>' : '')
    + (P.key && !ctx.edit ? '<div class="sc-key'+(o.y === 'a' && !ctx.noAnim ? ' pre' : o.y ? ' '+o.y : '')+'"><i></i><canvas width="'+P.key[0]+'" height="'+P.key[1]+'"></canvas></div>' : '')
    + '<div class="sc-gl"'+op(A.glow)+'></div></div>'
    + (o.q != null || o.k === 'use' || (o.k === 'car' && o.h !== 'mfh' && o.h !== 'halle') ? '<div class="sc-chip"><b data-scn>'+(o.q != null ? o.q : o.p)+'</b><span>'+esc(f.settings.scene.chip || 'Module')+'</span></div>' : '')+'</div>';
};
/* Bilder in einem Nebenprozess laden und entpacken: Beim Zeichnen liegt alles fertig bereit, die Bewegung stockt nicht. Klappt das nicht, normales Bild. */
FP.bmp = function(u, done, fail){
  var B = FP.bmp, abs = new URL(u, location.href).href;
  function plain(){ var x = new Image(); x.decoding = 'async'; x.onload = function(){ (x.decode ? x.decode() : Promise.resolve()).catch(function(){}).then(function(){ done(x); }); }; x.onerror = fail; x.src = u; }
  if(B.w === undefined){
    B.w = null; B.q = {}; B.n = 0;
    try{ if(window.Worker && window.createImageBitmap && location.protocol !== 'file:'){
      B.w = new Worker(URL.createObjectURL(new Blob(['var q=[],a=0;function go(){while(a<2&&q.length){a++;one(q.shift())}}function one(d){fetch(d.u).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(createImageBitmap).then(function(b){postMessage({i:d.i,b:b},[b])},function(){postMessage({i:d.i})}).then(function(){a--;go()})}onmessage=function(e){q[e.data.h?"unshift":"push"](e.data);go()}'], {type:'text/javascript'})));
      B.w.onmessage = function(e){ var c = B.q[e.data.i]; delete B.q[e.data.i]; if(c) e.data.b ? c.ok(e.data.b) : c.no(); };
      B.w.onerror = function(){ var q = B.q; B.w = null; B.q = {}; Object.keys(q).forEach(function(k){ q[k].no(); }); };
    } }catch(e){ B.w = null; }
  }
  if(!B.w) return plain();
  B.q[++B.n] = {ok:done, no:plain}; B.w.postMessage({i:B.n, u:abs, h:!/\/ld-/.test(u)});
};
/* Himmel, Sonne, Wolken der laufenden Szene: nur transform und opacity */
FP.scSky = function(sky, el){
  var q = function(x){ return el.querySelector(x); }, sun = q('.sc-sun'), moon = q('.sc-moon'), rays = q('.r'), warm = q('.d.w'), gl = q('.sc-gl'), w1 = q('.w1'), w2 = q('.w2'), sk = [].slice.call(sky.querySelectorAll('.sc-sky > i, :scope > i'));
  var fade = function(e, o){ if(e._o === o) return; e._o = o; e.style.opacity = o; e.style.visibility = +o < .004 ? 'hidden' : ''; }, put = function(e, x){ if(e._t !== x[0]) e.style.transform = e._t = x[0]; fade(e, x[1]); };
  return function(s, n){ var a = FP.scAir(s, n); a.sky.forEach(function(o, i){ if(sk[i]) fade(sk[i], o); }); fade(warm, a.warm); fade(rays, a.rays); fade(gl, a.glow); put(sun, a.sun); put(moon, a.moon); put(w1, a.w1); put(w2, a.w2); };
};
/* Laufende Szene: alle Werte gleiten zu ihrem Ziel und lassen sich jederzeit umlenken */
FP.scene = function(sky, el, f, opts){
  if(FP.SC[f.settings.scene.id].run) return FP.SC[f.settings.scene.id].run(sky, el, f);
  var id = f.settings.scene.id, S = FP.SC[id], P = S.pts || {}, cv = el.querySelector('canvas'), g = cv && cv.getContext('2d'), view = el.querySelector('.sc-v'), im = {}, raf = 0, last = 0, T = null, tm = [], ready = false, old = null, oa = 0, hiT = 0, ident = '', nc = '', keyC = el.querySelector('.sc-key canvas'), keyG = keyC && keyC.getContext('2d'), kr = 0, ka = 0, kv = 0, kl = 0, kf = -1, seq = '', use = 0, dead = false, dirty = true, drawn = '';
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var v = {p:0, n:0, b:0, l0:0, l1:0, l2:0, c:0, s:0, w:0, d:0, m:0, g:0, z:0, nb:0}, to = {}, TAU = {p:.13, n:.30, b:.16, l0:.16, l1:.16, l2:.16, c:.42, s:.4, w:.2, d:.24, m:.22, g:.42, z:.35, nb:.2};
  /* im[n] = {ok, pic, t}: große Bilder bleiben nur, solange sie gebraucht werden (je 5 MB Arbeitsspeicher) */
  function img(n){ var x = im[n]; if(x){ x.t = ++use; return x.ok ? x.pic : null; } x = im[n] = {t:++use}; FP.bmp(FP.scUrl(id, n), function(p){ if(dead){ if(p.close) p.close(); return; } x.pic = p; x.ok = true; trim(); dirty = true; kick(); }, function(){ delete im[n]; }); return null; }
  function trim(){ var k = Object.keys(im).filter(function(n){ return im[n].ok && /^[dnh]-/.test(n); }); if(k.length <= 9) return; k.sort(function(a, b){ return im[a].t - im[b].t; }).slice(0, k.length - 9).forEach(function(n){ if(im[n].pic.close) im[n].pic.close(); delete im[n]; }); }
  function two(i){ return (i < 10 ? '0' : '') + i; }
  function dn(i){ return 'd-' + T.roof + '-' + two(i); }
  function day(i){ var x = im[dn(i)]; if(!x || !x.ok) x = im['l' + dn(i)]; if(!x || !x.ok) return null; x.t = ++use; return x.pic; }
  /* Kleine Einzelbilder für die Fahrt des Reglers, erst wenn sie gebraucht werden */
  function preload(roof){ if(seq === roof) return; seq = roof; for(var i = 0; i <= S.max; i++) img('ld-' + roof + '-' + two(i)); }
  function near(x){ for(var d = 0; d <= S.max; d++){ if(day(x - d)) return x - d; if(day(x + d)) return x + d; } return -1; }
  function snap(){ if(!ready) return; old = old || document.createElement('canvas'); old.width = S.W; old.height = S.H; old.getContext('2d').drawImage(cv, 0, 0); oa = 1; }
  function layer(n, a, mode, dx, dy){ var x = a > .003 && img(n); if(!x) return; g.globalAlpha = Math.min(1, a); g.globalCompositeOperation = mode || 'source-over'; g.drawImage(x, dx || 0, dy || 0, S.W, S.H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  function patch(n, a, dx, dy, mode){ var x = a > .003 && img(n), r = P.box && P.box[n]; if(!x || !r) return; g.globalAlpha = Math.min(1, a); g.globalCompositeOperation = mode || 'source-over'; g.drawImage(x, r[0] + (dx || 0), r[1] + (dy || 0), r[2], r[3]); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  function draw(){
    if(!T || !g) return;
    /* Nur zeichnen, wenn sich am Haus etwas ändert; Himmel und Sonne laufen ohne die Leinwand */
    var now = T.h + T.roof + T.p + T.n + [v.p, v.n, v.b, v.l0, v.l1, v.l2, v.c, v.w, v.d, v.m, v.g, v.z, v.nb, oa].map(function(x){ return x.toFixed(3); }).join(); if(now === drawn && !dirty) return; drawn = now; dirty = false;
    var big = T.h === 'mfh' || T.h === 'halle', i = Math.floor(v.p + 1e-4), fr = v.p - i, a, b, nn, nx, id2 = big ? T.h : T.roof;
    if(big){ a = img('h-' + T.h + '-0'); b = null; nn = 'h-' + T.h + '-n'; nx = v.n > .003 || T.n ? img(nn) : null; if(!a && T.n && nx) v.n = 1; if(!a && !(v.n > .99 && nx)) return; }
    else {
      a = day(i); b = fr > .01 ? day(i + 1) : null; nn = 'n-' + T.roof + '-' + two(Math.max(5, Math.min(S.max, T.p))); nx = v.n > .003 || T.n ? img(nn) : null;
      /* Kommen abends Module dazu, bleibt das bisherige Bild stehen, bis das neue da ist */
      if(!nx && nc && nc.indexOf('n-' + T.roof) === 0 && im[nc] && im[nc].ok){ nn = nc; nx = img(nc); }
      if(!a && T.n && nx && near(i) < 0) v.n = 1; /* direkt am Abend eingestiegen: kein Tagbild nötig */
      if(!a && !(v.n > .99 && nx)){ var q = near(i); if(q < 0){ img(dn(Math.round(to.p))); return; } a = day(q); b = null; }
    }
    if(T.n && !nx) v.n = Math.min(v.n, .001); /* Abendbild lädt noch: Tag stehen lassen */
    if(ident && ident !== id2){ snap(); pop(); } ident = id2;
    if(nx){ if(nc && nc !== nn && v.n > .9) snap(); nc = nn; }
    g.clearRect(0, 0, S.W, S.H);
    if(a && (v.n < .995 || !nx)){ g.drawImage(a, 0, 0, S.W, S.H); if(b){ g.globalAlpha = fr; g.drawImage(b, 0, 0, S.W, S.H); g.globalAlpha = 1; } }
    if(big){ layer('h-' + T.h + '-l', v.d * (1 - v.z), 'lighter'); layer('h-' + T.h + '-1', v.z * (v.n > .995 ? 0 : 1)); if(nx) layer(nn, v.n); fin(); return; }
    /* Haustür: vier Stellungen */
    if(v.d > .01){ var dv = v.d * 4, d0 = Math.min(4, Math.floor(dv + 1e-3)); if(d0) patch('t' + d0, 1); if(d0 < 4) patch('t' + (d0 + 1), dv - d0); }
    if(nx) layer(nn, v.n);
    /* Nachbarhaus fährt von links an, sein Licht folgt der Sonne */
    if(v.nb > .003){ var nk = 'nb-' + T.roof + '-', nl = v.p / 10, n0 = Math.min(2, Math.floor(nl + 1e-3)), ox = -64 * (1 - v.nb), oy = -37 * (1 - v.nb), na = Math.min(1, v.nb * 1.5);
      if(v.n < .995){ patch(nk + n0, na, ox, oy); if(n0 < 2) patch(nk + (n0 + 1), na * (nl - n0), ox, oy); } patch(nk + 3, na * v.n, ox, oy); }
    /* Bewohner kommen einer nach dem anderen dazu, von hinten nach vorn gezeichnet */
    if(v.m > .003) [0, 4, 5, 1, 2, 3].forEach(function(j){ var e = Math.max(0, Math.min(1, v.m - j)), nm = j === 5 ? 'hund' : 'p' + j, y = -30 * (1 - e), a = Math.min(1, e * 2) * (1 - v.n); patch(nm + '-0', a, 0, y); patch(nm + '-1', a * Math.min(1, v.p / 16), 0, y); });
    var dy = -26 * (1 - v.b);
    patch('bd', v.b * (1 - v.n), 0, dy); patch('bn', v.b * v.n, 0, dy);
    for(var j = 0; j < 3; j++) layer('l-' + T.roof + '-' + j, v['l' + j] * v.n, 'lighter');
    patch('wd', v.w * (1 - v.n), 0, -26 * (1 - v.w)); patch('wn', v.w * v.n, 0, -26 * (1 - v.w));
    /* Gerüst: Rahmen, Beläge, Geländer */
    if(v.g > .003) for(var gi = 0; gi < 3; gi++){ var ge = Math.max(0, Math.min(1, v.g - gi)), ga = Math.min(1, ge * 1.8) * (1 - v.n), gy = -46 * (1 - ge); patch('g' + gi + '-0', ga, 0, gy); patch('g' + gi + '-1', ga * Math.min(1, v.p / 16), 0, gy); }
    if(v.c > .002){ var e = 1 - v.c, m = P.move || [0, 0], ca = Math.min(1, v.c * 2.6);
      patch('cd', ca * (1 - v.n), m[0] * e, m[1] * e); patch('cn', ca * v.n, m[0] * e, m[1] * e); patch('cl', ca * v.n, m[0] * e, m[1] * e, 'lighter'); }
    fin();
  }
  function fin(){ if(oa > .004){ g.globalAlpha = oa; g.drawImage(old, 0, 0); g.globalAlpha = 1; } if(!ready){ ready = true; el.classList.add('on'); } }
  /* Haus- oder Dachwechsel: kurz einsinken und wieder hochkommen */
  function pop(){ if(view.animate && !RM && T) view.animate([{transform:FP.scCam(T.k)}, {transform:FP.scCam(T.k) + ' translateY(1.1%) scale(.985)', offset:.3}, {transform:FP.scCam(T.k)}], {duration:420, easing:'cubic-bezier(.23,1,.32,1)'}); }
  /* Schlüssel: eigene kleine Leinwand, dreht sich ruhig und beim Aufsperren schneller */
  function turn(t){
    kr = 0; if(!keyG || !T || (T.k !== 'own' && kv < .02)) return; var x = img('key'); if(!x){ kr = requestAnimationFrame(turn); return; }
    var dt = kl ? Math.min(.05, (t - kl) / 1000) : .016, K = P.key, goal = T.y === 'in' ? 1.5 : T.y === 'a' && T.k === 'own' ? .26 : 0; kl = t; kv += (goal - kv) * (1 - Math.exp(-dt / .25)); if(!RM) ka += kv * dt;
    var i = Math.floor(ka * K[2]) % K[2]; if(i !== kf){ kf = i; keyG.clearRect(0, 0, K[0], K[1]); keyG.drawImage(x, i % K[3] * K[0], Math.floor(i / K[3]) * K[1], K[0], K[1], 0, 0, K[0], K[1]); }
    if(T.y === 'a') key('a');
    if(goal || kv > .02) kr = requestAnimationFrame(turn); else kl = 0;
  }
  function key(c){ var e = keyC && keyC.parentNode, w = 'sc-key' + (c ? ' ' + c : ''); if(e && e.className !== w) e.className = w; }
  var skyFn = FP.scSky(sky, el), air = function(){ skyFn(v.s, v.n); };
  function kick(){ if(!raf){ last = 0; raf = requestAnimationFrame(tick); } }
  function tick(t){
    raf = 0; if(!T) return;
    var dt = last ? Math.min(.12, (t - last) / 1000) : .016, go = false; last = t;
    Object.keys(to).forEach(function(k){ var d = to[k] - v[k]; if(Math.abs(d) < .002 || RM){ v[k] = to[k]; return; } v[k] += d * (1 - Math.exp(-dt / TAU[k])); go = true; });
    if(oa > 0){ oa = RM ? Math.max(0, oa - dt / .25) : oa * Math.exp(-dt / .11); if(oa < .004) oa = 0; go = true; }
    draw(); air(); if(oa > .004 || !ready) go = go || oa > .004;
    if(go) raf = requestAnimationFrame(tick); else { last = 0; }
  }
  function later(fn, ms){ tm.push(setTimeout(fn, RM ? 0 : ms)); }
  function set(o, first){
    var was = T; tm.forEach(clearTimeout); tm = []; clearTimeout(hiT);
    if(was && RM) snap();
    T = o; var isNew = !was || was.k !== o.k;
    to.p = o.p; to.n = o.n; to.c = o.c; to.s = FP.scSun(o); to.m = o.m; to.z = o.z; to.nb = o.h === 'dhh' ? 1 : 0; to.d = o.d && was && !was.d ? to.d || 0 : o.d; to.w = o.w && was && !was.w ? 0 : o.w; to.g = o.g;
    TAU.m = was && was.m && o.m ? .16 : .3; TAU.g = o.g ? .42 : .16; TAU.d = o.d ? .24 : .12; var bigH = o.h === 'mfh' || o.h === 'halle';
    if(o.d && was && !was.d) later(function(){ to.d = 1; kick(); }, 520); /* erst der Schlüssel, dann die Tür */
    if(o.w && was && !was.w) later(function(){ to.w = 1; kick(); }, o.c && !was.c ? 420 : 0);
    TAU.c = o.c ? .42 : .14; /* wegfahren geht schnell, ankommen darf man sehen */
    TAU.p = was && was.k === 'use' && o.k === 'use' ? .09 : o.k === 'when' && o.p ? .75 : .42; TAU.s = was && was.k === 'use' && o.k === 'use' ? .14 : .5;
    /* Speicher: erst rastet das Gerät ein, dann geht Zimmer für Zimmer das Licht an */
    to.b = o.b; var lit = o.n && o.l;
    if(lit && !(was && was.l && was.n)){ [0, 2, 1].forEach(function(r, i){ later(function(){ to['l' + r] = 1; kick(); }, 260 + i * 170); }); }
    else { to.l0 = lit ? 1 : 0; to.l1 = lit ? 1 : 0; to.l2 = lit ? 1 : 0; }
    if(o.k === 'when' && o.g && o.p && was){ to.p = 0; later(function(){ to.p = o.p; kick(); }, 700); } /* Module folgen dem Gerüst */
    if(first){ Object.keys(to).forEach(function(k){ v[k] = to[k]; }); }
    if(isNew){ view.style.transform = FP.scCam(o.k); el.classList.toggle('sm', o.k === 'night'); }
    el.classList.toggle('nt', !!o.n); el.setAttribute('data-roof', o.roof); key(o.k === 'own' ? (o.y === 'a' && kf < 0 ? 'pre' : o.y) : ''); if(o.k === 'own' && !kr){ kl = 0; kr = requestAnimationFrame(turn); }
    el.classList.toggle('e1', !!(o.b && !o.n && o.p && !bigH)); el.classList.toggle('e4', !!(o.w && was && was.w)); if(o.w && !(was && was.w)) later(function(){ el.classList.add('e4'); }, was ? 1000 : 0); el.classList.toggle('e2', !!(o.b && o.c)); el.classList.toggle('e3', false); el.classList.toggle('cbl', false);
    if(o.c) later(function(){ el.classList.add('cbl'); later(function(){ el.classList.add('e3'); }, 420); }, was && was.c ? 0 : 1050);
    /* Haustyp, Tür, Bewohner, Gerüst: Bilder für diese und die nächste Frage */
    var need = function(l, ms){ later(function(){ l.forEach(img); }, ms); };
    if(o.k === 'start' && P.key) need(['d-sattel-00','h-mfh-0','h-halle-0','nb-sattel-0'], 900);
    if(o.k === 'home'){ need(['d-sattel-00','h-mfh-0','h-halle-0','nb-sattel-0'], 0); need(['key','t1','t2','t3','t4'], 500); if(bigH) need(['h-' + o.h + '-l'], 300); }
    if(o.k === 'own'){ need(bigH ? ['key','h-' + o.h + '-l'] : ['key','t1','t2','t3','t4'], 0); if(bigH) need(['h-' + o.h + '-1','h-' + o.h + '-n'], 600); }
    if(o.h === 'dhh' && P.key){ if(o.k === 'roof') need(['nb-sattel-0','nb-pult-0','nb-flach-0'], 0); if(!/^(home|own)$/.test(o.k)) need([0,1,2,3].map(function(j){ return 'nb-' + o.roof + '-' + j; }), o.n || o.k === 'use' ? 0 : 500); }
    if((o.k === 'roof' && f.settings.scene.people) || o.m) need([0,1,2,3,4].map(function(j){ return 'p' + j + '-0'; }).concat([0,1,2,3,4].map(function(j){ return 'p' + j + '-1'; }), ['hund-0','hund-1']), o.m ? 0 : 600);
    if(o.k === 'batt' || o.w) need(['wn','wd'], o.w ? 0 : 800);
    if((o.k === 'car' && P.key) || o.g){ need(['g0-0','g1-0','g2-0','g0-1','g1-1','g2-1'], o.g ? 0 : 700); }
    if((o.k === 'car' || o.k === 'when') && P.key && !bigH) preload(o.roof);
    if(bigH){ kick(); return; }
    if(o.k === 'roof') ['sattel','pult','flach'].forEach(function(r){ img('d-' + r + '-00'); });
    if(o.k === 'use') preload(o.roof);
    /* Schon während der Frage davor holen, was der nächste Schritt braucht */
    if(o.k === 'roof' && was) later(function(){ preload(o.roof); }, 700);
    if(o.k === 'use') later(function(){ ['bd','bn'].forEach(img); [0, 1, 2].forEach(function(j){ img('l-' + o.roof + '-' + j); }); }, 900);
    if(o.k === 'batt') later(function(){ ['cn','cl','cd'].forEach(img); }, 700);
    if(!o.n || !ready) hiT = setTimeout(function(){ if(T === o) img(dn(o.p)); }, first ? 0 : 160);
    if(o.k === 'use' || o.n) setTimeout(function(){ if(T === o) img('n-' + o.roof + '-' + two(Math.max(5, o.p))); }, o.n ? 0 : 500);
    if(o.k === 'batt'){ img('bn'); [0, 1, 2].forEach(function(j){ img('l-' + o.roof + '-' + j); }); }
    if(o.k === 'car'){ img('cn'); img('cl'); }
    if(o.k === 'end' || o.k === 'start'){ img('bd'); img('cd'); }
    kick();
  }
  air();
  return {el:el, sky:sky, set:set, get:function(){ return T; }, stop:function(){ cancelAnimationFrame(raf); cancelAnimationFrame(kr); tm.forEach(clearTimeout); T = null; dead = true; Object.keys(im).forEach(function(n){ var p = im[n].pic; if(p && p.close) p.close(); }); im = {}; }};
};

/* ---------- Szene „terrasse“: Garten, in dem Diele für Diele die eigene Terrasse entsteht (Quelle: src/scenes/terrasse) ----------
   f.settings.scene = {id:'terrasse', ground, use (Fläche in m²), deck, roof, extra (Mehrfachwahl), build, when: Schlüssel der Fragen}
   Zustand: gr Untergrund, p verlegte Reihen, u Unterbau sichtbar, m Belag ('mix' = Muster), f Möbel, d Dach, g Dachgröße, si Sichtschutz, st Stufen, li Licht,
   w Montage oder Palette, s Schnüre im Garten, pe Leute, q laufende Meter Dielen (kleine Anzeige) */
FP.SC.terrasse = {W:1200, H:984, dir:'/assets/scenes/terrasse/', share:'solar', pts:{"o":[459.6,411.5],"x":[58.519,30.14],"y":[-58.519,30.14],"z":[0.0,-70.938],"w":7.0,"r":0.2,"n":28,"h":0.34,"box":{"alt":[268,274,804,434],"neu":[84,288,988,542],"wiese":[142,319,930,502],"uk":[130,415,758,398],"front-dunkel-d":[127,580,438,234],"front-wpc-d":[127,580,438,234],"deck-dunkel-d":[130,410,765,404],"front-hell-d":[127,580,438,234],"stufe-hell-d":[202,648,213,119],"stufe-dunkel-d":[202,648,213,119],"deck-hell-d":[130,410,765,404],"deck-wpc-d":[130,410,765,404],"stufe-wpc-d":[202,648,213,119],"m2-d":[552,470,299,211],"m1-d":[396,372,295,215],"m4-d":[330,547,293,172],"m3-d":[227,404,534,341],"glas-k-d":[341,242,532,448],"sicht-k-d":[333,279,246,228],"glas-g-d":[285,242,588,476],"sicht-g-d":[273,279,314,244],"laternen-d":[348,431,490,252],"schirm-d":[501,353,284,249],"monteur-d":[750,587,161,164],"montage-d":[616,683,248,157],"palette-d":[627,682,251,145],"leut2-d":[532,471,193,148],"leut1-d":[495,436,204,151],"lam-k0-d":[341,249,532,441],"lam-k1-d":[341,250,532,440],"lam-k2-d":[340,250,533,440],"lam-g1-d":[286,251,587,465],"lam-g0-d":[286,250,587,464],"lam-g2-d":[285,250,588,467],"deck-hell-n":[130,410,743,404],"deck-dunkel-n":[130,410,744,404],"deck-wpc-n":[130,410,744,404],"front-hell-n":[127,580,427,234],"front-dunkel-n":[127,580,443,234],"front-wpc-n":[127,580,435,234],"stufe-hell-n":[202,647,224,120],"stufe-dunkel-n":[202,645,225,122],"m1-n":[407,348,276,278],"stufe-wpc-n":[202,645,225,122],"m2-n":[524,452,326,230],"m3-n":[225,405,473,347],"m4-n":[323,547,235,191],"glas-k-n":[345,237,512,470],"glas-g-n":[287,237,568,486],"sicht-k-n":[333,271,310,387],"schirm-n":[501,333,206,241],"laternen-n":[352,431,486,254],"sicht-g-n":[271,270,388,412],"monteur-n":[716,587,123,164],"montage-n":[597,683,203,157],"palette-n":[597,677,257,148],"leut1-n":[485,436,94,239],"leut2-n":[509,471,92,155],"lam-k2-n":[345,244,512,471],"lam-g2-n":[287,244,570,479]}},
  states:[['','Keine Szene'],['start','Start (fertige Terrasse)'],['glas','Start mit Glasdach'],['tbo','Untergrund'],['tgr','Größe, Dielen legen sich aus'],['tma','Belag'],['tda','Überdachung'],['tex','Abend, Sichtschutz, Stufen, Licht'],['tmo','Montage oder Material'],['twa','Zeitpunkt, Aufbau'],['calc','Fertige Terrasse am Tag'],['night','Abend, ruhig (klein)'],['end','Neuer Morgen']],
  still:function(o){ return {tbo:'s-tbo', tgr:'s-tgr', tma:'s-tgr', tda:'s-tgr', tmo:'s-tgr', twa:'s-tgr', tex:'s-tex', night:'s-tex', glas:'s-glas'}[o.k] || 's-start'; },
  /* 7 m breit, je Reihe 20 cm: 1,4 m². Ab 35 m² ist der Garten fast voll, darüber wächst das Bild nur noch langsam mit */
  rows:function(m2){ return Math.max(11, Math.min(28, Math.round(m2 <= 35 ? m2 / 1.4 : 25 + (m2 - 35) / 10))); },
  /* 145 mm breite Dielen mit 5 mm Fuge, Unterkonstruktion alle 50 cm, beides mit 10 % Verschnitt */
  calc:function(m2){ if(!m2) return null; var nf = function(x){ return (Math.round(x / 5) * 5).toLocaleString('de-DE'); }, o = {flaeche:String(m2), dielen:nf(m2 / .15 * 1.1), unterbau:nf(m2 / .5 * 1.1)}; o.text = 'rund '+o.dielen+' m Dielen, '+o.unterbau+' m Unterkonstruktion'; return o; },
  state:function(k, q, s){
    var m2 = q.num(s.use) || 24, r = this.rows(m2), g = q.pick(s.ground), m = q.pick(s.deck), d = q.pick(s.roof), ex = q.all(s.extra), wo = q.pick(s.build), wn = q.pick(s.when), has = function(x){ return ex.indexOf(x) >= 0 ? 1 : 0; };
    var o = {k:k, gr:'', p:0, u:0, m:'hell', f:0, d:'', g:r >= 16 ? 'g' : 'k', si:0, st:0, li:0, w:'', s:0, pe:0, n:0, su:.8};
    var fit = r >= 25 ? 4 : r >= 21 ? 3 : r >= 15 ? 2 : 1;
    if(k === 'start' || k === 'glas'){ o.p = 24; o.g = 'g'; o.f = 3; o.d = k === 'glas' ? 'glas' : 'lam'; o.si = o.st = o.pe = 1; return o; }
    if(k === 'tbo'){ o.gr = /^(wiese|alt|neu)$/.test(g) ? g : ''; o.su = g ? .4 : .3; return o; }
    o.p = r; o.f = fit; if(k === 'tgr'){ o.u = 1; o.pe = m2 > 40 ? 1 : 0; o.su = .35 + (r - 11) / 17 * .5; o.q = +this.calc(m2).dielen.replace(/\D/g, ''); return o; }
    o.m = /^(hell|dunkel|wpc)$/.test(m) ? m : m ? 'mix' : 'hell'; if(k === 'tma') return o; if(o.m === 'mix') o.m = 'hell';
    o.d = /^(lam|glas|offen)$/.test(d) ? d : ''; if(k === 'tda'){ o.su = .9; return o; }
    o.si = has('sicht'); o.st = has('stufen'); if(k === 'tex' || k === 'night'){ o.n = 1; o.li = has('licht'); o.su = .8; return o; }
    if(k === 'tmo'){ o.su = .45; o.w = /^(mont|mat)$/.test(wo) ? wo : wo ? 'beide' : ''; return o; }
    if(k === 'twa'){ if(wn === 'spaeter'){ o.p = o.f = o.si = o.st = 0; o.d = ''; o.s = r; o.su = .3; } else { o.pe = wn === 'info' ? 1 : 0; o.x = wn === 'bald' ? 1 : 0; } return o; }
    o.pe = 1; return o;
  },
  run:function(sky, el, f){
    var id = 'terrasse', S = FP.SC[id], P = S.pts, cv = el.querySelector('canvas'), g = cv && cv.getContext('2d'), view = el.querySelector('.sc-v'), im = {}, T = null, raf = 0, last = 0, tm = [], dead = false, ready = false, dirty = true, drawn = '', ma = '', mb = '', lam = 'g';
    var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), air = FP.scSky(sky, el);
    var v = {s:0, n:0, wiese:0, alt:0, neu:0, p:0, u:0, mx:1, f:0, lam:0, lt:0, glas:0, offen:0, si:0, st:0, li:0, mont:0, mat:0, sn:0, pe:0}, to = {}, TAU = {s:.5, n:.3, mx:.2, u:.3, li:.35, f:.26, lt:.34, pe:.3}, lin = 0;
    function img(n){ var x = im[n]; if(x) return x.ok ? x.pic : null; x = im[n] = {}; FP.bmp(FP.scUrl(id, n), function(p){ if(dead){ if(p.close) p.close(); return; } x.pic = p; x.ok = true; dirty = true; kick(); }, function(){ x.bad = true; dirty = true; kick(); }); return null; }
    function got(n){ img(n); return im[n].ok || im[n].bad; }
    /* Welche Bilder ein Teil braucht: Es bewegt sich erst, wenn sie da sind */
    function parts(k){
      var t = T.n ? ['-n'] : ['-d'], a = function(l){ return l.reduce(function(r, n){ return r.concat(t.map(function(x){ return n + x; })); }, []); };
      return k === 'wiese' || k === 'alt' || k === 'neu' ? [k] : k === 'u' ? ['uk'] : k === 'p' ? a(['deck-' + ma, 'front-' + ma]) : k === 'mx' ? (mb === 'mix' ? a(['deck-dunkel','deck-wpc','front-dunkel','front-wpc']) : a(['deck-' + mb, 'front-' + mb])) : k === 'f' ? a(['m1','m2','m3','m4'].slice(0, Math.max(T.f, 0)))
        : k === 'lam' || k === 'lt' ? (T.n ? ['lam-' + lam + '2-n'] : ['lam-' + lam + '0-d','lam-' + lam + '1-d','lam-' + lam + '2-d']) : k === 'glas' ? a(['glas-' + lam]) : k === 'offen' ? a(['schirm']) : k === 'si' ? a(['sicht-' + lam]) : k === 'st' ? a(['stufe-' + mb]) : k === 'li' ? ['l2','laternen-n'] : k === 'mont' ? a(['montage','monteur']) : k === 'mat' ? a(['palette']) : k === 'pe' ? a(['leut1','leut2']) : k === 'n' ? ['b-n','l1'] : [];
    }
    function open(k){ return parts(k === 'st' && mb === 'mix' ? 'x' : k).every(got); }
    function at(x, d, z){ return [P.o[0] + P.x[0] * x + P.y[0] * d + P.z[0] * (z || 0), P.o[1] + P.x[1] * x + P.y[1] * d + P.z[1] * (z || 0)]; }
    function path(l){ g.beginPath(); l.forEach(function(q, i){ g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.closePath(); g.clip(); }
    function one(n, a, dx, dy, add){ var x = a > .003 && img(n), r = P.box[n]; if(!x) return; g.globalAlpha = Math.min(1, a); if(add) g.globalCompositeOperation = 'lighter'; r ? g.drawImage(x, r[0] + (dx || 0), r[1] + (dy || 0), r[2], r[3]) : g.drawImage(x, 0, 0, S.W, S.H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    /* Tag und Abend desselben Teils: der Abend blendet über den Tag */
    function dn(n, a, dx, dy){ if(v.n < .995) one(n + '-d', a, dx, dy); one(n + '-n', a * v.n, dx, dy); }
    function drop(n, e, h){ if(e > .003) dn(n, Math.min(1, e * 1.8), 0, -(h || 34) * (1 - e)); }
    /* Belag m zwischen Reihe a und b und den Breiten xa bis xb; dy hebt die Diele an, die gerade fällt */
    function deck(m, a, b, xa, xb, al, dy){
      if(b <= a || xb <= xa) return; var W = P.w, h = -P.h, A = a * P.r, B = b * P.r, e = xb >= W - .001; g.save(); if(dy) g.translate(0, dy);
      path(e ? [at(xa || -.05, A), at(W, A), at(W + .7, A, h), at(W + .7, B, h), at(W, B, h), at(W, B), at(xa || -.05, B)] : [at(xa || -.05, A), at(xb, A), at(xb, B), at(xa || -.05, B)]); dn('deck-' + m, al); g.restore();
    }
    function front(m, r, xa, xb){ var B = r * P.r, W = P.w; g.save(); path([at(xa || -.1, B, .05), at(xb >= W - .001 ? W + .7 : xb, B, .05), at(xb >= W - .001 ? W + .7 : xb, B, -P.h - .25), at(xa || -.1, B, -P.h - .25)]); var o = (r - P.n) * P.r; dn('front-' + m, 1, P.y[0] * o, P.y[1] * o); g.restore(); }
    function zones(fn){ var W = P.w, x = v.mx * W; if(ma !== mb && x < W) fn(ma, 0, W); if(mb === 'mix'){ ['hell','dunkel','wpc'].forEach(function(m, i){ fn(m, W * i / 3, Math.min(x, W * (i + 1) / 3)); }); } else fn(mb, 0, ma === mb ? W : x); }
    function schnur(){
      var a = Math.min(1, v.sn), d = (T.s || lastS) * P.r, c = [[0, .12], [P.w, .12], [P.w, d], [0, d]], up = .42; g.lineCap = 'round';
      c.forEach(function(q, i){ var e = Math.max(0, Math.min(1, v.sn * 2.2 - i * .3)), p = at(q[0], q[1], -P.h), t = at(q[0], q[1], -P.h + up); g.globalAlpha = Math.min(1, e * 2) * (1 - v.n); g.strokeStyle = 'rgba(40,52,20,.28)'; g.lineWidth = 7; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + 20, p[1] - 5); g.stroke(); g.save(); g.translate(0, -30 * (1 - e)); g.strokeStyle = '#a8743f'; g.lineWidth = 9; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(t[0], t[1]); g.stroke(); g.strokeStyle = '#d7a468'; g.lineWidth = 4; g.beginPath(); g.moveTo(p[0] - 1.5, p[1]); g.lineTo(t[0] - 1.5, t[1]); g.stroke(); g.restore(); });
      var l = Math.max(0, (v.sn - .5) * 2) * 4; g.globalAlpha = a * (1 - v.n);
      for(var i = 0; i < 4 && l > i; i++){ var p = at(c[i][0], c[i][1], -P.h + up * .8), t = at(c[(i + 1) % 4][0], c[(i + 1) % 4][1], -P.h + up * .8), u = Math.min(1, l - i); [['rgba(40,52,20,.22)', 5, 26], ['#ff7a2f', 3.6, 0]].forEach(function(q){ g.strokeStyle = q[0]; g.lineWidth = q[1]; g.beginPath(); g.moveTo(p[0], p[1] + q[2]); g.lineTo(p[0] + (t[0] - p[0]) * u, p[1] + (t[1] - p[1]) * u + q[2]); g.stroke(); }); }
      g.globalAlpha = 1;
    }
    var lastS = 17;
    function draw(){
      if(!T || !g) return; var now = ma + mb + lam + Object.keys(v).map(function(k){ return k === 's' ? '' : v[k].toFixed(3); }).join(); if(now === drawn && !dirty) return;
      if(!ready){ if(!(T.n ? got('b-n') : got('b-d')) || !Object.keys(to).every(function(k){ return !to[k] || open(k); })) return; }
      drawn = now; dirty = false; g.clearRect(0, 0, S.W, S.H);
      if(v.n < .995 || !im['b-n'] || !im['b-n'].ok) one('b-d', 1); one('b-n', v.n);
      one('wiese', v.wiese); one('alt', v.alt); one('neu', v.neu);
      var i = Math.floor(v.p + 1e-3), fr = v.p - i, W = P.w; if(fr < .002) fr = 0;
      if(v.u > .003 && v.p > .02){ g.save(); var B = Math.min(P.n, v.p + 4.5) * P.r, h = -P.h; path([at(-.12, 0, -.05), at(W + .4, 0, -.05), at(W + .4, 0, h), at(W + .4, B, h), at(-.12, B, h), at(-.12, B, -.05)]); one('uk', v.u * Math.min(1, v.p / 3) * (1 - v.n)); g.restore(); }
      if(v.sn > .003) schnur();
      if(i > 0){ zones(function(m, a, b){ front(m, i, a, b); }); zones(function(m, a, b){ deck(m, 0, i, a, b, 1); }); }
      if(fr) zones(function(m, a, b){ deck(m, i, i + 1, a, b, Math.min(1, fr * 1.7), -46 * (1 - fr)); });
      one('l1', v.n * Math.min(1, v.p / 8), 0, 0, true);
      if(v.st > .003){ var o = (i - P.n) * P.r, sy = -30 * (1 - v.st), sm = 'stufe-' + (mb === 'mix' ? 'hell' : mb); dn(sm, Math.min(1, v.st * 1.8), P.y[0] * o, P.y[1] * o + sy); }
      drop('sicht-' + lam, v.si, 40);
      var F = function(j){ return Math.max(0, Math.min(1, v.f - j)); };
      drop('m1', F(0)); drop('leut1', Math.min(1, v.pe * 1.6), 24); drop('leut2', Math.max(0, v.pe * 1.6 - .6), 24); drop('m2', F(1));
      drop('laternen', v.li, 24); one('l2', v.li * v.n, 0, 0, true);
      drop('schirm', v.offen, 44); drop('glas-' + lam, v.glas, 54);
      if(v.lam > .003){ var la = Math.min(1, v.lam * 1.8), ly = -54 * (1 - v.lam), t = Math.min(2, Math.floor(v.lt + 1e-3)); if(v.n < .995){ one('lam-' + lam + t + '-d', la, 0, ly); if(t < 2) one('lam-' + lam + (t + 1) + '-d', la * (v.lt - t), 0, ly); } one('lam-' + lam + '2-n', la * v.n, 0, ly); }
      drop('m3', F(2)); drop('m4', F(3));
      drop('palette', v.mat, 60); drop('monteur', Math.max(0, v.mont * 1.6 - .6), 24); drop('montage', Math.min(1, v.mont * 1.6), 34);
      if(!ready){ ready = true; el.classList.add('on'); }
    }
    function kick(){ if(!raf && !dead){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!T) return; var dt = last ? Math.min(.05, (t - last) / 1000) : .016, go = false; last = t;
      if(ready || !T.first) Object.keys(to).forEach(function(k){
        var d = to[k] - v[k]; if(!d) return; if(d > 0 && !open(k)) return; /* Bild lädt noch, danach geht es von selbst weiter */
        if(RM || Math.abs(d) < .003){ v[k] = to[k]; if(k === 'mx') ma = mb; return; }
        if(k === 'p' && lin) v.p += Math.sign(d) * Math.min(Math.abs(d), lin * dt); else v[k] += d * (1 - Math.exp(-dt / (d < 0 && k !== 'p' && k !== 's' && k !== 'n' ? .11 : TAU[k] || .19))); go = true; });
      draw(); air(v.s, v.n); if(go) raf = requestAnimationFrame(tick); else last = 0;
    }
    function later(fn, ms){ tm.push(setTimeout(function(){ fn(); kick(); }, RM ? 0 : ms)); }
    function set(o, first){
      var was = T; tm.forEach(clearTimeout); tm = []; T = o; var isNew = !was || was.k !== o.k, up = {}; lin = 0;
      if(o.s) lastS = o.s;
      if(o.g !== lam) lam = o.g;
      if(first || !mb){ ma = mb = o.m; v.mx = to.mx = 1; }
      else if(o.m !== mb){ if(v.p < .5){ ma = mb = o.m; v.mx = to.mx = 1; } else { ma = mb === 'mix' ? 'hell' : mb; mb = o.m; if(ma === mb){ ma = mb === 'dunkel' ? 'hell' : 'dunkel'; } v.mx = 0; to.mx = 1; } }
      up = {s:o.su, n:o.n, wiese:o.gr === 'wiese' ? 1 : 0, alt:o.gr === 'alt' ? 1 : 0, neu:o.gr === 'neu' ? 1 : 0, p:o.p, u:o.u, f:o.f, lam:o.d === 'lam' ? 1 : 0, glas:o.d === 'glas' ? 1 : 0, offen:o.d === 'offen' ? 1 : 0, si:o.si, st:o.st, li:o.li, mont:o.w === 'mont' || o.w === 'beide' ? 1 : 0, mat:o.w === 'mat' ? 1 : 0, sn:o.s ? 1 : 0, pe:o.pe};
      TAU.p = was && was.k === 'tgr' && o.k === 'tgr' ? .11 : .3; TAU.f = .24;
      if(first){ Object.keys(up).forEach(function(k){ v[k] = to[k] = up[k]; }); v.lt = to.lt = o.d === 'lam' ? 2 : 0; }
      else {
        var lt = o.d === 'lam' ? 2 : 0;
        if(o.x && !was.x){ /* So bald wie möglich: alles räumt den Platz, dann entsteht die Terrasse in einem Zug */
          Object.keys(up).forEach(function(k){ if(!/^(s|n)$/.test(k)) to[k] = 0; }); to.s = up.s; to.n = 0; to.lt = lt; lin = 90; to.u = 1;
          later(function(){ lin = up.p / .95; to.p = up.p; }, 420); later(function(){ to.u = 0; to.si = up.si; to.st = up.st; to.f = up.f; lin = 0; }, 1500); later(function(){ to.lam = up.lam; to.glas = up.glas; to.offen = up.offen; }, 1800);
        } else {
          var build = !v.p && o.p; Object.keys(up).forEach(function(k){ to[k] = up[k]; }); 
          if(build && o.f){ to.f = 0; later(function(){ to.f = up.f; }, 650); }
          if(o.p === 0 && was.p){ lin = 60; if(o.s){ to.sn = 0; later(function(){ to.sn = 1; }, 480); } }
          if(o.w === 'mont' && was.w) TAU.mont = .24;
          if(lt && !was.d.match(/lam/)){ v.lt = 0; to.lt = 0; later(function(){ to.lt = 2; }, 620); } else to.lt = lt || v.lt;
        }
      }
      if(isNew){ view.style.transform = FP.scCam(o.k); el.classList.toggle('sm', o.k === 'night'); }
      el.classList.toggle('nt', !!o.n);
      /* Bilder für diese und die nächste Frage; Abendbilder erst kurz bevor sie gebraucht werden */
      var need = function(l, ms){ later(function(){ l.forEach(img); }, ms); }, k = o.k, D = ['hell','dunkel','wpc'];
      if(!o.n) img('b-d');
      if(k === 'start' || k === 'glas') need(['wiese','alt','neu'], 900);
      if(k === 'tbo'){ need(['wiese','alt','neu'], 0); need(['uk','deck-hell-d','front-hell-d','m1-d','m2-d','m3-d','m4-d'], 400); }
      if(k === 'tgr') need(['m1-d','m2-d','m3-d','m4-d'], 0), need(['deck-dunkel-d','front-dunkel-d','deck-wpc-d','front-wpc-d'], 900);
      if(k === 'tma'){ need(D.map(function(x){ return 'deck-' + x + '-d'; }).concat(D.map(function(x){ return 'front-' + x + '-d'; })), 0); need(['lam-' + lam + '0-d','lam-' + lam + '1-d','lam-' + lam + '2-d','glas-' + lam + '-d','schirm-d'], 500); }
      if(k === 'tda'){ need(['lam-' + lam + '0-d','lam-' + lam + '1-d','lam-' + lam + '2-d','glas-' + lam + '-d','schirm-d'], 0); need(['b-n','l1','l2','deck-' + mb + '-n','front-' + mb + '-n','m1-n','m2-n','m3-n','m4-n'], 500); }
      if((k === 'tda' && o.d) || k === 'tex' || o.n) need(['b-n','l1','l2','laternen-n','deck-' + mb + '-n','front-' + mb + '-n','stufe-' + (mb === 'mix' ? 'hell' : mb) + '-n','sicht-' + lam + '-n'].concat(['m1-n','m2-n','m3-n','m4-n'].slice(0, o.f), o.d === 'lam' ? ['lam-' + lam + '2-n'] : o.d === 'glas' ? ['glas-' + lam + '-n'] : o.d ? ['schirm-n'] : []), o.n ? 0 : 200);
      if(k === 'tex') need(['stufe-' + (mb === 'mix' ? 'hell' : mb) + '-d','sicht-' + lam + '-d','montage-d','monteur-d','palette-d'], 900);
      if(k === 'tmo') need(['montage-d','monteur-d','palette-d'], 0), need(['uk','leut1-d','leut2-d'], 700);
      kick();
    }
    air(0, 0);
    return {el:el, sky:sky, set:set, get:function(){ return T; }, stop:function(){ dead = true; cancelAnimationFrame(raf); tm.forEach(clearTimeout); T = null; Object.keys(im).forEach(function(n){ var p = im[n].pic; if(p && p.close) p.close(); }); im = {}; }};
  }
};

/* ---------- Szene „werkstatt“: offene Schreinerei auf weißem Grund, ein Tag beim Betrieb (Quelle: src/scenes/werkstatt) ----------
   f.settings.scene = {id:'werkstatt', work (Mehrfachwahl), job, exp, lic, start: Schlüssel der Fragen}
   Zustand: bo Holzboden, de Terrasse und Zaun, mo Stuhl, sa Säge, kl/bl/dl Kollegen bei der Arbeit, ich Kleidung der Figur „Du“, wo ihr Platz,
   ar arbeitet, ws Werkstück, fz Fahrzeug, ka Kalender, tm Team, hu Hund, wi alle winken.
   Teile zeichnet die Leinwand. Wer sich dauernd bewegt, ist ein Streifen aus Einzelbildern, den die Grafikkarte schiebt (.sc-l). */
FP.SC.werkstatt = {W:1200, H:984, q:1.35, clean:true, dir:'/assets/scenes/werkstatt/', pts:{"o":[600.0,567.75],"x":[65.777,33.878],"y":[65.777,-33.878],"z":[0.0,-79.736],"box":{"deckf":[94.07,548.89,242.96,140.0],"boden":[237.04,404.44,542.96,266.67],"mo1":[524.44,418.52,69.63,66.67],"deck":[97.04,482.22,369.63,202.96],"w0":[502.22,437.78,104.44,55.56],"zaun":[50.37,368.89,185.19,202.96],"mo3":[522.22,377.04,35.56,54.81],"mo2":[524.44,413.33,69.63,56.3],"w1":[527.41,420.0,57.78,60.0],"w2":[531.11,412.59,55.56,62.22],"w4":[494.81,372.59,122.22,119.26],"w3":[520.74,404.44,73.33,77.78],"kal2":[302.22,326.67,119.26,168.89],"kal0":[253.33,309.63,25.19,32.59],"kal1":[282.96,322.96,24.44,30.37],"kal3":[265.93,333.33,126.67,183.7],"kal4":[253.33,294.07,74.07,97.78],"van":[522.96,445.93,456.3,354.81],"last":[660.0,452.59,282.96,145.19],"schild":[477.04,500.0,270.37,333.33],"rad":[660.74,581.48,148.15,134.07],"haenger":[835.56,457.04,265.19,176.3]},"loops":{"dl":[276.3,508.15,78.52,110.37,6,0.379],"hs":[578.52,508.15,55.56,74.07,8,0.289],"hl":[548.15,485.19,122.22,101.48,8,0.12],"bl":[561.48,532.59,81.48,118.52,8,0.357],"gh-schreiner":[560.0,420.0,105.93,165.19,8,0.33],"gh-handwerk":[560.0,414.07,107.41,171.85,8,0.315],"gh-quer":[560.0,420.0,106.67,165.19,8,0.35],"gh-erfahren":[545.93,420.0,158.52,165.19,8,0.49],"kl-erfahren":[453.33,344.44,94.07,161.48,10,0.301],"kl-handwerk":[453.33,337.04,106.67,168.89,10,0.276],"kl-k1":[453.33,344.44,94.81,161.48,10,0.299],"wi-erfahren":[542.96,401.48,142.96,177.78,8,0.534],"kl-quer":[453.33,344.44,94.07,156.3,10,0.277],"wi-handwerk":[542.96,410.37,129.63,168.89,8,0.422],"kl-schreiner":[453.33,344.44,94.07,161.48,10,0.301],"wi-k1":[542.96,418.52,125.19,160.74,8,0.417],"wi-k2":[542.96,416.3,126.67,162.96,8,0.42],"wi-k3":[542.96,418.52,125.19,160.74,8,0.417],"sa":[438.52,246.67,245.19,182.22,14,0.448],"wi-quer":[542.96,418.52,125.19,159.26,8,0.419],"wi-schreiner":[542.96,418.52,125.19,160.74,8,0.417]}},
  states:[['','Keine Szene'],['wst','Start (alles in Betrieb)'],['wli','Lieblingsarbeit'],['wau','Bewerber kommt an'],['wja','Eigenes Werkstück'],['wfa','Hof mit Fahrzeug'],['wte','Kalender'],['wpr','Team kommt zusammen'],['wko','Team, ruhig (klein)'],['wen','Willkommen im Team']],
  still:function(o){ return o.k === 'wst' || o.k === 'wen' ? 's-wst' : 'b'; },
  state:function(k, q, s){
    var w = q.all(s.work), has = function(x){ return w.indexOf(x) >= 0 ? 1 : 0; }, job = q.pick(s.job), OK = /^(schreiner|handwerk|erfahren|quer)$/;
    var o = {k:k, cl:1, n:0, p:0, bo:has('boden'), de:has('garten'), mo:0, sa:has('saege'), kl:0, bl:0, dl:0, ich:'', wo:'', ar:0, ws:-1, fz:'', ka:-1, tm:0, hu:'hof', wi:0};
    if(k === 'wst'){ o.bo = o.de = o.mo = o.sa = o.kl = o.bl = o.dl = 1; return o; }
    if(k === 'wli'){ o.mo = o.kl = has('moebel'); o.bl = o.bo; o.dl = o.de; return o; }
    o.ich = OK.test(job) ? job : job || k !== 'wau' ? 'quer' : '';
    if(k === 'wau'){ o.wo = 'hof'; o.hu = o.ich ? 'du' : 'raum'; return o; }
    var e = /^w([0-4])$/.exec(q.pick(s.exp)); o.ws = e ? +e[1] : -1;
    if(k === 'wja'){ o.wo = 'tisch'; o.ar = e ? 1 : 0; o.hu = 'raum'; return o; }
    if(k === 'wfa'){ var l = q.pick(s.lic); o.wo = 'raum'; o.hu = 'links'; o.fz = /^(b|be|schule|rad)$/.test(l) ? l : ''; return o; }
    if(k === 'wte'){ var c = /^k([0-4])$/.exec(q.pick(s.start)); o.wo = 'kal'; o.hu = 'kal'; o.ka = c ? +c[1] : -1; o.wi = c ? 1 : 0; return o; }
    o.wo = 'team'; o.tm = 1; o.hu = 'raum'; o.ka = (/^k([0-4])$/.exec(q.pick(s.start)) || [0, -1])[1] * 1;
    if(k === 'wen'){ o.bo = o.de = o.sa = o.wi = 1; if(o.ws < 0) o.ws = 4; }
    return o;
  },
  run:function(sky, el, f){
    var id = 'werkstatt', S = FP.SC[id], P = S.pts, cv = el.querySelector('canvas'), g = cv && cv.getContext('2d'), view = el.querySelector('.sc-v'), ls = el.querySelector('.sc-ls'), im = {}, T = null, raf = 0, last = 0, tm = [], dead = false, ready = false, dirty = true, drawn = '';
    var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var v = {bo:0, de:0, za:0, m1:0, m2:0, m3:0, w0:0, w1:0, w2:0, w3:0, w4:0, k0:0, k1:0, k2:0, k3:0, k4:0, va:0, la:0, fs:0, ha:0, ra:0}, to = {};
    var PART = {bo:['boden'], de:['deck','deckf'], za:['zaun'], m1:['mo1'], m2:['mo2'], m3:['mo3'], k0:['kal0'], k1:['kal1'], k2:['kal2'], k3:['kal3'], k4:['kal4'], va:['van'], la:['last'], fs:['schild'], ha:['haenger'], ra:['rad']};
    var LEN = {sa:1500, kl:820, bl:800, dl:760, hs:900, hl:440, gh:500, wi:820}, PL = {hof:[1.95,-.85], raum:[.1,-1], kal:[-2.3,-.95], team:[.6,-1.05]}, HU = {hof:[2.15,-1.25], raum:[1.35,-1.1], du:[1.15,-1.15], links:[-.75,-1.1], kal:[-1.4,-1.1]};
    /* Werkstücke liegen als Bilder zwischen den Figuren: vor dem Kollegen an der Säge, hinter allen anderen */
    function stueck(n, x){ var r = P.box[n], i = new Image(); i.className = 'sc-t'; i.alt = ''; i.style.cssText = 'left:' + (r[0] / S.W * 100) + '%;top:' + (r[1] / S.H * 100) + '%;width:' + (r[2] / S.W * 100) + '%;height:' + (r[3] / S.H * 100) + '%'; i.onload = function(){ x.ok = true; dirty = true; kick(); }; i.onerror = function(){ x.bad = true; kick(); }; i.src = FP.scUrl(id, n); ls.appendChild(i); return i; }
    function img(n){ var x = im[n]; if(x) return x.ok ? x.pic : null; x = im[n] = {}; if(/^(mo|w)\d$/.test(n)){ x.pic = stueck(n, x); return null; } FP.bmp(FP.scUrl(id, n), function(p){ if(dead){ if(p.close) p.close(); return; } x.pic = p; x.ok = true; dirty = true; kick(); }, function(){ x.bad = true; dirty = true; kick(); }); return null; }
    function open(k){ return (PART[k] || [k]).every(function(n){ img(n); return im[n].ok || im[n].bad; }); }
    function at(x, y, z){ return [P.o[0] + P.x[0] * x + P.y[0] * y + P.z[0] * (z || 0), P.o[1] + P.x[1] * x + P.y[1] * y + P.z[1] * (z || 0)]; }
    function one(n, a, dx, dy){ var x = a > .003 && img(n), r = P.box[n]; if(!x) return; g.globalAlpha = Math.min(1, a); r ? g.drawImage(x, r[0] + (dx || 0), r[1] + (dy || 0), r[2], r[3]) : g.drawImage(x, 0, 0, S.W, S.H); g.globalAlpha = 1; }
    function drop(n, e, h){ if(e > .003) one(n, e * 1.8, 0, -(h || 30) * (1 - e)); }
    /* Dielen: Reihe a bis b aus dem fertigen Bild schneiden, dy hebt die Reihe an, die gerade fällt */
    function reihe(n, R, a, b, al, dy){
      if(b <= a) return; var y0 = R.y - R.r * a, y1 = R.y - R.r * b, l = [at(R.x0 - .06, y0, R.z), at(R.x1, y0, R.z), at(R.x1 + .04, y0, 0), at(R.x1 + .04, y1, 0), at(R.x1, y1, R.z), at(R.x0 - .06, y1, R.z)];
      g.save(); if(dy) g.translate(0, dy); g.beginPath(); l.forEach(function(q, i){ g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.closePath(); g.clip(); one(n, al); g.restore();
    }
    function belag(n, R, p){ var i = Math.floor(p + 1e-3), fr = p - i; if(fr < .003) fr = 0; reihe(n, R, 0, i, 1); if(fr) reihe(n, R, i, i + 1, Math.min(1, fr * 1.7), -34 * (1 - fr)); return i; }
    function leg(n, e){ var x = im[n]; if(!x || !x.pic || x.e === e) return; x.e = e; x.pic.style.opacity = Math.min(1, e * 1.8); x.pic.style.transform = 'translate3d(0,' + (-34 * (1 - e) / P.box[n][3] * 100).toFixed(2) + '%,0)'; }
    function fahr(n, e){ if(e > .003) one(n, e * 2.4 - .25, P.y[0] * 2.7 * (1 - e), P.y[1] * 2.7 * (1 - e)); }
    var BO = {y:1.15, r:.2, n:13, x0:-4.05, x1:1.62, z:.022}, DE = {y:-1.78, r:.2, n:10, x0:-3.86, x1:-.24, z:.178};
    function draw(){
      if(!T || !g) return; var now = Object.keys(v).map(function(k){ return v[k].toFixed(3); }).join(); if(now === drawn && !dirty) return;
      if(!ready && (!open('b') || !Object.keys(to).every(function(k){ return !to[k] || open(k); }) || !Object.keys(who).every(function(s){ return who[s].da; }))) return; /* bis alles da ist, bleibt das Standbild */
      drawn = now; dirty = false; g.setTransform(S.q, 0, 0, S.q, 0, 0); g.clearRect(0, 0, S.W, S.H); one('b', 1);
      if(v.bo > .003) belag('boden', BO, v.bo * BO.n);
      for(var j = 0; j < 5; j++) if(v['k' + j] > .003) drop('kal' + j, v['k' + j], 12);
      drop('zaun', v.za, 36);
      if(v.de > .003){ var i = belag('deck', DE, v.de * DE.n), o = (DE.n - i) * DE.r; if(i) one('deckf', 1, P.y[0] * o, P.y[1] * o); }
      for(j = 1; j < 4; j++) leg('mo' + j, v['m' + j]); for(j = 0; j < 5; j++) leg('w' + j, v['w' + j]);
      fahr('haenger', v.ha); fahr('van', v.va); if(v.la > .003) fahr('last', Math.min(v.la, v.va)); drop('schild', v.fs, 40); fahr('rad', v.ra);
      if(!ready){ ready = true; el.classList.add('on'); }
    }
    function kick(){ if(!raf && !dead){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!T) return; var dt = last ? Math.min(.05, (t - last) / 1000) : .016, go = false; last = t;
      if(ready) Object.keys(to).forEach(function(k){
        var d = to[k] - v[k]; if(!d) return; if(d > 0 && !open(k)) return;
        if(RM || Math.abs(d) < .003){ v[k] = to[k]; return; }
        if(k === 'bo' || k === 'de') v[k] += Math.sign(d) * Math.min(Math.abs(d), dt / (d > 0 ? .95 : .3)); else v[k] += d * (1 - Math.exp(-dt / (d < 0 ? .09 : k === 'va' || k === 'ha' || k === 'ra' ? .32 : .15))); go = true; });
      draw(); if(go) raf = requestAnimationFrame(tick); else last = 0;
    }
    function later(fn, ms){ tm.push(setTimeout(function(){ if(!dead) fn(); kick(); }, RM ? 0 : ms)); }

    /* Figuren: ein Platz je Rolle; wechselt Bild oder Ort, blendet die alte aus und die neue ein */
    var who = {};
    function off(slot){ var x = who[slot]; if(!x) return; delete who[slot]; if(x.go) x.go.cancel(); x.e.style.opacity = 0; setTimeout(function(){ x.e.remove(); }, RM ? 0 : 200); }
    function put(slot, n, pos, play, du){
      var L = P.loops[n], x = who[slot], key = n + (pos ? pos.join() : ''); if(!L) return off(slot);
      if(!x || x.key !== key){
        off(slot); var e = document.createElement('div'), i = new Image(), d = pos ? [P.x[0] * pos[0] + P.y[0] * pos[1], P.x[1] * pos[0] + P.y[1] * pos[1]] : [0, 0];
        e.className = 'sc-l'; e.style.cssText = 'left:' + ((L[0] + d[0]) / S.W * 100) + '%;top:' + ((L[1] + d[1]) / S.H * 100) + '%;width:' + (L[2] / S.W * 100) + '%;height:' + (L[3] / S.H * 100) + '%;z-index:' + (slot === 'sa' ? 1 : Math.round((L[1] + d[1] + L[3]) / 4));
        i.alt = ''; i.style.width = L[4] * 100 + '%'; i.src = FP.scUrl(id, n); var c = document.createElement('div'); c.appendChild(i); e.appendChild(c);
        if(du){ var b = document.createElement('b'); b.textContent = 'Du'; b.style.left = L[5] * 100 + '%'; e.appendChild(b); }
        ls.appendChild(e); x = who[slot] = {e:e, i:i, key:key, n:n}; x.on = (i.decode ? i.decode() : Promise.resolve()).catch(function(){}).then(function(){ x.da = true; if(who[slot] === x) e.style.opacity = 1; if(!ready){ dirty = true; kick(); } });
        if(!RM && i.animate){ x.a = i.animate([{transform:'translate3d(0,0,0)'}, {transform:'translate3d(-100%,0,0)'}], {duration:LEN[n.split('-')[0]] || 800, iterations:Infinity, easing:'steps(' + L[4] + ',end)'}); x.a.pause(); }
      }
      if(x.a && x.play !== play){ x.play = play; if(play === 0){ x.a.cancel(); x.a.pause(); } else { x.a.effect.updateTiming({iterations:play > 0 ? play : Infinity}); x.a.cancel(); x.a.play(); } }
      return x;
    }
    /* geht von a nach b und macht dort weiter */
    function lauf(slot, n, a, b, ms, du, dann){
      if(RM || !ls.animate) return dann(); var x = put(slot, n, a, -1, du); if(!x) return; var L = P.loops[n], dx = P.x[0] * (b[0] - a[0]) + P.y[0] * (b[1] - a[1]), dy = P.x[1] * (b[0] - a[0]) + P.y[1] * (b[1] - a[1]);
      x.on.then(function(){ if(who[slot] !== x || dead) return; x.go = x.e.animate([{transform:'none'}, {transform:'translate3d(' + (dx / L[2] * 100) + '%,' + (dy / L[3] * 100) + '%,0)'}], {duration:ms, easing:'linear', fill:'forwards'}); x.go.onfinish = function(){ if(who[slot] !== x || dead) return; dann(); }; });
    }
    function figuren(o, was, first){
      o.sa ? put('sa', 'sa', null, -1) : off('sa'); o.kl ? put('kl', 'kl-k1', null, -1) : off('kl'); o.bl ? put('bl', 'bl', null, -1) : off('bl'); o.dl ? put('dl', 'dl', null, -1) : off('dl');
      for(var i = 1; i < 4; i++) o.tm ? put('t' + i, 'wi-k' + i, [-2.85 + i * .85, -1.05], o.wi ? -1 : 0) : off('t' + i);
      var neu = !was || was.ich !== o.ich || was.wo !== o.wo || was.k !== o.k, h = HU[o.hu];
      if(!o.ich) off('ich');
      else if(o.wo === 'tisch') put('ich', 'kl-' + o.ich, null, o.ar ? -1 : 0, true);
      else if(o.wo === 'hof' && neu && !first){
        var z = PL.hof; lauf('ich', 'gh-' + o.ich, [z[0] + .37, z[1] + 3.05], z, 1560, true, function(){ return put('ich', 'wi-' + o.ich, z, 2, true); });
        if(!was.ich) return lauf('hu', 'hl', [-1.7, h[1]], h, 1150, false, function(){ return put('hu', 'hs', h, -1); });
      } else if(neu || o.wi !== was.wi || o.ka !== was.ka) put('ich', 'wi-' + o.ich, PL[o.wo], o.k === 'wen' ? -1 : o.wi && (!was || o.ka !== was.ka || !was.wi) ? 2 : 0, true);
      if(!(who.hu && who.hu.n === 'hl' && was && was.hu === o.hu)) put('hu', 'hs', h, -1);
    }
    function set(o, first){
      var was = T; tm.forEach(clearTimeout); tm = []; T = o; var isNew = !was || was.k !== o.k, F = o.fz, up = {bo:o.bo, de:o.de, za:o.de, m1:o.mo, m2:o.mo, m3:o.mo, va:F && F !== 'rad' ? 1 : 0, la:F === 'b' || F === 'be' ? 1 : 0, ha:F === 'be' ? 1 : 0, fs:F === 'schule' ? 1 : 0, ra:F === 'rad' ? 1 : 0};
      for(var i = 0; i < 5; i++){ up['w' + i] = o.ws === i ? 1 : 0; up['k' + i] = o.ka === i ? 1 : 0; }
      if(first) Object.keys(up).forEach(function(k){ v[k] = to[k] = up[k]; });
      else {
        var spaet = {za:520, m2:260, m3:480, fs:700}; if(was.ws >= 0 && o.ws !== was.ws) for(i = 0; i < 5; i++) spaet['w' + i] = 140;
        Object.keys(up).forEach(function(k){ if(up[k] > (to[k] || 0) && spaet[k]) later(function(){ to[k] = up[k]; }, spaet[k]); else to[k] = up[k]; });
      }
      figuren(o, was, first);
      if(isNew){ view.style.transform = FP.scCam(o.k); el.classList.toggle('sm', o.k === 'wko'); el.classList.toggle('md', !/^(wst|wen|wko)$/.test(o.k)); }
      /* Bilder für diese und die nächste Frage */
      var need = function(l, ms){ later(function(){ l.forEach(img); }, ms); }, vor = function(l, ms){ later(function(){ l.forEach(function(n){ if(!im['~' + n]){ (im['~' + n] = {pic:new Image()}).pic.src = FP.scUrl(id, n); } }); }, ms); }, k = o.k, DU = ['schreiner','handwerk','erfahren','quer'], me = o.ich;
      if(k === 'wst') need(['boden','deck','deckf','zaun','mo1','mo2','mo3'], 0);
      if(k === 'wli'){ need(['boden','deck','deckf','zaun','mo1','mo2','mo3'], 0); vor(['sa','kl-k1','bl','dl'], 200); vor(DU.map(function(x){ return 'gh-' + x; }).concat('hl'), 1200); }
      if(k === 'wau'){ vor(DU.map(function(x){ return 'gh-' + x; }).concat('hl'), 0); vor(DU.map(function(x){ return 'wi-' + x; }), 400); need(['w0','w1','w2','w3','w4'], 900); if(me) vor(['kl-' + me], 0); }
      if(k === 'wja'){ need(['w0','w1','w2','w3','w4'], 0); need(['van','last','haenger','schild','rad'], 700); }
      if(k === 'wfa'){ need(['van','last','haenger','schild','rad'], 0); need(['kal0','kal1','kal2','kal3','kal4'], 700); }
      if(k === 'wte'){ need(['kal0','kal1','kal2','kal3','kal4'], 0); vor(['wi-k1','wi-k2','wi-k3'], 500); }
      kick();
    }
    return {el:el, sky:sky, set:set, get:function(){ return T; }, stop:function(){ dead = true; cancelAnimationFrame(raf); tm.forEach(clearTimeout); T = null; Object.keys(who).forEach(function(s){ if(who[s].a) who[s].a.cancel(); who[s].e.remove(); }); who = {}; if(ls) ls.textContent = ''; Object.keys(im).forEach(function(n){ var p = im[n].pic; if(p && p.close) p.close(); }); im = {}; }};
  }
};

FP.renderShell = function(f, idx, inner, opts){
  opts = opts || {};
  var t = f.theme || {}, page = f.pages[idx] || {};
  /* Fortschritt: alle Ende-Seiten zählen als derselbe letzte Schritt */
  var es = FP.endStart(f), n = es + 1, pidx = FP.isEnd(f, idx) ? es : Math.min(idx, es);
  var bgImg = page.bgImage || t.bgImage;
  var baseBg = page.bg || t.bg || '#fff';
  var style = FP.themeVars(t) + (t.progH ? '--prh:'+(+t.progH)+'px;' : '') + (t.progRadius != null && t.progRadius !== '' ? '--prr:'+(+t.progRadius)+'px;' : '') + (bgImg ? 'background-image:url(&quot;'+FP.io(bgImg, 1200)+'&quot;);' : (t.bgGrad ? 'background-image:linear-gradient('+(t.bgAngle||180)+'deg,'+baseBg+','+(t.bg2||baseBg)+');' : '')) + (page.bg ? 'background-color:'+page.bg+';--sbg:'+page.bg+';' : '');
  var showProg = t.progress !== 'none' && !page.hideProgress;
  var pct = n > 1 ? Math.round(pidx/(n-1)*100) : 100;
  /* Beta „Fast voll“: der letzte Schritt vor dem Ende steht schon bei 92 %, damit das Ziel sichtbar nah ist */
  if(t.progNear && n > 2 && pidx === n - 2) pct = Math.max(pct, 92);
  var prog = '';
  if(showProg){
    var pf = t.progFill && t.progFill !== 'solid' ? ' pf-'+t.progFill : '', pa = ' pa-'+(t.progAnim || 'smooth');
    if(t.progress === 'steps'){ prog = '<div class="fp-steps'+pf+pa+'">'; for(var i=0;i<n;i++) prog += '<i class="'+(i<=pidx?'on':'')+(i===pidx?' cur':'')+'"></i>'; prog += '</div>'; }
    else prog = '<div class="fp-prog'+pf+pa+'" role="progressbar" aria-label="Fortschritt" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'" aria-valuetext="'+pct+' %"><i data-pct="'+Math.max(pct,4)+'" style="width:'+Math.max(pct,4)+'%"></i></div>';
    /* Beschriftung: „Schritt 2 von 6“, „40 %“ oder „Noch 3 Schritte“ */
    var left = n - 1 - pidx, pl = t.progLabel === 'steps' ? 'Schritt '+(pidx+1)+' von '+n : t.progLabel === 'percent' ? pct+' %' : t.progLabel === 'left' ? (left <= 0 ? 'Geschafft' : left === 1 ? 'Noch 1 Schritt' : 'Noch '+left+' Schritte') : '';
    if(pl) prog = '<div class="fp-progw"><span class="fp-progl">'+pl+'</span>'+prog+'</div>';
  }
  var lgH = +t.logoH || 28, logoIn = t.logoImg ? '<img '+FP.ioImg(t.logoImg, Math.round(lgH*5)+'px', 640)+' alt="'+esc(t.logoText||'Logo')+'" height="'+lgH+'" style="height:'+lgH+'px;width:auto;max-height:none;object-fit:contain;max-width:'+(lgH*5)+'px">' : t.logoText ? esc(t.logoText) : '';
  /* Klick aufs Logo: zur ersten Seite des Funnels oder zu einer Adresse (z. B. Website des Betriebs) */
  var logo = !logoIn ? '' : opts.edit || !t.logoLink ? '<div class="fp-logo">'+logoIn+'</div>'
    : t.logoLink === 'url' && t.logoUrl ? '<a class="fp-logo fp-logo-l" href="'+esc(t.logoUrl)+'"'+(t.logoNewTab?' target="_blank" rel="noopener"':'')+'>'+logoIn+'</a>'
    : t.logoLink === 'start' ? '<button type="button" class="fp-logo fp-logo-l" data-act="logo" aria-label="Zur Startseite">'+logoIn+'</button>' : '<div class="fp-logo">'+logoIn+'</div>';
  if(t.chat){
    var cav = t.chatAvatar ? 'background-image:url(&quot;'+esc(t.chatAvatar)+'&quot;)' : '';
    logo = '<div class="fp-chathd"><span class="av" style="'+cav+'">'+(t.chatAvatar ? '' : esc(FP.chatIni(t.chatName)))+'</span><span class="nm"><b>'+esc(t.chatName || t.logoText || 'Dein Team')+'</b><small>'+esc(t.chatRole || 'Antwortet in der Regel sofort')+'</small></span></div>';
    style += t.chatAvatar ? '--cav:url(&quot;'+esc(t.chatAvatar)+'&quot;);--cini:&quot;&quot;;' : '--cini:&quot;'+esc(FP.chatIni(t.chatName))+'&quot;;';
  }
  if(page.hideLogo && !t.chat) logo = ''; /* Logo nur auf dieser Seite ausblenden */
  /* Zurück als dezenter Text-Link unter dem Fortschrittsbalken (statt Pfeil neben dem Logo); im Editor als Vorschau ab Seite 2 */
  var bkLink = t.backStyle === 'link' && !t.chat && (opts.back || (opts.edit && idx > 0 && page.allowBack !== false && t.backButton !== false));
  var bkl = bkLink ? '<div class="fp-bkl"><button type="button" class="fp-bk"'+(opts.edit ? ' tabindex="-1"' : ' data-act="back"')+'>'+IC.back+'<span>'+esc(t.backLabel || 'Zurück')+'</span></button></div>' : '';
  var ob = opts.back && !bkLink;
  var head = (logo || ob) ? '<div class="fp-head'+(t.chat?' left':'')+(t.logoAlign==='left'?' left':'')+(ob?' hb':'')+'">'+(ob?'<button class="fp-back" data-act="back" aria-label="Zurück">'+IC.back+'</button>':'')+logo+'</div>' : '';
  var ov = bgImg ? '<div class="fp-ov" style="background:'+(t.overlay||'rgba(0,0,0,.35)')+'"></div>' : '';
  var top = (head || prog || bkl) ? '<div class="fp-top">'+(t.progressTop?prog+head:head+prog)+bkl+'</div>' : '<div style="height:var(--tpt,10px)"></div>';
  var foot = FP.footer(f, opts.edit);
  /* Titelbild-Seite: Kopfzeile liegt über dem Bild; ist es das einzige Element, liegt auch die Fußzeile darüber */
  var cvB = (page.blocks || [])[0] && page.blocks[0].type === 'cover' ? page.blocks[0] : null, cvSolo = cvB && page.blocks.length === 1;
  if(cvSolo && foot){ var tf = f.theme || {}; style += '--cvfh:'+((tf.footBadge ? 46 : 0) + (FP.footLinks(f, opts.edit).length ? 26 : 0) + (tf.footer ? 34 : 0) + 14)+'px;'; }
  /* Lebendige Szene: Himmel hinter allem, Diorama zwischen Kopfzeile und Inhalt; abends heller Text */
  var scH = opts.sc || '', scN = scH && FP.scState(f, idx, opts.answers).n;
  if(scN) style += '--tx:#fff;--mt:#c3cae8;--sf:rgba(255,255,255,.1);--bg:#1c2550;background-color:#1c2550;';
  var cls = 'fp'+(scH ? ' has-sc' : '')+(scN ? ' sc-n' : '')+(opts.edit?' is-edit':'')+(page.wide?' wide':'')+(cvB ? ' has-cv' : '')+(cvSolo ? ' cv-solo' : '')+(t.inputStyle&&t.inputStyle!=='outline'?' in-'+t.inputStyle:'')+(t.optStyle&&t.optStyle!=='filled'?' opt-'+t.optStyle:'')+(t.progressTop?' prog-top':'')+FP.fxCls(t);
  /* Eigenes CSS: im Live-Funnel global; in Vorschauen (mehrere Funnels auf einer Seite) auf diesen Funnel begrenzt */
  var fsid = opts.scope ? String(f.id || 'f').replace(/[^\w-]/g,'') : '';
  var raw = t.customCss ? String(t.customCss).replace(/<\/style/gi,'') : '';
  var css = raw ? '<style>'+(fsid ? '@scope ([data-fs="'+fsid+'"]) {\n'+raw+'\n}' : raw)+'</style>' : '';
  /* Schwebender Kontakt-Knopf (Anruf / WhatsApp) – nicht bei Einbettung in fremde Websites */
  if(t.fab && !opts.noFab && (t.fabPhone || t.fabWa)){
    var tel = String(t.fabPhone || '').replace(/[^\d+]/g, ''), wa = String(t.fabWa || '').replace(/\D/g, '').replace(/^0+/, '49');
    var waUrl = wa ? 'https://wa.me/' + wa + (t.fabText ? '?text=' + encodeURIComponent(t.fabText) : '') : '';
    var fabFace = t.fabImg ? '<span class="fp-ph" style="background-image:url(&quot;'+esc(t.fabImg)+'&quot;)"></span>' : (tel && !wa ? FP.ICONS.phone : wa && !tel ? FP.WA : FP.ICONS.chat);
    var one = !(tel && wa), lnk = tel ? 'tel:' + tel : waUrl;
    opts.fab = '<div class="fp-fabw'+(t.stickyCta || FP.dockOn(f, idx) ? ' up' : '')+(t.fabSide === 'left' ? ' left' : '')+' fs-'+(t.fabStyle || 'brand')+(t.fabSize === 'sm' ? ' sm' : '')+'"><div class="fp-fab" data-fab>'
      + (one ? '' : '<div class="fp-fabm"><a class="fp-fabo" href="tel:'+esc(tel)+'">'+FP.ICONS.phone+'<span>Anrufen</span></a><a class="fp-fabo" href="'+esc(waUrl)+'" target="_blank" rel="noopener">'+FP.WA+'<span>WhatsApp</span></a></div>')
      + (t.fabLabel ? '<span class="fp-fabl">'+esc(t.fabLabel)+'</span>' : '')
      + (one ? '<a class="fp-fabb" href="'+esc(lnk)+'"'+(tel ? '' : ' target="_blank" rel="noopener"')+' aria-label="'+(tel ? 'Anrufen' : 'WhatsApp')+'">'+fabFace+'</a>' : '<button type="button" class="fp-fabb" data-act="fab" aria-expanded="false" aria-label="Kontakt aufnehmen">'+fabFace+'</button>')
      + '</div></div>';
  }
  /* Desktop: geteilter Bildschirm – Bild fest auf einer Seite, Fragen auf der anderen (auf dem Handy unsichtbar) */
  var spImg = !t.chat && t.split && !scH ? (page.splitImg || t.splitImg || '') : '';
  if(spImg){
    var slq = FP.lqSrc(spImg);
    return '<div class="'+cls+' split'+(t.splitSide === 'right' ? ' sp-r' : '')+'"'+(fsid?' data-fs="'+fsid+'"':'')+' style="'+style+'">'+css+'<div class="fp-sp"><div class="fp-spm" style="background-image:url(&quot;'+esc(spImg)+'&quot;)'+(slq?',url(&quot;'+slq+'&quot;)':'')+'"></div><div class="fp-spc">'+ov+top+'<div class="fp-body" role="main">'+inner+'</div>'+foot+'</div></div>'+(opts.fab||'')+(opts.overlay||'')+'</div>';
  }
  return '<div class="'+cls+'"'+(fsid?' data-fs="'+fsid+'"':'')+' style="'+style+'">'+css+ov+top+scH+'<div class="fp-body" role="main">'+inner+'</div>'+foot+(opts.fab||'')+(opts.overlay||'')+'</div>';
};

/* ---------- Konfetti: fällt von oben, nach erfolgreicher Anfrage auf der Danke-Seite ---------- */
/* Beta-Effekte (Editor → Beta): flache Theme-Schlüssel fx…, damit sie später ohne Umbau in die normalen Bereiche wandern */
FP.fxCls = function(t){ return (t.fxSubmit?' fx-sub':'')+(t.fxMicro?' fx-mic':'')+(t.fxInputs?' fx-in':'')+(t.fxProg?' fx-prog':'')+(t.fxNext?' fx-next':''); };
FP.TAP_STYLES = [['jelly','Gummi'],['ring','Rundlauf-Rahmen'],['spark','Funken'],['shine','Glanz'],['pulse','Puls'],['tilt','Kippen'],['stars','Sterne'],['confetti','Konfetti'],['fill','Farbwelle']];
FP.TAP_HINT = {jelly:'Federt kurz wie Gummi, breiter und dann höher.', ring:'Eine Lichtkante läuft einmal um den Rahmen.', spark:'Funken springen aus dem Haken oder dem Fingerpunkt.', shine:'Ein Glanzstreifen zieht darüber, ein Lichthof breitet sich aus.', pulse:'Zwei Ringe laufen vom Rand nach außen.', tilt:'Kippt in 3D zum Finger hin und federt zurück.', stars:'Kleine Sterne steigen auf und drehen sich.', confetti:'Ein kleiner Konfetti-Schwall springt hoch und fällt.', fill:'Die Farbe läuft vom Fingerpunkt über die Fläche und blendet aus.'};
FP.TAP_RATE = {jelly:1, spark:1, stars:1, confetti:1, tilt:1};
FP.CONF_STYLES = [['','Klassisch'],['stars','Sterne'],['hearts','Herzen'],['emoji','Emojis'],['cannons','Seitenkanonen']];
FP.confShape = {
  star:function(){ var p = new Path2D(); for(var i = 0; i < 10; i++){ var r = i % 2 ? .42 : 1, a = -Math.PI / 2 + i * Math.PI / 5; p[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); return p; },
  heart:function(){ var p = new Path2D(); p.moveTo(0, .35); p.bezierCurveTo(-.1, .25, -1, -.2, -.55, -.7); p.bezierCurveTo(-.3, -.95, 0, -.75, 0, -.45); p.bezierCurveTo(0, -.75, .3, -.95, .55, -.7); p.bezierCurveTo(1, -.2, .1, .25, 0, .35); p.closePath(); return p; }
};
FP.emojiSplit = function(s){
  s = String(s || '').replace(/\s+/g, '');
  if(!s) return [];
  if(typeof Intl !== 'undefined' && Intl.Segmenter) return [].map.call(Array.from(new Intl.Segmenter('de', {granularity:'grapheme'}).segment(s)), function(x){ return x.segment; });
  return Array.from(s);
};
/* ---------- Konfetti: fällt von oben, nach erfolgreicher Anfrage auf der Danke-Seite ----------
   Varianten (theme.fxConf): klassisch, Sterne, Herzen, Emojis (theme.fxConfEmoji) oder zwei Kanonen von unten */
FP.confetti = function(host, f, opt){
  opt = opt || {}; if(!host) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var t = (f && f.theme) || {}, cols = [t.primary || '#3A86FF', '#FFC700', '#FF4D6D', '#2EC4B6', '#3A86FF', '#8338EC', '#FB5607', t.primary || '#2EC4B6'];
  var kind = opt.kind != null ? opt.kind : (t.fxConf || ''), emo = kind === 'emoji' ? FP.emojiSplit(t.fxConfEmoji || '🎉✨💛') : [];
  if(kind === 'emoji' && !emo.length) kind = '';
  if(kind === 'hearts') cols = [t.primary || '#FF4D6D', '#FF4D6D', '#FF8FAB', '#E5383B', '#FFB3C6'];
  var shp = kind === 'stars' ? FP.confShape.star() : kind === 'hearts' ? FP.confShape.heart() : null;
  var cv = document.createElement('canvas'), ctx = cv.getContext('2d'); if(!ctx) return;
  cv.className = 'fp-conf' + (opt.contained ? ' in' : ''); cv.setAttribute('aria-hidden', 'true');
  host.appendChild(cv); if(opt.contained) cv.style.top = (host.scrollTop || 0) + 'px'; /* im Editor: sichtbarer Bereich des Handys */
  var dpr = Math.min(2, window.devicePixelRatio || 1), W, H;
  var size = function(){ var r = opt.contained ? {width:host.clientWidth, height:host.clientHeight} : {width:innerWidth, height:innerHeight}; W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size();
  var cannon = kind === 'cannons' && !reduce, n = reduce ? 36 : Math.round(Math.min(180, Math.max(90, W / 2.6))) * (emo.length || shp ? .6 : 1), ps = [];
  for(var i = 0; i < n; i++){
    var q = {x:Math.random() * W, y:-20 - Math.random() * H * .45, w:6 + Math.random() * 6, h:8 + Math.random() * 10, c:cols[i % cols.length], vy:reduce ? 1 + Math.random() : 2 + Math.random() * 3, vx:(Math.random() - .5) * 1.4, r:Math.random() * 6.3, vr:(Math.random() - .5) * .25, sw:Math.random() * 6.3, k:Math.random() < .22 ? 'c' : 'r'};
    if(shp){ q.k = 's'; q.w = 7 + Math.random() * 7; q.vr *= .5; }
    if(emo.length){ q.k = 'e'; q.e = emo[i % emo.length]; q.w = 16 + Math.random() * 12; q.vr *= .35; }
    if(cannon){ var left = i % 2 === 0, ang = (left ? -1 : 1) * (.18 + Math.random() * .42) * Math.PI / 2, sp = 12 + Math.random() * 10;
      q.x = left ? -8 : W + 8; q.y = H + 10; q.vx = (left ? 1 : -1) * Math.abs(Math.sin(ang)) * sp; q.vy = -Math.cos(ang) * sp * (1 + H / 1100); q.dl = Math.random() * 260; }
    ps.push(q);
  }
  var start = performance.now(), dur = reduce ? 2200 : cannon ? 3800 : 4200, raf;
  var tick = function(now){
    var el = now - start, fade = el > dur - 700 ? Math.max(0, (dur - el) / 700) : 1;
    if(opt.contained) cv.style.top = (host.scrollTop || 0) + 'px'; /* beim Scrollen im Handy mitgehen */
    ctx.clearRect(0, 0, W, H);
    ps.forEach(function(p){
      if(cannon){ if(el < p.dl) return; p.vy += .26; p.vx *= .985; p.vy = Math.min(p.vy, 4.6); p.x += p.vx + Math.sin(p.sw) * .6; p.y += p.vy; p.sw += .05; p.r += p.vr; }
      else { p.vy = Math.min(p.vy + (reduce ? .01 : .045), reduce ? 2.2 : 5.2); p.y += p.vy; p.sw += .045; p.x += p.vx + Math.sin(p.sw) * (reduce ? .3 : .9); p.r += reduce ? 0 : p.vr; }
      if(p.y > H + 30) return;
      ctx.save(); ctx.globalAlpha = fade; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      if(p.k === 'e'){ ctx.font = p.w + 'px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.e, 0, 0); }
      else if(p.k === 's'){ ctx.scale(p.w * Math.max(.35, Math.abs(Math.cos(p.sw))), p.w); ctx.fill(shp); }
      else if(p.k === 'c'){ ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 6.283); ctx.fill(); }
      else { ctx.scale(1, Math.cos(p.sw * 2)); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); } /* Drehen um die eigene Achse wirkt räumlich */
      ctx.restore();
    });
    if(el < dur && cv.isConnected) raf = requestAnimationFrame(tick); else cv.remove();
  };
  raf = requestAnimationFrame(tick);
  return function(){ cancelAnimationFrame(raf); cv.remove(); };
};
/* ---------- Schiebe-Regler (Button-Variante "slide"): Kreis nach rechts schieben wie beim iPhone-Entsperren.
   Am Ende eine Animation (fill, pill, confetti, glow) und eigene Beschriftung, danach die normale Button-Aktion. ---------- */
FP.SLIDE_ANIMS = [['fill','Füllen'],['pill','Zusammenziehen mit Haken'],['confetti','Konfetti'],['glow','Leuchten']];
FP.slideTexts = function(p){ var sub = p.action === 'submit'; return [p.slideText || (sub ? 'Zum Absenden schieben' : 'Schieben zum Starten'), p.slideDone || (sub ? 'Gesendet' : 'Los geht’s')]; };
FP.slideHtml = function(b, edit){
  var p = b.props, tx = FP.slideTexts(p), st = (p.btnBg ? '--p:' + p.btnBg + ';' : '') + (p.btnColor ? '--pt:' + p.btnColor + ';' : '');
  var chev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5l7 7-7 7"/></svg>';
  var ck = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  return '<div class="fp-sl sa-' + (p.slideAnim || 'fill') + (p.slideHint === false ? ' nohint' : '') + (edit ? ' is-ed' : '') + '" data-sl="' + b.id + '" style="' + st + '">'
    + '<span class="slf" aria-hidden="true"></span><span class="slt" aria-hidden="true">' + FP.esc(tx[0]) + '</span>'
    + '<span class="sld" aria-live="polite"><i class="slck">' + ck + '</i><b>' + FP.esc(tx[1]) + '</b></span>'
    + '<button type="button" class="slk" aria-label="' + FP.esc(tx[0]) + '"' + (edit ? ' tabindex="-1"' : '') + '><i class="slar">' + chev + '</i><i class="slck">' + ck + '</i></button>'
    + '<span hidden data-act="btn" data-bid="' + b.id + '"></span></div>';
};
/* ---------- Tipp-Effekte: Antwort, Chip, Häkchen oder Button bekommt beim Antippen mehr "Bums".
   Einstellung: Funnel (theme.fxTap / fxBtn) → Seite (page.tapFx / btnFx) → Element (props.tapFx); "none" schaltet aus.
   Farben: Hauptfarbe, eigene Farbe oder Verlauf (fxTapC/fxTapC1/fxTapC2 bzw. am Element tapC/tapC1/tapC2) als --fx1/--fx2.
   Ring, Funken, Glanz usw. liegen als Ebene über dem Element (im nächsten positionierten Vorfahren), damit nichts abgeschnitten wird. ---------- */
FP.tapCfg = function(theme, page, b, isBtn){
  var t = theme || {}, pg = page || {}, p = (b && b.props) || {};
  var k = p.tapFx || (isBtn ? pg.btnFx : pg.tapFx) || (isBtn ? t.fxBtn : t.fxTap) || '';
  if(!k || k === 'none') return null;
  var own = p.tapFx && p.tapC, c = own ? p.tapC : t.fxTapC, c1 = own ? p.tapC1 : t.fxTapC1, c2 = own ? p.tapC2 : t.fxTapC2;
  if(c === 'main' || !c) return {k:k};
  return {k:k, c1:c1 || '', c2:c === 'grad' ? (c2 || c1 || '') : ''};
};
/* Desktop-Vergrößerung (CSS zoom auf der Funnel-Seite): Mauskoordinaten sind Bildschirm-Pixel,
   Maße und Positionen im Element sind ungezoomt. zoomOf(el) rechnet um, ohne Zoom ist es 1. */
FP.zoomOf = function(el){ var w = el && el.offsetWidth; if(!w) return 1; var z = el.getBoundingClientRect().width / w; return z > 0 && Math.abs(z - 1) > .01 ? z : 1; };
FP.fxHit = function(el, cfg, ev, target){
  if(!el || !cfg) return;
  if(typeof cfg === 'string') cfg = {k:cfg};
  var kind = cfg.k, rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, tg = target || el;
  var vars = function(n){ if(cfg.c1){ n.style.setProperty('--fx1', cfg.c1); n.style.setProperty('--fx2', cfg.c2 || cfg.c1); } else { n.style.removeProperty('--fx1'); n.style.removeProperty('--fx2'); } };
  var restart = function(n, c, ms){ n.classList.remove(c); void n.offsetWidth; n.classList.add(c); clearTimeout(n['__'+c]); n['__'+c] = setTimeout(function(){ n.classList.remove(c); }, ms || 900); };
  vars(tg); restart(el, 'fx-ck');
  var host = tg.offsetParent; if(!host) return;
  var hz = FP.zoomOf(host), hr0 = null, rect = function(){ var r = tg.getBoundingClientRect(), hr = hr0 || (hr0 = host.getBoundingClientRect()); return {cx:((r.left + r.right) / 2 - hr.left) / hz - host.clientLeft + host.scrollLeft, cy:((r.top + r.bottom) / 2 - hr.top) / hz - host.clientTop + host.scrollTop, r:r}; };
  var layer = function(cls, ms, pad){
    pad = pad || 0;
    var g = rect(), w = tg.offsetWidth + pad * 2, h = tg.offsetHeight + pad * 2, rad = getComputedStyle(tg).borderTopLeftRadius;
    var n = document.createElement('span'); n.className = cls + (rm ? ' rm' : ''); n.setAttribute('aria-hidden', 'true');
    n.style.cssText = 'left:' + (g.cx - w / 2) + 'px;top:' + (g.cy - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:' + (pad && /px$/.test(rad) ? (parseFloat(rad) + pad) + 'px' : rad);
    vars(n); host.appendChild(n); setTimeout(function(){ n.remove(); }, ms); return n;
  };
  /* Ursprung für Partikel: Haken, sonst Fingerpunkt, sonst Mitte (relativ zur Ebene) */
  var origin = function(n){
    var sr = n.getBoundingClientRect(), ck = el.querySelector('.chk,.box'), z = FP.zoomOf(n);
    if(ck && ck.offsetParent){ var kr = ck.getBoundingClientRect(); return [(kr.left + kr.width / 2 - sr.left) / z, (kr.top + kr.height / 2 - sr.top) / z]; }
    if(ev && ev.clientX && ev.clientX >= sr.left && ev.clientX <= sr.right && ev.clientY >= sr.top && ev.clientY <= sr.bottom) return [(ev.clientX - sr.left) / z, (ev.clientY - sr.top) / z];
    return [sr.width / 2 / z, sr.height / 2 / z];
  };
  if(kind === 'jelly') restart(tg, 'fx-jel');
  else if(kind === 'ring'){ var rg = layer('fx-ring', 760, 4), d = Math.ceil(Math.hypot(tg.offsetWidth, tg.offsetHeight)) + 12; rg.innerHTML = '<i><b style="width:' + d + 'px;height:' + d + 'px"></b></i>'; }
  else if(kind === 'shine'){ layer('fx-shn', 700).innerHTML = '<i></i>'; }
  else if(kind === 'pulse'){
    var pl = function(c){ var n = layer(c, 700); n.style.setProperty('--psx', (1 + 26 / Math.max(tg.offsetWidth, 1)).toFixed(3)); n.style.setProperty('--psy', (1 + 26 / Math.max(tg.offsetHeight, 1)).toFixed(3)); };
    pl('fx-pls'); setTimeout(function(){ if(tg.isConnected) pl('fx-pls b2'); }, 130); restart(tg, 'fx-jel');
  }
  else if(kind === 'fill'){
    var fl = layer('fx-fil', 720), o0 = origin(fl), R = Math.hypot(Math.max(o0[0], fl.offsetWidth - o0[0]), Math.max(o0[1], fl.offsetHeight - o0[1]));
    fl.innerHTML = '<i style="left:' + o0[0] + 'px;top:' + o0[1] + 'px;width:' + (R * 2) + 'px;height:' + (R * 2) + 'px"></i>';
  }
  else if(kind === 'tilt'){
    var tr = tg.getBoundingClientRect(), tx = ev && ev.clientX ? (ev.clientX - tr.left) / tr.width - .5 : 0, ty = ev && ev.clientY ? (ev.clientY - tr.top) / tr.height - .5 : .5;
    var lim = Math.max(4, Math.min(14, 2400 / Math.max(tr.width, 1)));
    tg.style.setProperty('--trx', (-ty * lim).toFixed(2) + 'deg'); tg.style.setProperty('--try', (tx * lim * 1.4).toFixed(2) + 'deg');
    restart(tg, 'fx-tlt');
  }
  else if(kind === 'spark' || kind === 'stars' || kind === 'confetti'){
    restart(tg, 'fx-jel');
    if(rm) return;
    var sp = layer('fx-spk', kind === 'confetti' ? 1000 : 900), o = origin(sp), hh = kind === 'spark' ? '<u style="left:' + o[0] + 'px;top:' + o[1] + 'px"></u>' : '', i, a, dist, z;
    var at = function(x){ return 'left:' + o[0] + 'px;top:' + o[1] + 'px;' + x; };
    if(kind === 'spark') for(i = 0; i < 10; i++){
      a = (i / 10) * Math.PI * 2 + (Math.random() - .5) * .5; dist = 22 + Math.random() * 18; z = 4 + Math.random() * 3;
      hh += '<i class="' + (i % 3 ? '' : 'lt') + '" style="' + at('width:' + z + 'px;height:' + z + 'px;--x:' + (Math.cos(a) * dist).toFixed(1) + 'px;--y:' + (Math.sin(a) * dist).toFixed(1) + 'px;animation-delay:' + Math.round(Math.random() * 40) + 'ms') + '"></i>';
    }
    else if(kind === 'stars') for(i = 0; i < 6; i++){
      z = 14 + Math.random() * 8;
      hh += '<s class="' + (i % 2 ? 'b' : '') + '" style="' + at('width:' + z + 'px;height:' + z + 'px;--x:' + ((Math.random() - .5) * 70).toFixed(1) + 'px;--y:' + (-34 - Math.random() * 30).toFixed(1) + 'px;--r:' + Math.round((Math.random() - .5) * 140) + 'deg;animation-delay:' + (i * 45) + 'ms') + '"><svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z"/></svg></s>';
    }
    else for(i = 0; i < 16; i++){
      a = -Math.PI / 2 + (Math.random() - .5) * 2.2; dist = 30 + Math.random() * 34;
      hh += '<em class="c' + (i % 4) + '" style="' + at('--x:' + (Math.cos(a) * dist).toFixed(1) + 'px;--y:' + (Math.sin(a) * dist).toFixed(1) + 'px;--f:' + (26 + Math.random() * 30).toFixed(0) + 'px;--r:' + Math.round((Math.random() - .5) * 720) + 'deg;animation-delay:' + Math.round(Math.random() * 50) + 'ms') + '"></em>';
    }
    sp.innerHTML = hh;
  }
};
/* Wie lange ein Effekt braucht, bis die nächste Seite kommen darf (ms) */
FP.tapWait = function(cfg){ return !cfg ? 0 : cfg.k === 'ring' ? 520 : cfg.k === 'confetti' || cfg.k === 'stars' ? 460 : 360; };
/* ---------- Absende-Moment (Beta): Button wird zum Kreis, lädt, zeichnet einen Haken,
   dann wächst eine Fläche in der Hauptfarbe aus dem Button über den Bildschirm. done() baut darunter die Danke-Seite. ---------- */
FP.fxSent = function(btn, host, contained, vars, done, noOverlay){
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, T = function(fn, ms){ setTimeout(fn, ms); };
  var ck = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var overlay = function(){
    var ov = document.createElement('div'); ov.className = 'fx-sent' + (contained ? ' in' : '') + (rm ? ' rm' : ''); ov.setAttribute('role', 'status'); ov.setAttribute('aria-live', 'polite');
    ov.style.cssText = vars + (contained ? 'top:' + (host.scrollTop || 0) + 'px;height:' + host.clientHeight + 'px;' : '');
    ov.innerHTML = '<div class="fxs-c"><span class="fxs-k">' + ck + '</span><b>Gesendet</b></div>';
    host.appendChild(ov);
    var r = ov.getBoundingClientRect(), b = btn && btn.isConnected ? btn.getBoundingClientRect() : null, oz = FP.zoomOf(ov);
    ov.style.setProperty('--x', (b ? b.left + b.width / 2 - r.left : r.width / 2) / oz + 'px'); ov.style.setProperty('--y', (b ? b.top + b.height / 2 - r.top : r.height / 2) / oz + 'px');
    void ov.offsetWidth; ov.classList.add('on');
    if(navigator.vibrate && !rm) try{ navigator.vibrate([10, 50, 16]); }catch(x){}
    T(function(){
      if(done) done();
      if(contained) ov.style.top = (host.scrollTop || 0) + 'px';
      ov.classList.add('out'); T(function(){ ov.remove(); }, 420);
    }, rm ? 900 : 1150);
  };
  if(!btn){ overlay(); return; }
  btn.setAttribute('aria-busy', 'true');
  if(rm){ btn.classList.add('busy'); T(function(){ btn.classList.remove('busy'); btn.classList.add('ok'); }, 300); T(function(){ if(noOverlay || !host){ if(done) done(); } else overlay(); }, 650); return; }
  var cs = getComputedStyle(btn), rad = cs.borderTopLeftRadius || '12px', w = btn.offsetWidth, hh = btn.offsetHeight, side = Math.max(0, (w - hh) / 2);
  btn.style.clipPath = 'inset(0 0 0 0 round ' + rad + ')'; void btn.offsetWidth;
  btn.classList.add('fx-morph'); btn.style.clipPath = 'inset(0 ' + side + 'px 0 ' + side + 'px round ' + (hh / 2) + 'px)';
  T(function(){ btn.classList.add('busy'); }, 260);
  T(function(){ btn.classList.remove('busy'); btn.insertAdjacentHTML('beforeend', '<span class="fx-ck">' + ck + '</span>'); btn.classList.add('fx-done'); }, 980);
  T(function(){ if(noOverlay || !host){ if(done) done(); } else overlay(); }, noOverlay || !host ? 1250 : 1380);
};
/* Stellenanzeige für Google: dieselben Angaben, die api/_job.js markiert, müssen auf der Seite stehen. Ausklappbar auf der ersten Seite */
FP.jobInfo = function(f, idx){
  var j = (f.settings || {}).job; if(!j || !j.on || !j.sure || !String(j.desc || '').trim()) return '';
  var first = (f.pages || []).map(function(p, i){ return p.hidden ? -1 : i; }).filter(function(i){ return i >= 0; })[0]; if(idx !== first) return '';
  var ty = {FULL_TIME:'Vollzeit', PART_TIME:'Teilzeit', INTERN:'Ausbildung oder Praktikum', TEMPORARY:'Befristet', CONTRACTOR:'Freie Mitarbeit', OTHER:'Minijob oder andere'}, un = {HOUR:'pro Stunde', MONTH:'pro Monat', YEAR:'pro Jahr'};
  var pay = [j.min, j.max].map(function(x){ return String(x || '').trim(); }), money = pay[0] && pay[1] ? pay[0] + ' bis ' + pay[1] + ' €' : pay[0] || pay[1] ? (pay[0] ? 'ab ' + pay[0] : 'bis ' + pay[1]) + ' €' : '';
  var rows = [['Betrieb', j.org], ['Ort', [j.street, [j.zip, j.city].filter(Boolean).join(' ')].filter(Boolean).join(', ')], ['Beschäftigung', [].concat(j.type || []).map(function(x){ return ty[x]; }).filter(Boolean).join(', ')], ['Gehalt', money ? money + ' ' + (un[j.unit] || '') : ''], ['Bewerben bis', /^\d{4}-\d\d-\d\d$/.test(j.until || '') ? j.until.split('-').reverse().join('.') : '']].filter(function(r){ return r[1]; });
  var txt = String(j.desc).trim().split(/\n{2,}/).map(function(p){ var L = p.split('\n').map(function(x){ return x.trim(); }).filter(Boolean); return L.length && L.every(function(x){ return /^[-•*]\s+/.test(x); }) ? '<ul>' + L.map(function(x){ return '<li>' + esc(x.replace(/^[-•*]\s+/, '')) + '</li>'; }).join('') + '</ul>' : '<p>' + L.map(esc).join('<br>') + '</p>'; }).join('');
  return '<details class="fp-job"><summary>Alle Infos zur Stelle</summary><div><h2>' + esc(j.title) + '</h2><dl>' + rows.map(function(r){ return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>' + txt + '</div></details>';
};
FP.renderPage = function(f, idx, ctx){
  var page = f.pages[idx]; if(!page) return '';
  ctx = ctx || {}; ctx.f = f; ctx.answers = ctx.answers || {};
  if(FP.isDlg(f)) return FP.dlgPage(f, idx, ctx);
  var t = f.theme || {};
  var blocks = page.blocks || [], stickyId = null, last = blocks[blocks.length-1];
  var dkOn = FP.dockOn(f, idx), dkB = dkOn ? FP.dockBtn(page) : null, dkH = dkB ? FP.renderBlock(dkB, ctx) : '', dkL = dkB ? dkB.props.label : '';
  if(t.stickyCta && !dkOn && last && last.type === 'button') stickyId = last.id;
  var chat = !!t.chat, nBot = chat ? blocks.filter(function(b){ return FP.CHAT_BOT[b.type]; }).length : 0;
  if(chat) ctx.chat = {i:0};
  var one = function(b, c){ if(dkB && b.id === dkB.id) return ''; var r = FP.renderBlock(b, c || ctx); return b.id === stickyId ? '<div class="fp-sticky">'+r+'</div>' : r; };
  /* Box-Elemente umschließen die nächsten n Elemente (auch verschachtelt) */
  var list = function(arr){ var out = '', i = 0; while(i < arr.length){ var b = arr[i]; if(b.type === 'box' && !chat){ var n = Math.max(0, Math.min(+b.props.count || 0, arr.length - i - 1)); out += one(b, Object.assign({}, ctx, {boxKids:list(arr.slice(i + 1, i + 1 + n))})); i += n + 1; } else if(!chat && b.id !== stickyId && b.props && b.props.half && arr[i + 1] && arr[i + 1].props && arr[i + 1].props.half && arr[i + 1].id !== stickyId){
    /* Paar mit halber Breite: auf Wunsch als Gruppe in der Mitte, Abstand einstellbar */
    var q = arr[i + 1], mid = b.props.halfPos === 'mid' || q.props.halfPos === 'mid', hg = [b.props.halfGap, q.props.halfGap].filter(function(x){ return x != null && x !== '' && isFinite(+x); })[0];
    out += mid ? '<div class="fp-pair" style="--hgp:'+(hg == null ? 16 : Math.max(0, +hg))+'px">'+one(b)+one(q)+'</div>' : one(b)+one(q); i += 2;
  } else { out += one(b); i++; } } return out; };
  var inner = list(blocks);
  /* Chat-Modus: bisherige Antworten als Verlauf, beim ersten Öffnen einer Seite kurz „schreibt …“ */
  var chatIn = chat && nBot > 0 && !ctx.edit && !ctx.noAnim;
  if(chat && !ctx.edit && (ctx.chatHist||[]).length) inner = '<div class="fp-chist">' + ctx.chatHist.map(function(x){ return (x.q ? '<div class="q">'+esc(x.q)+'</div>' : '') + '<div class="a">'+esc(x.a)+'</div>'; }).join('') + '</div>' + (chatIn ? '<div class="fp-typing" aria-hidden="true"><i></i><i></i><i></i></div>' : '') + inner;
  else if(chatIn) inner = '<div class="fp-typing" aria-hidden="true"><i></i><i></i><i></i></div>' + inner;
  /* Glückslos ersetzt den Weiter-Button: Antippen eines Loses führt weiter */
  /* Seite mit „Automatisch weiter“, zu der man zurückgekehrt ist: schon beantwortet, also braucht die Leiste einen Weg nach vorn */
  var dkAn = dkOn && !dkB && (page.blocks || []).some(function(b){ return (b.type === 'choice' || b.type === 'rating') && b.props.autoNext && (ctx.answers || {})[keyOf(b)] != null; }) && !(page.blocks || []).some(function(b){ return b.type === 'button'; });
  if((!FP.hasButton(page) || dkAn) && !FP.isEnd(f, idx) && page.autoButton !== false && !(page.blocks || []).some(function(b){ return b.type === 'lottery'; })){
    var av = t.btnVariant && t.btnVariant !== 'filled' ? t.btnVariant : '';
    var ab = '<div class="fp-b fp-auto" style="margin-top:6px"><button class="fp-btn shadow hic '+av+'" data-act="next"><span>'+esc(page.buttonLabel||t.nextLabel||'Weiter')+'</span>'+FP.BTN_ICONS.arrow+'</button></div>';
    if(dkOn){ dkH = ab; dkL = page.buttonLabel || t.nextLabel || 'Weiter'; } else inner += t.stickyCta ? '<div class="fp-sticky">'+ab+'</div>' : ab;
  }
  if(ctx.edit && !(page.blocks||[]).length) inner = '<div class="fp-empty-drop">Elemente hierher ziehen</div>' + inner;
  /* „Weitermachen“: Banner wie eine iOS-Mitteilung, fährt von oben ein, nach oben wegwischbar */
  var resume = '';
  if(ctx.resume){
    var rt = f.theme || {}, rIcon = rt.logoImg ? '<span class="ri" style="background-image:url(&quot;'+esc(rt.logoImg)+'&quot;)"></span>' : '<span class="ri ri-t">'+esc(String(rt.logoText || f.name || 'T').trim().charAt(0).toUpperCase() || 'T')+'</span>';
    resume = '<div class="fp-resume" role="dialog" aria-live="polite" aria-label="Weitermachen" data-rsw><div class="rc">'+rIcon+'<div class="rt"><b>Willkommen zurück</b><span>Mach dort weiter, wo du aufgehört hast.</span></div></div><div class="ra"><button type="button" class="fp-rsx" data-act="fresh">Neu starten</button><button type="button" class="fp-rsb" data-act="resume">Weitermachen</button></div><i class="rg" aria-hidden="true"></i></div>';
  }
  var anim = ctx.edit || ctx.noAnim || ctx.noPageAnim || chatIn ? '' : (t.animation === 'none' ? '' : ' fp-anim-' + (t.animation||'slide') + (ctx.dir==='back'?' back':''));
  var body = '<div class="fp-page'+(page.vcenter?' v-center':'')+anim+(chat?' chat':'')+(chatIn?' chat-in':'')+'" data-page="'+page.id+'"'+(chat?' style="--dn:'+nBot+'"':'')+'>'+inner+FP.jobInfo(f, idx)+'</div>' + (dkOn ? FP.dockHtml(f, idx, ctx, dkH, stripInk(dkL)) : '');
  return FP.renderShell(f, idx, body, {edit:ctx.edit, back:ctx.back && !FP.loaderOf(page), scope:ctx.scope, noFab:ctx.noFab, overlay:resume, sc:FP.scHtml(f, idx, ctx), answers:ctx.answers});
};

/* ---------- Konfigurator-Leiste (pro Funnel zuschaltbar, Standard aus) ----------
   Schwebt unten auf allen Frage-Seiten, zeigt Auswahl und Preis und übernimmt den Weiter-Button der Seite.
   Hochziehen oder antippen zeigt alle Positionen. Einstellungen flach in f.settings:
   dock, dockFrom, dockTitle, dockNote, dockPrice, dockPriceFrom, dockItems, dockLook, dockBg, dockTx; pro Seite page.noDock. */
FP.dockQ = function(b){ var p = b.props || {}; return (b.type === 'choice' && (p.options || []).length > 0) || b.type === 'slider' || b.type === 'calendar' || (b.type === 'input' && p.inputType === 'number' && !!p.isQuantity); };
FP.dockIdx = function(f, id){ return id ? (f.pages || []).map(function(p){ return p.id; }).indexOf(id) : -1; };
FP.dockStart = function(f){ var i = FP.dockIdx(f, (f.settings || {}).dockFrom); if(i >= 0) return i; var ps = f.pages || []; for(i = 0; i < ps.length; i++) if((ps[i].blocks || []).some(FP.dockQ)) return i; return ps.length; };
FP.dockOn = function(f, i){
  var pg = (f.pages || [])[i], s = f.settings || {}; if(!s.dock || !pg || pg.noDock || (f.theme || {}).chat || FP.loaderOf(pg)) return false;
  if((pg.blocks || []).some(function(b){ return b.type === 'cover'; })) return false;
  if(FP.isEnd(f, i) && !(pg.blocks || []).some(function(b){ return b.type === 'button' && b.props && b.props.action === 'submit'; })) return false;
  return i >= FP.dockStart(f);
};
/* Haupt-Button der Seite: der letzte, der weiterführt oder absendet. Schiebe-Regler bleiben, wo sie sind. */
FP.dockBtn = function(pg){ return (pg.blocks || []).filter(function(b){ var p = b.props || {}; return b.type === 'button' && !p.slide && ['next','submit','page'].indexOf(p.action || 'next') >= 0; }).pop() || null; };
/* Wohin führt Seite i mit diesen Antworten? Logik, Antwort-Ziel, Bewertung, Punktzahl, feste Folgeseite. null = einfach weiter */
FP.routeOf = function(f, page, answers){
  var lg = page.logic || [], routed = null;
  for(var li = 0; li < lg.length; li++){ if(lg[li].goto && FP.logicTest(lg[li], f, answers)) return lg[li].goto; }
  (page.blocks || []).forEach(function(b){
    if(b.type==='choice' && !b.props.multi){
      var v = answers[keyOf(b)], o = (b.props.options||[]).filter(function(o){return o.id===v;})[0];
      if(o && o.goto) routed = o.goto;
    }
  });
  if(!routed) (page.blocks || []).forEach(function(b){
    if(b.type === 'rating' && (b.props.routes||[]).length){
      var rv = answers[keyOf(b)]; if(rv == null) return;
      (b.props.routes||[]).forEach(function(r){ if(!routed && r.goto && rv >= +r.min && rv <= +r.max) routed = r.goto; });
    }
  });
  if(routed) return routed;
  if(page.scoreRoutes && page.scoreRoutes.length){
    var sc = FP.computeTotal(f, answers).score;
    for(var i=0;i<page.scoreRoutes.length;i++){ var r = page.scoreRoutes[i]; if(sc >= +r.min && sc <= +r.max && r.goto) return r.goto; }
  }
  return page.next || null;
};
/* Voraussichtlicher Weg ab Seite i (ohne i), bis zur Ende-Seite */
FP.pathFrom = function(f, i, answers){
  var out = [], ps = f.pages || [], hid = f._hid || {}, seen = {}; seen[i] = 1;
  while(ps[i] && !ps[i].end){
    var bt = FP.dockBtn(ps[i]), id = (bt && bt.props.action === 'page' && bt.props.target) || FP.routeOf(f, ps[i], answers);
    if(id && Object.prototype.hasOwnProperty.call(hid, id)) id = hid[id];
    i = id ? FP.dockIdx(f, id) : i + 1;
    if(i < 0 || i >= ps.length || seen[i]) break; seen[i] = 1; out.push(i);
  }
  return out;
};
/* Alles, was die Leiste zeigt. hist = schon besuchte Seiten, i = aktuelle Seite */
FP.dockModel = function(f, answers, hist, i){
  var s = f.settings || {}, ps = f.pages || [], path = (hist || []).concat([i]).concat(FP.pathFrom(f, i, answers)).filter(function(x, n, a){ return ps[x] && a.indexOf(x) === n; });
  var ans = FP.pathAnswers(f, answers, path.map(function(x){ return ps[x].id; })), tot = FP.computeTotal(f, ans), exact = (s.priceMode || 'exact') === 'exact';
  var pf = FP.dockIdx(f, s.dockPriceFrom), show = s.dockPrice !== false && tot.total > 0 && (pf < 0 || i >= pf), each = show && exact && s.dockItems !== false, rows = [];
  path.forEach(function(x){
    var pg = ps[x], qs = (pg.blocks || []).filter(FP.dockQ);
    qs.forEach(function(b){
      var v = ans[keyOf(b)], p = b.props, r = v == null || v === '' ? null : FP.readable({pages:[{name:pg.name, blocks:[b]}]}, ans)[0], sum = 0, img = '', ic = '';
      var lab = qs.length === 1 && pg.name && !/^seite \d+$/i.test(pg.name) ? pg.name : stripInk(FP.interp(p.question || p.label || pg.name || 'Auswahl', f, ans)).replace(/\*\*|==|__|~~/g, '').replace(/\s+/g, ' ').trim();
      if(r && b.type === 'choice') [].concat(v).forEach(function(id){ var o = p.options.filter(function(q){ return q.id === id; })[0]; if(!o) return; sum += (+o.price || 0) + (+o.unitPrice || 0) * (tot.qty == null ? 1 : tot.qty); if(!img && o.img) img = o.img; if(!ic) ic = o.ic && FP.ICONS[o.ic] ? FP.ICONS[o.ic] : esc(o.icon || ''); });
      rows.push({bid:b.id, page:x, go:(hist || []).indexOf(x) >= 0 && pg.allowBack !== false, label:lab, value:r ? r.value : '', img:img, icon:img ? '' : ic, sum:each ? sum : 0});
    });
  });
  var n = rows.filter(function(r){ return r.value; }).length;
  return {rows:rows, n:n, all:rows.length, total:tot.total, show:show, each:each, base:each && +s.basePrice ? +s.basePrice : 0, baseLabel:s.baseLabel || 'Grundpreis', text:show ? FP.priceText(f, tot.total) : '', title:s.dockTitle || 'Deine Auswahl', note:s.dockNote || '', cur:s.currency, count:n ? n + ' von ' + rows.length + ' gewählt' : 'Noch nichts gewählt'};
};
FP.dockSign = function(n, cur){ return (n < 0 ? '− ' : '+ ') + FP.money(Math.abs(n), cur); };
/* Jede Ziffer ist eine Rolle mit 0–9 und rollt für sich */
FP.dockDigits = function(t){ var k = 0; return String(t).split('').map(function(c){ return /\d/.test(c) ? '<b><span style="--k:'+(k++)+';transform:translateY(-'+(+c * 10)+'%)"><u>0</u><u>1</u><u>2</u><u>3</u><u>4</u><u>5</u><u>6</u><u>7</u><u>8</u><u>9</u></span></b>' : '<s>'+esc(c)+'</s>'; }).join(''); };
FP.dockThumb = function(r){ return r.img ? '<span class="dk-t" style="background-image:url(&quot;'+esc(FP.io(r.img, 256))+'&quot;)"></span>' : '<span class="dk-t ic">'+(r.icon || (r.value ? IC.check : ''))+'</span>'; };
FP.dockStack = function(m){ return m.rows.filter(function(r){ return r.value && (r.img || r.icon); }).slice(-3).map(function(r){ return '<span class="dk-s" data-b="'+esc(r.bid)+'">'+FP.dockThumb(r)+'</span>'; }).join(''); };
FP.dockList = function(m){
  return '<div class="dk-hd">'+esc(m.title)+'</div>'
    + (m.base ? '<div class="dk-r"><span class="dk-t ic">'+FP.ICONS.box+'</span><span class="dk-x"><strong>'+esc(m.baseLabel)+'</strong></span><em>'+esc(FP.money(m.base, m.cur))+'</em></div>' : '')
    + m.rows.map(function(r){ var g = r.go, c = 'dk-r'+(r.value ? '' : ' no'), inn = FP.dockThumb(r)+'<span class="dk-x"><small>'+esc(r.label)+'</small><strong>'+(r.value ? esc(r.value) : 'Noch offen')+'</strong></span>'+(r.sum ? '<em>'+esc(FP.dockSign(r.sum, m.cur))+'</em>' : '')+'<span class="dk-e">'+(g ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>' : '')+'</span>';
      return g ? '<button type="button" class="'+c+'" data-act="dkgo" data-i="'+r.page+'" aria-label="'+esc(r.label+': '+(r.value || 'noch offen')+', ändern')+'">'+inn+'</button>' : '<div class="'+c+'">'+inn+'</div>'; }).join('')
    + (m.note ? '<p class="dk-n">'+esc(m.note)+'</p>' : '');
};
FP.dockHtml = function(f, idx, ctx, btn, label){
  var s = f.settings || {}, hist = ctx.hist, a = ctx.answers;
  if(ctx.edit){ hist = []; for(var i = 0; i < idx; i++) hist.push(i); a = FP.sampleAnswers(f, null, idx + 1); } /* Editor: Beispielantworten */
  var m = FP.dockModel(f, a, hist || [], idx), st = (s.dockBg ? '--dkb:'+esc(s.dockBg)+';' : '') + (s.dockTx ? '--dkc:'+esc(s.dockTx)+';' : '');
  return '<div class="fp-dock'+(s.dockLook === 'dark' ? ' dk-dark' : '')+(btn ? '' : ' nob')+(btn && (String(label || '').length > 13 || m.text.length > 11) ? ' tall' : '')+'" data-dock'+(st ? ' style="'+st+'"' : '')+'><div class="dk-sc" data-act="dkx"></div><div class="dk"><span class="dk-g" data-act="dkt" aria-hidden="true"><i></i></span>'
    + '<div class="dk-w" inert><div class="dk-i">'+FP.dockList(m)+'</div></div>'
    + '<div class="dk-b"><button type="button" class="dk-m" data-act="dkt" aria-expanded="false"><span class="dk-st">'+FP.dockStack(m)+'</span><span class="dk-x"><span class="dk-plus" aria-hidden="true"></span><span class="dk-p'+(m.show ? '' : ' tx')+(m.text.length > 11 ? ' lg' : '')+'" data-v="'+esc(m.text || m.title)+'" aria-hidden="true">'+(m.show ? FP.dockDigits(m.text) : esc(m.title))+'</span><small>'+esc(m.count)+'</small><span class="dk-sr" aria-live="polite">'+esc(m.text)+'</span></span><svg class="dk-c" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button><div class="dk-a">'+(btn || '')+'</div></div></div></div>';
};
/* Stand in eine vorhandene Leiste schreiben: Ziffern rollen, statt neu gezeichnet zu werden */
FP.dockFill = function(d, m, pop){
  var $ = function(q){ return d.querySelector(q); }, pr = $('.dk-p'), t = m.text || m.title, old = pr.getAttribute('data-v');
  $('.dk-i').innerHTML = FP.dockList(m); $('.dk-st').innerHTML = FP.dockStack(m); $('.dk-m small').textContent = m.count;
  if(old !== t){
    pr.setAttribute('data-v', t); pr.classList.toggle('tx', !m.show); pr.classList.toggle('lg', m.text.length > 11); $('.dk-sr').textContent = m.text;
    if(!m.show) pr.textContent = t;
    else {
      if(!pr.querySelector('b') || old.replace(/\d/g, '0') !== t.replace(/\d/g, '0')){ /* andere Stellenzahl: von rechts auffüllen, dann rollen */
        var od = old.replace(/\D/g, '').split(''), tail = t.split('').reverse().map(function(c){ return /\d/.test(c) ? (od.pop() || '0') : c; }).reverse().join('');
        pr.innerHTML = FP.dockDigits(tail); void pr.offsetWidth;
      }
      var nd = t.replace(/\D/g, ''); [].forEach.call(pr.querySelectorAll('b>span'), function(x, i){ x.style.transform = 'translateY(-' + (+nd.charAt(i) * 10) + '%)'; });
    }
  }
  var sl = pop && [].filter.call(d.querySelectorAll('.dk-s'), function(x){ return x.getAttribute('data-b') === pop; })[0];
  if(sl && sl.animate) sl.firstChild.animate([{transform:'scale(1.16)'}, {transform:'none'}], {duration:280, easing:'cubic-bezier(.23,1,.32,1)'});
};
/* Auf- und zuziehen. o = 0…1, beim Ziehen direkt am Finger */
FP.dockO = function(d, o){ d.style.setProperty('--o', o); };
FP.dockSet = function(d, open){
  var w = d.querySelector('.dk-w'), i = d.querySelector('.dk-i'), sc = d.closest('[data-fp-scroll],.scr'), vh = sc ? sc.clientHeight : window.innerHeight;
  d.style.setProperty('--dkm', Math.round(vh * .6) + 'px'); d.style.setProperty('--h', i.offsetHeight + 'px');
  d.classList.remove('drag'); d.classList.toggle('open', open); void d.offsetWidth; FP.dockO(d, open ? 1 : 0);
  d.querySelector('.dk-m').setAttribute('aria-expanded', open); w.toggleAttribute('inert', !open); if(!open) i.scrollTop = 0;
};
/* ---------- Chat-Funnel ----------
   Eigene Funnel-Art (settings.dialog): Der Funnel läuft als durchgehendes Gespräch statt Seite für Seite.
   Jede Seite ist ein Abschnitt des Gesprächs. Überschrift, Text und Bild sind Nachrichten, Fragen stellt der Chat einzeln,
   die Antwort erscheint als eigene Nachricht. Pro Antwort: say = so schreibt es der Besucher, re = Reaktion, em = Emoji-Reaktion.
   Logik, Preise, Absenden und Auswertung laufen über dieselbe Technik wie in jedem Funnel. */
FP.isDlg = function(f){ return !!(((f || {}).settings) || {}).dialog; };
/* b1/b2 = Verlauf außen, g = Verlauf im Fenster (entfällt, wenn ein eigener Hintergrund gesetzt ist) */
FP.DLG_SKINS = {
  aurora: {n:'Aurora',  b1:'#f8cdbe', b2:'#d9cef9', bg:'#f3f8fb', bot:'#f4fdf8', me:'#b7e1ef', ac:'#17323f', g:['#d5e6fc','#fdecd3','#def7e9']},
  flieder:{n:'Flieder', b1:'#e6d8f8', b2:'#f7dbe8', bg:'#f7f5fb', bot:'#ffffff', me:'#dccdf8', ac:'#2f1a4a', g:['#e6dcfb','#fce4ec','#eef0fd']},
  himmel: {n:'Himmel',  b1:'#d5e0ff', b2:'#ffe2d2', bg:'#f2f7fc', bot:'#ffffff', me:'#bfe0f8', ac:'#12364d', g:['#d3e5ff','#fff0e4','#dff2fb']},
  minze:  {n:'Minze',   b1:'#cfeee0', b2:'#eaf1c8', bg:'#f3f9f6', bot:'#ffffff', me:'#bdead2', ac:'#113629', g:['#d2f1e4','#f5f8dc','#dcf5ea']},
  pfirsich:{n:'Pfirsich',b1:'#ffe1cb', b2:'#ffd3dc', bg:'#fdf7f4', bot:'#ffffff', me:'#ffd6bf', ac:'#4a2013', g:['#ffe6d6','#ffe6ea','#fff3e0']},
  pur:    {n:'Pur',     b1:'#f1f1f4', b2:'#e5e5ec', bg:'#ffffff', bot:'#f3f3f6', me:'#e2e2ea', ac:'#17141f'}
};
FP.dlgCol = function(t, k){ t = t || {}; var c = t['dlg_' + k]; return /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : (FP.DLG_SKINS[t.dlgSkin] || FP.DLG_SKINS.aurora)[k]; };
FP.inkOn = function(c){ var h = String(c || '').replace('#', ''); if(h.length < 6) h = h.split('').map(function(x){ return x + x; }).join(''); var n = [0, 2, 4].map(function(i){ var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * n[0] + .7152 * n[1] + .0722 * n[2] > .36 ? '#1d1729' : '#ffffff'; };
FP.dlgVars = function(t){
  var c = function(k){ return FP.dlgCol(t, k); }, g = t.dlg_bg && c('bg') === t.dlg_bg ? null : (FP.DLG_SKINS[t.dlgSkin] || FP.DLG_SKINS.aurora).g;
  g = g || [c('bg'), c('bg'), c('bg')];
  return FP.themeVars(Object.assign({}, t, {primary:c('ac'), primaryText:FP.inkOn(c('ac')), bg:'#ffffff', surface:c('bg'), text:'#1d1729', muted:'#5f586c', radius:14, btnRadius:14, scale:t.scale || 100}))
    + '--b1:'+c('b1')+';--b2:'+c('b2')+';--g1:'+g[0]+';--g2:'+g[1]+';--g3:'+g[2]+';--cbg:'+c('bg')+';--bot:'+c('bot')+';--bott:'+FP.inkOn(c('bot'))+';--me:'+c('me')+';--met:'+FP.inkOn(c('me'))+';';
};
FP.DLG_INP = {text:1, email:1, tel:1, number:1, textarea:1};
FP.dlgAi = function(f){ return FP.isDlg(f) && !!f.settings.dlgAi; };
FP.dlgName = function(t){ t = t || {}; return t.chatName || t.logoText || 'Dein Team'; };
/* Gezeichnete Avatare (@1 bis @4), solange kein echtes Foto hochgeladen ist */
FP.DLG_FACES = {'@1':['#e2d3f6','#3a2440','#f1c3a4','#7a5bd0','<path d="M18 30c-3-17 8-22 15-21 10 0 17 8 14 24 2 6 1 12-2 15H19c-3-4-3-11-1-18z"/>','<path d="M20 29c6-1 11-4 14-9 2 5 6 8 11 9-1-10-5-15-12-15s-12 5-13 15z"/>'],
  '@2':['#cfe6f7','#5b3a26','#e9b48f','#2f6f96','','<path d="M19 28c-2-12 5-18 14-17 8-1 14 5 12 17-2-5-4-8-7-9-5 2-11 2-15 1-2 2-3 5-4 8z"/>'],
  '@3':['#d3efdf','#1f1a1c','#a9714f','#e08a5c','<circle cx="32" cy="9" r="6.5"/>','<path d="M19 29c-2-13 5-18 13-18s15 5 13 18c-3-6-7-9-13-9s-10 3-13 9z"/>'],
  '@4':['#ffdccb','#b98a52','#f5cfb2','#35485f','','<path d="M19 27c-1-10 5-16 14-15 8 0 13 6 12 15-2-3-3-5-4-8-7 1-14 0-18-1-2 3-3 6-4 9z"/><path d="M20 35c1 10 6 14 12 14s11-4 12-14c-3 4-7 5-12 5s-9-1-12-5z"/>']};
FP.dlgFace = function(v){ var c = FP.DLG_FACES[v]; if(!c) return v;
  return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="'+c[0]+'"/><g fill="'+c[1]+'">'+c[4]+'</g><path d="M10 66c0-13 9-19 22-19s22 6 22 19z" fill="'+c[3]+'"/><path d="M27 40h10v8c0 3-2 5-5 5s-5-2-5-5z" fill="'+c[2]+'"/><ellipse cx="32" cy="31" rx="12.5" ry="14.5" fill="'+c[2]+'"/><g fill="'+c[1]+'">'+c[5]+'</g><g fill="#2a1b24"><circle cx="27" cy="31" r="1.5"/><circle cx="37" cy="31" r="1.5"/></g><path d="M28 37.5c2.5 2.4 5.500 2.4 8 0" fill="none" stroke="#2a1b24" stroke-width="1.600" stroke-linecap="round"/></svg>').replace(/'/g, '%27'); };
FP.dlgAvs = function(t){ t = t || {}; return [t.chatAvatar, t.chatAvatar2, t.chatAvatar3].filter(Boolean).map(FP.dlgFace); };
FP.baseBg = function(f){ return FP.isDlg(f) ? FP.dlgCol(f.theme, 'bg') : ((f || {}).theme || {}).bg || '#fff'; };
FP.dlgAv = function(t){ var a = FP.dlgAvs(t)[0]; return a ? '<span class="dl-av" style="background-image:url(&quot;'+esc(FP.io(a, 128))+'&quot;)"></span>' : '<span class="dl-av ini">'+esc(FP.chatIni(FP.dlgName(t)))+'</span>'; };
FP.dlgWho = function(t){ return '<span class="dl-who">'+FP.dlgAv(t)+'<b>'+esc(FP.dlgName(t))+'</b></span>'; };
/* Frage des Elements: die Beschriftung stellt der Chat als Nachricht */
FP.dlgQ = function(b){ var p = b.props || {}; return b.type === 'choice' ? [p.question, p.desc].filter(Boolean).join('\n') : (p.label || ''); };
FP.DLG_ASK = {choice:1, rating:1, slider:1, calendar:1, upload:1, signature:1, input:1};
FP.DLG_SKIP = {spacer:1, divider:1, box:1, arrow:1, cover:1, countdown:1, lottery:1};
/* Reihenfolge eines Abschnitts: Nachrichten, einzelne Fragen, zum Schluss Einwilligung und Button zusammen */
FP.dlgSteps = function(page){
  var out = [], cbs = [], asks = 0;
  (page.blocks || []).forEach(function(b){
    var p = b.props || {};
    if(FP.DLG_SKIP[b.type]) return;
    if(b.type === 'checkbox'){ cbs.push(b); return; }
    if(FP.DLG_ASK[b.type]){ asks++; out.push({k:'ask', b:b}); return; }
    if(b.type === 'button'){
      var a = p.action || 'next';
      if(a === 'url' || a === 'wa'){ out.push({k:'bot', b:b}); return; }
      if(a === 'next' && asks && !cbs.length) return; /* nach einer Antwort geht es von selbst weiter */
      out.push({k:'act', b:b, cbs:cbs}); cbs = []; return;
    }
    out.push({k:b.type === 'loader' ? 'wait' : 'bot', b:b});
  });
  if(cbs.length) out.push({k:'act', b:null, cbs:cbs});
  return out;
};
/* So liest sich die Antwort als Nachricht des Besuchers */
FP.dlgSayOf = function(f, b, answers){
  var p = b.props || {}, v = answers[keyOf(b)], none = v == null || v === '' || (Array.isArray(v) && !v.length);
  if(none) return p.skipSay || 'Das lasse ich offen';
  if(b.type === 'choice'){
    var os = [].concat(v).map(function(id){ return (p.options || []).filter(function(o){ return o.id === id; })[0]; }).filter(Boolean);
    var ts = os.map(function(o){ return o.say || o.label; });
    return ts.length < 2 ? (ts[0] || '') : ts.slice(0, -1).join(', ') + ' und ' + ts[ts.length - 1];
  }
  if(b.type === 'rating') return v + ' von ' + FP.rateMax(p) + (p.style === 'stars' || !p.style ? ' Sternen' : '');
  if(b.type === 'signature') return 'Unterschrieben';
  if(b.type === 'upload') return (v && v.name) || 'Datei';
  var r = FP.readable({pages:[{blocks:[b]}]}, answers)[0]; return r ? String(r.value) : String(v);
};
/* Freitext einer Antwort zuordnen, ohne KI. Unsicheres bleibt unzugeordnet */
FP.dlgMatch = function(text, opts2, multi){
  var norm = function(s){ return stripInk(String(s || '')).toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/[^a-z0-9²]+/g, ' ').trim(); };
  var raw = String(text || ''), t = norm(raw); if(!t || /\?/.test(raw) || raw.length > 80) return null;
  var os = (opts2 || []).filter(function(o){ return o.label; }), hit = os.filter(function(o){ return norm(o.label) === t || norm(o.say) === t; }); if(hit.length) return [hit[0].id];
  if(/\b(nicht|kein|keine|keinen|ohne|weder)\b/.test(t)) return null;
  var pad = ' ' + t + ' '; hit = os.filter(function(o){ var l = norm(o.label); return l.length > 1 && pad.indexOf(' ' + l + ' ') >= 0; });
  if(!hit.length && t.length > 2) hit = os.filter(function(o){ return (' ' + norm(o.label) + ' ').indexOf(pad) >= 0 || norm(o.label).indexOf(t) === 0; });
  if(!hit.length) hit = os.filter(function(o){ var l = norm(o.label).split(' ')[0]; return (l === 'ja' || l === 'nein') && t.split(' ')[0] === l; });
  return hit.length === 1 || (multi && hit.length) ? hit.map(function(o){ return o.id; }) : null;
};
/* E-Mail-Adressen und Telefonnummern gehen nie an die KI */
FP.dlgMask = function(s){ return String(s || '').replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[E-Mail]').replace(/(\+|00|\b0)[\d\s\/().-]{6,}\d/g, '[Telefon]').slice(0, 400); };
var DL_TICK = '<svg class="dl-tk" viewBox="0 0 18 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 5.4 4 8.4 10.4 1.6"/><path d="m7.6 7.6.9.8 6.4-6.8"/></svg>';
FP.dlgTime = function(d){ d = d || new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
/* Eine Nachricht des Chats. Der äußere Block bleibt .fp-b, damit der Editor ihn auswählen kann */
FP.dlgBot = function(b, ctx, first){
  var b2 = b, card = !(b.type === 'heading' || b.type === 'text' || b.type === 'image' || b.type === 'badge'), h;
  if(b.type === 'image') b2 = Object.assign({}, b, {props:Object.assign({}, b.props, {height:'', radius:'', bleed:false})});
  h = FP.renderBlock(b2, ctx); if(!h) return '';
  var tm = card || b.type === 'image' ? '' : '<span class="dl-tm">'+FP.dlgTime()+'</span>';
  return h.replace('class="fp-b', 'class="dl-m dl-bot'+(card ? ' dl-card' : b.type === 'image' ? ' dl-pic' : '')+(first ? ' first' : '')+' fp-b').replace(/<\/div>$/, tm + FP.dlgWho(ctx.f.theme) + '</div>');
};
FP.dlgLine = function(text, ctx, first){ return FP.dlgBot({id:'', type:'text', props:{text:text}}, ctx, first).replace(' data-bid=""', '').replace(' draggable="true"', ''); };
FP.dlgMe = function(html, o){
  o = o || {};
  return '<div class="dl-m dl-me'+(o.cls ? ' '+o.cls : '')+'"'+(o.turn != null ? ' data-turn="'+o.turn+'" role="button" tabindex="0" data-act="dedit" title="Antwort ändern"' : '')+'><p class="fp-txt">'+html+'</p><span class="dl-tm">'+FP.dlgTime()+DL_TICK+'</span>'+(o.em ? '<span class="dl-em">'+esc(o.em)+'</span>' : '')+'</div>';
};
/* Antwortmöglichkeiten: Bilder als Karten, Antworten mit Zusatz als Zeilen, sonst kurze Blasen */
FP.dlgOpts = function(b, ctx){
  var p = b.props || {}, os = p.options || [], v = (ctx.answers || {})[keyOf(b)], sel = p.multi ? [].concat(v == null ? [] : v) : [], cur = (ctx.f.settings || {}).currency;
  var price = function(o){ return p.showPrices && (+o.price || +o.unitPrice) ? (+o.price ? '+ '+FP.money(o.price, cur) : FP.money(o.unitPrice, cur)+(o.unitLabel ? ' / '+esc(o.unitLabel) : '')) : ''; };
  var pic = os.some(function(o){ return o.img; }), row = !pic && os.some(function(o){ return o.sub || price(o) || String(o.label || '').length > 30; });
  return '<div class="dl-os '+(pic ? 'o-pic' : row ? 'o-row' : 'o-chip')+(p.multi ? ' o-multi' : '')+'" role="group">' + os.map(function(o, i){
    var ic = o.ic && FP.ICONS[o.ic] ? FP.ICONS[o.ic] : o.icon ? esc(o.icon) : '', on = sel.indexOf(o.id) >= 0, pr = price(o);
    return '<button type="button" class="dl-o'+(on ? ' sel' : '')+'" style="--d:'+i+'" data-act="dopt" data-bid="'+esc(b.id)+'" data-oid="'+esc(o.id)+'"'+(p.multi ? ' aria-pressed="'+on+'"' : '')+'>'
      + (pic ? '<span class="dl-im"'+(o.img ? ' style="background-image:url(&quot;'+esc(FP.io(o.img, 384))+'&quot;)"' : '')+'>'+(o.img ? '' : ic)+'</span>' : ic ? '<span class="dl-ic">'+ic+'</span>' : '')
      + '<span class="dl-ol"><b>'+esc(o.label)+'</b>'+(o.sub ? '<small>'+esc(o.sub)+'</small>' : '')+(pr ? '<em>'+pr+'</em>' : '')+'</span>'+(p.multi ? '<i class="dl-ck">'+IC.check+'</i>' : '')+'</button>'; }).join('') + '</div>';
};
FP.dlgSkip = function(b){ var p = b.props || {}; return p.required || b.type === 'slider' ? '' : '<button type="button" class="dl-sk" data-act="dskip" data-bid="'+esc(b.id)+'">'+esc(p.skipLabel || 'Überspringen')+'</button>'; };
FP.dlgOk = function(label, b, off){ return '<button type="button" class="dl-ok" data-act="dok"'+(b ? ' data-bid="'+esc(b.id)+'"' : '')+(off ? ' disabled' : '')+'><span>'+esc(label)+'</span>'+IC_SEND+'</button>'; };
var IC_SEND = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.6 3.4a1.3 1.3 0 0 0-1.4-.3L3.7 8.9a1.3 1.3 0 0 0 0 2.5l6 2.3c.3.1.6 0 .8-.2l4.3-4.3-4.3 4.3a.8.8 0 0 0-.2.8l2.3 6a1.3 1.3 0 0 0 2.5 0l5.8-15.5a1.3 1.3 0 0 0-.3-1.4z"/></svg>';
FP.dlgTray = function(s, ctx){
  var b = s.b, p = b ? b.props || {} : {};
  if(s.k === 'act') return s.cbs.map(function(c){ return FP.renderBlock(c, ctx); }).join('') + '<button type="button" class="dl-go" data-act="dact"'+(b ? ' data-bid="'+esc(b.id)+'"' : '')+'><span>'+(b ? md(FP.interp(p.label || 'Weiter', ctx.f, ctx.answers)) : 'Weiter')+'</span>'+IC_SEND+'</button>';
  if(b.type === 'choice') return FP.dlgOpts(b, ctx) + '<div class="dl-bar">' + FP.dlgSkip(b) + (p.multi ? FP.dlgOk(p.okLabel || 'Senden', b, p.required && ![].concat(ctx.answers[keyOf(b)] || []).length) : '') + '</div>';
  if(b.type === 'input' && FP.DLG_INP[p.inputType || 'text']) return ctx.edit ? '<div class="dl-fk"><span>'+esc(p.placeholder || 'Nachricht schreiben …')+'</span>'+IC_SEND+'</div>' : FP.dlgSkip(b) ? '<div class="dl-bar">'+FP.dlgSkip(b)+'</div>' : '';
  return '<div class="dl-box">'+FP.renderBlock(Object.assign({}, b, {props:Object.assign({}, p, {label:''})}), ctx)+'</div><div class="dl-bar">'+FP.dlgSkip(b)+(b.type === 'rating' && p.autoNext ? '' : FP.dlgOk(p.okLabel || 'Senden', b))+'</div>';
};
FP.dlgShell = function(f, o){
  o = o || {}; var t = f.theme || {}, av = FP.dlgAvs(t), links = FP.footLinks(f, o.edit), ai = FP.dlgAi(f);
  var dots = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
  var css = t.customCss ? '<style>'+(o.scope ? '@scope ([data-fs="'+String(f.id || 'f').replace(/[^\w-]/g, '')+'"]) {\n' : '')+String(t.customCss).replace(/<\/style/gi, '')+(o.scope ? '\n}' : '')+'</style>' : '';
  return css + '<div class="fp dlg'+(o.edit ? ' is-edit' : '')+(o.still ? ' dl-still' : '')+(o.inline ? ' inl' : '')+(t.dlgFrame === 'full' ? ' full' : '')+'"'+(o.scope ? ' data-fs="'+String(f.id || 'f').replace(/[^\w-]/g, '')+'"' : '')+' style="'+FP.dlgVars(t)+'"><div class="dl-app">'
    + '<header class="dl-h"><span class="dl-avs">'+(av.length ? av.map(function(a){ return '<span class="dl-av" style="background-image:url(&quot;'+esc(FP.io(a, 128))+'&quot;)"></span>'; }).join('') : FP.dlgAv(t))+'</span><span class="dl-nm"><b>'+esc(FP.dlgName(t))+'</b><small class="dl-st" aria-live="off">'+esc(t.chatRole || (ai ? 'Digitale Assistenz' : 'Online'))+'</small></span>'
    + '<span class="dl-hb">' + (o.edit ? '<span class="dl-ib">'+dots+'</span>' : '<button type="button" class="dl-ib" data-act="dmenu" aria-label="Menü" aria-expanded="false">'+dots+'</button>'+(o.close ? '<button type="button" class="dl-ib x" data-act="dclose" aria-label="Chat schließen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button>' : '')) + '</span>' + (o.edit ? '' : '<div class="dl-mn" inert><button type="button" data-act="dnew">Neu starten</button>'+links.join('')+'</div>')
    + (t.progress === 'none' ? '' : '<i class="dl-pr"><b style="transform:scaleX('+(o.pct || 0)+')"></b></i>')+'</header>'
    + '<div class="dl-sc" tabindex="-1">'+(o.body || '<div class="dl-log" role="log" aria-live="polite"></div><div class="dl-tray"></div>')+'</div>'
    + '<footer class="dl-f"><div class="dl-er" role="alert"></div><form class="dl-c"><label class="dl-sr" for="dl-in">Nachricht</label>'+(o.edit ? '<span class="dl-ph">'+esc(t.dlgPh || 'Nachricht schreiben …')+'</span><span class="dl-snd">'+IC_SEND+'</span>' : '<input id="dl-in" class="dl-in" placeholder="'+esc(t.dlgPh || 'Nachricht schreiben …')+'" autocomplete="off" enterkeyhint="send"><button class="dl-snd" aria-label="Senden" disabled>'+IC_SEND+'</button>')+'</form>'
    + '<div class="dl-l">'+(ai ? '<span>KI-Assistenz, Antworten können Fehler enthalten</span>' : '')+(links.length ? '<nav>'+links.join('')+'</nav>' : '')+(t.footBadge && !ai ? '<span class="dl-tt">Chat von TapTell</span>' : '')+'</div></footer></div></div>';
};
/* Feste Ansicht eines Abschnitts: Editor und kleine Vorschaubilder. Mit Beispielantwort davor, damit der Zusammenhang stimmt */
FP.dlgPage = function(f, idx, ctx){
  var page = f.pages[idx], h = '', bot = false, c = Object.assign({}, ctx, {f:f, noAnim:true}), es = FP.endStart(f);
  var put = function(x){ h += x; };
  if(idx > 0){
    var sa = FP.sampleAnswers(f, null, idx), pq = null; for(var i = idx - 1; i >= 0 && !pq; i--) pq = (f.pages[i].blocks || []).filter(function(b){ return FP.DLG_ASK[b.type] && sa[keyOf(b)] != null; }).pop();
    if(pq){ var o = pq.type === 'choice' && (pq.props.options || []).filter(function(x){ return x.id === [].concat(sa[keyOf(pq)])[0]; })[0], re = (o && o.re) || pq.props.re;
      put('<div class="dl-prev">'+FP.dlgMe(esc(FP.dlgSayOf(f, pq, sa)), {em:o && o.em}) + (re ? FP.dlgLine(FP.interp(re, f, sa), Object.assign({}, c, {edit:false}), true) : '')+'</div>'); bot = !!re; }
  }
  (page.blocks || []).forEach(function(b){
    if(FP.DLG_SKIP[b.type]){ if(ctx.edit) put('<div class="fp-b dl-off" data-bid="'+b.id+'" data-type="'+b.type+'" draggable="true">Erscheint im Chat nicht</div>'); return; }
    if(FP.DLG_ASK[b.type] || b.type === 'checkbox' || (b.type === 'button' && ['url','wa'].indexOf(b.props.action) < 0)){
      var q = FP.DLG_ASK[b.type] ? FP.dlgQ(b) : '', s = b.type === 'checkbox' ? null : {k:b.type === 'button' ? 'act' : 'ask', b:b, cbs:[]};
      put('<div class="fp-b dl-ask" data-bid="'+b.id+'" data-type="'+b.type+'"'+(ctx.edit ? ' draggable="true"' : '')+'>'+(q ? FP.dlgLine(q, c, !bot).replace('fp-txt', b.type === 'choice' ? 'fp-q' : 'fp-txt') : '')+'<div class="dl-tray in">'+(s ? FP.dlgTray(s, Object.assign({}, c, {answers:{}, edit:true})) : FP.renderBlock(b, c).replace(/ data-bid="[^"]*"/, '').replace(' draggable="true"', ''))+'</div></div>'); bot = false; return;
    }
    put(FP.dlgBot(b, c, !bot)); bot = true;
  });
  return FP.dlgShell(f, {edit:true, still:true, scope:!!ctx.scope, pct:es ? Math.min(1, idx / es) : 1, body:'<div class="fp-page dl-log" data-page="'+page.id+'">'+h+(page.blocks && page.blocks.length ? '' : '<div class="fp-empty-drop">Nachricht oder Frage hierher ziehen</div>')+'</div>'});
};

/* ---------- interactive runtime ---------- */
/* ================= Cookie-Banner (DSGVO) =================
   Einstellungen in f.settings (flach): ccOn, ccTitle, ccText, ccAccept, ccDecline, ccEdit, ccSave, ccPrivacy,
   ccBtnBg, ccBtnText, ccBg, ccInk, ccFun/ccPerf/ccMkt (Kategorie anzeigen, Standard an).
   Entscheidung je Funnel im localStorage: {ess:true, fun, perf, mkt, ts}. Marketing (z. B. Meta-Pixel) und
   Performance (Analyse-Skripte) laufen erst nach Einwilligung. */
FP.CC_CATS = [
  {k:'ess', l:'Essenziell', d:'Nötig, damit der Funnel funktioniert, z. B. das Speichern deiner Auswahl. Immer aktiv.'},
  {k:'fun', l:'Funktional', s:'ccFun', d:'Eingebettete Inhalte externer Anbieter, z. B. Videos.'},
  {k:'perf', l:'Statistik', s:'ccPerf', d:'Auswertung, wie der Funnel genutzt wird, um ihn zu verbessern.'},
  {k:'mkt', l:'Marketing', s:'ccMkt', d:'Messung von Werbeanzeigen, damit sie passenden Personen gezeigt werden.'}
];
/* Dienste, die eine Einwilligung brauchen. Sie ergeben sich aus dem Funnel selbst: Pixel-ID gesetzt → Meta,
   Video-Block → YouTube/Vimeo. Mit Dienst schaltet sich das Banner automatisch ein, damit nichts ohne Einwilligung lädt. */
FP.CC_SVC = {
  meta:{cat:'mkt', n:'Meta-Pixel und Conversions API', p:'Meta Platforms Ireland Ltd., Dublin', d:'Misst, ob Besucher aus Werbeanzeigen auf Facebook und Instagram eine Anfrage senden. Beim Absenden gehen E-Mail, Telefon und Name verschlüsselt (gehasht) an Meta, damit die Anfrage der Anzeige zugeordnet werden kann.', c:'Cookies _fbp und _fbc, bis zu 90 Tage', t:'Daten können in die USA übertragen werden (EU-US Data Privacy Framework).', u:'https://www.facebook.com/privacy/policy/'},
  yt:{cat:'fun', n:'YouTube', p:'Google Ireland Ltd., Dublin', d:'Spielt eingebettete Videos ab. Ohne Einwilligung lädt ein Video erst, wenn du auf Abspielen tippst.', c:'Erweiterter Datenschutzmodus, Cookies erst beim Abspielen', t:'Daten können in die USA übertragen werden (EU-US Data Privacy Framework).', u:'https://policies.google.com/privacy'},
  vimeo:{cat:'fun', n:'Vimeo', p:'Vimeo.com, Inc., New York', d:'Spielt eingebettete Videos ab. Ohne Einwilligung lädt ein Video erst, wenn du auf Abspielen tippst.', c:'Cookies erst beim Abspielen', t:'Daten werden in die USA übertragen (EU-US Data Privacy Framework).', u:'https://vimeo.com/privacy'}
};
FP.ccServices = function(f){
  if(!f) return [];
  var s = f.settings || {}, out = [];
  if(String(s.pixel || '').replace(/\D/g, '')) out.push('meta');
  FP.allBlocks(f).forEach(function(b){ if(b.type !== 'video' || !b.props) return; var k = ytId(b.props.url) ? 'yt' : vimeoId(b.props.url) ? 'vimeo' : ''; if(k && out.indexOf(k) < 0) out.push(k); });
  return out;
};
FP.ccKey = function(f){ return FP.ccServices(f).join(','); };
/* Fußzeile: Impressum · Datenschutz · Cookies verwalten, darunter das TapTell-Abzeichen (ausblendbar).
   Im Editor nur Text, damit ein Klick nichts öffnet. */
FP.TT_MARK = '<img class="fp-ttl" alt="" width="26" height="26" src="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAYKADAAQAAAABAAAAYAAAAAD/wAARCABgAGADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9sAQwACAgICAgIDAgIDBAMDAwQFBAQEBAUGBQUFBQUGCAYGBgYGBggICAgICAgICQkJCQkJCwsLCwsMDAwMDAwMDAwM/9sAQwECAgIDAwMFAwMFDAgHCAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwM/90ABAAG/9oADAMBAAIRAxEAPwD9/KQ0ucVSu7pbaPc3U9BTSbdkKUlFXZZyOtM8yP8AvD8xXKzag0hJLfhWe94x6GuqOEkzzqmYQi9DufOiHV1/MVTm1SzhOC5dvRBn9elcQ87darNK7dTW8MBfdnHVzeyskddLrbniGML7uc/oP8aovqV05+a4K+y4ArlpJWH1NUpZm9a64YGPQ4p5vPqdtHqlzGf9dv8AZ8HP49a3bLUIrwED5ZFGSuf1HqK8daV89asWOp3NpOskbkFTxnkVVXK7xbW4YfPOWaUloezGisvTdTj1GHfja6/eX+o9q0icV4s04vle59ZTqRnFTi9Gf//Q/ey+uxaQ7+rscKPU/wCArjrm4lkbMjFj1JrR1mYm62HoiDH1br/SsN2G7mvTw1JJJ9zwcwxDcnHohpJPWm9KaWphavQS6I8d1dAY1AxI6VPHFNcOIrdGkc9l7fU9vxrp7Dw3GuJNRbef+ean5R9T3/lUVK8KS956l0MJVxD9xad+hytrp97qT7bWPIHBc8IPx/oKra5p39k3MVu0nmtJHvJxjByRjvXryLHEojjAVV4AAwBXl3jgn+2Lb0Nsf/QzWWExc6tdR6HXmGW06GFlPeWmpyMhwKpmQgjmpJnHQVTc96+ijG58pKVjutAvDFcRHPDHa30NelKc14npE+JkXP8AEP517LA2RXzOa0eWdz7XIq/PSauf/9H9xdbBW6z2dB+hx/hWDI/NdNry5iWQfwHB+h4/wrjJZtrED1r3cIuaCPlsz92b8ycvgZNbunaJJdIlxdP5cTgMqryzA9PpmuTeQspGcfjVnTX8X6XF9qtEF5ZdRbSN85U94u4+n6VriFJR9xpHLgnCVT95FteX6nqNtBBaR+VbIEXvjv7k96sb65LR/FWmawTFExgul+/bTDbKpHXAPX8K3zLXizpyT95an1FOtFxXI9C9vqpd2tpfxGC8jWVD2I5HuD1B+lRebXN654v0rQ/3MzNPdtwlrAN8rE9OB93Pqf1p06UnJKC1FVrQUX7R6eZz2u+EpLOOS909/MgjBZ434dVHJIPRgPzrz+RwQMV0muP451e0N7dxCy0/G5rWJv3oXrmbufcdB3FccWwOtfX5Zzyp/vJJvy/U+DzaNJVv3UHFPv8AoammzYvIvd1/nXudsxI4r58tZGFzGc/xDHtzXu+nTebbpKP4lBrzs9hZxke1wzPScT//0v3a1SLzYHj7spx9e1eXTSEOQeua9YvRxXjl9IUuJMf32/nXu5Wua6Pl8991RkOeQlSOlW9O1fxNpcPnSWzX2nJ0AwJVUd07sB7j8RWG0xKkU6z8YXelFbbU4jNbL8qyR/fQDpkdGA/A/WvTxGHcoWjG/wDXQ8bB14xneUnH+up2En/CM+M4RPE3+kx9HQ+XcREeo68fiPQ1TGp+JPDZ2agjavYjpPEMXEY/21/i+v61TuNP0TxCo1TTJ/Iuhytxbna4Po68c+ucGq6+ItY0HEXiOE3FuOBfW4z9PMQdD+X4156pX9xa+T3+X9fI9d1UnzS0f8y2fqv69TQfU/E/iY+XpkbaPYHrcyjM8g77F7fX9alRfCvgeI3MzZupMkyOfMuZieu0defbA9TWM/iPWdfYw+GoDBbHhr+5GAP+uaHqfz+gqW30zQfDanVtXuDPdZybq5O5i3pGvPPpjJqvY2XJLRfyrd+v9fISqpvnjq/5nsvRf16lLWdd8W6vameCzfT9LcEMDgzOp7v3VT7DHua5QvhQK0tV8dXmqb7TSoTDbOCryyj946nggDooP4n6Vz5fjnrXv5fQlCnZwUf66ng4+calW8ZuXr+hctpCbqL/AHx/Ovc9Al3W7Rd42/Ruf55rwO1bN1F/vr/OvatCk2XeztIhH4ryP0zXBnkLxR62Qy5Zux//0/3jvOma8U1T5ZpP99s/nXtl393NeP8AiCExXcq44J3D6GvdyeSU2mfOcQQbpJrocwZcVBIUkGGGajd8E1CW9a+qUD4e7NjwpHHb6pdmMY3Qr+jV3UtwkcbPMyrGBlixwoHuTxivKrfV5NHuZbiODz/Mj2Bd23BByCeDxWPeXGqa3Jv1OX92DlYU+WNfw7n3OTXBXwM6tZvZaHsYbHRpUFHdnY6n46RSbXQoxOw485gREv8Aujq36D61xjw3N/N9r1OZriU93PC+yjoB7Cpo4o4RtVaczE16WHwVOl8KOStiKlX43p2F+WMYQYphamFqb9a7GrGG+xctDm6ix/fX+dezaMC9/Ft/gVmP5Y/rXkGkQma/iGMqh3H8K910SzNujSyjEkmOP7oHQf1NfN57USsvI+jyGi5Nvpc//9T96blcrXB6/pwvIzt4kX7p9fY16HIARzWBeQZya7MNVcJKSOPF0FUg4y2Z4BewS28rLKpUrWe0gyc816tq+jC5HmJgOPXoR6GuLn0zyT++iC/UcfnX2GGzCE4q+58JissnSm7bHLswbk1GXA4rpRYxOcBQx9AM1YTRi/SFVHq3H6V1fXacdzKGDn0OOLA98U3cDwDXdroMP8ag/wC6MCrA0a0AwIl/EVLzamtkbLLKr3Z58kLPV63055mCRgsx9K7tNItxjEK/lmtu0sFjxtUD2GBXJWzdJe6jtoZTd2kyr4d0WLT0DsA0zclvT2Feg2wxisy1g24zW3Eu0V8tiq8qsnKTPrcHh40oKMUf/9k=">';
FP.footLinks = function(f, edit){
  var t = f.theme || {}, s = f.settings || {}, out = [];
  var a = function(href, label){ return edit ? '<span class="fp-fl">'+label+'</span>' : '<a class="fp-fl" href="'+esc(href)+'" target="_blank" rel="noopener">'+label+'</a>'; };
  if(/^(https?:|mailto:)/.test(t.footImp || '')) out.push(a(t.footImp, 'Impressum'));
  var priv = t.footPriv || s.ccPrivacy; if(/^(https?:|mailto:)/.test(priv || '')) out.push(a(priv, 'Datenschutz'));
  if(FP.consentOn(f) && (t.footCc !== false || FP.ccServices(f).length)) out.push(edit ? '<span class="fp-fl">Cookies verwalten</span>' : '<button type="button" class="fp-fl fp-ccre" data-act="consent">Cookies verwalten</button>');
  return out;
};
FP.footer = function(f, edit){
  var t = f.theme || {}, links = FP.footLinks(f, edit);
  var badge = t.footBadge ? (edit ? '<span class="fp-tt">' : '<a class="fp-tt" href="https://taptell.de/?ref=funnel" target="_blank" rel="noopener">') + FP.TT_MARK + '<span>Erstellt mit <b class="wm"><b>TAP</b>TELL</b></span>' + (edit ? '</span>' : '</a>') : '';
  if(!t.footer && !links.length && !badge) return '';
  return '<div class="fp-foot">' + (t.footer ? '<div class="fp-ft">'+md(t.footer)+'</div>' : '') + (links.length ? '<nav class="fp-fls" aria-label="Rechtliches">'+links.join('<span class="fp-fsep" aria-hidden="true">·</span>')+'</nav>' : '') + badge + '</div>';
};
/* Banner aktiv: von Hand eingeschaltet oder automatisch, sobald ein Dienst mit Einwilligungspflicht eingebunden ist */
FP.consentOn = function(f){ return !!(f && f.settings && (f.settings.ccOn || FP.ccServices(f).length)); };
/* Gespeicherte Wahl gilt nur für dieselben Dienste und höchstens 12 Monate, danach wird neu gefragt */
FP.getConsent = function(f){ try{ var c = JSON.parse(localStorage.getItem('tt-consent-' + (f.id || 'f'))); if(!c || c.svc !== FP.ccKey(f) || !(Date.now() - (c.ts || 0) < 365 * 864e5)) return null; return c; }catch(e){ return null; } };
/* Widerruf: Meta-Cookies auf dieser Domain löschen */
FP.dropFb = function(){ var h = location.hostname.split('.'), ds = ['', location.hostname]; for(var i = 1; i < h.length - 1; i++) ds.push('.' + h.slice(i).join('.')); ['_fbp', '_fbc'].forEach(function(n){ ds.forEach(function(d){ document.cookie = n + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : ''); }); }); };
FP.allowed = function(f, cat){ if(!FP.consentOn(f)) return true; var c = FP.getConsent(f); return !!(c && c[cat]); };
/* Meta Conversions API: Event-ID (gleich im Pixel und auf dem Server, damit Meta nur einmal zählt) und
   Browser-Kennungen für den Server-Versand. Nur mit Pixel und Einwilligung in Marketing, sonst bleibt der Lead ohne. */
FP.metaLead = function(f, lead, q){
  if(!(f && f.settings && f.settings.pixel) || !FP.allowed(f, 'mkt')) return '';
  var a = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(a);
  var eid = Array.prototype.map.call(a, function(b){ return ('0' + b.toString(16)).slice(-2); }).join('');
  var ck = function(n){ var m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; };
  lead.meta = {eid:eid, fbp:ck('_fbp'), fbc:ck('_fbc') || (q && q.fbclid ? 'fb.1.' + Date.now() + '.' + q.fbclid : ''), ua:navigator.userAgent.slice(0, 400)};
  return eid;
};
/* Testlink: taptell.de/<funnel>?test=<schlüssel>. Fester Schlüssel pro Funnel (Dashboard und Funnel rechnen ihn gleich),
   damit niemand zufällig im Testmodus landet. Er schützt nichts Geheimes: Der Testmodus unterdrückt nur eigene Daten. */
/* Eigene Geräte (wir, der Betrieb): Besuche zählen nicht mit, Anfragen kommen aber normal an.
   Gemerkt wird nur ein Schalter im Browser (tt-own). Das Dashboard setzt ihn beim Anmelden, sonst der Link mit ?tt-intern=1 (0 = wieder mitzählen). */
FP.ownDevice = function(q){
  var v = q && q.get('tt-intern'), cur = null;
  try{ if(v === '1' || v === '0') localStorage.setItem('tt-own', v); cur = localStorage.getItem('tt-own'); }catch(e){ cur = v; }
  return {on:cur === '1', asked:v === '1' || v === '0'};
};
/* Gerät, System und Browser aus der Browser-Kennung, auch für ältere Kontakte */
FP.uaInfo = function(ua){
  ua = String(ua || ''); if(!ua) return null;
  var has = function(r){ return r.test(ua); };
  var os = has(/iPhone/) ? 'iPhone' : has(/iPad/) ? 'iPad' : has(/Android/i) ? 'Android' : has(/Windows/) ? 'Windows' : has(/CrOS/) ? 'ChromeOS' : has(/Mac OS X|Macintosh/) ? 'Mac' : has(/Linux/) ? 'Linux' : '';
  var dev = has(/iPad|Tablet/i) || (os === 'Android' && !has(/Mobile/i)) ? 'Tablet' : has(/Mobi|Android|iPhone/i) ? 'Handy' : 'Desktop';
  var br = has(/Instagram/) ? 'Instagram-App' : has(/FBAN|FBAV|FB_IAB/) ? 'Facebook-App' : has(/TikTok|musical_ly|BytedanceWebview/i) ? 'TikTok-App' : has(/LinkedInApp/) ? 'LinkedIn-App' : has(/Edg(e|A|iOS)?\//) ? 'Edge' : has(/OPR\/|Opera/) ? 'Opera' : has(/SamsungBrowser/) ? 'Samsung Internet' : has(/Firefox|FxiOS/) ? 'Firefox' : has(/CriOS|Chrome\//) ? 'Chrome' : has(/Safari\//) ? 'Safari' : '';
  return {dev:dev, os:os, br:br};
};
/* Ungefährer Ort (nur Stadt, Region, Land), wenn der Funnel es eingeschaltet hat. Die IP-Adresse wird nicht gespeichert (api/ort.js).
   Einmal pro Aufruf, sobald jemand den Funnel startet; fehlt die Antwort beim Absenden, geht die Anfrage ohne Ort raus. */
FP.placeFor = function(f, base){
  var got = null, asked = false;
  return {ask:function(){ if(asked || !(f.settings || {}).geo) return; asked = true;
    try{ fetch((base || '/') + 'api/ort', {credentials:'omit'}).then(function(r){ return r.ok ? r.json() : null; }).then(function(d){ if(d && (d.city || d.region || d.country)) got = {city:d.city || '', region:d.region || '', country:d.country || ''}; }).catch(function(){}); }catch(e){} },
    get:function(){ return got; }};
};
/* Logo der Bewertungs-Plattform, klein neben den Sternen */
FP.revLogo = function(k, img){
  if(k === 'google') return FP.BTN_ICONS.google; if(k === 'facebook') return FP.BRANDS.facebook.svg;
  return k === 'custom' && img ? '<img src="'+esc(FP.io(img, 128))+'" alt="" decoding="async">' : '';
};
/* Eine Kundenstimme: Sterne, Text, Person, optional Plattform-Logo und Datum */
FP.voiceCard = function(x, logo, T){
  var n = Math.max(0, Math.min(5, Math.round(+x.stars || 0))), lg = FP.revLogo(logo);
  return '<div class="fp-testi">'+(n ? '<div class="st" role="img" aria-label="'+n+' von 5 Sternen">'+'★★★★★'.slice(0, n)+'</div>' : '')+(x.quote ? '<p>'+T(x.quote)+'</p>' : '')
    + '<div class="au"><div class="av" style="'+(x.img ? 'background-image:url(&quot;'+esc(FP.io(x.img, 128))+'&quot;)' : '')+'">'+(x.img ? '' : esc(initials(x.name)))+'</div><div><div class="nm">'+esc(x.name)+'</div><div class="ro">'+esc([x.role, x.date].filter(Boolean).join(' · '))+'</div></div>'+(lg ? '<span class="vo-l">'+lg+'</span>' : '')+'</div></div>';
};
FP.testKey = function(id){ var h = 5381, s = String(id || '') + '|tt-test'; for(var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return 't' + h.toString(36); };
/* Bewerbungs-Funnels melden „SubmitApplication“ (Bewerbung einreichen), alle anderen „Lead“. Gleiche Einordnung wie funnelKind in supabase/functions/_shared/report.mjs, dort sendet die CAPI denselben Namen. */
FP.fbName = function(f){ var k = f && f.settings && f.settings.kind; if(k) return k === 'bewerbung' ? 'SubmitApplication' : 'Lead';
  var s = ((f && (f.template || (f.settings || {}).template)) || '') + ' ' + ((f && f.name) || '').toLowerCase();
  return !/feedback|restaurant|bewertung|zufrieden|wie war/.test(s) && /recruit|azubi|pflege|bewerb|job|karriere/.test(s) ? 'SubmitApplication' : 'Lead'; };
FP.fbLead = function(eid, data, f){ if(!window.fbq) return; var n = FP.fbName(f); if(eid) window.fbq('track', n, data, {eventID:eid}); else window.fbq('track', n, data); };
FP.showConsent = function(f, opts, done){
  opts = opts || {};
  var s = f.settings || {}, t = f.theme || {}, prev = FP.getConsent(f) || {};
  var svc = FP.ccServices(f), auto = !s.ccOn;
  var svcIn = function(k){ return svc.filter(function(x){ return FP.CC_SVC[x].cat === k; }); };
  /* Kategorien mit Diensten sind immer dabei; leere nur, wenn das Banner von Hand an ist und sie nicht abgewählt wurden */
  var cats = FP.CC_CATS.filter(function(c){ return c.k === 'ess' || svcIn(c.k).length || (!auto && s[c.s] !== false); });
  var val = {ess:true}; cats.forEach(function(c){ if(c.k !== 'ess') val[c.k] = !!prev[c.k]; });
  var fid = f.id || 'f', old = document.querySelector('.fp-cc[data-fid="' + fid + '"]'); if(old) old.remove();
  var cmp = s.ccStyle === 'compact', edit = false;
  /* Abdunkeln: Funnel erst nach der Entscheidung bedienbar. Standard: an bei „Standard“, aus bei „Kompakt“ */
  var dim = s.ccDim != null ? !!s.ccDim : !cmp;
  var host = document.createElement('div');
  var narrow = opts.container && opts.container.clientWidth < 640;
  host.className = 'fp-cc' + (opts.container ? ' inl' : '') + (narrow ? ' sheet' : '') + (cmp ? ' cmp' : ''); host.setAttribute('data-fid', fid);
  host.style.cssText = '--cc-bg:' + (s.ccBg || '#ffffff') + ';--cc-ink:' + (s.ccInk || '#1d1d1f') + ';--cc-btn:' + (s.ccBtnBg || t.primary || '#111') + ';--cc-btnt:' + (s.ccBtnText || t.primaryText || '#fff') + ';--cc-r:' + (t.btnRadius != null ? t.btnRadius : 10) + 'px;--cc-ff:' + FP.fontStack(t.font || 'Inter');
  var names = svc.map(function(k){ return FP.CC_SVC[k].n.replace(' und Conversions API', ''); });
  var list = function(a){ return a.length > 1 ? a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1] : a[0] || ''; };
  var usa = svc.length ? ' Dabei können Daten in die USA gehen.' : '';
  var purp = list([svcIn('mkt').length ? 'Werbung zu messen' : '', svcIn('fun').length ? 'Videos abzuspielen' : ''].filter(Boolean));
  var defText = svc.length
    ? 'Mit deiner Einwilligung nutzen wir ' + list(names) + ', um ' + purp + '.' + usa + ' Widerruf jederzeit unter „Cookies verwalten“.'
    : 'Wir setzen Cookies ein, wie in unserer Datenschutzerklärung beschrieben. Einige sind technisch erforderlich, andere helfen uns, den Funnel zu verbessern oder Werbung zu messen. Du kannst deine Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen.';
  var links = function(){ var imp = t.footImp, priv = s.ccPrivacy || t.footPriv, l = []; if(/^(https?:|mailto:)/.test(imp || '')) l.push('<a class="cc-link" href="' + esc(imp) + '" target="_blank" rel="noopener">Impressum</a>'); if(/^(https?:|mailto:)/.test(priv || '')) l.push('<a class="cc-link" href="' + esc(priv) + '" target="_blank" rel="noopener">Datenschutz</a>'); return l.length ? '<div class="cc-links">' + l.join('') + '</div>' : ''; };
  var svcHtml = function(k){ var d = FP.CC_SVC[k]; return '<details class="cc-svc"><summary>' + d.n + '</summary><dl><dt>Anbieter</dt><dd>' + d.p + '</dd><dt>Zweck</dt><dd>' + d.d + '</dd><dt>Speicherung</dt><dd>' + d.c + '</dd><dt>Drittland</dt><dd>' + d.t + '</dd></dl><a class="cc-link" href="' + d.u + '" target="_blank" rel="noopener">Datenschutz des Anbieters</a></details>'; };
  var sw = function(c){ var on = c.k === 'ess' || val[c.k]; return '<button type="button" class="cc-sw' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="' + c.l + '" data-cc-cat="' + c.k + '"' + (c.k === 'ess' ? ' disabled' : '') + '><i></i></button>'; };
  /* Keks oben rechts: dekorativ, angeschnitten wie ein Aufkleber */
  var cookie = '<svg class="cc-ck" viewBox="0 0 100 100" aria-hidden="true"><path fill="#d9a06b" d="M50 6a44 44 0 1 0 43.6 38.2 10 10 0 0 1-11.4-9.6 10 10 0 0 1-12.6-12.4A10 10 0 0 1 58 7 44 44 0 0 0 50 6z"/><path fill="#c4864f" d="M22 70a44 44 0 0 0 55 13 40 40 0 0 1-55-13z" opacity=".6"/><g fill="#6b3f22"><ellipse cx="32" cy="38" rx="6" ry="5" transform="rotate(-20 32 38)"/><ellipse cx="55" cy="58" rx="5.5" ry="4.5" transform="rotate(25 55 58)"/><ellipse cx="30" cy="66" rx="4.5" ry="4"/><ellipse cx="73" cy="72" rx="4" ry="3.5" transform="rotate(-15 73 72)"/><ellipse cx="46" cy="25" rx="3.5" ry="3"/></g></svg><i class="cc-cr" aria-hidden="true"></i><i class="cc-cr b" aria-hidden="true"></i>';
  var open = {};
  var catRow = function(c){
    var sv = svcIn(c.k), o = !!open[c.k];
    return '<div class="cc-cat' + (o ? ' open' : '') + '"><button type="button" class="cc-tg" data-cc-open="' + c.k + '" aria-expanded="' + o + '"><i aria-hidden="true"></i><span>' + c.l + (sv.length ? '<small>' + sv.map(function(k){ return FP.CC_SVC[k].n.replace(' und Conversions API', ''); }).join(', ') + '</small>' : '') + '</span></button>' + sw(c)
      + '<div class="cc-det"' + (o ? '' : ' hidden') + '><p>' + c.d + '</p>' + sv.map(svcHtml).join('') + '</div></div>';
  };
  var painted = false;
  var paint = function(){
    var small = cmp && !edit;
    host.classList.toggle('cmp', small); host.classList.toggle('nodim', !dim);
    host.innerHTML = (dim ? '<div class="cc-bd"></div>' : '') + '<div class="cc-card" role="dialog" aria-modal="' + dim + '" aria-labelledby="cc-t-' + fid + '">' + cookie
      + '<div class="cc-in"><h3 id="cc-t-' + fid + '">' + esc(s.ccTitle || 'Wir verwenden Cookies') + '</h3><p class="cc-tx">' + md(s.ccText || defText) + '</p>' + links() + '</div>'
      + (small ? '' : '<div class="cc-cats">' + cats.map(catRow).join('') + '</div>')
      + '<div class="cc-acts"><button type="button" class="cc-b pri" data-cc="all">' + esc(s.ccAccept || 'Alle akzeptieren') + '</button><div class="cc-row">'
      + (small ? '<button type="button" class="cc-b sec" data-cc="edit">' + esc(s.ccEdit || 'Einstellungen') + '</button>' : '<button type="button" class="cc-b sec" data-cc="save">' + esc(s.ccSave || 'Auswahl speichern') + '</button>')
      + '<button type="button" class="cc-b sec" data-cc="none">' + esc(s.ccDecline || 'Alle ablehnen') + '</button></div></div></div>';
    if(painted) host.classList.add('still'); painted = true;
  };
  var finish = function(v){
    v.ts = Date.now(); v.svc = FP.ccKey(f);
    if(!opts.preview){ try{ localStorage.setItem('tt-consent-' + fid, JSON.stringify(v)); }catch(e){} }
    host.classList.remove('still'); host.classList.add('out'); setTimeout(function(){ host.remove(); }, 260);
    if(done) done(v);
  };
  host.addEventListener('click', function(e){
    var swb = e.target.closest('[data-cc-cat]'); if(swb && !swb.disabled){ var k = swb.getAttribute('data-cc-cat'); val[k] = !val[k]; swb.classList.toggle('on', val[k]); swb.setAttribute('aria-checked', val[k]); return; }
    var tg = e.target.closest('[data-cc-open]'); if(tg){ var ok = tg.getAttribute('data-cc-open'), row = tg.parentNode, det = row.querySelector('.cc-det'); open[ok] = !open[ok]; row.classList.toggle('open', open[ok]); tg.setAttribute('aria-expanded', open[ok]); det.hidden = !open[ok]; return; }
    var b = e.target.closest('[data-cc]'); if(!b) return;
    var a = b.getAttribute('data-cc');
    if(a === 'edit'){ edit = true; paint(); return; }
    if(a === 'all'){ var v = {ess:true}; cats.forEach(function(c){ v[c.k] = true; }); return finish(v); }
    if(a === 'none'){ var n = {ess:true}; cats.forEach(function(c){ if(c.k !== 'ess') n[c.k] = false; }); return finish(n); }
    if(a === 'save') return finish(val);
  });
  paint();
  (opts.container || document.body).appendChild(host);
  var first = host.querySelector('.cc-b.pri'); if(first && !opts.noFocus && dim) try{ first.focus({preventScroll:true}); }catch(e){}
  return host;
};

FP.mount = function(root, f, opts){
  opts = opts || {}; FP.tlOpen = {}; FP.foldOpen = {}; FP.foldKeep = {}; FP.upTok = {};
  var st = {i:0, hist:[], answers:Object.assign({}, opts.answers), errors:{}, dir:'fwd', started:false, done:false, startedAt:Date.now(), sw:{}}, upP = {};
  /* Anzeige (Preis, Zusammenfassung, Platzhalter) wie beim Absenden: Antworten aus einem verlassenen Zweig zählen nicht mit.
     st.answers behält sie, damit beim Zurückwechseln nichts verloren geht; vorgegebene Antworten bleiben immer. */
  function shown(){
    if(!st.hist.length) return st.answers;
    var on = FP.pathAnswers(f, st.answers, FP.lastPath(st.hist.concat([st.i]).map(function(i){ return pages[i] && pages[i].id; })));
    Object.keys(opts.answers || {}).forEach(function(k){ if(!(k in on) && st.answers[k] != null) on[k] = st.answers[k]; });
    return on;
  }
  /* A/B-Test: Besucher sehen pro getesteter Seite eine Version. Ab dem Moment, in dem sie die Seite erreichen (EXP),
     tragen alle Ereignisse und die Anfrage die Version mit. Funnels ohne Test bleiben unberührt. */
  var AB = {}, EXP = null;
  if(opts.live && f.pages.some(function(p){ return p.ab; })){ var abr = FP.abResolve(f, opts.abRandom); f = abr.f; AB = abr.pick; }
  /* Ausgeblendete Seiten (Auge in der Seitenleiste) gibt es im laufenden Funnel nicht.
     Sprünge auf eine ausgeblendete Seite landen auf der nächsten sichtbaren danach. */
  var HIDDEN = {};
  if(f.pages.some(function(p){ return p.hidden; }) && f.pages.some(function(p){ return !p.hidden; })){
    f.pages.forEach(function(p, i){ if(!p.hidden) return; var n = null; for(var j = i + 1; j < f.pages.length; j++) if(!f.pages[j].hidden){ n = f.pages[j].id; break; } HIDDEN[p.id] = n; });
    f = Object.assign({}, f, {_hid:HIDDEN, pages:f.pages.filter(function(p){ return !p.hidden; })});
  }
  var pages = f.pages;
  var hasSubmit = FP.allBlocks(f).some(function(b){ return b.type==='button' && b.props.action==='submit'; });
  var emit = function(t, d){
    d = d || {};
    if(t === 'page' && AB[d.pageId]){ EXP = EXP || {}; EXP[AB[d.pageId].id] = AB[d.pageId].v; }
    if(EXP && t !== 'view') d = Object.assign({}, d, {ab:Object.assign({}, EXP)});
    if(opts.onEvent) try{ opts.onEvent(t, d); }catch(e){}
  };
  /* Smart Analytics: welche Felder angetippt, welche abgelehnt und welche Antworten gewählt wurden.
     Nur Block-IDs und Antwort-IDs, nie eingegebene Texte. Jeder Punkt höchstens einmal pro Besuch. */
  var UXS = {};
  var ux = function(k){ if(opts.edit || !opts.live || UXS[k]) return; UXS[k] = 1; emit('ux', {k:String(k).slice(0, 120)}); };
  var uxPicks = function(pg){ (pg && pg.blocks || []).forEach(function(b){ var p = b.props || {}; if(!p.options || !p.options.length) return; var v = st.answers[keyOf(b)]; (Array.isArray(v) ? v : v == null || v === '' ? [] : [v]).slice(0, 4).forEach(function(x){ if(typeof x === 'string' || typeof x === 'number') ux('a:' + b.id + '=' + x); }); }); };
  /* Zeit pro Seite in Millisekunden. Läuft nur, solange der Funnel sichtbar ist (anderer Tab, Handy gesperrt = Pause) */
  var lap = {t:{}, id:null, at:0};
  function lapStop(){ if(lap.id && lap.at) lap.t[lap.id] = (lap.t[lap.id] || 0) + Date.now() - lap.at; lap.at = 0; }
  function lapTo(id){ if(lap.id === id) return; lapStop(); lap.id = id; lap.at = document.hidden ? 0 : Date.now(); }
  if(opts.live) document.addEventListener('visibilitychange', function(){ if(document.hidden) lapStop(); else if(!lap.at && !st.done) lap.at = Date.now(); });
  function lapTimes(){ lapStop(); var o = {}; Object.keys(lap.t).forEach(function(k){ var s = Math.round(lap.t[k] / 1000); if(s > 0) o[k] = Math.min(s, 86400); }); return o; }
  var timer = null;
  emit('view'); emit('page', {pageId:pages[0] && pages[0].id, index:0});

  function blockById(id){ var r=null; pages.forEach(function(p){ p.blocks.forEach(function(b){ if(b.id===id) r=b; }); }); return r; }
  function scroller(){ return opts.scrollEl || root.closest && root.closest('[data-fp-scroll]') || document.scrollingElement; }

  /* stay = gleiche Seite neu zeichnen (ohne Einblend-Animation, Scrollposition bleibt) */
  var ldStop = null, ldTimer = null, aiStop = null;
  /* Erste Seite beim Öffnen ohne Seiten-Übergang: sonst startet der Inhalt unsichtbar und der erste sichtbare Moment verschiebt sich um die Animationsdauer */
  var firstPaint = !!opts.live;
  var DLG = FP.isDlg(f), D = null;
  function render(stay, quiet){
    if(DLG) return dlgRender(stay);
    var page = pages[st.i];
    /* Zurück auf eine Ladeseite: überspringen, sonst ginge es sofort wieder vorwärts */
    if(FP.loaderOf(page) && st.dir === 'back' && st.hist.length){
      if(opts.history && history.state && history.state.fpD === st.hist.length){ history.back(); return; }
      st.i = st.hist.pop(); return render(stay, quiet);
    }
    page.blocks.forEach(function(b){ if(b.type === 'slider' && st.answers[keyOf(b)] == null) st.answers[keyOf(b)] = +(b.props.def != null ? b.props.def : b.props.min); });
    if(!st.done) lapTo(page.id);
    var sc = stay ? scroller() : null, top = sc ? sc.scrollTop : 0;
    var odk = root.querySelector('[data-dock]');
    if(st.sc){ st.sc.el.remove(); st.sc.sky.remove(); }
    root.innerHTML = FP.renderPage(f, st.i, {hist:st.hist, noFab:!!opts.inline, resume:!!(st.resume && st.i === 0 && !st.started), chatHist:chatHist(), answers:shown(), errors:st.errors, dir:st.dir, live:opts.live, noAnim:!!stay || !!opts.still || !!quiet, noPageAnim:firstPaint, scope:!!opts.scope, back: st.hist.length>0 && !st.done && page.allowBack!==false && (f.theme||{}).backButton!==false, startedAt:st.startedAt, sw:st.sw});
    dockKeep(odk, stay); sceneKeep();
    if(sc) sc.scrollTop = top;
    initSignatures(); initCountdown(); initPills(); initRubs();
    /* Fortschritt läuft weich vom alten zum neuen Stand */
    var fxPrev = st.lastPct, pi = root.querySelector('.fp-prog i');
    if(pi){ var to = +pi.getAttribute('data-pct'); if(st.lastPct != null && st.lastPct !== to && !opts.still && !stay){ pi.style.transition = 'none'; pi.style.width = st.lastPct + '%'; void pi.offsetWidth; pi.style.transition = ''; requestAnimationFrame(function(){ pi.style.width = to + '%'; }); } st.lastPct = to; }
    fxAfter(stay, fxPrev);
    if(aiStop){ aiStop(); aiStop = null; }
    if(!opts.edit && !FP.grafPre){ FP.grafPre = 1; setTimeout(function(){ FP.allBlocks(f).forEach(function(b){ if(b.type === 'graf' && /^[a-z]+$/.test((b.props || {}).art || '')) FP.grafLoad(b.props.art); }); }, 1500); } /* übrige Grafiken des Funnels vorladen */
    if(root.querySelector('[data-lot],[data-ail]')) aiStop = FP.playAnims(root, f);
    if(ldStop){ ldStop(); ldStop = null; } clearTimeout(ldTimer);
    if(root.querySelector('[data-ld]')){
      ldStop = FP.playLoaders(root, f);
      var ldb = FP.loaderOf(page);
      if(ldb && !stay && (opts.live || opts.scrollEl)) ldTimer = setTimeout(function(){ if(root.isConnected && pages[st.i] === page) go(null, true); }, Math.max(1, Math.min(20, +ldb.props.duration || 3)) * 1000);
    }
    if(!stay && !opts.still) root.querySelectorAll('[data-tot]').forEach(function(el){ countTo(el, st.lastTot != null ? st.lastTot : 0); });
    var lt = root.querySelector('[data-tot]'); if(lt) st.lastTot = +lt.getAttribute('data-tot');
    /* Konfetti nur nach erfolgreich gesendeter Anfrage, einmal pro Seite */
    if(!stay && page.confetti && st.done && !opts.still && !(st.confDone || {})[page.id]){ st.confDone = st.confDone || {}; st.confDone[page.id] = 1; setTimeout(function(){ if(!root.isConnected) return; /* Vorschau im Dashboard: im Handy bleiben, im echten Funnel über den ganzen Bildschirm */
      var pb = !opts.live && (opts.scrollEl || root.closest('[data-fp-scroll],.scr'));
      if(pb) FP.confetti(pb, f, {contained:true}); else FP.confetti(root.querySelector('.fp') || root, f); }, 250); }
  }
  /* Auswahl direkt im DOM markieren – kein Neuaufbau, kein Flackern */
  function clearErr(b){ var w = root.querySelector('.fp-b[data-bid="'+b.id+'"]'); if(w && w.classList.contains('fp-err')){ w.classList.remove('fp-err'); var m = w.querySelector('.fp-errmsg'); if(m) m.remove(); } }
  function markSelection(b){
    var v = st.answers[keyOf(b)], sel = [].concat(v == null ? [] : v);
    if(b.type === 'choice'){
      root.querySelectorAll('[data-act="opt"][data-bid="'+b.id+'"]').forEach(function(el){ el.classList.toggle('sel', sel.indexOf(el.getAttribute('data-oid')) >= 0); });
      var cn = root.querySelector('[data-cnt="'+b.id+'"]'); if(cn){ cn.textContent = sel.length ? sel.length + ' gewählt' : ''; cn.classList.toggle('on', !!sel.length); cn.classList.remove('pop'); void cn.offsetWidth; if(sel.length) cn.classList.add('pop'); }
    } else if(b.type === 'rating'){
      root.querySelectorAll('[data-act="rate"][data-bid="'+b.id+'"]').forEach(function(el){
        var n = +el.getAttribute('data-v');
        if(el.classList.contains('fp-star')) el.classList.toggle('on', v >= n);
        else { el.classList.toggle('on', v === n); if(b.props.style === 'emoji' || b.props.style === 'faces') el.classList.toggle('dim', v != null && v !== n); }
      });
    } else if(b.type === 'checkbox'){
      var cb = root.querySelector('[data-act="cb"][data-bid="'+b.id+'"]'); if(cb) cb.classList.toggle('on', !!v);
    }
    clearErr(b); refreshSums(); refreshVars();
  }
  /* Texte mit {{variablen}} auf derselben Seite live nachziehen */
  function refreshVars(){
    var page = pages[st.i]; if(!page) return;
    page.blocks.forEach(function(b){
      var p = b.props || {}, uses = ['text','label','question','desc','sub','title','note','quote'].some(function(k){ return typeof p[k] === 'string' && p[k].indexOf('{{') >= 0; });
      if(!uses || ['choice','rating','checkbox','input'].indexOf(b.type) >= 0) return;
      var w = root.querySelector('.fp-b[data-bid="'+b.id+'"]'); if(!w) return;
      var tmp = document.createElement('div'); tmp.innerHTML = FP.renderBlock(b, {f:f, answers:shown(), errors:st.errors, live:opts.live, noAnim:true});
      var n = tmp.firstElementChild; if(n && n.innerHTML !== w.innerHTML) w.innerHTML = n.innerHTML;
    });
  }

  function validate(){ st.errors = check(); var ek = Object.keys(st.errors); ek.forEach(function(id){ ux('e:' + id); }); return !ek.length; }
  function check(){
    var page = pages[st.i], errs = {}, ok = true;
    var M = (f.settings||{}).address === 'sie'
      ? {email:'Bitte geben Sie eine gültige E-Mail-Adresse ein.', tel:'Bitte geben Sie eine gültige Telefonnummer ein.', choice:'Bitte wählen Sie eine Option.', checkbox:'Bitte bestätigen Sie dies, um fortzufahren.', signature:'Bitte unterschreiben Sie hier.', calendar:'Bitte wählen Sie Tag und Uhrzeit.'}
      : {email:'Bitte gib eine gültige E-Mail-Adresse ein.', tel:'Bitte gib eine gültige Telefonnummer ein.', choice:'Bitte wähle eine Option.', checkbox:'Bitte bestätige dies, um fortzufahren.', signature:'Bitte unterschreibe hier.', calendar:'Bitte wähle Tag und Uhrzeit.'};
    page.blocks.forEach(function(b){
      var p = b.props||{}, v = st.answers[keyOf(b)];
      if(b.type === 'input' && v && p.inputType === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){ errs[b.id] = M.email; ok = false; return; }
      if(b.type === 'input' && v && p.inputType === 'tel' && String(v).replace(/\D/g,'').length < 6){ errs[b.id] = M.tel; ok = false; return; }
      if(!p.required) return;
      var empty = v == null || v === '' || v === false || (Array.isArray(v) && !v.length);
      if(b.type === 'calendar' && v && !v.time) empty = true;
      if(b.type === 'slider') empty = false;
      if(b.type === 'choice' && p.layout === 'swipe' && FP.swIsDone(b, st.sw[b.id], [])) empty = false; /* alles durchgewischt, nichts gefallen: gilt als beantwortet */
      if(empty){ ok = false; errs[b.id] = p.errorText || M[b.type] || 'Dieses Feld ist erforderlich.'; }
    });
    return errs;
  }

  /* ===== Beta-Effekte (Editor → Beta), jeder einzeln über theme.fx… schaltbar ===== */
  var FX = f.theme || {};
  function tapOf(b, isBtn){ return FP.tapCfg(FX, pages[st.i], b, isBtn); }
  function fxRM(){ return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function fxBuzz(pat){ if(navigator.vibrate && !fxRM()) try{ navigator.vibrate(pat); }catch(x){} }
  function fxAfter(stay, prev){
    if(opts.still) return;
    FP.tlWatch(root);
    if(FX.fxInputs){ fxFields();
      if(!st.fxObs){ st.fxObs = 1; var rz = null, again = function(){ if(root.isConnected) fxFields(); };
        if(document.fonts && document.fonts.ready) document.fonts.ready.then(again);
        window.addEventListener('resize', function(){ clearTimeout(rz); rz = setTimeout(again, 150); }); } }
    if(FX.fxNext && !stay) fxReady(true);
    if(FX.fxProg && !stay){
      var pg = root.querySelector('.fp-prog,.fp-steps'), pes = FP.endStart(f), pct = FP.isEnd(f, st.i) ? 100 : pes > 0 ? Math.round(st.i / pes * 100) : 100;
      var pgi = pg && pg.classList.contains('fp-prog') ? pg.querySelector('i') : null;
      if(pgi && prev != null && prev !== +pgi.getAttribute('data-pct')){ pg.classList.remove('fx-go'); void pg.offsetWidth; pg.classList.add('fx-go'); }
      /* „Fast geschafft“: einmal, kurz vor dem Ende */
      if(pg && !st.fxAlmost && st.i > 0 && st.i < pes && pes > 1 && (pct >= 80 || st.i === pes - 1)){
        st.fxAlmost = 1; var top = pg.closest('.fp-top');
        if(top){ top.insertAdjacentHTML('beforeend', '<span class="fx-almost" role="status">Fast geschafft</span>'); var chip = top.lastElementChild, po = fxOff(pg, top); chip.style.top = Math.round(po.y + pg.offsetHeight + 8) + 'px';
          setTimeout(function(){ if(chip.isConnected){ chip.classList.add('out'); setTimeout(function(){ chip.remove(); }, 300); } }, 2600); }
      }
    }
  }
  /* Eingabefelder: Beschriftung liegt im leeren Feld und gleitet beim Tippen nach oben (Abstände gemessen, ohne Layout-Sprung) */
  var FX_CK = '<svg class="fx-v" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function fxFull(bar){
    if(bar.classList.contains('fp-steps')){ bar.querySelectorAll('i').forEach(function(x){ x.classList.add('on'); }); bar.classList.add('fx-full'); return; }
    var bi = bar.querySelector('i'); if(!bi) return;
    bar.setAttribute('aria-valuenow', '100'); bar.setAttribute('aria-valuetext', '100 %');
    bar.classList.add('fx-filling'); bi.style.width = '100%';
    var lb = bar.parentNode && bar.parentNode.querySelector('.fp-progl'); if(lb && /%|Schritt/.test(lb.textContent)) lb.textContent = /%/.test(lb.textContent) ? '100 %' : 'Geschafft';
    setTimeout(function(){ if(!bar.isConnected) return; bar.classList.add('fx-full'); bar.insertAdjacentHTML('beforeend', '<span class="fx-fullck" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>'); }, 380);
  }
  function fxOff(el, top){ var x = 0, y = 0; while(el && el !== top){ x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return {x:x, y:y}; }
  function fxFields(){
    root.querySelectorAll('.fp-in[data-bid]').forEach(function(inp){
      var b = blockById(inp.getAttribute('data-bid')), fd = inp.closest('.fp-field'); if(!b || !fd) return;
      var iw = inp.closest('.fp-iw'); if(iw && !iw.querySelector('.fx-v')) iw.insertAdjacentHTML('beforeend', FX_CK);
      fxValid(inp, b);
      var lb = fd.querySelector(':scope > .fp-lbl'); if(!lb || inp.type === 'date' || fxRM() || !inp.offsetHeight) return;
      var o = fxOff(inp, fd), cs = getComputedStyle(inp), sc = (parseFloat(cs.fontSize) / parseFloat(getComputedStyle(lb).fontSize)) || 1, ta = inp.tagName === 'TEXTAREA';
      var dx = o.x + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth) - lb.offsetLeft;
      var dy = ta ? o.y + parseFloat(cs.paddingTop) + parseFloat(cs.borderTopWidth) - lb.offsetTop : o.y + inp.offsetHeight / 2 - lb.offsetHeight * sc / 2 - lb.offsetTop;
      fd.style.setProperty('--flx', dx.toFixed(1) + 'px'); fd.style.setProperty('--fly', dy.toFixed(1) + 'px'); fd.style.setProperty('--fls', sc.toFixed(3));
      fd.classList.toggle('has', !!inp.value);
      if(!fd.classList.contains('fx-fl')) requestAnimationFrame(function(){ fd.classList.add('fx-fl'); });
    });
  }
  function fxValid(inp, b){
    var w = inp.closest('.fp-iw'); if(!w) return;
    var p = b.props || {}, v = String(inp.value || '').trim(), it = p.inputType || 'text';
    w.classList.toggle('fx-ok', it === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) : it === 'tel' ? v.replace(/\D/g, '').length >= 6 : !!(p.required && it === 'text' && v.length >= 2));
  }
  function fxShake(){
    if(!FX.fxInputs || fxRM()) return;
    root.querySelectorAll('.fp-err').forEach(function(x){ x.classList.add('fx-shake'); });
    fxBuzz([14, 40, 14]);
  }
  /* Weiter-Button: ploppt einmal und leuchtet, sobald alle Pflichtangaben der Seite stimmen */
  function fxReady(init){
    var page = pages[st.i]; if(!page) return;
    var need = page.blocks.some(function(b){ var p = b.props || {}; return p.required || (b.type === 'input' && (p.inputType === 'email' || p.inputType === 'tel')); });
    var btn = null; root.querySelectorAll(':is(.fp-page,.fp-dock) .fp-btn[data-act="btn"],:is(.fp-page,.fp-dock) .fp-btn[data-act="next"]').forEach(function(x){ var bb = blockById(x.getAttribute('data-bid')), a = bb && bb.props.action; if(!a || a === 'next' || a === 'submit' || a === 'page') btn = x; });
    if(!btn) return;
    var ok = need && !Object.keys(check()).length;
    if(ok && !st.fxRdy && !init){ btn.classList.remove('fx-ready'); void btn.offsetWidth; btn.classList.add('fx-ready'); fxBuzz(8); clearTimeout(btn.__fxT); btn.__fxT = setTimeout(function(){ btn.classList.remove('fx-ready'); }, 2000); }
    if(!ok) btn.classList.remove('fx-ready');
    st.fxRdy = ok;
  }
  /* Antwortkarten: Welle ab dem Fingerpunkt, kurzes Federn, die anderen treten zurück */
  function fxTap(el, e, b){
    var on = el.classList.contains('sel');
    if(!fxRM()){
      var r = el.getBoundingClientRect(), z = FP.zoomOf(el), x = ((e.clientX || r.left + r.width / 2) - r.left) / z, y = ((e.clientY || r.top + r.height / 2) - r.top) / z, d = Math.hypot(Math.max(x, r.width / z - x), Math.max(y, r.height / z - y)) * 2;
      var rip = document.createElement('span'); rip.className = 'fx-rip'; rip.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + d + 'px;height:' + d + 'px';
      el.appendChild(rip); setTimeout(function(){ rip.remove(); }, 620);
      if(on && !tapOf(b)){ el.classList.remove('fx-pop'); void el.offsetWidth; el.classList.add('fx-pop'); }
    }
    if(on) fxBuzz(8);
    if(on && !b.props.multi && b.props.autoNext) root.querySelectorAll('[data-act="opt"][data-bid="' + b.id + '"]').forEach(function(o){ if(o !== el) o.classList.add('fx-dim'); });
  }
  function fxRate(el, b){
    var v = st.answers[keyOf(b)];
    if(el.classList.contains('fp-star')) root.querySelectorAll('.fp-star[data-bid="' + b.id + '"]').forEach(function(s, i){ s.classList.remove('fx-pop'); if(i < v){ s.style.setProperty('--d', (i * 55) + 'ms'); void s.offsetWidth; s.classList.add('fx-pop'); } });
    else { el.classList.remove('fx-pop'); void el.offsetWidth; el.classList.add('fx-pop'); }
    fxBuzz(8);
  }

  /* ===== Chat-Funnel: Ablauf des Gesprächs =====
     D.step = Position im Abschnitt, D.tok macht laufende Wartezeiten ungültig, D.marks merkt sich jede Frage zum Zurückspringen */
  function dlgInit(){
    root.innerHTML = FP.dlgShell(f, {inline:opts.inline, scope:!!opts.scope, still:opts.still, close:!!opts.onClose});
    var q = function(s){ return root.querySelector(s); };
    D = {el:q('.dlg'), app:q('.dl-app'), sc:q('.dl-sc'), log:q('.dl-log'), tray:q('.dl-tray'), inp:q('.dl-in'), snd:q('.dl-snd'), er:q('.dl-er'), st:q('.dl-st'), form:q('.dl-c'), marks:[], step:0, tok:0, qs:[], hist:[], aiN:0, cur:null};
    D.stt = D.st.textContent;
    D.form.addEventListener('submit', function(e){ e.preventDefault(); dlgSend(); });
    D.inp.addEventListener('input', function(){ D.snd.disabled = !D.inp.value.trim(); dlgErr(''); });
    /* In die Nachrichten tippen überspringt das Warten */
    D.sc.addEventListener('click', function(e){ if(D.pend && !e.target.closest('button,a,[data-act]')) D.pend(); });
    document.addEventListener('click', function(e){ if(D.app.classList.contains('mn') && !(e.composedPath ? e.composedPath() : []).some(function(x){ return x.classList && (x.classList.contains('dl-mn') || x.classList.contains('dl-ib')); })) dlgMenu(false); });
    dlgSize();
  }
  /* Höhe: ganze sichtbare Fläche, auf dem Handy auch bei offener Tastatur; in Vorschauen die Fläche des Rahmens */
  function dlgSize(){
    var box = opts.scrollEl || (root.closest && root.closest('[data-fp-scroll]')), vv = window.visualViewport;
    if(box){
      var fit = function(){ if(!D.el.isConnected) return; var r = box.getBoundingClientRect(), z = FP.zoomOf(box); D.el.style.setProperty('--dlh', Math.max(320, box.clientHeight - (D.el.getBoundingClientRect().top - r.top) / z - box.scrollTop) + 'px'); };
      fit(); if(window.ResizeObserver) new ResizeObserver(fit).observe(box);
    } else if(opts.live && !opts.inline && vv && !document.documentElement.classList.contains('tt-embed')){
      D.el.classList.add('fix');
      var vf = function(){ if(!D.el.isConnected || vv.scale > 1.05) return; D.el.style.setProperty('--dlh', vv.height + 'px'); D.el.style.top = vv.offsetTop + 'px'; dlgDown(); };
      vf(); vv.addEventListener('resize', vf); vv.addEventListener('scroll', function(){ if(vv.scale <= 1.05) D.el.style.top = vv.offsetTop + 'px'; });
    }
  }
  function dlgMenu(on){ var m = D.app.querySelector('.dl-mn'); D.app.classList.toggle('mn', on); m.toggleAttribute('inert', !on); D.app.querySelector('.dl-ib').setAttribute('aria-expanded', on); }
  function dlgCtx(){ return {f:f, answers:st.answers, errors:{}, live:opts.live, noAnim:true, startedAt:st.startedAt}; }
  function dlgDown(keep){ if(opts.still) return; var s = D.sc; requestAnimationFrame(function(){ var l = D.log.lastElementChild, top = s.scrollHeight;
    if(keep && l) top = Math.min(top, l.offsetTop - 22); /* hohe Antwortfelder: die Frage bleibt sichtbar */
    s.scrollTo({top:top, behavior:fxRM() || D.replay ? 'auto' : 'smooth'}); }); }
  function dlgErr(t){ D.er.textContent = t || ''; D.er.classList.toggle('on', !!t); if(t){ D.form.classList.remove('shake'); void D.form.offsetWidth; D.form.classList.add('shake'); fxBuzz([14, 40, 14]); } }
  function dlgPut(html){
    var w = document.createElement('div'); w.innerHTML = html; var n = w.firstElementChild; if(!n) return null;
    if(!opts.still && !D.replay) n.classList.add('in');
    D.log.appendChild(n); dlgDown(); return n;
  }
  function dlgFirst(){ var l = D.log.lastElementChild; while(l && l.classList.contains('dl-typ')) l = l.previousElementSibling; return !l || !l.classList.contains('dl-bot'); }
  function dlgType(on, text){
    if(D.typ){ D.typ.remove(); D.typ = null; }
    D.st.textContent = on ? (text || 'schreibt …') : D.stt; D.st.classList.toggle('on', !!on);
    if(!on) return;
    [].forEach.call(D.log.querySelectorAll('.dl-me:not(.read)'), function(x){ x.classList.add('read'); });
    D.typ = document.createElement('div'); D.typ.className = 'dl-m dl-bot dl-typ in' + (dlgFirst() ? ' first' : ''); D.typ.setAttribute('aria-hidden', 'true');
    D.typ.innerHTML = '<i></i><i></i><i></i>' + (dlgFirst() ? FP.dlgWho(f.theme) : ''); D.log.appendChild(D.typ); dlgDown();
  }
  function dlgWait(ms, cb){
    var tok = D.tok, run = function(){ clearTimeout(D.tm); D.pend = null; if(tok === D.tok && root.isConnected) cb(); };
    if(opts.still || D.replay || !ms) return run();
    D.pend = run; D.tm = setTimeout(run, ms);
  }
  /* Nachricht mit Tippanzeige. Dauer wächst mit der Länge, bleibt aber kurz */
  function dlgSay(make, len, cb){
    var sp = {fast:.55, slow:1.5}[(f.theme || {}).dlgSpeed] || 1;
    if(!opts.still && !D.replay) dlgType(true);
    dlgWait(Math.min(1500, 480 + len * 13) * sp * (D.log.children.length < 2 ? .6 : 1), function(){
      dlgType(false); var n = dlgPut(make(dlgFirst())); if(n && n.matches('.dl-card')) dlgAfter();
      dlgWait(220 * sp, cb);
    });
  }
  function dlgAfter(){ initSignatures(); initCountdown(); initPills(); FP.tlWatch(root); if(aiStop) aiStop(); aiStop = root.querySelector('[data-lot],[data-ail]') ? FP.playAnims(root, f) : null; }
  /* Verlauf für die KI: eingesetzte Angaben (z. B. der Name) bleiben draußen */
  function dlgNote(who, text){ text = FP.dlgMask(stripInk(String(text || '')).replace(/\{\{[^}]*\}\}/g, '…')); if(!text) return; D.hist.push({r:who, t:text}); if(D.hist.length > 10) D.hist.shift(); }
  function dlgText(text, cb){ var tx = FP.interp(text, f, st.answers); dlgNote('b', text); dlgSay(function(first){ return FP.dlgLine(text, dlgCtx(), first); }, tx.length, cb); }
  function dlgCut(n){ while(D.log.children.length > n) D.log.lastElementChild.remove(); D.typ = null; }
  function dlgHide(){ D.cur = null; D.tray.classList.remove('in'); D.tray.innerHTML = ''; dlgErr(''); }

  function dlgRender(stay){
    if(!D || !root.contains(D.el)) dlgInit();
    if(stay){ if(D.cur) dlgShow(D.cur, true); return; }
    D.tok++; clearTimeout(D.tm); D.pend = null; dlgType(false); dlgHide();
    if(st.resume && !st.started){ /* Wiederkehrer: bisheriges Gespräch sofort zeigen, weiter bei der ersten offenen Frage */
      Object.assign(st.answers, st.resume.answers || {}); st.resume = null; D.replay = true; }
    if(st.done && st.dir === 'back' && !D.want && st.hist.length) return; /* nach dem Absenden bleibt das Gespräch stehen */
    var w = D.want; D.want = null;
    if(w){ dlgCut(w.n); D.marks = D.marks.slice(0, w.ix); D.step = w.step; return dlgRun(true); }
    if(!st.hist.length){ dlgCut(0); D.marks = []; }
    else if(st.dir === 'back'){ var m = D.marks.filter(function(x){ return x.i === st.i && x.len === st.hist.length; })[0]; if(m){ dlgCut(m.n); D.marks = D.marks.slice(0, m.ix); D.step = m.step; return dlgRun(true); } }
    D.step = 0; dlgRun();
  }
  function dlgRun(asked){
    var tok = ++D.tok, page = pages[st.i], steps = FP.dlgSteps(page), es = FP.endStart(f), pr = D.app.querySelector('.dl-pr b');
    if(pr) pr.style.transform = 'scaleX(' + (FP.isEnd(f, st.i) ? 1 : es ? Math.max(.04, Math.min(1, (st.i + D.step / Math.max(1, steps.length)) / es)) : 1) + ')';
    if(!st.done) lapTo(page.id);
    (function next(){
      if(tok !== D.tok || !root.isConnected) return;
      var s = steps[D.step], more = function(){ if(tok !== D.tok) return; D.step++; next(); };
      if(!s) return dlgEnd(page);
      if(s.k === 'wait'){ if(D.replay) return more(); var tx = (s.b.props.texts || [])[0]; dlgType(true, tx); dlgWait(Math.max(1, Math.min(8, +s.b.props.duration || 3)) * 1000, function(){ dlgType(false); more(); }); return; }
      if(s.k === 'bot'){ var bt = FP.interp((s.b.props || {}).text || '', f, st.answers); dlgNote('b', (s.b.props || {}).text); dlgSay(function(first){ return FP.dlgBot(s.b, dlgCtx(), first); }, bt.length || 30, more); return; }
      if(D.replay){ /* Wiederkehrer: beantwortete Fragen sofort zeigen, vor der ersten offenen kurz begrüßen */
        var av = s.k === 'ask' ? st.answers[keyOf(s.b)] : null, has = av != null && av !== '' && !(Array.isArray(av) && !av.length);
        if(!has){ D.replay = false; if(st.hist.length || D.marks.length) return dlgText((f.settings || {}).address === 'sie' ? 'Schön, dass Sie wieder da sind. Wir machen genau hier weiter.' : 'Schön, dass du wieder da bist. Wir machen genau hier weiter.', function(){ if(tok === D.tok) next(); }); }
      }
      var q = s.k === 'ask' && !asked ? FP.dlgQ(s.b) : ''; asked = false;
      var show = function(){
        if(tok !== D.tok) return;
        if(D.replay){ dlgMark(s); dlgPut(FP.dlgMe(esc(FP.dlgSayOf(f, s.b, st.answers)), {turn:D.marks.length - 1})); return more(); }
        dlgMark(s); dlgShow(s);
      };
      if(q) dlgText(q, show); else show();
    })();
  }
  function dlgMark(s){ D.marks.push({ix:D.marks.length, i:st.i, len:st.hist.length, hist:st.hist.slice(), step:D.step, n:D.log.children.length - (D.typ ? 1 : 0)}); }
  function dlgEnd(page){
    if(FP.isEnd(f, st.i) || st.hist.length > 200){
      D.app.classList.add('over'); D.inp.disabled = true; D.inp.placeholder = 'Gespräch beendet';
      if(page.confetti && st.done && !opts.still) FP.confetti(D.app, f, {contained:true});
      return;
    }
    var tg = D.target || null; D.target = null; D.in = true; go(tg, true);
  }
  function dlgShow(s, stay){
    var b = s.b, p = b ? b.props || {} : {}, comp = s.k === 'ask' && b.type === 'input' && FP.DLG_INP[p.inputType || 'text'], it = comp ? p.inputType || 'text' : '';
    if(s.k === 'ask' && b.type === 'slider' && st.answers[keyOf(b)] == null) st.answers[keyOf(b)] = +(p.def != null ? p.def : p.min);
    D.cur = s; D.tray.innerHTML = FP.dlgTray(s, dlgCtx()); D.tray.classList.toggle('in', true); D.tray.classList.toggle('stay', !!stay || !!opts.still);
    dlgAfter(); D.app.classList.remove('over');
    var free = comp || (s.k === 'ask' && b.type === 'choice') || FP.dlgAi(f), k = (p.key || '') + ' ' + (p.label || '') + ' ' + (p.placeholder || '');
    D.inp.disabled = !free; D.form.classList.toggle('ask', !!comp);
    D.inp.type = it === 'email' || it === 'tel' ? it : 'text'; D.inp.inputMode = it === 'number' ? 'decimal' : it === 'email' ? 'email' : it === 'tel' ? 'tel' : /plz|postleitzahl/i.test(k) ? 'numeric' : 'text';
    D.inp.autocomplete = it === 'email' ? 'email' : it === 'tel' ? 'tel' : /vorname/i.test(k) && !/nach/i.test(k) ? 'given-name' : /name/i.test(k) ? 'name' : /plz|postleitzahl/i.test(k) ? 'postal-code' : 'off';
    D.inp.name = it === 'email' ? 'email' : it === 'tel' ? 'tel' : /name/i.test(k) ? 'name' : 'nachricht';
    D.inp.placeholder = comp ? p.placeholder || 'Antwort schreiben …' : free ? (f.theme || {}).dlgPh || (b && b.type === 'choice' ? 'Oder schreib einfach …' : 'Frage stellen …') : 'Wähle oben eine Antwort';
    if(comp && !D.inp.value && st.answers[keyOf(b)]){ D.inp.value = st.answers[keyOf(b)]; } D.snd.disabled = !D.inp.value.trim();
    if(comp && !stay && D.marks.length > 1 && !opts.still && matchMedia('(hover: hover) and (pointer: fine)').matches) D.inp.focus({preventScroll:true});
    if(!stay) dlgDown(true); else if(s.b && s.b.type === 'calendar') dlgDown();
  }
  function dlgCheck(b){ var e = check()[b.id]; if(e) ux('e:' + b.id); return e; }
  /* Antwort auf die aktuelle Frage senden. text = selbst geschrieben, sonst die hinterlegte Formulierung */
  function dlgAnswer(text, quiet){
    var s = D.cur; if(!s || s.k !== 'ask') return; var b = s.b, p = b.props || {}, er = dlgCheck(b); if(er) return dlgErr(er);
    clearTimeout(timer); if(FX.fxMicro !== false) fxBuzz(8);
    var v = st.answers[keyOf(b)], o = b.type === 'choice' && v != null ? (p.options || []).filter(function(x){ return [].concat(v).indexOf(x.id) >= 0; }) : [], one = o.length === 1 ? o[0] : null;
    var none = v == null || v === '' || (Array.isArray(v) && !v.length), say = text || FP.dlgSayOf(f, b, st.answers), img = b.type === 'upload' && v && v.data;
    uxPicks(pages[st.i]); saveResume(); var typed = D.typ; D.tok++; dlgType(false); dlgHide(); D.inp.value = ''; D.snd.disabled = true;
    if(!st.started){ st.started = true; emit('start'); }
    if(!quiet){ var n = dlgPut(FP.dlgMe((img ? '<img class="dl-up" src="'+esc(v.data)+'" alt="">' : '') + esc(say), {turn:D.marks.length - 1}));
      var em = (one && one.em) || (!none && p.em); if(em && n) setTimeout(function(){ if(n.isConnected){ n.insertAdjacentHTML('beforeend', '<span class="dl-em">'+esc(em)+'</span>'); dlgDown(); } }, opts.still ? 0 : 620); }
    if(b.type !== 'input') dlgNote('u', say);
    var re = none ? '' : (one && one.re) || p.re, cont = function(){ D.step++; dlgRun(); };
    if(re) dlgText(re, cont); else dlgWait(160, cont);
  }
  function dlgSend(){
    var v = D.inp.value.trim(), s = D.cur; if(!v || !s) return;
    var b = s.b, p = b ? b.props || {} : {}, k = b && keyOf(b);
    if(s.k === 'ask' && b.type === 'input'){
      if(FP.dlgAi(f) && /\?/.test(v) && v.length < 200 && p.inputType !== 'textarea') return dlgFree(v);
      setAns(b, v); return dlgAnswer(v);
    }
    if(s.k === 'ask' && b.type === 'choice'){ var m = FP.dlgMatch(v, p.options, p.multi); if(m){ setAns(b, p.multi ? m : m[0]); return dlgAnswer(v); } }
    var num = /^\D{0,12}(\d+(?:[.,]\d+)?)\D{0,12}$/.exec(v);
    if(s.k === 'ask' && num && !/\?/.test(v) && (b.type === 'slider' || b.type === 'rating')){ var x = +num[1].replace(',', '.'), lo = b.type === 'slider' ? +p.min || 0 : 1, hi = b.type === 'slider' ? +p.max || 100 : FP.rateMax(p); if(x >= lo && x <= hi){ setAns(b, x); return dlgAnswer(v); } }
    dlgFree(v);
  }
  /* Freie Nachricht: KI beantwortet sie mit dem Wissen des Betriebs, danach geht es bei derselben Frage weiter */
  function dlgFree(v){
    var s = D.cur, sie = (f.settings || {}).address === 'sie', b = s.b; D.inp.value = ''; D.snd.disabled = true; dlgErr('');
    dlgPut(FP.dlgMe(esc(v.slice(0, 400)))); if(D.qs.length < 20) D.qs.push(v.slice(0, 300));
    var miss = (f.settings || {}).dlgMiss || (s.k === 'ask' && b.type === 'choice' ? (sie ? 'Das gebe ich mit Ihrer Anfrage weiter. Tippen Sie hier am besten auf eine der Antworten.' : 'Das gebe ich mit deiner Anfrage weiter. Tipp hier am besten auf eine der Antworten.') : (sie ? 'Das gebe ich mit Ihrer Anfrage weiter.' : 'Das gebe ich mit deiner Anfrage weiter.'));
    var tok = ++D.tok, hist = D.hist.slice(-8); dlgNote('u', v);
    var say = function(t, opt){ if(tok !== D.tok) return; dlgType(false); dlgNote('b', t); dlgPut(FP.dlgLine(String(t).replace(/\{\{|\}\}/g, ''), dlgCtx(), dlgFirst()));
      if(opt && D.cur === s){ setAns(b, b.props.multi ? [opt] : opt); dlgAnswer(null, true); } };
    dlgType(true);
    if(!FP.dlgAi(f) || !opts.ask || D.aiN >= 15) return dlgWait(800, function(){ say(FP.dlgAi(f) && !opts.live ? 'In der Vorschau antwortet die KI nicht. Live beantwortet sie Fragen wie diese.' : miss); });
    D.aiN++;
    Promise.resolve(opts.ask({page:pages[st.i].id, block:s.k === 'ask' ? b.id : '', text:FP.dlgMask(v), hist:hist})).then(function(r){
      r = r || {}; var ok = s.k === 'ask' && b.type === 'choice' && (b.props.options || []).some(function(o){ return o.id === r.option; });
      say(r.reply ? String(r.reply).slice(0, 700) : miss, ok ? r.option : null);
    }, function(){ say(miss); });
  }
  function dlgAct(act, el, b){
    if(act === 'dmenu'){ dlgMenu(!D.app.classList.contains('mn')); return true; }
    if(act === 'dclose'){ if(opts.onClose) opts.onClose(); return true; }
    if(act === 'dnew'){ dlgMenu(false); clearTimeout(timer); st.i = 0; st.hist = []; st.answers = {}; st.errors = {}; st.done = false; st.started = false; st.resume = null; st.startedAt = Date.now(); lap.t = {}; lap.id = null; D.qs = []; D.hist = []; D.target = null;
      try{ localStorage.removeItem(resumeKey); }catch(x){} if(opts.history) try{ history.replaceState(Object.assign({}, history.state, {fpI:0, fpD:0}), ''); }catch(x){}
      D.inp.value = ''; render(); return true; }
    if(act === 'dopt'){
      if(!D.cur || D.cur.b !== b) return true; var oid = el.getAttribute('data-oid'), p = b.props;
      if(!p.multi){ el.classList.add('sel'); setAns(b, oid); dlgAnswer(); return true; }
      var a = [].concat(st.answers[keyOf(b)] || []), ix = a.indexOf(oid); if(ix >= 0) a.splice(ix, 1); else { if(+p.maxSelect && a.length >= +p.maxSelect) a.shift(); a.push(oid); }
      setAns(b, a); [].forEach.call(D.tray.querySelectorAll('.dl-o'), function(x){ var on = a.indexOf(x.getAttribute('data-oid')) >= 0; x.classList.toggle('sel', on); x.setAttribute('aria-pressed', on); });
      var ok = D.tray.querySelector('.dl-ok'); if(ok){ ok.disabled = !!p.required && !a.length; ok.querySelector('span').textContent = (p.okLabel || 'Senden') + (a.length ? ' (' + a.length + ')' : ''); } fxBuzz(8); return true;
    }
    if(act === 'dok'){ dlgAnswer(); return true; }
    if(act === 'dskip'){ delete st.answers[keyOf(b)]; D.inp.value = ''; dlgAnswer(); return true; }
    if(act === 'dact'){
      var s = D.cur; if(!s || s.k !== 'act') return true; var er = null; s.cbs.forEach(function(c){ er = er || dlgCheck(c); }); if(er){ dlgErr(er); return true; }
      var bp = b ? b.props : {}, lab = stripInk(bp.say || FP.interp(bp.label || 'Weiter', f, st.answers)).replace(/\*\*|==|__/g, '');
      if(bp.action === 'page' || bp.action === 'submit') D.target = bp.target || null;
      if(bp.action === 'submit'){ if(!st.started){ st.started = true; emit('start'); } submit(true); D.marks = []; [].forEach.call(D.log.querySelectorAll('[data-turn]'), function(x){ ['data-turn','data-act','role','tabindex','title'].forEach(function(k){ x.removeAttribute(k); }); }); }
      D.tok++; dlgType(false); dlgHide(); dlgPut(FP.dlgMe(esc(lab))); dlgNote('u', lab); fxBuzz(8);
      dlgWait(200, function(){ D.step++; dlgRun(); }); return true;
    }
    if(act === 'dedit'){
      var m = D.marks[+el.getAttribute('data-turn')]; if(!m || st.done) return true; D.want = m; D.target = null; var back = st.hist.length - m.len;
      if(opts.history && back > 0 && history.state && history.state.fpD === st.hist.length){ history.go(-back); return true; }
      st.i = m.i; st.hist = m.hist.slice(); st.dir = 'back'; render(); return true;
    }
    return false;
  }

  function resolveTarget(target){
    var page = pages[st.i];
    if(target) return target;
    return FP.routeOf(f, page, st.answers);
  }

  function go(target, skipValidate){
    if(DLG){ if(!D.in){ dlgAnswer(); return true; } D.in = false; } /* Automatisch weiter heißt im Chat: diese eine Antwort senden */
    if(!skipValidate && !validate()){ render(true); fxShake(); var e = root.querySelector('.fp-err'); if(e && e.scrollIntoView) e.scrollIntoView({block:'center',behavior:'smooth'}); return false; }
    st.errors = {};
    /* Beta „Balken füllt sich“: vor dem Wechsel zur Ende-Seite läuft der Balken voll und bestätigt kurz, dann geht es weiter */
    if(st.fxFull === 1) return true;
    if(FX.fxFull && !st.fxFull && !opts.edit && !opts.still && !DLG && !FP.isEnd(f, st.i)){
      var ft = resolveTarget(target); if(ft && HIDDEN.hasOwnProperty(ft)) ft = HIDDEN[ft] || '__end';
      var fi = ft ? pages.map(function(p){ return p.id; }).indexOf(ft) : st.i + 1;
      var fb = root.querySelector('.fp-prog,.fp-steps');
      if(fb && (fi < 0 || fi >= pages.length || FP.isEnd(f, fi))){ st.fxFull = 1; fxFull(fb); setTimeout(function(){ st.fxFull = 2; go(target, true); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 350 : 720); return true; }
    }
    uxPicks(pages[st.i]);
    if(!st.started){ st.started = true; emit('start'); }
    /* Ende-Seite ohne eigenes Ziel (z. B. Button „Weiter“): hier endet der Funnel, keine Folgeseite */
    if(!target && pages[st.i] && pages[st.i].end && st.i < pages.length - 1){ if(!st.done && !hasSubmit) submit(); return true; }
    var tid = resolveTarget(target); if(tid && HIDDEN.hasOwnProperty(tid)) tid = HIDDEN[tid] || '__end';
    var ni = tid ? pages.map(function(p){return p.id;}).indexOf(tid) : st.i + 1;
    if(ni < 0 || ni >= pages.length){ if(!st.done && !hasSubmit) submit(); return true; }
    /* Aus der Leiste zurückgesprungen und geändert: direkt wieder dorthin, wenn der Weg dazwischen gleich geblieben ist */
    var rt0 = st.dkRet; st.dkRet = null; st.hist.push(st.i);
    if(rt0 && ni !== rt0.i){
      var seg = [ni].concat(FP.pathFrom(f, ni, st.answers)), cut = seg.indexOf(rt0.i), was = rt0.hist.slice(st.hist.length);
      if(cut > 0 && seg.slice(0, cut).join() === was.join()){ was.forEach(function(w){ st.i = w; pushHist(); st.hist.push(w); }); ni = rt0.i; } /* jede Seite bleibt ein Eintrag im Browser-Verlauf */
      else if(rt0.hist.indexOf(ni) >= 0) st.dkRet = rt0;
    }
    st.i = ni; st.dir = 'fwd'; st.resume = null;
    pushHist(); saveResume();
    emit('page', {pageId:pages[ni].id, index:ni});
    if((FP.isEnd(f, ni) || pages[ni].submitOnEnter) && !st.done) submit(true);
    var mo = morphFrom(ni);
    var paint = function(){
      if(DLG) return render();
      render(false, !!mo);
      /* Eingebettet (inline): nur bis zum Funnel-Anfang scrollen, nie die ganze Seite nach oben */
      if(opts.inline){ var rt = root.getBoundingClientRect(); if(rt.top < 0) window.scrollTo({top: window.scrollY + rt.top - (opts.scrollOffset || 16), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }
      else { var sc = scroller(); if(sc) sc.scrollTop = 0; }
    };
    if(mo){
      /* Fließender Seitenwechsel: das gewählte Antwortbild wächst ins Titelbild der nächsten Seite (View Transitions) */
      mo.style.viewTransitionName = 'fp-hero';
      var vt = document.startViewTransition(function(){ paint(); var hi = root.querySelector('.fp-img'); if(hi) hi.style.viewTransitionName = 'fp-hero'; });
      var clr = function(){ var hi = root.querySelector('.fp-img'); if(hi) hi.style.viewTransitionName = ''; };
      vt.finished.then(clr, clr); if(vt.ready) vt.ready.catch(function(){}); if(vt.updateCallbackDone) vt.updateCallbackDone.catch(function(){});
    } else paint();
    return true;
  }
  /* Chat-Verlauf: die letzten zwei beantworteten Seiten als Frage und Antwort-Blase */
  function chatHist(){
    if(!(f.theme || {}).chat) return null;
    return st.hist.slice(-2).map(function(i){
      var pg = pages[i], q = ''; if(!pg) return null;
      (pg.blocks || []).some(function(b){ var pp = b.props || {}; if(b.type === 'heading' && pp.text){ q = pp.text; return true; } if(pp.question){ q = pp.question; return true; } return false; });
      var a = FP.readable({pages:[pg]}, st.answers).map(function(x){ return x.value; }).join(', ');
      q = stripInk(FP.interp(q, f, st.answers)).replace(/\*\*|==|__|~~|\n/g, ' ').replace(/\s+/g, ' ').trim();
      return a ? {q: q.length > 90 ? q.slice(0, 88) + ' …' : q, a: a.length > 120 ? a.slice(0, 118) + ' …' : a} : null;
    }).filter(Boolean);
  }
  function morphFrom(ni){
    var t = f.theme || {};
    if(DLG || !t.morph || t.chat || !opts.live || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
    if(root.getRootNode && root.getRootNode() !== document) return null; /* Shadow DOM (Einbettung): normaler Übergang */
    var src = root.querySelector('.fp-opt.sel .im'); if(!src || !src.style.backgroundImage) return null;
    return (pages[ni].blocks || []).some(function(b){ return b.type === 'image' && b.props && b.props.src; }) ? src : null;
  }
  function back(){ if(!st.hist.length) return; if(opts.history && history.state && history.state.fpD === st.hist.length){ history.back(); return; } st.i = st.hist.pop(); st.dir = 'back'; st.errors = {}; render(); }
  /* Zur ersten Seite (Logo-Klick): Antworten bleiben, „Zurück“ führt wieder hierher */
  function toStart(){ if(st.i === 0) return; clearTimeout(timer); st.hist.push(st.i); st.i = 0; st.dir = 'back'; st.errors = {}; pushHist(); emit('page', {pageId:pages[0].id, index:0}); render(); var sc = scroller(); if(sc && !opts.inline) sc.scrollTop = 0; }
  /* Browser-Zurück: jede Funnel-Seite ist ein Eintrag im Verlauf (nur auf der eigenen Funnel-Seite, nicht bei Einbettung auf fremden Websites) */
  function pushHist(){ if(!opts.history) return; try{ history.pushState(Object.assign({}, history.state, {fpI:st.i, fpD:st.hist.length}), ''); }catch(e){} }
  if(opts.history){
    try{ history.replaceState(Object.assign({}, history.state, {fpI:0, fpD:0}), ''); }catch(e){}
    window.addEventListener('popstate', function(e){
      var s0 = e.state; if(!s0 || s0.fpI == null || !root.isConnected) return;
      clearTimeout(timer); st.errors = {};
      if(s0.fpD < st.hist.length){ while(st.hist.length > s0.fpD) st.i = st.hist.pop(); st.dir = 'back'; }
      else if(s0.fpD > st.hist.length && pages[s0.fpI]){ st.hist.push(st.i); st.i = s0.fpI; st.dir = 'fwd'; }
      else return;
      emit('page', {pageId:pages[st.i].id, index:st.i}); render();
      var sc = scroller(); if(sc) sc.scrollTop = 0;
    });
  }

  function submit(silent){
    if(st.done) return;
    uxPicks(pages[st.i]);
    st.done = true; clearTimeout(rsT); try{ localStorage.removeItem(resumeKey); }catch(e){}
    var path = FP.lastPath(st.hist.concat([st.i]).map(function(i){ return pages[i] && pages[i].id; }));
    var ans = FP.pathAnswers(f, st.answers, path);
    var fp = FP.onPath(f, path), r = FP.readable(fp, ans), tot = FP.computeTotal(f, ans);
    var lead = {answers: JSON.parse(JSON.stringify(ans)), values: FP.values(fp, ans), path: path, fields:r, total:tot.total, items:tot.items, score:tot.score, durationSec: Math.round((Date.now()-st.startedAt)/1000), times:lapTimes()};
    if(D && D.qs.length) r.push({key:'chatfragen', label:'Fragen im Chat', value:D.qs.join(' · '), type:'input', inputType:'textarea'});
    r.forEach(function(x){
      if(x.inputType === 'email' && !lead.email) lead.email = x.value;
      else if(x.inputType === 'tel' && !lead.phone) lead.phone = x.value;
      else if(/name/i.test(x.key) && x.type==='input' && x.inputType!=='email') lead.name = lead.name ? lead.name + ' ' + x.value : x.value;
    });
    if((f.settings||{}).webhookFormat === 'onepage'){
      var hex = ''; for(var hx = 0; hx < 24; hx++) hex += '0123456789abcdef'[Math.floor(Math.random()*16)];
      lead.onepage = FP.onepagePayload(f, ans, path, {id: hex, slug: f.slug, userAgent: (typeof navigator !== 'undefined' && navigator.userAgent) || ''});
    }
    if(EXP) lead.ab = Object.assign({}, EXP);
    emit('complete', lead);
    /* Laufen noch Uploads: höchstens 20 s warten, dann die Pfade nachtragen und absenden */
    var pend = Object.keys(upP).map(function(k){ return upP[k]; });
    if(opts.onSubmit && pend.length) Promise.race([Promise.all(pend), new Promise(function(r){ setTimeout(r, 20000); })]).then(function(){
      r.forEach(function(x){ var a = x.type === 'upload' && st.answers[x.key]; if(a && a.path) x.file = a.path; }); opts.onSubmit(lead); });
    else if(opts.onSubmit) opts.onSubmit(lead);
    if(!silent && st.i === pages.length-1){ root.innerHTML = FP.renderShell(f, st.i, '<div class="fp-done"><div class="ok">'+IC.ok+'</div><h2 class="fp-h2">Vielen Dank!</h2><p class="fp-txt">Deine Angaben sind bei uns eingegangen.</p></div>', {}); }
  }

  function setAns(b, val){ st.answers[keyOf(b)] = val; if(st.errors[b.id]){ delete st.errors[b.id]; } saveResume(); sceneSync(); if(FX.fxNext) setTimeout(function(){ fxReady(); }, 0); }
  /* „Weiter, wo du aufgehört hast“: nur Auswahl-Antworten, keine Kontaktdaten, nur auf diesem Gerät, 14 Tage */
  var resumeKey = 'tt-resume-' + (f.id || 'f'), resumeOn = !!opts.live && (f.settings || {}).resume !== false, rsT = null;
  function saveResume(){
    if(!resumeOn || st.done) return; clearTimeout(rsT);
    rsT = setTimeout(function(){
      var keep = {}; FP.allBlocks(f).forEach(function(b){ if(['choice','slider','rating','calendar'].indexOf(b.type) >= 0 && st.answers[keyOf(b)] != null) keep[keyOf(b)] = st.answers[keyOf(b)]; });
      try{ if(st.i > 0) localStorage.setItem(resumeKey, JSON.stringify({i:st.i, hist:st.hist, answers:keep, ts:Date.now()})); }catch(e){}
    }, 300);
  }
  if(resumeOn){ try{ var rsv = JSON.parse(localStorage.getItem(resumeKey) || 'null'); if(rsv && rsv.i > 0 && pages[rsv.i] && !FP.loaderOf(pages[rsv.i]) && !FP.isEnd(f, rsv.i) && Date.now() - rsv.ts < 14 * 864e5) st.resume = rsv; }catch(e){} }

  function refreshSums(){
    dockSync();
    root.querySelectorAll('[data-sum]').forEach(function(el){
      var b = blockById(el.getAttribute('data-sum')); if(!b) return;
      var ob = el.querySelector('[data-tot]'), from = ob ? +(ob.getAttribute('data-shown') || ob.getAttribute('data-tot')) : null;
      var tmp = document.createElement('div'); tmp.innerHTML = FP.renderBlock(b, {f:f, answers:shown()});
      var n = tmp.querySelector('[data-sum]'); if(n){ el.replaceWith(n); if(from != null) countTo(n.querySelector('[data-tot]'), from); }
    });
  }
  /* ===== Konfigurator-Leiste: bleibt beim Seitenwechsel stehen, nur ihr Button wechselt ===== */
  /* Szene über den Seitenwechsel mitnehmen: dieselbe Leinwand zieht auf die neue Seite um und gleitet von dort weiter */
  function sceneKeep(){
    var el = root.querySelector('[data-sc]'), sky = root.querySelector('[data-scsky]'); if(!el || !sky || opts.still){ return; }
    var o = FP.scState(f, st.i, shown()), first = !st.sc;
    if(first) st.sc = FP.scene(sky, el, f);
    else {
      var chip = el.querySelector('.sc-chip'), oc = st.sc.el.querySelector('.sc-chip'); if(oc) oc.remove(); if(chip) st.sc.el.appendChild(chip);
      sky.replaceWith(st.sc.sky); el.replaceWith(st.sc.el); void st.sc.el.offsetWidth;
    }
    st.sc.set(o, first); sceneTop(o);
  }
  /* Statusleiste am Handy in der Himmelsfarbe, nur auf der eigenen Funnel-Seite */
  function sceneTop(o){ var m = document.documentElement.classList.contains('tt-live') && document.querySelector('meta[name=theme-color]:not([id])'); var c = FP.scTop(o); if(m && c) m.content = c; }
  function sceneSync(){
    if(!st.sc || !st.sc.el.isConnected || !FP.scOn(f, st.i)) return;
    var o = FP.scState(f, st.i, shown()), w = st.sc.get(); if(w && JSON.stringify(w) === JSON.stringify(o)) return;
    var n = st.sc.el.querySelector('[data-scn]'); if(n && n.textContent !== String(o.q != null ? o.q : o.p)){ n.textContent = o.q != null ? o.q : o.p; if(n.animate && !fxRM()) n.animate([{transform:'translateY(5px)', opacity:.35}, {transform:'none', opacity:1}], {duration:180, easing:'cubic-bezier(.23,1,.32,1)'}); fxBuzz(6); }
    st.sc.set(o); sceneTop(o);
  }
  function dockEl(){ return root.querySelector('[data-dock]'); }
  function dockNow(){ return FP.dockModel(f, st.answers, st.hist, st.i); }
  function dockKeep(old, stay){
    var d = dockEl(); if(!d){ st.dkTot = null; return; }
    if(!old){ if(!stay && !opts.still && st.hist.length) d.classList.add('enter'); st.dkTot = dockNow().total; return; }
    var a = old.querySelector('.dk-a'), na = d.querySelector('.dk-a'), same = a.textContent === na.textContent;
    a.innerHTML = ''; while(na.firstChild) a.appendChild(na.firstChild);
    ['tall','nob'].forEach(function(c){ old.classList.toggle(c, d.classList.contains(c)); }); old.classList.remove('enter');
    d.replaceWith(old); if(!stay && old.classList.contains('open')) FP.dockSet(old, false);
    if(!same && a.animate && a.firstChild) a.animate([{opacity:0}, {opacity:1}], {duration:200, easing:'ease'});
    if(!st.dkFly) dockShow(old);
  }
  function dockShow(d, pop){ var m = dockNow(), diff = m.total - (st.dkTot == null ? m.total : st.dkTot); st.dkTot = m.total; FP.dockFill(d, m, pop); if(d.classList.contains('open')) d.style.setProperty('--h', d.querySelector('.dk-i').offsetHeight + 'px'); if(pop && diff && m.each) dockPlus(d, FP.dockSign(diff, m.cur)); }
  function dockPlus(d, t){ var p = d.querySelector('.dk-plus'); p.textContent = t; if(!p.animate) return; p.getAnimations().forEach(function(a){ a.cancel(); }); var y = fxRM() ? 'none' : 'translateY(8px) scale(.95)'; p.animate([{opacity:0, transform:y}, {opacity:1, transform:'none', offset:.14}, {opacity:1, transform:'none', offset:.82}, {opacity:0, transform:'none'}], {duration:1500, easing:'cubic-bezier(.23,1,.32,1)'}); }
  function dockSync(){
    var d = dockEl(), s = st.dkSrc; st.dkSrc = null; if(!d) return;
    if(!s || opts.still){ if(!st.dkFly) dockShow(d); return; }
    var on = [].concat(st.answers[keyOf(s.b)] || []).indexOf(s.oid) >= 0, o = (s.b.props.options || []).filter(function(x){ return x.id === s.oid; })[0], im = s.el.querySelector('.im') || s.el;
    if(!on || !o || !o.img || fxRM() || !d.animate){ dockShow(d, s.b.id); return; }
    /* Das gewählte Bild fliegt in die Leiste; Preis und Anzahl ziehen nach, sobald es ankommt */
    var z = FP.zoomOf(d), dr = d.getBoundingClientRect(), r = im.getBoundingClientRect(), stk = d.querySelector('.dk-st');
    var slot = [].filter.call(stk.children, function(x){ return x.getAttribute('data-b') === s.b.id; })[0];
    if(!slot){ slot = document.createElement('span'); slot.className = 'dk-s new'; slot.setAttribute('data-b', s.b.id); stk.appendChild(slot); }
    var t = slot.getBoundingClientRect(), size = 34, tx = ((slot.classList.contains('new') ? t.left + (stk.children.length > 1 ? 4 : 17) * z : t.left + t.width / 2) - dr.left) / z, ty = (t.top + t.height / 2 - dr.top) / z;
    var g = document.createElement('span'), bi = im.style.backgroundImage || 'url("' + FP.io(o.img, 256) + '")', w = r.width / z, h = r.height / z, x = (r.left - dr.left) / z, y = (r.top - dr.top) / z;
    g.className = 'dk-fly'; g.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px'; g.style.backgroundImage = bi; d.appendChild(g);
    var dx = tx - x - w / 2, dy = ty - y - h / 2, k1 = size / Math.min(w, h), done = false; st.dkFly = (st.dkFly || 0) + 1;
    var end = function(){ if(done) return; done = true; g.remove(); st.dkFly--; if(d.isConnected) dockShow(d, s.b.id); };
    g.animate([{transform:'none', opacity:1}, {transform:'translate(' + dx * .3 + 'px,' + dy * .45 + 'px) scale(' + (.45 + k1 * .5) + ')', opacity:1, offset:.5}, {transform:'translate(' + dx + 'px,' + dy + 'px) scale(' + k1 + ')', opacity:.9}], {duration:460, easing:'cubic-bezier(.45,.05,.25,1)', fill:'forwards'}).onfinish = end;
    setTimeout(end, 620);
  }
  /* Zeile antippen: zurück zu dieser Frage. „Weiter“ führt danach direkt wieder hierher. */
  function dockGo(j){
    var p = st.hist.indexOf(j), d = dockEl(); if(p < 0 || st.busy) return; clearTimeout(timer);
    if(d) FP.dockSet(d, false);
    if(!st.dkRet) st.dkRet = {i:st.i, hist:st.hist.slice()};
    var n = st.hist.length - p;
    if(opts.history && history.state && history.state.fpD === st.hist.length){ history.go(-n); return; } /* popstate räumt den Verlauf auf */
    st.hist = st.hist.slice(0, p);
    st.i = j; st.dir = 'back'; st.errors = {}; emit('page', {pageId:pages[j].id, index:j}); render(); var sc = scroller(); if(sc && !opts.inline) sc.scrollTop = 0;
  }
  /* Ziehen: folgt dem Finger 1:1, am Ende entscheidet der Schwung */
  root.addEventListener('pointerdown', function(e){
    var d = !opts.edit && e.button <= 0 && e.target.closest('[data-dock]'); st.dkMoved = false; if(!d || !e.target.closest('.dk-g,.dk-m')) return;
    var hd = e.target.closest('.dk-g,.dk-m'), z = FP.zoomOf(d), y0 = e.clientY, o0 = d.classList.contains('open') ? 1 : 0, o = o0, ly = y0, lt = e.timeStamp, v = 0, H = 1;
    var mv = function(ev){
      if(ev.pointerId !== e.pointerId) return; var dy = (y0 - ev.clientY) / z;
      if(!st.dkMoved){ if(Math.abs(dy) < 6) return; st.dkMoved = true; if(!o0){ FP.dockSet(d, true); } H = Math.min(d.querySelector('.dk-i').offsetHeight, parseFloat(d.style.getPropertyValue('--dkm')) || 1e4); d.classList.add('drag'); try{ hd.setPointerCapture(e.pointerId); }catch(x){} }
      if(ev.timeStamp > lt) v = (ly - ev.clientY) / z / (ev.timeStamp - lt); ly = ev.clientY; lt = ev.timeStamp;
      o = o0 + dy / H; if(o > 1) o = 1 + (o - 1) * .12; FP.dockO(d, Math.max(0, o));
    };
    var up = function(ev){ if(ev.pointerId !== e.pointerId) return; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      if(st.dkMoved){ FP.dockSet(d, Math.abs(v) > .25 ? v > 0 : o > .5); setTimeout(function(){ st.dkMoved = false; }, 40); } };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  });
  root.addEventListener('keydown', function(e){ var d = e.key === 'Escape' && dockEl(); if(d && d.classList.contains('open')){ e.stopPropagation(); FP.dockSet(d, false); d.querySelector('.dk-m').focus(); } });

  /* Preis zählt weich zum neuen Wert, statt hart zu springen (ease-out, 450 ms; bei reduzierter Bewegung sofort) */
  function countTo(el, from){
    if(!el) return; var to = +el.getAttribute('data-tot'), pre = el.getAttribute('data-pre') || '';
    if(from === to || !isFinite(from) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var t0 = performance.now(), dur = Math.min(700, 380 + Math.abs(to - from) / 40);
    el.classList.add('fp-ticking');
    (function step(now){
      if(!el.isConnected) return;
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = from + (to - from) * e;
      el.setAttribute('data-shown', v); el.textContent = pre + FP.priceText(f, k < 1 ? Math.round(v) : to);
      if(k < 1) requestAnimationFrame(step); else { el.removeAttribute('data-shown'); el.classList.remove('fp-ticking'); }
    })(t0);
  }

  /* Schiebe-Regler: Knopf 1:1 mit dem Finger ziehen, ab 82 % (oder schnellem Wisch ab 40 %) entsperren, sonst zurückfedern */
  var slid = false, onActRef = null;
  function slideDone(sl){
    var b = blockById(sl.getAttribute('data-sl')); if(!b || sl.classList.contains('done')) return;
    var p = b.props, a = p.action || 'next', k = sl.querySelector('.slk');
    if((a === 'submit' || a === 'next' || a === 'page') && !validate()){ slideBack(sl); render(true); fxShake(); var e2 = root.querySelector('.fp-err'); if(e2 && e2.scrollIntoView) e2.scrollIntoView({block:'center',behavior:'smooth'}); return; }
    var max = sl.clientWidth - k.offsetWidth - k.offsetLeft * 2, an = p.slideAnim || 'fill', rm = fxRM();
    k.style.transform = 'translateX(' + max + 'px)'; sl.style.setProperty('--sp', 1);
    if(an === 'pill'){ var lb = sl.querySelector('.sld b'); sl.style.setProperty('--cw', Math.min(sl.clientWidth, lb.offsetWidth + 22 + 8 + 52) + 'px'); }
    sl.classList.remove('drag'); sl.classList.add('done'); fxBuzz(12);
    if(!rm && an === 'confetti') setTimeout(function(){ var kr = k.getBoundingClientRect(); FP.fxHit(sl, {k:'confetti'}, {clientX:kr.left + kr.width / 2, clientY:kr.top + kr.height / 2}); }, 200);
    if(!rm && an === 'glow') setTimeout(function(){ FP.fxHit(sl, {k:'shine'}); }, 220);
    setTimeout(function(){ if(!sl.isConnected || !onActRef) return; slid = true; onActRef({target:sl, preventDefault:function(){}}, sl.querySelector('[data-act]')); slid = false; }, rm ? 500 : an === 'pill' ? 1100 : 950);
  }
  function slideBack(sl){ var k = sl.querySelector('.slk'); sl.classList.remove('drag'); if(k) k.style.transform = ''; sl.style.setProperty('--sp', 0); }
  root.addEventListener('pointerdown', function(e){
    var k = e.target.closest('.fp-sl .slk'), mouse = e.pointerType === 'mouse';
    /* Maus: ein Klick irgendwo auf den Regler reicht (am Desktop sucht niemand das Ziehen) */
    if(!k && mouse && !opts.edit && e.button === 0){ var st0 = e.target.closest('.fp-sl'); if(st0 && !st0.classList.contains('done') && !st0.classList.contains('is-ed')){ e.preventDefault(); slideDone(st0); } return; }
    if(!k || opts.edit || e.button > 0) return;
    var sl = k.closest('.fp-sl'); if(sl.classList.contains('done')) return;
    e.preventDefault(); try{ k.setPointerCapture(e.pointerId); }catch(x){}
    sl.classList.add('touched', 'drag');
    var max = sl.clientWidth - k.offsetWidth - k.offsetLeft * 2, x0 = e.clientX, dx = 0, hist = [[e.clientX, performance.now()]], z = FP.zoomOf(sl);
    var mv = function(ev){ var raw = (ev.clientX - x0) / z; dx = raw < 0 ? 0 : raw > max ? max + (raw - max) * .15 : raw; dx = Math.min(dx, max + 12); k.style.transform = 'translateX(' + dx + 'px)'; sl.style.setProperty('--sp', Math.min(1, dx / max).toFixed(3)); hist.push([ev.clientX, performance.now()]); if(hist.length > 5) hist.shift(); };
    var up = function(){
      k.removeEventListener('pointermove', mv); k.removeEventListener('pointerup', up); k.removeEventListener('pointercancel', up);
      var h0 = hist[0], h1 = hist[hist.length - 1], v = h1[1] > h0[1] ? (h1[0] - h0[0]) / (h1[1] - h0[1]) : 0, pr = dx / max;
      if(pr > .82 || (v > .6 && pr > .4) || (mouse && dx < 4)) slideDone(sl);
      else { slideBack(sl); if(dx < 4){ sl.classList.remove('nudge'); void sl.offsetWidth; sl.classList.add('nudge'); } }
    };
    k.addEventListener('pointermove', mv); k.addEventListener('pointerup', up); k.addEventListener('pointercancel', up);
  });
  /* Tastatur: Enter oder Leertaste auf dem Knopf entsperrt direkt */
  root.addEventListener('click', function(e){ var k = e.target.closest('.fp-sl .slk'); if(k && e.detail === 0 && !opts.edit) slideDone(k.closest('.fp-sl')); });
  root.addEventListener('click', onActRef = function onAct(e, elx){
    if(!elx && e.target.closest('a[href]')) return;
    var el = elx || e.target.closest('[data-act]'); if(!el || !root.contains(el)) return;
    var act = el.getAttribute('data-act'), b = blockById(el.getAttribute('data-bid'));
    if(act === 'consent') return; /* eigener Handler unten */
    if(act === 'vidload'){ e.preventDefault(); var vf = document.createElement('iframe'); vf.src = el.getAttribute('data-src'); vf.allow = 'autoplay; fullscreen; picture-in-picture'; vf.allowFullscreen = true; var vb = el.parentNode; vb.innerHTML = ''; vb.appendChild(vf); return; }
    if(act === 'cb' && e.target.closest('a')) return; /* Link in der Einwilligung öffnet sich, ohne das Häkchen zu setzen */
    if(!b && ['next','back','logo','fab','resume','fresh','dkt','dkx','dkgo','slp'].indexOf(act) < 0 && !(DLG && act.charAt(0) === 'd')) return; /* Element gehört nicht (mehr) zu diesem Funnel */
    if(act !== 'sigclr') e.preventDefault();
    if((act === 'next' || act === 'btn') && !elx && !slid && !st.busy){
      var tcb = tapOf(act === 'btn' ? b : null, true), ba = act === 'btn' ? (b.props.action || 'next') : 'next';
      if(tcb && !(ba === 'submit' && FX.fxSubmit)){
        FP.fxHit(el, tcb, e);
        if(ba === 'next' || ba === 'page' || ba === 'submit'){ if(st.tapGo) return; st.tapGo = true; setTimeout(function(){ st.tapGo = false; if(el.isConnected) onAct(e, el); }, Math.min(FP.tapWait(tcb), 420)); return; }
      }
    }
    if(DLG && dlgAct(act, el, b, e)) return;
    if(act === 'next') go();
    else if(act === 'back') back();
    else if(act === 'mark'){ var mr = root.querySelector('input[type=range][data-bid="'+el.getAttribute('data-bid')+'"]'); if(mr){ mr.value = el.getAttribute('data-v'); mr.dispatchEvent(new Event('input', {bubbles:true})); } }
    else if(act === 'logo') toStart();
    else if(act === 'dkt' || act === 'dkx'){ if(st.dkMoved) return; var dkd = el.closest('[data-dock]'); FP.dockSet(dkd, act === 'dkt' && !dkd.classList.contains('open')); }
    else if(act === 'dkgo') dockGo(+el.getAttribute('data-i'));
    else if(act === 'fab'){ var fb = el.closest('[data-fab]'), op = !fb.classList.contains('open'); fb.classList.toggle('open', op); el.setAttribute('aria-expanded', op); }
    else if((act === 'resume' || act === 'fresh') && !el.__rsGo && rsOut(function(){ el.__rsGo = 1; el.click(); })){}
    else if(act === 'resume' && st.resume){ var rs = st.resume; st.resume = null; Object.assign(st.answers, rs.answers || {}); st.hist = (rs.hist || []).filter(function(x){ return pages[x]; }); st.i = rs.i; st.started = true; st.dir = 'fwd'; emit('page', {pageId:pages[st.i].id, index:st.i}); render(); }
    else if(act === 'fresh'){ st.resume = null; try{ localStorage.removeItem(resumeKey); }catch(x){} render(true); }
    else if(act === 'cvb'){
      /* Titelbild-Buttons: weiter, zu einer Seite oder Link */
      var cp = b.props, ck = el.getAttribute('data-k') || 'b1', ca = cp[ck + 'Act'] || 'next';
      if(ca === 'url' && cp[ck + 'Url']){ emit('click', {pageId:(pages[st.i] || {}).id, label:String(cp[ck] || '').slice(0, 80), url:String(cp[ck + 'Url']).slice(0, 300)}); if(opts.onUrl) opts.onUrl(cp[ck + 'Url']); else window.location.href = cp[ck + 'Url']; }
      else if(ca === 'page' && cp[ck + 'Page']) go(cp[ck + 'Page']);
      else go();
    }
    else if(act === 'btn'){
      var p = b.props, a = p.action || 'next';
      if(a === 'url' || a === 'wa') emit('click', {pageId:(pages[st.i] || {}).id, label:FP.stripInk(p.label || '').replace(/\*\*|==|__/g, '').slice(0, 80), url:a === 'wa' ? 'WhatsApp' : String(p.url || '').slice(0, 300)});
      if(a === 'url'){ if(opts.onUrl) opts.onUrl(p.url); else window.location.href = p.url; }
      else if(a === 'wa'){ var wu = FP.waUrl(p.waNumber, FP.interp(p.waText || '', f, st.answers || {})); if(wu) window.open(wu, '_blank', 'noopener'); }
      else if(a === 'submit'){ if(st.busy) return; if(!validate()){ render(true); fxShake(); var e2 = root.querySelector('.fp-err'); if(e2 && e2.scrollIntoView) e2.scrollIntoView({block:'center',behavior:'smooth'}); return; }
        /* Absenden: Lead sofort speichern, Button zeigt kurz Laden und Haken, dann weiter */
        submit(); st.busy = true;
        if(slid){ st.busy = false; go(p.target || null, true); return; }
        if(FX.fxSubmit && !opts.still){
          var fpEl = root.querySelector('.fp'), fcs = fpEl ? getComputedStyle(fpEl) : null, fvars = fcs ? ['--p','--pt','--ff'].map(function(k2){ var vv = fcs.getPropertyValue(k2).trim(); return vv ? k2 + ':' + vv + ';' : ''; }).join('') : '';
          FP.fxSent(el, opts.inline ? null : (opts.scrollEl || document.body), !!opts.scrollEl, fvars, function(){ st.busy = false; go(p.target || null, true); }, !!opts.inline);
          return;
        }
        el.classList.add('busy'); el.setAttribute('aria-busy', 'true');
        setTimeout(function(){ el.classList.remove('busy'); el.classList.add('ok'); }, 380);
        setTimeout(function(){ st.busy = false; go(p.target || null, true); }, 820); }
      else if(a === 'page') go(p.target);
      else go();
    }
    else if(act === 'opt'){
      var oid = el.getAttribute('data-oid'), k = keyOf(b); st.dkSrc = {el:el, b:b, oid:oid};
      if(b.props.multi){
        var arr = [].concat(st.answers[k] || []), ix = arr.indexOf(oid);
        if(ix >= 0) arr.splice(ix,1); else { if(b.props.maxSelect && arr.length >= +b.props.maxSelect) arr.shift(); arr.push(oid); }
        setAns(b, arr); markSelection(b); if(FX.fxMicro) fxTap(el, e, b); if(el.classList.contains('sel')) FP.fxHit(el, tapOf(b), e);
      } else {
        var tc0 = tapOf(b); setAns(b, oid); markSelection(b); if(FX.fxMicro) fxTap(el, e, b); FP.fxHit(el, tc0, e);
        if(b.props.autoNext){ clearTimeout(timer); timer = setTimeout(function(){ go(); }, Math.max(FP.scOn(f, st.i) && !fxRM() ? +pages[st.i].hold || 260 : 260, FP.tapWait(tc0))); } /* hold: die Szene zeigt erst die Wirkung der Antwort */
      }
    }
    else if(act === 'rate'){ setAns(b, +el.getAttribute('data-v')); markSelection(b); if(FX.fxMicro) fxRate(el, b); var tc1 = tapOf(b); if(tc1 && !FP.TAP_RATE[tc1.k]) tc1 = null; FP.fxHit(el, tc1, e); if(b.props.autoNext){ clearTimeout(timer); timer = setTimeout(function(){ go(); }, Math.max(300, FP.tapWait(tc1)));} }
    else if(act === 'los'){
      if(st.losBusy) return; var lp = b.props, lres = losDraw(b);
      st.losBusy = true;
      var box = el.closest('.fp-los'), rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      box.classList.add('picked', lres.r === 'w' ? 'won' : 'lost'); el.classList.add('chosen');
      el.style.setProperty('--dx', ((box.getBoundingClientRect().left - el.getBoundingClientRect().left) / FP.zoomOf(box) + (box.offsetWidth - el.offsetWidth) / 2) + 'px');
      if(navigator.vibrate && !rm) try{ navigator.vibrate(lres.r === 'w' ? [20, 60, 30] : 12); }catch(x){}
      setTimeout(function(){ st.losBusy = false; go((lres.r === 'w' ? lp.winPage : lp.losePage) || null, true); }, rm ? 1300 : 2300);
    }
    else if(act === 'rub'){ var rbx = root.querySelector('[data-rub="'+b.id+'"]'); if(rbx) rubEnd(rbx, b); }
    else if(act === 'sw'){ var swc = root.querySelector('[data-sw="'+b.id+'"] .sw-c:not(.out)'); if(swc) swGo(swc, b, el.getAttribute('data-v') === '1', 0); }
    else if(act === 'swun') swUndo(b);
    else if(act === 'swre'){ st.sw[b.id] = []; setAns(b, []); swPaint(b, true); }
    else if(act === 'slp') slStep(el.closest('[data-slw]').querySelector('[data-sltr]'), +el.getAttribute('data-v'));
    else if(act === 'slgo'){ var sli = (b.props.items || [])[+el.getAttribute('data-i')] || {}; go(sli.goto || null); }
    else if(act === 'copycode'){ var ctext = el.getAttribute('data-code'), cok = el.querySelector('[data-cpok]'); try{ navigator.clipboard.writeText(ctext); }catch(x){} if(cok){ cok.textContent = 'Kopiert'; el.classList.add('ok'); setTimeout(function(){ cok.textContent = 'Kopieren'; el.classList.remove('ok'); }, 1600); } }
    else if(act === 'tl'){
      var tli = el.closest('li'), tlo = !tli.classList.contains('open');
      [].forEach.call(tli.parentNode.children, function(x){ var y = x === tli && tlo, tb = x.querySelector('.tb'); if(!tb) return; x.classList.toggle('open', y); tb.setAttribute('aria-expanded', y); x.querySelector('.tw').toggleAttribute('inert', !y); });
      FP.tlOpen[b.id] = tlo ? +el.getAttribute('data-v') : -1;
    }
    else if(act === 'fold'){
      var fw = el.closest('.fp-fold'), fop = !fw.classList.contains('open'), fk = keyOf(b), fin = fw.querySelector('.fp-in');
      FP.foldOpen[b.id] = fop;
      if(fop){ if(FP.foldKeep[b.id]){ if(fin) fin.value = FP.foldKeep[b.id]; setAns(b, FP.foldKeep[b.id]); } }
      else { FP.foldKeep[b.id] = st.answers[fk] || ''; if(fin){ fin.value = ''; fin.blur(); } setAns(b, ''); delete st.answers[fk]; var fbw = el.closest('.fp-b'), fem = fbw.querySelector('.fp-errmsg'); fbw.classList.remove('fp-err'); if(fem) fem.remove(); }
      FP.foldSet(fw, fop, true);
      if(fop && fin && FX.fxInputs) fxValid(fin, b);
    }
    else if(act === 'cb'){ setAns(b, !st.answers[keyOf(b)]); markSelection(b); var cbe = root.querySelector('.fp-cb[data-bid="'+b.id+'"]'); if(cbe){ cbe.setAttribute('aria-checked', !!st.answers[keyOf(b)]); var tc2 = st.answers[keyOf(b)] && tapOf(b); if(tc2) FP.fxHit(cbe, tc2, e, cbe.querySelector('.box')); if(FX.fxMicro && !tc2 && st.answers[keyOf(b)]){ var cbx = cbe.querySelector('.box'); if(cbx){ cbx.classList.remove('fx-pop'); void cbx.offsetWidth; cbx.classList.add('fx-pop'); } fxBuzz(8); } } }
    else if(act === 'zoom'){ e.stopPropagation(); lightbox(b, el.getAttribute('data-oid')); }
    else if(act === 'day'){ var cv = st.answers[keyOf(b)] || {}, nd = el.getAttribute('data-v'); if(cv.date !== nd) FP.calAnim[b.id] = 'd'; FP.calView[b.id] = nd.slice(0, 7); setAns(b, b.props.calStyle === 'strip' ? {date:nd, time:cv.time} : {date:nd}); render(true); }
    else if(act === 'slot'){ var cv2 = st.answers[keyOf(b)] || {}; if(!cv2.date) return; setAns(b, {date:cv2.date, time:el.getAttribute('data-v')}); render(true); }
    else if(act === 'calnav'){ var cur = FP.calView[b.id] || ((st.answers[keyOf(b)] || {}).date || FP.calDays(b.props)[0] || '').slice(0, 7), dir = +el.getAttribute('data-v'); if(!cur) return; var dt = new Date(+cur.slice(0, 4), +cur.slice(5, 7) - 1 + dir, 1, 12); FP.calView[b.id] = dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0'); FP.calAnim[b.id] = dir > 0 ? 'n' : 'p'; render(true); }
    else if(act === 'sigclr'){ e.preventDefault(); delete st.answers[keyOf(b)]; render(true); }
  });

  /* Lightbox für Bildkarten: großes Bild, Wischen/Pfeile zwischen den Antworten, direkt auswählen */
  function lightbox(b, oid){
    var opts2 = (b.props.options || []).filter(function(o){ return o.img; }), i = Math.max(0, opts2.map(function(o){ return o.id; }).indexOf(oid)), cur2 = (f.settings || {}).currency;
    var old = root.querySelector('.fp-lb'); if(old) old.remove();
    var lb = document.createElement('div'); lb.className = 'fp-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
    var draw = function(dir){
      var o = opts2[i], sel = [].concat(st.answers[keyOf(b)] == null ? [] : st.answers[keyOf(b)]).indexOf(o.id) >= 0;
      var price = b.props.showPrices && (+o.price || +o.unitPrice) ? '<span class="pr">'+(+o.price ? '+ '+FP.money(o.price, cur2) : FP.money(o.unitPrice, cur2)+(o.unitLabel?' / '+esc(o.unitLabel):''))+'</span>' : '';
      lb.innerHTML = '<div class="lbbg" data-lb="close"></div><div class="lbc"><button type="button" class="lbx" data-lb="close" aria-label="Schließen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
        + '<div class="lbi'+(dir ? ' in-'+dir : '')+'"><img src="'+esc(FP.io(o.img, 1200))+'" alt="'+esc(o.label)+'"></div>'
        + '<div class="lbt"><div><b>'+esc(o.label)+'</b>'+(o.sub ? '<span>'+esc(o.sub)+'</span>' : '')+price+'</div><button type="button" class="lbs'+(sel ? ' on' : '')+'" data-lb="sel">'+(sel ? IC.check+'Ausgewählt' : 'Auswählen')+'</button></div>'
        + (opts2.length > 1 ? '<button type="button" class="lbn p" data-lb="prev" aria-label="Vorheriges Bild">'+IC.back+'</button><button type="button" class="lbn n" data-lb="next" aria-label="Nächstes Bild">'+IC.back+'</button><div class="lbd">'+(i+1)+' / '+opts2.length+'</div>' : '')
        + '</div>';
    };
    var step = function(d){ if(opts2.length < 2) return; i = (i + d + opts2.length) % opts2.length; draw(d > 0 ? 'n' : 'p'); };
    var close = function(){ lb.classList.add('out'); document.removeEventListener('keydown', key, true); setTimeout(function(){ lb.remove(); }, 180); };
    var key = function(e){ if(e.key === 'Escape'){ e.preventDefault(); close(); } else if(e.key === 'ArrowRight'){ step(1); } else if(e.key === 'ArrowLeft'){ step(-1); } };
    lb.addEventListener('click', function(e){
      var a = e.target.closest('[data-lb]'); if(!a) return; e.stopPropagation(); var k = a.getAttribute('data-lb');
      if(k === 'close') close(); else if(k === 'prev') step(-1); else if(k === 'next') step(1);
      else if(k === 'sel'){ var ob = root.querySelector('[data-act="opt"][data-bid="'+b.id+'"][data-oid="'+opts2[i].id+'"]'); close(); if(ob && !ob.classList.contains('sel')) ob.click(); }
    });
    var sx = null; lb.addEventListener('touchstart', function(e){ sx = e.touches[0].clientX; }, {passive:true});
    lb.addEventListener('touchend', function(e){ if(sx == null) return; var dx = e.changedTouches[0].clientX - sx; if(Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); sx = null; });
    document.addEventListener('keydown', key, true);
    draw(); (root.querySelector('.fp') || root).appendChild(lb); /* innerhalb von .fp, damit Farben und Schriften des Funnels gelten */ var bx = lb.querySelector('.lbs'); if(bx) bx.focus({preventScroll:true});
  }
  root.addEventListener('focusin', function(e){ var t3 = e.target; if(t3 && t3.classList && t3.classList.contains('fp-in') && t3.getAttribute('data-bid')) ux('f:' + t3.getAttribute('data-bid')); });
  root.addEventListener('keydown', function(e){ var t2 = e.target; if((e.key === 'Enter' || e.key === ' ') && t2.getAttribute && (t2.getAttribute('data-act') === 'cb' || t2.getAttribute('data-act') === 'zoom')){ e.preventDefault(); t2.click(); } });
  /* Klicks auf Links im Funnel (Text-Links, Social-Icons, Kontakt-Knopf) für die Auswertung */
  root.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href]'); if(!a || !root.contains(a)) return;
    var href = a.getAttribute('href') || ''; if(href.charAt(0) === '#') return;
    emit('click', {pageId:(pages[st.i] || {}).id, label:(a.getAttribute('aria-label') || a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80), url:/wa\.me|whatsapp/.test(href) ? 'WhatsApp' : href.slice(0, 300)});
  });
  /* Weitermachen-Banner: erst ausfahren lassen, dann handeln; nach oben wischen blendet es aus */
  function rsOut(then){
    var bn = root.querySelector('.fp-resume'); if(!bn || bn.classList.contains('out')) return false;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    bn.style.transform = ''; bn.classList.add('out'); setTimeout(then, reduce ? 0 : 200); return true;
  }
  root.addEventListener('pointerdown', function(e){
    var bn = e.target.closest('[data-rsw]'); if(!bn || e.target.closest('button') || bn.classList.contains('out')) return;
    var y0 = e.clientY, t0 = Date.now(), dy = 0, id = e.pointerId;
    bn.style.transition = 'none';
    var mv = function(ev){ if(ev.pointerId !== id) return; dy = ev.clientY - y0; bn.style.transform = 'translateY(' + (dy < 0 ? dy : dy * 0.25) + 'px)'; };
    var up = function(ev){ if(ev.pointerId !== id) return; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      bn.style.transition = ''; var v = -dy / Math.max(1, Date.now() - t0);
      if(dy < -40 || v > 0.11){ st.resume = null; bn.style.transform = ''; bn.classList.add('out'); setTimeout(function(){ if(bn.parentNode) bn.remove(); }, 220); } else bn.style.transform = ''; };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  });
  root.addEventListener('click', function(e){ var o = root.querySelector('[data-fab].open'); if(o && !o.contains(e.target)){ o.classList.remove('open'); var ob = o.querySelector('[data-act="fab"]'); if(ob) ob.setAttribute('aria-expanded', 'false'); } }, true);
  root.addEventListener('change', function(e){
    var el = e.target; if(!el || el.type !== 'range') return;
    var b = blockById(el.getAttribute('data-bid')); if(!b || b.type !== 'rating' || !b.props.autoNext) return;
    clearTimeout(timer); timer = setTimeout(function(){ go(); }, 450);
  });
  /* E-Mail-Hinweis nach dem Verlassen des Feldes: Tippfehler-Vorschlag oder „kein Mailserver“. Nie ein Fehler, nie blockiert */
  var mailHint = function(el, html){ var w = el.closest('.fp-b'); if(!w) return; var o = w.querySelector('.fp-mhint'); if(o) o.remove(); if(!html) return;
    var d = document.createElement('div'); d.className = 'fp-mhint'; d.setAttribute('role', 'status'); d.innerHTML = html; (el.closest('.fp-iw') || el).insertAdjacentElement('afterend', d); };
  root.addEventListener('focusout', function(e){
    var el = e.target; if(!el || el.type !== 'email' || !el.getAttribute('data-key')) return;
    var v = String(el.value || '').trim(); if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){ mailHint(el, ''); return; }
    var fix = FP.mailFix(v);
    if(fix){ mailHint(el, ((f.settings||{}).address === 'sie' ? 'Meinten Sie ' : 'Meintest du ') + '<button type="button" class="fp-mfix" data-mfix="'+esc(fix)+'">'+esc(fix)+'</button>?'); return; }
    mailHint(el, '');
    if(opts && opts.mailCheck) opts.mailCheck(v.split('@')[1]).then(function(r){ if(r === 0 && String(el.value || '').trim() === v) mailHint(el, (f.settings||{}).address === 'sie' ? 'Diese Adresse scheint keine E-Mails zu empfangen. Bitte prüfen Sie sie kurz.' : 'Diese Adresse scheint keine E-Mails zu empfangen. Bitte prüf sie kurz.'); });
  });
  root.addEventListener('click', function(e){
    var bt = e.target.closest && e.target.closest('[data-mfix]'); if(!bt) return;
    var w = bt.closest('.fp-b'), inp = w && w.querySelector('input[type=email]'); if(!inp) return;
    inp.value = bt.getAttribute('data-mfix'); inp.dispatchEvent(new Event('input', {bubbles:true})); mailHint(inp, '');
  });
  root.addEventListener('input', function(e){
    var el = e.target, k = el.getAttribute && el.getAttribute('data-key'); if(!k) return;
    if(el.type === 'email'){ var mh = el.closest('.fp-b') && el.closest('.fp-b').querySelector('.fp-mhint'); if(mh) mh.remove(); }
    var b = blockById(el.getAttribute('data-bid')); if(!b) return;
    if(el.type === 'range' && b && b.type === 'rating'){
      var rv0 = +el.value, rmx = FP.rateMax(b.props); setAns(b, rv0);
      el.style.setProperty('--fill', (rmx > 1 ? (rv0 - 1) / (rmx - 1) * 100 : 0) + '%');
      var fc = root.querySelector('[data-face="'+b.id+'"]'); if(fc){ var nf = FP.faceFor(b.props, rv0); if(fc.textContent !== nf){ fc.textContent = nf; fc.classList.remove('pop'); void fc.offsetWidth; fc.classList.add('pop'); } fc.classList.remove('idle'); }
      var rvv = root.querySelector('[data-rv="'+b.id+'"]'); if(rvv) rvv.textContent = rv0;
      var hn = el.parentNode.querySelector('.fp-hint-c'); if(hn) hn.remove();
      var er = el.closest('.fp-b'); if(er && er.classList.contains('fp-err')){ er.classList.remove('fp-err'); var em = er.querySelector('.fp-errmsg'); if(em) em.remove(); }
      return;
    }
    if(el.type === 'range'){
      var v = +el.value; st.answers[k] = v;
      var pct = ((v - b.props.min) / ((b.props.max - b.props.min)||1)) * 100; el.style.setProperty('--fill', pct+'%');
      var rv = root.querySelector('[data-rv="'+b.id+'"]'); if(rv) rv.textContent = v.toLocaleString('de-DE');
      var mks = root.querySelectorAll('[data-act=mark][data-bid="'+b.id+'"]'), mon = mks.length ? FP.markAt(FP.marks(b.props), v) : -1; [].forEach.call(mks, function(x, i){ x.setAttribute('aria-pressed', i === mon); });
      refreshSums(); sceneSync();
    } else {
      st.answers[k] = el.value;
      if(FX.fxInputs){ var ffd = el.closest('.fx-fl'); if(ffd) ffd.classList.toggle('has', !!el.value); fxValid(el, b); }
      if(FX.fxNext) setTimeout(function(){ fxReady(); }, 0);
      if(st.errors[b.id]){ delete st.errors[b.id]; var w = el.closest('.fp-b'); if(w){ w.classList.remove('fp-err'); var m = w.querySelector('.fp-errmsg'); if(m) m.remove(); } }
      if(b && b.props.isQuantity) refreshSums();
    }
  });

  root.addEventListener('change', function(e){
    var el = e.target; if(!el.getAttribute || !el.getAttribute('data-up')) return;
    var b = blockById(el.getAttribute('data-up')), file = el.files && el.files[0]; if(!file) return;
    /* Veröffentlicht: Datei gleich in den privaten Speicher laden (opts.upload), die Antwort bekommt den Pfad */
    if(opts.upload){
      if(file.size > 10485760){ setAns(b, {name:file.name, size:file.size, type:file.type, fail:true}); render(true); return; }
      var uk = keyOf(b), tok = {}; FP.upTok[b.id] = tok;
      var pr = opts.upload(file).then(function(r){
        var cur = st.answers[uk]; if(FP.upTok[b.id] !== tok || !cur) return;
        delete cur.busy; if(r && r.path) cur.path = r.path; else cur.fail = true;
        var hs = root.querySelector('input[data-up="'+b.id+'"]'), lb = hs && hs.closest('.fp-up'), sp = lb && lb.querySelector('[data-uph]');
        if(sp) sp.textContent = cur.fail ? 'Hochladen fehlgeschlagen. Tippen, um es nochmal zu versuchen' : 'Tippen zum Ersetzen';
      });
      upP[b.id] = pr; pr.then(function(){ if(upP[b.id] === pr) delete upP[b.id]; });
    }
    var busy = !!opts.upload;
    if(/^image\//.test(file.type) && file.size < 6e6){
      var rd = new FileReader();
      rd.onload = function(){
        var img = new Image(); img.onload = function(){
          var c = document.createElement('canvas'), sc = Math.min(1, 1000/Math.max(img.width,img.height)); c.width = img.width*sc; c.height = img.height*sc;
          c.getContext('2d').drawImage(img,0,0,c.width,c.height);
          var nv = {name:file.name, size:file.size, type:file.type, data:c.toDataURL('image/jpeg',.78)}, ov = st.answers[keyOf(b)]; if(ov && ov.name === file.name && ov.path) nv.path = ov.path; else if(busy && upP[b.id]) nv.busy = true; setAns(b, nv); render(true);
        }; img.src = rd.result;
      };
      rd.readAsDataURL(file);
    } else { setAns(b, busy ? {name:file.name, size:file.size, type:file.type, busy:true} : {name:file.name, size:file.size, type:file.type}); render(true); }
  });

  root.addEventListener('keydown', function(e){
    if(DLG){ if(e.key === 'Enter' && e.target.tagName === 'INPUT' && !e.target.classList.contains('dl-in')){ e.preventDefault(); dlgAnswer(); } return; }
    if(e.key === 'Enter' && e.target.tagName === 'INPUT'){ e.preventDefault(); var page = pages[st.i]; var btn = page.blocks.filter(function(b){return b.type==='button';})[0]; if(btn){ var bel = root.querySelector('[data-act="btn"][data-bid="'+btn.id+'"]'); if(bel) bel.click(); } else go(); }
  });

  /* Vorher/Nachher-Regler: waagerecht ziehen bewegt den Regler, senkrecht scrollt die Seite weiter (touch-action: pan-y) */
  function cmpSet(c, pct, anim){ pct = Math.max(0, Math.min(100, pct)); c.classList.toggle('anim', !!anim); c.style.setProperty('--x', pct + '%'); c.setAttribute('aria-valuenow', Math.round(pct)); }
  root.addEventListener('pointerdown', function(e){
    var c = e.target.closest && e.target.closest('[data-cmp]'); if(!c || !root.contains(c) || (e.pointerType === 'mouse' && e.button !== 0)) return;
    var r = c.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, drag = false, moved = false;
    var at = function(ev){ return (ev.clientX - r.left) / r.width * 100; };
    var mv = function(ev){
      if(!drag){ var dx = Math.abs(ev.clientX - sx), dy = Math.abs(ev.clientY - sy); if(dx < 4 && dy < 4) return; moved = true; if(dx <= dy) return end(); drag = true; c.classList.add('drag'); try{ c.setPointerCapture(e.pointerId); }catch(x){} }
      cmpSet(c, at(ev), false);
    };
    var end = function(ev){ c.removeEventListener('pointermove', mv); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', end); c.classList.remove('drag'); };
    var up = function(ev){ if(!moved) cmpSet(c, at(ev), true); end(); };
    c.addEventListener('pointermove', mv); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', end);
  });
  root.addEventListener('keydown', function(e){
    var c = e.target.closest && e.target.closest('[data-cmp]'); if(!c) return;
    var cur = parseFloat(c.style.getPropertyValue('--x')) || 50, step = e.shiftKey ? 20 : 5;
    var nv = e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? cur - step : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? cur + step : e.key === 'Home' ? 0 : e.key === 'End' ? 100 : null;
    if(nv == null) return; e.preventDefault(); cmpSet(c, nv, true);
  });

  /* Ziehung für Lose und Rubbelkarte: Ergebnis festlegen, Code vergeben, Antwort merken */
  function losDraw(b){
    var lp = b.props, lres = null, lkey = 'tt-los:' + (f.id || f.slug || 'f') + ':' + b.id, now = Date.now();
    /* ein Los pro Gerät und Tag (nur im Live-Funnel; in Vorschau und Editor beliebig oft) */
    if(opts.live && lp.once !== false){ try{ var lo = JSON.parse(localStorage.getItem(lkey) || 'null'); if(lo && now - lo.at < 864e5) lres = lo; }catch(x){} }
    if(!lres){
      var win = Math.random() * 100 < Math.max(0, Math.min(100, lp.winRate == null ? 25 : +lp.winRate)), al = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', code = '';
      for(var ci = 0; ci < 4; ci++) code += al[Math.floor(Math.random() * al.length)];
      lres = {r:win ? 'w' : 'l', code:win ? String(lp.prefix || 'GLUECK').toUpperCase() + '-' + code : '', at:now};
      if(opts.live && lp.once !== false){ try{ localStorage.setItem(lkey, JSON.stringify(lres)); }catch(x){} }
    }
    st.answers[keyOf(b)] = lres.r === 'w' ? (lp.winText || 'Gewinn!').replace(/!$/, '') : (lp.loseText || 'Niete');
    if(lres.code) st.answers[lp.codeKey || 'gutscheincode'] = lres.code;
    return lres;
  }

  /* ===== Wisch-Karten: die oberste Karte klebt am Finger, die nächste rückt im selben Maß nach =====
     st.sw[id] = schon gewischte Antworten in Reihenfolge; Favoriten liegen als normale Antwort in st.answers */
  function swCards(w){ return [].slice.call(w.querySelectorAll('.sw-c:not(.out)')); }
  function swPaint(b, anim){
    var w = root.querySelector('[data-sw="'+b.id+'"]'); if(!w) return;
    var tmp = document.createElement('div'), had = w.contains(document.activeElement);
    tmp.innerHTML = FP.swHtml(b, {f:f, sw:st.sw, hist:st.hist, noAnim:true}, [].concat(st.answers[keyOf(b)] || []), function(t){ return md(FP.interp(t, f, st.answers)); });
    var n = tmp.firstElementChild; if(anim) n.classList.add('in'); w.replaceWith(n);
    if(had){ var fo = n.querySelector('.sw-dk,.sw-ag'); if(fo) fo.focus({preventScroll:true}); }
    clearErr(b); refreshSums(); refreshVars();
  }
  /* yes = rechts. v = Tempo beim Loslassen in px/ms, damit die Karte so schnell weiterfliegt, wie der Finger war */
  function swGo(c, b, yes, v){
    var w = c.closest('[data-sw]'), id = c.getAttribute('data-oid'), seen = st.sw[b.id] || (st.sw[b.id] = []), rm = fxRM();
    var fav = [].concat(st.answers[keyOf(b)] || []).filter(function(x){ return x !== id; }); if(yes) fav.push(id);
    seen.push(id); setAns(b, fav); clearErr(b); refreshSums(); refreshVars(); if(yes) fxBuzz(10);
    var W = c.offsetWidth, x0 = +c.__x || 0, x1 = (yes ? 1 : -1) * (W * 1.25 + 60), ms = v ? Math.max(170, Math.min(340, Math.abs(x1 - x0) / Math.max(Math.abs(v), .9))) : 340;
    c.classList.remove('drag'); c.classList.add('out', yes ? 'y' : 'n'); void c.offsetWidth;
    c.style.transitionDuration = ms + 'ms';
    if(!rm) c.style.transform = 'translate('+x1+'px,'+((c.__y || 0) + 24)+'px) rotate('+(yes ? 16 : -16)+'deg)';
    c.style.opacity = rm ? '0' : ''; setTimeout(function(){ c.remove(); }, ms + 40);
    var rest = swCards(w); rest.forEach(function(x, i){ x.classList.remove('drag'); x.classList.toggle('far', i > 2); x.style.transform = FP.swPos(i); if(i) x.setAttribute('aria-hidden', 'true'); else x.removeAttribute('aria-hidden'); });
    var n = (b.props.options || []).length, ct = w.querySelector('.sw-ct'), un = w.querySelector('.sw-u');
    if(ct && rest.length) ct.textContent = (n - rest.length + 1) + ' von ' + n; if(un) un.disabled = false;
    if(!rest.length) setTimeout(function(){ if(w.isConnected && FP.swIsDone(b, st.sw[b.id], [])) swPaint(b, true); }, rm ? 120 : Math.min(ms, 240));
  }
  function swUndo(b){
    var seen = st.sw[b.id]; if(!seen || !seen.length) return; var id = seen.pop(), fav = [].concat(st.answers[keyOf(b)] || []), was = fav.indexOf(id) >= 0;
    setAns(b, fav.filter(function(x){ return x !== id; })); swPaint(b, false);
    /* Die Karte kommt von der Seite zurück, auf die sie geflogen ist */
    var w = root.querySelector('[data-sw="'+b.id+'"]'), c = w && w.querySelector('.sw-c'); if(!c) return;
    if(fxRM()){ c.style.opacity = '0'; void c.offsetWidth; c.style.opacity = ''; return; }
    c.classList.add('drag'); c.style.transform = 'translate('+(was ? 110 : -110)+'%,24px) rotate('+(was ? 14 : -14)+'deg)'; void c.offsetWidth; c.classList.remove('drag'); c.style.transform = FP.swPos(0);
  }
  root.addEventListener('pointerdown', function(e){
    var c = e.target.closest && e.target.closest('.sw-c'); if(!c || opts.edit || !root.contains(c) || (e.pointerType === 'mouse' && e.button !== 0)) return;
    var w = c.closest('[data-sw]'), b = blockById(w.getAttribute('data-sw')), cs = swCards(w), nx = cs[1]; if(!b || c !== cs[0] || w.__pid != null) return;
    var z = FP.zoomOf(c), W = c.offsetWidth, sx = e.clientX, sy = e.clientY, m = new DOMMatrixReadOnly(getComputedStyle(c).transform), bx = Math.abs(m.e) > 1 ? m.e : 0, drag = false, hist = [{x:sx, t:e.timeStamp}], hi = c.querySelector('.sw-in');
    var up2 = c.getBoundingClientRect(), sgn = e.clientY < up2.top + up2.height * .6 ? 1 : -1; /* oben gegriffen kippt anders als unten */
    w.__pid = e.pointerId; if(hi) hi.classList.remove('hint');
    var put = function(x, y){ var pr = Math.max(-1, Math.min(1, x / (W * .42))), a = Math.abs(pr); c.__x = x; c.__y = y;
      c.style.transform = 'translate('+x+'px,'+y+'px) rotate('+(x / W * 13 * sgn)+'deg)';
      c.querySelector('.sw-s.y').style.opacity = Math.max(0, pr); c.querySelector('.sw-s.n').style.opacity = Math.max(0, -pr);
      if(nx) nx.style.transform = 'translateY('+(11 * (1 - a))+'px) scale('+(1 - .055 * (1 - a))+')'; };
    var mv = function(ev){
      if(ev.pointerId !== w.__pid) return; var dx = (ev.clientX - sx) / z, dy = (ev.clientY - sy) / z;
      if(!drag){ if(Math.abs(dx) < 5 && Math.abs(dy) < 5) return; if(Math.abs(dy) > Math.abs(dx) && ev.pointerType !== 'mouse') return off(); drag = true; sx = ev.clientX; sy = ev.clientY; dx = dy = 0; c.classList.add('drag'); if(nx) nx.classList.add('drag'); try{ c.setPointerCapture(ev.pointerId); }catch(x){} }
      hist.push({x:ev.clientX, t:ev.timeStamp}); if(hist.length > 5) hist.shift(); put(bx + dx, dy * .6); };
    var off = function(){ c.removeEventListener('pointermove', mv); c.removeEventListener('pointerup', end); c.removeEventListener('pointercancel', end); w.__pid = null; };
    var end = function(ev){
      if(ev.pointerId !== w.__pid) return; off(); if(!drag) return;
      var h0 = hist[0], l = hist[hist.length - 1], v = ev.type === 'pointercancel' || ev.timeStamp - l.t > 90 ? 0 : (l.x - h0.x) / Math.max(1, l.t - h0.t) / z, x = c.__x || 0;
      /* Weit genug gezogen oder kräftig genug geschnippt, und zwar in dieselbe Richtung */
      if(ev.type !== 'pointercancel' && (Math.abs(x) > W * .34 && x * v >= -.2 || Math.abs(v) > .45 && x * v > 0)) return swGo(c, b, x > 0, v);
      c.classList.remove('drag'); if(nx) nx.classList.remove('drag'); c.style.transform = FP.swPos(0); if(nx) nx.style.transform = FP.swPos(1); c.__x = c.__y = 0;
      [].forEach.call(c.querySelectorAll('.sw-s'), function(s){ s.style.opacity = ''; }); };
    c.addEventListener('pointermove', mv); c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  });
  root.addEventListener('keydown', function(e){
    var d = e.target.classList && e.target.classList.contains('sw-dk') && e.target; if(!d || opts.edit || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    var c = d.querySelector('.sw-c:not(.out)'), b = blockById(d.closest('[data-sw]').getAttribute('data-sw')); if(!c || !b) return; e.preventDefault(); swGo(c, b, e.key === 'ArrowRight', 0);
  });

  /* ===== Karten-Slider: am Handy scrollt der Browser selbst, mit der Maus lässt sich ziehen ===== */
  function slItems(t){ return [].slice.call(t.children); }
  function slLeft(t, it){ return Math.max(0, Math.min(t.scrollWidth - t.clientWidth, it.offsetLeft - t.children[0].offsetLeft)); }
  function slIdx(t, left){ var it = slItems(t), x = left == null ? t.scrollLeft : left, bi = 0, bd = 1e9; if(!it.length) return 0; if(x >= t.scrollWidth - t.clientWidth - 2 && x > 2) return it.length - 1; it.forEach(function(c, i){ var d = Math.abs(slLeft(t, c) - x); if(d < bd - 1){ bd = d; bi = i; } }); return bi; }
  function slTo(t, i){ var it = slItems(t); i = Math.max(0, Math.min(it.length - 1, i)); if(it[i]) t.scrollTo({left:slLeft(t, it[i]), behavior:fxRM() ? 'auto' : 'smooth'}); }
  function slStep(t, d){ var i = slIdx(t), x = t.scrollLeft, it = slItems(t); if(!it.length) return; var j = i; do { j += d; } while(it[j] && Math.abs(slLeft(t, it[j]) - x) < 4); slTo(t, j); }
  function slSync(t){ var w = t.closest('[data-slw]'); if(!w) return; var i = slIdx(t); [].forEach.call(w.querySelectorAll('.sl-d i'), function(d, k){ d.classList.toggle('on', k === i); }); var a = w.querySelectorAll('.sl-a'); if(a[1]){ a[0].disabled = t.scrollLeft < 3; a[1].disabled = t.scrollLeft >= t.scrollWidth - t.clientWidth - 3; } }
  root.addEventListener('scroll', function(e){ var t = e.target; if(!t.hasAttribute || !t.hasAttribute('data-sltr') || t.__raf) return; t.__raf = requestAnimationFrame(function(){ t.__raf = 0; slSync(t); }); }, true);
  root.addEventListener('pointerdown', function(e){
    var t = e.pointerType === 'mouse' && e.button === 0 && e.target.closest && e.target.closest('[data-sltr]'); if(!t || opts.edit || !root.contains(t)) return;
    var sx = e.clientX, s0 = t.scrollLeft, z = FP.zoomOf(t), drag = false, hist = [{x:sx, t:e.timeStamp}]; clearTimeout(t.__snap);
    var mv = function(ev){ var dx = (ev.clientX - sx) / z; if(!drag){ if(Math.abs(dx) < 6) return; drag = true; t.classList.add('drag'); } hist.push({x:ev.clientX, t:ev.timeStamp}); if(hist.length > 5) hist.shift(); t.scrollLeft = s0 - dx; };
    var up = function(ev){ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); if(!drag) return;
      /* Der Klick, der auf das Ziehen folgt, darf keine Karte auswählen */
      var stop = function(x){ x.stopPropagation(); x.preventDefault(); }; window.addEventListener('click', stop, true); setTimeout(function(){ window.removeEventListener('click', stop, true); }, 0);
      var h0 = hist[0], l = hist[hist.length - 1], v = ev.timeStamp - l.t > 90 ? 0 : (l.x - h0.x) / Math.max(1, l.t - h0.t) / z, i = slIdx(t, t.scrollLeft - v * 180);
      slTo(t, i); t.__snap = setTimeout(function(){ t.classList.remove('drag'); }, 480); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  });

  /* ===== Rubbelkarte: Deckschicht auf einer Leinwand, der Finger radiert sie weg ===== */
  function initRubs(){
    root.querySelectorAll('[data-rub]').forEach(function(w){
      var b = blockById(w.getAttribute('data-rub')), cv = w.querySelector('canvas'), W = cv.offsetWidth, H = cv.offsetHeight; if(!b || opts.edit || opts.still || !W) return;
      var dpr = Math.min(2, window.devicePixelRatio || 1), x = cv.getContext('2d'), base = getComputedStyle(cv).color, gr, i;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); x.scale(dpr, dpr);
      x.fillStyle = base; x.fillRect(0, 0, W, H);
      gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, 'rgba(255,255,255,.42)'); gr.addColorStop(.38, 'rgba(255,255,255,0)'); gr.addColorStop(.52, 'rgba(255,255,255,.3)'); gr.addColorStop(.66, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.2)'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
      /* feines Korn wie bei echter Rubbelfarbe */
      for(i = 0; i < W * H / 60; i++){ x.fillStyle = i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.07)'; x.fillRect(Math.random() * W, Math.random() * H, 1.2, 1.2); }
      x.globalCompositeOperation = 'destination-out'; x.lineCap = x.lineJoin = 'round'; x.lineWidth = Math.max(34, Math.min(W, H) * .24);
      w.classList.add('rd');
      var R = x.lineWidth / 2, NX = 14, NY = 9, hit = {}, n = 0, last = null, buzz = 0;
      var at = function(ev){ var r = cv.getBoundingClientRect(); return {x:(ev.clientX - r.left) / r.width * W, y:(ev.clientY - r.top) / r.height * H}; };
      /* Fortschritt über ein Raster statt über Bildpunkte: kostet beim Rubbeln keine Zeit */
      var mark = function(p){ for(var a = 0; a < NX; a++) for(var c = 0; c < NY; c++){ var k = a * NY + c; if(!hit[k] && Math.hypot((a + .5) * W / NX - p.x, (c + .5) * H / NY - p.y) < R){ hit[k] = 1; n++; } } };
      var line = function(p, q){ x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x + .01, q.y); x.stroke(); var d = Math.hypot(q.x - p.x, q.y - p.y), m = Math.ceil(d / (R * .7)) || 1; for(var j = 1; j <= m; j++) mark({x:p.x + (q.x - p.x) * j / m, y:p.y + (q.y - p.y) * j / m}); };
      cv.addEventListener('pointerdown', function(ev){ if(ev.button > 0 || last || w.classList.contains('done')) return; ev.preventDefault(); rubRes(w, b); w.classList.add('go'); try{ cv.setPointerCapture(ev.pointerId); }catch(y){} last = at(ev); last.id = ev.pointerId; line(last, last); });
      cv.addEventListener('pointermove', function(ev){ if(!last || ev.pointerId !== last.id) return; (ev.getCoalescedEvents && ev.getCoalescedEvents().length ? ev.getCoalescedEvents() : [ev]).forEach(function(y){ var q = at(y); line(last, q); q.id = last.id; last = q; }); if(ev.timeStamp - buzz > 70){ buzz = ev.timeStamp; fxBuzz(4); } if(n > NX * NY * .52) { last = null; rubEnd(w, b); } });
      var end = function(ev){ if(last && ev.pointerId === last.id) last = null; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    });
  }
  function rubRes(w, b){ if(!w.__res){ w.__res = losDraw(b); w.classList.add(w.__res.r === 'w' ? 'won' : 'lost'); } return w.__res; }
  function rubEnd(w, b){
    if(w.classList.contains('done') || st.losBusy) return; var r = rubRes(w, b), lp = b.props; st.losBusy = true; w.classList.add('go', 'done'); fxBuzz(r.r === 'w' ? [20, 60, 30] : 12);
    setTimeout(function(){ st.losBusy = false; if(w.isConnected) go((r.r === 'w' ? lp.winPage : lp.losePage) || null, true); }, 1900);
  }

  /* Smiley-Pille: Knopf folgt dem Finger 1:1, wechselt beim Überfahren den Smiley, rastet beim Loslassen ein */
  function initPills(){
    root.querySelectorAll('[data-pill]').forEach(function(el){
      var b = blockById(el.getAttribute('data-pill')); if(!b) return;
      var n = +el.getAttribute('data-n') || 5, cur = +el.getAttribute('data-i') || 0, tx = [];
      try{ tx = JSON.parse(el.getAttribute('data-tx') || '[]'); }catch(x){}
      var kw = el.querySelector('.pkw'), pk = el.querySelector('.pk'), pkb = el.querySelector('.pkb'), faces = el.querySelectorAll('.pf'), pw = root.querySelector('[data-pw="'+b.id+'"]');
      var restart = function(node, cls){ if(!node) return; node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };
      var show = function(i){
        if(i === cur) return;
        faces.forEach(function(f, j){ f.classList.toggle('on', j === i); });
        restart(pkb, 'pop');
        if(pw){ pw.textContent = tx[i] || ''; restart(pw, 'pop'); }
        el.setAttribute('aria-valuenow', i + 1); el.setAttribute('aria-valuetext', tx[i] || String(i + 1));
        if(drag && navigator.vibrate) try{ navigator.vibrate(6); }catch(x){}
        cur = i;
      };
      var commit = function(i){
        var was = el.classList.contains('idle');
        el.classList.remove('idle'); el.style.setProperty('--i', i); el.setAttribute('data-i', i);
        if(was && pw){ pw.textContent = tx[i] || ''; restart(pw, 'pop'); }
        show(i); setAns(b, i + 1); markSelection(b);
        if(FX.fxMicro) restart(pk, 'ring');
        if(b.props.autoNext){ clearTimeout(timer); timer = setTimeout(function(){ go(); }, 450); }
      };
      var clamp = function(i){ return Math.max(0, Math.min(n - 1, i)); };
      var drag = null;
      var place = function(x){
        /* x = Mitte des Knopfs in px; über den Rand hinaus mit Gummiband-Widerstand */
        var lo = drag.cw / 2, hi = drag.w - drag.cw / 2, d = drag.cw;
        if(x < lo) x = lo - (lo - x) * d * .55 / (d + .55 * (lo - x));
        else if(x > hi) x = hi + (x - hi) * d * .55 / (d + .55 * (x - hi));
        kw.style.transform = 'translateX('+(x - drag.cw / 2)+'px)';
        show(clamp(Math.round((x - drag.cw / 2) / drag.cw)));
        return x;
      };
      el.addEventListener('pointerdown', function(ev){
        if(ev.button > 0 || drag) return;
        var r = el.getBoundingClientRect(), cw = r.width / n, px = ev.clientX - r.left, kc = (cur + .5) * cw, onKnob = Math.abs(px - kc) < cw * .62;
        drag = {id:ev.pointerId, w:r.width, cw:cw, left:r.left, x0:ev.clientX, grab:onKnob ? px - kc : 0, onKnob:onKnob, moved:false, i0:cur, hist:[{x:ev.clientX, t:ev.timeStamp}], x:kc};
        try{ el.setPointerCapture(ev.pointerId); }catch(x){}
        el.classList.add('drag');
        if(onKnob) drag.x = place(kc);
      });
      el.addEventListener('pointermove', function(ev){
        if(!drag || ev.pointerId !== drag.id) return;
        if(!drag.moved && Math.abs(ev.clientX - drag.x0) < 4) return;
        if(!drag.moved){ drag.moved = true; if(!drag.onKnob){ el.classList.add('jump'); setTimeout(function(){ el.classList.remove('jump'); }, 160); } }
        drag.hist.push({x:ev.clientX, t:ev.timeStamp}); if(drag.hist.length > 5) drag.hist.shift();
        var h0 = drag.hist[0], dt = Math.max(1, ev.timeStamp - h0.t), vx = (ev.clientX - h0.x) / dt * 1000;
        pk.style.setProperty('--tilt', Math.max(-12, Math.min(12, vx * .012)) + 'deg');
        pk.style.setProperty('--look', Math.max(-2.5, Math.min(2.5, vx * .004)) + 'px');
        drag.x = place(ev.clientX - drag.left - drag.grab);
      });
      var end = function(ev){
        if(!drag || ev.pointerId !== drag.id) return;
        var d = drag, i;
        if(!d.moved){ i = clamp(Math.floor((d.x0 - d.left) / d.cw)); }
        else {
          /* Schwung mitnehmen: Endpunkt aus der Geschwindigkeit hochrechnen (wie beim Scrollen) */
          var h0 = d.hist[0], last = d.hist[d.hist.length - 1], dt = Math.max(1, last.t - h0.t), vx = ev.type === 'pointercancel' || ev.timeStamp - last.t > 80 ? 0 : (last.x - h0.x) / dt * 1000;
          i = clamp(Math.round((d.x + vx / 1000 * .99 / .01 * .5 - d.cw / 2) / d.cw));
        }
        drag = null; el.classList.remove('drag', 'jump');
        pk.style.removeProperty('--tilt'); pk.style.removeProperty('--look');
        kw.style.transform = '';
        /* Abgebrochen (z. B. weil die Seite gescrollt wird): zurück auf den alten Stand, nichts speichern */
        if(ev.type === 'pointercancel'){ show(d.i0); el.style.setProperty('--i', d.i0); return; }
        commit(i);
      };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
      el.addEventListener('keydown', function(ev){
        var k = ev.key, i = k === 'ArrowLeft' || k === 'ArrowDown' ? cur - 1 : k === 'ArrowRight' || k === 'ArrowUp' ? cur + 1 : k === 'Home' ? 0 : k === 'End' ? n - 1 : null;
        if(i == null) return; ev.preventDefault(); commit(clamp(i));
      });
    });
  }
  function initSignatures(){
    root.querySelectorAll('.fp-sig canvas').forEach(function(cv){
      var b = blockById(cv.getAttribute('data-bid')), k = keyOf(b), wrap = cv.parentNode;
      var r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      cv.width = Math.max(1, r.width*dpr); cv.height = Math.max(1, r.height*dpr);
      var ctx = cv.getContext('2d'); ctx.scale(dpr,dpr); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 2.4;
      ctx.strokeStyle = getComputedStyle(wrap).color || '#111';
      if(st.answers[k]){ var im = new Image(); im.onload = function(){ ctx.drawImage(im,0,0,r.width,r.height); }; im.src = st.answers[k]; }
      var drawing = false, last = null;
      var pos = function(ev){ var rr = cv.getBoundingClientRect(); return {x:ev.clientX-rr.left, y:ev.clientY-rr.top}; };
      cv.addEventListener('pointerdown', function(ev){ drawing = true; last = pos(ev); try{cv.setPointerCapture(ev.pointerId);}catch(x){} wrap.classList.add('has'); ctx.beginPath(); ctx.arc(last.x,last.y,1.1,0,7); ctx.fillStyle = ctx.strokeStyle; ctx.fill(); });
      cv.addEventListener('pointermove', function(ev){ if(!drawing) return; var p = pos(ev); ctx.beginPath(); ctx.moveTo(last.x,last.y); ctx.quadraticCurveTo(last.x,last.y,p.x,p.y); ctx.stroke(); last = p; });
      var end = function(){ if(!drawing) return; drawing = false; st.answers[k] = cv.toDataURL('image/png'); if(st.errors[b.id]){ delete st.errors[b.id]; var w = cv.closest('.fp-b'); w.classList.remove('fp-err'); var m=w.querySelector('.fp-errmsg'); if(m) m.remove(); } };
      cv.addEventListener('pointerup', end); cv.addEventListener('pointerleave', end); cv.addEventListener('pointercancel', end);
    });
  }
  var cdTimer = null;
  function initCountdown(){
    clearInterval(cdTimer);
    var els = root.querySelectorAll('[data-cd]'); if(!els.length) return;
    cdTimer = setInterval(function(){
      if(!root.isConnected){ clearInterval(cdTimer); return; }
      els.forEach(function(el){ var left = Math.max(0, +el.getAttribute('data-cd') - Date.now()); el.querySelector('[data-mm]').textContent = String(Math.floor(left/60000)).padStart(2,'0'); el.querySelector('[data-ss]').textContent = String(Math.floor(left%60000/1000)).padStart(2,'0'); });
    }, 1000);
  }

  render(); firstPaint = false;
  /* Cookie-Banner: im Live-Funnel bis zur Entscheidung, in der Vorschau auf Wunsch */
  var ccContainer = opts.ccContainer || (opts.inline ? root.parentNode : null);
  if(ccContainer && getComputedStyle(ccContainer).position === 'static') ccContainer.style.position = 'relative';
  var ccDone = function(v){
    if(opts.onConsent) try{ opts.onConsent(v); }catch(e){}
    if(opts.live && v && v.fun && FP.ccServices(f).some(function(k){ return FP.CC_SVC[k].cat === 'fun'; })) render(); /* Videos direkt einbetten */
  };
  /* Erst den Funnel zeigen, dann das Banner: wirkt beim Klick aus einer Anzeige weniger wie eine Wand */
  if(FP.consentOn(f) && (opts.consentPreview || (opts.live && !FP.getConsent(f)))) setTimeout(function(){ if(root.isConnected) FP.showConsent(f, {container:ccContainer, preview:!!opts.consentPreview}, ccDone); }, opts.live ? 700 : 250);
  else if(FP.consentOn(f) && opts.live && opts.onConsent) try{ opts.onConsent(FP.getConsent(f)); }catch(e){}
  root.addEventListener('click', function(e){ var r = e.target.closest('[data-act="consent"]'); if(r){ e.preventDefault(); FP.showConsent(f, {container:ccContainer, preview:!opts.live}, ccDone); } });
  return { state: st, restart: function(){ st.i=0; st.hist=[]; st.answers={}; st.errors={}; st.done=false; st.started=false; st.startedAt=Date.now(); lap.t={}; lap.id=null; render(); }, /* Seiten-ID oder Position. Mit ID, wenn Seiten ausgeblendet sein können: dann zählt der Player anders als der Editor */
    goTo: function(i){ if(typeof i === 'string'){ var id = HIDDEN[i] || i; i = pages.map(function(p){ return p.id; }).indexOf(id); } if(!pages[i]) return; st.i=i; st.hist=[]; render(); } };
};

/* Rufnummer per SMS-Code bestätigen (TapTell Leads). Die Anfrage ist da schon gespeichert, der Code ist freiwillig.
   ask({action, lead, code}) → Promise mit der Antwort der Edge Function phone-check. Löst auf, sobald es weitergehen kann. */
FP.needsPhoneCheck = function(f, lead){ return !!(f.settings || {}).sms && /^(\+49|0049|0)1[5-7]\d{8,9}$/.test(String(lead.phone || '').replace(/[^\d+]/g, '').replace(/^(\+49|0049)0/, '$1')); };
FP.phoneCheck = function(el, ask, id){
  return new Promise(function(done){
    var t0 = setTimeout(done, 6000); /* antwortet der Server nicht, geht es ohne Code weiter */
    ask({action:'send', lead:id}).then(function(r){
      clearTimeout(t0); var host = el.querySelector('.fp') || el;
      if(!r || !r.sent) return done();
      var busy = false, again = r.again, box = document.createElement('div'); box.className = 'fp-sms';
      box.innerHTML = '<form class="fp-smsc" role="dialog" aria-modal="true" aria-labelledby="fpsmsh" novalidate><h2 class="fp-h2" id="fpsmsh">Noch kurz bestätigen</h2><p class="fp-txt">Wir haben dir einen Code an die Nummer mit der Endung ' + r.last + ' geschickt. So wissen wir, dass wir dich erreichen.</p>'
        + '<input class="fp-code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" maxlength="6" aria-label="Code aus der SMS" placeholder="000000"><p class="fp-smse" role="alert"></p><button class="fp-btn" type="submit">Bestätigen</button><div class="fp-smsf"><button type="button" class="fp-smsl" data-again>Neuen Code senden</button><button type="button" class="fp-smsl" data-skip>Überspringen</button></div></form>';
      host.appendChild(box); if(box.scrollIntoView) box.scrollIntoView({block:'nearest'});
      var inp = box.querySelector('input'), err = box.querySelector('.fp-smse'), ag = box.querySelector('[data-again]'), ok = box.querySelector('[type=submit]'), tick;
      var hold = function(s){ clearInterval(tick); if(!again){ ag.hidden = true; return; } ag.disabled = true; (function t(){ ag.textContent = s > 0 ? 'Neuer Code in ' + s + ' s' : 'Neuen Code senden'; if(s-- <= 0){ clearInterval(tick); ag.disabled = false; } else if(!tick) tick = setInterval(t, 1000); })(); };
      var end = function(){ clearInterval(tick); box.classList.add('out'); setTimeout(function(){ box.remove(); done(); }, 200); };
      var check = function(){
        var c = inp.value.replace(/\D/g, ''); if(busy) return; if(c.length < 6){ err.textContent = 'Der Code hat 6 Ziffern.'; return; }
        busy = ok.disabled = true; err.textContent = '';
        ask({action:'check', lead:id, code:c}).then(function(x){
          busy = ok.disabled = false; x = x || {};
          if(x.state === 'ok'){ box.querySelector('.fp-smsc').innerHTML = '<div class="fp-done"><div class="ok">' + IC.ok + '</div><h2 class="fp-h2">Nummer bestätigt</h2></div>'; return setTimeout(end, 1100); }
          if(x.state === 'wrong'){ err.textContent = 'Der Code stimmt nicht. Bitte prüfe ihn noch einmal.'; inp.select(); }
          else if(x.state === 'locked' || x.state === 'expired') err.textContent = 'Dieser Code gilt nicht mehr.' + (again ? ' Lass dir einen neuen schicken.' : '');
          else err.textContent = 'Das hat nicht geklappt. Bitte versuch es noch einmal.';
        });
      };
      box.querySelector('form').addEventListener('submit', function(e){ e.preventDefault(); check(); });
      inp.addEventListener('input', function(){ inp.value = inp.value.replace(/\D/g, '').slice(0, 6); err.textContent = ''; if(inp.value.length === 6) check(); });
      box.querySelector('[data-skip]').addEventListener('click', end);
      ag.addEventListener('click', function(){ ag.disabled = true; ask({action:'send', lead:id}).then(function(x){ x = x || {}; if(x.sent){ again = x.again; inp.value = ''; inp.focus(); err.textContent = 'Ein neuer Code ist unterwegs.'; tick = null; hold(30); } else { err.textContent = x.wait ? 'Bitte warte noch einen Moment.' : 'Gerade lässt sich kein neuer Code senden.'; ag.disabled = !x.wait; } }); });
      hold(30); try{ inp.focus({preventScroll:true}); }catch(e){}
    }, function(){ clearTimeout(t0); done(); });
  });
};
/* Chat-Funnel: freie Frage an die KI-Assistenz (Edge Function chat-reply). Jeder Fehler heißt: Standardantwort */
FP.chatAsk = function(url, key, slug){
  if(!url) return null;
  return function(x){ var h = {'Content-Type':'application/json', apikey:key}; if(/^eyJ/.test(key || '')) h.Authorization = 'Bearer ' + key;
    var c = window.AbortController ? new AbortController() : null, t = c && setTimeout(function(){ c.abort(); }, 22000);
    return fetch(String(url).replace(/\/$/, '') + '/functions/v1/chat-reply', {method:'POST', headers:h, body:JSON.stringify({slug:slug, block:x.block, text:x.text, hist:x.hist}), signal:c ? c.signal : undefined}).then(function(r){ return r.json(); }).catch(function(){ return {}; }).then(function(r){ clearTimeout(t); return r; }); };
};
/* Datei in den privaten Speicher laden (Edge Function lead-file) → Promise {path} oder {} bei Fehler */
FP.fileUp = function(url, key, slug){
  if(!url || !slug) return null;
  return function(file){ var h = {apikey:key}; if(/^eyJ/.test(key || '')) h.Authorization = 'Bearer ' + key;
    var fd = new FormData(); fd.append('slug', slug); fd.append('file', file, file.name);
    return fetch(String(url).replace(/\/$/, '') + '/functions/v1/lead-file', {method:'POST', headers:h, body:fd}).then(function(r){ return r.json(); }).catch(function(){ return {}; }); };
};
/* E-Mail: Tippfehler in bekannten Anbietern erkennen („gmial.com“ → „gmail.com“). Nur ein Vorschlag, blockiert nie */
FP.MAIL_DOM = ['gmail.com','googlemail.com','web.de','gmx.de','gmx.net','gmx.com','gmx.at','gmx.ch','t-online.de','yahoo.de','yahoo.com','hotmail.com','hotmail.de','outlook.com','outlook.de','live.de','live.com','icloud.com','me.com','aol.com','freenet.de','arcor.de','posteo.de','mail.de','online.de','email.de','bluewin.ch','vodafone.de','kabelmail.de','mailbox.org','proton.me','protonmail.com'];
FP.mailFix = function(v){
  var m = String(v || '').trim().toLowerCase().match(/^([^\s@]+)@([^\s@]+)$/); if(!m) return '';
  var u = m[1], d = m[2].replace(/\.+$/, '').replace(/,/g, '.');
  var tld = {con:'com', cmo:'com', ocm:'com', vom:'com', xom:'com', cm:'com', co:'com', dee:'de', ed:'de', dr:'de', ne:'net', nte:'net'};
  if(FP.MAIL_DOM.indexOf(d) >= 0) return '';
  var dist = function(a, b){ var r = [], i, j; for(i = 0; i <= a.length; i++){ r[i] = [i]; } for(j = 1; j <= b.length; j++) r[0][j] = j;
    for(i = 1; i <= a.length; i++) for(j = 1; j <= b.length; j++){ var c = a[i - 1] === b[j - 1] ? 0 : 1; r[i][j] = Math.min(r[i - 1][j] + 1, r[i][j - 1] + 1, r[i - 1][j - 1] + c); if(i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[i][j] = Math.min(r[i][j], r[i - 2][j - 2] + 1); }
    return r[a.length][b.length]; };
  var p = d.split('.'), t = p.pop(), best = '', bd = 9;
  if(tld[t]) { var d2 = p.concat(tld[t]).join('.'); if(FP.MAIL_DOM.indexOf(d2) >= 0) return u + '@' + d2; }
  FP.MAIL_DOM.forEach(function(x){ var k = dist(d, x); if(k < bd){ bd = k; best = x; } });
  if(/^(gmail|gmal|gmial|gmai|gamil)\.(de|net|co)$/.test(d)) return u + '@gmail.com';
  return best && bd > 0 && bd <= (d.length > 6 ? 2 : 1) ? u + '@' + best : '';
};
/* Hat die Domain einen Mailserver? (Edge Function mail-check, nur die Domain geht raus) → Promise 1 / 0 / -1 */
FP.mailAsk = function(url, key){
  if(!url) return null; var memo = {};
  return function(domain){ domain = String(domain || '').toLowerCase(); if(memo[domain]) return memo[domain];
    var h = {'Content-Type':'application/json', apikey:key}; if(/^eyJ/.test(key || '')) h.Authorization = 'Bearer ' + key;
    return (memo[domain] = fetch(String(url).replace(/\/$/, '') + '/functions/v1/mail-check', {method:'POST', headers:h, body:JSON.stringify({domains:[domain]})}).then(function(r){ return r.json(); }).then(function(j){ return j && j.d && j.d[domain] != null ? j.d[domain] : -1; }).catch(function(){ return -1; })); };
};
/* Aufruf der Edge Function; jeder Fehler heißt: ohne Code weiter */
FP.phoneAsk = function(url, key){
  return function(body){ var h = {'Content-Type':'application/json', apikey:key}; if(/^eyJ/.test(key || '')) h.Authorization = 'Bearer ' + key;
    return fetch(String(url).replace(/\/$/, '') + '/functions/v1/phone-check', {method:'POST', headers:h, body:JSON.stringify(body)}).then(function(r){ return r.json(); }).catch(function(){ return {}; }); };
};

/* Anfragen gehen nicht verloren: erst auf dem Gerät ablegen, dann senden, bei Netzfehlern mit
   wachsender Pause erneut. Was beim Schließen der Seite noch offen war, reicht flush() beim nächsten
   Aufruf nach. Die Kennung (cid) sorgt dafür, dass der Server jede Anfrage nur einmal speichert.
   post(slug, lead, keepalive) → Promise<{ok, status}>; status 0 = kein Netz. */
FP.OUTBOX_WAIT = [1000, 2000, 4000, 8000, 15000, 30000, 60000];
FP.outbox = function(post, store){
  var KEY = 'tt_outbox', MAX_AGE = 7 * 864e5, busy = {};
  store = store || (function(){ try{ return window.localStorage; }catch(e){ return null; } })();
  var read = function(){ try{ var a = JSON.parse(store && store.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } };
  var write = function(a){ try{ if(!store) return; if(a.length) store.setItem(KEY, JSON.stringify(a)); else store.removeItem(KEY); }catch(e){} };
  var drop = function(cid){ write(read().filter(function(x){ return x.cid !== cid; })); };
  var cid = function(){
    var b = new Uint8Array(16), c = window.crypto;
    if(c && c.getRandomValues) c.getRandomValues(b); else for(var i = 0; i < 16; i++) b[i] = Math.random() * 256;
    return [].map.call(b, function(x){ return (x < 16 ? '0' : '') + x.toString(16); }).join('');
  };
  function send(it){
    if(busy[it.cid]) return busy[it.cid];
    return busy[it.cid] = new Promise(function(done){
      var n = 0;
      (function attempt(){
        /* keepalive nur beim ersten Versuch: überlebt das Schließen oder Weiterleiten der Seite */
        Promise.resolve().then(function(){ return post(it.slug, it.lead, n === 0); }).catch(function(){ return {ok:false, status:0}; }).then(function(r){
          r = r || {};
          if(r.ok){ drop(it.cid); delete busy[it.cid]; return done(true); }
          /* Server lehnt ab (z. B. Funnel offline): in dieser Sitzung nicht weiter drängen, beim nächsten Aufruf erneut */
          var hard = r.status >= 400 && r.status < 500 && r.status !== 408 && r.status !== 429;
          if(hard || n >= FP.OUTBOX_WAIT.length){ delete busy[it.cid]; return done(false); }
          setTimeout(attempt, FP.OUTBOX_WAIT[n++]);
        });
      })();
    });
  }
  return {
    submit: function(slug, lead){
      var copy = JSON.parse(JSON.stringify(lead)), it = {slug:slug, cid:cid(), t:Date.now(), lead:copy};
      copy.cid = it.cid;
      write(read().concat([it]));
      var sent = send(it); sent.cid = it.cid; /* Kennung der gespeicherten Anfrage, z. B. für den SMS-Code */
      return sent;
    },
    flush: function(){
      var now = Date.now(), keep = read().filter(function(x){ return x && x.cid && x.slug && now - x.t < MAX_AGE; });
      write(keep);
      return Promise.all(keep.map(send));
    },
    pending: function(){ return read().length; }
  };
};

window.FP = FP;
})();

/* =========================================================
   TapTell – Einbetten auf Kunden-Websites
   Einbinden:
     <div data-taptell="funnel-slug"></div>
     <script src="https://taptell.de/embed.js" async></script>
   Varianten (data-mode):
     inline (Standard) – Funnel direkt im Seiteninhalt, natürliche Höhe, kein iFrame
     popup             – Button öffnet den Funnel als Fenster (auf dem Handy als Vollbild)
     iframe            – klassischer iFrame mit automatischer Höhe
     chat              – Chat-Funnel als Fenster unten rechts (data-open="auto|click", data-delay="2", data-side="right|left", data-label="Fragen?")
   Optionen: data-max-width="640"  data-label="Jetzt anfragen"  data-offset="80" (fixe Kopfzeile der Website)
   Der Funnel läuft im Shadow DOM: Die Website-Gestaltung wirkt nicht hinein und umgekehrt.
   ========================================================= */
(function(){
  'use strict';
  if(window.__taptellEmbed) return; window.__taptellEmbed = true;
  var me = document.currentScript || [].slice.call(document.scripts).filter(function(s){ return /\/embed\.js(\?|$)/.test(s.src); })[0];
  var BASE = me ? new URL('.', me.src).href : location.origin + '/';
  var CSS = window.__TT_PLAYER_CSS || '';
  /* Google-Schriften über den Schrift-Proxy der Embed-Adresse (taptell.de/gf), nicht direkt bei Google */
  if(!/^https?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(BASE)) FP.FONT_BASE = BASE + 'gf';
  var Q = {}; try{ new URLSearchParams(location.search).forEach(function(v, k){ if(/^(utm_|gclid|fbclid|ref)/.test(k)) Q[k] = v; }); }catch(e){}

  /* Konfiguration (Supabase-URL und öffentlicher Schlüssel) von TapTell laden */
  function config(){
    return new Promise(function(res){
      if(window.FS_CONFIG && window.FS_CONFIG.supabaseUrl) return res(window.FS_CONFIG);
      var s = document.createElement('script'); s.src = BASE + 'config.js'; s.async = true;
      s.onload = function(){ res(window.FS_CONFIG || {}); }; s.onerror = function(){ res({}); };
      document.head.appendChild(s);
    });
  }
  function rpc(C, fn, args){
    if(!C.supabaseUrl) return Promise.resolve(null);
    /* Publishable keys (sb_publishable_…) sind keine JWTs: nur im apikey-Header senden. Alte anon-Keys (JWT) zusätzlich als Bearer. */
    var h = {'Content-Type':'application/json', apikey:C.supabaseAnonKey};
    if(/^eyJ/.test(C.supabaseAnonKey || '')) h.Authorization = 'Bearer ' + C.supabaseAnonKey;
    return fetch(C.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, {method:'POST', headers:h, body:JSON.stringify(args)})
      .then(function(r){ return r.ok ? r.json() : null; }).catch(function(){ return null; });
  }
  /* Anfragen erst auf dem Gerät ablegen, dann senden, bei Netzfehlern erneut (siehe FP.outbox) */
  var outbox = null;
  function getOutbox(C){
    if(outbox || !C.supabaseUrl) return outbox;
    var h = {'Content-Type':'application/json', apikey:C.supabaseAnonKey};
    if(/^eyJ/.test(C.supabaseAnonKey || '')) h.Authorization = 'Bearer ' + C.supabaseAnonKey;
    outbox = FP.outbox(function(s, lead, keep){
      var json = JSON.stringify({p_slug:s, p_lead:lead});
      return fetch(C.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/submit_lead', {method:'POST', headers:h, body:json, keepalive:!!keep && json.length < 60000})
        .then(function(r){ return {ok:r.ok, status:r.status}; }, function(){ return {ok:false, status:0}; });
    });
    var flush = function(){ outbox.flush(); }; setTimeout(flush, 2500); window.addEventListener('online', flush);
    return outbox;
  }
  var fontsDone = {};
  function fonts(F){
    FP.usedFonts(F).forEach(function(n){ if(fontsDone[n] || (F.fonts||[]).some(function(x){ return x.name === n; })) return; fontsDone[n] = 1; var u = FP.fontLink(n); if(!u) return; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = u; document.head.appendChild(l); });
    if((F.fonts||[]).length){ var st = document.createElement('style'); st.textContent = FP.fontFaceCss(F.fonts); document.head.appendChild(st); }
  }
  /* Funnel in einen abgeschirmten Bereich (Shadow DOM) setzen */
  function mountInto(target, F, slug, C, extra){
    var root = target.attachShadow ? target.attachShadow({mode:'open'}) : target;
    var bg = FP.baseBg(F);
    root.innerHTML = '<style>:host{all:initial;display:block}' + CSS + '.tt-wrap{background:' + bg + ';border-radius:' + (extra.radius || 0) + 'px;overflow:hidden}</style><div class="tt-wrap"><div class="tt-fp"></div></div>';
    var el = root.querySelector('.tt-fp');
    var S = F.settings || {};
    /* Auswertung wie im Live-Funnel: Besuchs-ID nur für diesen Aufruf, Klicks, Gerät und Quelle */
    var SID = Math.random().toString(36).slice(2, 12), V2 = true;
    var dev = /iPad|Tablet/i.test(navigator.userAgent) ? 'Tablet' : /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'Handy' : 'Desktop';
    var src = (function(){ try{ var q = new URLSearchParams(location.search); return q.get('utm_source') || (q.get('fbclid') ? 'facebook' : q.get('gclid') ? 'google' : '') || location.hostname.replace(/^www\./, ''); }catch(e){ return 'website'; } })();
    var OWN = FP.ownDevice(new URLSearchParams(location.search)).on; /* eigenes Gerät: Besuche nicht mitzählen */
    var track = function(type, d){
      if(OWN) return;
      var old = function(){ if(type === 'view' || type === 'start' || type === 'page') rpc(C, 'track_event', {p_slug:slug, p_type:type, p_page:d.pageId || null}); };
      if(!V2 || !C.supabaseUrl) return old();
      var meta = FP.eventMeta(type, d, dev + '|' + String(src).slice(0, 60));
      var h = {'Content-Type':'application/json', apikey:C.supabaseAnonKey}; if(/^eyJ/.test(C.supabaseAnonKey || '')) h.Authorization = 'Bearer ' + C.supabaseAnonKey;
      fetch(C.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/track_event', {method:'POST', headers:h, body:JSON.stringify({p_slug:slug, p_type:type, p_page:d.pageId || null, p_meta:meta, p_sid:SID})})
        .then(function(r){ if(!r.ok){ V2 = false; old(); } }).catch(function(){});
    };
    var PLACE = FP.placeFor(F, BASE);
    FP.mount(el, F, {live:true, ask:FP.chatAsk(C.supabaseUrl, C.supabaseAnonKey, slug), upload:FP.fileUp(C.supabaseUrl, C.supabaseAnonKey, slug), mailCheck:FP.mailAsk(C.supabaseUrl, C.supabaseAnonKey), onClose:extra.onClose, inline:!extra.scrollEl, scrollEl:extra.scrollEl, scrollOffset:extra.offset,
      onEvent:function(type, d){
        d = d || {};
        if(type === 'start' || (type === 'page' && d.index > 0)) PLACE.ask();
        if(window.fbq && FP.allowed(F, 'mkt')){ var pg = (F.pages || []).filter(function(p){ return p.id === d.pageId; })[0];
          if(type === 'start') window.fbq('trackCustom', 'FunnelStart', {funnel:F.name});
          else if(type === 'page' && d.index > 0) window.fbq('trackCustom', 'FunnelStep', {funnel:F.name, step:d.index + 1, page:pg ? pg.name : ''});
          else if(type === 'click') window.fbq('trackCustom', 'FunnelClick', {funnel:F.name, label:d.label || '', url:d.url || ''}); }
        track(type === 'complete' ? 'lead' : type, d);
      },
      onSubmit:function(lead){
        lead.utm = Q; lead.src = String(src).slice(0, 60); lead.page = location.href; lead.embed = true; lead.userAgent = navigator.userAgent.slice(0, 300); if(PLACE.get()) lead.geo = PLACE.get();
        /* Einwilligung und Meta-Kennungen vor dem Absenden anhängen, sonst fehlen sie im gespeicherten Lead */
        if(FP.consentOn(F)) lead.consent = FP.getConsent(F);
        var eid = FP.metaLead(F, lead, Q);
        var ob = getOutbox(C), sent = ob ? ob.submit(slug, lead) : rpc(C, 'submit_lead', {p_slug:slug, p_lead:lead});
        if(lead.onepage) lead.onepage.data.source.page.slug = '/' + slug;
        if(S.webhook){ try{ fetch(S.webhook, {method:'POST', headers:{'Content-Type':'text/plain;charset=UTF-8'}, body:JSON.stringify(lead.onepage || {type:'lead', funnelId:F.id, funnel:F.name, ts:new Date().toISOString(), lead:lead})}).catch(function(){}); }catch(e){} }
        /* Tracking der Website nur mit Einwilligung (wenn das Cookie-Banner des Funnels aktiv ist) */
        if(FP.allowed(F, 'mkt')) FP.fbLead(eid, {value:lead.total || 0, currency:S.currency || 'EUR'}, F);
        if(window.dataLayer && FP.allowed(F, 'perf')) window.dataLayer.push({event:'taptell_lead', funnel:F.name, value:lead.total || 0});
        var check = ob && FP.needsPhoneCheck(F, lead) ? sent.then(function(ok){ return ok && FP.phoneCheck(el, FP.phoneAsk(C.supabaseUrl, C.supabaseAnonKey), sent.cid); }) : null;
        if(S.redirect){ var t0 = Date.now(), left = false, leave = function(){ if(left) return; left = true; location.href = S.redirect; };
          setTimeout(function(){ if(!document.querySelector('.fp-sms')) leave(); }, 5000); sent.then(function(){ (check || Promise.resolve()).then(function(){ setTimeout(leave, Math.max(0, 1500 - (Date.now() - t0))); }); }); }
      }});
  }
  /* Popup: Button auf der Seite, Funnel im Fenster bzw. Vollbild auf dem Handy */
  function popup(box, F, slug, C){
    var t = F.theme || {}, label = box.getAttribute('data-label') || 'Jetzt starten';
    var host = box.attachShadow ? box.attachShadow({mode:'open'}) : box;
    host.innerHTML = '<style>:host{all:initial;display:inline-block}button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:8px;padding:14px 22px;border-radius:' + (t.btnRadius != null ? t.btnRadius : 12) + 'px;background:' + (t.primary || '#111') + ';color:' + (t.primaryText || '#fff') + ';font:600 16px/1.2 system-ui,sans-serif;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform 160ms cubic-bezier(.23,1,.32,1)}button:active{transform:scale(.97)}button:focus-visible{outline:2px solid ' + (t.primary || '#111') + ';outline-offset:3px}</style><button type="button"></button>';
    var b = host.querySelector('button'); b.textContent = label;
    b.addEventListener('click', function(){
      var ov = document.createElement('div'); ov.setAttribute('data-taptell-overlay', '');
      document.body.appendChild(ov);
      var sh = ov.attachShadow({mode:'open'}), prevOverflow = document.documentElement.style.overflow;
      sh.innerHTML = '<style>:host{all:initial}.bg{position:fixed;inset:0;z-index:2147483646;background:rgba(9,9,11,.5);display:flex;align-items:center;justify-content:center;padding:24px;opacity:0;transition:opacity 200ms ease}.bg.on{opacity:1}'
        + '.sheet{position:relative;width:min(560px,100%);height:min(860px,100%);border-radius:20px;overflow:hidden;background:' + (t.bg || '#fff') + ';box-shadow:0 30px 80px -20px rgba(0,0,0,.5);transform:translateY(16px) scale(.98);transition:transform 260ms cubic-bezier(.23,1,.32,1)}.bg.on .sheet{transform:none}'
        + '.scr{position:absolute;inset:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.x{all:unset;position:absolute;top:12px;right:12px;z-index:5;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:rgba(0,0,0,.06);color:#111;cursor:pointer;font:500 20px/1 system-ui}'
        + '@media (max-width:640px){.bg{padding:0}.sheet{width:100%;height:100%;border-radius:0}}@media (prefers-reduced-motion:reduce){.sheet{transition:none;transform:none}}</style>'
        + '<div class="bg"><div class="sheet" role="dialog" aria-modal="true" aria-label="' + String(F.name).replace(/"/g,'') + '"><button class="x" aria-label="Schließen"'+(FP.isDlg(F) ? ' style="display:none"' : '')+'>×</button><div class="scr"><div class="slot"></div></div></div></div>';
      var bgEl = sh.querySelector('.bg'), scr = sh.querySelector('.scr'), slot = sh.querySelector('.slot');
      var close = function(){ bgEl.classList.remove('on'); document.documentElement.style.overflow = prevOverflow; document.removeEventListener('keydown', onk); setTimeout(function(){ ov.remove(); }, 200); };
      var onk = function(e){ if(e.key === 'Escape') close(); };
      sh.querySelector('.x').onclick = close;
      bgEl.addEventListener('click', function(e){ if(e.target === bgEl) close(); });
      document.addEventListener('keydown', onk);
      document.documentElement.style.overflow = 'hidden';
      mountInto(slot, F, slug, C, {scrollEl:scr, onClose:FP.isDlg(F) ? close : null});
      requestAnimationFrame(function(){ bgEl.classList.add('on'); });
    });
  }
  /* Chat unten in der Ecke: öffnet sich beim Besuch von selbst. Einmal geschlossen, bleibt er für diesen Besuch zu. */
  function chat(box, F, slug, C){
    var t = F.theme || {}, dlg = FP.isDlg(F), ac = dlg ? FP.dlgCol(t, 'ac') : t.primary || '#111', ink = FP.inkOn(ac), left = box.getAttribute('data-side') === 'left', label = box.getAttribute('data-label') || '';
    var host = document.createElement('div'); host.setAttribute('data-taptell-chat', ''); document.body.appendChild(host);
    var sh = host.attachShadow({mode:'open'}), KEY = 'tt-chat-' + slug, mounted = false, on = false, s = left ? 'left' : 'right';
    sh.innerHTML = '<style>:host{all:initial}*{box-sizing:border-box}.w{position:fixed;z-index:2147483000;' + s + ':20px;bottom:calc(20px + env(safe-area-inset-bottom,0px));font-family:system-ui,sans-serif}'
      + '.b{all:unset;box-sizing:border-box;position:relative;display:flex;align-items:center;gap:10px;height:60px;min-width:60px;justify-content:center;padding:' + (label ? '0 20px 0 18px' : '0') + ';border-radius:30px;background:' + ac + ';color:' + ink + ';font:600 15px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 14px 34px -12px rgba(30,16,50,.55);-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform 160ms cubic-bezier(.23,1,.32,1)}.b:active{transform:scale(.97)}.b:focus-visible{outline:2px solid ' + ac + ';outline-offset:3px}.b svg{width:26px;height:26px}'
      + '.p{position:absolute;' + s + ':0;bottom:0;width:400px;height:min(680px,calc(100vh - 40px));border-radius:32px;overflow:hidden;background:' + FP.baseBg(F) + ';box-shadow:0 30px 80px -24px rgba(30,16,50,.5),0 0 0 1px rgba(30,16,50,.06);transform-origin:calc(' + (left ? '0% + 30px' : '100% - 30px') + ') calc(100% - 30px);transform:scale(.94) translateY(10px);opacity:0;visibility:hidden;transition:transform 260ms cubic-bezier(.23,1,.32,1),opacity 180ms ease,visibility 0s 260ms}'
      + '.w.on .p{transform:none;opacity:1;visibility:visible;transition-delay:0s}.w.on .b{visibility:hidden}.s{position:absolute;inset:0;overflow:hidden}'
      + '@media (max-width:520px){.w.on{left:0;right:0;bottom:0}.p{left:0;right:0;width:auto;height:min(82vh,82dvh);border-radius:28px 28px 0 0;transform-origin:50% 100%;transform:translateY(100%);opacity:1;transition:transform 420ms cubic-bezier(.32,.72,0,1),visibility 0s 420ms}.w:not(.on) .p{display:none}}'
      + '@media (prefers-reduced-motion:reduce){.p{transform:none!important;transition:opacity 180ms ease}.b{transition:none}}</style>'
      + '<div class="w"><div class="p" role="dialog" aria-label="Chat" inert><div class="s"><div class="slot"></div></div></div><button class="b" aria-label="' + (label ? '' : 'Chat öffnen') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.500a7.500 7.500 0 0 1-11 6.600L4 19.500l1.400-4.600A7.500 7.500 0 1 1 20 11.500z"/></svg><span></span></button></div>';
    var w = sh.querySelector('.w'), p = sh.querySelector('.p'), b = sh.querySelector('.b'), sp = b.querySelector('span');
    if(label){ sp.textContent = label; b.removeAttribute('aria-label'); } else sp.remove();
    var remember = function(v){ try{ sessionStorage.setItem(KEY, v); }catch(e){} };
    var close = function(){ on = false; w.classList.remove('on'); p.setAttribute('inert', ''); remember('zu'); b.focus({preventScroll:true}); };
    var open = function(){
      if(on) return; on = true; p.removeAttribute('inert'); w.classList.add('on');
      if(!mounted){ mounted = true; mountInto(sh.querySelector('.slot'), F, slug, C, {scrollEl:sh.querySelector('.s'), onClose:dlg ? close : null}); }
    };
    b.addEventListener('click', function(){ remember('auf'); open(); });
    host.addEventListener('keydown', function(e){ if(e.key === 'Escape' && on) close(); });
    var was = ''; try{ was = sessionStorage.getItem(KEY) || ''; }catch(e){}
    if(box.getAttribute('data-open') !== 'click' && was !== 'zu') setTimeout(open, Math.max(0, +(box.getAttribute('data-delay') || 1)) * 1000);
  }
  /* iFrame mit automatischer Höhe (der Funnel meldet seine Höhe per postMessage) */
  function iframe(box, slug){
    var f = document.createElement('iframe');
    f.src = BASE + encodeURIComponent(slug) + '?embed=1' + (location.search ? '&' + location.search.slice(1) : '');
    f.title = 'Funnel'; f.loading = 'lazy'; f.allow = 'clipboard-write';
    f.style.cssText = 'display:block;width:100%;height:640px;border:0;background:transparent;transition:height 200ms ease';
    box.appendChild(f);
    window.addEventListener('message', function(e){ if(e.source === f.contentWindow && e.data && e.data.taptell === 'height') f.style.height = Math.ceil(e.data.h) + 'px'; });
  }

  function init(C){
    getOutbox(C);
    [].slice.call(document.querySelectorAll('[data-taptell]:not([data-tt-ready])')).forEach(function(box){
      box.setAttribute('data-tt-ready', '');
      var slug = box.getAttribute('data-taptell'), mode = box.getAttribute('data-mode') || 'inline', mw = +box.getAttribute('data-max-width') || 0;
      if(mw){ box.style.maxWidth = mw + 'px'; box.style.marginLeft = 'auto'; box.style.marginRight = 'auto'; }
      if(mode === 'iframe') return iframe(box, slug);
      /* window.TapTellData[slug]: Funnel-Daten direkt von der Seite (Tests, Vorschau) */
      var local = window.TapTellData && window.TapTellData[slug];
      if(!local && !C.supabaseUrl) return;
      (local ? Promise.resolve(local) : rpc(C, 'get_public_funnel', {p_slug:slug})).then(function(F){
        if(!F){ return; }
        fonts(F);
        if(mode === 'popup') popup(box, F, slug, C);
        else if(mode === 'chat') chat(box, F, slug, C);
        else mountInto(box, F, slug, C, {offset:+box.getAttribute('data-offset') || 16, radius:+box.getAttribute('data-radius') || 0});
      });
    });
  }
  var go = function(){ config().then(init); };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  window.TapTell = {refresh:go};
})();
