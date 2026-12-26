# Bilder aufbereiten: python3.13 -I post.py raw/ ../../../assets/scenes/werkstatt/   (danach szene.json in FP.SC.werkstatt.pts übernehmen und löschen)
import numpy as np, subprocess, json, os, sys, glob
from concurrent.futures import ThreadPoolExecutor
R,O=[x if x.endswith('/') else x+'/' for x in sys.argv[1:3]]; Q=1.35; os.makedirs(O,exist_ok=True)
def rd(n):
    d=open(R+n+'.png','rb').read(26); w,h=int.from_bytes(d[16:20],'big'),int.from_bytes(d[20:24],'big')
    b=subprocess.run(['ffmpeg','-loglevel','error','-i',R+n+'.png','-f','rawvideo','-pix_fmt','rgba','-'],capture_output=True,check=True).stdout; return np.frombuffer(b,np.uint8).reshape(h,w,4).astype(np.float32)/255
def wr(n,a,q,w=None):
    h_,w_=a.shape[:2]; subprocess.run(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','%dx%d'%(w_,h_),'-i','-']+(['-vf','scale=%d:-2:flags=lanczos'%w] if w else [])+['-c:v','libwebp','-quality',str(q),'-compression_level','6','-preset','picture',O+n+'.webp'],input=(np.clip(a,0,1)*255+.5).astype(np.uint8).tobytes(),check=True)
def cln(a,t=.15):
    """dünnen Schattenschleier weg, übrige Schatten etwas heller, Körper unverändert"""
    al=np.clip((a[...,3:]-t)/(1-t),0,1); sch=(a[...,:3].max(-1,keepdims=True)<.12)&(a[...,3:]<.97); return np.concatenate([a[...,:3],np.where(sch,al*.72,al)],-1)
def frei(a):
    """Rauschpunkte des Schattenfängers weg: nur Raster mit genug Deckung und deren Nachbarn"""
    a=cln(a); h,w=a.shape[:2]; k=8; H8,W8=-(-h//k)*k,-(-w//k)*k; m=np.zeros((H8,W8)); m[:h,:w]=a[...,3]>.03; g=m.reshape(H8//k,k,W8//k,k).sum((1,3))>14; s=np.zeros_like(g)
    for dy in (-1,0,1):
        for dx in (-1,0,1): s|=np.roll(np.roll(g,dy,0),dx,1)
    a[...,3]*=np.repeat(np.repeat(s,k,0),k,1)[:h,:w]; return a
def grenze(al,p=2): ys,xs=np.where(al>.015); return max(0,xs.min()-p),min(al.shape[1],xs.max()+p),max(0,ys.min()-p),min(al.shape[0],ys.max()+p)
box={}; loops={}; ex=ThreadPoolExecutor(8)
def teil(n):
    a=frei(rd(n)); x0,x1,y0,y1=grenze(a[...,3]); box[n]=[round(v/Q,2) for v in (x0,y0,x1-x0,y1-y0)]; wr(n,a[y0:y1,x0:x1],86)
def streifen(n):
    j=json.load(open(R+n+'.json')); F=[frei(rd('%s_%02d'%(n,i))) for i in range(j['n'])]; x0,x1,y0,y1=grenze(np.max([f[...,3] for f in F],0)); loops[n]=[round(j['x']+x0/Q,2),round(j['y']+y0/Q,2),round((x1-x0)/Q,2),round((y1-y0)/Q,2),j['n']]
    o=np.mean([(f[y0:y0+max(12,(y1-y0)//6),x0:x1,3]>.97).sum(0) for f in F],0); loops[n].append(round(float((o*np.arange(len(o))).sum()/max(1,o.sum())/len(o)),3)); wr(n,np.concatenate([f[y0:y1,x0:x1] for f in F],1),84)
b,s=rd('basis'),rd('basis_s'); sa=np.clip(s[...,3]-b[...,3]-.03,0,1)*.42; h,w=sa.shape; e=np.minimum(np.minimum(np.arange(w),np.arange(w)[::-1])[None]/90,np.minimum(np.arange(h),np.arange(h)[::-1])[:,None]/60).clip(0,1); sa*=e
al=b[...,3]+sa*(1-b[...,3]); c=np.where(al[...,None]>1e-4,(b[...,:3]*b[...,3:]+np.array([.22,.23,.2])*(sa*(1-b[...,3]))[...,None])/np.maximum(al,1e-4)[...,None],1); wr('b',np.concatenate([c,al[...,None]],-1),86)
T=['boden','deck','deckf','zaun','mo1','mo2','mo3','w0','w1','w2','w3','w4']+['kal%d'%i for i in range(5)]+['van','last','schild','rad','haenger']
list(ex.map(teil,T)); list(ex.map(streifen,sorted(os.path.basename(f)[:-5] for f in glob.glob(R+'*.json') if 'pts' not in f)))
json.dump({**json.load(open(R+'pts.json')),'box':box,'loops':loops},open(O+'szene.json','w'),separators=(',',':'))
# Standbild der Startseite: alles in Betrieb, aus denselben Teilen zusammengesetzt
P=json.load(open(R+'pts.json')); acc=np.concatenate([c*al[...,None],al[...,None]],-1)
def drauf(f,x=0,y=0):
    global acc
    H,W=f.shape[:2]; x,y=round(x),round(y); t=acc[y:y+H,x:x+W]; a=f[...,3:]; acc[y:y+H,x:x+W]=np.concatenate([f[...,:3]*a,a],-1)+t*(1-a)
for n in ('boden','zaun','deck','deckf'): drauf(frei(rd(n)))
for n,pos in (('sa',0),('mo1',None),('mo2',None),('mo3',None),('kl-k1',0),('dl',0),('bl',0),('hs',(2.15,-1.25))):
    if pos is None: drauf(frei(rd(n))); continue
    j=json.load(open(R+n+'.json')); d=[P['x'][i]*pos[0]+P['y'][i]*pos[1] if pos else 0 for i in (0,1)]; drauf(frei(rd(n+'_00')),(j['x']+d[0])*Q,(j['y']+d[1])*Q)
wr('s-wst',np.concatenate([np.where(acc[...,3:]>1e-4,acc[...,:3]/np.maximum(acc[...,3:],1e-4),1),acc[...,3:]],-1),84)
S={f:os.path.getsize(O+f)//1024 for f in os.listdir(O) if f.endswith('.webp')}; print(sum(S.values()),'KB',len(S)); print(S)
