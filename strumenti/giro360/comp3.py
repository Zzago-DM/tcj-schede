import numpy as np, cv2, os, sys, math, json
from PIL import Image
CX, CY, R = 524, 192, 40
cand=json.load(open('cand.json'))
FORZA={k:1 for k in (53,54,55,56,57,58,59,60,61,65)}
def regione(k,H,W):
    th=math.radians(k*5); c=math.cos(th); s=math.sin(th)
    m=np.zeros((H,W),np.uint8)
    if c < -0.2: return None
    cx=int(CX+R*s); a=int(40*abs(c)+26)
    cv2.ellipse(m,(cx,CY),(a,60),0,0,360,1,-1)
    return m.astype(bool), cx, a
def finestra(k, rgb2):
    H,W=rgb2.shape[:2]; r=regione(k,H,W)
    if r is None: return np.zeros((H,W),np.float32)
    reg,cx,a=r
    v=cv2.cvtColor(rgb2,cv2.COLOR_RGB2HSV)[...,2]
    hsv=cv2.cvtColor(rgb2,cv2.COLOR_RGB2HSV).astype(int)
    oro=reg&(hsv[...,0]>=12)&(hsv[...,0]<=30)&(hsv[...,1]>=60)&(v>=95)
    if oro.sum()<150: return np.zeros((H,W),np.float32)   # maschera non visibile: dietro, resta il cappuccio
    m=cv2.dilate(oro.astype(np.uint8),np.ones((7,7),np.uint8))
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((21,21),np.uint8))   # via le punte sottili, resta la maschera
    n,lab,st,_=cv2.connectedComponentsWithStats(m)
    if n<=1: return np.zeros((H,W),np.float32)
    big=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); m=(lab==big).astype(np.uint8)
    cnt,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); h=cv2.convexHull(np.vstack(cnt))
    m=np.zeros_like(m); cv2.fillPoly(m,[h],1)
    ys,xs=np.where(m); x0,x1,y1=xs.min(),xs.max(),ys.max(); mx=(x0+x1)//2; nw=int((x1-x0)*0.42)
    cv2.rectangle(m,(mx-nw,y1-10),(mx+nw,y1+70),1,-1)   # collo (con la sciarpa del primo video)
    m=cv2.dilate(m,np.ones((5,5),np.uint8))
    return cv2.GaussianBlur(m.astype(np.float32),(7,7),0)
def sciarpa(rgb,w):
    hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV).astype(int); h,s,v=hsv[...,0],hsv[...,1],hsv[...,2]
    viola=(h>=120)&(h<=165)&(s>55)&(v>50)
    return float((viola*w).sum())
def fai(k):
    a2=np.array(Image.open(f'asonnes2/alpha/{k:02d}.png')); rgb2=a2[...,:3]
    w=finestra(k,rgb2)
    best=None
    if w.sum()>0:
        ops=[(f'asonnes/cand/{k:02d}_{n}.png',d) for n,(t,d) in enumerate(cand[str(k)])]
        d0=ops[0][1]
        imgs=[(f,d,np.array(Image.open(f).convert('RGB'))) for f,d in ops if d<=max(2.2*d0,d0+1.5)]
        med=np.median(np.stack([x[2] for x in imgs]),axis=0)
        sc=[(sciarpa(im,w)*40+ (np.abs(im.astype(np.float32)-med).mean(-1)*w).sum()/40 + d*30, f, im) for f,d,im in imgs]
        sc.sort(key=lambda x:x[0]); best=sc[0][1]; rgb1=sc[0][2]
        if k in FORZA:   # quelle che Zzago ha visto senza sciarpa davanti
            best=f'asonnes/cand/{k:02d}_{FORZA[k]}.png'; rgb1=np.array(Image.open(best).convert('RGB'))
        out=rgb2.astype(np.float32)*(1-w[...,None])+rgb1.astype(np.float32)*w[...,None]
        rgb2=out.clip(0,255).astype(np.uint8)
        # dove nel primo video c'è lo sfondo (punte della maschera fuori dal cappuccio): trasparente
        hsv=cv2.cvtColor(rgb1,cv2.COLOR_RGB2HSV).astype(int)
        fondo=(hsv[...,0]>=80)&(hsv[...,0]<=105)&(hsv[...,1]>=25)&(hsv[...,1]<=110)&(hsv[...,2]>=60)
        fondo=cv2.morphologyEx(fondo.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)).astype(np.float32)
        al=a2[...,3].astype(np.float32)*(1-cv2.GaussianBlur(fondo*w,(5,5),0))
        return np.dstack([rgb2,al.clip(0,255).astype(np.uint8)]), best
    return np.dstack([rgb2,a2[...,3]]), best
if __name__=='__main__':
    ks=[int(x) for x in sys.argv[1:]] if len(sys.argv)>1 else range(72)
    os.makedirs('asonnes/alpha',exist_ok=True); ims=[]
    for k in ks:
        im,b=fai(k); Image.fromarray(im).save(f'asonnes/alpha/{k:02d}.png'); ims.append(im); print(k,b)
    if len(ks)<=10:
        c=Image.new('RGB',(len(ks)*260,300),(38,30,16))
        for i,im in enumerate(ims):
            p=Image.fromarray(im).crop((394,80,654,380)); c.paste(p,(i*260,0),p)
        c.save('ason3.jpg')
