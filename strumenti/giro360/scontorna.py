import sys, os, numpy as np
from rembg import remove, new_session
from PIL import Image
nome=sys.argv[1]; s=new_session('isnet-general-use')
src=f'{nome}/full'; dst=f'{nome}/alpha'; os.makedirs(dst, exist_ok=True)
for f in sorted(os.listdir(src)):
    if os.path.exists(f'{dst}/{f}'): continue
    remove(Image.open(f'{src}/{f}'), session=s, post_process_mask=True).save(f'{dst}/{f}')
print('ok')
