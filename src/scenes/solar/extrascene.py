# Szene samt Zusatzteilen; alle Teile sind einzeln schaltbar
P=os.path.dirname(os.path.abspath(__file__))+'/' if 'P' not in globals() else P
exec(open(P+'scene.py').read().replace('__file__',repr(P+'scene.py')))
exec(open(P+'extra.py').read()); xmats(); mat('akzglas','#cfe0ea',.12,coat=1,spec=.8); varied(mat('asphaltg','#8f9298',.9,noise_amt=.1,scale=30,bump=.3),.03)
for k in KINDS: neighbour(k)
MPV=mfh(); HPV=halle(); DOOR=door(); KEY=key(); FAN=heatpump(); scaffold()
PEOPLE=['p0','p1','p2','p3','p4','hund']
person('p0',-.05,-2.75,1.8,'hemd1','hose','hautA','haar1',38); person('p1',.68,-3.05,1.68,'hemd2','hose2','hautA','haar2',22,True); person('p2',.2,-3.75,1.22,'hemd3','hose','hautA','haar2',44); person('p3',1.15,-3.95,1.02,'hemd4','hose2','hautA','haar1',8); person('p4',-.75,-3.5,1.42,'hemd5','hose','hautA','haar1',50,True); dog(-1.0,-4.25,60)
XC=['nb_'+k for k in KINDS]+['mfh','mfh_pv','halle','halle_boden','halle_pv','tuer_innen','tuer_blatt','schluessel','wp','ger0','ger1','ger2']+PEOPLE
CC=bpy.data.collections
def xs(*on):
    for c in XC: CC[c].hide_render=c not in on
MOEBEL=('sitz','lehne','bein','tisch','fuss','fussp')
def mitte(o):
    v=np.array([c[:] for c in o.bound_box]).mean(0); return o.matrix_world@Vector(v)
C.view_layer.update(); GO=[(o,o.name.split('.')[0],mitte(o)) for o in CC['garten'].objects]
def garten(art=''):
    """Was dem Gebäude im Weg steht, verschwindet: '' = Einfamilienhaus, 'nb' = Nachbar links, 'mfh', 'halle'"""
    for o,n,m in GO:
        weg=n in MOEBEL and art in ('mfh','halle')
        if art and m.x<-3.3 and -1.9<m.y<3.1: weg=True
        if art=='halle' and n in ('busch','buschlaub','topf') and m.y<-1.7 and -4.7<m.x<2.5: weg=True
        o.hide_render=weg
    for o in CC['grund'].objects:
        if o.name.split('.')[0] in ('terrasse','tritt','blumen'): o.hide_render=art=='halle'
def big(which,pv):
    """Mehrfamilienhaus oder Halle statt des Einfamilienhauses"""
    show('sattel',0); CC['haus_sattel'].hide_render=True; garten(which)
    xs(*(['mfh']+(['mfh_pv'] if pv else []) if which=='mfh' else ['halle','halle_boden']+(['halle_pv'] if pv else [])))
xs()
