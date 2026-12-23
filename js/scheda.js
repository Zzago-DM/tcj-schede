/* Sito della sola scheda (tcj-schede: index.html, creata da strumenti/genera.py).
   Usa la stessa Area dello Slayer del sito completo: stessi dati, stesso salvataggio online, quindi le due restano allineate.
   Qui aggiunge:
   - su ogni riquadro ⤢ per ingrandirlo a tutto schermo e – per chiuderlo (resta solo il titolo; si riapre toccandolo);
     i riquadri chiusi si ricordano per ogni personaggio, su questo dispositivo (tcj-ss-chiusi-<personaggio>);
   - toccando il ritratto si apre la vista a 360° del personaggio (quando ci saranno i fotogrammi dei video);
   - nel riquadro dell'arma principale l'arma del personaggio: «A muro» (una foto) o «In 3D»; toccandola si apre grande e si gira. */
(function(){
  if(!window.TCJ_PAGINA_SCHEDA) return;
  /* qui mancano le sezioni del mondo (catalogo, manuale, mappe, Plancia...): le funzioni che all'apertura le costruiscono
     non devono fermare il resto (tra cui la scheda), quindi se non trovano la loro sezione non fanno niente */
  ["buildBeh","mnQuandoVicino","buildTR","loadMN","mlLoad","initMapClicks","buildNpcQtyBtns","plAdd","tcjManuale","htlBuild","wmRoute","wmHoverInit","mlInit","calRender","closepw"].forEach(function(n){
    var f = window[n]; if(typeof f !== "function") return;
    window[n] = function(){ try { return f.apply(this, arguments); } catch(e){} };
  });
  var NOMI = {licenza:"🪪 Licenza dello Slayer",livello:"⭐ Livello e rango",pv:"❤ Punti Vita",malus:"📝 Altri malus e note",stati:"🌀 Stati alterati",
    statistiche:"📊 Statistiche",competenze:"🎯 Competenze",arma1:"⚔ Arma principale",abilita:"✨ Abilità dell'arma",nuclei:"🔮 Nuclei",arma2:"🏹 Arma secondaria",
    equip:"🎒 Equipaggiamento",diario:"📔 Diario della serata",incontri:"🤝 Incontri",stivag:"🧳 Stiva del gruppo",inventario:"📦 Inventario",celle:"💎 Celle",corone:"👑 Corone Aetheriche",note:"📜 Note personali",salvataggi:"☁ Salvataggi"};
  /* armi in 3D (cartella armi3d/) */
  var ARMI3D = {athena:{f:"armi3d/lancia-athena.html",n:"Lancia di Athena"},panlan:{f:"armi3d/spada-panlan.html",n:"Spada di Pan Lan"},asonnes:{f:"armi3d/lame-asonnes.html",n:"Lame a Catena di Asonnes"}};
  /* vista a 360° dei personaggi: personaggi3d/<chiave>/ con i fotogrammi (da aggiungere quando arrivano i video) */
  /* 72 fotogrammi (uno ogni 5°) senza sfondo: g/ grandi (computer), p/ piccoli (telefono) */
  var ARMI_V = "15";   /* da cambiare quando si ritoccano i modelli in armi3d/ o le foto in armi/ */
  /* qualità dell'arma 3D: ferma se «Arma e giro 3D» è spenta (di base in qualità Bassa), con le particelle dell'elemento solo in Alta */
  function qArma(){ var on = window.tcjAnim ? tcjAnim("arma") : true; return !on ? "bassa" : (window.TCJ_QUALITA === "bassa" || window.TCJ_QUALITA === "media" ? "media" : "alta"); }
  var QUI = "https://zzago-dm.github.io/tcj-schede/", GIRO_URL = QUI + "personaggi3d/";
  var GIRO_V = "4";   /* da cambiare ogni volta che si rifanno i fotogrammi: così telefoni e browser non tengono quelli vecchi */
  /* il numero è il verso: nei video Athena gira al contrario degli altri due, così tutti girano come Athena (mouse a destra → senso antiorario) */
  var GIRO3D = { panlan: -1, athena: 1, asonnes: -1 };   /* tutti con lo sfondo del gioco; asonnes col cappuccio disegnato in 3D (strumenti/giro360) */

  /* ---------- chi può vedere cosa ----------
     Master (token salvato sul dispositivo): tutte le schede, come con l'accesso Master del sito.
     Giocatore: la propria scheda (la prima aperta, per sempre) e quelle aperte col codice finché la pagina è aperta;
     le altre spariscono da linguette e menu. */
  var MASTER = false;
  try { MASTER = !!(JSON.parse(localStorage.getItem("tcjgh_master") || "null") || {}).token; } catch(e){}
  if(MASTER){ try { mOpen = true; } catch(e){ window.mOpen = true; } }   /* mOpen è dichiarato con let nel sito: va assegnato così */
  /* La prima scheda aperta su questo dispositivo è «la sua» (tcj-ss-mia): resta aperta per sempre, senza scadenza.
     Le altre schede aperte con il loro codice valgono finché la pagina resta aperta: alla chiusura l'accesso si toglie
     e la volta dopo serve di nuovo il codice. Il Master continua a vedere tutte le schede. */
  var MIA = null; try { MIA = localStorage.getItem("tcj-ss-mia"); } catch(e){}
  function valida(k){ return SC_CHARS.some(function(c){ return c.k === k; }); }
  function scriviAperte(l){ try { localStorage.setItem("tcj-pa-open", JSON.stringify(l)); } catch(e){} }
  function tieniMia(soloMia){
    if(MASTER) return false;
    var l = []; try { l = paOpenList().filter(valida); } catch(e){}
    if(!valida(MIA)){ MIA = l.length ? l[0] : null; if(MIA) try { localStorage.setItem("tcj-ss-mia", MIA); } catch(e){} }
    if(!MIA) return false;
    var n = soloMia ? [MIA] : (l.indexOf(MIA) < 0 ? l.concat([MIA]) : l);
    if(n.join() === l.join()) return false;
    scriviAperte(n); return true;
  }
  if(tieniMia(true)){ try { scBuild(); } catch(e){} }                 /* all'apertura: solo la propria scheda */
  window.addEventListener("pagehide", function(){ tieniMia(true); });   /* alla chiusura: via l'accesso alle altre */
  if(typeof window.paSetOpen === "function"){ var _so = window.paSetOpen; window.paSetOpen = function(k, on){
    if(!on && k === MIA && !MASTER) return;                            /* la propria scheda non si chiude */
    var r = _so.apply(this, arguments); if(on && !MIA) tieniMia(false); return r; }; }
  if(typeof window.paExpire === "function"){ var _ex = window.paExpire; window.paExpire = function(){ var r = _ex.apply(this, arguments); if(tieniMia(false)) r = false; return r; }; }
  function mie(){ try { return paOpenList().filter(valida); } catch(e){ return []; } }
  function permesso(k){ if(MASTER) return true; var m = mie(); return !m.length || m.indexOf(k) >= 0; }   /* nessuna aperta: si sceglie il personaggio per mettere il codice */
  function nascondiAltri(){
    if(MASTER) return;
    document.querySelectorAll('#sc-tabs .sc-tab[data-k]').forEach(function(t){ var ok = permesso(t.getAttribute("data-k")); if(t.hidden === ok) t.hidden = !ok; });
    document.querySelectorAll('.sl-item,.al-door').forEach(function(t){ var m = /\('(\w+)'\)/.exec(t.getAttribute("onclick") || ""); if(m){ var ok = permesso(m[1]); if(t.hidden === ok) t.hidden = !ok; } });
    var tabs = document.getElementById("sc-tabs"); if(tabs){ var una = mie().length === 1; if(tabs.classList.contains("ss-una") !== una) tabs.classList.toggle("ss-una", una); }
    var m = mie(); try { if(m.length && m.indexOf(scCur) < 0 && typeof scSwitch === "function") scSwitch(m[0]); } catch(e){}
    try { var lb = document.getElementById("pa-lockbtn"); if(lb && MIA && scCur === MIA && lb.style.display !== "none") lb.style.display = "none"; } catch(e){}   /* la propria scheda resta sempre aperta */
  }
  ["slPick", "alPick"].forEach(function(f){ var o = window[f]; if(typeof o === "function") window[f] = function(k){ if(!permesso(k)) return; return o.apply(this, arguments); }; });

  function pg(){ try { return scCur; } catch(e){ return "athena"; } }
  function nomePg(){ try { var c = SC_CHARS.filter(function(x){ return x.k === pg(); })[0]; return c ? c.n : ""; } catch(e){ return ""; } }
  function chiusi(){ try { return JSON.parse(localStorage.getItem("tcj-ss-chiusi-" + pg()) || "[]"); } catch(e){ return []; } }
  function telefono(){ return matchMedia("(max-width:760px)").matches; }   /* lì le sezioni sono caselle (js/caselle.js) */
  function salvaChiusi(a){ try { localStorage.setItem("tcj-ss-chiusi-" + pg(), JSON.stringify(a)); } catch(e){} }

  /* ---------- riquadri: barra ⤢ / – ---------- */
  var ov = null, inPrimo = null, grandi = [];
  function barre(){
    document.querySelectorAll("#scheda .sc-wrap [data-pz]").forEach(function(c){
      if(c.querySelector(":scope>.ss-bar")) return;
      var k = c.getAttribute("data-pz");
      var t = document.createElement("div"); t.className = "ss-tit"; t.textContent = NOMI[k] || k; c.insertBefore(t, c.firstChild);
      var b = document.createElement("div"); b.className = "ss-bar";
      b.innerHTML = '<button type="button" data-ss="gr" title="Ingrandisci" aria-label="Ingrandisci il riquadro">⤢</button><button type="button" data-ss="ch" title="Chiudi o riapri" aria-label="Chiudi o riapri il riquadro">–</button>';
      c.appendChild(b);
    });
    applicaChiusi();
  }
  function applicaChiusi(){
    var a = telefono() ? [] : chiusi();
    document.querySelectorAll("#scheda .sc-wrap [data-pz]").forEach(function(c){
      var on = a.indexOf(c.getAttribute("data-pz")) >= 0; c.classList.toggle("ss-chiusa", on);
      var bt = c.querySelector(":scope>.ss-bar [data-ss=ch]"); if(bt) bt.textContent = on ? "+" : "–";
    });
  }
  function chiudiApri(c){
    var k = c.getAttribute("data-pz"), a = chiusi(), i = a.indexOf(k);
    if(i >= 0) a.splice(i, 1); else a.push(k);
    salvaChiusi(a); applicaChiusi();
  }
  /* doppio clic (o doppio tocco) su un riquadro: si apre in grande, come col pulsante ⤢.
     Non scatta su campi, pulsanti e menu, così il doppio clic per selezionare una parola continua a funzionare */
  document.addEventListener("dblclick", function(e){
    var t = e.target; if(!t.closest) return;
    if(t.closest("input,textarea,select,button,a,label,[contenteditable],iframe,.ss-bar,#ss-ov,#ss-3d")) return;
    var c = t.closest("#scheda .sc-wrap > [data-pz]"); if(!c) return;
    e.preventDefault(); try { var sel = getSelection(); if(sel) sel.removeAllRanges(); } catch(er){}
    ingrandisci(c);
  });
  /* ingrandire: il riquadro va in primo piano (#ss-ov). «Arma principale» e «Abilità Arma» si aprono sempre insieme,
     arma a sinistra e abilità a destra; ognuna si chiude da sola col suo ✕ e l'altra resta, al centro (14/12/2026) */
  var COPPIA = ["arma1", "abilita"];
  function uno(c){
    if(!ov){ ov = document.createElement("div"); ov.id = "ss-ov"; document.body.appendChild(ov);
      ov.addEventListener("click", function(e){ if(e.target === ov) rimetti(); }); }
    c.classList.remove("ss-chiusa");
    var seg = document.createComment("riquadro"); c.parentNode.insertBefore(seg, c); c._ssSeg = seg;
    ov.appendChild(c); grandi.push(c);
    document.dispatchEvent(new CustomEvent("ss-grande", { detail: c }));   /* js/funzioni.js aggiunge l'approfondimento */
    var bt = c.querySelector(":scope>.ss-bar [data-ss=gr]"); if(bt){ bt.textContent = "✕"; bt.title = "Chiudi"; }
  }
  function ingrandisci(c){
    if(grandi.indexOf(c) >= 0){ rimettiUno(c); return; }
    if(grandi.length) rimetti();
    var k = c.getAttribute("data-pz");
    if(COPPIA.indexOf(k) >= 0){
      COPPIA.forEach(function(x){ var r = x === k ? c : document.querySelector('#scheda .sc-wrap > [data-pz="' + x + '"]'); if(r) uno(r); });
    } else uno(c);
    inPrimo = grandi[0] || null;
    ov.classList.toggle("doppio", grandi.length > 1); ov.classList.add("on"); document.body.style.overflow = "hidden";
  }
  function rimettiUno(c){
    var i = grandi.indexOf(c); if(i < 0) return;
    document.dispatchEvent(new CustomEvent("ss-piccolo", { detail: c }));
    var seg = c._ssSeg; if(seg && seg.parentNode){ seg.parentNode.insertBefore(c, seg); seg.remove(); } c._ssSeg = null;
    var bt = c.querySelector(":scope>.ss-bar [data-ss=gr]"); if(bt){ bt.textContent = "⤢"; bt.title = "Ingrandisci"; }
    grandi.splice(i, 1); inPrimo = grandi[0] || null;
    if(ov) ov.classList.toggle("doppio", grandi.length > 1);
    if(!grandi.length){ if(ov) ov.classList.remove("on"); document.body.style.overflow = ""; }
    applicaChiusi();
  }
  function rimetti(){ grandi.slice().forEach(rimettiUno); }
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest(".ss-bar button");
    if(b){ var tipo = b.getAttribute("data-ss");
      e.preventDefault(); e.stopPropagation(); var c = b.closest("[data-pz]"); if(tipo === "gr") ingrandisci(c); else chiudiApri(c); return; }
    var ch = e.target.closest && e.target.closest(".sc-card.ss-chiusa");
    if(ch && !inPrimo){ chiudiApri(ch); }
  }, true);
  document.addEventListener("keydown", function(e){ if(e.key === "Escape"){ if(vista && vista.classList.contains("on")) chiudiVista(); else rimetti(); } });

  /* ---------- finestra 3D (personaggio o arma) ---------- */
  var vista = null;
  function apriVista(titolo, corpo, sotto){
    if(!vista){ vista = document.createElement("div"); vista.id = "ss-3d"; document.body.appendChild(vista);
      vista.addEventListener("click", function(e){ if(e.target.closest("[data-ss=x]")) chiudiVista(); if(e.target.closest("[data-ss=foto]")){ chiudiVista(); var f = document.getElementById("pa-portrait-file"); if(f) f.click(); } }); }
    vista.innerHTML = '<div class="ss-3d-top"><b>' + titolo + '</b><button type="button" data-ss="x">✕ Chiudi</button></div><div class="ss-3d-box">' + corpo + '</div><div class="ss-3d-sotto"></div>';
    if(sotto) vista.querySelector(".ss-3d-sotto").appendChild(sotto);
    vista.classList.add("on"); document.body.style.overflow = "hidden";
  }
  /* vista a 360°: si trascina col dito o col mouse, gira piano da sola finché non la si tocca.
     Prima arrivano 18 fotogrammi (uno ogni 20°), poi gli altri: si può già girare mentre caricano. */
  function giro(k, box){
    var verso = GIRO3D[k] || 1;
    var dim = matchMedia("(max-width:760px)").matches ? "p" : "g", N = 72, fot = new Array(N), pronti = 0, ang = 0, auto = window.tcjAnim ? tcjAnim("arma") : true, raf = 0;   /* «Arma e giro 3D» spenta (di base in Bassa): non gira da solo, si gira col dito */
    var img = box.querySelector("img"), car = box.querySelector(".ss-giro-car");
    function url(i){ return GIRO_URL + k + "/" + dim + "/" + ("0" + i).slice(-2) + ".webp?v=" + GIRO_V; }
    function vicino(i){ for(var d = 0; d < N; d++){ var a = fot[(i + d) % N], b = fot[(i - d + N) % N]; if(a && a.ok) return a; if(b && b.ok) return b; } return null; }
    function mostra(){ var i = ((Math.round(ang) % N) + N) % N, f = vicino(i); if(f && img.src !== f.src) img.src = f.src; }
    function carica(i){ if(fot[i]) return; var im = new Image(); fot[i] = im; im.onload = function(){ im.ok = true; pronti++; if(car){ if(pronti >= 18){ car.remove(); car = null; } else car.textContent = "Carico la vista… " + Math.round(pronti / 18 * 100) + "%"; } mostra(); }; im.src = url(i); }
    for(var i = 0; i < N; i += 4) carica(i);
    setTimeout(function(){ for(var j = 0; j < N; j++) carica(j); }, 400);
    function gira(){ if(!box.isConnected){ cancelAnimationFrame(raf); return; } if(auto){ ang += 0.12 * verso; mostra(); } raf = requestAnimationFrame(gira); }
    raf = requestAnimationFrame(gira);
    var x0 = null, a0 = 0;
    box.addEventListener("pointerdown", function(e){ auto = false; x0 = e.clientX; a0 = ang; try { box.setPointerCapture(e.pointerId); } catch(er){} box.classList.add("presa"); });
    box.addEventListener("pointermove", function(e){ if(x0 == null) return; ang = a0 - (e.clientX - x0) / 6 * verso; mostra(); });
    function lascia(){ x0 = null; box.classList.remove("presa"); }
    box.addEventListener("pointerup", lascia); box.addEventListener("pointercancel", lascia);
    box.addEventListener("keydown", function(e){ if(e.key === "ArrowLeft" || e.key === "ArrowRight"){ e.preventDefault(); auto = false; ang += (e.key === "ArrowLeft" ? 2 : -2) * verso; mostra(); } });
    box.focus({ preventScroll: true });
  }
  function chiudiVista(){ if(!vista) return; vista.classList.remove("on"); vista.innerHTML = ""; if(!inPrimo) document.body.style.overflow = ""; }

  /* ritratto → vista a 360° */
  function ritratto(){
    var w = document.querySelector("#scheda .pa-phw"); if(!w || w.querySelector(".ss-360")) return;
    var s = document.createElement("span"); s.className = "ss-360"; s.textContent = "◎ Vista a 360°"; w.appendChild(s); w.classList.add("ss-ha3d");
    /* l'immagine del profilo si cambia sempre da qui (è la stessa del sito); la vista a 360° resta quella del personaggio */
    var fb = document.createElement("button"); fb.type = "button"; fb.className = "ss-foto"; fb.textContent = "📷 Cambia immagine";
    fb.addEventListener("click", function(e){ e.preventDefault(); var f = document.getElementById("pa-portrait-file"); if(f) f.click(); });
    w.parentNode.insertBefore(fb, w.nextSibling);
    w.addEventListener("click", function(e){
      var img = document.getElementById("pa-portrait"), g = GIRO3D[pg()];
      if(!g && (!img || !img.getAttribute("src"))) return;   /* senza ritratto e senza vista a 360° resta il caricamento della foto */
      e.preventDefault(); e.stopPropagation();
      if(g){ apriVista(nomePg() + " · vista a 360°", '<div class="ss-giro" tabindex="0" aria-label="Trascina per far girare il personaggio"><img alt="' + nomePg() + '" draggable="false"><div class="ss-giro-car">Carico la vista…</div></div>');
        vista.querySelector(".ss-3d-sotto").innerHTML = '<p class="ss-giro-aiuto">Trascina a destra o a sinistra per farlo girare · frecce della tastiera</p>'; giro(pg(), vista.querySelector(".ss-giro")); return; }
      var corpo = '<div class="ss-3d-vuoto"><img src="' + img.src + '" alt=""><p>Qui girerà ' + nomePg() + ' a 360°: la vista arriva appena ci sono i video dei personaggi.</p><button type="button" data-ss="foto" class="ss-arma3d" style="width:auto;padding:.45rem 1rem">Cambia ritratto</button></div>';
      apriVista(nomePg() + " · vista a 360°", corpo);
    }, true);
  }

  /* arma principale: dentro il riquadro, sotto nome e categoria (accanto c'è il riquadro delle abilità).
     «A muro» è una foto dell'arma appesa alla parete: il motore 3D (160 KB, e su un computer vecchio 2–3 secondi di blocco) si
     carica solo toccandola, con «In 3D», o in qualità Alta, dove sull'arma si vede l'elemento del nucleo (23/12/2026).
     Le foto stanno in armi/, in tre forme secondo quanto è largo il riquadro: si rifanno con strumenti/foto_armi.js.
     Se il personaggio non ha ancora il modello, il posto resta vuoto. */
  function formaArma(v){ var q = v.clientWidth / Math.max(1, v.clientHeight); return !v.clientWidth ? (telefono() ? "tel" : "pc") : q < 2.3 ? "tel" : q < 4.6 ? "pc" : "largo"; }
  function fotoArma(v, a){
    var img = v.querySelector(".ss-arma-foto"); if(!img) return;
    var u = QUI + "armi/" + a.f.replace(/^.*\/|\.html$/g, "") + "-" + formaArma(v) + ".webp?v=" + ARMI_V; if(img.getAttribute("src") !== u) img.src = u;
  }
  var ossArma = window.ResizeObserver ? new ResizeObserver(function(L){ L.forEach(function(x){ var a = ARMI3D[pg()]; if(a) fotoArma(x.target, a); }); }) : null;
  function arma(){
    /* anche quando il riquadro è ingrandito (sta in #ss-ov): prima i pulsanti «A muro» / «In 3D» lì non facevano niente */
    var c = document.querySelector('#ss-ov [data-pz="arma1"]') || document.querySelector('#scheda [data-pz="arma1"]'); if(!c) return;
    var a = ARMI3D[pg()], v = c.querySelector(".ss-arma-vista");
    if(!a){ if(v) v.remove(); return; }
    var modo = "ripiano"; try { modo = localStorage.getItem("tcj-ss-arma-modo") || "ripiano"; } catch(e){}
    if(v && v.getAttribute("data-k") === pg() && v.getAttribute("data-m") === modo) return;
    if(!v){ v = document.createElement("div"); v.className = "ss-arma-vista"; var dopo = c.querySelector("#sc-wcat") || c.querySelector("#sc-arma"); if(dopo) dopo.parentNode.insertBefore(v, dopo.nextSibling); else c.appendChild(v); }
    v.setAttribute("data-k", pg()); v.setAttribute("data-m", modo); v.classList.toggle("ripiano", modo === "ripiano");
    var muro = modo === "ripiano", foto = muro && qArma() !== "alta";
    v.innerHTML = (foto ? '<img class="ss-arma-foto" alt="' + a.n + ' appesa al muro" loading="lazy" decoding="async">'
        : '<iframe src="' + a.f + '?v=' + ARMI_V + '&q=' + qArma() + '&mini' + (muro ? "&ripiano" : "") + '" title="' + a.n + (muro ? " appesa al muro" : " in 3D") + '" loading="lazy"></iframe>')
      + (muro ? '<button type="button" class="ss-arma-tocca" aria-label="Apri ' + a.n + ' in grande e falla girare"></button>' : '')
      + '<div class="ss-arma-modi" role="group" aria-label="Come mostrare l\'arma"><button type="button" data-m="ripiano" aria-pressed="' + muro + '">🧱 A muro</button><button type="button" data-m="3d" aria-pressed="' + !muro + '">🔄 In 3D</button></div>'
      + '<button type="button" class="ss-arma-gr" title="Ingrandisci" aria-label="Vedi l\'arma più grande">⤢</button>';
    if(foto){ fotoArma(v, a); if(ossArma) ossArma.observe(v); }
    function grande(){ apriVista(a.n, '<iframe src="' + a.f + '?v=' + ARMI_V + '&q=' + qArma() + '" title="' + a.n + ' in 3D"></iframe>'); }
    v.querySelector(".ss-arma-gr").addEventListener("click", grande);
    var t = v.querySelector(".ss-arma-tocca"); if(t) t.addEventListener("click", grande);
    v.querySelector(".ss-arma-modi").addEventListener("click", function(e){ var b = e.target.closest("button"); if(!b) return;
      try { localStorage.setItem("tcj-ss-arma-modo", b.getAttribute("data-m")); } catch(er){} arma(); });
  }


  /* ---------- pulsanti per gli altri siti della campagna, sotto il titolo ---------- */
  /* colori dei pulsanti (12/12/2026), gli stessi dell'entrata del sito della campagna: sito completo oro intenso,
     poi a coppie di Aether opposti: Manuale Radiante + Scheda Oscuro, Traduttore Glaciale + Owlbear Ardente, Bestiario Folgorante + Mappa 3D Terrestre */
  var SITI = [
    ["🏰","Sito completo","https://zzago-dm.github.io/careless-journey/","ss-oro"],
    ["📖","Manuale dello Slayer","https://zzago-dm.github.io/Manuale-Cacciatore/Manuale_dello_slayer.pdf","ss-radiante"],
    ["📜","Scheda dello Slayer","","ss-oscuro ss-qui"],
    ["🗝","Traduttore delle lingue","https://zzago-dm.github.io/tcj-traduttore/","ss-ghiaccio"],
    ["⚔","Tavolo · Owlbear Rodeo","https://www.owlbear.rodeo/room/jrCXLMk2u9Yz/The%20Faint%20Maker","ss-fuoco"],
    ["⚡","Bestiario","https://zzago-dm.github.io/bestiario/","ss-fulmine"],
    ["🗺","Mappa 3D","https://zzago-dm.github.io/mappa_espansa/","ss-terra"]
  ];
  function siti(){
    var sc = document.getElementById("scheda"); if(!sc || sc.dataset.ssPronta) return; sc.dataset.ssPronta = "1";
    /* il quadro del gruppo (PV, turni, cassa) sta in cima, sopra la scheda: si segue lo scontro mentre si gioca */
    var gr = document.getElementById("gruppo"); if(gr) sc.parentNode.insertBefore(gr, sc);
    /* i pulsanti degli altri siti ora sono nella tendina in alto (js/siti-menu.js del sito completo) */
    var sub = document.querySelector("#gruppo .gc-sub"); if(sub) sub.textContent = "Ultimi 4 movimenti";
  }

  /* ---------- stiva: dalla scheda si apre solo la parte degli scambi ----------
     Tonici, piloni, proiettili e nuclei: la stessa stiva del sito (stessi dati, si aggiorna da tutte e due le parti),
     ma senza dispensa, parti di mostro e oggetti vari, che qui non servono. */
  function stivaScambi(){
    if(typeof window.stvApri !== "function" || window.stvApri.__ss) return;
    var orig = window.stvApri;
    window.stvApri = function(){ orig("str");
      var t = document.getElementById("stv-t"); if(t) t.textContent = "Scambi con la stiva";
      var k = document.querySelector(".stv-ov .stv-k"); if(k) k.textContent = "Careless · Stiva Primaria";
      var sub = document.querySelector(".stv-ov .stv-sub"); if(sub) sub.textContent = "Tonici, piloni, proiettili e nuclei: quello che prendete o riponete vale anche per la stiva del sito.";
    };
    window.stvApri.__ss = true;
  }

  /* ---------- riquadro «Stiva del gruppo»: dispensa, tonici, piloni, nuclei e proiettili, con quanti ne restano ----------
     Solo da leggere; «Apri gli scambi» apre la stiva (solo la parte degli scambi). Si aggiorna da solo quando cambia la stiva. */
  function stivaRiquadro(){
    if(!window.STV || document.querySelector('#scheda [data-pz="stivag"]')) return;
    var wr = document.querySelector('#scheda .sc-wrap'); if(!wr) return;
    var c = document.createElement("div"); c.className = "sc-card sc-full"; c.setAttribute("data-pz", "stivag"); c.style.order = "999";
    c.innerHTML = '<div class="sc-lbl">🧳 Stiva del gruppo</div><div class="ss-st-stato" id="ss-st-stato"></div><div id="ss-st-corpo"></div>'
      + '<button type="button" class="ss-arma3d ss-st-apri" onclick="stvApri()">⇄ Apri gli scambi con la stiva</button>';
    wr.appendChild(c);   /* in fondo alla scheda */
    /* ogni riga con la sua figura, la stessa della stiva del sito: boccetta per i tonici, pilone, sfera per i nuclei */
    var riga = function(fig, nome, q, max, tot){ var cl = q <= 0 ? " zero" : (q <= Math.max(2, Math.round(max * 0.1)) ? " poco" : "");
      return '<div class="ss-st-r' + cl + '"><span><em class="ss-st-fig">' + fig + '</em>' + nome + '</span><b>' + q + (tot ? '<small> / ' + tot + '</small>' : '') + '</b></div>'; };
    function disegna(){
      var S = window.STV, D = S.disegno, d = S.doc() || {}, str = d.str || {}, h = "";
      var st = document.getElementById("ss-st-stato"); if(st) st.textContent = (S.messaggio && S.messaggio()) || "";
      var gv = parseInt(d.disp, 10) || 0, tot = (S.capienza && S.capienza(d).tot) || 60;
      h += '<div class="ss-st-viv' + (gv ? "" : " zero") + '">🍞 <b>' + gv + '</b> giorni di viveri <small>(posto per ' + tot + ')</small></div><div class="ss-st-g">';
      S.GRUPPI.forEach(function(g){
        h += '<div class="ss-st-b"><h4>' + g[1] + '</h4>' + S.IT.filter(function(x){ return x.g === g[0]; }).map(function(x){ var q = parseInt(str[x.id], 10) || 0; return riga(D.figura(x, Math.min(q, 8) / 8), x.b, q, S.STIVA_MAX); }).join("") + '</div>';
      });
      h += '<div class="ss-st-b"><h4>Nuclei elementali</h4>' + S.EL.map(function(e){ return riga(D.sfera(e), e.n, parseInt(str[S.nid(e.id)], 10) || 0, 20); }).join("") + '</div>';
      /* proiettili e frecce: una sola scorta, l'elemento si sceglie prima di sparare (massimo 200) */
      var pr = S.q ? S.q("pr") : (parseInt(str.pr, 10) || 0);
      h += '<div class="ss-st-b"><h4>Proiettili e frecce</h4>' + riga('<span class="ss-st-pr" aria-hidden="true">➶</span>', "Scorta comune", pr, 200, 200)
        + '<p class="ss-st-nota">L\'elemento si sceglie prima di sparare.</p></div>';
      h += '</div>';
      var cp = document.getElementById("ss-st-corpo"); if(cp) cp.innerHTML = h;
    }
    try { window.STV.on(disegno = disegna); } catch(e){}
    disegna(); setInterval(disegna, 15000);
    /* la stiva si legge solo mentre qualcuno la guarda: prima contava solo l'Equipaggiamento, quindi qui restavano zeri o numeri
       vecchi (23/12/2026). Da casella chiusa basta una lettura ogni tanto, per il numero dei viveri */
    var letta = 0;
    function guarda(vede){
      var aperta = vede && (!telefono() || c.classList.contains("ss-aperta"));
      STV.guarda("riquadro", aperta); if(vede && !aperta && Date.now() - letta > 60000){ letta = Date.now(); STV.leggi(); }
    }
    if(window.IntersectionObserver){ var vista = false; new IntersectionObserver(function(en){ vista = en[en.length - 1].isIntersecting; guarda(vista); }).observe(c);
      new MutationObserver(function(){ guarda(vista); }).observe(c, { attributes: true, attributeFilter: ["class"] }); }
  }
  var disegno = null;

  /* la scheda si costruisce dopo il caricamento: aspetto che ci siano i riquadri, e rifaccio tutto al cambio di personaggio */
  function pronto(){ nascondiAltri(); siti(); stivaRiquadro(); barre(); ritratto(); arma(); stivaScambi(); }
  var tent = 0, iv = setInterval(function(){ if(document.querySelector("#scheda .sc-wrap [data-pz]")){ clearInterval(iv); pronto(); } else if(++tent > 100) clearInterval(iv); }, 150);
  if(typeof window.scSwitch === "function"){ var orig = window.scSwitch; window.scSwitch = function(k){ var r = orig.apply(this, arguments); setTimeout(function(){ applicaChiusi(); arma(); var st = document.querySelector('#scheda [data-pz="stivag"]'), wr = document.querySelector('#scheda .sc-wrap'); if(st && wr && wr.lastElementChild !== st) wr.appendChild(st); }, 50); return r; }; }
  /* la Modifica area (js/area-modifica.js) sposta i riquadri: rimetto le barre a quelli nuovi */
  new MutationObserver(function(){ nascondiAltri(); if(document.querySelector("#scheda .sc-wrap [data-pz]:not(:has(>.ss-bar))")) barre(); }).observe(document.getElementById("scheda") || document.body, { childList: true, subtree: true });
})();

/* ===== versione nuova del sito della scheda (5/12) =====
   GitHub tiene la pagina in memoria fino a 10 minuti: ogni tanto (e quando si torna sulla pagina) controllo versione.json.
   Se è cambiata: ricarico subito, a meno che qualcuno stia scrivendo, abbia una finestra aperta (Componi, Messaggi, un riquadro
   ingrandito…) o modifiche non ancora salvate online: in quei casi un avviso con «Aggiorna» (23/12/2026). */
(function(){
  if(!window.SS_VER) return;
  var avviso = null, ultimo = 0;
  function scrive(){ var a = document.activeElement; return a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA" || a.isContentEditable); }
  function occupato(){
    if([].some.call(document.querySelectorAll(".tcj-tok-ov,.tcj-conf,.sb-ov,.am-ed2,.ss-ord,#ss-ov,#ss-3d,#msg-panel,.inc-win,.stv-ov,.eq-ov,.cr-ov,.al-ov,.lvup-ov,.gh-ov,.trd-ov,.plp-ov"), function(x){ var c = getComputedStyle(x); return c.display !== "none" && c.visibility !== "hidden" && +c.opacity > 0 && x.getBoundingClientRect().left < innerWidth; })) return true;
    try { return !!(window.ghSync && ghSync.collegato(scCur) && (ghSync.stato(scCur) || {}).dirty); } catch(e){ return false; }
  }
  function nuova(){
    if(!scrive() && !occupato()){ location.reload(); return; }
    if(avviso) return;
    avviso = document.createElement("button"); avviso.type = "button"; avviso.className = "ss-nuova-ver";
    avviso.textContent = "✨ C'è una versione nuova della scheda · Aggiorna";
    avviso.addEventListener("click", function(){ window.TCJ_RICARICO = true; location.reload(); });   /* quello che c'è è già salvato su questo dispositivo: niente domanda del browser */
    document.body.appendChild(avviso);
  }
  function controlla(){
    if(Date.now() - ultimo < 60000) return; ultimo = Date.now();
    fetch("https://zzago-dm.github.io/tcj-schede/versione.json?t=" + Date.now(), { cache: "no-store" })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(j){ if(j && j.v && j.v !== window.SS_VER) nuova(); }).catch(function(){});
  }
  setTimeout(controlla, 15000);
  setInterval(function(){ if(!document.hidden) controlla(); }, 180000);
  document.addEventListener("visibilitychange", function(){ if(!document.hidden) controlla(); });
})();
