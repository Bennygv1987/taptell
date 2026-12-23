# Gerenderte Bilder aufbereiten: Ebenen freistellen, Licht als Differenz, WebP in zwei Größen
import numpy as np, subprocess, json, os, sys
from concurrent.futures import ThreadPoolExecutor
R,O=sys.argv[1],sys.argv[2]; W,H=1200,984; os.makedirs(O,exist_ok=True)
def rd(n):
    b=subprocess.run(['ffmpeg','-loglevel','error','-i',R+n+'.png','-f','rawvideo','-pix_fmt','rgba','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.uint8).reshape(H,W,4).astype(np.float32)/255
def wr(n,a,q,w=None):
    h_,w_=a.shape[:2]; vf=[] if not w else ['-vf','scale=%d:-2:flags=lanczos'%w]
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','%dx%d'%(w_,h_),'-i','-']+vf+['-c:v','libwebp','-quality',str(q),'-compression_level','6','-preset','picture',O+n+'.webp'],input=(np.clip(a,0,1)*255+.5).astype(np.uint8).tobytes(),check=True)
def blur(m,r):
    k=np.exp(-np.arange(-2*r,2*r+1)**2/(2*(r/1.5)**2)); k/=k.sum()
    for ax in (0,1): m=np.apply_along_axis(lambda v:np.convolve(v,k,'same'),ax,m)
    return m
def light(on,off):
    d=np.clip(on[...,:3]-off[...,:3],0,1)*off[...,3:]; d=np.where(d.max(-1,keepdims=True)<.012,0,d); a=d.max(-1,keepdims=True); return np.concatenate([d/np.maximum(a,1e-4),a],-1)
def crop(a,p=6):
    ys,xs=np.where(a[...,3]>.01); x0,x1,y0,y1=max(0,xs.min()-p),min(W,xs.max()+p),max(0,ys.min()-p),min(H,ys.max()+p); return a[y0:y1,x0:x1],[int(x0),int(y0),int(x1-x0),int(y1-y0)]
def over(b,t,box=None,add=False):
    b=b.copy(); x,y,w,h=box or [0,0,W,H]; s=b[y:y+h,x:x+w]; a=t[...,3:]
    if add: s[...,:3]=np.clip(s[...,:3]+t[...,:3]*a,0,1)
    else:
        oa=a+s[...,3:]*(1-a); s[...,:3]=(t[...,:3]*a+s[...,:3]*s[...,3:]*(1-a))/np.maximum(oa,1e-4); s[...,3:]=oa
    return b
up=lambda a:np.concatenate([np.clip(a[...,:3],0,1)**.86*1.08,a[...,3:]],-1) # Nacht etwas aufhellen, sonst zu dunkel für Handys im Freien
K=('sattel','pult','flach'); box={}; pt=json.load(open(R+'pts.json'))
def patch(on,off):
    d=np.abs(on[...,:3]-off[...,:3]).max(-1); bx,by=pt['bat']; m=np.zeros((H,W),np.float32); x0,x1,y0,y1=int(bx-75),int(bx+75),int(by-215),int(by+115); m[y0:y1,x0:x1]=(d[y0:y1,x0:x1]>.02)
    m=np.clip(blur(m,4)*1.7-.1,0,1); o=on.copy(); o[...,3]=m*on[...,3]; return crop(o,2)
bd,box['bd']=patch(rd('bd1'),rd('bd0')); bn,box['bn']=patch(up(rd('bn1')),up(rd('bn0'))); cln=lambda a:np.concatenate([a[...,:3],np.clip((a[...,3:]-.05)/.95,0,1)],-1); cd,box['cd']=crop(cln(rd('cd'))); cnf=up(cln(rd('cn'))); cn,box['cn']=crop(cnf)
cl=light(rd('cl1'),rd('cl0')); cl[...,3]*=(cnf[...,3]<.85); cl[...,3]*=(cl[...,3]>.02); clc,box['cl']=crop(cl)
jobs=[('bd',bd,86),('bn',bn,86),('cd',cd,86),('cn',cn,86),('cl',clc,78)]
for n in ('w1','w2'): c,_=crop(rd(n)); jobs.append((n,c,80,460))
ls={}
for k in K:
    off=rd('n_%s_12'%k)
    for i in range(3): L=light(rd('l_%s_%d'%(k,i)),off); jobs.append(('l-%s-%d'%(k,i),L,72)); ls[k,i]=L
n=over(up(rd('n_sattel_12')),bn,box['bn'])
for i in range(3): n=over(n,ls['sattel',i],add=True)
c=over(over(n,cn,box['cn']),clc,box['cl'],True)
jobs+=[('s-start',over(over(rd('d_sattel_17'),bd,box['bd']),cd,box['cd']),78,1000),('s-roof',rd('d_sattel_00'),78,900),('s-use',rd('d_sattel_11'),78,900),('s-batt',n,78,900),('s-car',c,78,900),('s-night',c,78,900)]
def hi(a): k,m=a; x=rd('d_%s_%02d'%(k,m)); wr('d-%s-%02d'%(k,m),x,79); wr('ld-%s-%02d'%(k,m),x,68,600)
def ni(a): k,m=a; wr('n-%s-%02d'%(k,m),up(rd('n_%s_%02d'%(k,m))),76)
with ThreadPoolExecutor(8) as ex:
    list(ex.map(lambda j:wr(*j),jobs)); list(ex.map(hi,[(k,m) for k in K for m in range(21)])); list(ex.map(ni,[(k,m) for k in K for m in range(5,21)]))
r=lambda p:[round(p[0]),round(p[1])]; m=lambda a,b:[round(a[0]-b[0]),round(a[1]-b[1])]
flow={k:[r(pt['roof'][k][4 if k=='flach' else 6]),r(pt['eave'][k]),r(pt['bat'])] for k in K}; flow['wb']=[r(pt['bat0']),r(pt['wallb']),r(pt['wall']),r(pt['wb'])]
a,b,c1,c2=[r(pt[k]) for k in ('wb','port','cg1','cg2')]
js={'box':box,'move':m(pt['car0'],pt['car1']),'flow':flow,'cable':'M%d %dC%d %d %d %d %d %d'%(*a,a[0]+6,c1[1]+16,b[0]-34,c2[1]+26,*b)}
json.dump(js,open(O+'szene.json','w'),separators=(',',':')); print(json.dumps(js)); 
for p in ('d-','ld-sattel','n-','l-','s-','b','c'): fs=[os.path.getsize(O+f) for f in os.listdir(O) if f.startswith(p)]; print(p,len(fs),sum(fs)//1024,'KB, im Schnitt',sum(fs)//len(fs)//1024)
