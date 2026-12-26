# Rendert nach raw/. Aufruf: Blender -b --factory-startup -P batch.py -- <gruppe> [spp]   Gruppen: teile, arbeit, ich, team; nur ein Teil davon: stuecke, saege, ich1, ich2
import os,sys,time,json; P=os.path.dirname(os.path.abspath(__file__))+'/'; R=P+'raw/'; os.makedirs(R,exist_ok=True)
exec(open(P+'teile.py').read()); A=sys.argv[sys.argv.index('--')+1:]; GR=A[0].split(','); SPP=int(A[1]) if len(A)>1 else 128; Q=1.35; t0=time.time(); r=sc.render
def bild(n,spp=SPP): r.use_border=False; shot(R+n+'.png',int(1200*Q),spp)
def streifen(n,mk,N,mitte,rx,ry,on=('fang',),loch=()):
    """N Einzelbilder im festen Ausschnitt um mitte (Pixel im Maß 1200)"""
    x,y=mitte; b=[max(0,round((x-rx)*Q)),max(0,round((y-ry)*Q)),round((x+rx)*Q),round((y+ry)*Q)]; W2,H2=int(1200*Q),round(int(1200*Q)*.82)
    r.use_border=True; r.use_crop_to_border=True; r.border_min_x=b[0]/W2; r.border_max_x=b[2]/W2; r.border_min_y=1-b[3]/H2; r.border_max_y=1-b[1]/H2
    for i in range(N): weg('z'); mk('z',i/N); an('z',*on,loch=loch); shot(R+'%s_%02d.png'%(n,i),int(1200*Q),max(48,SPP//2))
    weg('z'); json.dump({'x':b[0]/Q,'y':b[1]/Q,'n':N},open(R+n+'.json','w')); print('STREIFEN',n,round(time.time()-t0),flush=True)
LO=('tisch','saege','regal')
if 'teile' in GR:
    o=px(0,0); d2=lambda *v:[round(a-b,3) for a,b in zip(px(*v),o)]; json.dump({'o':[round(v,2) for v in o],'x':d2(1,0),'y':d2(0,1),'z':d2(0,0,1)},open(R+'pts.json','w'))
    F2=[c for c in FEST if c!='schattenplatte']; an(*F2); bild('basis',SPP*2); an('schattenplatte',*F2); bild('basis_s')
    an('boden',loch=LO+('wand','kal'),still=False); bild('boden'); an('deck'); bild('deck'); an('deckf'); bild('deckf'); an('zaun','fang'); bild('zaun')
    for k in range(5): an('kal%d'%k,'fang'); bild('kal%d'%k)
    for n in ('van','rad','haenger'): an(n,'fang'); bild(n)
    print('TEILE',time.time()-t0,flush=True)
if 'teile' in GR or 'stuecke' in GR:
    for n in ('mo1','mo2','mo3','w0','w1','w2','w3','w4')[int(A[2])::2] if len(A)>2 else ('mo1','mo2','mo3','w0','w1','w2','w3','w4'): an(n,'ftisch'); bild(n)
if 'teile' in GR or 'last' in GR:
    for n in ('last','schild'): an(n,'fang',loch=('van',)); bild(n)
if 'arbeit' in GR or 'saege' in GR:
    streifen('sa',lambda n,t:saegen(n,t),14,px(SX-.6,SY-.3,.8),165,150,loch=('saege','tisch'))
if 'arbeit' in GR:
    streifen('bl',lambda n,t:knien(n,t,(.75,-.75,.02),25,TEAM['k2'],'hammer'),8,px(.75,-.85,.45),75,85)
    streifen('dl',lambda n,t:knien(n,t,(-1.6,-2.7,.18),20,TEAM['k3'],'schrauber'),6,px(-1.6,-2.8,.6),75,85,on=('fdeck',))
    streifen('hs',lambda n,t:hund(n,(0,0,0),30,t),8,px(0,0,.4),62,62); streifen('hl',lambda n,t:hund(n,(0,0,0),90,t,False),8,px(0,0,.4),75,65)
WK=lambda o:(lambda n,t:klopfen(n,o,t,(TX-1.12,TY,0)))
if 'arbeit' in GR or 'saege' in GR: streifen('kl-k1',WK(TEAM['k1']),10,px(TX-.9,TY,.9),95,115,loch=('tisch','saege'))
if 'ich' in GR or 'ich1' in GR or 'ich2' in GR:
    for k,o in D_.items():
        if ('ich1' in GR and k not in ('schreiner','handwerk')) or ('ich2' in GR and k in ('schreiner','handwerk')): continue
        streifen('kl-'+k,WK(o),10,px(TX-.9,TY,.9),95,115,loch=('tisch','saege'))
        if 'ich' in GR: streifen('gh-'+k,lambda n,t:gehen(n,o,t,(0,0,0),-7),8,px(0,0,.95),105,115)
if 'team' in GR:
    for k,o in {**TEAM,**D_}.items(): streifen('wi-'+k,lambda n,t:winken(n,o,t,(0,0,0),35),8,px(0,0,.95),105,115)
print('DONE',GR,time.time()-t0,flush=True)
