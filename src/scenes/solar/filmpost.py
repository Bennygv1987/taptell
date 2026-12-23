# Filmbilder farblich abstimmen und freigestellt als WebP ablegen, den Himmel zeichnet der Browser (landing/immersive.js): python3 filmpost.py <png-ordner> <ziel> <q|h> <anzahl> [qualität]
import numpy as np, subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
R,O,K,N=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]); Q=sys.argv[5] if len(sys.argv)>5 else '62'; os.makedirs(O,exist_ok=True)
W,H=(1600,900) if K=='q' else (810,1440)
hx=lambda s:np.array([int(s[i:i+2],16) for i in (1,3,5)],np.float32)/255
sm=lambda x:(lambda u:u*u*(3-2*u))(min(1,max(0,x)))
def one(i):
    t=i/(N-1); a=sm((t-.10)/.26); b=sm((t-.43)/.14)
    raw=subprocess.run(['ffmpeg','-loglevel','error','-i','%s/%03d.png'%(R,i),'-f','rawvideo','-pix_fmt','rgba','-'],capture_output=True,check=True).stdout
    im=np.frombuffer(raw,np.uint8).reshape(H,W,4).astype(np.float32)/255; c,al=im[...,:3],im[...,3:]
    s=.32*(1-b)+.12*b; c=c*(1-s)+(c*c*(3-2*c))*s; g=c.mean(-1,keepdims=True); c=np.clip(g+(c-g)*(1.08+.06*(1-b)),0,1); c=c**(1-.10*b)
    if t<.36: c=c*(1-.10*(1-a))+hx('#ff9d62')*.10*(1-a)*c*1.4
    al=np.where(al<.012,0,al); o=np.concatenate([np.where(al>0,np.clip(c,0,1),0),al],-1)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','%dx%d'%(W,H),'-i','-','-c:v','libwebp','-quality',Q if i else '78','-compression_level','6','-preset','picture',O+'/%s%03d.webp'%(K,i)],input=(o*255+.5).astype(np.uint8).tobytes(),check=True)
IDX=[i for i in range(N) if os.path.exists('%s/%03d.png'%(R,i))]
with ThreadPoolExecutor(5) as ex: list(ex.map(one,IDX))
print(len(IDX),'Bilder',sum(os.path.getsize(O+'/'+f) for f in os.listdir(O))//1024,'KB')
