import sys, os, math, json
D=os.path.dirname(os.path.abspath(__file__)); exec(open(D+'/model.py').read()); exec(open(D+'/car.py').read())
bpy.ops.wm.read_factory_settings(use_empty=True); C=bpy.context
KINDS=('sattel','pult','flach'); materials(); ground(); garden(); PV={}
for k in KINDS: body(k); roof(k); PV[k]=panels(k)
battery(); CAR=car(); sc=C.scene
# Kamera: echte Isometrie, nichts verzerrt, deshalb lassen sich Ebenen später pixelgenau verschieben
cam=bpy.data.cameras.new('cam'); cam.type='ORTHO'; CO=bpy.data.objects.new('cam',cam); sc.collection.objects.link(CO); sc.camera=CO
EL=math.radians(31); d=Vector((math.cos(EL)/math.sqrt(2),-math.cos(EL)/math.sqrt(2),math.sin(EL))); TG=Vector((0,0,1.5)); CO.location=TG+d*60; CO.rotation_euler=d.to_track_quat('Z','Y').to_euler(); cam.ortho_scale=14.5; cam.clip_end=200
sun=bpy.data.lights.new('sonne','SUN'); SO=bpy.data.objects.new('sonne',sun); sc.collection.objects.link(SO)
fill=bpy.data.lights.new('fuell','AREA'); fill.size=16; FO=bpy.data.objects.new('fuell',fill); sc.collection.objects.link(FO); FO.location=(14,-6,13); FO.rotation_euler=(Vector((0,0,0))-FO.location).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; BG=w.node_tree.nodes['Background']
# Himmel mit Verlauf: spiegelt sich schön im Modulglas
tc=w.node_tree.nodes.new('ShaderNodeTexCoord'); sx=w.node_tree.nodes.new('ShaderNodeSeparateXYZ'); RP=w.node_tree.nodes.new('ShaderNodeValToRGB'); w.node_tree.links.new(tc.outputs['Generated'],sx.inputs[0]); w.node_tree.links.new(sx.outputs['Z'],RP.inputs['Fac']); w.node_tree.links.new(RP.outputs['Color'],BG.inputs['Color'])
sc.render.engine='CYCLES'; p=C.preferences.addons['cycles'].preferences if 'cycles' in C.preferences.addons else None
if p is None: bpy.ops.preferences.addon_enable(module='cycles'); p=C.preferences.addons['cycles'].preferences
p.compute_device_type='METAL'; p.get_devices()
for dv in p.devices: dv.use=dv.type=='METAL'
sc.cycles.device='GPU'; sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.02; sc.cycles.max_bounces=8; sc.render.use_persistent_data=True
sc.render.film_transparent=True; sc.view_settings.view_transform='AgX'; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.cycles.sample_clamp_indirect=6
for l in ('AgX - Punchy','AgX - Medium High Contrast'):
    try: sc.view_settings.look=l; break
    except Exception: pass
def lerp(a,b,t): return a+(b-a)*t
def mix(a,b,t): return [lerp(x,y,t) for x,y in zip(srgb(a),srgb(b))]
def day(t):
    """t 0 = erster Sonnenstrahl, 1 = voller Sonnenschein"""
    el=math.radians(lerp(20,52,t)); az=math.radians(lerp(196,238,t)); v=Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)))
    SO.rotation_euler=v.to_track_quat('Z','Y').to_euler(); sun.energy=lerp(7.0,13.5,t); sun.color=mix('#ff9d5c','#fff1da',min(1,t*1.35))[:3]; sun.angle=math.radians(lerp(3.2,1.2,t))
    RP.color_ramp.elements[0].color=mix('#ffd9b8','#dcecff',t); RP.color_ramp.elements[1].color=mix('#9db7e6','#6ea8f2',t); BG.inputs['Strength'].default_value=lerp(.98,1.1,t)
    fill.energy=lerp(900,1150,t); fill.color=mix('#ffd2b0','#ffffff',t)[:3]; sc.view_settings.exposure=lerp(.12,.42,t); glow(0,0,0)
def dusk():
    v=Vector((-.75,.55,.42)); SO.rotation_euler=v.to_track_quat('Z','Y').to_euler(); sun.energy=1.5; sun.color=srgb('#8aa0ff')[:3]; sun.angle=.25
    RP.color_ramp.elements[0].color=srgb('#7d7fc4'); RP.color_ramp.elements[1].color=srgb('#2d3f80'); BG.inputs['Strength'].default_value=.95; fill.energy=420; fill.color=srgb('#9db0ff')[:3]; sc.view_settings.exposure=.25; glow(0,0,0)
def E(m,s): MATS[m].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=s
def glow(house,led,carl):
    for i in range(3): MATS['glas%d'%i].node_tree.nodes['stark'].inputs[1].default_value=9*house*(1,.85,.95)[i]
    E('lampe',14*house); E('led',9*led); E('scheinw',26*carl); E('rueckl',4*carl)
def show(kind, n=0, batt=False, auto=False, base=True):
    for k in KINDS:
        bpy.data.collections['haus_'+k].hide_render=not(base and k==kind); bpy.data.collections['pv_'+k].hide_render=not(base and k==kind)
        for i,o in enumerate(PV[k]):
            h=i>=n; o.hide_render=h
            for c in o.children: c.hide_render=h
    bpy.data.collections['speicher'].hide_render=not batt; bpy.data.collections['auto'].hide_render=not auto
    for c in ('grund','garten'): bpy.data.collections[c].hide_render=not base
def shot(f, wpx=1200, spp=96):
    sc.render.resolution_x=wpx; sc.render.resolution_y=round(wpx*.82); sc.cycles.samples=spp; sc.render.filepath=f; bpy.ops.render.render(write_still=True)
