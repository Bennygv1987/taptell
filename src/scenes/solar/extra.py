# Weitere Teile des Dioramas: Nachbarhaus, Mehrfamilienhaus, Gewerbehalle, Schlüssel, offene Tür, Bewohner, Wärmepumpe, Gerüst
def xmats():
    mat('putzn','#dcc9ad',.82,bump=.25,scale=60); mat('putzm','#f3e9da',.82,bump=.25,scale=60); mat('beton','#cfcac0',.8,noise_amt=.06,scale=12,bump=.15)
    mat('gold','#f3b32c',.2,metal=1,coat=.5); mat('trapez','#dfe4e8',.42,metal=.25,coat=.2); mat('akzent','#ffb91f',.35,coat=.4); mat('stahl','#b9c0c8',.32,metal=.85); mat('bohle','#d79a52',.6,noise_amt=.25,scale=5,col2='#b67a38')
    mat('innen','#ffd9a0',.8,emis='#ffb765',es=1.6)
    for n,c in (('hautA','#e9b48f'),('hautB','#c98f68'),('haar1','#3a2a22'),('haar2','#a86a35'),('haar3','#1f1d22'),('hemd1','#2f6fd6'),('hemd2','#f0604d'),('hemd3','#ffc23d'),('hemd4','#38a67c'),('hemd5','#8a63d2'),('hose','#34405a'),('hose2','#d8cdbb'),('fell','#c98a4b')): mat(n,c,.5,coat=.12)
def win(face,plane,a,z,w,h,room,bars=0,sill=True):
    """Fenster auf beliebiger Wand: face 's' (Ebene y) oder 'e' (Ebene x)"""
    fr=.05; W_,H_=(w-fr)/2,(h-fr)/2; q=lambda da,dz,off:(a+da,plane-off,z+dz) if face=='s' else (plane+off,a+da,z+dz); sz=lambda x,y,zz:(x,y,zz) if face=='s' else (y,x,zz)
    me=bpy.data.meshes.new('glas'); me.from_pydata([q(-W_,-H_,.03),q(W_,-H_,.03),q(W_,H_,.03),q(-W_,H_,.03)],[],[(0,1,2,3)]); uv=me.uv_layers.new()
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[i].uv=c
    obj('glas',me,MATS['glas%d'%room],smooth=False)
    for s in (-1,1): box('ra',sz(fr,.08,h),q(s*(w-fr)/2,0,.03),MATS['rahmen'],.01); box('rb',sz(w,.08,fr),q(0,s*(h-fr)/2,.03),MATS['rahmen'],.01)
    for i in range(bars): box('spr',sz(.032,.06,h-fr),q(-w/2+w*(i+1)/(bars+1),0,.03),MATS['rahmen'],.008)
    if sill: box('bank',sz(w+.08,.13,.03),q(0,-h/2-.025,.06),MATS['stein'],.008)
def pvrow(x0,y0,z,nx,ny,w=.78,h=.62,dx=.84,dy=.98,t=14):
    out=[]
    for j in range(ny):
        for i in range(nx):
            M=Matrix.Translation((x0+i*dx,y0+j*dy,z))@Matrix.Rotation(math.radians(t),4,'X'); p=panel('p',w,h,M); out.append(p)
            b=box('halter',(w-.1,.04,.2),(0,0,0),MATS['silber'],.01); b.parent=p; b.matrix_local=Matrix.Rotation(-math.radians(t),4,'X')@Matrix.Translation((0,h/2-.05,-.11))
    return out
def neighbour(kind):
    """Angebautes Nachbarhaus, an der Grundstückskante glatt angeschnitten"""
    use('nb_'+kind); x0,x1=-4.92,HX0-.02; y0,y1=HY0,HY1; ym=(y0+y1)/2; e=EAVE
    if kind=='sattel': top=[(y0,e),(ym,e+math.tan(math.radians(36))*(ym-y0)),(y1,e)]
    elif kind=='pult': top=[(y0,e-.05),(y1,e-.05+math.tan(math.radians(19))*(y1-y0))]
    else: top=[(y0,e+.62),(y1,e+.62)]
    prof=[(y0,0)]+top+[(y1,0)]; n=len(prof); poly('wand',[(x,y,z) for x in (x0,x1) for y,z in prof],[list(range(n)),list(range(n,2*n))]+[[i,(i+1)%n,(i+1)%n+n,i+n] for i in range(n)],MATS['putzn'],.02)
    xc=(x0+x1)/2; box('socke',(x1-x0,y1-y0+.05,.22),(xc,ym,.1),MATS['stein'],.012); win('s',y0,-4.1,1.5,1.0,1.3,1,bars=1)
    if kind=='flach':
        win('s',y0,-4.1,2.85,1.0,.5,1); z=e+.62; box('attika',(x1-x0-.1,y1-y0+.34,.2),(xc-.05,ym,z+.02),MATS['blech'],.02); box('kiesn',(x1-x0-.1,y1-y0,.06),(xc-.05,ym,z+.115),MATS['kies'],.01); box('att',(x1-x0-.1,.08,.2),(xc-.05,y0-.13,z+.15),MATS['blech'],.015); return
    M,W,L,a=slope(kind); w=x1-x0-.27; M=Matrix.Translation((x0-(HX0-.28),0,0))@M; mm=varied(mat('ziegeln','#9a5a45',.6,coat=.08,noise_amt=.12,scale=14),.13)
    if kind=='sattel':
        slab(M,w,L,.1,MATS['putz2'],.03); tiles(M,w,L,mm); M2=Matrix.Translation((2*x0+w,2*ym,0))@Matrix.Rotation(math.pi,4,'Z')@M; slab(M2,w,L,.1,MATS['putz2'],.03); tiles(M2,w,L,mm)
        t=M@Vector((0,L,.13)); scatter('first',mbase((.36,.2,.09),.04),[np.array(Matrix.Translation((x0+.17+i*.337,ym,t.z+.035))) for i in range(int(w/.337))],mm)
    else:
        slab(M,w,L,.1,MATS['holz'],.03); slab(M,w,L,.05,MATS['blech'],.105)
        for i in range(4): o=box('falz',(.022,L,.05),(0,0,0),MATS['blech'],.006); o.matrix_world=M@Matrix.Translation((.05+i*(w-.1)/3,L/2,.15))
    g=M@Vector((0,0,0)); cyl('rinne',.07,w,(x0+w/2,g.y-.05,g.z+.03),MATS['blech'],rot=(0,math.pi/2,0),bevel=.01)
def mfh():
    """Mehrfamilienhaus: drei Geschosse in kleinerem Maßstab, Balkone zur Sonne"""
    use('mfh'); x0,x1,y0,y1=-3.7,2.25,-1.75,2.85; G=1.56; H=3*G+.18; xc,yc=(x0+x1)/2,(y0+y1)/2
    box('wand',(x1-x0,y1-y0,H),(xc,yc,H/2),MATS['putzm'],.03); box('socke',(x1-x0+.05,y1-y0+.05,.2),(xc,yc,.1),MATS['stein'],.012)
    for g in (1,2): box('band',(x1-x0+.03,y1-y0+.03,.05),(xc,yc,g*G+.12),MATS['beton'],.01)
    for g in range(3):
        z=g*G+.12
        for i,x in enumerate((-2.95,-.95)):
            win('s',y0,x,z+.72,1.15,1.16,(g+i)%3,bars=1,sill=False); win('s',y0,x+.92,z+.86,.42,.82,(g+i)%3)
            if g:
                box('balk',(1.75,.82,.09),(x+.12,y0-.41,z+.02),MATS['beton'],.02); box('bgl',(1.75,.025,.5),(x+.12,y0-.8,z+.36),MATS['akzglas'],.008); box('bh',(1.8,.05,.04),(x+.12,y0-.8,z+.64),MATS['rahmen'],.012)
                for s in (-1,1): box('bs',(.025,.8,.5),(x+.12+s*.87,y0-.4,z+.36),MATS['akzglas'],.008); box('bh',(.05,.82,.04),(x+.12+s*.87,y0-.4,z+.64),MATS['rahmen'],.012)
                bush(x-.5,y0-.62,.13,MATS['blatt3'],60+g*3+i); 
                for o in COL.objects[-2:]: o.location.z+=z+.12
        for i,y in enumerate((-.95,.55,2.05)): win('e',x1,y,z+.82,.72,.92,(g+i+1)%3)
        if g: win('s',y0,1.35,z+.8,.6,.95,2)
    box('tuer',(.95,.07,1.24),(1.35,y0-.02,.74),MATS['rahmen'],.012); 
    for i in range(6): box('tl',(.13,.05,1.12),(1.02+i*.132,y0-.05,.74),MATS['holz'],.008)
    box('vord',(1.4,.75,.07),(1.35,y0-.37,1.5),MATS['blech'],.015); box('lichtv',(.5,.09,.02),(1.35,y0-.32,1.455),MATS['lampe'],.004); box('kl',(.14,.03,.3),(1.95,y0-.03,.85),MATS['silber'],.01)
    box('attika',(x1-x0+.24,y1-y0+.24,.18),(xc,yc,H+.02),MATS['blech'],.02); box('kiesm',(x1-x0,y1-y0,.05),(xc,yc,H+.1),MATS['kies'],.01)
    rng=random.Random(9); scatter('kies',mbase((.05,.04,.026),.01),[np.array(Matrix.Translation((rng.uniform(x0,x1),rng.uniform(y0,y1),H+.13))) for _ in range(5200)],MATS['kies'])
    box('auf',(1.1,1.0,.5),(1.3,2.1,H+.35),MATS['putzm'],.02); box('aufd',(1.2,1.1,.06),(1.3,2.1,H+.62),MATS['blech'],.012)
    use('mfh_pv'); r=pvrow(x0+.62,y0+.5,H+.31,5,4,dy=1.05); 
    return r+pvrow(x0+.62+5*.84,y0+.5,H+.31,2,2,dy=1.05)
def halle():
    """Gewerbehalle mit Rolltoren und Büroecke"""
    use('halle'); x0,x1,y0,y1=-4.35,2.3,-1.75,3.35; H=3.15; xc,yc=(x0+x1)/2,(y0+y1)/2
    box('wand',(x1-x0,y1-y0,H),(xc,yc,H/2),MATS['trapez'],.03); box('socke',(x1-x0+.05,y1-y0+.05,.3),(xc,yc,.15),MATS['beton'],.012)
    rb=mbase((.05,.05,H-.3),.012); scatter('rippe',rb,[np.array(Matrix.Translation((x0+.06+i*.135,y0-.01,H/2+.15))) for i in range(int((x1-x0)/.135))]+[np.array(Matrix.Translation((x1+.01,y0+.06+i*.135,H/2+.15))) for i in range(int((y1-y0)/.135))],MATS['trapez'])
    box('streif',(x1-x0+.1,y1-y0+.1,.26),(xc,yc,H-.3),MATS['akzent'],.02); box('attika',(x1-x0+.2,y1-y0+.2,.16),(xc,yc,H+.02),MATS['blech'],.02); box('dachh',(x1-x0,y1-y0,.05),(xc,yc,H+.09),MATS['beton'],.01)
    for x in (-3.3,-1.35):
        box('tor',(1.55,.07,2.05),(x,y0-.04,1.05),MATS['weiss'],.012); box('torr',(1.7,.05,2.15),(x,y0-.02,1.09),MATS['rahmen'],.012)
        for k in range(8): box('lam',(1.5,.03,.018),(x,y0-.083,.2+k*.245),MATS['stahl'],.004)
        box('torl',(.5,.1,.05),(x,y0-.09,2.28),MATS['lampe'],.01)
    win('s',y0-.05,.62,1.35,1.35,1.95,0,bars=2,sill=False); win('s',y0-.05,1.8,1.2,.7,2.1,2,sill=False); box('vord',(2.4,.7,.07),(1.05,y0-.35,2.42),MATS['rahmen'],.015)
    for i,y in enumerate((-.9,.55,2.0)): win('e',x1+.03,y,1.55,1.1,1.5,(i+1)%3,bars=1)
    for y in (3.0,): box('licht',(1.0,.4,.16),(1.5,y-.2,H+.18),MATS['glas1'],.03)
    use('halle_boden'); box('hof',(7.3,3.0,.17),(-1.1,-3.32,.06),MATS['asphaltg'],.02)
    for x in (-4.2,-2.32,-.42): box('linie',(.05,1.7,.012),(x,-3.6,.15),MATS['weiss'],.002)
    use('halle_pv'); return pvrow(x0+.6,y0+.55,H+.28,7,4,dy=1.08)
def door():
    """Offene Haustür in fünf Stellungen, dahinter warmes Licht"""
    use('tuer_innen'); y=HY0-.1; box('dl',(.8,.012,1.9),(1.3,y,1.12),MATS['innen'],.002); out=[]
    use('tuer_blatt'); r=bpy.data.objects.new('angel',None); COL.objects.link(r); r.location=(.87,HY0-.135,0)
    b=[box('blatt',(.84,.06,1.92),(.43,0,1.12),MATS['rahmen'],.012)]+[box('bl',(.11,.03,1.8),(.09+i*.136,-.035,1.12),MATS['holz'],.008) for i in range(6)]+[box('gr',(.03,.05,.6),(.76,-.07,1.15),MATS['silber'],.01),box('gri',(.03,.05,.3),(.76,.06,1.15),MATS['silber'],.01)]+[box('bli',(.11,.03,1.8),(.09+i*.136,.035,1.12),MATS['holz'],.008) for i in range(6)]
    for o in b: o.parent=r
    return r
def key():
    """Schlüssel, 1.9 m hoch, Bart unten; dreht sich um die Hochachse"""
    use('schluessel'); r=bpy.data.objects.new('key',None); COL.objects.link(r); m=MATS['gold']
    bpy.ops.mesh.primitive_torus_add(major_radius=.36,minor_radius=.105,major_segments=72,minor_segments=24,rotation=(math.pi/2,0,0)); t=bpy.context.object
    for c in t.users_collection: c.objects.unlink(t)
    COL.objects.link(t); t.data.materials.append(m); t.data.shade_smooth(); t.location=(0,0,.62); P=[t]
    P+=[cyl('kh',.13,.14,(0,0,.18),m,bevel=.03),cyl('ks',.082,1.15,(0,0,-.38),m,bevel=.03),box('kb1',(.34,.12,.14),(.19,0,-.84),m,.035),box('kb2',(.24,.12,.12),(.14,0,-.62),m,.035),box('kb3',(.12,.12,.09),(.3,0,-.75),m,.03)]
    for o in P: o.parent=r
    r.location=(1.3,-3.0,1.75); return r
def person(n,x,y,h,shirt,trousers,skin,hair,turn=0,long=False):
    use(n); k=h/1.75; r=bpy.data.objects.new(n,None); COL.objects.link(r); P=[]
    def ell(nm,rx,ry,rz,loc,m):
        bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=1); bmesh.ops.scale(bm,vec=(rx,ry,rz),verts=bm.verts); me=bpy.data.meshes.new(nm); bm.to_mesh(me); bm.free(); o=obj(nm,me,m); o.location=loc; P.append(o); return o
    for s in (-1,1):
        P.append(cyl('bein',.1,.8,(s*.115,0,.42),MATS[trousers],r2=.12,bevel=.03)); ell('schuh',.1,.16,.07,(s*.115,-.05,.06),MATS['weiss'])
        a=cyl('arm',.062,.58,(s*.31,-.02,1.06),MATS[shirt],rot=(0,s*-.2,0),r2=.075,bevel=.03); P.append(a); ell('hand',.066,.066,.075,(s*.37,-.03,.76),MATS[skin])
    P.append(cyl('rumpf',.225,.68,(0,0,1.08),MATS[shirt],r2=.2,bevel=.09)); P.append(cyl('hals',.07,.14,(0,0,1.45),MATS[skin],bevel=.01)); ell('kopf',.185,.185,.205,(0,-.01,1.64),MATS[skin])
    ell('haar',.2,.2,.19,(0,.035,1.70),MATS[hair]); 
    if long: ell('haarl',.19,.12,.26,(0,.12,1.54),MATS[hair])
    for o in P: o.parent=r
    r.scale=(k*1.04,)*3; r.location=(x,y,.05); r.rotation_euler=(0,0,math.radians(turn)); return r
def dog(x,y,turn):
    use('hund'); r=bpy.data.objects.new('hund',None); COL.objects.link(r); f=MATS['fell']; P=[box('leib',(.24,.56,.25),(0,0,.36),f,.11,seg=6),box('kopfh',(.22,.24,.22),(0,-.36,.55),f,.09,seg=6),box('schn',(.12,.14,.1),(0,-.5,.51),MATS['weiss'],.045,seg=5),cyl('rute',.03,.26,(0,.34,.5),f,rot=(-.7,0,0),bevel=.01),box('nase',(.05,.03,.04),(0,-.575,.54),MATS['schwarz'],.012)]
    for a in (-1,1):
        P.append(box('ohr',(.05,.09,.15),(a*.12,-.34,.58),MATS['haar2'],.02))
        for b in (-1,1): P.append(cyl('pf',.045,.26,(a*.08,b*.2,.15),f,bevel=.02))
    for o in P: o.parent=r
    r.location=(x,y,.05); r.scale=(1.15,)*3; r.rotation_euler=(0,0,math.radians(turn)); return r
def heatpump(x=HX1+.42,y=1.86):
    """Außengerät der Wärmepumpe, Lüfter zeigt nach +x"""
    use('wp'); box('wps',(.62,1.25,.09),(x,y,.05),MATS['beton'],.02); box('wpk',(.44,1.14,.98),(x,y,.6),MATS['weiss'],.06,seg=5); 
    for s in (-1,1): box('wpf',(.5,.07,.06),(x,y+s*.42,.12),MATS['rahmen'],.01)
    cyl('wpr',.43,.03,(x+.222,y-.08,.6),MATS['rahmen'],rot=(0,math.pi/2,0),bevel=.01,v=72); cyl('wpi',.385,.03,(x+.23,y-.08,.6),MATS['schwarz'],rot=(0,math.pi/2,0),bevel=.004,v=72)
    box('wpl',(.012,.1,.022),(x+.224,y+.47,.98),MATS['led'],.004); cyl('wpro',.03,.5,(x-.2,y+.5,.72),MATS['silber'],bevel=0,v=16)
    r=bpy.data.objects.new('luefter',None); COL.objects.link(r); r.location=(x+.25,y-.08,.6)
    for i in range(3):
        o=box('blatt',(.014,.2,.3),(0,0,0),MATS['stahl'],.006); o.parent=r; a=i*2*math.pi/3; o.matrix_local=Matrix.Rotation(a,4,'X')@Matrix.Translation((0,.03,.19))@Matrix.Rotation(.5,4,'Z')
    c=cyl('wpn',.075,.05,(0,0,0),MATS['rahmen'],rot=(0,math.pi/2,0),bevel=.015); c.parent=r
    for q in (.2,.3): 
        bpy.ops.mesh.primitive_torus_add(major_radius=q,minor_radius=.006,rotation=(0,math.pi/2,0),location=(x+.275,y-.08,.6)); t=bpy.context.object
        for cc in t.users_collection: cc.objects.unlink(t)
        COL.objects.link(t); t.data.materials.append(MATS['silber'])
    return r
def scaffold():
    """Gerüst vor der Sonnenseite, zwei Lagen, als drei Teile: Rahmen, Beläge, Geländer"""
    ya,yb=HY0-.62,HY0-1.42; xs=(-3.3,-.5,2.3); m=MATS['stahl']; parts=[]
    use('ger0')
    for x in xs:
        for y in (ya,yb): cyl('st',.035,2.3,(x,y,1.2),m,bevel=.005,v=20); box('fp',(.16,.16,.03),(x,y,.07),MATS['rahmen'],.008)
        for z in (.55,2.2): cyl('q',.028,yb-ya,(x,(ya+yb)/2,z),m,rot=(math.pi/2,0,0),bevel=.004,v=16)
    for a,b,s in ((0,1,1),(1,2,-1)):
        L=math.hypot(xs[b]-xs[a],1.75); cyl('dia',.024,L,((xs[a]+xs[b])/2,yb,1.35),m,rot=(0,s*math.atan2(xs[b]-xs[a],1.75),0),bevel=0,v=14)
    use('ger1')
    for i in range(2):
        for k in range(3): box('bel',(2.76,.25,.05),(xs[i]+1.4,ya-.12-k*.27,2.3),MATS['bohle'],.01)
    box('bord',(5.6,.03,.14),(-.5,yb+.02,2.42),MATS['akzent'],.006)
    use('ger2')
    for x in xs: 
        for y in (yb,): cyl('gs',.032,1.05,(x,y,2.85),m,bevel=.005,v=20)
    for z in (2.85,3.3): cyl('gl',.026,5.6,(-.5,yb,z),m,rot=(0,math.pi/2,0),bevel=.004,v=16)
    for s in (-1,1): cyl('lh',.026,2.75,(1.55+s*.2,yb-.2,1.4),MATS['silber'],rot=(-.11,0,0),bevel=.004,v=14)
    for k in range(8): cyl('ls',.018,.4,(1.55,yb-.34+k*.036,.3+k*.31),MATS['silber'],rot=(0,math.pi/2,0),bevel=0,v=12)
