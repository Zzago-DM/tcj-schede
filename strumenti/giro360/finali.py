import sys, os, numpy as np
from PIL import Image, ImageFilter
nome=sys.argv[1]; src=f'{nome}/alpha'; fs=sorted(os.listdir(src))
ims=[Image.open(f'{src}/{f}') for f in fs]
box=None
for im in ims:
    a=np.array(im.getchannel('A'))>20; ys,xs=np.where(a)
    b=(xs.min(),ys.min(),xs.max(),ys.max()); box=b if box is None else (min(box[0],b[0]),min(box[1],b[1]),max(box[2],b[2]),max(box[3],b[3]))
pad=8; box=(max(0,box[0]-pad),max(0,box[1]-pad),box[2]+pad,box[3]+pad)
print('box',box)
for H,dirn,q in [(900,'g',78),(560,'p',74)]:
    out=f'{nome}/{dirn}'; os.makedirs(out,exist_ok=True); tot=0
    for f,im in zip(fs,ims):
        c=im.crop(box)
        a=c.getchannel('A').filter(ImageFilter.MinFilter(3))   # bordo più pulito, niente alone azzurro
        c.putalpha(a)
        w=round(c.width*H/c.height); c=c.resize((w,H),Image.LANCZOS)
        p=f'{out}/{f[:-4]}.webp'; c.save(p,'WEBP',quality=q,method=6); tot+=os.path.getsize(p)
    print(dirn, H, 'tot KB', tot//1024, 'size', c.size)
