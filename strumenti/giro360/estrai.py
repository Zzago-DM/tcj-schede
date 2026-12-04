import sys, subprocess, os
vid, nome, t0, per, x0, x1 = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6])
d=f'{nome}/full'; os.makedirs(d, exist_ok=True)
for k in range(72):
    t=t0+k*per/72
    subprocess.run(['ffmpeg','-v','error','-ss',f'{t:.3f}','-i',vid,'-frames:v','1','-vf',f'crop={x1-x0}:1088:{x0}:0','-y',f'{d}/{k:02d}.png'])
print('ok', len(os.listdir(d)))
