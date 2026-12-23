/* Sito della scheda — funzioni in più rispetto all'Area dello Slayer del sito completo.
   - Barra degli strumenti in alto (resta visibile scorrendo): ⚔ Combattimento, ✥ Componi, 🎲 Dadi.
   - ⚔ Modalità combattimento: resta quasi tutta la scheda (anche Benny e Ispirazioni); tolti note, diario, incontri e le monete del gruppo; prima restavano solo vita, stati, armi, abilità, nuclei, equipaggiamento e il quadro del gruppo.
   - ✥ Componi: da computer una copia della scheda in cui si spostano e ridimensionano i riquadri (js/area-modifica.js del
     sito completo), da telefono l'ordine delle caselle (js/caselle.js). Va online se il token è collegato.
   - Riquadri in profondità: ingrandendo (⤢) Statistiche, Competenze e Punti Vita compare una parte in più.
   - Tiri integrati: 🎲 accanto a statistiche e competenze (d20 + modificatore), dadi scritti nelle abilità cliccabili
     (es. «1D8»), vassoio con d4…d100. Il risultato compare in basso e finisce nel diario.
   - 📔 Diario della serata: tiri, vita persa e recuperata, appunti scritti a mano. Su questo dispositivo (tcj-ss-diario-<pg>).
   - Telefono: la scheda è divisa in pagine (Lotta, Personaggio, Zaino, Diario, Gruppo) con una barra in basso;
     si passa da una all'altra anche scorrendo col dito. In ogni pagina le sezioni sono caselle che si aprono (js/caselle.js). */
(function(){
  if(!window.TCJ_PAGINA_SCHEDA) return;
  var $ = function(id){ return document.getElementById(id); };
  function pg(){ try { return scCur; } catch(e){ return ""; } }
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function suono(n){ try { if(typeof sfxPlay === "function") sfxPlay(n); } catch(e){} }
  function leggi(k, def){ try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? def : v; } catch(e){ return def; } }
  function scrivi(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function wrap(){ return document.querySelector("#scheda .sc-wrap:not(.am-clone)"); }
  function card(k){ var w = wrap(); return w ? w.querySelector('[data-pz="' + k + '"]') : null; }
  function telefono(){ return matchMedia("(max-width:760px)").matches; }

  /* ---------- quali riquadri stanno in quale pagina (telefono) e in combattimento ---------- */
  var PAGINE = [
    ["lotta", "⚔", "Lotta", ["pv","stati","malus","arma1","abilita","nuclei","arma2","equip"]],
    ["pg", "📊", "Personaggio", ["licenza","livello","statistiche","competenze","celle","corone"]],
    ["zaino", "🎒", "Zaino", ["inventario","stivag","salvataggi"]],
    ["diario", "📔", "Diario", ["diario","note","incontri"]],
    ["gruppo", "👥", "Gruppo", []]
  ];
  /* in combattimento (16/12) resta quasi tutta la scheda, Benny e Ispirazioni compresi: spariscono solo note, diario e incontri
     (e, nel quadro del Gruppo, le monete del gruppo) */
  var FUORI_LOTTA = ["note", "diario", "incontri"];
  function segnaPagine(){
    var w = wrap(); if(!w) return;
    w.querySelectorAll(":scope > [data-pz]").forEach(function(c){
      var k = c.getAttribute("data-pz"), p = "pg";
      PAGINE.forEach(function(x){ if(x[3].indexOf(k) >= 0) p = x[0]; });
      if(c.getAttribute("data-pag") !== p) c.setAttribute("data-pag", p);
      var l = FUORI_LOTTA.indexOf(k) >= 0 ? "0" : "1"; if(c.getAttribute("data-lotta") !== l) c.setAttribute("data-lotta", l);
    });
    if(telefono()) return;   /* sul telefono l'ordine lo mettono le caselle (js/caselle.js) */
    /* da computer i riquadri nuovi di questo sito restano in fondo, dopo quelli che si possono disporre */
    var d = card("diario"); if(d && d.style.order !== "998") d.style.order = "998";
    var s = card("stivag"); if(s && s.style.order !== "999") s.style.order = "999";
  }

  /* ================= barra degli strumenti ================= */
  var barra = null;
  function creaBarra(){
    if(barra || !$("scheda")) return;
    barra = document.createElement("div"); barra.className = "ss-tools"; barra.setAttribute("role", "toolbar"); barra.setAttribute("aria-label", "Strumenti della scheda");
    barra.innerHTML = '<button type="button" data-t="lotta" aria-pressed="false"><span aria-hidden="true">⚔</span> Combattimento</button>'
      + '<button type="button" data-t="componi" aria-pressed="false"><span aria-hidden="true">✥</span> Componi</button>'
      + '<button type="button" data-t="dadi" aria-pressed="false"><span aria-hidden="true">🎲</span> Dadi</button>'
      + '<div class="ss-vassoio" hidden>' + [4,6,8,10,12,20,100].map(function(f){ return '<button type="button" data-d="' + f + '">d' + f + '</button>'; }).join("")
      + '<label class="ss-vmod">+<input type="text" inputmode="numeric" maxlength="3" placeholder="0" aria-label="Modificatore da aggiungere"></label></div>';
    var gr = $("gruppo"), sc = $("scheda"), prima = gr && gr.parentNode === sc.parentNode ? gr : sc;
    prima.parentNode.insertBefore(barra, prima);
    barra.addEventListener("click", function(e){
      var b = e.target.closest("button"); if(!b) return;
      var t = b.getAttribute("data-t"), d = b.getAttribute("data-d");
      if(t === "lotta") lotta(!document.documentElement.classList.contains("ss-lotta"));
      else if(t === "componi") componi();
      else if(t === "dadi"){ var v = barra.querySelector(".ss-vassoio"); v.hidden = !v.hidden; b.setAttribute("aria-pressed", String(!v.hidden)); }
      else if(d){ var m = parseInt(barra.querySelector(".ss-vmod input").value, 10) || 0; tira("d" + d, 1, +d, m); }
    });
    lotta(leggi("tcj-ss-lotta", false), true);
  }
  function premi(t, on){ var b = barra && barra.querySelector('[data-t="' + t + '"]'); if(b) b.setAttribute("aria-pressed", String(on)); }

  /* ================= ⚔ modalità combattimento ================= */
  function lotta(on, silenzio){
    document.documentElement.classList.toggle("ss-lotta", on); premi("lotta", on); scrivi("tcj-ss-lotta", on);
    if(!silenzio){ suono(on ? "clang" : "off"); var g = $("gruppo"); if(on && g) g.scrollIntoView({ behavior: "smooth", block: "start" }); }
  }

  /* ================= ✥ scheda componibile ================= */
  /* da computer si sistema una copia della scheda, da telefono l'ordine delle caselle: decide amRidimensiona (js/area-modifica.js) */
  function componi(){
    if(typeof window.amRidimensiona !== "function") return;
    if(!telefono()) lotta(false, true); amRidimensiona(); premi("componi", !!document.querySelector(".am-ed2,.ss-ord"));
  }

  /* ================= 🎲 tiri ================= */
  function d(f){ var a = new Uint32Array(1); crypto.getRandomValues(a); return 1 + (a[0] % f); }
  function numMod(s){ var m = /([+\-−])?\s*(\d+)/.exec(String(s || "")); if(!m) return null; return (m[1] === "-" || m[1] === "−" ? -1 : 1) * parseInt(m[2], 10); }
  function segno(n){ return (n < 0 ? "−" : "+") + Math.abs(n); }
  var esito = null, esitoT = null;
  /* il riquadro col risultato + quadro del gruppo (e da lì il bot di Telegram) */
  function mostra(nome, formula, riga, tot, extra, crit, dettaglio){
    if(!esito){ esito = document.createElement("div"); esito.className = "ss-esito"; esito.setAttribute("role", "status"); esito.setAttribute("aria-live", "polite"); document.body.appendChild(esito);
      esito.addEventListener("click", function(){ esito.classList.remove("on"); }); }
    esito.className = "ss-esito on " + (crit || "");
    esito.innerHTML = '<div class="ss-es-n">' + esc(nome) + ' <small>' + esc(formula) + '</small></div><div class="ss-es-r"><span class="ss-es-d">' + esc(riga) + '</span><b>' + esc(tot) + '</b></div>' + (extra || "");
    void esito.offsetWidth; esito.classList.add("lancio");
    clearTimeout(esitoT); esitoT = setTimeout(function(){ esito.classList.remove("on", "lancio"); }, extra && extra.length > 80 ? 11000 : 7000);
    suono("dice");
    try { if(typeof window.grTiro === "function") window.grTiro(pg(), nome, tot, formula, crit === "su" || crit === "giu" ? crit : "", dettaglio); } catch(e){}   /* nel quadro del gruppo, sotto il personaggio */
  }
  window.ssMostraTiro = function(nome, formula, riga, tot, extra, crit, dettaglio, notaTxt){ mostra(nome, formula, riga, tot, extra, crit, dettaglio); nota("tiro", notaTxt || (nome + ": " + tot + " (" + formula + ")")); };
  function tira(nome, n, f, mod){
    var dadi = [], tot = 0; for(var i = 0; i < n; i++){ var x = d(f); dadi.push(x); tot += x; }
    tot += mod || 0;
    var crit = n === 1 && f === 20 ? (dadi[0] === 20 ? "su" : dadi[0] === 1 ? "giu" : "") : "";
    if(!esito){ esito = document.createElement("div"); esito.className = "ss-esito"; esito.setAttribute("role", "status"); esito.setAttribute("aria-live", "polite"); document.body.appendChild(esito);
      esito.addEventListener("click", function(){ esito.classList.remove("on"); }); }
    var formula = n + "d" + f + (mod ? " " + segno(mod) : "");
    mostra(nome, formula, dadi.join(" + ") + (mod ? " " + segno(mod) : ""), tot,
      crit === "su" ? '<div class="ss-es-c">20 naturale!</div>' : crit === "giu" ? '<div class="ss-es-c">1 naturale…</div>' : "", crit,
      n > 1 || mod ? dadi.join(" + ") + (mod ? " " + segno(mod) : "") : "");
    nota("tiro", nome + ": " + tot + " (" + formula + (n > 1 || mod ? " → " + dadi.join("+") + (mod ? segno(mod) : "") : "") + ")" + (crit === "su" ? " · 20 naturale" : crit === "giu" ? " · 1 naturale" : ""));
    return tot;
  }
  /* statistiche e competenze: leggo i valori dalla scheda */
  function statistiche(){
    return [].slice.call(document.querySelectorAll("#scheda .sc-stat-item, #ss-ov .sc-stat-item")).map(function(it){
      var v = it.querySelector(".sc-stat-val"), m = it.querySelector(".sc-stat-mod"), k = v ? v.id.replace("scv-", "") : "";
      var mod = numMod(m && m.value); if(mod == null){ var val = parseInt(v && v.value, 10); mod = isNaN(val) ? 0 : Math.floor((val - 10) / 2); }
      return { k: k, n: (it.querySelector(".sc-stat-name") || {}).textContent || k, v: v ? (v.value || "10") : "10", mod: mod, el: it };
    });
  }
  function competenze(){
    return [].slice.call(document.querySelectorAll("#sc-comps-grid .sc-comp-row")).map(function(r){
      var sp = r.querySelectorAll(":scope > span"), inp = r.querySelector("input[id^=scmod-]"), dot = r.querySelector(".sc-dot");
      return { n: sp[1] ? sp[1].textContent : "", s: sp[2] ? sp[2].textContent.trim() : "", mod: numMod(inp && inp.value) || 0, comp: dot ? !dot.classList.contains("off") : false, el: r };
    });
  }
  function pulsantiTiro(){
    document.querySelectorAll("#scheda .sc-stat-item").forEach(function(it){
      if(it.querySelector(".ss-d20")) return;
      var b = document.createElement("button"); b.type = "button"; b.className = "ss-d20"; b.title = "Tira il d20 con il modificatore"; b.textContent = "🎲";
      b.setAttribute("aria-label", "Tira " + ((it.querySelector(".sc-stat-name") || {}).textContent || ""));
      it.insertBefore(b, it.firstChild);
    });
    document.querySelectorAll("#sc-comps-grid .sc-comp-row").forEach(function(r){
      if(r.querySelector(".ss-d20")) return;
      var b = document.createElement("button"); b.type = "button"; b.className = "ss-d20"; b.title = "Tira il d20 con il modificatore"; b.textContent = "🎲";
      var sp = r.querySelectorAll(":scope > span"); b.setAttribute("aria-label", "Tira " + (sp[1] ? sp[1].textContent : ""));
      var inp = r.querySelector("input[id^=scmod-]"); r.insertBefore(b, inp || null);
    });
  }
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest(".ss-d20"); if(b){
      e.preventDefault();
      var it = b.closest(".sc-stat-item"), r = b.closest(".sc-comp-row");
      if(it){ var s = statistiche().filter(function(x){ return x.el === it; })[0] || statistiche().filter(function(x){ return x.k === b.getAttribute("data-k"); })[0]; if(s) tira("Prova di " + s.n, 1, 20, s.mod); }
      else if(r){ var c = competenze().filter(function(x){ return x.el === r; })[0]; if(c) tira(c.n, 1, 20, c.mod); }
      else if(b.getAttribute("data-k")){ var s2 = statistiche().filter(function(x){ return x.k === b.getAttribute("data-k"); })[0]; if(s2) tira("Prova di " + s2.n, 1, 20, s2.mod); }
      else if(b.getAttribute("data-c")){ var c2 = competenze().filter(function(x){ return x.n === b.getAttribute("data-c"); })[0]; if(c2) tira(c2.n, 1, 20, c2.mod); }
      return;
    }
    var t = e.target.closest && e.target.closest(".ss-dado"); if(t){
      e.preventDefault(); var m = /(\d*)\s*[dD]\s*(\d+)\s*(?:([+\-−])\s*(\d+))?/.exec(t.textContent);
      if(m){ var mod = m[4] ? (m[3] === "+" ? 1 : -1) * parseInt(m[4], 10) : 0; var ctx = t.closest(".sc-wab, li, p, div"); tira((ctx && ctx.querySelector("b,strong") ? ctx.querySelector("b,strong").textContent : "Tiro") , parseInt(m[1] || "1", 10), parseInt(m[2], 10), mod); }
    }
  });
  /* «1D8», «2d6 + 3»… scritti nelle abilità diventano cliccabili */
  var RE_DADI = /\b(\d{0,2}[dD](?:4|6|8|10|12|20|100)(?:\s*[+\-−]\s*\d+)?)\b/g;
  function dadiNelTesto(box){
    if(!box || box.querySelector(".ss-dado") && box._ssH === box.textContent) return;
    var tw = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, null), nodi = [], n;
    while((n = tw.nextNode())){ if(RE_DADI.test(n.nodeValue) && !n.parentNode.closest(".ss-dado,button,textarea,input")) nodi.push(n); RE_DADI.lastIndex = 0; }
    nodi.forEach(function(t){
      var f = document.createDocumentFragment(), s = t.nodeValue, last = 0, m;
      RE_DADI.lastIndex = 0;
      while((m = RE_DADI.exec(s))){ f.appendChild(document.createTextNode(s.slice(last, m.index))); var b = document.createElement("button"); b.type = "button"; b.className = "ss-dado"; b.title = "Tira"; b.textContent = m[1]; f.appendChild(b); last = m.index + m[1].length; }
      f.appendChild(document.createTextNode(s.slice(last))); t.parentNode.replaceChild(f, t);
    });
    box._ssH = box.textContent;
  }

  /* ================= 📔 diario della serata ================= */
  function chiaveD(){ return "tcj-ss-diario-" + pg(); }
  function diario(){ return leggi(chiaveD(), []); }
  var ICONE = { tiro: "🎲", pv: "❤", nota: "✎", serata: "🌙" };
  function nota(tipo, testo){
    if(!pg()) return;
    var a = diario(); a.push({ t: Date.now(), k: tipo, x: String(testo).slice(0, 300) });
    if(a.length > 300) a = a.slice(-300);
    scrivi(chiaveD(), a); disegnaDiario();
  }
  function ora(t){ var d = new Date(t); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
  function giorno(t){ return new Date(t).toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }); }
  function creaDiario(){
    var w = wrap(); if(!w || card("diario")) return;
    var c = document.createElement("div"); c.className = "sc-card sc-full ss-diario"; c.setAttribute("data-pz", "diario"); c.style.order = "998";
    c.innerHTML = '<span class="sc-lbl">Diario della serata <small class="gr-lblsm">· tiri, vita persa e recuperata, appunti · solo su questo dispositivo</small></span>'
      + '<div class="ss-dg-filtri" role="group" aria-label="Cosa mostrare"><button type="button" data-f="" aria-pressed="true">Tutto</button><button type="button" data-f="tiro" aria-pressed="false">🎲 Tiri</button><button type="button" data-f="pv" aria-pressed="false">❤ Vita</button><button type="button" data-f="nota" aria-pressed="false">✎ Appunti</button></div>'
      + '<div class="ss-dg-scrivi"><input type="text" maxlength="300" placeholder="Scrivi un appunto: un nome, un indizio, cosa è successo…" aria-label="Nuovo appunto"><button type="button" class="ss-dg-ok">Aggiungi</button></div>'
      + '<ol class="ss-dg-lista"></ol><div class="ss-dg-fondo"><button type="button" class="ss-dg-nuova">🌙 Inizia una nuova serata</button>'
      + '<button type="button" class="ss-dg-via" data-via="tiro">🗑 Togli i tiri</button><button type="button" class="ss-dg-via" data-via="">🗑 Svuota il diario</button></div>';
    var st = card("stivag"); w.insertBefore(c, st || null);
    var inp = c.querySelector(".ss-dg-scrivi input");
    function aggiungi(){ var v = inp.value.trim(); if(!v) return; nota("nota", v); inp.value = ""; suono("paper"); }
    c.querySelector(".ss-dg-ok").addEventListener("click", aggiungi);
    inp.addEventListener("keydown", function(e){ if(e.key === "Enter"){ e.preventDefault(); aggiungi(); } });
    c.querySelector(".ss-dg-filtri").addEventListener("click", function(e){ var b = e.target.closest("button"); if(!b) return;
      c.setAttribute("data-filtro", b.getAttribute("data-f")); c.querySelectorAll(".ss-dg-filtri button").forEach(function(x){ x.setAttribute("aria-pressed", String(x === b)); }); disegnaDiario(); });
    /* cancellare: una riga con ✕, solo i tiri, o tutto il diario */
    c.addEventListener("click", function(e){
      var x = e.target.closest(".ss-dg-x");
      if(x){ var t = +x.getAttribute("data-t"); scrivi(chiaveD(), diario().filter(function(v){ return v.t !== t; })); suono("swish"); disegnaDiario(); return; }
      var v = e.target.closest(".ss-dg-via"); if(!v) return;
      var solo = v.getAttribute("data-via"), n = diario().filter(function(y){ return !solo || y.k === solo; }).length;
      if(!n) return;
      var vai = function(){ scrivi(chiaveD(), solo ? diario().filter(function(y){ return y.k !== solo; }) : []); suono("swish"); disegnaDiario(); };
      if(typeof tcjConferma === "function") tcjConferma({ titolo: solo ? "Togliere tutti i tiri?" : "Svuotare il diario?", testo: (solo ? "Spariscono i " + n + " tiri del diario; vita e appunti restano." : "Spariscono tutte le " + n + " righe del diario: tiri, vita e appunti.") + " Solo su questo dispositivo, e non si possono recuperare.", si: "Sì, cancella", attesa: 0 }).then(function(ok){ if(ok) vai(); });
      else if(confirm("Cancellare?")) vai();
    });
    c.querySelector(".ss-dg-nuova").addEventListener("click", function(){
      var vai = function(){ nota("serata", "Inizia una nuova serata"); };
      if(typeof tcjConferma === "function") tcjConferma({ titolo: "Nuova serata?", testo: "Le voci di prima restano nel diario, sotto la loro data.", si: "Sì, inizia", attesa: 0 }).then(function(ok){ if(ok) vai(); });
      else vai();
    });
    disegnaDiario();
  }
  function disegnaDiario(){
    var c = card("diario"); if(!c) return;
    var f = c.getAttribute("data-filtro") || "", a = diario().filter(function(x){ return !f || x.k === f; }).slice().reverse(), h = "", g = "";
    a.slice(0, 120).forEach(function(x){
      var gg = giorno(x.t); if(gg !== g){ g = gg; h += '<li class="ss-dg-g">' + esc(gg) + '</li>'; }
      h += '<li class="ss-dg-' + x.k + '"><time>' + ora(x.t) + '</time><span aria-hidden="true">' + (ICONE[x.k] || "•") + '</span><span>' + esc(x.x) + '</span><button type="button" class="ss-dg-x" data-t="' + x.t + '" title="Togli questa riga" aria-label="Togli questa riga">✕</button></li>';
    });
    var l = c.querySelector(".ss-dg-lista"); if(l) l.innerHTML = h || '<li class="ss-dg-vuoto">Ancora niente. I tiri e i cambi di vita si scrivono da soli.</li>';
  }
  /* vita: quando i PV cambiano e restano fermi 2 secondi, una riga nel diario */
  var pvUltimo = null, pvChi = null, pvT = null, pvAttesa = null;
  function guardaPv(){
    var i = $("sc-pv"); if(!i) return;
    var v = parseInt(i.value, 10), k = pg();
    if(k !== pvChi){ pvChi = k; pvUltimo = isNaN(v) ? null : v; return; }
    if(isNaN(v) || v === pvUltimo || v === pvAttesa) return;
    clearTimeout(pvT); pvAttesa = v;
    var prima = pvUltimo;
    pvT = setTimeout(function(){
      pvAttesa = null;
      var ora2 = parseInt(i.value, 10); if(isNaN(ora2) || pg() !== k){ return; } if(ora2 === prima) return;
      var max = parseInt(($("sc-pvmax") || {}).value, 10), d2 = ora2 - (prima == null ? ora2 : prima);
      if(prima != null) nota("pv", (d2 < 0 ? "Persi " + (-d2) : "Recuperati " + d2) + " PV · ora " + ora2 + (isNaN(max) ? "" : " / " + max));
      pvUltimo = ora2;
    }, 2000);
  }

  /* ================= riquadri in profondità ================= */
  document.addEventListener("ss-grande", function(e){
    var c = e.detail, k = c.getAttribute("data-pz"), h = "";
    if(k === "statistiche" || k === "competenze"){
      var cs = competenze();
      h = '<div class="ss-piu-t">Prove e competenze, per caratteristica</div><div class="ss-piu-g">' + statistiche().map(function(s){
        var lc = cs.filter(function(x){ return x.s === s.k; });
        return '<div class="ss-piu-s"><div class="ss-piu-sh"><b>' + esc(s.n) + '</b><span>' + esc(s.v) + ' · ' + segno(s.mod) + '</span><button type="button" class="ss-d20" data-k="' + esc(s.k) + '">🎲 Prova</button></div>'
          + (lc.length ? '<ul>' + lc.map(function(x){ return '<li class="' + (x.comp ? "on" : "") + '"><span>' + (x.comp ? "●" : "○") + " " + esc(x.n) + '</span><em>' + segno(x.mod) + '</em><button type="button" class="ss-d20" data-c="' + esc(x.n) + '" aria-label="Tira ' + esc(x.n) + '">🎲</button></li>'; }).join("") + '</ul>' : '<p class="ss-piu-v">Nessuna competenza legata.</p>') + '</div>';
      }).join("") + '</div><p class="ss-piu-v">● = competente (il bonus competenza è già compreso). Ogni tiro finisce nel diario della serata.</p>';
    } else if(k === "pv"){
      var a = diario().filter(function(x){ return x.k === "pv"; }).slice(-12).reverse();
      var pv = parseInt(($("sc-pv") || {}).value, 10), max = parseInt(($("sc-pvmax") || {}).value, 10);
      h = '<div class="ss-piu-t">La vita stasera</div>' + (!isNaN(pv) && !isNaN(max) && max > 0 ? '<p class="ss-piu-big">' + Math.round(pv / max * 100) + '%<small> della vita</small></p>' : "")
        + (a.length ? '<ul class="ss-piu-l">' + a.map(function(x){ return '<li><time>' + ora(x.t) + '</time> ' + esc(x.x) + '</li>'; }).join("") + '</ul>' : '<p class="ss-piu-v">Ancora nessun cambio di vita registrato.</p>');
    }
    if(!h) return;
    var p = document.createElement("div"); p.className = "ss-piu"; p.innerHTML = h;
    var bar = c.querySelector(":scope > .ss-bar"); c.insertBefore(p, bar);
    dadiNelTesto(p);
  });
  document.addEventListener("ss-piccolo", function(e){ var p = e.detail.querySelector(":scope > .ss-piu"); if(p) p.remove(); });

  /* ================= 📱 pagine sul telefono ================= */
  var nav = null;
  function creaNav(){
    if(nav) return;
    nav = document.createElement("div"); nav.className = "ss-pagine"; nav.setAttribute("role", "navigation"); nav.setAttribute("aria-label", "Pagine della scheda");
    nav.innerHTML = PAGINE.map(function(p){ return '<button type="button" data-p="' + p[0] + '"><span aria-hidden="true">' + p[1] + '</span>' + p[2] + '</button>'; }).join("");
    document.body.appendChild(nav);
    nav.addEventListener("click", function(e){ var b = e.target.closest("button"); if(b) pagina(b.getAttribute("data-p"), true); });
    pagina(leggi("tcj-ss-pagina", "lotta"));
  }
  function pagina(p, utente){
    if(!PAGINE.some(function(x){ return x[0] === p; })) p = "lotta";
    document.documentElement.setAttribute("data-ss-pag", p); scrivi("tcj-ss-pagina", p);
    if(nav) nav.querySelectorAll("button").forEach(function(b){ var on = b.getAttribute("data-p") === p; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "page" : "false"); });
    document.dispatchEvent(new CustomEvent("ss-pagina"));   /* le caselle aperte sono diverse in ogni pagina */
    if(!utente) return;
    suono("tick"); if(!telefono()) return;   /* ogni pagina si apre dall'inizio; quella del gruppo sotto ai pulsanti degli altri siti */
    var g = p === "gruppo" && $("gruppo"); scrollTo({ top: g ? Math.max(0, g.getBoundingClientRect().top + scrollY - (parseFloat(document.documentElement.style.getPropertyValue("--ss-cima")) || 110)) : 0, behavior: "instant" });
  }
  /* scorrere col dito a destra / sinistra cambia pagina: solo sulla pagina, non sulle finestre e barre che le stanno sopra
     (Messaggi, Incontri, Corona, nuclei, menu…) né sulle file che scorrono di lato (l'iniziativa) */
  function fuoriPagina(e){
    if(document.querySelector("#sl-menu:not([hidden])")) return true;
    for(; e && e !== document.body; e = e.parentElement){ var c = getComputedStyle(e); if(c.position === "fixed" || (e.scrollWidth > e.clientWidth + 4 && /auto|scroll/.test(c.overflowX))) return true; }
    return false;
  }
  var tx = null;
  document.addEventListener("touchstart", function(e){
    tx = null; if(!telefono() || e.touches.length !== 1) return;
    var t = e.target; if(!t.closest || t.closest("input,textarea,select,iframe,.ss-arma-vista,.gr-tiles") || fuoriPagina(t)) return;
    tx = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
  }, { passive: true });
  document.addEventListener("touchend", function(e){
    if(!tx) return; var t = e.changedTouches[0], dx = t.clientX - tx.x, dy = t.clientY - tx.y, dt = Date.now() - tx.t; tx = null;
    if(Math.abs(dx) < 80 || Math.abs(dy) > Math.abs(dx) * 0.6 || dt > 700) return;
    var i = PAGINE.map(function(x){ return x[0]; }).indexOf(document.documentElement.getAttribute("data-ss-pag") || "lotta");
    i = dx < 0 ? Math.min(PAGINE.length - 1, i + 1) : Math.max(0, i - 1);
    pagina(PAGINE[i][0], true);
  }, { passive: true });

  /* ================= avvio ================= */
  function tutto(){ creaBarra(); creaDiario(); segnaPagine(); pulsantiTiro(); creaNav(); }
  segnaPagine(); creaNav();   /* subito: da telefono si vede da che pagina si parte */
  var n = 0, iv = setInterval(function(){ if(wrap() && wrap().querySelector("[data-pz]")){ clearInterval(iv); tutto(); } else if(++n > 120) clearInterval(iv); }, 200);
  setInterval(function(){ if(!wrap()) return; if(!card("diario")) creaDiario(); segnaPagine(); pulsantiTiro(); guardaPv(); }, 1000);
  if(typeof window.scSwitch === "function"){ var o = window.scSwitch; window.scSwitch = function(){ var r = o.apply(this, arguments); setTimeout(function(){ creaDiario(); disegnaDiario(); segnaPagine(); pulsantiTiro(); }, 120); return r; }; }
  document.addEventListener("tcj-am-fine", function(){ premi("componi", false); segnaPagine(); });
})();
