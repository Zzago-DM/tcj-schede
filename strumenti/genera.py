"""Crea index.html di tcj-schede (il sito della sola scheda) a partire da index.html del sito della campagna.
   Toglie le sezioni del mondo, le mappe e l'animazione d'apertura; tiene tutto quello che serve all'Area dello Slayer
   (salvataggio online, gruppo, stiva, aspetto, chat...). Poi aggiunge lo stile e lo script della pagina scheda.
   Tutti i file della scheda restano nel sito della campagna (careless-journey) e la pagina li prende da lì
   (con <base>): qui ci sono solo la pagina, css/scheda.css e js/scheda.js.
   Da rilanciare quando nel sito della campagna cambiano i file della scheda (se ne aggiungono o se ne tolgono):
       python3 strumenti/genera.py   (con la cartella careless-journey accanto a questa)"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
SITO = R.parent / "careless-journey"
s = (SITO / "index.html").read_text(encoding="utf-8")

def via(pattern, flags=re.S):
    global s
    n = len(re.findall(pattern, s, flags))
    assert n >= 1, pattern[:60]
    s = re.sub(pattern, "", s, flags=flags)

s = s.replace("<title>The Careless Journey — Manuale del Mondo</title>", "<title>The Careless Journey — Scheda dello Slayer</title>")
# icone: quelle della scheda (in questo sito), non quelle del sito della campagna (la pagina usa <base> verso careless-journey)
s = re.sub(r'href="icona-(\d+)\.png"', r'href="https://zzago-dm.github.io/tcj-schede/icona-\1.png"', s)
assert "tcj-schede/icona-64.png" in s
# la pagina scheda si riconosce prima di tutto il resto
s = s.replace("<head>\n", "<head>\n<script>window.TCJ_PAGINA_SCHEDA=true;</script>\n", 1)
via(r'<div id="intro">.*?</div>\s*<button id="introSkip"[^>]*>[^<]*</button>\s*</div>\s*')
via(r"<script>/\* nella versione leggera l'animazione d'apertura.*?</script>\s*")
# sezioni del mondo che qui non servono
for f in ["hero", "mondo", "timeline", "mael", "behemoth", "manuale", "calendario", "corone", "npc", "nave"]:   # «incontri» resta: il registro si apre dalla scheda (note private di ogni giocatore)
    via(r'<script src="sezioni/%s\.js\?v=[0-9a-f]+"></script>\s*' % f)
via(r'<link rel="stylesheet" href="css/07-mappa\.css\?v=[0-9a-f]+">\s*<script src="sezioni/mappa\.js\?v=[0-9a-f]+"></script>\s*<script src="js/maelstrom-mappa\.js\?v=[0-9a-f]+"></script>\s*')
via(r'<!-- ===== Viste dettagliate dei continenti.*?\]\)</script>\s*')
via(r'<script src="js/hero-animazione\.js\?v=[0-9a-f]+" id="hero-anim-js"></script>\s*')
via(r'<div class="mae-ov" id="mae-ov".*?(?=<link rel="stylesheet" href="css/15-maestri)')
via(r'<link rel="stylesheet" href="css/15-maestri\.css\?v=[0-9a-f]+" id="mae-css">\s*<script src="js/maestri\.js\?v=[0-9a-f]+" id="mae-js"></script>\s*')
# niente temi del sito, effetti, particelle e aspetti alternativi dell'area: sfondo neutro e pagina leggera
via(r'<script>/\* Stili dei temi del sito:.*?</script>\s*')
for f in [r'css/29-tema-oro-auto\.css', r'css/30-tema-oro\.css', r'css/38-temi-telefono\.css', r'css/33-area-aspetto\.css']:
    via(r'<link rel="stylesheet" href="%s\?v=[0-9a-f]+">\s*' % f)
for f in ['tema-oro', 'particelle-sfondo', 'tema-sito', 'tema-creature', 'tema-arena', 'modulare', 'area-aspetto']:
    via(r'<script src="js/%s\.js\?v=[0-9a-f]+"></script>\s*' % f)
s = s.replace('<meta charset="UTF-8">', '<script>/* pagina scheda: sempre neutra, senza tema del sito né navigazione a moduli */document.documentElement.removeAttribute("data-tema");document.documentElement.classList.remove("tcj-mod");</script>\n<meta charset="UTF-8">', 1)
# niente esplorazione della nave, Stiva Modulare, Reliquie e Viaggi: dalla scheda si apre solo la stiva degli scambi (js/stiva.js)
for f in [r'css/45-nave-esplora\.css', r'css/44-stiva-modulare\.css', r'css/26-viaggi\.css', r'css/23-reliquie\.css']:
    via(r'<link rel="stylesheet" href="%s\?v=[0-9a-f]+">\s*' % f)
for f in ['nave-esplora','stiva-modulare','nave-alloggi','nave-mensa','nave-macchine','nave-ponte','nave-mappe','nave-esterno','nave-stiva','viaggi','reliquie','reliquie-bacheca','nave-reliquie']:
    via(r'<script src="js/%s\.js\?v=[0-9a-f]+"></script>\s*' % f)
via(r'<script src="dati/viaggi\.js\?v=[0-9a-f]+"></script>\s*')
via(r"<script>tcjSoloMaster\('<script src=\"js/master-reliquie\.js\?v=[0-9a-f]+\"><\\/script>'\)</script>\s*")
# niente Zona Master: né la sezione, né il pulsante «Master» con la sua finestra d'accesso, né i suoi programmi
# della Zona Master resta solo quello che serve alla scheda «👑 Master» (Plancia, umanoidi, foto su Telegram)
TIENI = ["04-master-icone", "05-plancia-galleria", "06-master-animazioni", "48-master-telegram", "master-icone", "plancia-galleria",
         "master-animazioni", "master-dati", "master-sessioni", "master-telegram", "master-scontro"]
def tieni_master(m):
    t = m.group(0)
    return t if any(re.search(r'/%s\.(js|css)\?' % re.escape(k), t) for k in TIENI) else ""
s = re.sub(r"<script>tcjSoloMaster\('.*?'\)</script>[ \t]*\n?", tieni_master, s)
# al posto della Zona Master: solo le sezioni della Plancia e del Generatore di umanoidi (nascoste finché non si apre «👑 Master»)
s = re.sub(r'<script>tcjMasterSezione\(\)</script>\s*', """<script>(function(){ if(!TCJ_MASTER || !TCJ_MASTER.html) return;
  var t = document.createElement("div"); t.innerHTML = TCJ_MASTER.html; var h = "";
  ["m-plancia", "m-npcgen"].forEach(function(id){ var e = t.querySelector("#" + id); if(e) h += e.outerHTML; });
  document.write('<div id="ss-master" class="ss-master" hidden><div id="ms" class="ss-ms">' + h + '</div></div>');
})();</script>
""", s, count=1)
via(r'<div class="pwo" id="pwo">.*?(?=<script src="sezioni/sblocco-master)')
via(r'<script src="sezioni/sblocco-master\.js(\?v=[0-9a-f]+)?"></script>\s*')
via(r'<script src="js/master-accesso\.js(\?v=[0-9a-f]+)?"></script>\s*')
via(r'<button class="master-btn" id="mbtn"[^>]*>[^<]*</button>')
# menu in alto: niente sezioni del mondo, solo il ritorno al sito
s = re.sub(r'<ul class="nav-links">.*?</ul>', '<ul class="nav-links"><li><a href="index.html">← Torna al sito completo</a></li></ul>', s, count=1, flags=re.S)
s = s.replace('<a href="#hero" class="nav-logo">', '<a href="index.html" class="nav-logo">', 1)
# i file del sito della campagna: si prendono da lì
# le etichette ?v= dei file del sito completo restano: così, quando cambia un file, il browser scarica subito quello nuovo
# (senza, il sito della scheda poteva tenere per qualche minuto le versioni vecchie). Va rigenerato dopo ogni modifica al sito completo.
# il controllo «c'è una versione nuova del sito» riguarda la pagina principale: qui non serve
s = re.sub(r'var TCJ_VERSIONE="[^"]*";', 'var TCJ_VERSIONE="";', s, count=1)
s = s.replace("<head>\n", '<head>\n<base href="https://zzago-dm.github.io/careless-journey/">\n', 1)
# stile e script propri della pagina scheda (in questa repository), in fondo
QUI = "https://zzago-dm.github.io/tcj-schede/"
import hashlib
def ver(f): return hashlib.md5((R / f).read_bytes()).hexdigest()[:8]   # cambia quando cambia il file: niente versioni vecchie in memoria
s = s.replace("</body>", '<link rel="stylesheet" href="%scss/scheda.css?v=%s">\n<script src="%sjs/scheda.js?v=%s"></script>\n<script src="%sjs/funzioni.js?v=%s"></script>\n<script src="%sjs/aggiunte.js?v=%s"></script>\n</body>' % (QUI, ver("css/scheda.css"), QUI, ver("js/scheda.js"), QUI, ver("js/funzioni.js"), QUI, ver("js/aggiunte.js")), 1)
# controllo delle versioni: la pagina sa qual è la sua versione e, se online ce n'è una nuova, si aggiorna da sola
VERS = hashlib.md5(s.encode("utf-8")).hexdigest()[:10]
s = s.replace("</head>", '<script>window.SS_VER="%s";</script>\n</head>' % VERS, 1)
(R / "versione.json").write_text('{"v":"%s"}\n' % VERS, encoding="utf-8")
(R / "index.html").write_text(s, encoding="utf-8")
print("index.html creata:", len(s), "caratteri")
