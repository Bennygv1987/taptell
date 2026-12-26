# Diorama Werkstatt: offene Schreinerei auf weißem Grund, rechts der Hof, vorn der Garten. 1 Einheit = 1 m, Helfer aus ../solar.
# Figuren schauen lokal nach -y. Kamera steht bei +x/-y, sichtbar sind also Flächen nach +x, -y und oben.
P=os.path.dirname(os.path.abspath(__file__))+'/' if 'P' not in globals() else P
SO_=P+'../solar/'
src=open(SO_+'scene.py').read().replace('__file__',repr(SO_+'scene.py')).replace("KINDS=('sattel','pult','flach'); materials(); ground(); garden(); PV={}","KINDS=(); materials(); PV={}").replace('battery(); CAR=car(); ','')
exec(src); exec(open(SO_+'extra.py').read()); xmats(); CC=bpy.data.collections
S=4.4; WX0,WX1,WY0,WY1=-4.05,1.6,-1.5,4.05; WH=2.75; TX,TY,TZ=-1.0,.2,.8     # Wände, Mitteltisch
TG=Vector((0,0,.95)); CO.location=TG+d*60; cam.ortho_scale=12.9
def licht():
    """helles, weiches Studiolicht: Sonne von vorn, Schatten fallen nach hinten"""
    el,az=math.radians(50),math.radians(-68); v=Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)))
    SO.rotation_euler=v.to_track_quat('Z','Y').to_euler(); sun.energy=6.2; sun.color=srgb('#fff3e2')[:3]; sun.angle=math.radians(7)
    RP.color_ramp.elements[0].color=srgb('#ffffff'); RP.color_ramp.elements[1].color=srgb('#f1f5fb'); BG.inputs['Strength'].default_value=1.25; fill.energy=700; fill.color=(1,1,1); sc.view_settings.exposure=.5; glow(0,0,0)
def wood(n,c1,c2,ax='x',rough=.5,var=.1):
    m=bpy.data.materials.new(n); MATS[n]=m; m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=.08
    tc=nt.nodes.new('ShaderNodeTexCoord'); g=nt.nodes.new('ShaderNodeNewGeometry'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value={'x':(.55,9,9),'y':(9,.55,9),'z':(9,9,.55)}[ax]; nt.links.new(tc.outputs['Object'],mp.inputs['Vector'])
    cm=nt.nodes.new('ShaderNodeCombineXYZ'); mu=nt.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=40; nt.links.new(g.outputs['Random Per Island'],mu.inputs[0])
    for k in 'XYZ': nt.links.new(mu.outputs[0],cm.inputs[k])
    nt.links.new(cm.outputs[0],mp.inputs['Location']); nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2.2; nz.inputs['Detail'].default_value=7; nt.links.new(mp.outputs[0],nz.inputs['Vector'])
    r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=srgb(c2); r.color_ramp.elements[1].color=srgb(c1); r.color_ramp.elements[0].position=.33; r.color_ramp.elements[1].position=.64; nt.links.new(nz.outputs['Fac'],r.inputs['Fac']); nt.links.new(r.outputs['Color'],b.inputs['Base Color']); return varied(m,var)
def wmats():
    for a in 'xyz': wood('eiche_'+a,'#e2b67e','#c8965a',a); wood('buche_'+a,'#efd3a8','#dfba86',a); wood('nuss_'+a,'#94683f','#6f4a2b',a)
    wood('laerche_y','#d9a066','#ba7c42','y',var=.12); wood('laerche_x','#d9a066','#ba7c42','x',var=.12); wood('boden','#dcb17c','#c39259','x',.42,.13)
    mat('wandw','#fbfbf9',.85); mat('estrich','#dfdfdb',.7,noise_amt=.04,scale=4); mat('sockelw','#fbfbf9',.5,coat=.1); mat('kante','#6f7a3a',.5); mat('oliv','#6f7a3a',.55,coat=.1); mat('olivd','#4d5528',.55); mat('lime','#a4bc29',.45,coat=.2)
    mat('hofp','#e6e4de',.8,noise_amt=.05,scale=9); varied(MATS['hofp'],.045); mat('anth','#3a3c3b',.5,metal=.15,coat=.1); mat('grauh','#d5d8d8',.4,metal=.15,coat=.25); mat('alug','#c3c8ca',.3,metal=.75); mat('shirtg','#55595a',.8); mat('hoseg','#3b3a3a',.8); mat('hoseb','#7d6a55',.85); mat('schuhb','#5a4030',.7)
    mat('jeans','#4d6687',.85); mat('creme','#efe6d6',.85); mat('ziegelr','#c8644a',.8); mat('hautC','#8a5a3c',.5,coat=.1); mat('grauhaar','#b9b6b0',.6); mat('blond','#d9b36a',.6); mat('gelbh','#f2b632',.35,coat=.3); mat('messing','#c9a24a',.3,metal=.85); mat('stoffg','#8f9a55',.9)
    mat('gold1','#e9bd7c',.85,noise_amt=.12,scale=9); mat('gold2','#f4d9a9',.85); mat('gold3','#cf9450',.85); mat('fenster','#e2f0f7',.12,coat=.6,emis='#e6f4fc',es=1.0); mat('papier','#ffffff',.8); mat('zelle','#e4e6e2',.8); mat('spaene','#edcf9d',.8); mat('ton','#c98a5f',.8)
def kiste(n,sx,sy,sz,x,y,z,m,b=.012,rot=None,parent=None): return box(n,(sx,sy,sz),(x,y,z+sz/2),MATS[m],b,rot=rot,parent=parent)
def stab(p,q,r,m,r2=None,parent=None,v=20):
    p,q=Vector(p),Vector(q); e=q-p; o=cyl('stab',r,max(e.length,1e-3),(p+q)/2,MATS[m],bevel=0,v=v,r2=r2,parent=parent); o.rotation_euler=e.to_track_quat('Z','Y').to_euler(); return o
def ball(loc,r,m,parent=None,rot=None,seg=28):
    r=(r,)*3 if not hasattr(r,'__len__') else r; bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg*2//3,radius=1); bmesh.ops.scale(bm,vec=r,verts=bm.verts); me=bpy.data.meshes.new('ball'); bm.to_mesh(me); bm.free(); o=obj('ball',me,MATS[m],parent=parent); o.location=loc
    if rot: o.rotation_euler=rot
    return o
def ring(loc,R_,r,m,rot=(0,0,0),parent=None):
    n,k=48,12; V=[((R_+r*math.cos(b))*math.cos(a),(R_+r*math.cos(b))*math.sin(a),r*math.sin(b)) for a in [i*2*math.pi/n for i in range(n)] for b in [j*2*math.pi/k for j in range(k)]]; F=[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k) for i in range(n) for j in range(k)]
    o=poly('ring',V,F,MATS[m]); o.location=loc; o.rotation_euler=rot; o.parent=parent; return o
def schrift(t,loc,rot,size,m):
    c=bpy.data.curves.new('txt','FONT'); c.body=t; c.size=size; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=.003; o=bpy.data.objects.new('txt',c); COL.objects.link(o); c.materials.append(MATS[m]); o.location=loc; o.rotation_euler=rot; return o

# ---------- Grund, Wände, feste Einrichtung ----------
def grund():
    use('grund'); rng=random.Random(4)
    rbox('platte',2*S,2*S,.34,.75,(0,0,-.02),MATS['sockelw'],.1); rbox('innen',WX1-WX0+.1,WY1-WY0+.1,.03,.02,((WX0+WX1)/2,(WY0+WY1)/2,0),MATS['estrich'],.004)
    box('schw',(.07,WY1-WY0,.012),(WX1+.04,(WY0+WY1)/2,.0),MATS['oliv'],.002); box('schw',(WX1-WX0+.1,.07,.012),((WX0+WX1)/2,WY0-.04,.0),MATS['oliv'],.002)
    st=mbase((.46,.3,.03),.008); ms=[]
    for r in range(28):
        for c in range(6):
            x=1.93+c*.475+(.2375 if r%2 else 0); y=-4.1+r*.312
            ax,ay=abs(x)+.23-(S-.75),abs(y)+.15-(S-.75)
            if x>4.12 or y>4.25 or (ax>0 and ay>0 and math.hypot(ax,ay)>.62): continue
            ms.append(np.array(Matrix.Translation((x,y,-.012+rng.uniform(-.002,.002)))))
    scatter('hof',st,ms,MATS['hofp'])
    for i in range(6): kiste('tritt',.62,.34,.05,1.05,-1.86-i*.44,-.035,'hofp',.02)
    ms=[]
    def frei(x,y):
        if x>1.62 or y>-1.62 or (.68<x<1.42 and y>-4.3): return False
        ax,ay=abs(x)-(S-.8),abs(y)-(S-.8)
        return not(ax>0 and ay>0 and math.hypot(ax,ay)>.68) and x>-S+.1 and y>-S+.1
    while len(ms)<36000:
        x,y=rng.uniform(-S,1.7),rng.uniform(-S,-1.6)
        if not frei(x,y): continue
        h=.06+.035*noise.noise((x*.9,y*.9,0))+rng.uniform(-.012,.015); ms.append(np.array(Matrix.Translation((x,y,-.025))@Matrix.Rotation(rng.uniform(0,6.28),4,'Z')@Matrix.Rotation(rng.uniform(.05,.5),4,'X')@Matrix.Diagonal((1,1,max(.045,h),1))))
    scatter('gras',([(-.012,0,0),(.012,0,0),(.006,0,.6),(-.006,0,.6),(0,.0,1)],[(0,1,2),(0,2,3),(3,2,4)]),ms,varied(mat('grasw','#a9c06a',.75,spec=.2),.16))
    use('schattenplatte'); o=box('sp',(40,40,.02),(0,0,-.38),MATS['weiss'],0); o.is_shadow_catcher=True
def waende():
    use('wand'); t=.14; g=[]
    yb=WY1+t/2; fx0,fx1,fz0,fz1=-3.35,-.85,1.02,2.3                      # Fenster in der Rückwand
    for sx,x,sz,z in ((fx0-WX0+t,(fx0+WX0-t)/2,WH,0),(WX1-fx1,(WX1+fx1)/2,WH,0),(fx1-fx0,(fx0+fx1)/2,fz0,0),(fx1-fx0,(fx0+fx1)/2,WH-fz1,fz1)): kiste('w',sx,t,sz,x,yb,z,'wandw',.004)
    kiste('w',t,WY1-WY0,WH,WX0-t/2,(WY0+WY1)/2,0,'wandw',.004)
    kiste('k',WX1-WX0+t+.02,t+.03,.045,(WX0-t+WX1)/2,yb,WH,'eiche_x',.008); kiste('k',t+.03,WY1-WY0+.02,.045,WX0-t/2,(WY0+WY1)/2,WH,'eiche_y',.008)
    kiste('k',.05,t+.03,WH,WX1+.02,yb,0,'eiche_z',.008); kiste('k',t+.03,.05,WH,WX0-t/2,WY0-.02,0,'eiche_z',.008)
    box('gl',(fx1-fx0,.02,fz1-fz0),((fx0+fx1)/2,yb,(fz0+fz1)/2),MATS['fenster'],0)
    for i in range(5): kiste('spr',.045,.09,fz1-fz0,fx0+(fx1-fx0)*i/4,yb-.03,fz0,'anth',.006)
    for z in (fz0,fz0+.86,fz1-.045): kiste('spr',fx1-fx0,.09,.045,(fx0+fx1)/2,yb-.03,z,'anth',.006)
    kiste('bank',fx1-fx0+.14,.24,.04,(fx0+fx1)/2,WY1-.1,fz0-.04,'eiche_x',.008)
    for x,h in ((-3.1,.2),(-1.15,.26)): cyl('topf',.075,.13,(x,WY1-.1,fz0+.065),MATS['ton'],r2=.095,bevel=.01); bush(x,WY1-.1,.13,MATS['blatt3'],int(-x*10)); [setattr(o.location,'z',o.location.z+fz0+.13) for o in COL.objects[-2:]]
    # Werkzeugwand
    x=WX0; kiste('tafel',.03,2.2,1.15,x+.02,1.35,1.2,'oliv',.01); X=x+.055
    for i,(y,h) in enumerate(((.42,.34),(.56,.4),(.7,.3))): kiste('ha',.03,.03,h,X,y,1.75-h/2,'eiche_z',.008); kiste('hk',.05,.16-.02*i,.055,X+.005,y,1.75+h/2-.03,'anth',.01)
    for i in range(6): y=.9+i*.085; kiste('st',.028,.03,.13,X,y,1.78,'gelbh' if i%2 else 'eiche_z',.01); kiste('sk',.012,.018+.004*i,.13,X,y,1.65,'alug',.002)
    poly('sage',[(X,1.5,1.98),(X,2.05,2.1),(X,2.05,1.9),(X,1.5,1.9),(X+.008,1.5,1.98),(X+.008,2.05,2.1),(X+.008,2.05,1.9),(X+.008,1.5,1.9)],[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],MATS['alug'],.001); kiste('sg',.03,.16,.2,X,2.12,1.9,'eiche_z',.03)
    kiste('wi',.012,.05,.42,X,2.28,1.5,'alug',.002); kiste('wi',.025,.24,.05,X,2.18,1.5,'eiche_y',.004)
    for i in range(4):
        y=1.5+i*.15; kiste('zw',.02,.03,.44,X,y,1.33,'alug',.003); kiste('zw',.03,.12,.03,X,y+.05,1.74,'anth',.004); kiste('zw',.03,.12,.03,X,y+.05,1.46,'anth',.004); cyl('zg',.016,.12,(X,y+.1,1.38),MATS['gelbh'],bevel=.003,v=14)
    kiste('bo',.2,.75,.03,x+.12,.72,1.36,'eiche_y',.005)
    for i,m in enumerate(('weiss','lime','anth','weiss')): cyl('do',.05,.13,(x+.13,.45+i*.17,1.455),MATS[m],bevel=.01,v=24)
    # Werkbank darunter
    kiste('wb',.72,2.3,.075,x+.4,1.35,.82,'buche_y',.012); kiste('wbs',.62,2.1,.12,x+.4,1.35,.7,'eiche_y',.008)
    for y in (.3,2.4): kiste('wbb',.6,.1,.7,x+.4,y,0,'eiche_z',.01)
    kiste('wbr',.55,2.0,.03,x+.4,1.35,.18,'eiche_y',.006)
    for i,m in enumerate(('oliv','grauh','oliv')): kiste('kof',.42,.46,.3,x+.4,.72+i*.6,.21,m,.03); kiste('kog',.03,.16,.03,x+.625,.72+i*.6,.4,'anth',.008)
    kiste('spann',.1,.3,.16,x+.8,2.1,.7,'buche_y',.012); cyl('spst',.014,.34,(x+.92,2.1,.76),MATS['alug'],rot=(math.pi/2,0,0),bevel=0,v=14)
    kiste('hob',.09,.34,.07,x+.45,1.6,.895,'eiche_y',.012); kiste('hobe',.03,.06,.1,x+.45,1.62,.95,'alug',.006); kiste('br',.24,.9,.03,x+.38,.85,.895,'eiche_y',.004)
    cyl('tas',.045,.1,(x+.62,.4,.945),MATS['weiss'],bevel=.008,v=28)
def regal():
    """Holzlager an der Rückwand"""
    use('regal'); y=WY1-.02; rng=random.Random(5)
    for x in (-.35,.55,1.4): kiste('rs',.06,.08,2.35,x,y-.05,0,'anth',.008)
    for k,z in enumerate((.35,.85,1.35,1.85)):
        for x in (-.35,.55,1.4): kiste('ra',.045,.5,.05,x,y-.3,z,'anth',.008)
        ax=('eiche_x','buche_x','nuss_x','eiche_x')[k]
        for j in range(3 if k<3 else 2):
            for i in range(3): L=2.05+rng.uniform(-.14,.1); kiste('rb',L,.135,.05,.52+rng.uniform(-.04,.04),y-.12-i*.15,z+.05+j*.055,ax,.005)
SX,SY=-1.75,2.55
def saege():
    """Formatkreissäge mit Rolltisch, davor Platz für die Person links"""
    use('saege'); x,y=SX,SY
    kiste('gk',1.0,.72,.78,x+.35,y+.2,0,'grauh',.03); kiste('gs',1.01,.73,.1,x+.35,y+.2,.55,'oliv',.004); kiste('gp',.02,.3,.2,x+.86,y+.2,.26,'anth',.006); kiste('ti',1.5,.92,.05,x+.4,y+.22,.8,'alug',.008)
    kiste('rt',2.7,.3,.05,x+.35,y-.42,.8,'alug',.008); kiste('rtr',2.7,.05,.11,x+.35,y-.42,.69,'anth',.006); kiste('rtb',.08,.2,.7,x-.75,y-.42,0,'anth',.01); kiste('rtb',.08,.2,.7,x+1.45,y-.42,0,'anth',.01)
    kiste('an',.05,.85,.09,x+.95,y+.22,.85,'anth',.008); kiste('hb',.62,.05,.2,x+.42,y-.17,1.02,'grauh',.05); kiste('hbo',.3,.055,.04,x+.42,y-.17,1.12,'lime',.01)
    cyl('bl',.17,.006,(x+.42,y-.17,.87),MATS['alug'],rot=(math.pi/2,0,0),bevel=0,v=64)
    stab((x+.55,y-.17,1.2),(x+.55,y+.5,1.62),.045,'alug'); ball((x+.55,y+.5,1.62),.05,'alug'); stab((x+.55,y+.5,1.62),(x+.55,WY1-.12,1.62),.05,'alug')
    ball((x+.55,WY1-.12,1.62),.055,'alug'); stab((x+.55,WY1-.12,1.62),(x+.55,WY1-.12,2.55),.055,'alug'); ball((x+.55,WY1-.12,2.55),.06,'alug'); stab((x+.55,WY1-.12,2.55),(WX1-.1,WY1-.12,2.55),.06,'alug',v=28)
def tisch():
    """Montagetisch in der Mitte"""
    use('tisch'); kiste('tp',1.7,.95,.07,TX,TY,TZ-.07,'buche_x',.012); kiste('tz',1.5,.8,.1,TX,TY,TZ-.17,'eiche_x',.008)
    for a in (-.72,.72):
        for b in (-.36,.36): kiste('tb',.09,.09,TZ-.1,TX+a,TY+b,0,'eiche_z',.01)
    kiste('tr',1.4,.05,.07,TX,TY-.36,.2,'eiche_x',.006); kiste('tr',1.4,.05,.07,TX,TY+.36,.2,'eiche_x',.006)
def kalender(k=None):
    """großer Wandkalender an der linken Wand, k = welche Antwort markiert ist"""
    x=WX0+.02; y0,z0,w,h=-1.3,1.05,1.15,1.25
    if k is None:
        use('kal'); kiste('kl',.03,w+.1,h+.1,x+.01,y0+w/2,z0-.05,'eiche_z',.012); kiste('kp',.012,w,h,x+.034,y0+w/2,z0,'papier',.003); kiste('kh',.014,w,.24,x+.036,y0+w/2,z0+h-.24,'oliv',.003)
        for i in range(6): cyl('kr',.018,.05,(x+.05,y0+.14+i*(w-.28)/5,z0+h),MATS['alug'],bevel=0,v=14)
    else: use('kal%d'%k)
    mk={0:[(0,0)],1:[(3,2)],2:[(5,3)],3:[(6,4)],4:[(0,1),(2,3),(3,0),(4,4),(5,2),(1,4)]}.get(k,[])
    for r in range(5):
        for c in range(7):
            on=(c,r) in mk; 
            if k is not None and not on: continue
            q=.118 if not on else .15; y=y0+.115+c*.153; z=z0+h-.38-r*.178
            box('ze',(.01 if not on else .035,q,q),(x+.044+(.014 if on else 0),y,z),MATS['lime' if on else 'zelle'],.004 if not on else .014)
            if on: stab((x+.082,y-.045,z+.0),(x+.082,y-.012,z-.035),.012,'papier',v=10); stab((x+.082,y-.012,z-.035),(x+.082,y+.05,z+.04),.012,'papier',v=10)
    if k in (2,3):                                                       # abgerissene Blätter
        rng=random.Random(k)
        for i in range(3 if k==2 else 6):
            o=kiste('bl',.62,.5,.008,x+.62+rng.uniform(-.25,.45),y0+.5+rng.uniform(-.45,.55),.005+i*.012,'papier',.002,rot=(0,rng.uniform(-.05,.05),rng.uniform(0,3)))
            s=kiste('blh',.62,.1,.006,0,0,.006,'oliv',.001); s.parent=o; s.location=(0,.19,.006)

# ---------- Teile, die auf Antworten hin erscheinen ----------
FR,FN,FY=.2,13,1.15                                                      # Bodenreihen im Raum
DR,DN,DY,DX0,DX1=.2,10,-1.78,-3.85,-.25                                    # Terrasse im Garten
def boden():
    use('boden'); rng=random.Random(5)
    for r in range(FN):
        y=FY-FR*(r+.5); cut=[WX0]+sorted(rng.uniform(WX0+1.0,WX1-1.0) for _ in range(2 if r%2 else 3))+[WX1-.02]; cut=[c for i,c in enumerate(cut) if i==0 or c-cut[i-1]>.7 or c==cut[-1]]
        for a,b in zip(cut,cut[1:]): box('d',(b-a-.005,FR-.006,.022),((a+b)/2,y,.011),MATS['boden'],.003,seg=2)
    use('stapel'); 
    for l in range(3):
        for i in range(3): kiste('sd',1.25,.19,.024,.55+rng.uniform(-.02,.02),2.0+i*.2,.0+l*.026,'boden',.003)
def garten():
    use('deck'); rng=random.Random(9)
    for r in range(DN):
        y=DY-DR*(r+.5); m=DX0+(DX1-DX0)*(.38 if r%2 else .66)
        for a,b in ((DX0,m),(m,DX1)): box('d',(b-a-.008,DR-.014,.035),((a+b)/2,y,.16),MATS['laerche_x'],.006,seg=2)
    box('dk',(DX1-DX0-.05,DR*DN-.05,.12),((DX0+DX1)/2,DY-DR*DN/2,.07),MATS['anth'],.004)
    use('deckf'); box('bl',(DX1-DX0+.03,.03,.17),((DX0+DX1)/2,DY-DR*DN-.01,.09),MATS['laerche_x'],.005)
    use('zaun'); x=-4.12
    for i in range(4): kiste('zp',.09,.09,1.42,x,-1.72-i*.8,0,'anth',.01)
    for i in range(3):
        for j in range(9): kiste('zl',.028,.69,.115,x+.01,-2.12-i*.8,.1+j*.143,'laerche_y',.006)
def stuhl3():
    """Stuhl in drei Schritten"""
    z=TZ; x,y=TX+.15,TY
    use('mo1')
    for a in (-.19,.19):
        for b in (-.19,.19): stab((x+a*1.15,y+b*1.15,z),(x+a*.95,y+b*.95,z+.43),.022,'eiche_z',.03)
    for a in (-.18,.18): stab((x+a,y-.18,z+.2),(x+a,y+.18,z+.2),.013,'eiche_y')
    use('mo2'); box('si',(.5,.48,.05),(x,y,z+.45),MATS['eiche_x'],.022,seg=4)
    use('mo3')
    for b in (-.17,.17): stab((x-.21,y+b,z+.46),(x-.29,y+b,z+.92),.02,'eiche_z',.017)
    for k in (0,1,2): box('le',(.03,.42,.085),(x-.245-.022*k,y,z+.62+k*.125),MATS['eiche_y'],.012,rot=(0,-.17,0))
def werkstuecke():
    z=TZ; x,y=TX+.1,TY
    use('w0'); rng=random.Random(2)
    for i,(m,dy,r) in enumerate((('buche_x',-.2,.02),('eiche_x',.02,-.05),('nuss_x',.2,.07))): kiste('b',.95,.15,.032,x,y+dy,z,m,.004,rot=(0,0,r))
    kiste('b',.8,.15,.032,x+.03,y+.0,z+.033,'eiche_x',.004,rot=(0,0,.35)); stab((x-.35,y-.32,z+.012),(x-.15,y-.36,z+.012),.011,'gelbh',v=6); kiste('zs',.3,.03,.012,x+.25,y-.36,z,'gelbh',.003)
    use('w1'); kiste('vb',.4,.36,.03,x,y,z,'eiche_x',.004); kiste('vk',.27,.25,.27,x,y,z+.03,'buche_z',.006)
    o=poly('vg',[(x+.135,y-.125,z+.3),(x+.135,y+.125,z+.3),(x+.135,y,z+.43),(x-.135,y-.125,z+.3),(x-.135,y+.125,z+.3),(x-.135,y,z+.43)],[(0,1,2),(3,4,5),(0,1,4,3),(1,2,5,4),(0,2,5,3)],MATS['buche_z'],.003)
    for s in (-1,1): box('vd',(.38,.235,.022),(x,y+s*.088,z+.385),MATS['oliv'],.004,rot=(-s*.8,0,0))
    cyl('vl',.045,.01,(x+.138,y,z+.21),MATS['anth'],rot=(0,math.pi/2,0),bevel=0,v=30); stab((x+.13,y,z+.12),(x+.2,y,z+.12),.009,'eiche_x',v=10)
    use('w2'); cyl('hs',.23,.05,(x,y,z+.5),MATS['eiche_x'],bevel=.016,v=64)
    for i in range(3): a=i*2.094+.35; c,s=math.cos(a),math.sin(a); stab((x+c*.23,y+s*.23,z),(x+c*.12,y+s*.12,z+.48),.02,'eiche_z',.028)
    ring((x,y,z+.17),.185,.011,'messing')
    use('w3'); kiste('nk',.52,.44,.36,x,y,z+.2,'eiche_x',.012); kiste('ns',.016,.36,.13,x+.262,y,z+.38,'buche_y',.006); kiste('ns',.016,.36,.13,x+.262,y,z+.225,'buche_y',.006)
    for q in (.445,.29): ball((x+.285,y,z+q),.016,'messing')
    for a in (-.2,.2):
        for b in (-.16,.16): stab((x+a*1.12,y+b*1.12,z),(x+a,y+b,z+.2),.014,'eiche_z',.02)
    use('w4'); W_=1.15; kiste('kk',W_,.5,.62,x,y,z+.14,'nuss_x',.014); kiste('kt',W_+.05,.55,.035,x,y,z+.76,'eiche_x',.01)
    for i in range(3):
        for j in range(9): kiste('kl',.022,.016,.52,x-W_/2+.075+i*.37+j*.031,y-.256,z+.19,'eiche_z',.004)
        if i<2: kiste('kf',.012,.012,.6,x-W_/2+.38+i*.37,y-.252,z+.15,'anth',.002)
    for i in range(3): kiste('ks',.016,.42,.17,x+W_/2+.006,y,z+.18+i*.19,'eiche_y',.006); ball((x+W_/2+.024,y,z+.265+i*.19),.014,'messing')
    for a in (-.48,.48):
        for b in (-.18,.18): stab((x+a*1.04,y+b*1.05,z),(x+a,y+b,z+.15),.013,'messing',.02)
VX,VY=3.02,-1.15
def van():
    use('van'); x,y=VX,VY; w=.86; PR=[(-2.12,.3),(-2.18,.72),(-2.02,.97),(-1.5,1.1),(-.82,1.93),(-.55,2.04),(2.12,2.04),(2.19,1.95),(2.19,.3)]; n=len(PR)
    o=poly('ka',[(x+s*w,y+a,b) for s in (-1,1) for a,b in PR],[list(range(n)),list(range(n,2*n))]+[[i,(i+1)%n,(i+1)%n+n,i+n] for i in range(n)],MATS['weiss'],.085); o.modifiers['b'].segments=6
    nx,nz=(1.93-1.1),-(-.82+1.5); L=math.hypot(nx,nz); nx,nz=-nx/L*.012,-nz/L*.012
    def q(t,xx): a=(-1.5+.68*t,1.1+.83*t); return (x+xx,y+a[0]+nx,a[1]+nz)
    poly('fs',[q(.1,-.72),q(.1,.72),q(.93,.66),q(.93,-.66)],[(0,1,2,3)],MATS['autoglas'],0,False)
    X=x+w+.004; poly('sf',[(X,y-1.33,1.12),(X,y-.42,1.12),(X,y-.42,1.8),(X,y-.8,1.8)],[(0,1,2,3)],MATS['autoglas'],0,False)
    for yy in (-.36,.72): box('fu',(.008,.012,1.55),(X,y+yy,1.12),MATS['grauh'],.001)
    box('fu',(.008,1.08,.012),(X,y+.18,1.89),MATS['grauh'],.001); box('sch',(.014,1.45,.02),(X,y+1.45,1.28),MATS['anth'],.004)
    box('st',(.008,3.5,.09),(X,y+.42,.74),MATS['oliv'],.002); box('st',(.008,3.5,.03),(X,y+.42,.65),MATS['lime'],.002)
    for yy in (-.52,.62): box('gr',(.03,.17,.04),(X+.01,y+yy,1.0),MATS['anth'],.012)
    kiste('un',1.68,4.2,.12,x,y,.22,'anth',.04); box('sto',(1.66,.12,.2),(x,y-2.15,.4),MATS['anth'],.05); box('gri',(.95,.04,.15),(x,y-2.185,.66),MATS['anth'],.03); box('kz',(.42,.02,.09),(x,y-2.222,.42),MATS['weiss'],.006)
    for s in (-1,1): box('li',(.24,.1,.15),(x+s*.64,y-2.1,.77),MATS['grauh'],.04,rot=(.2,0,s*.12)); box('lii',(.16,.04,.08),(x+s*.64,y-2.15,.77),MATS['papier'],.02); box('sp',(.17,.09,.2),(x+s*.99,y-1.22,1.2),MATS['anth'],.035)
    for yy in (-1.4,1.38): rad(x+w-.06,y+yy,.33); cyl('rk',.4,.03,(x+w-.008,y+yy,.35),MATS['anth'],rot=(0,math.pi/2,0),bevel=.004,v=56)
    use('last'); kiste('dt',.05,1.9,.05,x-.55,y+.8,2.07,'anth',.01); kiste('dt',.05,1.9,.05,x+.55,y+.8,2.07,'anth',.01)
    for i in range(4): kiste('db',.17,2.5,.045,x-.35+i*.23,y+.75,2.12,'eiche_y',.005)
def rad(x,y,r):
    cyl('rf',r,.2,(x,y,r),MATS['gummi'],rot=(0,math.pi/2,0),bevel=.05,v=56); cyl('fe',r*.64,.02,(x+.1,y,r),MATS['felge'],rot=(0,math.pi/2,0),bevel=.006,v=48); cyl('na',r*.2,.03,(x+.11,y,r),MATS['anth'],rot=(0,math.pi/2,0),bevel=.005,v=24)
    for i in range(6): a=i*math.pi/3; box('sl',(.014,r*.2,r*.2),(x+.108,y+math.cos(a)*r*.42,r+math.sin(a)*r*.42),MATS['anth'],.015,rot=(a,0,0))
def haenger():
    use('haenger'); x,y=VX,VY+3.55
    kiste('hb',1.5,2.1,.07,x,y,.5,'alug',.01)
    for s in (-1,1): kiste('hs',.035,2.1,.3,x+s*.75,y,.56,'alug',.008)
    for s in (-1,1): kiste('hs',1.5,.035,.3,x,y+s*1.05,.56,'alug',.008)
    kiste('hl',.045,2.12,.05,x+.755,y,.82,'oliv',.008); rad(x+.78,y,.27); kiste('kf',.26,.8,.05,x+.84,y,.6,'anth',.02); stab((x,y-1.0,.5),(x,y-1.42,.45),.035,'anth'); stab((x,y+.2,.02),(x,y+.2,.5),.02,'anth')
    rng=random.Random(3)
    for l in range(4):
        for i in range(6): kiste('ld',.2,1.9+rng.uniform(-.06,.06),.07,x-.56+i*.222,y,.58+l*.075,('eiche_y','laerche_y')[l%2],.006)
    for yy in (-.55,.55): kiste('gu',1.4,.05,.03,x,y+yy,.88,'lime',.004)
def schule():
    use('schild'); x,y=VX,VY-.25; kiste('sf',.3,.16,.05,x,y+.3,2.19 if 0 else 2.05,'anth',.01); box('sk',(1.15,.13,.34),(x,y-.02,2.29),MATS['papier'],.03); schrift('FAHRSCHULE',(x,y-.09,2.29),(math.pi/2,0,0),.17,'olivd')
    for i in range(3):
        cx,cy=x-.75+i*.72,-3.86; kiste('hf',.26,.26,.03,cx,cy,0,'ziegelr',.01); cyl('hk',.1,.42,(cx,cy,.24),MATS['ziegelr'],r2=.022,bevel=0,v=32); cyl('hw',.075,.1,(cx,cy,.26),MATS['papier'],r2=.055,bevel=0,v=32)
def rad2():
    use('rad'); x,y=2.75,-.9; r=.35
    for s in (-1,1):
        ring((x,y+s*.54,r),r-.025,.024,'gummi',(0,math.pi/2,0)); ring((x,y+s*.54,r),r-.06,.01,'alug',(0,math.pi/2,0)); cyl('nb',.03,.08,(x,y+s*.54,r),MATS['alug'],rot=(0,math.pi/2,0),bevel=.004,v=16)
        for i in range(12): a=i*math.pi/6; stab((x,y+s*.54,r),(x,y+s*.54+math.cos(a)*(r-.06),r+math.sin(a)*(r-.06)),.004,'alug',v=6)
    K=lambda a,b:(x,y+a,b); tr,sa,st,vo,hi=K(.02,.3),K(.18,.78),K(-.4,.8),K(-.54,r),K(.54,r)
    for a,b in ((tr,sa),(sa,(x,y-.38,.74)),(tr,(x,y-.42,.68)),(tr,hi),(sa,hi)): stab(a,b,.022,'oliv')
    stab((x,y-.38,.9),vo,.02,'oliv'); stab((x-.24,y-.36,.95),(x+.24,y-.36,.95),.016,'anth'); stab((x,y-.38,.86),(x,y-.36,.95),.018,'anth')
    for s in (-1,1): stab((x+s*.2,y-.36,.95),(x+s*.27,y-.28,.94),.022,'schuhb')
    stab(sa,(x,y+.2,.88),.016,'alug'); box('sat',(.14,.27,.06),(x,y+.2,.91),MATS['schuhb'],.028); cyl('kb',.08,.02,(x+.04,y+.02,.3),MATS['alug'],rot=(0,math.pi/2,0),bevel=.003,v=30); stab((x+.06,y+.02,.3),(x+.06,y-.1,.2),.012,'anth')
    kiste('gt',.2,.42,.03,x,y+.5,.76,'alug',.006); kiste('ko',.32,.38,.2,x,y+.52,.79,'eiche_y',.012); stab((x-.02,y+.1,.3),(x-.22,y+.16,.01),.012,'anth')

# ---------- Figuren: zwei Knochen je Arm und Bein, jede Haltung aus Händen und Füßen ----------
def knick(a,b,l1,l2,pol):
    a,b=Vector(a),Vector(b); v=b-a; D=min(v.length,(l1+l2)*.999); u=v.normalized(); b=a+u*D; k=(l1*l1-l2*l2+D*D)/(2*D); h=math.sqrt(max(0,l1*l1-k*k)); p=Vector(pol); p=(p-u*p.dot(u)); p=p.normalized() if p.length>1e-4 else Vector((0,0,1)); return a+u*k+p*h,b
def glied(a,b,r1,r2,m,R): stab(a,b,r1,m,r2,R,24); ball(a,r1,m,R); ball(b,r2,m,R)
def figur(n,loc,turn,o,hip=(0,0,.86),brust=None,hand=((-.27,-.06,.8),(.27,-.06,.8)),fuss=((-.11,0,0),(.11,0,0)),kopf=0,nick=0,s=1.0,knie=None,arm=None):
    """o: Kleidung; hip, hand, fuss in Metern vor der Figur (-y ist vorn)"""
    use(n) if n else None; R=bpy.data.objects.new('fig',None); COL.objects.link(R); H_=Vector(hip); B_=Vector(brust) if brust else H_+Vector((0,-.02,.46)); up_=(B_-H_).normalized(); q=up_.to_track_quat('Z','Y').to_euler(); sh=o.get('hemd','shirtg'); ho=o.get('hose','hoseg'); ha=o.get('haut','hautA')
    M=up_.to_track_quat('Z','Y').to_matrix(); fr=(M@Vector((0,-1,0))); fr=Vector((0,-1,0))-up_*Vector((0,-1,0)).dot(up_); fr.normalize(); re=Vector((1,0,0)); K=Matrix((re,-fr,up_)).transposed().to_euler()
    for i,sd in enumerate((-1,1)):
        h=H_+re*(sd*.1); f=Vector(fuss[i][:3])+Vector((0,.02,.09)); kn,f2=knick(h,f,.42,.42,knie[i] if knie else (sd*.12,-1,.1)); glied(h,kn,.105,.085,ho,R); glied(kn,f2,.085,.07,ho,R)
        fl=fuss[i][3] if len(fuss[i])>3 else 0; e=ball(f2+Vector((0,-.055,-.035+.02*abs(fl))),(.078,.15,.066),o.get('schuh','schuhb'),R,(fl,0,0)); box('sohle',(.13,.27,.03),f2+Vector((0,-.055,-.078+.02*abs(fl))),MATS['anth'],.014,rot=(fl,0,0),parent=R)
    be=ball(H_+up_*.0,(.18,.135,.13),ho,R,K); L_=(B_-H_).length; PR_=[(-.02,.172,.13),(.0,.186,.142),(.05,.186,.142),(.2,.186,.138),(.34,.2,.14),(.42,.212,.142),(.48,.2,.13),(.53,.15,.1),(.555,.08,.06)]; n_=32
    V=[H_+up_*(z*L_/.46)+re*(math.cos(a)*x)-fr*(math.sin(a)*y) for z,x,y in PR_ for a in [i*2*math.pi/n_ for i in range(n_)]]; F_=[(j*n_+i,j*n_+(i+1)%n_,(j+1)*n_+(i+1)%n_,(j+1)*n_+i) for j in range(len(PR_)-1) for i in range(n_)]+[tuple(range(n_)),tuple(range((len(PR_)-1)*n_,len(PR_)*n_))]
    ru=poly('rumpf',V,F_,MATS[sh]); ru.parent=R; ss_=ru.modifiers.new('s','SUBSURF'); ss_.levels=ss_.render_levels=2
    for i,sd in enumerate((-1,1)):
        a=B_+re*(sd*.2)+up_*.02; el,h2=knick(a,hand[i],.27,.27,arm[i] if arm else (sd*.7,.6,-.7)); glied(a,el,.07,.058,sh,R); glied(el,h2,.052,.044,ha if o.get('kurz',1) else sh,R); ball(h2,(.052,.052,.06),ha if not o.get('handschuh') else 'gelbh',R)
    kp=B_+up_*.1+Vector((0,-.02,.2)); stab(B_+up_*.05,kp-Vector((0,0,.08)),.06,ha,None,R); KE=(nick,0,kopf); rk=Matrix.Rotation(kopf,3,'Z')@Matrix.Rotation(nick,3,'X'); at=lambda x,y,z:kp+rk@Vector((x,y,z))
    ball(kp,(.165,.165,.18),ha,R,KE)
    for sd in (-1,1): ball(at(sd*.062,-.153,.005),(.018,.012,.024),'schwarz',R,KE,14); ball(at(sd*.166,.01,-.01),(.022,.032,.042),ha,R,KE,14)
    ball(at(0,-.168,-.035),(.02,.02,.02),ha,R,KE,12); hr=o.get('haar','haar1')
    ball(at(0,.022,.035),(.177,.172,.172),hr,R,(nick+.32,0,kopf)) if o.get('kopf')!='glatze' else None
    kt=o.get('kopf')
    if kt=='lang': ball(at(0,.1,-.09),(.15,.095,.17),hr,R,KE)
    if kt=='zopf': ball(at(0,.2,.05),(.06,.08,.06),hr,R,KE); ball(at(0,.25,-.05),(.045,.05,.11),hr,R,KE)
    if kt=='dutt': ball(at(0,.09,.2),(.075,.075,.065),hr,R,KE)
    if o.get('bart'): ball(at(0,-.055,-.085),(.135,.115,.1),hr,R,KE)
    if o.get('kappe'): ball(at(0,.015,.06),(.19,.19,.168),o['kappe'],R,KE); box('schirm',(.24,.17,.022),at(0,-.2,.07),MATS[o['kappe']],.01,rot=(nick+.12,0,kopf),parent=R)
    if o.get('helm'): ball(at(0,.01,.075),(.2,.21,.16),'papier',R,KE); cyl('hr',.225,.022,at(0,-.015,.075),MATS['papier'],rot=KE,bevel=.008,parent=R); box('hs',(.05,.36,.03),at(0,.01,.225),MATS['lime'],.012,rot=KE,parent=R)
    if o.get('ohr'):
        for sd in (-1,1): cyl('oh',.062,.05,at(sd*.185,.01,-.005),MATS['gelbh'],rot=(nick,math.pi/2,kopf),bevel=.015,parent=R)
        ring(at(0,.01,.0),.19,.014,'anth',(nick+math.pi/2,0,kopf),R)
    if o.get('brille'):
        for sd in (-1,1): ring(at(sd*.062,-.165,.005),.042,.007,'anth',(math.pi/2+nick,0,kopf),R)
    if o.get('schuerze'):
        m=o['schuerze']; box('sl',(.27,.03,.3),B_-up_*.08+fr*.13,MATS[m],.013,rot=K,parent=R); 
        for sd in (-1,1): stab(B_-up_*.0+fr*.135+re*sd*.11,B_+up_*.13+re*sd*.075,.013,'schuhb',None,R,8)
        w1=H_+fr*.145-up_*.02; box('ss',(.37,.035,.2),H_+up_*.09+fr*.125,MATS[m],.015,rot=K,parent=R); a=H_+Vector((0,-.145,.02)); b=a+Vector((0,-.02+min(fuss[0][1],fuss[1][1])*.28,-.36)); e=b-a; o_=box('sr',(.36,.03,e.length),(a+b)/2,MATS[m],.013,parent=R); o_.rotation_euler=(math.atan2(e.y,-e.z),0,0); kt_=box('ta',(.2,.02,.11),(a*.75+b*.25)+Vector((0,-.02,0)),MATS['schuhb'],.008,parent=R); kt_.rotation_euler=o_.rotation_euler; stab(B_-up_*.02+fr*.15+re*.07,B_+up_*.07+fr*.15+re*.075,.009,'gelbh',None,R,8)
    if o.get('rucksack'): box('ru',(.29,.17,.4),B_-up_*.1-fr*.2,MATS[o['rucksack']],.07,rot=K,seg=5,parent=R); box('rt',(.2,.06,.18),B_-up_*.18-fr*.3,MATS['schuhb'],.028,rot=K,parent=R); [stab(B_+up_*.1+re*sd*.13-fr*.05,B_-up_*.16+re*sd*.15+fr*.13,.017,'schuhb',None,R,10) for sd in (-1,1)]
    if o.get('koffer'): h=Vector(hand[1]); box('kf',(.17,.42,.24),h+Vector((0,0,-.18)),MATS[o['koffer']],.03,parent=R); box('kfg',(.03,.17,.03),h+Vector((0,0,-.04)),MATS['anth'],.01,parent=R); box('kfl',(.18,.06,.05),h+Vector((0,-.09,-.13)),MATS['alug'],.01,parent=R)
    if o.get('brett'):
        for k,m in enumerate(('eiche_y','buche_y')): box('bs',(.15,1.75,.035),B_+Vector((.21,.1,.135+k*.037)),MATS[m],.005,parent=R)
    R.location=loc; R.rotation_euler=(0,0,math.radians(turn)); R.scale=(s,)*3; return R
D_={'schreiner':dict(hemd='creme',hose='hoseb',schuerze='oliv',haar='haar1',haut='hautA'),
    'handwerk':dict(hemd='lime',hose='hoseg',helm=1,koffer='ziegelr',haar='haar3',haut='hautB'),
    'erfahren':dict(hemd='jeans',hose='hoseb',brett=1,haar='haar2',haut='hautA',bart=1),
    'quer':dict(hemd='ziegelr',hose='jeans',rucksack='gelbh',haar='haar1',haut='hautA',schuh='papier',kopf='zopf')}
TEAM={'k1':dict(hemd='shirtg',hose='hoseg',haar='grauhaar',haut='hautA',brille=1),'k2':dict(hemd='shirtg',hose='hoseb',haar='haar3',haut='hautC',kappe='oliv'),'k3':dict(hemd='shirtg',hose='hoseg',haar='blond',haut='hautA',kopf='lang',schuerze='olivd')}
SN=lambda t,p=0:math.sin((t+p)*2*math.pi)
def gehen(n,o,t,loc=(0,0,0),turn=0):
    """Gehzyklus: Füße gegenläufig, Hüfte wippt, Arme schwingen"""
    F=[]
    for ph in (0,.5):
        u=(t+ph)%1
        if u<.5: y=-.24+.96*u; z=0; r=.35*max(0,1-u*8)*-1
        else: w=(u-.5)*2; y=.24-.48*(w*w*(3-2*w)); z=.13*math.sin(math.pi*w); r=.55*math.sin(math.pi*min(1,w*1.3))*(1-w)
        F.append((y,z,r))
    ar=.17*SN(t,.25); hz=.84+.022*math.cos(t*4*math.pi+math.pi*.2)
    h=[(-.28,-.05-ar,.84+abs(ar)*.2),(.28,-.05+ar,.84+abs(ar)*.2)]
    if o.get('koffer'): h[1]=(.3,-.02+ar*.35,.79)
    if o.get('brett'): h[1]=(.24,-.2,1.42)
    return figur(n,loc,turn,o,hip=(0,0,hz),brust=(0,-.05,hz+.46),hand=h,fuss=((-.1,F[0][0],F[0][1],F[0][2]),(.1,F[1][0],F[1][1],F[1][2])),kopf=.05*SN(t))
def winken(n,o,t,loc=(0,0,0),turn=0):
    k=math.sin(math.pi*min(1,t*4)) if t<.125 else 1; k=1 if t>0 else 0; a=.13*SN(t*2)
    h=[(-.42-a*.9,-.1,1.62),(.28,-.05,.82)] if k else [(-.28,-.05,.82),(.28,-.05,.82)]
    if o.get('koffer'): h[1]=(.3,-.02,.79)
    if o.get('brett'): h[1]=(.24,-.2,1.42)
    return figur(n,loc,turn,o,hand=h,hip=(0,0,.86+.006*SN(t)),kopf=.08*k,arm=((-1,.2,-.5),(.7,.6,-.7)) if k else None)
def klopfen(n,o,t,loc=(0,0,0),turn=90,mitte=.0):
    """steht am Tisch, linke Hand hält, rechte schlägt mit dem Holzhammer"""
    o={k:v for k,v in o.items() if k not in ('koffer','brett','rucksack')}; u=t; s=(math.cos(u*2*math.pi)*.5+.5)**1.6; hz=.98+.34*s; hy=-.44+.08*s
    R=figur(n,loc,turn,o,hip=(0,.04,.85),brust=(0,-.07-.03*(1-s),1.3),hand=((-.17,-.5,.9),(.18,hy,hz)),nick=.28-.08*s,arm=((-1,.3,-.4),(1,.5,-.3)))
    a=.95-1.25*s; c=Vector((.18,hy,hz)); e=Vector((0,-math.cos(a),-math.sin(a)*1.0+0)); e=Vector((0,-math.cos(.1+s*1.0),math.sin(.1+s*1.0)-.12)).normalized(); stab(c-e*.05,c+e*.24,.014,'eiche_z',None,R,12); b=box('hk',(.075,.1,.17),c+e*.26,MATS['buche_z'],.015,parent=R); b.rotation_euler=(e.to_track_quat('Y','Z')).to_euler(); return R
def saegen(n,t):
    """schiebt ein Brett auf dem Rolltisch durch die Säge und holt das nächste"""
    use(n); u=t/.72 if t<.72 else 1-(t-.72)/.28; u=u*u*(3-2*u); dx=.85*u; x0=SX-.72+dx; yy=SY-.42
    kiste('brt',1.05,.24,.045,x0+.1,yy,.85,'eiche_x',.005); g=.2*SN(t)
    figur(None,(SX-1.52+dx*.62,yy-.02,0),90,dict(hemd='shirtg',hose='hoseb',schuerze='oliv',ohr=1,haar='haar1',haut='hautA',bart=1),hip=(0,0,.82),brust=(0,-.14-.08*u,1.26),hand=((-.09,-.42-dx*.38,.93),(.09,-.4-dx*.38,.93)),fuss=((-.12,-.18+.0*u,0),(.12,.24-.1*u,0,.15)),nick=.3)
    if t<.72:
        rng=random.Random(int(t*100)); 
        for i in range(16): a=rng.uniform(0,1); ball((SX+.42+rng.uniform(-.05,.1)+a*.32,SY-.2-a*rng.uniform(.05,.4),.9+a*.32-a*a*.62+rng.uniform(-.03,.05)),rng.uniform(.008,.017),'spaene',None,None,8)
def knien(n,t,loc,turn,o,gear):
    """kniet am Boden: klopft Dielen fest oder schraubt"""
    s=(math.cos(t*2*math.pi)*.5+.5)**1.6; R=figur(n,loc,turn,dict(o),hip=(0,.16,.4),brust=(0,-.18,.66),hand=((-.22,-.46,.07),(.14,-.5,(.2+.26*s) if gear=='hammer' else .29-.03*s)),fuss=((-.13,.62,.04,1.1),(.17,-.18,0)),nick=.38,knie=((-.1,-1,-1.6),(.35,-1,.6)))
    if gear=='hammer': c=Vector((.14,-.5,.2+.26*s)); e=Vector((0,-math.cos(.1+s*.8),math.sin(.1+s*.8)-.2)).normalized(); stab(c-e*.05,c+e*.2,.014,'eiche_z',None,R,12); b=box('hk',(.07,.09,.15),c+e*.22,MATS['anth'],.018,parent=R); b.rotation_euler=e.to_track_quat('Y','Z').to_euler()
    else: c=Vector((.14,-.5,.29-.03*s)); box('as',(.06,.17,.075),c+Vector((0,-.05,.06)),MATS['oliv'],.022,parent=R); box('ag',(.05,.055,.13),c+Vector((0,.0,-.02)),MATS['anth'],.018,parent=R); box('ab',(.07,.09,.045),c+Vector((0,0,-.085)),MATS['anth'],.012,parent=R); stab(c+Vector((0,-.12,.06)),c+Vector((0,-.2,-.09)),.009,'alug',None,R,8)
    return R
def hund(n,loc,turn,t,sitzt=True,s=1.0):
    """Golden Retriever: sitzt und wedelt oder läuft"""
    use(n) if n else None; R=bpy.data.objects.new('hund',None); COL.objects.link(R); w=.5*SN(t); g=lambda a,b,r1,r2,m='gold1':glied(a,b,r1,r2,m,R)
    if sitzt:
        g((0,.2,.17),(0,-.06,.42),.145,.13); ball((0,-.12,.34),(.12,.1,.16),'gold2',R)
        for sd in (-1,1): g((sd*.075,-.13,.32),(sd*.075,-.17,.05),.045,.036); ball((sd*.075,-.2,.03),(.042,.06,.03),'gold2',R); ball((sd*.13,.14,.12),(.08,.14,.11),'gold1',R); ball((sd*.15,-.0,.03),(.04,.08,.03),'gold2',R)
        T=[(0,.32,.09),(.09*w,.45,.07),(.24*w,.56,.09)]; K=Vector((0,-.17,.62)); hr=.12*SN(t,.25)
    else:
        b=.025*abs(SN(t)); g((0,.24,.4+b),(0,-.2,.42+b),.12,.135); ball((0,-.24,.38+b),(.11,.1,.14),'gold2',R)
        for sd in (-1,1):
            for yy,p in ((-.2,0),(.24,.5)):
                a=SN(t,p+(.5 if sd>0 else 0)); l=max(0,math.cos((t+p+(.5 if sd>0 else 0))*2*math.pi))*.07; e=Vector((sd*.075,yy-a*.16,.05+l)); kn,e=knick((sd*.075,yy,.34+b),e,.17,.17,(0,.6 if yy>0 else -.5,0)); g((sd*.075,yy,.34+b),kn,.055,.042); g(kn,e,.042,.034); ball(e+Vector((0,-.03,-.02)),(.04,.058,.028),'gold2',R)
        T=[(0,.33,.46+b),(.05*w,.47,.55+b),(.13*w,.58,.56+b)]; K=Vector((0,-.4,.64+b)); hr=0
    g(T[0],T[1],.045,.05,'gold2'); g(T[1],T[2],.05,.028,'gold2'); g((0,-.1 if sitzt else -.24,.44),K-Vector((0,-.03,.06)),.1,.09)
    rk=Matrix.Rotation(hr,3,'Z'); at=lambda *v:K+rk@Vector(v); ball(K,(.105,.115,.1),'gold1',R,(0,0,hr)); ball(at(0,-.12,-.03),(.06,.09,.052),'gold2',R,(0,0,hr)); ball(at(0,-.205,-.005),(.026,.02,.02),'schwarz',R,None,14); ball(at(0,-.15,-.075),(.026,.05,.012),'ziegelr',R,(.3,0,hr),14)
    for sd in (-1,1): ball(at(sd*.045,-.1,.025),(.013,.012,.015),'schwarz',R,None,12); ball(at(sd*.11,.0,-.02),(.03,.062,.1),'gold3',R,(0,sd*-.18,hr))
    ring(K-Vector((0,-.03,.12)),.082,.012,'oliv',(.35,0,0),R); R.location=loc; R.rotation_euler=(0,0,math.radians(turn)); R.scale=(s*1.12,)*3; return R
def zubehoer():
    # Hofecke: Palette mit Holz, Pflanzkübel
    use('ecke'); 
    kiste('pk',.44,.44,.42,3.85,3.75,0,'anth',.02); bush(3.85,3.75,.3,MATS['blatt3'],7); [setattr(o.location,'z',o.location.z+.42) for o in COL.objects[-2:]]
    bush(.35,-3.95,.24,MATS['blatt3'],12); bush(.02,-4.12,.16,MATS['blatt2'],13)
wmats(); grund(); waende(); regal(); saege(); tisch(); kalender(); zubehoer(); boden(); garten(); stuhl3(); werkstuecke(); van(); haenger(); schule(); rad2(); [kalender(k) for k in range(5)]
FEST=('grund','schattenplatte','wand','regal','saege','tisch','kal','ecke')
use('fang'); f1=box('f',(8.7,8.7,.02),(0,0,-.012),MATS['putz'],0); f2=box('f',(.02,WY1-WY0,WH),(WX0-.012,(WY0+WY1)/2,WH/2),MATS['wandw'],0); f3=box('f',(WX1-WX0,.02,WH),((WX0+WX1)/2,WY1+.012,WH/2),MATS['wandw'],0)
use('fdeck'); f4=box('f',(DX1-DX0,DR*DN,.02),((DX0+DX1)/2,DY-DR*DN/2,.167),MATS['laerche_x'],0); use('ftisch'); f5=box('f',(1.7,.95,.02),(TX,TY,TZ-.012),MATS['buche_x'],0)
for o in (f1,f2,f3,f4,f5): o.is_shadow_catcher=True
ALLE=[c.name for c in CC]; LC={c.name:c for c in C.view_layer.layer_collection.children}
def an(*on,loch=(),still=True):
    """nur diese Teile zeigen; loch = verdeckt, ist aber selbst unsichtbar; still = wirft dabei weder Schatten noch Licht auf die Teile"""
    on=set(on)|set(loch); on|=set(FEST) if 'basis' in on else set()
    for c in C.view_layer.layer_collection.children: c.collection.hide_render=c.name not in on; c.holdout=c.name in loch
    for n in FEST+('van',):
        for o in CC[n].all_objects: o.visible_shadow=o.visible_diffuse=o.visible_glossy=not(still and n in loch)
def px(x,y,z=0):
    from bpy_extras.object_utils import world_to_camera_view as w2c
    sc.render.resolution_x,sc.render.resolution_y=1200,984; C.view_layer.update(); q=w2c(sc,CO,Vector((x,y,z))); return [q.x*1200,(1-q.y)*984]
def weg(n):
    c=CC.get(n)
    if c:
        for o in list(c.objects): 
            me=o.data; bpy.data.objects.remove(o,do_unlink=True)
            if me and me.users==0: (bpy.data.meshes if isinstance(me,bpy.types.Mesh) else bpy.data.curves).remove(me)
        CC.remove(c)
licht()
