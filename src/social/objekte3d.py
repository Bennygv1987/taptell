"""3D-Objekte für Social Media: einzelne, echt wirkende Gegenstände, freigestellt für weißen Grund. Weiß, Aluminium, Chrom, Glas, etwas Eiche.
Violett höchstens als kleiner Akzent. Keine bunten Szenen, keine Spielzeug-Formen, dünne Kanten, echte Proportionen.
1. python3 src/social/objekte3d.py                 baut die bedruckten Flächen (Aufsteller, Schild, Rechnung …) mit echtem QR-Code zu taptell.de
2. Blender -b --factory-startup -P src/social/objekte3d.py -- [--klein] [name …]     rendert src/social/motive/o-<name>.webp
Neues Objekt: Funktion o_<name>() ergänzen (Boden z = 0, Vorderseite nach -y)."""
import math, os, sys
HIER=os.path.dirname(os.path.abspath(__file__)); FL=os.path.join(HIER,'motive','flaechen')
try: import bpy
except ImportError: bpy=None

# ---------- 1. Bedruckte Flächen ----------
if bpy is None:
    import subprocess; from concurrent.futures import ThreadPoolExecutor
    from bauen import knipsen, SYM, ROOT
    os.makedirs(FL,exist_ok=True); qr=os.path.join(FL,'qr.png')
    js="""ObjC.import('CoreImage');ObjC.import('AppKit');var f=$.CIFilter.filterWithName('CIQRCodeGenerator');f.setValueForKey($('https://taptell.de').dataUsingEncoding(4),'inputMessage');f.setValueForKey($('M'),'inputCorrectionLevel');
    var i=f.outputImage.imageByApplyingTransform($.CGAffineTransformMakeScale(24,24)),r=$.NSBitmapImageRep.alloc.initWithCIImage(i);r.representationUsingTypeProperties(4,$()).writeToFileAtomically($('%s'),true);'ok'"""%qr
    subprocess.run(['osascript','-l','JavaScript','-e',js],check=True,capture_output=True)
    CSS="<style>@font-face{font-family:Inter;src:url(file://"+ROOT+"/assets/fonts/inter-latin-var.woff2);font-weight:100 900}*{box-sizing:border-box;margin:0;padding:0}body{font-family:Inter;color:#1d1d1f;letter-spacing:-.035em;overflow:hidden;background:#fff}i{font-style:normal;display:block}img{display:block;image-rendering:pixelated}.s svg{height:100%;display:block}.m{position:absolute;inset:100px 0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}</style>"
    Q=f'<img src="file://{qr}" style="width:%dpx">'
    F=dict(
     aufsteller=(700,1000,f'<div class="m"><b style="font-size:104px;line-height:1;font-weight:680">Wie war’s?</b><p style="font-size:38px;color:#6e6e73;margin:26px 0 52px;letter-spacing:-.02em">Scannen und kurz sagen.</p>{Q%430}<i class="s" style="height:56px;margin-top:62px;color:#5b3df5">{SYM}</i></div>'),
     schild=(1200,620,'<div class="m"><b style="font-size:148px;line-height:1;font-weight:660">Geschlossen</b><p style="font-size:50px;color:#6e6e73;margin-top:34px;letter-spacing:-.02em">Montag ab 8 Uhr wieder da.</p></div>'),
     kalender=(800,800,'<div class="m"><b style="font-size:92px;line-height:1;font-weight:640;color:#5b3df5;letter-spacing:-.02em">März</b><b style="font-size:430px;line-height:1;font-weight:560;letter-spacing:-.06em">15</b></div>'),
     neujahr=(800,800,'<div class="m"><b style="font-size:92px;line-height:1;font-weight:640;color:#5b3df5;letter-spacing:-.02em">Januar</b><b style="font-size:430px;line-height:1;font-weight:560;letter-spacing:-.06em">1</b></div>'),
     fruehling=(800,800,'<div class="m"><b style="font-size:92px;line-height:1;font-weight:640;color:#5b3df5;letter-spacing:-.02em">März</b><b style="font-size:430px;line-height:1;font-weight:560;letter-spacing:-.06em">20</b></div>'),
     zettel=(1000,1100,'<div style="position:absolute;inset:100px 0;padding:120px 100px;font-family:Bradley Hand,Noteworthy,cursive;font-weight:700;letter-spacing:0;color:#23233a"><p style="font-size:112px;line-height:1.15;margin-bottom:70px">Willst du mit mir gehen?</p>'+''.join(f'<p style="font-size:98px;display:flex;align-items:center;gap:44px;margin-bottom:34px"><i style="width:84px;height:84px;border:8px solid #23233a;border-radius:12px;display:grid;place-items:center;color:#5b3df5;font-size:120px;line-height:0">{h}</i>{t}</p>' for t,h in (('Ja','✓'),('Nein',''),('Vielleicht','')))+'</div>'),
     angebot=(700,990,f'<div style="padding:70px 66px;margin-top:100px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:66px;font-weight:660">Angebot</b><i class="s" style="height:62px;color:#5b3df5">{SYM}</i></div><p style="font-size:30px;color:#6e6e73;margin:18px 0 54px;letter-spacing:-.01em">Neues Bad, 5 bis 8 m²</p>'+''.join(f'<p style="display:flex;justify-content:space-between;align-items:center;font-size:33px;font-weight:560;padding:27px 0;border-top:3px solid #ececf0;letter-spacing:-.02em">{t}<i style="width:{w}px;height:17px;border-radius:9px;background:#cfcfd8"></i></p>' for t,w in (('Dusche statt Wanne',92),('Fliesen, hell',70),('Waschtisch doppelt',84),('Alles ausbauen',62)))+'<p style="display:flex;justify-content:space-between;align-items:center;font-size:40px;font-weight:680;padding:34px 0;border-top:6px solid #1d1d1f">Gesamt<i style="width:150px;height:26px;border-radius:13px;background:#5b3df5"></i></p></div>'),
     aushang=(900,1100,f'<div class="m" style="justify-content:flex-start;padding-top:96px"><b style="font-size:124px;line-height:1.02;font-weight:680">Wir suchen<br>dich.</b><p style="font-size:44px;color:#6e6e73;margin:30px 0 46px;letter-spacing:-.02em">Scannen, antippen, beworben.</p>{Q%430}</div>'),
     frei=(900,620,f'<div class="m" style="flex-direction:row;gap:64px;text-align:left"><b style="font-size:142px;line-height:1.02;font-weight:680">Noch<br>frei.</b>{Q%330}</div>'),
     nacht=(620,1000,f'<div class="m" style="background:#5b3df5;color:#fff"><b style="font-size:92px;line-height:1.05;font-weight:680;margin-top:60px">Gut<br>geschlafen?</b><i style="background:#fff;padding:26px;border-radius:26px;margin-top:60px">{Q%330}</i></div>'),
     etikett=(620,1000,f'<div class="m"><b style="font-size:104px;line-height:1.05;font-weight:680;margin-top:60px">Passt’s<br>nicht?</b><p style="font-size:38px;color:#6e6e73;margin:26px 0 44px;letter-spacing:-.02em">Sag es uns kurz.</p>{Q%340}</div>'),
     faxblatt=(900,1000,'<div style="padding:80px 80px;margin-top:100px"><p style="font:700 34px Menlo;letter-spacing:0;color:#55555c">AN: DEIN BETRIEB</p><b style="display:block;font:700 92px Menlo;letter-spacing:-.04em;margin:44px 0">NEUE ANFRAGE</b>'+''.join(f'<i style="height:20px;background:#b9b9c2;margin-bottom:30px;width:{w}%"></i>' for w in (92,78,86,60,80))+'</div>'),
     rechnung=(700,990,f'<div style="padding:70px 66px;margin-top:100px"><i class="s" style="height:62px;color:#5b3df5">{SYM}</i><b style="display:block;font-size:66px;margin:56px 0 44px;font-weight:660">Rechnung</b>'+''.join(f'<i style="height:15px;border-radius:9px;background:#dcdce2;margin-bottom:23px;width:{w}%"></i>' for w in (88,72,80,56))+f'<div style="display:flex;align-items:flex-end;justify-content:space-between;margin-top:70px"><i style="height:19px;width:32%;border-radius:9px;background:#1d1d1f"></i>{Q%230}</div></div>'),
     karte=(1000,600,f'<div style="position:absolute;inset:100px 0;padding:74px 78px;display:flex;justify-content:space-between;align-items:flex-end"><div style="align-self:stretch;display:flex;flex-direction:column;justify-content:space-between"><i class="s" style="height:92px;color:#5b3df5">{SYM}</i><div><b style="font-size:56px;font-weight:660">Dein Betrieb</b><p style="font-size:35px;color:#6e6e73;margin-top:14px;letter-spacing:-.02em">Scan statt Abtippen</p></div></div>{Q%310}</div>'),
     bus=(700,700,f'<div class="m">{Q%560}</div>'),
     plane=(1400,800,f'<div class="m" style="background:#5b3df5;color:#fff;flex-direction:row;gap:84px;text-align:left"><b style="font-size:118px;line-height:1.04;font-weight:680">Wir bauen<br>hier.</b><i style="background:#fff;padding:30px;border-radius:26px">{Q%360}</i></div>'),
     fenster=(1200,620,f'<div class="m" style="flex-direction:row;gap:90px;text-align:left"><div><b style="font-size:124px;line-height:1.04;font-weight:660">Gerade<br>zu?</b><p style="font-size:46px;color:#6e6e73;margin-top:30px;letter-spacing:-.02em">Scannen geht immer.</p></div>{Q%360}</div>'),
     band=(1200,600,'<div style="position:absolute;inset:100px 0">'+''.join(f'<i style="position:absolute;left:{30+x*28.5:.1f}px;bottom:0;width:{7 if x%5==0 else 4}px;height:{330 if x%10==0 else 250 if x%5==0 else 160}px;background:#1d1d1f"></i>' for x in range(41))+''.join(f'<b style="position:absolute;left:{30+x*285-34}px;top:60px;font-size:150px;font-weight:620;width:{150}px">{x}</b>' for x in (1,2,3))+'</div>'))
    def bau(n): b,h,t=F[n]; knipsen(CSS+t,os.path.join(FL,n+'.png'),b,h,2)
    with ThreadPoolExecutor(5) as ex: list(ex.map(bau,F))
    print('OK',', '.join(F)); sys.exit()

# ---------- 2. Blender ----------
import numpy as np
from mathutils import Vector
R=math.radians; A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []; KL='--klein' in A; A=[a for a in A if a[0]!='-']
def lin(h): return [((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (1,3,5))]+[1]
def stoff(n,c,r,metall=0,coat=0,bump=0,skala=140,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin(c); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=metall; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.04
    for q,v in k.items(): b.inputs[q.replace('_',' ')].default_value=v
    if bump: no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=skala; no.inputs['Detail'].default_value=5; bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bump; bu.inputs['Distance'].default_value=.004; nt.links.new(no.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    M[n]=m; return m
def neu():
    global M,sc,COL; bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; COL=sc.collection.objects; M={}
    stoff('weiss','#f3f3f5',.38,bump=.12); stoff('lack','#f7f7f9',.16,coat=.9); stoff('keramik','#fafafb',.12,coat=1); stoff('alu','#cfd0d5',.24,1); stoff('chrom','#e9eaee',.035,1); stoff('dunkel','#141417',.12,coat=1); stoff('gummi','#1c1c1f',.62,bump=.3); stoff('grau','#a9a9b1',.5); stoff('beton','#b9b8b6',.85,bump=.8,skala=30); stoff('vio','#5b3df5',.3,coat=.4); stoff('leinen','#f4f3f1',.95,bump=1,skala=220); stoff('viostoff','#5b3df5',.92,bump=1,skala=260)
    stoff('acryl','#ffffff',.02,Transmission_Weight=1,IOR=1.45); stoff('scheibe','#dfe7ee',.03,Transmission_Weight=.85,IOR=1.1); stoff('wasser','#e4f4fa',.02,Transmission_Weight=.9,IOR=1.2)
    m=stoff('eiche','#d9b88f',.5); nt=m.node_tree; N=nt.nodes.new; L=nt.links.new; tc=N('ShaderNodeTexCoord'); mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.5,9,9); no=N('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=3; no.inputs['Detail'].default_value=8; no.inputs['Distortion'].default_value=.6; ra=N('ShaderNodeValToRGB'); e=ra.color_ramp.elements; e[0].position=.35; e[0].color=lin('#c39a6b'); e[1].position=.65; e[1].color=lin('#e6cba6'); L(tc.outputs['Object'],mp.inputs[0]); L(mp.outputs[0],no.inputs[0]); L(no.outputs[0],ra.inputs[0]); L(ra.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
def druck(n,r=.5,coat=0):
    m=stoff('d_'+n,'#ffffff',r,coat=coat); nt=m.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.join(FL,n+'.png')); nt.links.new(t.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); return 'd_'+n
def glatt(o):
    for p in o.data.polygons: p.use_smooth=True
def box(p,g,mat,bev=.03,rot=(0,0,0),el=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p); o=bpy.context.object; o.scale=g; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(M[mat]); o.rotation_euler=[R(a) for a in rot]
    b=o.modifiers.new('b','BEVEL'); b.width=min(bev,min(g)/2*.98); b.segments=8; glatt(o); w=o.modifiers.new('w','WEIGHTED_NORMAL'); w.keep_sharp=False; o.parent=el; return o
def dreh(pr,mat,loc=(0,0,0),el=None,s=(1,1,1),rot=(0,0,0),stufen=2):
    N=160; vs=[(r*math.cos(2*math.pi*i/N),r*math.sin(2*math.pi*i/N),z) for r,z in pr for i in range(N)]; fs=[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for j in range(len(pr)-1) for i in range(N)]
    me=bpy.data.meshes.new('d'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('d',me); COL.link(o); me.materials.append(M[mat]); o.location=loc; o.scale=s; o.rotation_euler=[R(a) for a in rot]; glatt(o); o.parent=el
    if stufen: q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=stufen
    return o
def zyl(p,r,h,mat,bev=.02,rot=(0,0,0),el=None):  # Mitte in p, Achse z
    k=min(bev,r*.9,h*.45); pts=[(0,-h/2)]+[(r-k+k*math.sin(R(a)),-h/2+k-k*math.cos(R(a))) for a in range(0,91,15)]+[(r-k+k*math.cos(R(a)),h/2-k+k*math.sin(R(a))) for a in range(0,91,15)]+[(0,h/2)]; return dreh(pts,mat,p,el,rot=rot,stufen=0)
def rohr(pts,r,mat,el=None,ecke=False):
    cu=bpy.data.curves.new('r','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=16; cu.use_fill_caps=True; cu.resolution_u=32; s=cu.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for q,p in zip(s.bezier_points,pts): q.co=p; q.handle_left_type=q.handle_right_type='VECTOR' if ecke else 'AUTO'
    o=bpy.data.objects.new('r',cu); COL.link(o); cu.materials.append(M[mat]); o.parent=el; return o
def umriss(ecken,t,mat,p,bev=.02,el=None):  # aufrechte Form aus (x, z, Radius), Dicke t
    pts=[]
    for i,(x,z,r) in enumerate(ecken):
        a,b,c=Vector((x,z)),Vector(ecken[i-1][:2]),Vector(ecken[(i+1)%len(ecken)][:2]); q0=a+(b-a).normalized()*r; q1=a+(c-a).normalized()*r; pts+=[(1-u)**2*q0+2*u*(1-u)*a+u*u*q1 for u in [j/18 for j in range(19)]]
    cu=bpy.data.curves.new('u','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; s=cu.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
    for q,v in zip(s.points,pts): q.co=(v.x,v.y,0,1)
    cu.extrude=max(.0005,t/2-bev); cu.bevel_depth=bev; cu.bevel_resolution=8; cu.offset=-bev; o=bpy.data.objects.new('u',cu); COL.link(o); cu.materials.append(M[mat]); o.location=p; o.rotation_euler=(R(90),0,0); o.parent=el; return o
def platte(w,h,t,r,mat,p,bev=.02,el=None): return umriss([(-w/2,-h/2,r),(-w/2,h/2,r),(w/2,h/2,r),(w/2,-h/2,r)],t,mat,p,bev,el)
def flaeche(w,h,mat,p,r=0,el=None,bieg=None):
    """bedruckte Fläche nach -y, mit runden Ecken (r) oder gebogen (bieg(u, v) → Versatz in y)"""
    n=48 if bieg else 1; vs=[]; uv=[]; fs=[]
    if r:
        for cx,cz,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
            for i in range(13): x,z=cx+r*math.cos(R(a0+i*7.5)),cz+r*math.sin(R(a0+i*7.5)); vs.append((x,0,z)); uv.append((x/w+.5,z/h+.5))
        fs=[tuple(range(len(vs)))]
    else:
        for j in range(n+1):
            for i in range(n+1): u,v=i/n,j/n; vs.append(((u-.5)*w,bieg(u,v) if bieg else 0,(v-.5)*h)); uv.append((u,v))
        fs=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(n) for i in range(n)]
    me=bpy.data.meshes.new('f'); me.from_pydata(vs,[],fs); l=me.uv_layers.new()
    for q in me.loops: l.data[q.index].uv=uv[q.vertex_index]
    o=bpy.data.objects.new('f',me); COL.link(o); me.materials.append(M[mat]); o.location=p; o.parent=el
    if bieg: glatt(o)
    return o
def leer(p=(0,0,0),rot=(0,0,0)): e=bpy.data.objects.new('e',None); COL.link(e); e.location=p; e.rotation_euler=[R(a) for a in rot]; return e

# ---------- Objekte ----------
def o_aufsteller():
    g=leer(rot=(0,0,-22)); box((0,0,.13),(2.75,1.05,.26),'alu',.035,el=g); a=leer((0,-.02,.2),(-7,0,0)); a.parent=g
    platte(2.4,3.42,.16,.1,'acryl',(0,0,1.75),.02,a); flaeche(2.3,3.29,druck('aufsteller',.45),(0,-.082,1.76),.08,a); platte(2.3,3.29,.02,.08,'weiss',(0,-.07,1.76),.004,a)
def o_fenster(): o_schild('fenster')
def o_schild(n='schild'):
    g=leer((0,0,2),(0,0,-14)); platte(3.9,2.02,.11,.2,'lack',(0,0,0),.035,g); flaeche(3.84,1.98,druck(n,.25,.6),(0,-.0565,0),.18,g)
    for x in (-1.45,1.45): zyl((x,-.06,.8),.075,.06,'chrom',.015,(90,0,0),g); rohr([(x,-.09,.8),(0,-.06,2.12)],.016,'dunkel',g,True)
    zyl((0,-.02,2.14),.13,.22,'chrom',.04,(90,0,0),g)
def o_neujahr(): o_kalender('neujahr')
def o_fruehling(): o_kalender('fruehling')
def o_kalender(n='kalender'):
    g=leer(rot=(0,0,-20)); box((0,0,1.35),(2.7,.62,2.7),'weiss',.3,el=g); flaeche(2.2,2.2,druck(n,.5),(0,-.313,1.33),.2,g)
def o_massband():
    g=leer(rot=(0,0,-26)); umriss([(-1.3,0,.34),(-1.3,2.45,.95),(1.2,2.45,.8),(1.3,0,.16)],1.12,'weiss',(0,0,0),.13,g); umriss([(-1.36,-.03,.36),(-1.36,1.3,.075),(-1.19,1.3,.075),(-1.16,.3,.2),(1.36,.3,.1),(1.36,-.03,.1)],1.18,'gummi',(0,0,0),.04,g)
    zyl((-.08,-.6,1.36),.78,.09,'alu',.03,(90,0,0),g); zyl((-.08,-.65,1.36),.6,.04,'weiss',.015,(90,0,0),g); zyl((-.08,-.675,1.36),.15,.03,'vio',.012,(90,0,0),g)
    f=flaeche(2.1,.82,druck('band',.4,.3),(2.34,0,.2),0,g,lambda u,v:-.1*(1-(2*v-1)**2)); f.rotation_euler=(R(-90),0,0); f.location=(2.34,0,.19); box((3.4,0,.1),(.035,.86,.34),'chrom',.012,el=g)
def o_hahn():
    g=leer(rot=(0,0,-30)); zyl((0,0,.05),.62,.1,'chrom',.04,el=g); zyl((0,0,1.3),.4,2.5,'chrom',.05,el=g); rohr([(0,0,2.0),(1.2,0,2.12),(2.25,0,2.16)],.24,'chrom',g); zyl((2.12,0,1.94),.15,.2,'alu',.03,el=g); zyl((0,0,2.72),.41,.26,'chrom',.06,el=g); l=box((.62,0,2.98),(1.7,.3,.1),'chrom',.045,(0,-7,0),g)
def o_bus():
    v=leer(rot=(0,0,-30)); B=2.05
    umriss([(-2.75,.42,.16),(-2.72,2.78,.42),(1.0,2.78,.5),(1.95,1.72,.4),(2.72,1.42,.42),(2.78,.42,.18)],B,'lack',(0,0,0),.13,v); box((0,0,.42),(5.4,B-.12,.22),'gummi',.06,el=v)
    for s in (-1,1): umriss([(.5,1.68,.08),(.5,2.46,.1),(1.02,2.46,.16),(1.7,1.68,.1)],.03,'dunkel',(0,s*(B/2+.002),0),.01,v)
    w=box((1.49,0,2.2),(.05,1.74,1.16),'dunkel',.02,(0,-41.5,0),v)
    for x in (-1.65,1.8):
        for s in (-1,1): zyl((x,s*(B/2-.05),.46),.6,.12,'gummi',.02,(90,0,0),v); zyl((x,s*(B/2-.03),.42),.47,.26,'gummi',.07,(90,0,0),v); zyl((x,s*(B/2+.09),.42),.3,.05,'alu',.02,(90,0,0),v); zyl((x,s*(B/2+.115),.42),.09,.04,'grau',.015,(90,0,0),v)
    for y in (-.74,.74): box((2.7,y,1.14),(.12,.4,.24),'scheibe',.05,el=v)
    box((2.76,0,.95),(.06,1.0,.2),'dunkel',.02,el=v); flaeche(1.34,1.34,druck('bus',.3,.5),(-1.0,-B/2-.012,1.74),.1,v); box((.2,-B/2-.02,1.5),(.24,.05,.05),'alu',.02,el=v)
    for x in (.36,1.72): box((x,-B/2-.003,1.45),(.012,.01,1.9 if x<1 else .4),'grau',.002,el=v)
def o_bauzaun():
    g=leer(rot=(0,0,-22)); W,H=4.6,3.0
    for x in (-W/2,W/2): rohr([(x,0,.1),(x,0,H)],.055,'alu',g,True); box((x,0,.12),(.42,1.25,.24),'beton',.07,el=g)
    for z in (.42,H): rohr([(-W/2,0,z),(W/2,0,z)],.055,'alu',g,True)
    for i in range(1,24): rohr([(-W/2+i*W/24,0,.42),(-W/2+i*W/24,0,H)],.011,'alu',g,True)
    for i in range(1,6): rohr([(-W/2,0,.42+i*.43),(W/2,0,.42+i*.43)],.011,'alu',g,True)
    flaeche(3.6,2.06,druck('plane',.55),(0,-.08,1.75),0,g,lambda u,v:.05*math.sin(u*9)*math.sin(v*3.1))
def o_angebot(): o_rechnung('angebot')
def o_rechnung(n='rechnung'):
    g=leer((0,0,1.95),(-14,0,-22)); b=lambda u,v:.34*(1-v)**2.2*math.sin(u*2.2+.3)-.1*math.sin(u*3.14); flaeche(2.7,3.82,druck(n,.75),(0,0,0),0,g,b); k=flaeche(2.7,3.82,'weiss',(.1,.07,-.02),0,g,b); k.rotation_euler=(0,R(3),0)
def o_karte():
    g=leer((0,0,.02),(0,0,-24))
    for i,(x,y,z,rx,rz,m) in enumerate(((.25,.75,1.1,-16,-5,'vio'),(0,0,1.06,-24,3,None))):
        k=leer((x,y,z),(rx,0,rz)); k.parent=g; platte(3.4,2.04,.045,.09,m or 'weiss',(0,0,0),.01,k)
        if not m: flaeche(3.36,2.0,druck('karte',.6),(0,-.0235,0),.08,k)
def o_wanne():
    g=leer(rot=(0,0,-18)); S=(1.78,1,1)
    dreh([(0,0),(.9,0),(.97,.03),(1.02,.2),(1.1,.7),(1.21,1.25),(1.33,1.72),(1.345,1.765),(1.325,1.785),(1.3,1.77),(1.19,1.3),(1.07,.75),(.95,.42),(.7,.32),(0,.3)],'keramik',(0,0,0),g,S); dreh([(0,1.42),(1.0,1.42),(1.212,1.42)],'wasser',(0,0,0),g,S,stufen=0)
    x,y=.75,1.5; zyl((x,y,.03),.26,.06,'chrom',.02,el=g); rohr([(x,y,0),(x,y,2.5)],.075,'chrom',g,True)
    rohr([(x,y,2.45),(x,y,2.8),(x-.22,y-.16,3.08),(x-.6,y-.44,3.1),(x-.84,y-.62,2.84),(x-.86,y-.64,2.62)],.075,'chrom',g); zyl((x,y,2.3),.12,.36,'chrom',.03,el=g); rohr([(x+.1,y,2.32),(x+.46,y,2.36)],.034,'chrom',g)
    # Hocker mit Handtüchern
    h=leer((-2.75,-1.0,0),(0,0,14)); h.parent=g; box((0,0,1.02),(1.15,.86,.09),'eiche',.025,el=h)
    for a in (-.46,.46):
        for b in (-.32,.32): box((a,b,.49),(.075,.075,.98),'eiche',.018,el=h)
    for i,(w,d) in enumerate(((.92,.66),(.88,.63),(.84,.6))): box((0,0,1.15+i*.155),(w,d,.15),'leinen',.07,(0,0,(2,-3,1)[i]),h)

def ring(p,r,d,mat,rot=(0,0,0),el=None):
    bpy.ops.mesh.primitive_torus_add(location=p,major_radius=r,minor_radius=d,major_segments=96,minor_segments=24); o=bpy.context.object; o.data.materials.append(M[mat]); o.rotation_euler=[R(a) for a in rot]; glatt(o); o.parent=el; return o
def o_sofa():
    g=leer(rot=(0,0,-24)); box((0,0,.62),(4.5,1.9,.5),'leinen',.12,el=g); box((0,.78,1.2),(4.5,.4,1.5),'leinen',.17,(-5,0,0),g)
    for x in (-1,1):
        box((x*2.28,0,.92),(.42,1.95,1.12),'leinen',.18,el=g); box((x*.99,-.16,1.02),(1.96,1.6,.4),'leinen',.16,el=g); box((x*.99,.4,1.6),(1.9,.42,.95),'leinen',.2,(-13,0,0),g)
        for y in (-.75,.75): zyl((x*2.05,y,.19),.07,.38,'eiche',.02,el=g)
    box((1.35,.02,1.5),(.9,.3,.86),'viostoff',.15,(-20,10,-12),g); h=leer((-.55,-.5,1.26),(0,0,18)); h.parent=g; box((0,0,0),(.42,.86,.05),'dunkel',.024,el=h); box((0,0,.026),(.38,.82,.008),'scheibe',.003,el=h)
def o_krawatte():
    g=leer((0,0,3),(0,0,-10)); umriss([(-.42,1.95,.06),(.42,1.95,.06),(.25,1.32,.05),(-.25,1.32,.05)],.3,'viostoff',(0,-.06,0),.09,g); umriss([(-.23,1.4,.03),(.23,1.4,.03),(.47,-.32,.02),(-.4,-.02,.02)],.14,'viostoff',(0,0,0),.05,g)
    k=leer((.34,-.05,-1.22),(0,-17,0)); k.parent=g; umriss([(-.4,.72,.02),(.47,.42,.02),(.66,-.75,.05),(.05,-1.45,.04),(-.56,-.75,.05)],.14,'viostoff',(0,0,0),.05,k)
    s=leer((1.42,-.12,.1),(0,-68,0)); s.parent=g
    for a,v in ((13,1),(-13,-1)):
        h=leer((0,-.05*v,0),(0,a,0)); h.parent=s; umriss([(-.1,-.32,.03),(.13*v if v>0 else .1,-.32,.03),(.12,.5,.05),(-.02*v,2.0,.02),(-.12,.5,.05)],.06,'chrom',(0,0,0),.02,h); ring((-.2*v,0,-.78),.34,.075,'dunkel',(90,0,0),h); rohr([(0,0,-.25),(-.1*v,0,-.5)],.075,'dunkel',h,True)
    zyl((0,-.13,0),.1,.08,'alu',.02,(90,0,0),s)
def o_zettel():
    g=leer((0,0,1.75),(-13,0,-20)); flaeche(3.3,3.0,druck('zettel',.85),(0,0,0),0,g,lambda u,v:.16*abs(v-.5)*2+.13*abs(u-.5)*2-.05*math.sin(u*9)*v); s=leer((1.5,-1.35,-1.42),(0,0,0)); s.parent=g
    k=leer((1.6,-1.5,.11),(90,0,62)); zyl((0,0,0),.1,2.5,'vio',.04,el=k); zyl((0,0,1.3),.085,.34,'chrom',.07,el=k); zyl((0,0,-1.32),.07,.2,'chrom',.05,el=k); box((0,.12,.75),(.05,.03,.9),'chrom',.012,el=k)
def o_aushang():
    g=leer((0,0,2.3),(0,0,-15)); flaeche(3.2,3.2,druck('aushang',.8),(0,-.03,.42),0,g,lambda u,v:-.05*(1-v)**2-.02*math.sin(u*6))
    for i in range(7):
        if i==4: continue
        o=flaeche(.44,.95,'weiss',(-1.371+i*.457,-.1-.03*(i%3),-1.63),0,g,lambda u,v:-.16*(1-v)**2); o.rotation_euler=(R(-3-3*(i%2)),R((0,2,-3,1,0,-2,3)[i]),0)
        for z in (.18,.02,-.14): box((-1.371+i*.457+.16*0-.08+z*.8,-.17-.03*(i%3),-1.6),(.035,.012,.6),'grau',.004,(-5,0,0),g)
    for x in (-1.35,1.35): zyl((x,-.1,1.82),.13,.12,'vio',.05,(90,0,0),g)
def o_stuhl():
    g=leer(rot=(0,0,-32)); box((0,0,1.72),(1.75,1.65,.11),'eiche',.05,el=g)
    for x in (-1,1): rohr([(x*.72,-.68,1.7),(x*.82,-.8,0)],.07,'eiche',g,True); rohr([(x*.72,.72,0),(x*.74,.72,1.7),(x*.74,.95,3.35)],.07,'eiche',g)
    b=flaeche(1.62,.7,'eiche',(0,.86,3.08),0,g,lambda u,v:.16*(1-(2*u-1)**2)); q=b.modifiers.new('d','SOLIDIFY'); q.thickness=.09; b.rotation_euler=(R(-8),0,0)
    box((0,.0,1.35),(1.5,.06,.12),'eiche',.03,el=g); h=leer((0,.72,2.55),(-8,0,0)); h.parent=g; platte(1.25,.84,.03,.07,'weiss',(0,0,0),.008,h); flaeche(1.22,.82,druck('frei',.6),(0,-.018,0),.06,h)
    for x in (-.45,.45): rohr([(x,0,.36),(x*.8,.02,.62)],.012,'dunkel',h,True)
def o_eier():
    pr=[(0,0)]+[(.62*math.sin(R(a))*(1-.13*math.cos(R(180-a))*-1 if a<0 else 1-.16*(-math.cos(R(a)))),.86-.86*math.cos(R(a))*(1 if a<90 else 1.12)) for a in range(6,175,6)]+[(0,.86+.86*1.12)]
    for x,y,m,rx,rz in ((-1.35,.1,'keramik',0,0),(0,-.25,'vio',0,0),(1.36,.15,'alu',0,0)):
        dreh([(0,0),(.16,0),(.5,.05),(.56,.12),(.4,.2),(.2,.32),(.18,.44),(.3,.56),(.5,.78),(.56,.98),(.53,1.0),(.46,.8),(.24,.6),(0,.56)],'keramik',(x,y,0)); dreh(pr,m,(x,y,.62),s=(.86,.86,.86))
def o_fax():
    g=leer(rot=(0,0,-26)); umriss([(-1.25,0,.12),(-1.25,.62,.16),(.45,1.12,.18),(1.25,1.12,.16),(1.25,0,.12)],3.5,'weiss',(0,0,0),.09,leer(rot=(0,0,90))) ; e=[o for o in sc.objects if o.type=='EMPTY'][-1]; e.parent=g
    h=leer((-1.22,-.12,.95),(16.4,0,0)); h.parent=g; box((0,0,.3),(.5,2.0,.2),'gummi',.09,el=h)
    for y in (-.74,.74): box((0,y,.17),(.6,.56,.36),'gummi',.13,el=h)
    for i in range(3):
        for j in range(4): box((.15+i*.3,-.95+j*.27,.735+j*.0795),(.2,.17,.07),'grau',.03,(16.4,0,0),g)
    box((1.32,-.45,.9),(.5,.7,.05),'dunkel',.02,(16.4,0,0),g); box((1.32,-1.02,.735),(.5,.16,.07),'vio',.03,(16.4,0,0),g)
    f=flaeche(2.0,2.25,druck('faxblatt',.8),(.45,.92,2.12),0,g,lambda u,v:.4*v**2+.03*math.sin(u*5))
def o_schluessel():
    g=leer((0,0,2.2),(0,0,-14)); ring((0,0,1.35),.42,.035,'chrom',(90,0,18),g); k=leer((-.42,-.06,1.02),(0,16,0)); k.parent=g
    ring((0,0,-.42),.42,.105,'alu',(90,0,0),k); rohr([(0,0,-.88),(0,0,-3.0)],.095,'alu',k,True); zyl((0,0,-.98),.15,.12,'alu',.03,el=k); box((.24,0,-2.78),(.42,.09,.16),'alu',.02,el=k); box((.2,0,-2.42),(.34,.09,.14),'alu',.02,el=k); box((.17,0,-2.6),(.12,.09,.5),'alu',.02,el=k)
    t=leer((.62,-.1,1.0),(0,-13,0)); t.parent=g; platte(1.55,2.5,.09,.26,'vio',(0,0,-1.42),.03,t); flaeche(1.5,2.42,druck('nacht',.45,.4),(0,-.048,-1.42),.24,t); zyl((0,-.05,-.36),.1,.03,'chrom',.01,(90,0,0),t); rohr([(0,-.08,-.36),(-.12,0,.1),(-.3,.02,.2)],.02,'chrom',t)
def o_buegel():
    g=leer((0,0,2.4),(0,0,-15)); rohr([(-1.95,0,.18),(-1.2,0,.62),(-.25,0,1.02),(0,0,1.08),(.25,0,1.02),(1.2,0,.62),(1.95,0,.18)],.13,'eiche',g); rohr([(-1.75,0,.22),(1.75,0,.22)],.05,'chrom',g,True)
    rohr([(0,0,1.08),(0,0,1.62),(.3,0,1.86),(.36,0,2.2),(.05,0,2.48),(-.28,0,2.3),(-.32,0,2.12)],.05,'chrom',g); t=leer((.5,-.13,.2),(0,-7,0)); t.parent=g; rohr([(0,.1,.02),(0,0,-.42)],.014,'dunkel',t,True)
    platte(1.32,2.1,.035,.12,'weiss',(0,0,-1.32),.01,t); flaeche(1.29,2.06,druck('etikett',.6),(0,-.02,-1.32),.11,t); zyl((0,-.025,-.42),.06,.02,'chrom',.008,(90,0,0),t)
def o_gedeck():  # gedeckter Tisch: Teller, Besteck, Glas, dahinter der Aufsteller
    dreh([(0,.07),(1.15,.07),(1.3,.1),(1.5,.2),(1.92,.3),(1.95,.33),(1.9,.35),(1.48,.26),(1.24,.17),(0,.15)],'keramik',(0,-1.1,0)); dreh([(0,.17),(.7,.17),(.84,.22),(1.16,.34),(1.2,.37),(1.15,.39),(.8,.29),(.66,.25),(0,.25)],'keramik',(0,-1.1,.1))
    m=leer((2.45,-1.1,.06),(-90,0,4)); umriss([(-.13,-1.5,.12),(.13,-1.5,.12),(.12,.05,.05),(.2,.2,.08),(.2,1.3,.2),(-.1,1.62,.08),(-.12,.05,.05)],.07,'chrom',(0,0,0),.025,m)
    f=leer((-2.45,-1.1,.06),(-90,0,-4)); umriss([(-.13,-1.5,.12),(.13,-1.5,.12),(.07,.2,.04),(.27,.62,.12),(.27,.8,.05),(-.27,.8,.05),(-.27,.62,.12),(-.07,.2,.04)],.06,'chrom',(0,0,0),.02,f)
    for i in range(4): umriss([(-.045,0,.02),(.045,0,.02),(.03,.9,.02),(-.03,.9,.02)],.055,'chrom',(-.215+i*.143,0,.74),.018,f)
    dreh([(0,0),(.4,0),(.44,.03),(.52,1.4),(.5,1.41),(.42,.1),(0,.09)],'acryl',(2.25,1.35,0)); dreh([(0,.1),(.415,.1),(.47,.95),(0,.95)],'wasser',(2.25,1.35,0),stufen=0)
    a=leer((-.35,1.55,0)); vor=set(sc.objects); o_aufsteller()
    for o in set(sc.objects)-vor:
        if o.parent is None: o.parent=a
def o_helm():
    g=leer(rot=(0,0,-28)); s=(1,1.2,1); dreh([(1.42,.32),(1.4,.62),(1.28,1.05),(1.02,1.45),(.62,1.72),(.25,1.8),(0,1.81)],'lack',(0,0,0),g,s); dreh([(1.36,.3),(1.42,.28),(1.62,.24),(1.66,.27),(1.62,.31),(1.44,.36)],'lack',(0,0,0),g,(1,1.22,1))
    dreh([(0,0),(.86,0),(.98,.02),(1,.045),(.98,.07),(.86,.08),(0,.1)],'lack',(0,-1.28,.275),g,(1.02,.92,1),(7,0,0))
    for x in (-.34,0,.34): rohr([(x,-1.42,.75),(x,-1.05,1.38),(x,-.4,1.83-.12*abs(x)),(x,.4,1.83-.12*abs(x)),(x,1.05,1.38),(x,1.42,.75)],.07,'lack',g)

# ---------- Studio ----------
def studio(boden=True,hoehe=13):
    dg=bpy.context.evaluated_depsgraph_get(); dg.update(); P=[]
    for o in sc.objects:
        if o.type in ('MESH','CURVE'): e=o.evaluated_get(dg); m=e.to_mesh(); P+=[o.matrix_world@v.co for v in m.vertices]; e.to_mesh_clear()
    lo=Vector([min(p[i] for p in P) for i in range(3)]); hi=Vector([max(p[i] for p in P) for i in range(3)]); z=(lo+hi)/2; g=max(hi-lo)
    ca=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',ca); COL.link(co); sc.camera=co; ca.lens=120; co.location=z+Vector((0,-math.cos(R(hoehe)),math.sin(R(hoehe))))*20; co.rotation_euler=(z-co.location).to_track_quat('-Z','Y').to_euler(); sc.render.resolution_x=sc.render.resolution_y=400 if KL else 1600
    bpy.context.view_layer.update(); ort,_=co.camera_fit_coords(bpy.context.evaluated_depsgraph_get(),[c for p in P[::max(1,len(P)//6000)]+[f(P,key=lambda v:v[i]) for i in range(3) for f in (min,max)] for c in p]); ri=(Vector(ort)-z); co.location=Vector(ort)+(co.location-z).normalized()*ri.length*.24
    def licht(p,e,s,c='#ffffff',form=None):
        l=bpy.data.lights.new('l','AREA'); l.energy=e*(g/4)**2; l.size=s*g/4; l.color=lin(c)[:3]
        if form: l.shape='RECTANGLE'; l.size_y=form*g/4
        o=bpy.data.objects.new('l',l); COL.link(o); o.location=z+Vector(p)*g/4; o.rotation_euler=(z-o.location).to_track_quat('-Z','Y').to_euler()
    licht((-5,-3.5,8),520,4.5); licht((7,-3,3),70,1.6,form=7); licht((2,6,6),180,3); licht((-7,-1,1.5),60,1.2,form=6)
    # Umgebung: Flächen sehen weiches Weiß, Spiegelungen (Chrom, Glas) ein Studio mit dunklem Streifen, sonst wirkt Chrom flach
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; N=nt.nodes.new; L=nt.links.new; bg=nt.nodes['Background']; bg.inputs['Color'].default_value=lin('#f4f3fb'); bg.inputs['Strength'].default_value=.62
    b2=N('ShaderNodeBackground'); b2.inputs['Strength'].default_value=1; tc=N('ShaderNodeTexCoord'); sp=N('ShaderNodeSeparateXYZ'); mr=N('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=-1; ra=N('ShaderNodeValToRGB'); e=ra.color_ramp.elements; e[0].position=0; e[0].color=lin('#f2f2f6'); e[1].position=1; e[1].color=lin('#ffffff')
    for q,c in ((.40,'#dcdce2'),(.485,'#5c5c66'),(.53,'#26262c'),(.60,'#b9b9c2'),(.72,'#ffffff')): x=e.new(q); x.color=lin(c)
    L(tc.outputs['Generated'],sp.inputs[0]); L(sp.outputs['Z'],mr.inputs['Value']); L(mr.outputs[0],ra.inputs[0]); L(ra.outputs[0],b2.inputs['Color']); lp=N('ShaderNodeLightPath'); mi=N('ShaderNodeMixShader'); L(lp.outputs['Is Glossy Ray'],mi.inputs[0]); L(bg.outputs[0],mi.inputs[1]); L(b2.outputs[0],mi.inputs[2]); L(mi.outputs[0],nt.nodes['World Output'].inputs[0])
    if boden: bpy.ops.mesh.primitive_plane_add(size=80); bpy.context.object.is_shadow_catcher=True
    else: bpy.ops.mesh.primitive_plane_add(size=80,location=(0,.35,0),rotation=(R(90),0,0)); bpy.context.object.is_shadow_catcher=True
    sc.render.engine='CYCLES'
    if 'cycles' not in bpy.context.preferences.addons: bpy.ops.preferences.addon_enable(module='cycles')
    p=bpy.context.preferences.addons['cycles'].preferences
    try:
        p.compute_device_type='METAL'; p.get_devices()
        for d in p.devices: d.use=d.type=='METAL'
        sc.cycles.device='GPU'
    except Exception: pass
    sc.cycles.samples=48 if KL else 160; sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'; sc.render.film_transparent=True; sc.cycles.film_transparent_glass=True
    sc.view_settings.view_transform='Standard'; sc.view_settings.exposure=0; sc.render.image_settings.file_format='WEBP'; sc.render.image_settings.color_mode='RGBA'; sc.render.image_settings.quality=94
def auslauf(p):
    """Schatten zu den Bildrändern weich ausblenden, damit nirgends eine Kante steht"""
    im=bpy.data.images.load(p,check_existing=False); w,h=im.size; a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); a=a.reshape(h,w,4)
    k=lambda n,b:(lambda t:t*t*(3-2*t))(np.clip(np.minimum(np.arange(n),np.arange(n)[::-1])/(n*b),0,1)); f=k(w,.14)[None,:]*k(h,.09)[:,None]; a[...,3]*=np.where(a[...,:3].max(-1)<.1,f,1); im.pixels.foreach_set(a.ravel()); im.file_format='WEBP'; im.save(filepath=p,quality=94); bpy.data.images.remove(im)
WAND=('schild','fenster','krawatte','aushang','schluessel','buegel'); HOCH=dict(gedeck=30,sofa=17,fax=22,eier=10,helm=15)
for n in A or [k[2:] for k in list(globals()) if k.startswith('o_')]:
    neu(); globals()['o_'+n](); studio(n not in WAND,HOCH.get(n,13)); sc.render.filepath=os.path.join(HIER,'motive','o-'+n+'.webp'); bpy.ops.render.render(write_still=True); auslauf(sc.render.filepath); print('FERTIG',n)
