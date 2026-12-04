import json, numpy as np, cv2, os
from PIL import Image
cand=json.load(open('cand.json'))
FORZA={k:1 for k in (53,54,55,56,57,58,59,60,61,65)}
# sfondo pulito: dal video col cappuccio (niente sciarpa), dove il personaggio non c'è
st=[];ms=[]
for k in range(72):
    a=np.array(Image.open(f'asonnes2/alpha/{k:02d}.png')); f=np.array(Image.open(f'asonnes/v2/{k:02d}.png').convert('RGB'))
    st.append(f); ms.append(a[...,3]<8)
st=np.stack(st).astype(np.float32); ms=np.stack(ms)
fondo=np.zeros(st.shape[1:],np.float32)
cnt=ms.sum(0)
for c in range(3): fondo[...,c]=np.where(cnt>0,(st[...,c]*ms).sum(0)/np.maximum(cnt,1),0)
Image.fromarray(fondo.clip(0,255).astype(np.uint8)).save('asonnes_fondo.png')
for d in ('asonnes5/g','asonnes5/p'): os.makedirs(d,exist_ok=True)
box=(230,60,820,1050); tg=tp=0
for k in range(72):
    sil=np.array(Image.open(f'asonnes2/alpha/{k:02d}.png'))[...,3]>40
    sil=cv2.dilate(sil.astype(np.uint8),np.ones((13,13),np.uint8)).astype(np.float32); sil=cv2.GaussianBlur(sil,(9,9),0)[...,None]
    d0=cand[str(k)][0][1]; best=None
    for n,(t,d) in enumerate(cand[str(k)]):
        if d>max(3*d0,d0+3.5) and n!=FORZA.get(k): continue
        im=np.array(Image.open(f'asonnes/cand/{k:02d}_{n}.png').convert('RGB')).astype(np.float32)
        out=im*sil+fondo*(1-sil)
        diff=np.abs(out-st[k]).mean(-1)[:600]   # quanto resta di sciarpa sopra il corpo (rispetto al video senza sciarpa, sotto la testa)
        hsv=cv2.cvtColor(out.clip(0,255).astype(np.uint8),cv2.COLOR_RGB2HSV).astype(int)
        viola=((hsv[...,0]>=120)&(hsv[...,0]<=165)&(hsv[...,1]>55)&(hsv[...,2]>50))[100:450].sum()
        sc=float(diff[150:].mean())+d*2+viola/150
        if n==FORZA.get(k): sc=-1
        if best is None or sc<best[0]: best=(sc,n,out)
    out=best[2]
    if 20<=k<=52:   # di schiena: sotto la testa il corpo viene dal video senza sciarpa (il cappuccio lì non si vede)
        yc=np.clip((np.arange(out.shape[0])-235)/30,0,1)[:,None,None].astype(np.float32)
        out=out*(1-yc)+st[k]*yc
    os.makedirs('asonnes5/raw',exist_ok=True); Image.fromarray(out.clip(0,255).astype(np.uint8)).save(f'asonnes5/raw/{k:02d}.png')
    img=Image.fromarray(out.clip(0,255).astype(np.uint8)).crop(box)
    for H,q,dr in ((900,80,'g'),(560,76,'p')):
        r=img.resize((round(img.width*H/img.height),H),Image.LANCZOS); p=f'asonnes5/{dr}/{k:02d}.webp'; r.save(p,'WEBP',quality=q,method=4)
        if dr=='g': tg+=os.path.getsize(p)
        else: tp+=os.path.getsize(p)
print('KB',tg//1024,tp//1024)
