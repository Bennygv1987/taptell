# Diorama Solarhaus: alles prozedural, 1 Einheit = 1 m. Kamera isometrisch, -y ist die Sonnenseite (links im Bild), +x der Giebel (rechts).
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector, Matrix, noise
C = bpy.context
def srgb(h):
    h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v]+[1]
MATS={}
def mat(n, col, rough=.6, metal=0, coat=0, noise_amt=0, scale=8, bump=0, emis=None, es=0, trans=0, spec=.5, col2=None):
    if n in MATS: return MATS[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=srgb(col); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.08; b.inputs['Specular IOR Level'].default_value=spec
    b.inputs['Transmission Weight'].default_value=trans
    if emis: b.inputs['Emission Color'].default_value=srgb(emis); b.inputs['Emission Strength'].default_value=es
    if noise_amt or bump:
        tc=nt.nodes.new('ShaderNodeTexCoord'); nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=scale; nz.inputs['Detail'].default_value=6
        nt.links.new(tc.outputs['Object'],nz.inputs['Vector'])
        if noise_amt:
            r=nt.nodes.new('ShaderNodeValToRGB'); a=srgb(col); c2=srgb(col2) if col2 else [x*(1-noise_amt) for x in a[:3]]+[1]
            r.color_ramp.elements[0].color=c2; r.color_ramp.elements[1].color=a; r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].position=.65
            nt.links.new(nz.outputs['Fac'],r.inputs['Fac']); nt.links.new(r.outputs['Color'],b.inputs['Base Color'])
        if bump:
            bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02
            nt.links.new(nz.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    MATS[n]=m; return m
def varied(m, amt=.12):
    """Farbe je Mesh-Insel leicht variieren (Ziegel, Blätter, Steine)"""
    nt=m.node_tree; b=nt.nodes['Principled BSDF']; g=nt.nodes.new('ShaderNodeNewGeometry'); h=nt.nodes.new('ShaderNodeHueSaturation'); mr=nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['To Min'].default_value=1-amt; mr.inputs['To Max'].default_value=1+amt
    nt.links.new(g.outputs['Random Per Island'],mr.inputs['Value']); nt.links.new(mr.outputs['Result'],h.inputs['Value'])
    src=[l for l in nt.links if l.to_socket==b.inputs['Base Color']]
    if src: nt.links.new(src[0].from_socket,h.inputs['Color'])
    else: h.inputs['Color'].default_value=b.inputs['Base Color'].default_value
    nt.links.new(h.outputs['Color'],b.inputs['Base Color']); return m
COL=None
def use(name):
    global COL
    COL=bpy.data.collections.new(name); C.scene.collection.children.link(COL); return COL
def obj(n, me, m=None, bevel=0, seg=3, smooth=True, parent=None):
    o=bpy.data.objects.new(n,me); COL.objects.link(o)
    if m: me.materials.append(m)
    if smooth: me.shade_smooth()
    if bevel:
        b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(35); b.harden_normals=True
    if parent: o.parent=parent
    return o
def box(n, size, loc, m, bevel=.02, rot=None, seg=3, parent=None):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=size,verts=bm.verts); me=bpy.data.meshes.new(n); bm.to_mesh(me); bm.free()
    o=obj(n,me,m,min(bevel,min(size)*.48),seg,parent=parent); o.location=loc
    if rot: o.rotation_euler=rot
    return o
def rbox(n, sx, sy, sz, r, loc, m, bevel=.05, seg=14):
    """Platte mit rund abgerundeten Ecken, Oberkante bei loc.z"""
    bm=bmesh.new(); pts=[]
    for cx,cy,a0 in ((sx/2-r,sy/2-r,0),(-sx/2+r,sy/2-r,90),(-sx/2+r,-sy/2+r,180),(sx/2-r,-sy/2+r,270)):
        for k in range(seg+1): a=math.radians(a0+90*k/seg); pts.append(bm.verts.new((cx+r*math.cos(a),cy+r*math.sin(a),0)))
    f=bm.faces.new(pts); e=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,0,-sz),verts=[v for v in e['geom'] if isinstance(v,bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new(n); bm.to_mesh(me); bm.free()
    o=obj(n,me,m,bevel,4); o.location=loc; return o
def cyl(n, r, h, loc, m, rot=None, bevel=.01, v=48, r2=None, parent=None):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=v,radius1=r,radius2=r if r2 is None else r2,depth=h); me=bpy.data.meshes.new(n); bm.to_mesh(me); bm.free()
    o=obj(n,me,m,bevel,3,parent=parent); o.location=loc
    if rot: o.rotation_euler=rot
    return o
def poly(n, verts, faces, m, bevel=0, smooth=True):
    me=bpy.data.meshes.new(n); me.from_pydata(verts,[],faces); me.update(); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    return obj(n,me,m,bevel,3,smooth)
def scatter(n, base, mats4, m):
    """viele kleine Teile in einem Netz (schnell): base=(verts,faces)"""
    V=np.array(base[0]); F=np.array(base[1]); k=len(V); N=len(mats4)
    M=np.array(mats4); vv=np.einsum('nij,kj->nki',M[:,:3,:3],V)+M[:,None,:3,3]
    ff=(F[None]+(np.arange(N)*k)[:,None,None]).reshape(-1,F.shape[1])
    me=bpy.data.meshes.new(n); me.from_pydata(vv.reshape(-1,3).tolist(),[],ff.tolist()); me.update(); return obj(n,me,m)
def mbase(size,bev):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=size,verts=bm.verts)
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=2,affect='EDGES',profile=.5)
    bmesh.ops.triangulate(bm,faces=bm.faces); bm.verts.index_update(); r=([v.co[:] for v in bm.verts],[[v.index for v in f.verts] for f in bm.faces]); bm.free(); return r

GND=0.0; S=5.0          # Grundstück 10 x 10
HX0,HX1,HY0,HY1=-3.3,2.1,-1.55,2.75; EAVE=2.75
def materials():
    mat('putz','#faf6ee',.82,bump=.25,scale=60); mat('putz2','#e7e1d5',.85,bump=.25,scale=60)
    mat('erde','#8a6a4f',.95,noise_amt=.35,scale=5,bump=.6); mat('sockel','#f4efe6',.55,coat=.15)
    mat('stein','#d8d2c6',.8,noise_amt=.08,scale=20,bump=.2); mat('platte','#c9c4ba',.75,noise_amt=.1,scale=9,bump=.2)
    varied(mat('asphalt','#b9b4aa',.85,noise_amt=.08,scale=30,bump=.3),.06)
    varied(mat('ziegel','#5a5e68',.55,coat=.12,noise_amt=.12,scale=14),.13); mat('blech','#3b3e45',.42,metal=.35); mat('rahmen','#2c2f36',.4,metal=.2)
    mat('holz','#b98352',.55,noise_amt=.3,scale=5,bump=.15,col2='#96643a'); varied(MATS['holz'],.16)
    mat('kies','#cfc9bd',.9); varied(MATS['kies'],.16)
    varied(mat('blatt','#86b955',.55,spec=.3),.3); varied(mat('blatt2','#a9c964',.55,spec=.3),.28); varied(mat('blatt3','#5f9d63',.55,spec=.3),.26)
    varied(mat('gras','#9cc763',.7,spec=.2),.26); mat('rasen','#83ad52',.95,noise_amt=.2,scale=3)
    mat('stamm','#7d5a40',.85,bump=.5,scale=20); mat('blume','#f6c453',.5); mat('blume2','#ffffff',.5)
    mat('weiss','#f7f7f5',.32,coat=.5); mat('schwarz','#17191d',.35); mat('gummi','#1d1e21',.8); mat('felge','#cfd3d8',.28,metal=.9)
    mat('silber','#c8ccd2',.3,metal=.9); mat('autoglas','#10151c',.06,coat=1,spec=.9); mat('lack','#e9edf0',.24,coat=1,metal=.1)
    # Module: Glas über tiefblauen Zellen mit feinem Raster
    m=mat('pv','#0c1a33',.12,coat=1,spec=.7); nt=m.node_tree; b=nt.nodes['Principled BSDF']; uv=nt.nodes.new('ShaderNodeUVMap'); br=nt.nodes.new('ShaderNodeTexBrick')
    br.offset=0; br.inputs['Color1'].default_value=srgb('#122749'); br.inputs['Color2'].default_value=srgb('#0e2040'); br.inputs['Mortar'].default_value=srgb('#4c6488')
    br.inputs['Scale'].default_value=1; br.inputs['Mortar Size'].default_value=.006; br.inputs['Brick Width'].default_value=1/6; br.inputs['Row Height'].default_value=1/8
    nt.links.new(uv.outputs['UV'],br.inputs['Vector']); nt.links.new(br.outputs['Color'],b.inputs['Base Color'])
    # Fensterglas: tags dunkel spiegelnd, abends leuchtend (Stärke je Raum über GLOW)
    for i in range(3): mat('glas%d'%i,'#27323d',.07,coat=1,spec=.9,emis='#ffb765',es=0)
    for i in range(3):
        nt=MATS['glas%d'%i].node_tree; b=nt.nodes['Principled BSDF']; uv=nt.nodes.new('ShaderNodeUVMap'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(uv.outputs['UV'],sp.inputs[0])
        def M_(op,a,b_=None,c=None):
            n=nt.nodes.new('ShaderNodeMath'); n.operation=op
            for k,v in enumerate((a,b_,c)):
                if v is None: continue
                if hasattr(v,'links'): nt.links.new(v,n.inputs[k])
                else: n.inputs[k].default_value=v
            return n.outputs[0]
        X,Y=sp.outputs['X'],sp.outputs['Y']; lx=(.36,.6,.5)[i]
        dx=M_('MULTIPLY',M_('SUBTRACT',X,lx),1.25); dy=M_('SUBTRACT',Y,.70); dist=M_('SQRT',M_('ADD',M_('MULTIPLY',dx,dx),M_('MULTIPLY',dy,dy)))
        halo=M_('POWER',M_('SUBTRACT',1,M_('MINIMUM',dist,1)),2.6); bulb=M_('LESS_THAN',dist,.075)
        edge=M_('MAXIMUM',M_('LESS_THAN',X,.17),M_('GREATER_THAN',X,.83)); fold=M_('ADD',.62,M_('MULTIPLY',.2,M_('SINE',M_('MULTIPLY',X,190))))
        room=M_('ADD',M_('ADD',.13,M_('MULTIPLY',halo,.95)),M_('MULTIPLY',bulb,1.6)); low=M_('SUBTRACT',1,M_('MULTIPLY',M_('LESS_THAN',Y,.2),M_('MULTIPLY',.72,M_('LESS_THAN',M_('ABSOLUTE',M_('SUBTRACT',X,.6)),.3))))
        cur=M_('ADD',M_('MULTIPLY',M_('SUBTRACT',1,edge),M_('MULTIPLY',room,low)),M_('MULTIPLY',edge,M_('MULTIPLY',fold,M_('ADD',.34,M_('MULTIPLY',halo,.6)))))
        g=nt.nodes.new('ShaderNodeMath'); g.operation='MULTIPLY'; g.name='stark'; nt.links.new(cur,g.inputs[0]); g.inputs[1].default_value=0; nt.links.new(g.outputs[0],b.inputs['Emission Strength'])
        rp=nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color=srgb('#ff8a35'); rp.color_ramp.elements[1].color=srgb('#ffd9a0'); nt.links.new(cur,rp.inputs['Fac']); nt.links.new(rp.outputs['Color'],b.inputs['Emission Color'])
    mat('led','#dfffe9',.3,emis='#39e58a',es=0); mat('scheinw','#ffffff',.2,emis='#fff3dc',es=0); mat('rueckl','#b3161b',.25,emis='#ff2a2a',es=0,coat=1); mat('lampe','#fff3de',.3,emis='#ffc981',es=0)
    mat('kabel','#22252b',.5); mat('vorhang','#efe9df',.9)

def ground():
    use('grund')
    rbox('sockel',2*S,2*S,.36,.95,(0,0,-.62),MATS['sockel'],.09); rbox('erde',2*S-.12,2*S-.12,.62,.9,(0,0,-.06),MATS['erde'],.03); rbox('rasen',2*S,2*S,.2,.95,(0,0,GND),MATS['rasen'],.07)
    rng=random.Random(4)
    # Einfahrt aus Pflaster, Terrasse aus Platten, Kiesstreifen am Haus
    st=mbase((.36,.2,.06),.012); ms=[]
    for r in range(int(8.0/.215)):
        for c in range(6):
            x=2.62+(c+.5)*.372+( .186 if r%2 else 0)-.09; y=-4.86+r*.215+.1
            if x>4.86 or y>2.6 or (y<-4.4 and x>4.55): continue
            ms.append(np.array(Matrix.Translation((x,y,.012+rng.uniform(-.003,.003)))))
    scatter('pflaster',st,ms,MATS['asphalt'])
    pl=mbase((.78,.78,.07),.014); ms=[np.array(Matrix.Translation((-2.75+i*.8,-2.02-j*.8,.03+rng.uniform(-.003,.003)))) for i in range(5) for j in range(2)]
    scatter('terrasse',pl,ms,varied(mat('platte2','#ddd6c8',.75,noise_amt=.07,scale=9,bump=.2),.05))
    for i in range(3): box('tritt',(.62,.42,.07),(1.45+.0*i,-2.15-i*.62,.02),MATS['platte'],.03,rot=(0,0,rng.uniform(-.06,.06)))
    # Gras: kurze Halme, dicht, wie Samt
    def frei(x,y):
        if HX0-.12<x<HX1+.12 and HY0-.12<y<HY1+.12: return False
        if 2.5<x<4.95 and y<2.75: return False
        if -3.2<x<.92 and -3.28<y<-1.5: return False
        if 1.08<x<1.82 and -3.7<y<-1.5: return False
        ax,ay=abs(x)-(S-.95),abs(y)-(S-.95)
        if ax>0 and ay>0 and math.hypot(ax,ay)>.88: return False
        return abs(x)<S-.06 and abs(y)<S-.06
    ms=[]
    while len(ms)<70000:
        x,y=rng.uniform(-S,S),rng.uniform(-S,S)
        if not frei(x,y): continue
        h=.075+.05*noise.noise((x*.9,y*.9,0))+rng.uniform(-.015,.02)
        ms.append(np.array(Matrix.Translation((x,y,-.01))@Matrix.Rotation(rng.uniform(0,6.28),4,'Z')@Matrix.Rotation(rng.uniform(.05,.55),4,'X')@Matrix.Diagonal((1,1,max(.05,h),1))))
    scatter('gras',([(-.013,0,0),(.013,0,0),(.006,0,.6),(-.006,0,.6),(0,.0,1)],[(0,1,2),(0,2,3),(3,2,4)]),ms,MATS['gras'])
    fl=mbase((.05,.05,.03),.012)
    for m_,n_ in (('blume',34),('blume2',40)):
        ms=[]
        while len(ms)<n_:
            x,y=(rng.gauss(-4.0,.5),rng.gauss(-3.9,.6)) if rng.random()<.6 else (rng.uniform(-4.8,2.3),rng.uniform(-4.8,-3.4))
            if frei(x,y): ms.append(np.array(Matrix.Translation((x,y,.11+rng.uniform(0,.03)))))
        scatter('blumen',fl,ms,MATS[m_])

def tree(x,y,h,r,m,seed,blobs=7):
    rng=random.Random(seed)
    cyl('stamm',.09*r,h*.75,(x,y,h*.36),MATS['stamm'],r2=.055*r,bevel=0)
    cs=[(x,y,h,r)]+[(x+math.cos(a)*r*.5,y+math.sin(a)*r*.5,h+rng.uniform(-.28,.32)*r,r*rng.uniform(.55,.72)) for a in [i*2*math.pi/(blobs-1)+rng.uniform(-.3,.3) for i in range(blobs-1)]]
    L=mbase((.062,.04,.010),.004); ms=[]
    for cx,cy,cz,cr in cs:
        for _ in range(int(4600*cr*cr)):
            v=Vector((rng.gauss(0,1),rng.gauss(0,1),rng.gauss(0,1))).normalized(); p=Vector((cx,cy,cz))+v*cr*(rng.uniform(.88,1.04)+.07*noise.noise(v*3.1+Vector((seed,0,0))))
            q=v.to_track_quat('Z','Y').to_matrix().to_4x4()
            ms.append(np.array(Matrix.Translation(p)@q@Matrix.Rotation(rng.uniform(0,6.28),4,'Z')@Matrix.Rotation(rng.uniform(-.6,.6),4,'X')))
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=cr*.88); me=bpy.data.meshes.new('kern'); bm.to_mesh(me); bm.free(); o=obj('kern',me,m); o.location=(cx,cy,cz)
    scatter('laub',L,ms,m)
def bush(x,y,r,m,seed):
    rng=random.Random(seed); L=mbase((.05,.034,.009),.003); ms=[]
    for _ in range(int(5200*r*r)+120):
        v=Vector((rng.gauss(0,1),rng.gauss(0,1),abs(rng.gauss(0,1)))).normalized(); p=Vector((x,y,r*.35))+v*r*rng.uniform(.88,1.05)
        ms.append(np.array(Matrix.Translation(p)@v.to_track_quat('Z','Y').to_matrix().to_4x4()@Matrix.Rotation(rng.uniform(0,6.28),4,'Z')@Matrix.Rotation(rng.uniform(-.6,.6),4,'X')))
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=r*.9); me=bpy.data.meshes.new('busch'); bm.to_mesh(me); bm.free(); o=obj('busch',me,m); o.location=(x,y,r*.35)
    scatter('buschlaub',L,ms,m)
def garden():
    use('garten')
    tree(-4.0,2.0,2.5,1.0,MATS['blatt'],1); tree(-3.7,4.05,3.35,1.2,MATS['blatt3'],2); tree(3.9,4.0,2.35,.92,MATS['blatt2'],3)
    for i,(x,y,r,m) in enumerate([(-3.75,-1.35,.34,'blatt3'),(-3.8,-.75,.27,'blatt2'),(-4.25,-1.1,.24,'blatt'),(2.35,2.95,.33,'blatt3'),(2.75,3.35,.25,'blatt'),(-4.35,-4.2,.3,'blatt3'),(-3.9,-4.5,.22,'blatt2'),(1.95,-3.95,.27,'blatt'),(2.15,-4.4,.2,'blatt3')]): bush(x,y,r,MATS[m],20+i)
    # Sitzplatz
    for sx in (-1,1):
        x=-1.35+sx*.55
        box('sitz',(.46,.46,.05),(x,-2.45,.36),MATS['holz'],.02); box('lehne',(.05,.46,.42),(x+sx*.22,-2.45,.56),MATS['holz'],.02)
        for dx in (-.19,.19):
            for dy in (-.19,.19): cyl('bein',.016,.34,(x+dx,-2.45+dy,.19),MATS['rahmen'],bevel=0,v=12)
    cyl('tisch',.3,.035,(-1.35,-2.45,.5),MATS['weiss'],bevel=.012); cyl('fuss',.022,.46,(-1.35,-2.45,.27),MATS['rahmen'],bevel=0,v=16); cyl('fussp',.17,.02,(-1.35,-2.45,.075),MATS['rahmen'],bevel=.005)
    for x,y in ((-2.9,-3.0),(.75,-1.85)):
        cyl('topf',.15,.3,(x,y,.21),MATS['sockel'],r2=.2,bevel=.02); bush(x,y,.23,MATS['blatt3'],int(abs(x*10))+40); COL.objects[-1].location.z=.33; COL.objects[-2].location.z+=.33
    for x,y in ((2.3,-3.3),(2.3,-1.9)):
        cyl('poller',.045,.42,(x,y,.21),MATS['rahmen'],bevel=.01); cyl('pollerl',.047,.07,(x,y,.4),MATS['lampe'],bevel=.01)

def window(face, a, z, w, h, room, bars=0, door=False):
    """Fenster auf der Vorderseite (face='s', a=x) oder am Giebel (face='e', a=y)"""
    fr=.055; g=MATS['glas%d'%room]
    def put(n,sz,off,m,dz=0,da=0,bev=.012):
        if face=='s': return box(n,(sz[0],sz[1],sz[2]),(a+da,HY0-off,z+dz),m,bev)
        return box(n,(sz[1],sz[0],sz[2]),(HX1+off,a+da,z+dz),m,bev)
    W_,H_=(w-fr)/2,(h-fr)/2; me=bpy.data.meshes.new('glas')
    vs=[(a-W_,HY0-.03,z-H_),(a+W_,HY0-.03,z-H_),(a+W_,HY0-.03,z+H_),(a-W_,HY0-.03,z+H_)] if face=='s' else [(HX1+.03,a-W_,z-H_),(HX1+.03,a+W_,z-H_),(HX1+.03,a+W_,z+H_),(HX1+.03,a-W_,z+H_)]
    me.from_pydata(vs,[],[(0,1,2,3)]); uv=me.uv_layers.new()
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[i].uv=c
    obj('glas',me,g,smooth=False)
    for s in (-1,1): put('ra',(fr,.09,h),.03,MATS['rahmen'],da=s*(w-fr)/2); put('rb',(w,.09,fr),.03,MATS['rahmen'],dz=s*(h-fr)/2)
    for i in range(bars): put('spr',(.035,.07,h-fr),.03,MATS['rahmen'],da=-w/2+w*(i+1)/(bars+1))
    if not door: put('bank',(w+.1,.16,.035),.07,MATS['stein'],dz=-h/2-.03)

def body(kind):
    """Wände: kind bestimmt die obere Kontur"""
    use('haus_'+kind)
    x0,x1,y0,y1=HX0,HX1,HY0,HY1; ym=(y0+y1)/2; e=EAVE
    if kind=='sattel': top=[(y0,e),(ym,e+math.tan(math.radians(36))*(ym-y0)),(y1,e)]
    elif kind=='pult': top=[(y0,e-.05),(y1,e-.05+math.tan(math.radians(19))*(y1-y0))]
    else: top=[(y0,e+.62),(y1,e+.62)]
    prof=[(y0,0)]+top+[(y1,0)]; n=len(prof); V=[(x,y,z) for x in (x0,x1) for y,z in prof]
    F=[list(range(n)),list(range(n,2*n))]+[[i,(i+1)%n,(i+1)%n+n,i+n] for i in range(n)]
    poly('wand',V,F,MATS['putz'],.03)
    box('socke',(x1-x0+.05,y1-y0+.05,.22),((x0+x1)/2,ym,.1),MATS['stein'],.015)
    # Vorderseite: Schiebetür, Haustür, Obergeschossfenster
    window('s',-2.15,1.18,1.9,2.0,0,bars=1,door=True); window('s',-.32,1.45,.95,1.35,0)
    if kind=='flach': window('s',-2.15,2.85,1.7,.5,1,bars=1); window('s',.55,2.85,1.7,.5,2,bars=1)
    # Haustür mit Holz und Vordach
    box('tuer',(.92,.08,2.02),(1.3,y0-.025,1.13),MATS['rahmen'],.015); 
    for i in range(6): box('tuerl',(.12,.05,1.86),(.985+i*.126,y0-.06,1.13),MATS['holz'],.008)
    box('griff',(.03,.05,.7),(.98,y0-.12,1.2),MATS['silber'],.01); box('vord',(1.3,.8,.07),(1.3,y0-.4,2.38),MATS['blech'],.015); box('lichtv',(.5,.09,.02),(1.3,y0-.35,2.335),MATS['lampe'],.004)
    # Holzfeld neben der Tür
    for i in range(9): box('lam',(.045,.04,2.3),(.3+i*.052,y0-.03,1.3),MATS['holz'],.006)
    # Giebel
    window('e',1.85,1.5,.95,1.25,2); 
    if kind=='sattel': window('e',ym-.55,3.32,.72,1.0,1); window('e',ym+.55,3.32,.72,1.0,1)
    elif kind=='pult': window('e',1.55,3.05,1.1,.85,1)
    else: window('e',.1,2.85,1.6,.5,1,bars=1)
    # Wallbox
    box('wbp',(.05,.3,.42),(x1+.04,-.6,1.2),MATS['rahmen'],.03); box('wb',(.09,.24,.36),(x1+.08,-.6,1.2),MATS['weiss'],.045); box('wbl',(.012,.1,.016),(x1+.128,-.6,1.28),MATS['led'],.004)
def slope(kind):
    """Dachfläche Sonnenseite: Ursprung Traufe links, Achsen u (x), v (den Hang hinauf), n (Normale)"""
    x0,x1,y0,y1=HX0-.28,HX1+.28,HY0,HY1; ym=(y0+y1)/2; e=EAVE
    if kind=='sattel': a=math.radians(36); o=.42; L=(ym-y0+o)/math.cos(a); org=Vector((x0,y0-o,e-math.tan(a)*o))
    else: a=math.radians(19); o=.42; L=(y1-y0+2*o)/math.cos(a); org=Vector((x0,y0-o,e-.05-math.tan(a)*o))
    M=Matrix(((1,0,0,org.x),(0,math.cos(a),-math.sin(a),org.y),(0,math.sin(a),math.cos(a),org.z),(0,0,0,1))); return M,x1-x0,L,a
def tiles(M,W,L,m,off=.12):
    tw,tl=.262,.34; nx=round(W/tw); tw=W/nx; ny=math.ceil(L/tl); ms=[]
    for j in range(ny):
        for i in range(nx): ms.append(np.array(M@Matrix.Translation(((i+.5)*tw,min((j+.5)*tl,L-tl/2),off+.012))@Matrix.Rotation(-.06,4,'X')))
    # leicht gewölbte Pfanne
    bm=bmesh.new(); n=6; top=[]; bot=[]
    for r in (0,1):
        for k in range(n+1):
            u=(k/n-.5)*tw*.985; z=.026*math.cos((k/n-.5)*math.pi)+(.008 if k==n else 0); top.append(bm.verts.new((u,(r-.5)*tl*1.12,z+.014))); bot.append(bm.verts.new((u,(r-.5)*tl*1.12,z-.012)))
    q=n+1
    for k in range(n): bm.faces.new((top[k],top[k+1],top[q+k+1],top[q+k])); bm.faces.new((bot[k],bot[q+k],bot[q+k+1],bot[k+1])); bm.faces.new((top[k],bot[k],bot[k+1],top[k+1]))
    bmesh.ops.triangulate(bm,faces=bm.faces); bm.verts.index_update(); b=([v.co[:] for v in bm.verts],[[v.index for v in f.verts] for f in bm.faces]); bm.free()
    o=scatter('ziegel',b,ms,m); o.data.shade_flat(); return o
def slab(M,W,L,t,m,z=0,bev=.015,grow=0):
    o=box('platte',(W+2*grow,L,t),(0,0,0),m,bev); o.matrix_world=M@Matrix.Translation((W/2,L/2,z)); return o
def roof(kind):
    x0,x1,y0,y1=HX0,HX1,HY0,HY1; ym=(y0+y1)/2
    if kind=='flach':
        z=EAVE+.62; box('attika',(x1-x0+.34,y1-y0+.34,.2),((x0+x1)/2,ym,z+.02),MATS['blech'],.02); box('innen',(x1-x0+.06,y1-y0+.06,.06),((x0+x1)/2,ym,z+.115),MATS['kies'],.01)
        rng=random.Random(8); ms=[np.array(Matrix.Translation((rng.uniform(x0,x1),rng.uniform(y0,y1),z+.15))@Matrix.Rotation(rng.uniform(0,3),4,'Z')) for _ in range(5200)]; scatter('kies',mbase((.055,.045,.03),.01),ms,MATS['kies'])
        for a,b,c,d in (((x0+x1)/2,y0-.13,x1-x0+.34,.08),((x0+x1)/2,y1+.13,x1-x0+.34,.08)): box('att',(c,d,.2),(a,b,z+.15),MATS['blech'],.015)
        for x in (x0-.13,x1+.13): box('att',(.08,y1-y0+.34,.2),(x,ym,z+.15),MATS['blech'],.015)
        return
    M,W,L,a=slope(kind); slab(M,W,L,.1,MATS['holz'] if kind=='pult' else MATS['putz2'],.03)
    if kind=='sattel':
        tiles(M,W,L,MATS['ziegel']); R=Matrix.Translation((0,2*ym,0))@Matrix.Diagonal((1,-1,1,1)); M2=Matrix.Translation((HX0-.28+HX1+.28,2*ym,0))@Matrix.Rotation(math.pi,4,'Z')@M
        slab(M2,W,L,.1,MATS['putz2'],.03); tiles(M2,W,L,MATS['ziegel'])
        top=M@Vector((0,L,.13)); fi=mbase((.36,.2,.09),.04); scatter('first',fi,[np.array(Matrix.Translation((HX0-.28+.17+i*.337,ym,top.z+.035+(.006 if i%2 else 0)))) for i in range(int(W/.337)+1)],MATS['ziegel'])
        for MM in (M,M2):
            for x in (-.02,W+.02): o=box('ort',(.05,L,.2),(0,0,0),MATS['blech'],.012); o.matrix_world=MM@Matrix.Translation((x,L/2,.07))
        box('kamin',(.5,.5,1.1),(-2.35,ym+.75,4.35),MATS['putz2'],.02); box('kaminh',(.62,.62,.08),(-2.35,ym+.75,4.93),MATS['blech'],.015)
    else:
        slab(M,W,L,.05,MATS['blech'],.105)
        for i in range(int(W/.42)+1): o=box('falz',(.022,L,.05),(0,0,0),MATS['blech'],.006); o.matrix_world=M@Matrix.Translation((.05+i*(W-.1)/int(W/.42),L/2,.15))
        for x in (-.02,W+.02): o=box('ort',(.05,L,.2),(0,0,0),MATS['blech'],.012); o.matrix_world=M@Matrix.Translation((x,L/2,.06))
    g=M@Vector((0,0,0)); cyl('rinne',.07,W,(HX0-.28+W/2,g.y-.05,g.z+.03),MATS['blech'],rot=(0,math.pi/2,0),bevel=.01); cyl('fallr',.035,g.z,(HX0+.07,HY0-.06,g.z/2),MATS['blech'],bevel=0,v=20)
def panel(n,w,h,M):
    f=box(n,(w,h,.035),(0,0,0),MATS['silber'],.006); f.matrix_world=M
    me=bpy.data.meshes.new('pvg'); W,H=w/2-.016,h/2-.016; me.from_pydata([(-W,-H,.0195),(W,-H,.0195),(W,H,.0195),(-W,H,.0195)],[],[(0,1,2,3)]); uv=me.uv_layers.new(); 
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[i].uv=c
    g=obj(n+'g',me,MATS['pv'],smooth=False); g.parent=f; return f
def panels(kind):
    """20 Module, Reihenfolge = in der sie aufs Dach kommen"""
    use('pv_'+kind); out=[]
    if kind=='flach':
        w,h=.98,.84; z=EAVE+.62+.17; t=math.radians(16); xs=[HX0+.62+i*1.035 for i in range(5)]; ys=[HY0+.55+j*1.02 for j in range(4)]
        for y in ys:
            for x in xs:
                M=Matrix.Translation((x,y,z+.15))@Matrix.Rotation(t,4,'X'); p=panel('p',w,h,M); out.append(p)
                b=box('halter',(w-.1,.05,.24),(0,0,0),MATS['silber'],.01); b.parent=p; b.matrix_local=Matrix.Rotation(-t,4,'X')@Matrix.Translation((0,h/2-.06,-.14))
        return out
    M,W,L,a=slope(kind)
    cols,rows=(7,3); w=.79; h=.98 if kind=='sattel' else 1.3; gx=.028; x0=(W-(cols*w+(cols-1)*gx))/2; y0=(L-(rows*h+(rows-1)*gx))/2+.02
    idx=[(r,c) for r in range(rows) for c in range(cols)][:20]
    for r,c in idx: out.append(panel('p',w,h,M@Matrix.Translation((x0+w/2+c*(w+gx),y0+h/2+r*(h+gx),.235))))
    return out
def battery():
    use('speicher'); x=HX1
    box('sp',(.26,.72,1.25),(x+.16,.62,.88),MATS['weiss'],.07,seg=5); box('spf',(.012,.5,.02),(x+.294,.62,1.2),MATS['led'],.004); box('spk',(.2,.6,.1),(x+.15,.62,.2),MATS['rahmen'],.03)
    cyl('spr',.018,1.6,(x+.05,.62,2.3),MATS['silber'],bevel=0,v=16)
