# Schlüssel in 60 Stellungen nach raw2/k_*.png (eigene, nähere Kamera). Aufruf wie batch.py
import os; P=os.path.dirname(os.path.abspath(__file__))+'/'
exec(open(P+'extrascene.py').read()); show('sattel',0,base=False); day(.55); xs('schluessel'); KEY.location=(0,0,1.6); KEY.scale=(1.25,)*3; cam.ortho_scale=6; TG=Vector((0,0,1.6)); CO.location=TG+d*60
for i in range(60): KEY.rotation_euler=(0,0,math.radians(45+i*6)); shot(P+'raw2/k_%02d.png'%i,900,72)
print('DONE')
