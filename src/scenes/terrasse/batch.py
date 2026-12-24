# Rendert alle Teile nach raw/. Aufruf siehe LIESMICH.md; mit "-- probe" klein und schnell, "-- nur schirm,m1" rendert nur diese Teile
import os,sys,time,json; P=os.path.dirname(os.path.abspath(__file__))+'/'; R=P+'raw/'; os.makedirs(R,exist_ok=True)
exec(open(P+'teile.py').read()); from bpy_extras.object_utils import world_to_camera_view as w2c
t0=time.time(); spp=24 if 'probe' in sys.argv else 144
NUR=sys.argv[sys.argv.index('nur')+1].split(',') if 'nur' in sys.argv else None
def go(n,*on):
    if NUR and not any(n.startswith(x) for x in NUR): return
    an(*on); shot(R+n+'.png',1200,spp)
pt=lambda *v:(lambda q:[q.x*1200,(1-q.y)*984])(w2c(sc,CO,Vector(v))); sc.render.resolution_x,sc.render.resolution_y=1200,984; C.view_layer.update(); o=pt(DX0,HY0,DZ); d=lambda q:[round(q[0]-o[0],3),round(q[1]-o[1],3)]
json.dump({'o':[round(v,2) for v in o],'x':d(pt(DX0+1,HY0,DZ)),'y':d(pt(DX0,HY0-1,DZ)),'z':d(pt(DX0,HY0,DZ+1)),'w':DX1-DX0,'r':RH,'n':NR,'h':DZ},open(R+'pts.json','w'))
M=('hell','dunkel','wpc')
for t in 'dn':
    if t=='d': day(.72)
    else: dusk(); glow(.7,0,0)
    go('basis_'+t,'basis')
    if t=='d':
        for q in ('alt','neu','wiese'): go(q,'basis',q)
        go('unterbau','unterbau','fgras')
    for m in M:
        for q in ('deck','front','stufe'): go('%s_%s_%s'%(q,m,t),q+'_'+m,'fgras')
    for q in ('m1','m2','m3','m4','glas_k','glas_g','sicht_k','sicht_g','schirm','laternen'): go(q+'_'+t,q,'fdeck')
    for g in 'kg':
        for k in (range(4) if t=='d' else (2,)): go('lam_%s%d_%s'%(g,k,t),'lamr_'+g,'lam_%s%d'%(g,k),'fdeck')
    for q in ('montage','monteur','palette'): go(q+'_'+t,q,'fgras')
    for q in ('leut1','leut2'): go(q+'_'+t,q,'fdeck')
    print('TEIL',t,time.time()-t0,flush=True)
B=('basis','deck_hell','front_hell','laternen')
glow(0,0,0); go('li0',*B); glow(.7,0,0); go('li1',*B); glow(0,0,0); go('li2',*B,'lichter')
print('DONE',time.time()-t0,flush=True)
