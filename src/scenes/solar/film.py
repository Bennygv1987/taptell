# Kamerafahrt für taptell.de/immersive-funnels: python: blender -b --factory-startup -P film.py -- <quer|hoch> <anzahl> <breite> <spp> <ziel> [schritt] [start]
import sys, os; P=os.path.dirname(os.path.abspath(__file__))+'/'
exec(open(P+'scene.py').read().replace('__file__',repr(P+'scene.py')))
A=sys.argv[sys.argv.index('--')+1:]; FMT=A[0]; N=int(A[1]); WPX=int(A[2]); SPP=int(A[3]); OUT=A[4]; STEP=int(A[5]) if len(A)>5 else 1; ST=int(A[6]) if len(A)>6 else 0
Q=FMT=='quer'; os.makedirs(OUT,exist_ok=True)
sm=lambda x:max(0,min(1,x))**2*(3-2*max(0,min(1,x)))
def span(t,a,b): return sm((t-a)/(b-a))
pc=bpy.data.cameras.new('film'); PO=bpy.data.objects.new('film',pc); sc.collection.objects.link(PO); sc.camera=PO; pc.lens=50; pc.sensor_fit='HORIZONTAL'; pc.dof.use_dof=True; pc.clip_end=300
# t, Azimut, Höhe, Abstand, Ziel, Versatz x/y, Blende
K=[(0,-56,16,37,(0,0,1.7),0,.095,3),(.10,-63,18,34,(0,0,1.7),0,.09,3),(.25,-121,33,15.6,(-.1,-1.4,3.5),-.245,0,.4),(.41,-106,30,15.2,(.1,-1.4,3.5),-.245,0,.4),(.57,-99,9,13.4,(-.4,-2.6,1.75),-.245,0,.35),(.64,-94,8,12.6,(-.3,-2.6,1.7),-.245,0,.35),(.75,-28,9,11.6,(2.6,.2,1.55),-.245,0,.35),(.80,-30,9,11.8,(2.6,0,1.5),-.245,0,.4),(.88,-46,12,16.8,(2.6,-1.4,1.3),-.245,0,.6),(1,-47,22,36,(0,0,1.7),0,.095,3)] if Q else \
  [(0,-54,17,21,(0,0,1.7),0,.27,3),(.10,-62,19,20,(0,0,1.7),0,.24,3),(.25,-120,35,12.5,(-.1,-1.4,3.7),0,.24,.4),(.41,-106,32,12,(.1,-1.4,3.7),0,.24,.4),(.57,-99,9,9.8,(-.9,-2.6,1.55),0,.22,.3),(.64,-94,8,9.4,(-.7,-2.6,1.5),0,.22,.3),(.75,-28,10,9.6,(2.6,.1,1.45),0,.22,.3),(.80,-30,10,9.8,(2.6,-.1,1.4),0,.22,.35),(.88,-46,13,13.5,(2.9,-1.6,1.2),0,.24,.5),(1,-46,25,21.5,(0,0,1.5),0,.27,3)]
def flat(k): return [k[1],k[2],math.log(k[3]),*k[4],k[5],k[6],math.log(k[7])]
KT=[k[0] for k in K]; KV=[flat(k) for k in K]
def cam_at(t):
    # monotone kubische Interpolation: weich, ohne Überschwingen
    n=len(KT); i=max(0,min(n-2,next((j for j in range(n-1) if t<=KT[j+1]),n-2))); out=[]
    for c in range(len(KV[0])):
        s=[(KV[j+1][c]-KV[j][c])/(KT[j+1]-KT[j]) for j in range(n-1)]
        def m(j):
            if j in (0,n-1): return 0
            a,b=s[j-1],s[j]; return 0 if a*b<=0 else 2*a*b/(a+b)
        h=KT[i+1]-KT[i]; u=(t-KT[i])/h; a,b=KV[i][c],KV[i+1][c]
        out.append((2*u**3-3*u*u+1)*a+(u**3-2*u*u+u)*h*m(i)+(-2*u**3+3*u*u)*b+(u**3-u*u)*h*m(i+1))
    az,el,ld,x,y,z,sx,sy,lf=out; az=math.radians(az); el=math.radians(el); D_=math.exp(ld); v=Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)))
    PO.location=Vector((x,y,z))+v*D_; PO.rotation_euler=v.to_track_quat('Z','Y').to_euler(); pc.shift_x=sx; pc.shift_y=sy; pc.dof.focus_distance=D_; pc.dof.aperture_fstop=math.exp(lf)
def snap():
    e=RP.color_ramp.elements
    return dict(v=SO.rotation_euler.to_quaternion(),en=sun.energy,co=list(sun.color),an=sun.angle,c0=list(e[0].color),c1=list(e[1].color),st=BG.inputs['Strength'].default_value,fe=fill.energy,fc=list(fill.color),ex=sc.view_settings.exposure)
day(0); LA=snap(); day(.72); LB=snap(); dusk(); LC=snap()
def light(a,b,u):
    L=lambda k:[lerp(p,q,u) for p,q in zip(a[k],b[k])]; e=RP.color_ramp.elements
    SO.rotation_euler=a['v'].slerp(b['v'],u).to_euler(); sun.energy=lerp(a['en'],b['en'],u); sun.color=L('co'); sun.angle=lerp(a['an'],b['an'],u); e[0].color=L('c0'); e[1].color=L('c1'); BG.inputs['Strength'].default_value=lerp(a['st'],b['st'],u); fill.energy=lerp(a['fe'],b['fe'],u); fill.color=L('fc'); sc.view_settings.exposure=lerp(a['ex'],b['ex'],u)
PL=[p.location.copy() for p in PV['sattel']]; NRM=[p.matrix_world.to_quaternion()@Vector((0,0,1)) for p in PV['sattel']]
bpy.context.view_layer.update(); NRM=[p.matrix_world.to_quaternion()@Vector((0,0,1)) for p in PV['sattel']]
BT=[o for o in bpy.data.collections['speicher'].objects if not o.name.startswith('spr')]; BL=[o.location.copy() for o in BT]; CL=CAR.location.copy()
show('sattel',20,True,True)
def frame(t):
    cam_at(t)
    if t<.43: light(LA,LB,span(t,.10,.36))
    else: light(LB,LC,span(t,.43,.57))
    for i,p in enumerate(PV['sattel']):
        a=.175+i*.0098; u=max(0,min(1,(t-a)/.045)); e=1-(1-u)**3; hid=u<=0; p.hide_render=hid
        for c in p.children: c.hide_render=hid
        p.location=PL[i]+NRM[i]*(1.15*(1-e))
    r=[span(t,.505+i*.03,.53+i*.03) for i in (0,2,1)]; glow(0,0,0)
    for i in range(3): MATS['glas%d'%i].node_tree.nodes['stark'].inputs[1].default_value=9*r[i]*(1,.85,.95)[i]
    E('lampe',14*r[0]); b=span(t,.715,.755); hb=b<=0
    for o,l in zip(BT,BL): o.hide_render=hb; o.location=l+Vector((.75*(1-b),0,0))
    E('led',9*span(t,.755,.775)); c=span(t,.79,.875); CAR.location=CL+Vector((0,-3.4*(1-c),0)); bpy.data.collections['auto'].hide_render=t<.785; E('scheinw',26*(1 if t<.93 else .5)); E('rueckl',4)
sc.render.resolution_x=WPX; sc.render.resolution_y=round(WPX*(9/16 if Q else 16/9)); sc.cycles.samples=SPP; sc.cycles.adaptive_threshold=.025
import time; t0=time.time()
for i in range(ST,N,STEP):
    f=OUT+'/%03d.png'%i
    if os.path.exists(f): continue
    frame(i/(N-1)); sc.render.filepath=f; bpy.ops.render.render(write_still=True)
print('FERTIG',time.time()-t0,flush=True)
