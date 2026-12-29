"""3D-Motive für Social-Media-Beiträge: helles Studio, matte weiße Körper, ein violetter Akzent.
Aufruf: Blender -b --factory-startup -P src/social/motive.py -- [--klein] [name …]     (ohne Namen: alle)
Neues Motiv: Funktion m_<name>() ergänzen, die Körper um den Nullpunkt baut (Boden z = 0, Höhe etwa 4)."""
import bpy, math, sys, os
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__)); A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
KL='--klein' in A; A=[a for a in A if not a.startswith('--')]
def lin(h): return [((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (1,3,5))]+[1]
FARBEN=dict(weiss=('#f4f4f6',.42),hell=('#dcdce2',.5),grau=('#b4b4be',.5),dunkel=('#1d1d1f',.3),vio=('#5b3df5',.3),flieder=('#b9a8ff',.4),pink=('#ff6f8e',.35),gelb=('#ffb93e',.35),metall=('#d8d8de',.22))
def neu():
    bpy.ops.wm.read_factory_settings(use_empty=True); global M; M={}
    for n,(c,r) in FARBEN.items():
        m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value=lin(c); b.inputs['Roughness'].default_value=r; b.inputs['Coat Weight'].default_value=.25; b.inputs['Coat Roughness'].default_value=.2
        if n=='metall': b.inputs['Metallic'].default_value=.9
        M[n]=m
def fertig(o,mat,bev=0,seg=6,glatt=True):
    o.data.materials.clear(); o.data.materials.append(M[mat])
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'
    if glatt:
        for p in o.data.polygons: p.use_smooth=True
        w=o.modifiers.new('w','WEIGHTED_NORMAL'); w.keep_sharp=True
    return o
def box(x,y,z,a,b,c,mat,bev=.08,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=rot); o=C().object; o.scale=(a,b,c); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return fertig(o,mat,bev)
def C(): return bpy.context
def zyl(x,y,z,r,h,mat,bev=.05,rot=(0,0,0),r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=128,location=(x,y,z),rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,vertices=128,location=(x,y,z),rotation=rot)
    return fertig(C().object,mat,bev)
def kugel(x,y,z,r,mat,s=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=96,ring_count=48,location=(x,y,z)); o=C().object; o.scale=s; return fertig(o,mat)
def ring(x,y,z,R,r,mat,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=128,minor_segments=32,location=(x,y,z),rotation=rot); return fertig(C().object,mat)
def platte(w,h,t,r,mat,bev=.05,loch=None):
    """aufrechte Platte (Breite x, Höhe z) mit runden Ecken, Vorderseite nach -y"""
    pts=[]
    for cx,cz,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        pts+=[(cx+r*math.cos(math.radians(a0+i*7.5)),cz+r*math.sin(math.radians(a0+i*7.5))) for i in range(13)]
    return form(pts,t,mat,bev)
def form(pts,t,mat,bev=.05):
    cu=bpy.data.curves.new('f','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; s=cu.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
    for p,(x,y) in zip(s.points,pts): p.co=(x,y,0,1)
    cu.extrude=max(.001,t/2-bev); cu.bevel_depth=bev; cu.bevel_resolution=6; cu.offset=-bev
    o=bpy.data.objects.new('f',cu); C().scene.collection.objects.link(o); cu.materials.append(M[mat]); o.rotation_euler=(math.radians(90),0,0); return o
def linie(pts,r,mat):
    cu=bpy.data.curves.new('l','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=10; cu.use_fill_caps=True; s=cu.splines.new('POLY'); s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts): p.co=(*q,1)
    o=bpy.data.objects.new('l',cu); C().scene.collection.objects.link(o); cu.materials.append(M[mat])
    for q in (pts[0],pts[-1]): kugel(*q,r,mat)
    return o
def stern(R,t,mat,bev=.1):
    # weicher Stern: Spitzen und Täler abgerundet
    e=[(R*(1 if i%2==0 else .52)*math.sin(math.pi*i/5),R*(1 if i%2==0 else .52)*math.cos(math.pi*i/5)) for i in range(10)]; pts=[]
    for i,p in enumerate(e):
        a,b=Vector(e[i-1]),Vector(e[(i+1)%10]); p=Vector(p); k=.3
        q0,q1=p.lerp(a,k),p.lerp(b,k); pts+=[tuple((1-u)**2*q0+2*u*(1-u)*p+u*u*q1) for u in [j/8 for j in range(9)]]
    # neu vernetzt und geglättet: rundum weich, ohne Falten an Spitzen und Tälern
    o=form(pts[::-1],t,mat,.01); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C().view_layer.objects.active=o; bpy.ops.object.convert(target='MESH'); o=C().object
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=R/45; m.use_smooth_shade=True; g=o.modifiers.new('s','SMOOTH'); g.factor=.5; g.iterations=int(bev*220); return o
def gruppe(f,loc=(0,0,0),rot=(0,0,0)):
    vor=set(bpy.data.objects); f(); e=bpy.data.objects.new('g',None); C().scene.collection.objects.link(e)
    for o in set(bpy.data.objects)-vor-{e}:
        if o.parent is None: o.parent=e
    e.location=loc; e.rotation_euler=[math.radians(a) for a in rot]; return e

# ---------- Motive ----------
def m_klemmbrett():
    def f():
        platte(3.1,4.2,.22,.32,'vio',.06); p=platte(2.7,3.65,.06,.14,'weiss',.02); p.location=(0,-.15,-.12)
        for i in range(6):
            z=1.0-i*.48; box(-1.02,-.21,z,.24,.05,.24,'hell',.05); b=(1.7,1.35,1.8,1.1,1.6,1.4)[i]; box(-.7+b/2,-.2,z,b,.04,.13,'hell',.05)
        k=platte(1.25,.42,.22,.16,'metall',.06); k.location=(0,-.2,1.98); ring(0,-.2,2.28,.2,.06,'metall',(math.radians(90),0,0))
    gruppe(f,(0,0,2.18),(-9,0,-20))
def m_aufsteller():
    def f():
        platte(2.5,3.3,.2,.36,'weiss',.07); s=stern(.44,.2,'gelb',.07); s.location=(0,-.16,1.02)
        # stilisierter QR-Code (Muster ohne Inhalt): drei Suchmarken, dazwischen Felder
        k=.165; x0,z0=-5*k,.24
        def feld(i,j,n=1,m='vio',y=-.12): box(x0+(i+n/2-.5)*k,y,z0-(j+n/2-.5)*k,n*k*.94,.06,n*k*.94,m,.02*min(n,2))
        for i,j in ((0,0),(8,0),(0,8)): feld(i,j,3); feld(i+.5,j+.5,2,'weiss',-.135); feld(i+1,j+1,1,'vio',-.15)
        for j,z in enumerate(('....#.#....','....##.....','.....##....','...........','#.##.#.##.#','.#..###.#..','##.#..#..##','...........','....#.##.#.','.....#.##.#','....##..##.')):
            for i,c in enumerate(z):
                if c=='#': feld(i,j)
    gruppe(f,(0,0,1.95),(-11,0,-20)); g=box(0,.1,.16,2.9,1.35,.32,'hell',.14); g.rotation_euler=(0,0,math.radians(-20))
def m_umschlag():
    def f():
        platte(4.2,2.8,.5,.36,'weiss',.14)
        linie([(-1.82,-.27,1.12),(-.25,-.3,-.12),(0,-.3,-.2),(.25,-.3,-.12),(1.82,-.27,1.12)],.05,'grau')
        kugel(2.0,-.2,1.32,.48,'vio',(1,.6,1))
    gruppe(f,(0,0,1.75),(-8,0,-22))
def m_glocke():
    def f():
        pr=[(0,3.5),(.35,3.46),(.75,3.25),(1.02,2.85),(1.12,2.2),(1.2,1.6),(1.42,1.15),(1.7,.86),(1.72,.7),(1.6,.62),(0,.62)]
        me=bpy.data.meshes.new('gl'); N=128; vs=[]; fs=[]
        for r,z in pr: vs+=[(r*math.cos(2*math.pi*i/N),r*math.sin(2*math.pi*i/N),z) for i in range(N)]
        for j in range(len(pr)-1): fs+=[(j*N+i,(j+1)*N+i,(j+1)*N+(i+1)%N,j*N+(i+1)%N) for i in range(N)]
        me.from_pydata(vs,[],fs); o=bpy.data.objects.new('gl',me); C().scene.collection.objects.link(o); C().view_layer.objects.active=o; o.select_set(True)
        s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=2; o.data.materials.append(M['weiss'])
        for p in me.polygons: p.use_smooth=True
        me.update(); kugel(0,0,.5,.42,'vio'); ring(0,0,3.62,.26,.1,'weiss',(math.radians(90),0,0)); kugel(1.25,-.95,3.0,.5,'pink')
    gruppe(f,(0,0,.1),(0,-10,0))
def m_blase():
    def f():
        platte(4.3,2.7,.6,.75,'weiss',.2); t=form([(-.95,-1.0),(-1.15,-1.95),(-.1,-1.0)],.5,'weiss',.12)
        for i in range(3): s=stern(.56,.26,'gelb',.08); s.location=(-1.28+i*1.28,-.42,0)
    gruppe(f,(0,0,2.15),(-6,0,-20))
def m_uhr():
    def f():
        r=(math.radians(90),0,0); zyl(0,0,0,1.85,.7,'weiss',.18,r); zyl(0,-.36,0,1.5,.06,'hell',.02,r)
        zyl(0,0,2.08,.24,.42,'metall',.05); zyl(0,0,2.38,.42,.28,'vio',.09)
        for i in range(12): a=math.radians(30*i); box(1.27*math.sin(a),-.42,1.27*math.cos(a),.07,.05,.24 if i%3==0 else .13,'grau',.02,(0,a,0))
        linie([(0,-.5,0),(.62,-.5,.62)],.075,'vio'); zyl(0,-.5,0,.16,.14,'dunkel',.04,r)
    gruppe(f,(0,0,1.95),(-6,0,-24))
def m_trichter():
    def f():
        pr=[(1.95,3.3),(2.0,3.18),(1.9,3.0),(.55,1.35),(.42,1.1),(.42,.25),(.34,.2),(.3,.28),(.3,1.12),(.45,1.42),(1.72,3.02),(1.85,3.25)]
        me=bpy.data.meshes.new('t'); N=128; n=len(pr); vs=[]; fs=[]
        for r,z in pr: vs+=[(r*math.cos(2*math.pi*i/N),r*math.sin(2*math.pi*i/N),z) for i in range(N)]
        for j in range(n): fs+=[(j*N+i,j*N+(i+1)%N,((j+1)%n)*N+(i+1)%N,((j+1)%n)*N+i) for i in range(N)]
        me.from_pydata(vs,[],fs); o=bpy.data.objects.new('t',me); C().scene.collection.objects.link(o); s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=1; o.data.materials.append(M['weiss'])
        for p in me.polygons: p.use_smooth=True
        for x,y,z,r,m in ((-.7,-.2,3.3,.42,'vio'),(.35,-.6,3.45,.36,'flieder'),(.75,.35,3.35,.44,'pink'),(-.1,.55,3.6,.34,'gelb'),(-.05,-.2,3.95,.3,'vio')): kugel(x,y,z,r,m)
    gruppe(f)
def m_kalender():
    def f():
        platte(3.6,3.5,.4,.42,'weiss',.1); k=platte(3.6,1.0,.44,.4,'vio',.1); k.location=(0,-.02,1.25)
        for x in (-.95,.95): zyl(x,-.05,1.82,.12,.62,'metall',.05)
        for i in range(12):
            x,z=-1.17+(i%4)*.78,.32-(i//4)*.66; box(x,-.24,z,.46,.08,.42,'vio' if i==6 else 'hell',.08)
    gruppe(f,(0,0,1.8),(-8,0,-20))

# ---------- Studio ----------
def studio(px):
    sc=C().scene; ca=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',ca); sc.collection.objects.link(co); sc.camera=co; ca.lens=104
    z=Vector((0,0,1.95)); co.location=(0,-19.5,5.6); co.rotation_euler=(z-co.location).to_track_quat('-Z','Y').to_euler()
    def licht(p,e,s,c='#ffffff',schatten=True):
        l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=s; l.color=lin(c)[:3]; l.use_shadow=schatten; o=bpy.data.objects.new('l',l); sc.collection.objects.link(o); o.location=p; o.rotation_euler=(z-o.location).to_track_quat('-Z','Y').to_euler()
    # Hauptlicht hoch und groß: kurzer, weicher Schatten direkt am Körper. Kantenlicht von hinten ohne Schatten, sonst läuft er nach vorn aus dem Bild.
    licht((-4.5,-4,11),980,7); licht((8,-6,4),90,6,'#e6e8ff',False); licht((3,7,7),260,4,'#ffffff',False)
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']; bg.inputs['Strength'].default_value=.62
    # Umgebung oben weiß, nach unten kühl grau: gibt den weißen Körpern Form
    tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); ra=nt.nodes.new('ShaderNodeValToRGB'); mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=-.6; mr.inputs['From Max'].default_value=.9
    ra.color_ramp.elements[0].color=lin('#8f8fa8'); ra.color_ramp.elements[1].color=(1,1,1,1)
    nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs['Z'],mr.inputs['Value']); nt.links.new(mr.outputs[0],ra.inputs[0]); nt.links.new(ra.outputs[0],bg.inputs['Color'])
    bpy.ops.mesh.primitive_plane_add(size=60); b=C().object; b.is_shadow_catcher=True
    sc.render.engine='CYCLES'
    if 'cycles' not in C().preferences.addons: bpy.ops.preferences.addon_enable(module='cycles')
    p=C().preferences.addons['cycles'].preferences
    try:
        p.compute_device_type='METAL'; p.get_devices()
        for d in p.devices: d.use=d.type=='METAL'
        sc.cycles.device='GPU'
    except Exception: pass
    sc.cycles.samples=48 if KL else 192; sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'
    sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'; sc.view_settings.exposure=-.2
    sc.render.resolution_x=sc.render.resolution_y=px; sc.render.image_settings.file_format='WEBP'; sc.render.image_settings.color_mode='RGBA'; sc.render.image_settings.quality=92
def auslauf(p):
    """Schatten zu den Bildrändern weich ausblenden, damit nirgends eine Kante steht"""
    import numpy as np
    im=bpy.data.images.load(p,check_existing=False); w,h=im.size; a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); a=a.reshape(h,w,4)
    def kante(n,b): t=np.clip(np.minimum(np.arange(n),np.arange(n)[::-1])/(n*b),0,1); return t*t*(3-2*t)
    f=kante(w,.17)[None,:]*np.maximum(kante(h,.1)[:,None],(np.arange(h)>h/2)[:,None]); hell=a[...,:3].max(-1)
    schatten=hell<.12; a[...,3]*=np.where(schatten,f,1); im.pixels.foreach_set(a.ravel()); im.file_format='WEBP'; im.save(filepath=p,quality=92); bpy.data.images.remove(im)
for n in A or [k[2:] for k in list(globals()) if k.startswith('m_')]:
    neu(); globals()['m_'+n](); studio(420 if KL else 1500); C().scene.render.filepath=os.path.join(D,'motive',n+'.webp'); bpy.ops.render.render(write_still=True); auslauf(C().scene.render.filepath); print('FERTIG',n)
