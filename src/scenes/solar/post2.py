# Zusatzbilder aufbereiten: Aufruf  python3 post2.py raw2/ ../../../assets/scenes/solar/   (danach szene2.json in FP.SC.solar.pts übernehmen)
import sys,re,os; D=os.path.dirname(os.path.abspath(__file__))+'/'
src=open(D+'post.py').read(); exec(src[:src.index("K=('sattel'")])  # nur die Helfer
box={}; jobs=[]; pt=json.load(open(R+'pts.json')); RD=ThreadPoolExecutor(8)
cln=lambda a:np.concatenate([a[...,:3],np.clip((a[...,3:]-.04)/.96,0,1)],-1)
def keepbig(m,n=60):
    """einzelne Rauschpunkte entfernen: nur zusammenhängende Flächen behalten (grobes Raster)"""
    g=m[:H//8*8,:W//8*8].reshape(H//8,8,W//8,8).sum((1,3)); ok=g>n*.2; s=np.zeros_like(ok); 
    for dy in (-1,0,1):
        for dx in (-1,0,1): s|=np.roll(np.roll(ok,dy,0),dx,1)
    o=np.zeros_like(m); o[:H//8*8,:W//8*8]=np.repeat(np.repeat(s,8,0),8,1); return m*o
def mask(on,off,th=.03,rect=None):
    d=np.maximum(np.abs(on[...,:3]*on[...,3:]-off[...,:3]*off[...,3:]).max(-1),np.abs(on[...,3]-off[...,3])); m=keepbig((d>th).astype(np.float32))
    if rect: q=np.zeros_like(m); q[rect[1]:rect[3],rect[0]:rect[2]]=1; m*=q
    return m
def frei(a):
    a=cln(a); m=(a[...,3]>.09); g=m[:H//8*8,:W//8*8].reshape(H//8,8,W//8,8).sum((1,3))>10; s=np.zeros_like(g)
    for dy in (-1,0,1):
        for dx in (-1,0,1): s|=np.roll(np.roll(g,dy,0),dx,1)
    o=np.zeros((H,W),np.float32); o[:H//8*8,:W//8*8]=np.repeat(np.repeat(s,8,0),8,1); a[...,3]*=blur(o,3); return a
def soft(m): return np.clip(blur(m,3)*1.9-.1,0,1)
def put(n,on,m,q=84):
    """deckendes Teil im Ausschnitt; wo das neue Bild durchsichtig ist (weggefallener Baum), bleibt das alte stehen"""
    o=on.copy(); o[...,3]=m*on[...,3]; c,box[n]=crop(o,2); jobs.append((n,c,q))
if 'h' in (sys.argv[3] if len(sys.argv)>3 else 'h'):
  for k in ('sattel','pult','flach'):
    for i in range(4):
        a,b=rd('nb_%s_%d'%(k,i)),rd('no_%s_%d'%(k,i))
        if i==3: a,b=up(a),up(b)
        put('nb-%s-%d'%(k,i),a,soft(mask(a,b,.03,(0,0,700,H))),82)
  for h in ('mfh','halle'):
    z,l=rd('h_%s_0'%h),rd('h_%s_l'%h); jobs+=[('h-%s-0'%h,z,80),('h-%s-1'%h,rd('h_%s_1'%h),80),('h-%s-n'%h,up(rd('h_%s_n'%h)),80),('h-%s-l'%h,light(l,z),72)]
  t=[rd('t_%d'%i) for i in range(5)]; ref=rd('no_sattel_0'); dx,dy=map(int,pt['door']); M=np.max([mask(x,ref,.03,(dx-110,dy-150,dx+110,dy+140)) for x in t],0); M=soft(M)
  for i in range(1,5): put('t%d'%i,t[i],M)
  fx,fy=map(int,pt['fan'])
  for n in 'dn':
    a,b=rd('w%s_0'%n),rd('wo'+n); F=[rd('w%s_%d'%(n,i)) for i in range(6)]
    if n=='n': a,b=up(a),up(b); F=[up(x) for x in F]
    m=soft(mask(a,b,.03,(fx-110,fy-150,fx+150,fy+110))); put('w'+n,a,m)
    r=(fx-40,fy-52,80,104); yy,xx=np.mgrid[0:104,0:80]; box['fan']=list(r); S=[]
    for x in F: c=x[r[1]:r[1]+r[3],r[0]:r[0]+r[2]].copy(); S.append(c)
    # nur der Rotor: was sich zwischen den Stellungen bewegt
    mv=np.max([np.abs(x[...,:3]-S[0][...,:3]).max(-1) for x in S[1:]],0); ys,xs_=np.where(mv>.06); cx,cy=(xs_.min()+xs_.max())/2,(ys.min()+ys.max())/2; rx,ry=(xs_.max()-xs_.min())/2+1,(ys.max()-ys.min())/2+1
    e_=np.clip((1.04-np.sqrt(((xx-cx)/rx)**2+((yy-cy)/ry)**2))*14,0,1)
    for c in S: c[...,3]=e_
    jobs.append(('f'+n,np.concatenate(S,1),86))
  for q in ('p0','p1','p2','p3','p4','hund'):
    for i in range(2): c,box['%s-%d'%(q,i)]=crop(frei(rd('%s_%d'%(q,i))),2); jobs.append(('%s-%d'%(q,i),c,86))
  for g in range(3):
    for i in range(2): c,box['g%d-%d'%(g,i)]=crop(frei(rd('g%d_%d'%(g,i))),2); jobs.append(('g%d-%d'%(g,i),c,84))
# Schlüssel: 60 Stellungen als Bogen, 10 je Zeile
W,H=900,738; ks=list(RD.map(lambda i:rd('k_%02d'%i),range(60))); al=np.max([k[...,3] for k in ks],0); ys,xs_=np.where(al>.02); x0,x1,y0,y1=xs_.min()-3,xs_.max()+3,ys.min()-3,ys.max()+3
sheet=np.concatenate([np.concatenate([ks[r*10+c][y0:y1,x0:x1] for c in range(10)],1) for r in range(6)],0); kw=150; f=kw/(x1-x0); hh=int(round((y1-y0)*f)); 
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','%dx%d'%(sheet.shape[1],sheet.shape[0]),'-i','-','-vf','scale=%d:%d:flags=lanczos'%(kw*10,hh*6),'-c:v','libwebp','-quality','84','-compression_level','6',O+'key.webp'],input=(np.clip(sheet,0,1)*255+.5).astype(np.uint8).tobytes(),check=True); W,H=1200,984
list(RD.map(lambda j:wr(*j),jobs))
json.dump({'box':box,'key':[kw,hh,60,10],'door':[round(v) for v in pt['door']],'wp':[round(v) for v in pt['wp']]},open(O+'szene2.json','w'),separators=(',',':')); print(open(O+'szene2.json').read()); print(sum(os.path.getsize(O+j[0]+'.webp') for j in jobs)//1024,'KB',len(jobs), os.path.getsize(O+'key.webp')//1024)
