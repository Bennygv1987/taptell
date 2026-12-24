# Diorama Terrasse: Haus hinten, davor bis 40 m² Fläche. 1 Einheit = 1 m, gleiche Kamera, Platte und Helfer wie die Solar-Szene.
P=os.path.dirname(os.path.abspath(__file__))+'/' if 'P' not in globals() else P
SO_=P+'../solar/'
src=open(SO_+'scene.py').read().replace('__file__',repr(SO_+'scene.py')).replace("KINDS=('sattel','pult','flach'); materials(); ground(); garden(); PV={}","KINDS=(); materials(); PV={}").replace('battery(); CAR=car(); ','')
exec(src); exec(open(SO_+'extra.py').read()); xmats()
HX0,HX1,HY0,HY1=-4.35,3.15,1.5,4.55; CC=bpy.data.collections
DX0,DX1,DZ,RH,NR=-3.9,3.1,.34,.2,28            # Deck: links, rechts, Höhe, Dielenraster, Reihen
def holz(n,c1,c2,rough=.5,grain=1,var=.12):
    """Dielenbelag: Maserung läuft längs der Diele (x), jede Diele leicht anders"""
    m=bpy.data.materials.new(n); MATS[n]=m; m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=.06
    tc=nt.nodes.new('ShaderNodeTexCoord'); g=nt.nodes.new('ShaderNodeNewGeometry'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.55,9,9); nt.links.new(tc.outputs['Object'],mp.inputs['Vector'])
    cm=nt.nodes.new('ShaderNodeCombineXYZ'); mu=nt.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=40; nt.links.new(g.outputs['Random Per Island'],mu.inputs[0]); nt.links.new(mu.outputs[0],cm.inputs['X']); nt.links.new(cm.outputs[0],mp.inputs['Location'])
    nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2.2; nz.inputs['Detail'].default_value=7; nt.links.new(mp.outputs[0],nz.inputs['Vector'])
    r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=srgb(c2); r.color_ramp.elements[1].color=srgb(c1); r.color_ramp.elements[0].position=.5-.17*grain-.02; r.color_ramp.elements[1].position=.5+.13; nt.links.new(nz.outputs['Fac'],r.inputs['Fac']); nt.links.new(r.outputs['Color'],b.inputs['Base Color'])
    return varied(m,var)
def tmats():
    holz('hell','#dfae74','#c08a50'); holz('dunkel','#7d563c','#553523',.5); holz('wpc','#8d9299','#7b8087',.7,.6,.07)
    mat('hellk','#c89a63',.6); mat('dunkelk','#5f3d29',.5); mat('wpck','#70757c',.7); mat('alu','#34373e',.36,metal=.45,coat=.1); mat('stoff','#efe8da',.95,bump=.12,scale=70); mat('stoff2','#5d6b7d',.95,bump=.12,scale=70); mat('kissen','#f2b544',.9); mat('rattan','#8f7b66',.8,bump=.4,scale=60)
    mat('kieswarm','#d8cfbf',.9); varied(MATS['kieswarm'],.2); mat('erdeh','#8f6c4c',.95,noise_amt=.3,scale=4,bump=.8); varied(mat('altplatte','#b9b3a4',.9,noise_amt=.25,scale=6,bump=.5,col2='#8d9276'),.16); mat('moos','#7d9150',.95); mat('kvh','#d8b179',.7,noise_amt=.15,scale=4)
    varied(mat('sedum','#9fae62',.7,spec=.2),.35); varied(mat('halm','#c9b77a',.7,spec=.2),.25); mat('plastik','#e8e6df',.4,coat=.2); mat('kohle','#1b1c1f',.6); mat('rot','#d8412f',.35,coat=.4)
    mat('fackel','#fff3de',.3,emis='#ffb765',es=0); mat('spot','#ffffff',.3,emis='#ffcf8f',es=0)
    m=mat('dachglas','#dbe9f0',.03,spec=.9); m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.17
def grund():
    use('grund'); rng=random.Random(4)
    rbox('sockel',2*S,2*S,.36,.95,(0,0,-.62),MATS['sockel'],.09); rbox('erde',2*S-.12,2*S-.12,.62,.9,(0,0,-.06),MATS['erde'],.03); rbox('rasen',2*S,2*S,.2,.95,(0,0,GND),MATS['rasen'],.07)
    for i in range(7): box('tritt',(.5,.42,.07),(3.85+rng.uniform(-.05,.05),2.6-i*.72,.02),MATS['platte'],.03,rot=(0,0,rng.uniform(-.1,.1)))
    ms=[np.array(Matrix.Translation((rng.uniform(HX0,HX1+.32),rng.uniform(HY0-.26,HY0),.03+rng.uniform(0,.02)))@Matrix.Rotation(rng.uniform(0,3),4,'Z')) for _ in range(1500)]; scatter('traufkies',mbase((.055,.045,.035),.01),ms,MATS['kieswarm'])
    def frei(x,y):
        if HX0-.1<x<HX1+.1 and HY0-.24<y<HY1+.12: return False
        if 3.58<x<4.12 and any(abs(y-(2.6-i*.72))<.23 for i in range(7)): return False
        ax,ay=abs(x)-(S-.95),abs(y)-(S-.95)
        if ax>0 and ay>0 and math.hypot(ax,ay)>.88: return False
        return abs(x)<S-.06 and abs(y)<S-.06
    ms=[]
    while len(ms)<82000:
        x,y=rng.uniform(-S,S),rng.uniform(-S,S)
        if not frei(x,y): continue
        h=.075+.05*noise.noise((x*.9,y*.9,0))+rng.uniform(-.015,.02); ms.append(np.array(Matrix.Translation((x,y,-.01))@Matrix.Rotation(rng.uniform(0,6.28),4,'Z')@Matrix.Rotation(rng.uniform(.05,.55),4,'X')@Matrix.Diagonal((1,1,max(.05,h),1))))
    scatter('gras',([(-.013,0,0),(.013,0,0),(.006,0,.6),(-.006,0,.6),(0,.0,1)],[(0,1,2),(0,2,3),(3,2,4)]),ms,MATS['gras'])
    use('garten'); n0=len(COL.objects); tree(-4.45,-4.3,1.75,.62,MATS['blatt'],1)
    for o in list(COL.objects)[n0:]: o.visible_shadow=False # sonst läge sein Schatten nur auf der Wiese, nicht auf den Dielen
    tree(4.3,4.35,2.3,.8,MATS['blatt2'],3)
    for i,(x,y,r,m) in enumerate([(-4.55,-3.2,.27,'blatt3'),(-4.6,-2.5,.2,'blatt2'),(-4.55,.6,.3,'blatt3'),(-4.6,-.05,.22,'blatt'),(4.6,3.3,.28,'blatt3'),(4.62,-4.0,.24,'blatt3'),(4.35,-4.5,.2,'blatt2'),(3.95,-4.68,.16,'blatt')]): bush(x,y,r,MATS[m],20+i)
def haus():
    use('haus'); x0,x1,y0,y1=HX0,HX1,HY0,HY1; xc,yc=(x0+x1)/2,(y0+y1)/2; H=3.02
    box('wand',(x1-x0,y1-y0,H),(xc,yc,H/2),MATS['putz'],.03); box('socke',(x1-x0+.05,y1-y0+.05,.22),(xc,yc,.1),MATS['stein'],.015)
    # Hebeschiebetür über fast fünf Meter, daneben ein Fenster in Holzverkleidung
    for i,x in enumerate((-2.62,-1.02,.58)): win('s',y0,x,1.48,1.58,2.2,i%3,sill=False)
    box('sturz',(5.0,.12,.1),(-1.02,y0-.03,2.66),MATS['rahmen'],.012); box('schw',(4.9,.2,.05),(-1.02,y0-.06,.35),MATS['silber'],.01)
    for i in range(22): box('lam',(.055,.05,2.5),(1.62+i*.068,y0-.03,1.52),MATS['holz'],.008)
    win('s',y0-.03,2.35,1.62,.95,1.3,2)
    win('e',x1,2.45,1.62,1.0,1.3,1); win('e',x1,3.75,1.62,.8,1.3,2)
    for x in (-3.72,1.42): box('wl',(.11,.1,.26),(x,y0-.07,2.05),MATS['rahmen'],.02); box('wll',(.085,.07,.02),(x,y0-.075,1.915),MATS['fackel'],.004)
    # Dach: Attika, begrünt, mit Kiesstreifen und Oberlicht
    box('attika',(x1-x0+.34,y1-y0+.34,.2),(xc,yc,H+.02),MATS['blech'],.02); box('subst',(x1-x0+.06,y1-y0+.06,.06),(xc,yc,H+.115),MATS['moos'],.01)
    for a,b,c,d in ((xc,y0-.13,x1-x0+.34,.08),(xc,y1+.13,x1-x0+.34,.08),(x0-.13,yc,.08,y1-y0+.34),(x1+.13,yc,.08,y1-y0+.34)): box('att',(c,d,.24),(a,b,H+.15),MATS['blech'],.015)
    rng=random.Random(8); L=mbase((.05,.034,.02),.006); ms=[np.array(Matrix.Translation((rng.uniform(x0+.25,x1-.25),rng.uniform(y0+.25,y1-.25),H+.15+rng.uniform(0,.06)))@Matrix.Rotation(rng.uniform(0,6),4,'Z')@Matrix.Rotation(rng.uniform(-.8,.8),4,'X')) for _ in range(26000)]; scatter('sedum',L,ms,MATS['sedum'])
    ms=[]
    for _ in range(4200):
        s=rng.random(); x,y=(rng.uniform(x0,x1),rng.choice((y0+rng.uniform(0,.25),y1-rng.uniform(0,.25)))) if s<.7 else (rng.choice((x0+rng.uniform(0,.25),x1-rng.uniform(0,.25))),rng.uniform(y0,y1))
        ms.append(np.array(Matrix.Translation((x,y,H+.16))@Matrix.Rotation(rng.uniform(0,3),4,'Z')))
    scatter('kiesd',mbase((.055,.045,.03),.01),ms,MATS['kies']); box('ol',(1.3,.95,.3),(-2.2,3.1,H+.25),MATS['rahmen'],.03); box('olg',(1.16,.81,.02),(-2.2,3.1,H+.41),MATS['autoglas'],.01); box('kam',(.42,.42,.75),(1.7,3.6,H+.45),MATS['putz2'],.02); box('kamh',(.52,.52,.06),(1.7,3.6,H+.85),MATS['blech'],.012)
def dielen(n,m,k):
    """Belag samt seitlicher Blende; die vordere Blende ist ein eigenes Teil und wandert mit"""
    use('deck_'+n); rng=random.Random(5); 
    for r in range(NR):
        y=HY0-RH*(r+.5); x=DX0; cut=[DX0]+sorted(rng.uniform(DX0+1.3,DX1-1.3) for _ in range(1 if r%2 else 1+(r%4==0)))+[DX1]
        if len(cut)==4 and cut[2]-cut[1]<1.1: cut.pop(2)
        for a,b in zip(cut,cut[1:]): box('d',(b-a-.008,RH-.014,.035),((a+b)/2,y,DZ-.0175),MATS[m],.006,seg=2)
    D=RH*NR; box('dunkel',(DX1-DX0-.04,D-.02,.02),((DX0+DX1)/2,HY0-D/2,DZ-.06),MATS['kohle'],.002)
    box('blr',(.03,D,.25),(DX1+.004,HY0-D/2,DZ-.165),MATS[k],.006)
    use('front_'+n); box('blv',(DX1-DX0+.036,.03,.25),((DX0+DX1)/2,HY0-D-.012,DZ-.165),MATS[k],.006)
    use('stufe_'+n); xs_=-.6
    for i in range(2):
        z=DZ-.115*(i+1); d=.36
        for j in range(2): box('st',(2.6,d/2-.01,.035),(xs_,HY0-D-.03-d*i-d/2*(j+.5),z-.017),MATS[m],.006)
        box('stb',(2.6,.03,z-.03),(xs_,HY0-D-.03-d*(i+1)+.012,z/2-.015),MATS[k],.005); box('sts',(.03,d,z-.03),(xs_+1.3,HY0-D-.03-d*(i+.5),z/2-.015),MATS[k],.005)
def unterbau():
    use('unterbau'); D=RH*NR; rng=random.Random(3)
    ms=[np.array(Matrix.Translation((rng.uniform(DX0-.05,DX1+.05),HY0-rng.uniform(0,D),.02+rng.uniform(0,.035)))@Matrix.Rotation(rng.uniform(0,3),4,'Z')@Matrix.Rotation(rng.uniform(-.5,.5),4,'X')) for _ in range(26000)]; box('schotterb',(DX1-DX0+.1,D,.04),((DX0+DX1)/2,HY0-D/2,.012),MATS['kieswarm'],.01); scatter('schotter',mbase((.065,.05,.04),.012),ms,MATS['kieswarm'])
    for i in range(15): box('uk',(.07,D,.09),(DX0+.08+i*(DX1-DX0-.16)/14,HY0-D/2,DZ-.1),MATS['kvh'],.006)
    for i in range(8):
        for j in range(9): cyl('fuss',.075,.16,(DX0+.08+i*(DX1-DX0-.16)/7,HY0-.25-j*(D-.4)/8,.12),MATS['kohle'],bevel=.006,v=20)
def boden():
    rng=random.Random(11)
    # alte Terrasse: abgesackte Platten, Unkraut in den Fugen
    use('alt'); pl=mbase((.57,.57,.07),.016)
    ms=[np.array(Matrix.Translation((-3.45+i*.6,.93-j*.6,.045+rng.uniform(-.018,.022)))@Matrix.Rotation(rng.uniform(-.035,.035),4,'Z')@Matrix.Rotation(rng.uniform(-.05,.05),4,'X')@Matrix.Rotation(rng.uniform(-.05,.05),4,'Y')) for i in range(9) for j in range(5) if (i,j) not in ((8,4),(0,4),(5,2))]
    box('altb',(5.5,3.05,.03),(-1.05,-.27,.012),MATS['erdeh'],.01); scatter('altp',pl,ms,MATS['altplatte'])
    ms=[]
    for _ in range(3000):
        i,j=rng.randrange(10),rng.randrange(6); x,y=(-3.75+i*.6+rng.gauss(0,.016),1.2-rng.uniform(0,3.0)) if rng.random()<.5 else (-3.75+rng.uniform(0,5.4),1.23-j*.6+rng.gauss(0,.016))
        if noise.noise((x*1.7,y*1.7,3))<-.02: continue
        ms.append(np.array(Matrix.Translation((x,y,.03))@Matrix.Rotation(rng.uniform(0,6.28),4,'Z')@Matrix.Rotation(rng.uniform(.05,.7),4,'X')@Matrix.Diagonal((1,1,rng.uniform(.08,.2),1))))
    scatter('unkraut',([(-.013,0,0),(.013,0,0),(.006,0,.6),(-.006,0,.6),(0,.0,1)],[(0,1,2),(0,2,3),(3,2,4)]),ms,MATS['gras'])
    stuhl(-2.1,-.35,.09,25,'plastik','plastik'); stuhl(-.6,-.1,.09,200,'plastik','plastik'); cyl('tp',.42,.03,(-1.35,-.2,.62),MATS['plastik'],bevel=.01); cyl('tpf',.03,.54,(-1.35,-.2,.35),MATS['plastik'],bevel=0,v=16); cyl('tpp',.22,.03,(-1.35,-.2,.1),MATS['plastik'])
    # Neubau: offener Boden, Erdhaufen, Schubkarre
    use('neu'); n=120; V=[]; F=[]
    for j in range(n+1):
        for i in range(n+1):
            u,v=i/n,j/n; x,y=-4.5+8.2*u,1.32-5.7*v; e=min(u,1-u,1-v)*8; e=max(0,min(1,e*1.2+.5*noise.noise((x*.9,y*.9,1))-.1)); hp=1.05*math.exp(-(((x+3.0)/.75)**2+((y+2.75)/.62)**2))
            V.append((x,y,-.03+.1*min(1,e*2)+(.05*noise.noise((x*2.2,y*2.2,0))+.025*noise.noise((x*7,y*7,0))+hp*(1+.16*noise.noise((x*5,y*5,2))))*e))
    for j in range(n):
        for i in range(n): a=j*(n+1)+i; F.append((a,a+1,a+n+2,a+n+1))
    poly('neub',V,F,MATS['erdeh']); st=[np.array(Matrix.Translation((rng.uniform(-4,3.3),rng.uniform(-3.9,1.0),.09))@Matrix.Rotation(rng.uniform(0,6),4,'Z')@Matrix.Diagonal((k,k,k,1))) for k in [rng.uniform(.5,1.6) for _ in range(150)]]; scatter('steine',mbase((.08,.06,.05),.018),st,MATS['kieswarm'])
    cyl('stiel',.022,1.3,(-2.55,-2.75,1.15),MATS['holz'],rot=(.28,.22,0),bevel=0,v=16); x,y=.6,-1.2
    poly('wanne',[(x-.45,y-.28,.62),(x+.5,y-.3,.62),(x+.5,y+.3,.62),(x-.45,y+.28,.62),(x-.22,y-.17,.3),(x+.28,y-.18,.3),(x+.28,y+.18,.3),(x-.22,y+.17,.3)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],MATS['akzent'],.02); poly('ladung',[(x-.42,y-.26,.6),(x+.47,y-.28,.6),(x+.47,y+.28,.6),(x-.42,y+.26,.6),(x,y,.78)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],MATS['erdeh'],.05)
    cyl('rad',.17,.08,(x+.62,y,.2),MATS['gummi'],rot=(math.pi/2,0,0),bevel=.02)
    for s_ in (-1,1): box('holm',(1.75,.035,.035),(x-.3,y+s_*.24,.36),MATS['rahmen'],.01,rot=(0,.1,0)); box('stz',(.035,.035,.32),(x-.4,y+s_*.2,.2),MATS['rahmen'],.008)
    # Wiese: Blumen, Ball
    use('wiese'); fl=mbase((.12,.12,.05),.03)
    for m_,n_ in (('blume',170),('blume2',260),('rot',60)):
        ms=[]
        for _ in range(n_):
            x,y=rng.uniform(-4.3,3.2),rng.uniform(-4.5,1.0)
            if noise.noise((x*.8,y*.8,5))<-.12: continue
            ms.append(np.array(Matrix.Translation((x,y,.15+rng.uniform(0,.07)))@Matrix.Rotation(rng.uniform(0,1),4,'Z')))
        scatter('bl',fl,ms,MATS[m_])
    ball=cyl('ball',.01,.01,(0,0,-1),MATS['weiss']); bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=.2); me=bpy.data.meshes.new('ballk'); bm.to_mesh(me); bm.free(); o=obj('ballk',me,MATS['weiss']); o.location=(1.2,-1.6,.24)
    rot_=[(0,0,1),(1,0,.2),(-.6,-.8,.3),(.5,-.9,.1),(-.8,.5,.4)]
    for v in rot_: v=Vector(v).normalized(); cyl('fleck',.075,.012,(1.2+v.x*.196,-1.6+v.y*.196,.24+v.z*.196),MATS['schwarz'],rot=v.to_track_quat('Z','Y').to_euler(),bevel=.004,v=5)
def stuhl(x,y,z0,turn,sitz,bein,lehne=True):
    r=bpy.data.objects.new('stuhl',None); COL.objects.link(r); Q=[box('si',(.46,.46,.05),(0,0,.44),MATS[sitz],.022)]
    if lehne: Q.append(box('le',(.46,.045,.42),(0,.21,.68),MATS[sitz],.02,rot=(-.12,0,0)))
    for a in (-.19,.19):
        for b in (-.19,.19): Q.append(cyl('be',.017,.44,(a,b,.22),MATS[bein],bevel=0,v=12))
        if lehne: Q.append(box('al',(.04,.42,.03),(a*1.2,0,.66),MATS[bein],.01)); 
    for o in Q: o.parent=r
    r.location=(x,y,z0); r.rotation_euler=(0,0,math.radians(turn))
def moebel():
    # 1 Esstisch
    use('m1'); z=DZ; x,y=-2.0,.48
    box('tp',(2.0,.92,.045),(x,y,z+.74),MATS['hell'],.012)
    for a in (-.88,.88): box('tb',(.06,.8,.72),(x+a,y,z+.36),MATS['alu'],.012)
    for a in (-.55,.3): stuhl(x+a,y-.62,z,180,'stoff','alu'); stuhl(x+a,y+.6,z,0,'stoff','alu')
    cyl('vase',.07,.2,(x+.1,y,z+.87),MATS['weiss'],r2=.05,bevel=.01); bush(x+.1,y,.15,MATS['blatt3'],61); [setattr(o.location,'z',o.location.z+z+.93) for o in COL.objects[-2:]]
    for a in (-.6,.72): cyl('tell',.13,.015,(x+a,y-.2,z+.772),MATS['weiss'],bevel=.004); cyl('glasb',.035,.12,(x+a+.2,y-.12,z+.82),MATS['akzglas'],bevel=.004,v=20)
    # 2 Lounge: Ecke mit Polstern, Couchtisch
    use('m2'); x0,y0=.35,1.0
    def polster(w,d,cx,cy): box('kor',(w,d,.24),(cx,cy,z+.14),MATS['rattan'],.03); box('pol',(w-.05,d-.05,.17),(cx,cy,z+.33),MATS['stoff'],.06,seg=5)
    polster(2.35,.78,x0+1.17,y0-.39); polster(.78,1.25,x0+.39,y0-.78-.62)
    box('rl',(2.35,.2,.42),(x0+1.17,y0-.1,z+.6),MATS['stoff'],.08,seg=5); box('rl2',(.2,2.0,.42),(x0+.1,y0-1.02,z+.6),MATS['stoff'],.08,seg=5)
    for a,b,c,t in ((.62,.32,'kissen',.2),(1.5,.3,'stoff2',-.1),(2.0,.32,'kissen',.15)): box('ki',(.42,.16,.4),(x0+a,y0-b,z+.6),MATS[c],.075,rot=(-.3,0,t),seg=5)
    box('ki',(.16,.42,.4),(x0+.32,y0-1.55,z+.6),MATS['stoff2'],.075,rot=(0,-.3,.1),seg=5); box('ct',(.95,.62,.05),(x0+1.6,y0-1.32,z+.34),MATS['hell'],.015); box('ctf',(.8,.46,.3),(x0+1.6,y0-1.32,z+.16),MATS['alu'],.02); cyl('sch',.13,.06,(x0+1.5,y0-1.3,z+.4),MATS['weiss'],r2=.17,bevel=.01)
    # 3 Pflanzkästen und Grill
    use('m3')
    for cx,cy,sx,sy,sd in ((2.72,-2.05,.42,1.1,5),(-3.6,-1.85,.42,1.1,9)):
        box('kas',(sx,sy,.44),(cx,cy,z+.22),MATS['alu'],.02); rr=random.Random(sd); ms=[np.array(Matrix.Translation((cx+rr.uniform(-sx/2+.05,sx/2-.05),cy+rr.uniform(-sy/2+.05,sy/2-.05),z+.42))@Matrix.Rotation(rr.uniform(0,6.28),4,'Z')@Matrix.Rotation(rr.uniform(.02,.42),4,'X')@Matrix.Diagonal((1.1,1,rr.uniform(.45,.85),1))) for _ in range(2600)]
        G=([(-.011,0,0),(.011,0,0),(.007,0,.6),(-.007,0,.6),(0,.0,1)],[(0,1,2),(0,2,3),(3,2,4)]); scatter('hg',G,ms[:1800],MATS['gras']); scatter('hh',G,ms[1800:],MATS['halm'])
    cx,cy=-2.55,-2.1; cyl('gr',.3,.3,(cx,cy,z+.72),MATS['kohle'],r2=.31,bevel=.03); bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=48,v_segments=24,radius=.32); bmesh.ops.scale(bm,vec=(1,1,.72),verts=bm.verts); me=bpy.data.meshes.new('hb'); bm.to_mesh(me); bm.free(); o=obj('hb',me,MATS['rot']); o.location=(cx,cy,z+.86)
    box('gg',(.2,.03,.03),(cx,cy-.3,z+.93),MATS['holz'],.01); box('gt',(.5,.42,.03),(cx+.6,cy,z+.8),MATS['holz'],.01)
    for a in range(3): q=a*2.094+.5; cyl('gb',.018,.68,(cx+.2*math.cos(q),cy+.2*math.sin(q),z+.32),MATS['silber'],rot=(.22*math.sin(q),-.22*math.cos(q),0),bevel=0,v=14)
    # 4 zwei Sonnenliegen
    use('m4')
    for cx in (-.55,.75):
        cy=-2.75; box('li',(.68,1.3,.06),(cx,cy-.28,z+.3),MATS['hell'],.015); box('lip',(.62,1.24,.1),(cx,cy-.28,z+.37),MATS['stoff'],.045,seg=5); box('lk',(.68,.72,.05),(cx,cy+.62,z+.5),MATS['hell'],.015,rot=(.62,0,0)); box('lkp',(.62,.72,.1),(cx,cy+.6,z+.56),MATS['stoff'],.045,rot=(.62,0,0),seg=5)
        box('ha',(.64,.4,.03),(cx,cy-.72,z+.43),MATS['kissen' if cx<0 else 'stoff2'],.012)
        for a in (-.28,.28):
            for b in (-.85,.3): box('lf',(.05,.05,.28),(cx+a,cy+b,z+.14),MATS['hell'],.008)
RX0,RX1=-3.55,2.75
def rahmen(d,nm):
    """Terrassendach: Pfosten vorn, Wandträger, Rinne; d = Tiefe"""
    use(nm); yf=HY0-d; zb,zf=2.78,2.5
    for x in ((RX0+.06,RX1-.06) if d<2.5 else (RX0+.06,(RX0+RX1)/2,RX1-.06)): box('pf',(.12,.12,zf-DZ),(x,yf+.06,(zf+DZ)/2),MATS['alu'],.014); box('pff',(.2,.2,.02),(x,yf+.06,DZ+.01),MATS['alu'],.004)
    return yf,zb,zf
def daecher():
    for g,d in (('k',2.05),('g',3.15)):
        yf,zb,zf=rahmen(d,'glas_'+g); w=RX1-RX0; box('ri',(w,.16,.17),((RX0+RX1)/2,yf+.06,zf+.02),MATS['alu'],.02); box('wa',(w,.1,.14),((RX0+RX1)/2,HY0-.06,zb),MATS['alu'],.014); a=math.atan2(zb-zf,d-.1); L=math.hypot(zb-zf,d-.1); n=7
        for i in range(n+1): box('spa',(.055,L,.1),(RX0+.03+i*(w-.06)/n,(HY0+yf)/2,(zb+zf)/2+.05),MATS['alu'],.01,rot=(a,0,0))
        for i in range(n): box('sch',((w-.06)/n-.05,L,.012),(RX0+.03+(i+.5)*(w-.06)/n,(HY0+yf)/2,(zb+zf)/2+.085),MATS['dachglas'],.002,rot=(a,0,0))
        yf,zb,zf=rahmen(d,'lamr_'+g); zc=2.6
        for y in (yf+.06,HY0-.06): box('ra',(w,.12,.24),((RX0+RX1)/2,y,zc),MATS['alu'],.015)
        for x in (RX0+.06,(RX0+RX1)/2,RX1-.06): box('ra',(.12,d,.24),(x,(HY0+yf)/2,zc),MATS['alu'],.015)
        n=round((d-.24)/.2)
        for k,an in enumerate((3,26,48,72)):
            use('lam_%s%d'%(g,k))
            for i in range(n):
                y=yf+.12+(i+.5)*(d-.24)/n
                for s_ in (0,1): x=RX0+.12+(w/2-.09)*(s_+.5)-(.03 if s_ else 0); box('la',(w/2-.2,.205,.028),(x+(.05 if s_ else 0),y,zc+.02),MATS['weiss'],.01,rot=(math.radians(an),0,0))
def zubehoer():
    # Sichtschutz links
    for g,d in (('k',2.0),('g',3.1)):
        use('sicht_'+g); n=2 if g=='k' else 3; x=DX0+.1; L=d/n
        for i in range(n+1): box('sp',(.09,.09,1.86),(x,HY0-.1-i*(d-.1)/n,DZ+.93),MATS['alu'],.012)
        for i in range(n):
            for j in range(12): box('sl',(.03,(d-.1)/n-.1,.125),(x,HY0-.1-(i+.5)*(d-.1)/n,DZ+.13+j*.145),MATS['hell'],.008)
    # Sonnenschirm
    use('schirm'); x,y=-.4,.3; cyl('sf',.3,.07,(x,y,DZ+.035),MATS['beton'],bevel=.015); cyl('sm',.03,2.5,(x,y,DZ+1.27),MATS['hell'],bevel=0,v=20); n=8; R_=1.18; zt,zr=DZ+2.55,DZ+2.12
    V=[(x,y,zt)]+[(x+R_*math.cos(i*2*math.pi/n+.39),y+R_*math.sin(i*2*math.pi/n+.39),zr) for i in range(n)]+[(x+R_*.99*math.cos(i*2*math.pi/n+.39),y+R_*.99*math.sin(i*2*math.pi/n+.39),zr-.16) for i in range(n)]
    o=poly('tuch',V,[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+i,1+n+i,1+n+(i+1)%n,1+(i+1)%n) for i in range(n)],MATS['stoff'],smooth=False); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.02
    for i in range(n): p=Vector(V[1+i]); c=Vector((x,y,zt-.03)); q=cyl('rippe',.013,(p-c).length,((p+c)/2)-Vector((0,0,.03)),MATS['hell'],bevel=0,v=10); q.rotation_euler=(p-c).to_track_quat('Z','Y').to_euler()
    # Laternen (stehen immer, wenn Licht gewählt ist)
    use('laternen')
    for x,y,h in ((-3.45,-.42,.42),(-3.2,-.3,.28),(2.82,-.35,.42)):
        box('lb',(.2,.2,.02),(x,y,DZ+.01),MATS['alu'],.004); box('ld',(.2,.2,.02),(x,y,DZ+h),MATS['alu'],.004); cyl('kz',.045,h*.45,(x,y,DZ+h*.24),MATS['fackel'],bevel=.01,v=20); cyl('lgr',.05,.01,(x,y,DZ+h+.05),MATS['alu'],bevel=.002,v=20)
        for a in (-.09,.09):
            for b in (-.09,.09): box('lp',(.014,.014,h),(x+a,y+b,DZ+h/2),MATS['alu'],.003)
    for i in range(6): cyl('sp',.04,.012,(-3.3+i*1.2,HY0-.22,DZ+.004),MATS['spot'],bevel=.002,v=24)
    for i in range(3): cyl('sp',.04,.012,(DX1-.16,HY0-.65-i*.62,DZ+.004),MATS['spot'],bevel=.002,v=24)
    # Montage: Säge auf Böcken, Akkuschrauber, Werkzeugkiste
    use('montage'); x,y=4.15,-2.1
    for dy in (-.6,.6):
        box('bk',(.85,.09,.08),(x,y+dy,.74),MATS['kvh'],.01)
        for a in (-.34,.34):
            for b in (-.16,.16): box('bb',(.05,.05,.76),(x+a*1.05,y+dy+b*.6,.37),MATS['kvh'],.006,rot=(b*1.2,-a*.35,0))
    for i in range(3): box('br',(.15,2.3,.035),(x-.22+i*.17,y+(.1 if i==1 else 0),.8),MATS['hellk'],.006)
    box('sg',(.2,.34,.16),(x,y-.25,.93),MATS['akzent'],.05,seg=5); cyl('sb',.13,.012,(x-.1,y-.3,.88),MATS['silber'],rot=(0,math.pi/2,0),bevel=.002,v=40); box('sgr',(.05,.2,.06),(x,y-.2,1.05),MATS['schwarz'],.02)
    box('wk',(.34,.56,.26),(4.2,-3.45,.15),MATS['rot'],.03); box('wkg',(.04,.34,.05),(4.2,-3.45,.34),MATS['schwarz'],.015)
    r=person('monteur',4.05,-.72,1.8,'hemd3','hose','hautA','haar1',20); cyl('helm',.21,.13,(0,-.01,1.84),MATS['akzent'],r2=.13,bevel=.04,parent=r); cyl('helmr',.24,.02,(0,-.03,1.78),MATS['akzent'],bevel=.008,parent=r)
    use('palette'); x,y=4.1,-1.75
    for a in (-.45,0,.45): box('pk',(.1,2.5,.1),(x+a,y,.08),MATS['kvh'],.008)
    for j in range(6): box('pb',(1.05,.12,.025),(x,y-1.1+j*.44,.145),MATS['kvh'],.004)
    rng=random.Random(2)
    for l in range(6):
        for i in range(6): box('pd',(.158,2.6+rng.uniform(-.03,.03),.05),(x-.42+i*.168,y,.19+l*.058),MATS['hellk'],.007)
    for dy in (-.75,.75): box('bd',(1.03,.05,.36),(x,y+dy,.335),MATS['akzent'],.004)
    person('leut1',-.72,-.38,1.78,'hemd1','hose2','hautA','haar1',30); person('leut2',.02,-.5,1.68,'hemd2','hose','hautA','haar2',-15,True)
def lichter():
    use('lichter'); out=[]
    def pl(n,loc,e,r=.12): l=bpy.data.lights.new(n,'POINT'); l.color=srgb('#ffc07a')[:3]; l.shadow_soft_size=r; o=bpy.data.objects.new(n,l); COL.objects.link(o); o.location=loc; out.append((l,e)); 
    for x in (-3.72,1.42): pl('w',(x,HY0-.18,1.82),16)
    for x,y in ((-3.45,-.42),(2.82,-.35)): pl('k',(x,y,DZ+.24),9,.05)
    for i in range(6): pl('s',(-3.3+i*1.2,HY0-.22,DZ+.09),2.6,.03)
    for i in range(3): pl('s',(DX1-.16,HY0-.65-i*.62,DZ+.09),2.6,.03)
    return out
tmats(); mat('akzglas','#cfe0ea',.12,coat=1,spec=.8); grund(); haus(); unterbau(); boden()
for n in ('hell','dunkel','wpc'): dielen(n,n,n+'k')
moebel(); daecher(); zubehoer(); LI=lichter(); sc.cycles.transparent_max_bounces=16
use('fdeck'); f1=box('f',(9.0,9.0,.02),(-.2,HY0-4.49,DZ-.01),MATS['putz'],0); f2=box('f',(HX1-HX0,.02,2.9),((HX0+HX1)/2,HY0-.01,1.6),MATS['putz'],0); use('fgras'); f3=box('f',(9.7,9.7,.02),(0,0,.045),MATS['putz'],0)
for o in (f1,f2,f3): o.is_shadow_catcher=True
ALLE=[c.name for c in CC]
def an(*on):
    """nur diese Teile zeigen; 'basis' = Haus, Garten, Boden"""
    on=set(on); on|={'grund','garten','haus'} if 'basis' in on else set()
    for c in ALLE: CC[c].hide_render=c not in on
    for l,e in LI: l.energy=e if 'lichter' in on else 0
    E('fackel',22 if 'lichter' in on else 0); E('spot',30 if 'lichter' in on else 0)
