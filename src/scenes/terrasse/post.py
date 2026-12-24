# Bilder aufbereiten: python3.13 post.py raw/ ../../../assets/scenes/terrasse/   (danach szene.json in FP.SC.terrasse.pts übernehmen und löschen)
import os; D=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(D+'../solar/post2.py').read(); s=s[:s.index("if 'h' in")].replace("D=os.path.dirname(os.path.abspath(__file__))+'/'","D=os.path.dirname(os.path.abspath(__file__))+'/../solar/'"); exec(s)
T='dn'; M=('hell','dunkel','wpc'); nx=lambda n:up(rd(n)) if n.endswith('_n') else rd(n)
def sprite(n,out,q=84,fr=True): a=nx(n); a=frei(a) if fr else cln(a); c,box[out]=crop(a,2); jobs.append((out,c,q))
jobs+=[('b-d',rd('basis_d'),82),('b-n',nx('basis_n'),80)]; b=rd('basis_d')
for q in ('alt','neu','wiese'): a=rd(q); put(q,a,soft(mask(a,b,.03)),82)
sprite('unterbau','uk',80)
L=[]
for t in T:
    L+=[('%s_%s_%s'%(q,m,t),'%s-%s-%s'%(q,m,t)) for q in ('deck','front','stufe') for m in M]
    L+=[(q+'_'+t,q.replace('_','-')+'-'+t) for q in ('m1','m2','m3','m4','glas_k','glas_g','sicht_k','sicht_g','schirm','laternen','montage','monteur','palette','leut1','leut2')]
    L+=[('lam_%s%d_%s'%(g,k,t),'lam-%s%d-%s'%(g,k,t)) for g in 'kg' for k in ((0,1,2) if t=='d' else (2,))]
list(RD.map(lambda x:sprite(*x),L))
o=rd('li0'); l1=light(rd('li1'),o); jobs.append(('l1',l1,72)); jobs.append(('l2',light(rd('li2'),o),74))
list(RD.map(lambda j:wr(*j),jobs)); pt['o']=[round(v,1) for v in pt['o']]
json.dump({**pt,'box':box},open(O+'szene.json','w'),separators=(',',':')); print(sum(os.path.getsize(O+j[0]+'.webp') for j in jobs)//1024,'KB',len(jobs)); print({n:os.path.getsize(O+n+'.webp')//1024 for n,_,_ in jobs})
