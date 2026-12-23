# Rendert alle Zustände nach raw/ (neben dieser Datei). Aufruf siehe LIESMICH.md
import os
P=os.path.dirname(os.path.abspath(__file__))+'/'; os.makedirs(P+'raw',exist_ok=True)
exec(open(P+'scene.py').read().replace('__file__',repr(P+'scene.py')))
import time; from bpy_extras.object_utils import world_to_camera_view as w2c
R=P+'raw/'; W=1200; t0=time.time()
def go(n,spp=144):
    shot(R+n+'.png',W,spp)
for k in KINDS:
    for m in range(21): day(m/20); show(k,m); go('d_%s_%02d'%(k,m))
    dusk()
    for m in range(5,21): show(k,m); go('n_%s_%02d'%(k,m))
    show(k,12)
    for i in range(3):
        glow(0,0,0); MATS['glas%d'%i].node_tree.nodes['stark'].inputs[1].default_value=9*(1,.85,.95)[i]
        if i==0: E('lampe',14)
        go('l_%s_%d'%(k,i),220)
    print('KIND',k,time.time()-t0,flush=True)
# Speicher tags und abends
day(.8); show('sattel',16); go('bd0',200); show('sattel',16,True); go('bd1',200)
dusk(); show('sattel',12); go('bn0',200); show('sattel',12,True); glow(0,1,0); go('bn1',200)
# Auto: Lichtkegel als Differenz, dann freigestellt mit Schattenfänger
dusk(); show('sattel',12,False,True); go('cl0',220); glow(0,0,1); go('cl1',220)
show('sattel',0,False,True,base=False); use('fang'); f=box('fang',(9,12,.02),(3.7,-2.5,.035),MATS['putz'],0); f.is_shadow_catcher=True
day(.8); go('cd',220); dusk(); glow(0,0,1); go('cn',220)
f.hide_render=True; bpy.data.collections['auto'].hide_render=True
pt=lambda *v:(lambda q:[round(q.x*W,1),round((1-q.y)*W*.82,1)])(w2c(sc,CO,Vector(v)))
js={'w':W,'h':round(W*.82),'car0':pt(3.72,-6.95,0),'car1':pt(3.72,-2.55,0),'wb':pt(2.24,-.6,1.1),'port':pt(3.05,-1.35,.80),'cg1':pt(2.35,-.75,.12),'cg2':pt(2.75,-1.1,.1),'bat':pt(2.4,.62,1.5),'bat0':pt(2.4,.62,.3),'batTop':pt(2.16,.62,2.9),'wall':pt(2.2,-.6,.3),'wallb':pt(2.2,.62,.3),'roof':{}}
for k in KINDS:
    js['roof'][k]=[pt(*PV[k][i].matrix_world.translation) for i in range(20)]
    js.setdefault('eave',{})[k]=pt(2.16,.62,{'sattel':3.9,'pult':3.6,'flach':3.3}[k])
json.dump(js,open(P+'raw/pts.json','w'))
# Wolken: weiche Körper, sanft von links beleuchtet
use('wolken'); random.seed(3)
def cloud(bl):
    mb=bpy.data.metaballs.new('wk'); mb.resolution=.09; mb.render_resolution=.05; mb.threshold=.35; o=bpy.data.objects.new('wk',mb); COL.objects.link(o)
    for x,y,z,r in bl: e=mb.elements.new(); e.co=(x,y,z); e.radius=r
    o.location=TG; o.rotation_euler=(0,0,math.pi/4); m=mat('wolke','#ffffff',.9,spec=.15); m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value=.5; mb.materials.append(m); return o
c1=cloud([(-1.9,0,-.1,1.0),(-.9,.1,.35,1.45),(.35,-.1,.6,1.7),(1.5,0,.15,1.3),(2.4,.1,-.15,.85),(.2,-.5,-.1,1.3),(-1.0,-.45,-.15,1.1),(1.1,-.5,-.15,1.1)])
day(.7); sun.energy=5; go('w1',200); c1.hide_render=True
c2=cloud([(-1.2,0,-.05,.95),(-.2,.1,.4,1.35),(.9,0,.1,1.05),(1.6,0,-.1,.7),(.1,-.4,-.1,1.0)]); go('w2',200)
print('DONE',time.time()-t0,flush=True)
