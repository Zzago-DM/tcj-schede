import base64, os, sys
from playwright.sync_api import sync_playwright
NM='/home/claude/prova/arma3d/node_modules/three/'
ks=[int(x) for x in sys.argv[1:]] or range(72)
os.makedirs('cappuccio',exist_ok=True)
def via(r):
    u=r.request.url
    if u.startswith('http://loc/'): return r.fulfill(path='/home/claude/giro/cappuccio.html')
    if 'three@0.160.0/' in u: return r.fulfill(path=NM+u.split('three@0.160.0/')[1],content_type='application/javascript')
    r.abort()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1020,'height':1088}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',via); pg.goto('http://loc/'); pg.wait_for_function('window.pronto',timeout=20000)
    for k in ks:
        d=pg.evaluate(f'disegna({k})'); open(f'cappuccio/{k:02d}.png','wb').write(base64.b64decode(d.split(',')[1]))
    print('ok',errs)
    b.close()
