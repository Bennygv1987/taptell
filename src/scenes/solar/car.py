def loft(n, st, m, sub=2, caps=True):
    """Querschnitte entlang y, je Schnitt eine Liste (x,z) auf der rechten Hälfte von unten nach oben; gespiegelt"""
    V=[];F=[];k=None
    for y,pts in st:
        ring=[(x,y,z) for x,z in pts]+[(-x,y,z) for x,z in reversed(pts)]; k=len(ring); V+=ring
    for s in range(len(st)-1):
        for i in range(k): F.append((s*k+i,s*k+(i+1)%k,(s+1)*k+(i+1)%k,(s+1)*k+i))
    if caps: F.append(tuple(range(k))); F.append(tuple(range((len(st)-1)*k,len(st)*k)))
    o=poly(n,V,F,m); s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub; return o
def car(cx=3.72, cy=-2.55):
    """Kompakter E-Kleinwagen, Front zeigt nach +y"""
    use('auto'); parts=[]; root=bpy.data.objects.new('auto_root',None); COL.objects.link(root); COL2=COL
    n0=len(COL.objects)
    # Karosserie: Boden, Schweller, Schulter, Haube/Gürtellinie
    def sec(y,w,zb,zs,zt,wt): return (y,[(w*.80,zb),(w*.97,zb+.06),(w,zs*.62+zb*.38),(w*.985,zs),(wt,zt),(wt*.55,zt+.018)])
    st=[sec(-1.62,.62,.34,.60,.70,.52),sec(-1.60,.70,.27,.66,.78,.60),sec(-1.45,.78,.22,.72,.86,.68),sec(-1.05,.81,.19,.74,.88,.71),sec(-.4,.815,.18,.74,.87,.72),sec(.3,.815,.18,.73,.86,.72),sec(.75,.81,.19,.72,.84,.70),sec(1.15,.79,.21,.70,.80,.66),sec(1.45,.74,.24,.65,.74,.58),sec(1.60,.66,.30,.58,.66,.48),sec(1.62,.58,.35,.54,.60,.42)]
    loft('karosse',st,MATS['lack'],3)
    # Kabine: dunkles Glas, darüber weißes Dach
    def cab(y,wb,zb,wt,zt): return (y,[(wb*.5,zb-.08),(wb,zb-.05),((wb+wt)/2+.02,(zb+zt)/2),(wt,zt-.04),(wt*.55,zt)])
    loft('kabine',[cab(-1.50,.60,.86,.50,.90),cab(-1.42,.665,.87,.56,1.10),cab(-1.18,.69,.88,.575,1.36),cab(-.7,.70,.88,.585,1.43),cab(-.1,.70,.87,.585,1.43),cab(.28,.69,.87,.57,1.36),cab(.66,.67,.85,.55,1.08),cab(.92,.60,.83,.48,.87)],MATS['autoglas'],3)
    def dach(y,w,z): return (y,[(w*.5,z-.03),(w,z-.045),(w+.012,z-.02),(w*.93,z+.012),(w*.5,z+.026)])
    loft('dach',[dach(-1.40,.50,1.17),dach(-1.22,.545,1.335),dach(-.7,.565,1.415),dach(-.1,.565,1.415),dach(.2,.555,1.37),dach(.33,.53,1.31)],MATS['lack'],3)
    # Säulen
    for s in (-1,1):
        box('bsaeule',(.03,.09,.5),(s*.655,-.33,1.12),MATS['schwarz'],.01,rot=(0,-s*.24,0))
        # Radhäuser und Räder
        for y in (-1.02,1.02):
            cyl('radh',.335,.12,(s*.765,y,.32),MATS['gummi'],rot=(0,math.pi/2,0),bevel=.01); cyl('reifen',.29,.2,(s*.745,y,.29),MATS['gummi'],rot=(0,math.pi/2,0),bevel=.045,v=64)
            cyl('felge',.205,.02,(s*.848,y,.29),MATS['felge'],rot=(0,math.pi/2,0),bevel=.006,v=64); cyl('nabe',.05,.03,(s*.856,y,.29),MATS['schwarz'],rot=(0,math.pi/2,0),bevel=.006)
            for i in range(5):
                a=i*2*math.pi/5; box('spalt',(.012,.075,.1),(s*.857,y+math.cos(a)*.125,.29+math.sin(a)*.125),MATS['gummi'],.02,rot=(a+math.pi/2,0,0))
        box('spiegel',(.13,.09,.1),(s*.80,.52,.93),MATS['schwarz'],.04,rot=(0,0,0))
        box('fuge',(.006,.012,.42),(s*.806,-.33,.62),MATS['schwarz'],.002); box('griffa',(.02,.16,.03),(s*.802,-.18,.72),MATS['silber'],.009)
        cyl('licht',.095,.05,(s*.45,1.575,.60),MATS['schwarz'],rot=(math.pi/2,0,0),bevel=.01); cyl('lichti',.07,.05,(s*.45,1.588,.60),MATS['scheinw'],rot=(math.pi/2,0,0),bevel=.01)
        cyl('rl',.075,.05,(s*.45,-1.585,.66),MATS['rueckl'],rot=(math.pi/2,0,0),bevel=.01)
    box('front',(.78,.05,.2),(0,1.585,.6),MATS['schwarz'],.09); box('heck',(.86,.05,.2),(0,-1.592,.66),MATS['schwarz'],.09); box('kz',(.36,.02,.08),(0,-1.622,.46),MATS['weiss'],.008); box('leist',(.62,.012,.012),(0,-1.615,.7),MATS['rueckl'],.004)
    box('unten',(1.3,2.9,.1),(0,0,.2),MATS['gummi'],.04)
    cyl('buchse',.055,.012,(-.0,1.0,.835),MATS['schwarz'],bevel=.004,rot=(-.12,0,0)); box('dosel',(.1,.02,.006),(0,1.12,.83),MATS['led'],.002)
    for o in list(COL.objects)[n0:]: o.parent=root
    root.location=(cx,cy,.045); return root
