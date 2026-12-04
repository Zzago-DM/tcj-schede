import numpy as np, subprocess, os
A=np.load('A.npy'); B=np.load('B.npy'); fa,fb=map(float,open('fps.txt').read().split())
V1='/mnt/user-data/uploads/Monster_Hunter_Wilds_20261204160512.webm'
os.makedirs('asonnes/cand',exist_ok=True); lista={}
for k in range(72):
    t2=2.18+k*3.81/72; b=B[int(round(t2*fb))]
    d=np.abs(A-b).mean(axis=(1,2)); ordine=np.argsort(d); scelti=[]
    for j in ordine:
        if all(abs(j-s)>0.4*fa for s in scelti): scelti.append(j)
        if len(scelti)==5: break
    lista[k]=[(round(j/fa,3),round(float(d[j]),2)) for j in scelti]
    for n,j in enumerate(scelti):
        subprocess.run(['ffmpeg','-v','error','-ss',f'{j/fa:.3f}','-i',V1,'-frames:v','1','-vf','crop=1020:1088:760:0','-y',f'asonnes/cand/{k:02d}_{n}.png'])
import json; json.dump(lista,open('cand.json','w'))
print(lista[0], lista[36], lista[60])
