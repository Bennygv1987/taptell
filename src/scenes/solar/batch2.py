# Zusatzbilder nach raw2/: Haustypen, Tür, Bewohner, Wärmepumpe, Gerüst. Aufruf wie batch.py; mit "-- probe" klein und schnell
import os,sys,time; P=os.path.dirname(os.path.abspath(__file__))+'/'; R=P+'raw2/'; os.makedirs(R,exist_ok=True)
exec(open(P+'extrascene.py').read()); from bpy_extras.object_utils import world_to_camera_view as w2c
t0=time.time(); go=lambda n,spp=128: shot(R+n+'.png',1200,24 if 'probe' in sys.argv else spp)
# Nachbarhaus: je Dach bei drei Sonnenständen und abends, dazu dasselbe Bild ohne
for k in KINDS:
    for i in range(4):
        dusk() if i==3 else day(i/2)
        garten(); show(k,0 if i<3 else 12); xs(); go('no_%s_%d'%(k,i)); garten('nb'); xs('nb_'+k); go('nb_%s_%d'%(k,i))
garten(); print('NB',time.time()-t0,flush=True)
for h in ('mfh','halle'):
    day(0); big(h,False); go('h_%s_0'%h); glow(.55,0,0); go('h_%s_l'%h); day(.8); big(h,True); go('h_%s_1'%h); dusk(); glow(1,0,0); big(h,True); go('h_%s_n'%h)
garten(); show('sattel',0); day(0); xs('tuer_innen','tuer_blatt'); MATS['innen'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=2.4
for i in range(5): DOOR.rotation_euler=(0,0,-math.radians((0,22,48,72,92)[i])); go('t_%d'%i)
print('HAUS',time.time()-t0,flush=True)
# Wärmepumpe: Gerät als Differenz, Lüfter in sechs Stellungen
for n,l in (('d',lambda:day(.8)),('n',lambda:(dusk(),glow(0,1,0)))):
    l(); show('sattel',12); xs(); go('wo'+n)
    for i in range(6): FAN.rotation_euler=(math.radians(-20*i),0,0); xs('wp'); go('w%s_%d'%(n,i))
# Freigestellte Teile: Boden und Hauswand fangen nur den Schatten
show('sattel',0,base=False); use('fang'); f=[box('fang',(9.6,9.6,.02),(0,0,.045),MATS['putz'],0),box('fang',(5.4,.02,2.45),(-.6,HY0-.01,1.28),MATS['putz'],0)]
for o in f: o.is_shadow_catcher=True
for i,t in enumerate((.1,.8)):
    day(t); f[1].hide_render=True
    for q in PEOPLE: xs(q); go('%s_%d'%(q,i))
    f[1].hide_render=False
    for g in range(3): xs('ger%d'%g); go('g%d_%d'%(g,i))
for o in f: o.hide_render=True
C.view_layer.update(); pt=lambda *v:(lambda q:[round(q.x*1200,1),round((1-q.y)*984,1)])(w2c(sc,CO,Vector(v)))
json.dump({'fan':pt(HX1+.67,1.78,.6),'door':pt(1.3,HY0-.2,1.2),'wp':pt(2.5,1.3,.35),'wall':pt(2.2,.62,.3)},open(R+'pts.json','w')); print('DONE',time.time()-t0,flush=True)
