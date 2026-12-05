import numpy as np, cv2, os, sys
from PIL import Image
ks=[int(x) for x in sys.argv[1:]] or range(72)
os.makedirs('asonnes6/raw',exist_ok=True)
pz=np.array(Image.open('asonnes5/raw/00.png').convert('L')).astype(np.float32)[600:840,440:600]
hp=pz-cv2.GaussianBlur(pz,(0,0),3)
GRANA=np.tile(hp,(1088//hp.shape[0]+1,1020//hp.shape[1]+1))[:1088,:1020]
LREF=None
_c=np.array(Image.open('cappuccio/00.png')).astype(np.float32); _m=_c[...,3]>200
LREF=float(np.median((_c[...,:3]@np.array([0.299,0.587,0.114],np.float32))[_m]))
print('LREF',LREF)
for k in ks:
    base=np.array(Image.open(f'asonnes5/raw/{k:02d}.png').convert('RGB')).astype(np.float32)
    c=np.array(Image.open(f'cappuccio/{k:02d}.png')).astype(np.float32)
    a=c[...,3:]/255
    # il pelo del colletto resta davanti alla parte bassa del cappuccio
    hsv=cv2.cvtColor(base.astype(np.uint8),cv2.COLOR_RGB2HSV).astype(int)
    pelo=((hsv[...,2]>115)&(hsv[...,1]<120)&(hsv[...,1]>=38)&((hsv[...,0]<=25)|(hsv[...,0]>=160))).astype(np.uint8)
    pelo=cv2.morphologyEx(pelo,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)).astype(np.float32)
    pelo[:215]=0
    # il viso (pelle) resta sempre davanti al cappuccio: dove la testa è girata e il cappuccio finirebbe sulla guancia
    h,sa,v=hsv[...,0],hsv[...,1],hsv[...,2]
    pelle=(((h<=25)|(h>=165))&(sa>=35)&(sa<=170)&(v>=85)).astype(np.uint8); pelle[240:]=0; pelle[:120]=0
    pelle=cv2.morphologyEx(pelle,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); pelle=cv2.morphologyEx(pelle,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
    pelo=np.maximum(pelo,pelle.astype(np.float32))
    pelo=cv2.GaussianBlur(pelo,(5,5),0)[...,None]
    a=a*(1-pelo)
    # colore e trama del cappotto: il cappuccio diventa grigio scuro come l'outfit, con la stessa grana
    rgb=c[...,:3]; L=rgb@np.array([0.299,0.587,0.114],np.float32)
    tono=np.array([66,62,63],np.float32)
    nuovo=tono[None,None,:]*(L/LREF)[...,None]
    hsvc=cv2.cvtColor(rgb.clip(0,255).astype(np.uint8),cv2.COLOR_RGB2HSV).astype(np.float32)
    viola=((hsvc[...,0]>=115)&(hsvc[...,0]<=160)&(hsvc[...,1]>70)&(L>40)).astype(np.float32)[...,None]   # bordo: un'ombra di viola, come gli inserti del vestito
    nuovo=nuovo*(1-viola*0.45)+rgb*0.75*(viola*0.45)
    nuovo=nuovo+GRANA[...,None]*0.75
    out=base*(1-a)+nuovo*a
    Image.fromarray(out.clip(0,255).astype(np.uint8)).save(f'asonnes6/raw/{k:02d}.png')
print('ok')
