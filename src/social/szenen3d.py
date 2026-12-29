"""3D-Szenen für Social Media im freigegebenen Stil (29.12.2026): runde, dicke Formen, echte Materialien (Holz, Keramik, Lack, Stoff),
weiches Studiolicht, farbiger Grund. Immer 9:16; bauen.py schneidet für 4:5 mittig zu (Folienart „raum“).
Aufruf: Blender -b --factory-startup -P src/social/szenen3d.py -- [--klein] [name …]     Ergebnis: src/social/motive/raum-<name>.webp
Neue Szene: Funktion s_<name>() ergänzen (Boden z = 0, Breite etwa 5) und mit studio(…) abschließen. Alles Wichtige in der unteren Hälfte, oben steht die Headline."""
import bpy, math, sys, random, os
from mathutils import Vector
R=math.radians; HIER=os.path.dirname(os.path.abspath(__file__)); A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []; KL='--klein' in A; A=[a for a in A if a[0]!='-']
def lin(h): return [((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (1,3,5))]+[1]
def stoff(n,c,r=.38,coat=.35,sss=.12,cr=.12,bump=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin(c); b.inputs['Roughness'].default_value=r; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=cr
    b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(1,.6,.5); b.inputs['Subsurface Scale'].default_value=.08
    if bump:  # feine Oberfläche, sonst wirkt es wie Plastik aus dem Rechner
        no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=90; no.inputs['Detail'].default_value=4; bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bump; bu.inputs['Distance'].default_value=.01; nt.links.new(no.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    return m
def holz(n,achse=0,hell='#e9b679',mitte='#d2935a',dunkel='#a9683a'):
    m=stoff(n,mitte,.46,.18,.05,.3); nt=m.node_tree; L=nt.links.new; N=nt.nodes.new; b=nt.nodes['Principled BSDF']
    tc=N('ShaderNodeTexCoord'); oi=N('ShaderNodeObjectInfo'); mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=[.16 if i==achse else 1 for i in range(3)]; add=N('ShaderNodeVectorMath'); mul=N('ShaderNodeVectorMath'); mul.operation='SCALE'; mul.inputs['Scale'].default_value=23
    L(oi.outputs['Random'],mul.inputs[0]); L(tc.outputs['Object'],mp.inputs[0]); L(mp.outputs[0],add.inputs[0]); L(mul.outputs[0],add.inputs[1])
    vz=N('ShaderNodeTexNoise'); vz.inputs['Scale'].default_value=1.1; vz.inputs['Detail'].default_value=3; L(add.outputs[0],vz.inputs[0]); ma=N('ShaderNodeMath'); ma.operation='MULTIPLY'; ma.inputs[1].default_value=17; L(vz.outputs[0],ma.inputs[0]); sn=N('ShaderNodeMath'); sn.operation='SINE'; L(ma.outputs[0],sn.inputs[0])
    fa=N('ShaderNodeTexNoise'); fa.inputs['Scale'].default_value=26; fa.inputs['Detail'].default_value=6; mf=N('ShaderNodeMapping'); mf.inputs['Scale'].default_value=[.12 if i==achse else 1 for i in range(3)]; L(add.outputs[0],mf.inputs[0]); L(mf.outputs[0],fa.inputs[0])
    mi=N('ShaderNodeMath'); mi.operation='MULTIPLY_ADD'; mi.inputs[1].default_value=.2; L(sn.outputs[0],mi.inputs[0]); L(fa.outputs[0],mi.inputs[2])
    ra=N('ShaderNodeValToRGB'); e=ra.color_ramp.elements; e[0].position=.24; e[0].color=lin(dunkel); e[1].position=.74; e[1].color=lin(hell); q=e.new(.48); q.color=lin(mitte); L(mi.outputs[0],ra.inputs[0]); L(ra.outputs[0],b.inputs['Base Color'])
    bu=N('ShaderNodeBump'); bu.inputs['Strength'].default_value=.16; bu.inputs['Distance'].default_value=.02; L(mi.outputs[0],bu.inputs['Height']); L(bu.outputs[0],b.inputs['Normal']); return m
def neu():
    global M,sc,COL; bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; COL=sc.collection.objects; random.seed(4)
    M=dict(holz=holz('holz'),holzz=holz('holzz',2),vio=stoff('vio','#5b3df5',.3,.6),flieder=stoff('flieder','#b3a2ff',.5,.15,bump=.12),weiss=stoff('weiss','#f7f4ef',.3,.6,bump=.05),schirm=stoff('schirm','#efeaff',.35,.5),gelb=stoff('gelb','#ffb21f',.33,.5),pink=stoff('pink','#ff7f93',.4,.3),dunkel=stoff('dunkel','#221c46',.25,.8,0),kaffee=stoff('kaffee','#4a2413',.12,.9),erde=stoff('erde','#4b3227',.9,0,0,bump=.9),metall=stoff('metall','#d9d9e2',.24,.3,0),grau=stoff('grau','#c9c1ea',.45,.2))
    M['metall'].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1
    M['ente']=stoff('ente','#ffd21f',.3,.6); M['gold']=stoff('gold','#ffc24d',.22,.3,0); M['gold'].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1
    M['gummi']=stoff('gummi','#2a2733',.6,.1,0,bump=.15); M['orange']=stoff('orange','#ff7a2f',.35,.5); M['suppe']=stoff('suppe','#f0732a',.2,.7,.2); M['wasser']=stoff('wasser','#7fd6ee',.06,1,.1); M['schaum']=stoff('schaum','#ffffff',.45,.3,.35); M['gruen']=stoff('gruen','#3f9b4f',.4,.4)
    for n,c in (('sofa','#ff8a6e'),('kissen','#ffb52e'),('decke','#f3ecff'),('teppich','#a592ff')):  # Stoff: feines Gewebe und weicher Flaum am Rand
        M[n]=stoff(n,c,.85,0,.05,bump=.7); q=M[n].node_tree.nodes['Principled BSDF']; q.inputs['Sheen Weight'].default_value=.5; q.inputs['Sheen Roughness'].default_value=.4
    def licht_stoff(n,c,k):
        M[n]=stoff(n,c); q=M[n].node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value=lin(c); q.inputs['Emission Strength'].default_value=k
    licht_stoff('schirm_an','#e9e3ff',1.25); licht_stoff('lampe','#ffdf9e',3.2); licht_stoff('scheinwerfer','#fff0b8',1.3)
    g=M['glas']=stoff('glas','#ffffff',.03,0,0); q=g.node_tree.nodes['Principled BSDF']; q.inputs['Transmission Weight'].default_value=1; q.inputs['IOR'].default_value=1.3
def glatt(o):
    for p in o.data.polygons: p.use_smooth=True
def wahl(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def box(p,g,mat,bev=.1,rot=(0,0,0),el=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p); o=bpy.context.object; o.scale=g; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(M[mat]); o.rotation_euler=[R(a) for a in rot]
    b=o.modifiers.new('b','BEVEL'); b.width=min(bev,min(g)/2*.98); b.segments=10; glatt(o); w=o.modifiers.new('w','WEIGHTED_NORMAL'); w.keep_sharp=False
    if el: o.parent=el
    return o
def dreh(pr,mat,loc=(0,0,0),rille=0,anz=0,von=0,bis=0,el=None,stufen=2):
    N=288 if anz else 128; vs=[]; fs=[]
    for r,z in pr:
        for i in range(N): a=2*math.pi*i/N; k=1+(rille*(abs(math.cos(a*anz/2))-.6) if anz and von<=z<=bis and r>.3 else 0); vs.append((r*k*math.cos(a),r*k*math.sin(a),z))
    for j in range(len(pr)-1): fs+=[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for i in range(N)]
    me=bpy.data.meshes.new('d'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('d',me); COL.link(o); me.materials.append(M[mat] if isinstance(mat,str) else mat); o.location=loc; glatt(o)
    s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=stufen if not anz else 1
    if el: o.parent=el
    return o
def platte(w,h,t,r,mat,p,bev=.06,el=None):
    cu=bpy.data.curves.new('p','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; pts=[]
    for cx,cz,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)): pts+=[(cx+r*math.cos(R(a0+i*5)),cz+r*math.sin(R(a0+i*5))) for i in range(19)]
    s=cu.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
    for q,(x,y) in zip(s.points,pts): q.co=(x,y,0,1)
    cu.extrude=max(.001,t/2-bev); cu.bevel_depth=bev; cu.bevel_resolution=8; cu.offset=-bev; o=bpy.data.objects.new('p',cu); COL.link(o); cu.materials.append(M[mat]); o.location=p; o.rotation_euler=(R(90),0,0)
    if el: o.parent=el
    return o
def rohr(pts,r,mat,el=None,bez=True):
    cu=bpy.data.curves.new('r','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=10; cu.use_fill_caps=True; cu.resolution_u=24; s=cu.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for q,p in zip(s.bezier_points,pts): q.co=p; q.handle_left_type=q.handle_right_type='AUTO' if bez else 'VECTOR'
    o=bpy.data.objects.new('r',cu); COL.link(o); cu.materials.append(M[mat])
    if el: o.parent=el
    return o
def leer(p,rot=(0,0,0)): e=bpy.data.objects.new('e',None); COL.link(e); e.location=p; e.rotation_euler=[R(a) for a in rot]; return e
# ---------- Bausteine ----------
def hocker():
    hk=leer((0,0,0),(0,0,-24))
    for i,y in enumerate((-.93,0,.93)): box((0,y,2.0),(4.9,.89,.5),'holz',.15,el=hk)
    for x in (-1.2,1.2): box((x,0,1.66),(.42,2.3,.3),'holz',.1,(0,0,0),hk)
    for x,y in ((-1.75,-.85),(1.75,-.85),(-1.75,.85),(1.75,.85)):
        o=dreh([(0,1.8),(.27,1.8),(.29,1.7),(.27,1.2),(.2,.25),(.2,.06),(.16,0),(0,0)],'holzz',(x,y,0),el=hk); o.rotation_euler=(R(9 if y<0 else -9)*-1,R(9 if x<0 else -9)*-1,0); o.location=(x*1.12,y*1.18,0)
def handy(p,rot,k=1,an_=False):
    ph=leer(p,rot); ph.scale=(k,k,k)
    platte(1.86,3.3,.34,.4,'vio',(0,0,0),.12,ph); platte(1.62,3.05,.08,.31,'schirm_an' if an_ else 'schirm',(0,-.16,0),.03,ph); platte(.5,.13,.05,.062,'dunkel',(0,-.215,1.32),.015,ph)
    platte(1.12,.17,.07,.08,'dunkel',(0,-.21,.88),.03,ph); platte(.74,.17,.07,.08,'dunkel',(0,-.21,.62),.03,ph)
    for i,z in enumerate((.12,-.44,-1.0)):
        an=i==1; platte(1.36,.44,.14 if not an else .2,.17,'weiss' if not an else 'vio',(0,-.235 if not an else -.27,z),.05,ph); platte(.6,.1,.04,.048,'grau' if not an else 'weiss',(-.2,-.32 if not an else -.385,z),.015,ph)
        if an: platte(.27,.27,.08,.134,'gelb',(.47,-.4,z),.03,ph); rohr([(.4,-.46,z),(.455,-.46,z-.055),(.55,-.46,z+.06)],.021,'weiss',ph,False)
        else: 
            bpy.ops.mesh.primitive_torus_add(major_radius=.1,minor_radius=.02,major_segments=64,minor_segments=16,location=(.47,-.32,z),rotation=(R(90),0,0)); k=bpy.context.object; k.parent=ph; k.data.materials.append(M['grau']); glatt(k)
def topf(tx,ty,T):
    dreh([(0,0),(.5,0),(.55,.04),(.56,.12),(.58,.16),(.7,.5),(.78,.95),(.8,1.2),(.79,1.26),(.72,1.27),(.69,1.2),(.68,1.05)],'flieder',(tx,ty,T),.045,26,.2,1.16); dreh([(0,1.09),(.4,1.1),(.7,1.06)],'erde',(tx,ty,T))
    bl=stoff('blatt','#3f9b4f',.32,.55,.12); nt=bl.node_tree; at=nt.nodes.new('ShaderNodeVertexColor'); at.layer_name='f'; nt.links.new(at.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
    def blatt(az,neig,l,b,h0,bieg):
        n,m=36,14; vs=[]; col=[]; c1,c2,c3=lin('#2f7d43'),lin('#54b45a'),lin('#c8e27a'); x=z=0; th=R(neig); st=[]
        for i in range(n+1): st.append((x,z,th)); x+=math.sin(th)*l/n; z+=math.cos(th)*l/n; th+=R(bieg)/n
        for i,(x,z,t) in enumerate(st):
            u=i/n; br=b*(math.sin(math.pi*min(1,u*.94+.06)**.8)**.75 if u<1 else 0)+.012
            for j in range(m+1):
                v=j/m*2-1; tief=.2*br*(abs(v)**1.4); y=v*br; vs.append((x-math.cos(t)*tief,y,z+math.sin(t)*tief)); k=1-abs(v); g=max(0,1-abs(v)/.13); f=[c1[q]*(1-k)+c2[q]*k for q in range(3)]; col.append([f[q]*(1-g*.75)+c3[q]*g*.75 for q in range(3)]+[1])
        fs=[(i*(m+1)+j,(i+1)*(m+1)+j,(i+1)*(m+1)+j+1,i*(m+1)+j+1) for i in range(n) for j in range(m)]
        me=bpy.data.meshes.new('b'); me.from_pydata(vs,[],fs); a=me.color_attributes.new('f','FLOAT_COLOR','POINT')
        for q,c in zip(a.data,col): q.color=c
        o=bpy.data.objects.new('b',me); COL.link(o); me.materials.append(bl); o.location=(tx+.08*math.cos(R(az)),ty+.08*math.sin(R(az)),T+h0); o.rotation_euler=(0,0,R(az)); glatt(o); s=o.modifiers.new('d','SOLIDIFY'); s.thickness=.055; s.offset=0; q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=2
    for a in (75,120,160,200,245,290): blatt(a,38+random.uniform(-4,6),1.45,.36,1.02,66)
    for a in (52,110,185,232,308): blatt(a,19+random.uniform(-4,5),1.75,.36,1.08,44)
    for i in range(3): blatt(i*120+80,6,1.95,.32,1.1,26)
def tasse(kx,ky,T):
    dreh([(0,0),(.36,0),(.42,.03),(.46,.12),(.47,.5),(.47,.84),(.445,.88),(.41,.85),(.4,.7)],'weiss',(kx,ky,T)); dreh([(.474,.26),(.486,.29),(.487,.5),(.476,.53)],'pink',(kx,ky,T),stufen=1); dreh([(0,.75),(.3,.75),(.42,.755)],'kaffee',(kx,ky,T))
    rohr([(kx+.4,ky-.16,T+.7),(kx+.68,ky-.25,T+.66),(kx+.72,ky-.27,T+.4),(kx+.42,ky-.17,T+.24)],.075,'weiss')
def stift(p):
    st=leer(p,(0,90,8))
    dreh([(0,-.02),(.1,-.02),(.115,.02),(.115,.2),(.1,.24)],'pink',el=st); dreh([(.118,.2),(.128,.22),(.128,.4),(.118,.42)],'metall',el=st,stufen=1); dreh([(.118,.4),(.12,.42),(.12,1.5),(.115,1.52)],'gelb',el=st,stufen=1); dreh([(.115,1.51),(.045,1.78)],'holzz',el=st,stufen=0); dreh([(.045,1.78),(.012,1.9),(0,1.905)],'dunkel',el=st,stufen=1)
def text(s,g,t,mat,p,el=None):
    cu=bpy.data.curves.new('t','FONT'); cu.body=s; cu.font=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf',check_existing=True); cu.size=g; cu.extrude=t; cu.bevel_depth=.03; cu.bevel_resolution=6; cu.align_x=cu.align_y='CENTER'
    o=bpy.data.objects.new('t',cu); COL.link(o); cu.materials.append(M[mat]); o.location=p; o.rotation_euler=(R(90),0,0); o.parent=el; return o
def kugel(p,r,mat,s=(1,1,1),el=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=64,ring_count=32,location=p); o=bpy.context.object; o.scale=s; o.data.materials.append(M[mat]); glatt(o); o.parent=el; return o
def reif(p,R_,r,mat,rot=(0,0,0),el=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R_,minor_radius=r,major_segments=128,minor_segments=32,location=p,rotation=[R(a) for a in rot]); o=bpy.context.object; o.data.materials.append(M[mat]); glatt(o); o.parent=el; return o
def umriss(ecken,t,mat,p,bev=.12,el=None):
    """aufrechte Form aus Ecken (x, z, Radius), Dicke t in y"""
    pts=[]
    for i,(x,z,r) in enumerate(ecken):
        a,b,c=Vector((x,z)),Vector(ecken[i-1][:2]),Vector(ecken[(i+1)%len(ecken)][:2]); q0=a+(b-a).normalized()*r; q1=a+(c-a).normalized()*r; pts+=[(1-u)**2*q0+2*u*(1-u)*a+u*u*q1 for u in [j/14 for j in range(15)]]
    cu=bpy.data.curves.new('u','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; s=cu.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
    for q,v in zip(s.points,pts): q.co=(v.x,v.y,0,1)
    cu.extrude=max(.001,t/2-bev); cu.bevel_depth=bev; cu.bevel_resolution=10; cu.offset=-bev; o=bpy.data.objects.new('u',cu); COL.link(o); cu.materials.append(M[mat]); o.location=p; o.rotation_euler=(R(90),0,0); o.parent=el; return o
def stern(p,r,t,mat,el=None):
    e=[(r*(1 if i%2==0 else .56)*math.sin(math.pi*i/5),r*(1 if i%2==0 else .56)*math.cos(math.pi*i/5),r*.2) for i in range(10)]; return umriss(e,t,mat,p,t*.42,el)
QR=('....#.#....','....##.....','.....##....','...........','#.##.#.##.#','.#..###.#..','##.#..#..##','...........','....#.##.#.','.....#.##.#','....##..##.')  # nur Muster, kein echter Code
def qr(x,y,z,g,el,mat='vio'):
    k=g/11
    def feld(i,j,n=1,m=mat,v=0): box((x-g/2+(i+n/2)*k,y-v,z+g/2-(j+n/2)*k),(n*k*.95,.05,n*k*.95),m,k*.24*min(n,2),el=el)
    for i,j in ((0,0),(8,0),(0,8)): feld(i,j,3); feld(i+.5,j+.5,2,'weiss',.015); feld(i+1,j+1,1,mat,.03)
    for j,r in enumerate(QR):
        for i,c in enumerate(r):
            if c=='#': feld(i,j)

# ---------- Szenen ----------
def s_tisch():  # Handy mit drei Antworten auf dem Hocker
    hocker(); T=2.25; handy((.05,-.22,T+1.64),(-13,0,-13)); box((.05,-.18,T+.13),(1.3,.95,.26),'gelb',.12,(0,0,-13)); topf(-1.62,.34,T); tasse(1.5,-.62,T); stift((-1.0,-1.12,T+.125))
    studio('#ddd6fa',hoch=.1)
def s_bistro():  # Tisch im Lokal: Aufsteller mit Code, Suppe, Limo
    T=2.3; dreh([(0,T-.42),(1.9,T-.42),(2.12,T-.4),(2.2,T-.3),(2.2,T-.1),(2.12,T-.01),(1.95,T),(0,T)],'holz'); dreh([(0,T-.4),(.42,T-.4),(.3,T-.62),(.22,1.2),(.24,.5),(.5,.26),(1.05,.16),(1.14,.08),(1.1,0),(0,0)],'vio')
    a=leer((-.32,.3,T),(-9,0,-14)); platte(1.95,2.55,.26,.3,'vio',(0,0,1.5),.1,a); platte(1.72,2.32,.08,.22,'weiss',(0,-.13,1.5),.03,a); qr(0,-.19,1.2,1.32,a)
    for i in range(3): stern(((i-1)*.46,-.2,2.27),.2,.12,'gelb',a)
    box((-.32,.28,T+.13),(1.75,.8,.26),'holz',.12,(0,0,-14))
    kx,ky=1.05,-.72; dreh([(0,0),(.34,0),(.38,.03),(.4,.09),(.62,.26),(.78,.48),(.82,.6),(.79,.63),(.75,.6),(.7,.5)],'weiss',(kx,ky,T)); dreh([(.755,.36),(.81,.46),(.835,.56),(.815,.575)],'flieder',(kx,ky,T),stufen=1); dreh([(0,.5),(.5,.5),(.72,.505)],'suppe',(kx,ky,T))
    for x,y,r in ((-.2,.1,.1),(.18,-.12,.08),(.1,.22,.07)): kugel((kx+x,ky+y,T+.505),r,'gruen',(1,1,.35))
    lo=leer((kx+.32,ky-.1,T+.62),(0,-50,-28)); kugel((-.02,0,0),.2,'metall',(1.35,1,.35),lo); rohr([(.2,0,.0),(.7,0,.05),(1.15,0,.02)],.05,'metall',lo)
    gx,gy=-1.35,-.75; dreh([(0,.0),(.3,0),(.35,.04),(.4,1.02),(.385,1.05),(.36,1.02),(.315,.1),(0,.09)],'glas',(gx,gy,T)); dreh([(0,.1),(.29,.1),(.312,.12),(.318,.2),(.36,.76),(.35,.785),(.3,.79),(0,.79)],'orange',(gx,gy,T),stufen=0); rohr([(gx-.05,gy,T+.2),(gx+.12,gy,T+1.1),(gx+.3,gy-.05,T+1.42)],.045,'weiss',None)
    studio('#ffe6d2',lens=106,hoch=.06)
def s_sofa():  # Sonntagabend: Sofa, Stehlampe, leuchtendes Handy
    s=leer((.1,0,0),(0,0,-20))
    box((0,.1,.72),(4.3,1.9,.62),'sofa',.2,el=s); box((0,.92,1.5),(4.3,.62,1.75),'sofa',.28,el=s)
    for x in (-1,1):
        box((x*2.1,.02,1.12),(.62,2.05,1.35),'sofa',.28,el=s); box((x*.89,-.12,1.18),(1.75,1.65,.5),'sofa',.2,el=s); box((x*.89,.6,1.98),(1.72,.55,1.15),'sofa',.24,(-10,0,0),s)
        for y in (-.65,.8): o=dreh([(0,.45),(.16,.45),(.17,.38),(.1,.04),(.07,0),(0,0)],'holzz',(x*1.85,y,0),el=s)
    k=box((-1.28,.12,1.92),(1.05,.36,1.05),'kissen',.17,(-20,14,12),s)
    d=[]; box((2.1,-.15,1.83),(.74,1.1,.12),'decke',.055,el=s); box((2.455,-.15,1.42),(.1,1.1,.86),'decke',.045,el=s); box((1.745,-.15,1.66),(.1,1.1,.42),'decke',.045,el=s)
    ph=handy((.42,-.5,2.42),(-15,3,-6),.6,True)
    l=(-2.05,1.55,0); dreh([(0,0),(.62,0),(.66,.05),(.62,.12),(.1,.16),(0,.16)],'gold',l); rohr([(l[0],l[1],.1),(l[0],l[1],2.4),(l[0],l[1],4.15)],.05,'gold'); dreh([(.4,4.75),(.44,4.76),(.78,3.85),(.74,3.84),(.4,4.72)],'lampe',l); kugel((l[0],l[1],4.2),.2,'lampe')
    dreh([(0,0),(2.9,0),(3.02,.05),(2.9,.1),(0,.1)],'teppich',(.1,-.35,0)); 
    q=bpy.data.lights.new('q','POINT'); q.energy=170; q.color=lin('#ffc66e')[:3]; q.shadow_soft_size=.6; o=bpy.data.objects.new('q',q); COL.link(o); o.location=(l[0]+.1,l[1]-1.0,3.9)
    studio('#5a45d6',nacht=True,lens=96,hoch=.07)
def s_transporter():
    v=leer((0,.1,0),(0,0,-27)); B=2.15; r0=.62
    umriss([(-2.6,.5,.25),(-2.6,3.05,.42),(1.05,3.05,.5),(1.85,1.86,.35),(2.62,1.62,.4),(2.62,.5,.25)],B,'weiss',(0,0,0),.2,v)
    umriss([(-2.64,.46,.2),(-2.64,1.12,.1),(2.66,1.12,.1),(2.66,.46,.2)],B+.07,'vio',(0,0,0),.05,v)
    for s in (-1,1): umriss([(.42,1.8,.12),(.42,2.68,.14),(.98,2.68,.2),(1.52,1.8,.14)],.1,'dunkel',(0,s*(B/2-.01),0),.04,v)
    f=box((1.47,0,2.47),(.1,1.72,1.02),'dunkel',.05,(0,-34,0),v)
    for x in (-1.5,1.55):
        o=dreh([(0,-.02),(r0,-.02),(r0,.02),(0,.02)],'dunkel',(x,-B/2-.035,.56),el=v,stufen=0); o.rotation_euler=(R(90),0,0); 
        for s in (-1,1):
            reif((x,s*(B/2-.08),.5),.33,.19,'gummi',(90,0,0),v); o=dreh([(0,-.12),(.24,-.12),(.27,-.08),(.27,.08),(.24,.12),(0,.12)],'metall',(x,s*(B/2-.04),.5),el=v,stufen=1); o.rotation_euler=(R(90),0,0); kugel((x,s*(B/2+.09),.5),.09,'vio',(1,.6,1),v)
    for y in (-.72,.72): kugel((2.6,y,1.3),.21,'scheinwerfer',(.45,1,1),v)
    box((2.68,0,.62),(.2,B+.02,.26),'grau',.1,el=v); box((2.66,0,1.3),(.06,.85,.13),'dunkel',.03,el=v)
    platte(1.62,1.62,.1,.22,'vio',(-1.12,-B/2-.03,2.02),.04,v); platte(1.46,1.46,.08,.16,'weiss',(-1.12,-B/2-.07,2.02),.03,v); qr(-1.12,-B/2-.12,2.02,1.2,v)
    box((.18,-B/2-.03,1.62),(.3,.08,.09),'metall',.035,el=v)
    for y in (-.42,.42): box((-.75,y,3.34),(3.3,.13,.17),'holz',.05,el=v)
    for i in range(6): box((-2.1+i*.54,0,3.34),(.12,.86,.1),'holz',.04,el=v)
    for x in (-1.9,.4): box((x,0,3.14),(.14,1.3,.22),'metall',.05,el=v)
    k=(2.25,-1.95,0); dreh([(.09,1.02),(.13,1.0),(.36,.16),(.38,.1),(0,.1)],'orange',k); dreh([(.215,.7),(.225,.69),(.305,.4),(.3,.38)],'weiss',k,stufen=1); box((k[0],k[1],.05),(.95,.95,.1),'orange',.045,(0,0,12))
    studio('#ffeec2',lens=94,hoch=.03)
def s_bad():
    w=leer((.1,.25,0),(0,0,-16))
    o=dreh([(0,.42),(.7,.44),(1.0,.6),(1.2,1.0),(1.32,1.55),(1.36,1.85),(1.45,1.93),(1.44,2.02),(1.34,2.04),(1.25,1.95),(1.18,1.6),(1.05,1.0),(0,.8)],'weiss',el=w); o.scale=(1.6,1,1)
    o=dreh([(0,1.7),(1.0,1.7),(1.215,1.705)],'wasser',el=w); o.scale=(1.6,1,1)
    for x in (-1.1,1.1):
        for y in (-.52,.52): o=dreh([(0,.62),(.2,.62),(.25,.52),(.13,.26),(.13,.18),(.23,.1),(.22,.02),(.15,0),(0,0)],'gold',(x,y,0),el=w)
    for i in range(64):
        a=random.uniform(1.9,4.6); q=random.uniform(.25,1.0)**.6; r=random.uniform(.12,.27); kugel((1.62*q*math.cos(a)*.98,1.0*q*math.sin(a)*.96,1.74+r*.35+random.random()*.16),r,'schaum',el=w)
    for x,y,z,r in ((-1.55,-1.12,1.78,.17),(-1.3,-1.28,1.62,.12),(-1.72,-.98,1.62,.11)): kugel((x,y,z),r,'schaum',el=w)
    e=leer((.72,-.36,1.92),(0,0,-28)); e.parent=w; kugel((0,0,0),.36,'ente',(1.2,1,.8),e); kugel((.2,0,.42),.25,'ente',(1,1,1),e); kugel((.46,0,.39),.12,'orange',(1.2,1,.5),e); kugel((-.42,0,.13),.14,'ente',(1.3,.8,.7),e)
    for y in (-.13,.13): kugel((.38,y,.5),.045,'dunkel',(1,1,1.2),e)
    rohr([(1.35,1.35,.1),(1.35,1.35,2.6),(1.35,1.1,3.15),(1.3,.5,3.2),(1.28,.3,2.85)],.085,'gold',w); dreh([(0,0),(.32,0),(.34,.05),(.3,.1),(.1,.14),(0,.14)],'gold',(1.35,1.35,0),el=w)
    for x in (1.1,1.6): kugel((x,1.33,2.35),.13,'gold',(1,1,1),w)
    rohr([(1.1,1.33,2.35),(1.35,1.35,2.35),(1.6,1.33,2.35)],.05,'gold',w)
    # Preisschild mit Fragezeichen
    p=leer((-1.35,-1.32,.1),(-14,-9,6)); umriss([(-.82,0,.2),(-.82,1.55,.22),(-.42,2.2,.18),(.42,2.2,.18),(.82,1.55,.22),(.82,0,.2)],.17,'vio',(0,0,0),.07,p); reif((0,-.09,1.88),.13,.045,'gold',(90,0,0),p); text('?',1.55,.05,'weiss',(0,-.13,.88),p); rohr([(0,-.1,1.9),(.1,-.16,2.35),(.32,.1,2.62),(.5,.45,2.5)],.03,'weiss',p)
    box((.35,-1.75,.06),(2.5,1.15,.12),'teppich',.055,(0,0,-12))
    studio('#cdeef0',lens=97,hoch=.03)

# ---------- Studio ----------
def studio(grund,lens=96,hoch=.2,nacht=False):
    gr=stoff('grund',grund,.8,0,0); cu=[(-9,0)]+[(6+4*math.sin(R(a)),4-4*math.cos(R(a))) for a in range(0,91,5)]+[(10,22)]; vs=[]; 
    for y,z in cu: vs+=[(-30,y,z),(30,y,z)]
    me=bpy.data.meshes.new('g'); me.from_pydata(vs,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(cu)-1)]); g=bpy.data.objects.new('g',me); COL.link(g); me.materials.append(gr); glatt(g)
    z0=Vector((0,0,2.72)); ca=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',ca); COL.link(co); sc.camera=co; ca.lens=lens; ca.shift_y=hoch; ca.sensor_fit='HORIZONTAL'; co.location=(0,-18.6,7.4); co.rotation_euler=(z0-co.location).to_track_quat('-Z','Y').to_euler(); ca.dof.use_dof=True; ca.dof.focus_distance=(Vector((0,-.4,3.3))-co.location).length; ca.dof.aperture_fstop=1.6
    def licht(p,e,s,c,ziel=z0):
        l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=s; l.color=lin(c)[:3]; o=bpy.data.objects.new('l',l); COL.link(o); o.location=p; o.rotation_euler=(ziel-o.location).to_track_quat('-Z','Y').to_euler()
    if nacht: licht((-5,-7,9),620,4,'#d9d0ff'); licht((8,-6,5),190,6,'#a79dff'); licht((5,5,8),520,2.6,'#b7a8ff')
    else: licht((-6,-5,9),1150,3.6,'#fff1dd'); licht((8,-5,5),230,6,'#dcd6ff'); licht((5,5,8),620,2.6,'#ffe2f0'); licht((-7,4,5),260,3,'#e2dcff')
    # Licht nur für die Rückwand: oben bleibt der Grund hell, dort steht die Headline
    licht((0,-3,15),260 if nacht else 900,9,'#ffffff',Vector((0,10,9)))
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs['Color'].default_value=lin('#e6e0ff'); w.node_tree.nodes['Background'].inputs['Strength'].default_value=.16 if nacht else .42
    sc.render.engine='CYCLES'
    if 'cycles' not in bpy.context.preferences.addons: bpy.ops.preferences.addon_enable(module='cycles')
    p=bpy.context.preferences.addons['cycles'].preferences
    try:
        p.compute_device_type='METAL'; p.get_devices()
        for d in p.devices: d.use=d.type=='METAL'
        sc.cycles.device='GPU'
    except Exception: pass
    sc.cycles.samples=48 if KL else 160; sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'
    sc.view_settings.view_transform='Khronos PBR Neutral'; sc.render.resolution_x,sc.render.resolution_y=(405,720) if KL else (1620,2880); sc.render.image_settings.file_format='WEBP'; sc.render.image_settings.quality=94
for n in A or [k[2:] for k in list(globals()) if k.startswith('s_')]:
    neu(); globals()['s_'+n](); sc.render.filepath=os.path.join(HIER,'motive','raum-'+n+'.webp'); bpy.ops.render.render(write_still=True); print('FERTIG',n)
