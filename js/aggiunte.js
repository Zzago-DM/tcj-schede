/* Sito della scheda — aggiunte alle singole sezioni (dicembre 2026):
   📊 Statistiche: esagono che mostra a colpo d'occhio dove il personaggio è forte.
   🎯 Competenze: filtri «solo quelle in cui sono competente» e «dal bonus più alto».
   ⚔ Arma: effetti dell'elemento del Nucleo d'attacco sul modello 3D (braci, brina, archi elettrici, polvere, luci, fumo).
   ❤ Punti Vita: sotto il 25% la barra diventa rossa e pulsa.
   🌀 Stati alterati: pallini dei turni rimasti (calano da soli quando il Master chiude il turno) e ⓘ con la regola del Manuale.
   🔮 Nuclei: sfere come nella stiva, più grandi, con l'effetto scritto sotto.
   🎒 Equipaggiamento: boccette dei tonici con un po' di volume (vetro, riflesso, liquido che ondeggia).
   👑 Corone Aetheriche: costellazione che si accende con le corone conquistate.
   📜 Note personali: etichette per dividere le note e filtrarle.
   🤝 Incontri: il registro dei personaggi conosciuti, con le note private di ciascun giocatore.
   ☁ Salvataggi: anteprima di cosa cambia prima di ripristinare un file di backup. */
(function(){
  if(!window.TCJ_PAGINA_SCHEDA) return;
  var $ = function(id){ return document.getElementById(id); };
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function card(k){ return document.querySelector('#scheda .sc-wrap [data-pz="' + k + '"]') || document.querySelector('#ss-ov [data-pz="' + k + '"]'); }   /* anche quando è ingrandito */
  function suono(n){ try { if(typeof sfxPlay === "function") sfxPlay(n); } catch(e){} }
  var EL_C = { glaciale:"#7ec8e3", ardente:"#e05a20", folgorante:"#f0d020", terrestre:"#5fae50", radiante:"#d4a8ff", oscuro:"#9a72e0" };

  /* ================= 📊 esagono delle statistiche ================= */
  function esagono(){
    var c = card("statistiche"); if(!c || typeof SC_STATS === "undefined") return;
    var box = c.querySelector(".ss-esa");
    if(!box){ box = document.createElement("div"); box.className = "ss-esa"; var bar = c.querySelector(":scope > .ss-bar"); c.insertBefore(box, bar);
      box.innerHTML = '<div class="ss-esa-svg"></div><div class="ss-esa-comp" aria-live="polite"></div>';
      /* toccando una caratteristica sull'esagono compaiono le competenze che si basano su quella */
      box.addEventListener("click", function(e){ var g = e.target.closest("[data-s]"); if(!g) return; STAT_SEL = STAT_SEL === g.getAttribute("data-s") ? "" : g.getAttribute("data-s"); box._f = null; esagono(); suono("tick"); });
      box.addEventListener("keydown", function(e){ if(e.key !== "Enter" && e.key !== " ") return; var g = e.target.closest("[data-s]"); if(!g) return; e.preventDefault(); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); });
    }
    var v = SC_STATS.map(function(s){ var n = parseInt(($("scv-" + s.id) || {}).value, 10); return isNaN(n) ? 0 : n; });
    var firma = v.join(",") + "|" + STAT_SEL + "|" + compFirma(); if(box._f === firma) return; box._f = firma;
    var max = Math.max(20, Math.max.apply(null, v)), cx = 110, cy = 100, R = 72, n = SC_STATS.length;
    function pt(i, r){ var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
    var h = '<svg viewBox="0 -4 220 214" role="img" aria-label="Statistiche: ' + SC_STATS.map(function(s, i){ return s.nm + " " + v[i]; }).join(", ") + '">';
    [0.25, 0.5, 0.75, 1].forEach(function(f){ h += '<polygon class="ss-esa-g" points="' + SC_STATS.map(function(_, i){ return pt(i, R * f).join(","); }).join(" ") + '"/>'; });
    SC_STATS.forEach(function(_, i){ var p = pt(i, R); h += '<line class="ss-esa-g" x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '"/>'; });
    h += '<polygon class="ss-esa-v" points="' + v.map(function(x, i){ return pt(i, R * Math.max(0.04, x / max)).join(","); }).join(" ") + '"/>';
    v.forEach(function(x, i){ var p = pt(i, R * Math.max(0.04, x / max)), s = SC_STATS[i];   /* anche il pallino apre le competenze */
      h += '<g class="ss-esa-pt' + (STAT_SEL === s.id ? " sel" : "") + '" data-s="' + s.id + '"><circle class="ss-esa-hit" cx="' + p[0] + '" cy="' + p[1] + '" r="10"/><circle class="ss-esa-p" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (STAT_SEL === s.id ? 4.6 : 3.2) + '"/></g>'; });
    SC_STATS.forEach(function(s, i){ var p = pt(i, R + 17), q = pt(i, R * Math.max(0.04, v[i] / max));
      h += '<g class="ss-esa-l' + (STAT_SEL === s.id ? " sel" : "") + '" data-s="' + s.id + '" tabindex="0" role="button" aria-pressed="' + (STAT_SEL === s.id) + '" aria-label="' + s.nm + ': mostra le competenze">'
        + '<rect x="' + (p[0] - 30) + '" y="' + (p[1] - 11) + '" width="60" height="20" rx="10"/>'
        + '<text x="' + p[0] + '" y="' + (p[1] + 4) + '" text-anchor="middle"><tspan class="ss-esa-n">' + s.id + '</tspan> <tspan class="ss-esa-x">' + (v[i] || "—") + '</tspan></text></g>'; });
    box.querySelector(".ss-esa-svg").innerHTML = h + '</svg>';
    var pc = box.querySelector(".ss-esa-comp");
    c.classList.toggle("ss-esa-aperto", !!STAT_SEL);   /* aperto: valori a sinistra, esagono al centro, competenze a destra */
    box.querySelector(".ss-esa-svg").insertAdjacentHTML("beforeend", STAT_SEL ? "" : '<p class="ss-esa-aiuto">Tocca una caratteristica sull\'esagono per vedere le competenze legate.</p>');
    if(!STAT_SEL){ pc.innerHTML = ""; return; }
    var st = SC_STATS.filter(function(x){ return x.id === STAT_SEL; })[0];
    var righe = [].slice.call(document.querySelectorAll("#sc-comps-grid .sc-comp-row")).filter(function(r){ var sp = r.querySelectorAll(":scope > span"); return sp[2] && sp[2].textContent.trim() === STAT_SEL; });
    pc.innerHTML = '<div class="ss-esa-ct">' + esc(st ? st.nm : STAT_SEL) + ' <small>· ' + righe.length + (righe.length === 1 ? " competenza" : " competenze") + '</small></div>'
      + (righe.length ? '<ul>' + righe.map(function(r){ var sp = r.querySelectorAll(":scope > span"), d = r.querySelector("[id^=scd-]"), on = !!(d && d.classList.contains("on")), b = bonus(r);
          return '<li class="' + (on ? "on" : "") + '"><span>' + (on ? "●" : "○") + " " + esc(sp[1] ? sp[1].textContent : "") + '</span><em>' + (b === -99 ? "—" : (b >= 0 ? "+" : "−") + Math.abs(b)) + '</em></li>'; }).join("") + '</ul>'
        : '<p class="ss-esa-aiuto">Nessuna competenza si basa su questa caratteristica.</p>');
  }

  var STAT_SEL = "";
  function compFirma(){ return [].map.call(document.querySelectorAll("#sc-comps-grid .sc-comp-row"), function(r){ var d = r.querySelector("[id^=scd-]"), i = r.querySelector("input[id^=scmod-]"); return (d && d.classList.contains("on") ? 1 : 0) + (i ? i.value : ""); }).join(","); }

  /* ================= 🎯 filtri delle competenze ================= */
  var FILTRO = { solo: false, ord: "nome" };
  function filtriCompetenze(){
    var g = $("sc-comps-grid"); if(!g) return;
    if(!$("ss-cfiltri")){
      var b = document.createElement("div"); b.id = "ss-cfiltri"; b.className = "ss-chips"; b.setAttribute("role", "group"); b.setAttribute("aria-label", "Filtra le competenze");
      b.innerHTML = '<button type="button" data-cf="solo" aria-pressed="false">● Solo dove sono competente</button><button type="button" data-cf="ord" aria-pressed="false">↓ Dal bonus più alto</button>';
      g.parentNode.insertBefore(b, g);
      b.addEventListener("click", function(e){ var x = e.target.closest("button"); if(!x) return;
        if(x.getAttribute("data-cf") === "solo") FILTRO.solo = !FILTRO.solo; else FILTRO.ord = FILTRO.ord === "nome" ? "bonus" : "nome";
        b.querySelector('[data-cf="solo"]').setAttribute("aria-pressed", String(FILTRO.solo)); b.querySelector('[data-cf="ord"]').setAttribute("aria-pressed", String(FILTRO.ord === "bonus"));
        g._f = null; applicaFiltri(); suono("tick"); });
    }
    applicaFiltri();
  }
  function bonus(r){ var i = r.querySelector("input[id^=scmod-]"), m = /([+\-−])?\s*(\d+)/.exec(i ? i.value : ""); return m ? (m[1] === "-" || m[1] === "−" ? -1 : 1) * parseInt(m[2], 10) : -99; }
  function applicaFiltri(){
    var g = $("sc-comps-grid"); if(!g) return;
    var righe = [].slice.call(g.querySelectorAll(".sc-comp-row"));
    var firma = FILTRO.solo + FILTRO.ord + righe.map(function(r){ var d = r.querySelector("[id^=scd-]"); return (d && d.classList.contains("on") ? 1 : 0) + ":" + bonus(r); }).join("|");
    if(g._f === firma) return; g._f = firma;
    var ord = righe.slice();
    if(FILTRO.ord === "bonus") ord.sort(function(a, b){ return bonus(b) - bonus(a); });
    ord.forEach(function(r, i){ r.style.order = FILTRO.ord === "bonus" ? String(i) : "";
      var d = r.querySelector("[id^=scd-]"), on = !!(d && d.classList.contains("on")); r.hidden = FILTRO.solo && !on; });
    g.classList.toggle("ss-cvuote", FILTRO.solo && !righe.some(function(r){ return !r.hidden; }));
  }

  /* ================= ⚔ luce dell'arma dal Nucleo d'attacco ================= */
  var luceUltima = null;
  function luceArma(forza){
    var s = $("sc-natt-s"), c = s && s.value && EL_C[s.value] ? s.value : null;   /* l'elemento del Nucleo d'attacco: l'arma ne mostra gli effetti */
    var fr = document.querySelectorAll(".ss-arma-vista iframe, #ss-3d iframe");
    var nuovo = c !== luceUltima; luceUltima = c;
    fr.forEach(function(f){
      /* si manda solo quando l'elemento cambia o il modello è nuovo: rimandarlo di continuo faceva ripartire gli effetti ogni secondo */
      if(nuovo || forza || f._ssE !== c){ f._ssE = c; try { f.contentWindow.postMessage({ tcjElemento: c }, "*"); } catch(e){} } if(!f._ssL){ f._ssL = 1; f.addEventListener("load", function(){ setTimeout(function(){ f._ssE = luceUltima; try { f.contentWindow.postMessage({ tcjElemento: luceUltima }, "*"); } catch(e){} }, 300); }); } });
  }

  /* ================= ❤ vita bassa ================= */
  function vitaBassa(){
    var c = card("pv"); if(!c) return;
    var pv = parseInt(($("sc-pv") || {}).value, 10), max = parseInt(($("sc-pvmax") || {}).value, 10);
    var basso = !isNaN(pv) && !isNaN(max) && max > 0 && pv / max < 0.25;
    if(c.classList.contains("ss-pvbasso") !== basso) c.classList.toggle("ss-pvbasso", basso);
    var pc = !isNaN(pv) && !isNaN(max) && max > 0 ? Math.max(0, Math.round(pv / max * 100)) : null;
    var et = c.querySelector(".ss-pvpc");
    if(!et){ et = document.createElement("span"); et.className = "ss-pvpc"; et.setAttribute("aria-live", "polite"); var lb = c.querySelector(".sc-lbl"); if(lb) lb.appendChild(et); }
    var t = pc == null ? "" : pc + "%"; if(et.textContent !== t) et.textContent = t;
    var big = c.querySelector(".ss-piu-big");   /* vista ingrandita: si aggiorna con danni e cure */
    if(big){ var h = pc == null ? "—" : pc + '%<small> della vita</small>'; if(big.innerHTML !== h) big.innerHTML = h; big.classList.toggle("basso", basso); }
  }

  /* ================= 🌀 stati: pallini dei turni e regola del Manuale ================= */
  function regole(f){
    var G = window.GR_STATI; if(!G) return null;
    var fa = G.AE.concat(G.DI).filter(function(x){ return x.f === f; })[0]; return fa || null;
  }
  function stati(){
    var c = card("stati"); if(!c) return;
    c.querySelectorAll(".gr-tile[data-f]").forEach(function(t){
      var fa = regole(t.getAttribute("data-f"));
      if(!t.querySelector(".ss-info") && fa){
        var b = document.createElement("button"); b.type = "button"; b.className = "ss-info"; b.textContent = "ⓘ"; b.title = "Come funziona"; b.setAttribute("aria-label", "Come funziona " + fa.n);
        b.addEventListener("click", function(e){ e.preventDefault(); e.stopPropagation(); spiega(t, fa); }, true);
        t.appendChild(b);
      }
      /* pallini: quanti turni restano */
      var bt = t.querySelector(".gr-tt b"), n = parseInt(bt ? bt.textContent : "", 10), tot = 0;
      if(fa) fa.forme.forEach(function(fo){ tot = Math.max(tot, fo.t || 0); });
      var pip = t.querySelector(".ss-pips");
      if(!pip){ pip = document.createElement("span"); pip.className = "ss-pips"; pip.setAttribute("aria-hidden", "true"); var tt = t.querySelector(".gr-tt"); if(tt) tt.parentNode.insertBefore(pip, tt.nextSibling); else t.appendChild(pip); }
      var firma = (isNaN(n) ? "x" : n) + "/" + tot;
      if(pip._f !== firma){ pip._f = firma; var h = "";
        if(!isNaN(n) && n > 0){ for(var i = 0; i < Math.max(n, tot); i++) h += '<i class="' + (i < n ? "on" : "") + '"></i>'; h += '<small>' + n + (n === 1 ? " turno" : " turni") + '</small>'; }
        pip.innerHTML = h; }
    });
  }
  function spiega(t, fa){
    var c = card("stati"), p = c.querySelector(".ss-regola");
    if(p && p.getAttribute("data-f") === fa.f){ p.remove(); return; }
    if(!p){ p = document.createElement("div"); p.className = "ss-regola"; p.setAttribute("role", "region"); }
    p.setAttribute("data-f", fa.f); p.style.setProperty("--c", fa.c);
    var aether = (window.GR_STATI.AE || []).indexOf(fa) >= 0;
    p.innerHTML = '<div class="ss-regola-h"><span aria-hidden="true">' + fa.i + '</span><b>' + esc(fa.n) + '</b><button type="button" class="ss-regola-x" aria-label="Chiudi la spiegazione">✕</button></div>'
      + fa.forme.map(function(fo, i){ return '<div class="ss-regola-f"><b>' + (fa.forme.length > 1 ? (i ? "Forma grave · " : "Forma lieve · ") : "") + esc(fo.n) + '</b><span>' + esc(fo.fx) + '</span><em>dura ' + fo.t + (fo.t === 1 ? " turno" : " turni") + '</em></div>'; }).join("")
      + '<ul class="ss-regola-l">'
      + (aether ? '<li>Si accumula coi <b>token</b>: 1 a ogni colpo dell\'elemento, 2 se il Behemoth è aethercaricato. A <b>5 token</b> scatta lo stato.</li>'
        + (fa.forme.length > 1 ? '<li>Sulla tessera: un tocco attiva la forma lieve, due tocchi la forma grave, il terzo la toglie.</li>' : '<li>Sulla tessera: un tocco lo attiva, il secondo lo toglie.</li>')
        + '<li>Una cella di resistenza all\'elemento rende immuni: si segna con «immune».</li>'
        : '<li>Sulla tessera: un tocco lo attiva, il secondo lo toglie.</li>')
      + '<li>A ogni <b>fine turno del Master</b> i danni a turno si tolgono da soli e lo stato perde un turno: i pallini si spengono uno alla volta.</li>'
      + '<li>Con − e + si correggono i turni a mano.</li></ul>';
    var tiles = t.parentNode; tiles.parentNode.insertBefore(p, tiles.nextSibling);
    p.querySelector(".ss-regola-x").addEventListener("click", function(){ p.remove(); });
    suono("paper");
  }

  /* ================= 🔮 nuclei come sfere ================= */
  function nuclei(){
    ["att", "def"].forEach(function(w){
      var s = $("sc-n" + w + "-s"), cv = $("orb-" + w); if(!s || !cv) return;
      var o = cv.parentNode.querySelector(".ss-orb");
      if(!o){ o = document.createElement("span"); o.className = "ss-orb"; o.setAttribute("aria-hidden", "true"); cv.parentNode.insertBefore(o, cv); }
      var c = s.value ? (EL_C[s.value] || "#a8a8b8") : "";
      if(o._c !== c){ o._c = c; o.classList.toggle("vuota", !c); if(c) o.style.setProperty("--c", c); else o.style.removeProperty("--c"); }
    });
  }

  /* ================= 👑 costellazione delle corone ================= */
  /* colori presi dalle immagini delle Corone (media/corone/1…12.webp) */
  var COLORI_CORONE = ["#6f7cff","#e6e6ee","#f0c53a","#9b7cf0","#f0a030","#8fe6f0","#c8ccdc","#e08ad8","#f08a3a","#ff9e50","#d04ae8","#36e0e0"];
  var STELLE = [[0.08,0.62],[0.17,0.38],[0.27,0.55],[0.33,0.22],[0.44,0.4],[0.5,0.12],[0.57,0.46],[0.66,0.26],[0.72,0.6],[0.82,0.36],[0.9,0.55],[0.95,0.18]];
  function costellazione(){
    var c = card("corone"), g = $("cr-grid"); if(!c || !g) return;
    var box = c.querySelector(".ss-cost");
    if(!box){
      box = document.createElement("div"); box.className = "ss-cost";
      g.parentNode.insertBefore(box, g);
      var t = document.createElement("button"); t.type = "button"; t.className = "ss-cost-tog"; t.textContent = "▦ Mostra le corone una per una";
      g.parentNode.insertBefore(t, g); g.classList.add("ss-nascosta");
      t.addEventListener("click", function(){ var nas = g.classList.toggle("ss-nascosta"); t.textContent = nas ? "▦ Mostra le corone una per una" : "✦ Nascondi l'elenco"; });
      box.addEventListener("click", function(e){ var s = e.target.closest("[data-i]"); if(s && typeof crOpen === "function") crOpen(+s.getAttribute("data-i")); });
      box.addEventListener("keydown", function(e){ if(e.key !== "Enter" && e.key !== " ") return; var s = e.target.closest("[data-i]"); if(s){ e.preventDefault(); crOpen(+s.getAttribute("data-i")); } });
    }
    var boxes = [].slice.call(g.querySelectorAll(".cr-box"));
    var has = boxes.map(function(b){ return b.classList.contains("has"); });
    var firma = has.join(""); if(box._f === firma) return; box._f = firma;
    var W = 600, H = 210, h = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="Costellazione delle Corone Aetheriche: ' + has.filter(Boolean).length + ' su ' + boxes.length + '">';
    var col = function(i){ return COLORI_CORONE[i] || "#e8c870"; };
    h += '<defs>' + STELLE.map(function(_, i){ return '<radialGradient id="ss-st-g' + i + '"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="' + col(i) + '"/><stop offset="1" stop-color="' + col(i) + '" stop-opacity="0"/></radialGradient>'; }).join("");
    for(var i = 0; i < boxes.length - 1 && i < STELLE.length - 1; i++){
      var a = STELLE[i], b = STELLE[i + 1], on = has[i] && has[i + 1];
      if(on) h += '<linearGradient id="ss-cl-g' + i + '" gradientUnits="userSpaceOnUse" x1="' + a[0] * W + '" y1="' + a[1] * H + '" x2="' + b[0] * W + '" y2="' + b[1] * H + '"><stop offset="0" stop-color="' + col(i) + '"/><stop offset="1" stop-color="' + col(i + 1) + '"/></linearGradient>';
    }
    h += '</defs>';
    for(var j = 0; j < boxes.length - 1 && j < STELLE.length - 1; j++){
      var a2 = STELLE[j], b2 = STELLE[j + 1], on2 = has[j] && has[j + 1];
      h += '<line class="ss-cl' + (on2 ? " on" : "") + '"' + (on2 ? ' stroke="url(#ss-cl-g' + j + ')"' : "") + ' x1="' + a2[0] * W + '" y1="' + a2[1] * H + '" x2="' + b2[0] * W + '" y2="' + b2[1] * H + '"/>';
    }
    boxes.forEach(function(bx, i){ if(i >= STELLE.length) return; var p = STELLE[i], nome = bx.getAttribute("title") || ("Corona " + (i + 1)), on = has[i];
      h += '<g class="ss-st' + (on ? " on" : "") + '" data-i="' + i + '" tabindex="0" role="button" aria-label="' + esc(nome) + (on ? ", conquistata" : ", non ancora") + '" style="--d:' + (i * 0.37 % 2.4).toFixed(2) + 's;--sc:' + col(i) + '"><title>' + esc(nome) + '</title>'
        + (on ? '<circle class="ss-st-a" cx="' + p[0] * W + '" cy="' + p[1] * H + '" r="24" fill="url(#ss-st-g' + i + ')"/>' : '')
        + '<circle class="ss-st-c" cx="' + p[0] * W + '" cy="' + p[1] * H + '" r="' + (on ? 5.5 : 3.2) + '"/>'
        + '<text x="' + p[0] * W + '" y="' + (p[1] * H + (p[1] > 0.5 ? 26 : -14)) + '" text-anchor="middle">' + esc(nome.replace(/^Corona (del(l')?|della|dei|di)?\s*/i, "")) + '</text></g>'; });
    box.innerHTML = h + '</svg>';
  }

  /* ================= 📜 etichette delle note ================= */
  var ETICHETTE = [["Missione","#e0a050"],["Personaggi","#d4a8ff"],["Luoghi","#5fae50"],["Indizi","#7ec8e3"],["Oggetti","#e8c870"],["Altro","#a8a8b8"]];
  var filtroNote = "";
  function etichettaDi(t){ var m = /^\s*\[([^\]]+)\]\s*/.exec(t || ""); return m ? m[1] : ""; }
  function colore(e){ for(var i = 0; i < ETICHETTE.length; i++) if(ETICHETTE[i][0].toLowerCase() === String(e).toLowerCase()) return ETICHETTE[i][1]; return "#a8a8b8"; }
  function note(){
    var c = card("note"), box = $("pa-notes"); if(!c || !box) return;
    if(!c.querySelector(".ss-nfiltri")){
      var f = document.createElement("div"); f.className = "ss-chips ss-nfiltri"; f.setAttribute("role", "group"); f.setAttribute("aria-label", "Mostra le note con questa etichetta");
      box.parentNode.insertBefore(f, box);
      f.addEventListener("click", function(e){ var b = e.target.closest("button"); if(!b) return; filtroNote = b.getAttribute("data-e"); box._f = null; note(); suono("tick"); });
    }
    var righe = [].slice.call(box.querySelectorAll(".pa-note"));
    var firma = filtroNote + "|" + righe.map(function(r){ return ((r.querySelector(".pa-note-t") || {}).value || ""); }).join("|");
    if(box._f === firma) return; box._f = firma;
    var usate = {};
    righe.forEach(function(r){
      var inp = r.querySelector(".pa-note-t"), e = etichettaDi(inp && inp.value);
      if(e) usate[e] = (usate[e] || 0) + 1;
      var sel = r.querySelector(".ss-netic");
      if(!sel){ sel = document.createElement("select"); sel.className = "ss-netic"; sel.setAttribute("aria-label", "Etichetta della nota");
        sel.innerHTML = '<option value="">🏷 Etichetta</option>' + ETICHETTE.map(function(x){ return '<option value="' + x[0] + '">' + x[0] + '</option>'; }).join("");
        var top = r.querySelector(".pa-note-top"); top.insertBefore(sel, top.querySelector(".pa-note-ctl"));
        sel.addEventListener("change", function(){
          var v = inp.value.replace(/^\s*\[[^\]]+\]\s*/, "");
          inp.value = sel.value ? "[" + sel.value + "] " + v : v;
          inp.dispatchEvent(new Event("input", { bubbles: true })); try { if(typeof scSave === "function") scSave(true); } catch(er){}
          box._f = null; note();
        });
      }
      if(sel.value !== e){ var esiste = [].some.call(sel.options, function(o){ return o.value === e; }); if(e && !esiste){ var o = document.createElement("option"); o.value = e; o.textContent = e; sel.appendChild(o); } sel.value = e; }
      r.style.setProperty("--ec", e ? colore(e) : "transparent"); r.classList.toggle("ss-con-etic", !!e);
      r.hidden = !!filtroNote && e !== filtroNote;
    });
    var f2 = c.querySelector(".ss-nfiltri"), nomi = Object.keys(usate);
    f2.hidden = !nomi.length;
    if(filtroNote && !usate[filtroNote]){ filtroNote = ""; righe.forEach(function(r){ r.hidden = false; }); }
    f2.innerHTML = '<button type="button" data-e="" aria-pressed="' + (!filtroNote) + '">Tutte</button>' + nomi.map(function(n){ return '<button type="button" data-e="' + esc(n) + '" aria-pressed="' + (filtroNote === n) + '" style="--ec:' + colore(n) + '">' + esc(n) + ' <small>' + usate[n] + '</small></button>'; }).join("");
  }

  /* ================= 🤝 incontri (registro con le note private) ================= */
  function incontri(){
    var w = document.querySelector("#scheda .sc-wrap"); if(!w || !$("inc-apri")) return;
    var c = card("incontri");
    if(!c){
      c = document.createElement("div"); c.className = "sc-card sc-full ss-inc"; c.setAttribute("data-pz", "incontri"); c.style.order = "997";
      c.innerHTML = '<span class="sc-lbl">Incontri <small class="gr-lblsm">· i personaggi che il gruppo ha conosciuto</small></span>'
        + '<p class="ss-inc-p">Per ognuno puoi scrivere le <b>tue note</b>: le vedi solo tu, e seguono il tuo salvataggio come la scheda.</p>'
        + '<button type="button" class="ss-inc-b"><span aria-hidden="true">📖</span> Apri il registro degli Incontri <small class="ss-inc-n"></small></button>';
      var st = card("stivag"); w.insertBefore(c, st || null);
      c.querySelector(".ss-inc-b").addEventListener("click", function(){ var a = $("inc-apri"); if(a) a.click(); });
    }
    var n = 0; try { var k = typeof scCur !== "undefined" ? scCur : ""; n = Object.keys(JSON.parse(localStorage.getItem("tcj-inc-" + k) || "{}") || {}).length; } catch(e){}
    var t = n ? "· " + n + (n === 1 ? " nota tua" : " note tue") : ""; var el = c.querySelector(".ss-inc-n"); if(el.textContent !== t) el.textContent = t;
  }

  /* ================= ☁ anteprima del ripristino ================= */
  function riassunto(o){
    o = o || {}; var r = {};
    r["Livello"] = o.lvl || "—"; r["Punti Vita"] = (o.pv || "—") + " / " + (o.pvmax || "—");
    r["Arma"] = o.arma || "—";
    r["Statistiche"] = o.stats ? Object.keys(o.stats).map(function(k){ return k + " " + ((o.stats[k] || {}).v || "—"); }).join(" · ") : "—";
    r["Celle"] = (o.celle || []).filter(Boolean).length + " montate";
    r["Corone"] = (o.crowns || []).filter(Boolean).length + " conquistate";
    r["Note"] = (o.notes || []).length + " sezioni";
    r["Nuclei"] = [o.natt || "—", o.ndef || "—"].join(" / ");
    return r;
  }
  function anteprima(){
    var msg = $("bk-msg"); if(!msg || msg.querySelector(".ss-ant")) return;
    var dati = null; try { dati = bkPending; } catch(e){ return; }
    if(!dati) return;
    var h = "";
    (typeof SC_CHARS !== "undefined" ? SC_CHARS : []).forEach(function(ch){
      var key = "tcj-sc4-" + ch.k; if(!dati[key]) return;
      var ora = null, poi = null; try { ora = JSON.parse(localStorage.getItem(key) || "null"); } catch(e){} try { poi = JSON.parse(dati[key]); } catch(e){}
      var a = riassunto(ora), b = riassunto(poi), righe = "";
      Object.keys(b).forEach(function(k){ var cambia = String(a[k]) !== String(b[k]); righe += '<tr class="' + (cambia ? "cambia" : "") + '"><th>' + k + '</th><td>' + esc(ora ? a[k] : "—") + '</td><td>' + esc(b[k]) + '</td></tr>'; });
      h += '<div class="ss-ant-pg"><b>' + esc((ch.e || "") + " " + (ch.n || ch.k)) + '</b><table><thead><tr><th></th><th>Adesso</th><th>Nel file</th></tr></thead><tbody>' + righe + '</tbody></table></div>';
    });
    if(!h) return;
    var d = document.createElement("div"); d.className = "ss-ant";
    d.innerHTML = '<div class="ss-ant-t">Anteprima: cosa cambierebbe</div>' + h + '<p class="ss-ant-n">Le righe evidenziate sono quelle diverse. Se non ti convince, non confermare il ripristino.</p>';
    msg.appendChild(d);
  }
  if(typeof window.bkPick === "function"){ var bp = window.bkPick; window.bkPick = function(){ var r = bp.apply(this, arguments); var n = 0, iv = setInterval(function(){ anteprima(); if(++n > 20 || document.querySelector("#bk-msg .ss-ant")) clearInterval(iv); }, 150); return r; }; }

  /* ================= avvio e aggiornamento ================= */
  function tutto(){
    try { esagono(); } catch(e){} try { filtriCompetenze(); } catch(e){} try { luceArma(); } catch(e){} try { vitaBassa(); } catch(e){}
    try { stati(); } catch(e){} try { nuclei(); } catch(e){} try { costellazione(); } catch(e){} try { note(); } catch(e){} try { incontri(); } catch(e){}
  }
  setInterval(tutto, 700);
  document.addEventListener("change", function(e){ if(e.target && e.target.id === "sc-natt-s"){ setTimeout(function(){ luceArma(true); }, 50); } });
  document.addEventListener("ss-grande", function(){ setTimeout(function(){ luceArma(true); }, 400); });
  new MutationObserver(function(m){ if(m.some(function(x){ return [].some.call(x.addedNodes, function(n){ return n.tagName === "IFRAME" || (n.querySelector && n.querySelector("iframe")); }); })) setTimeout(function(){ luceArma(true); }, 600); }).observe(document.body, { childList: true, subtree: true });
})();

/* ================= ⚔ Danni dell'arma: tiri al posto del testo (5/12) =================
   Il riquadro «Abilità Arma» non mostra più testo: solo i tiri dei danni, con le stesse regole del bot
   (/attbeh contro i Behemoth, /attply contro NPC). Tengono conto di livello, FOR/DES, celle equipaggiate e stati.
   Il tipo di combattimento lo sceglie il Master (Behemoth o NPC): se non c'è, valgono le regole contro i Behemoth. */
(function(){
  "use strict";
  const ARMI = {
    "Spada":           { f: 6, c: [4, 6],  cat: "Bilanciata", des: 1,  tipi: ["mir"] },
    "Lancia":          { f: 6, c: [4, 6],  cat: "Bilanciata", des: 1,  tipi: ["lac"] },
    "Martello":        { f: 8, c: [6, 8],  cat: "Pesante",    des: -1, tipi: ["sto"] },
    "Ascia":           { f: 8, c: [6, 8],  cat: "Pesante",    des: -1, tipi: ["sto", "lac"] },
    "Pugni Aetherici": { f: 4, c: [3, 99], cat: "Leggera",    des: 2,  tipi: ["mir", "sto"] },
    "Lame a Catena":   { f: 4, c: [3, 99], cat: "Leggera",    des: 2,  tipi: ["lac", "mir"] }
  };
  /* c = caratteristica per colpire, st = caratteristica dei danni (manuale, «I tre tipi di attacco») */
  const TIPI = { mir: { n: "Mirato", c: "DES", st: "DES" }, lac: { n: "Lacerante", c: "DES", st: "FOR" }, sto: { n: "Stordente", c: "FOR", st: "FOR" } };
  /* abilità speciali delle armi (manuale, cap. 5). pot = colpo potenziato; nodmg = niente danni; solo = solo i dadi dell'arma;
     quad = +1 danno per quadretto (max +6); vicine = 3 parti vicine con −4 */
  const ABIL = {
    "Spada": [
      { id: "ondav", n: "Onda Lama · da vicino", tipo: "mir", pot: 1 },
      { id: "ondal", n: "Onda Lama · da lontano", tipo: "mir", pot: 0, nota: "Colpisci anche senza essere vicino al Behemoth." },
      { id: "parv", n: "Parata · da vicino", tipo: "mir", pot: 1, nota: "Annulli il danno appena subito e contrattacchi." },
      { id: "parl", n: "Parata · da lontano", nodmg: 1, nota: "Ignori l'attacco a distanza, come se non ti avesse colpito." },
      { id: "eco", n: "Eco della Forgia", solo: 1, nota: "Zona 3×3 per 3 round: se all'inizio del suo round il Behemoth è nella zona, subisce questi danni." }
    ],
    "Lancia": [
      { id: "proiv", n: "Proiettile Aetherico · da vicino", tipo: "lac", pot: 1 },
      { id: "proil", n: "Proiettile Aetherico · da lontano", tipo: "lac", pot: 0, nota: "Colpisci da qualsiasi distanza." },
      { id: "balzv", n: "Balzo Spericolato · da vicino", nodmg: 1, nota: "Annulli il danno appena subito e ti allontani di 6 quadretti." },
      { id: "balzl", n: "Balzo Spericolato · da lontano", tipo: "lac", pot: 1, nota: "Ti lanci sul Behemoth e non subisci il danno." },
      { id: "carica", n: "Carica Rivalsa", tipo: "lac", pot: 1, quad: 1, nota: "Rinunci al movimento del turno." }
    ],
    "Martello": [
      { id: "squarcia", n: "Squarciaterra Rovinoso", tipo: "sto", pot: 1, nota: "Da qualsiasi distanza, purché il Behemoth sia in vista." },
      { id: "cannone", n: "Cannone Aetherico", tipo: "sto", pot: 0, nota: "Da vicino. Non usa l'attacco del turno (al massimo una volta per turno)." }
    ],
    "Ascia": [
      { id: "mietitura", n: "Mietitura Aetherica", tipo: "sto", pot: 1, nota: "Poi tiro salvezza di DES (CD 13) per riprenderla al volo: se riesci, il tuo prossimo attacco fa +6 stordenti; se no, spendi l'azione bonus per recuperarla." },
      { id: "lancio", n: "Lancio Rovinoso", tipo: "lac", pot: 1, nota: "Poi tiro salvezza di DES (CD 13) per riprenderla al volo: se riesci, il tuo prossimo attacco fa +6 laceranti; se no, spendi l'azione bonus per recuperarla." }
    ],
    "Pugni Aetherici": [
      { id: "schianto", n: "Schianto Titanico", tipo: "sto", pot: 1, nota: "Da vicino." },
      { id: "laser", n: "Laser Aetherico", tipo: "mir", pot: 1, nota: "La CD per colpire sale di 2 ogni 5 quadretti di distanza." }
    ],
    "Lame a Catena": [
      { id: "schiantor", n: "Schianto Rovinoso", tipo: "mir", pot: 1, vicine: 1, nota: "A distanza di un movimento, sulla parte che scegli." },
      { id: "slancio", n: "Slancio Rovinoso", tipo: "lac", pot: 1, nota: "A distanza di un movimento; poi finisci sul lato opposto del mostro." }
    ]
  };
  const CELLE = [
    { n: "Re del Knockout",     p: [50, 100], quando: "contro un Behemoth stordito" },
    { n: "Cacciatore di Aether", p: [50, 100], quando: "contro un Behemoth aethercaricato" },
    { n: "Cacciatore Furioso",  p: [50, 100], quando: "contro un Behemoth infuriato" },
    { n: "Tempesta di Lame",    p: [20, 50], tipo: "mir" },
    { n: "Sopraffazione",       p: [20, 50], tipo: "sto" },
    { n: "Acido",               p: [20, 50], tipo: "lac" }
  ];

  const STATI_ATT = {
    frenesia:      { n: "💢 Frenesia", fx: "modificatore FOR +8, celle spente", FOR: 8 },
    ghiacciato:    { n: "❄️ Ghiacciato", fx: "modificatore DES −3", DES: -3 },
    ibernato:      { n: "❄️ Ibernato", fx: "modificatore DES −5", DES: -5 },
    sovraesposto:  { n: "☀️ Sovraesposto", fx: "svantaggio ai tiri di DES", svDES: true },
    elettrificato: { n: "⚡ Elettrificato", fx: "niente azioni bonus", noBonus: true },
    fulminato:     { n: "⚡ Fulminato", fx: "niente azioni bonus", noBonus: true },
    stordito:      { n: "💫 Stordito", fx: "al primo turno non puoi agire, al secondo non puoi muoverti", avviso: true }
  };
  var $ = function(i){ return document.getElementById(i); };
  function esc(t){ return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function segno(v){ return (v >= 0 ? "+" : "") + v; }
  function d(n){ var a = new Uint32Array(1); crypto.getRandomValues(a); return 1 + (a[0] % n); }
  function lancia(n, f){ var L = []; for(var j = 0; j < n; j++) L.push(d(f)); return L; }
  function intero(x){ var v = parseInt(x, 10); return isNaN(v) ? null : v; }
  function bonus(v){ return v == null ? 0 : Math.floor((v - 10) / 2); }
  function perEccesso(x){ return Math.ceil(x - 1e-9); }
  function pgK(){ try { return scCur; } catch(e){ return ""; } }
  function lottaVera(){ return typeof window.grLotta === "function" ? window.grLotta() : ""; }
  /* scontro misto (16/12/2026): Behemoth e NPC insieme. Il bersaglio lo dice il pulsante premuto (colonna «Contro i Behemoth»
     o «Contro NPC» nel riquadro dell'arma); le abilità e le cariche valgono solo contro i Behemoth */
  function lotta(){ var l = lottaVera(); return l === "misto" ? "beh" : l; }

  /* scelte di chi tira: restano finché non le cambia (per personaggio) */
  var OPZ = {};
  function opz(){ var k = pgK(); if(!OPZ[k]){ var o = null; try { o = JSON.parse(localStorage.getItem("tcj-ss-danni-" + k) || "null"); } catch(e){} OPZ[k] = Object.assign({ el: 0, testa: false, fre: false, crit: false, cel: [], quad: 6 }, o || {}); OPZ[k].crit = false; } return OPZ[k]; }
  function salvaOpz(){ try { var o = Object.assign({}, opz()); delete o.crit; localStorage.setItem("tcj-ss-danni-" + pgK(), JSON.stringify(o)); } catch(e){} }

  function dati(){
    var arma = ($("sc-wcat") || {}).value; if(!ARMI[arma]) return null;
    var lvl = intero(($("sc-lvl") || {}).value) || 1;
    var n = lvl <= 5 ? 1 : lvl <= 10 ? 2 : lvl <= 15 ? 3 : lvl <= 20 ? 4 : 6;
    var FOR = intero(($("scv-FOR") || {}).value), DESb = intero(($("scv-DES") || {}).value);
    var DES = DESb == null ? null : DESb + ARMI[arma].des;
    /* limiti delle celle per rango (js/crescita.js del sito): le celle oltre il limite non contano nei danni,
       e le celle di Forza al +6 prima del Maestro valgono +3. Uguale al bot */
    var LIM = typeof window.cellRegole === "function" ? window.cellRegole() : null, nF = 0;
    var FORZA = CELLE.map(function(x){ return x.n.toLowerCase(); }).concat(["lavoro di squadra", "incremento aetherico"]);
    var celle = [0, 1, 2, 3, 4, 5].map(function(i){
      var v = String((($("sc-cella-" + i) || {}).value) || "").trim(); if(!v) return null;
      var m = /^(.*?)\s*\+\s*([36])\s*$/.exec(v), nome = (m ? m[1] : v).toLowerCase(), lv = m ? +m[2] : 3;
      if(LIM){
        if(i >= LIM.slot) return null;
        if(FORZA.some(function(f){ return nome.indexOf(f) === 0 || f.indexOf(nome) === 0; })){ nF++; if(nF > LIM.forza) return null; if(lv === 6 && !LIM.f6) lv = 3; }
      }
      var c = CELLE.filter(function(x){ return nome.indexOf(x.n.toLowerCase()) === 0 || x.n.toLowerCase().indexOf(nome) === 0; })[0];
      return c ? { n: c.n, p: c.p[lv === 6 ? 1 : 0], tipo: c.tipo, quando: c.quando } : null;
    }).filter(Boolean);
    var st = (typeof window.grStatiDi === "function" ? window.grStatiDi(pgK()) : []).filter(function(id){ return STATI_ATT[id]; });
    var a2 = String((($("sc-arma2t") || {}).value) || "").toLowerCase() === "arco";
    /* armi di supporto: dal 15/12 salgono insieme all'arma principale, a inizio rango (6, 11, 16, 21) */
    var fa = lvl <= 5 ? 0 : lvl <= 10 ? 1 : lvl <= 15 ? 2 : lvl <= 20 ? 3 : 4;
    var sup = a2 ? { n: "Arco aetherico", colpi: 1, dadi: 2, f: [4, 6, 8, 10, 12][fa] }   /* 2 dadi, 3 token */
                 : { n: "Pistola aetherica", colpi: fa + 1, f: 4 };
    return { arma: arma, A: ARMI[arma], lvl: lvl, n: n, FOR: FOR, DES: DES, DESb: DESb, celle: celle, st: st, sup: sup };
  }
  function effetti(D, o){
    var dF = 0, dD = 0; D.st.forEach(function(id){ dF += STATI_ATT[id].FOR || 0; dD += STATI_ATT[id].DES || 0; });
    var fre = o.fre || D.st.indexOf("frenesia") >= 0;
    if(o.fre && D.st.indexOf("frenesia") < 0) dF += 8;
    return { bFOR: bonus(D.FOR) + dF, bDES: bonus(D.DES) + dD, fre: fre };
  }
  /* le percentuali contro i Behemoth: colpo potenziato, celle (niente in Frenesia), elemento */
  function percentuali(D, o, tipo, pot){
    var L = [], tot = 0;
    if(pot){ L.push("colpo potenziato +50%"); tot += 50; }
    if(!effetti(D, o).fre) D.celle.forEach(function(c){ var on = c.tipo ? c.tipo === tipo : o.cel.indexOf(c.n) >= 0; if(on){ L.push(c.n + " +" + c.p + "%"); tot += c.p; } });
    if(o.el === 1){ L.push("elemento opposto +25%"); tot += 25; }
    if(o.el === -1){ L.push("stesso elemento −25%"); tot -= 25; }
    return { L: L, tot: tot };
  }

  /* un colpo: x = { tipo, ab } oppure { sup: true }. Restituisce testo e totale */
  function colpo(x){
    var D = dati(); if(!D) return;
    var o = opz(), mod = x.npc === true ? "p" : x.npc === false ? "b" : lotta() === "npc" ? "p" : "b", E = effetti(D, o), A = D.A;
    var AB = x.ab ? (ABIL[D.arma] || []).filter(function(y){ return y.id === x.ab; })[0] : null;
    var nome = AB ? AB.n : x.sup ? D.sup.n : mod === "p" ? "Attacco con " + D.arma.toLowerCase() : (TIPI[x.tipo] ? "Colpo " + TIPI[x.tipo].n.toLowerCase() : D.arma);
    var righe = [], tot = 0, formula = "", crit = false, riga = "";
    if(mod === "b" && !effetti(D, o).fre && D.st.indexOf("frenesia") >= 0 && D.celle.length) righe.push("🚫 In Frenesia le celle non funzionano");
    if(x.sup){
      var W = D.sup, somma = 0, dd = [];
      if(W.dadi === 2){   /* freccia: 2 dadi; un dado al massimo = critico, tutti e due al massimo */
        var a1 = d(W.f), a2 = d(W.f); crit = o.crit || a1 === W.f || a2 === W.f; somma = crit ? 2 * W.f : a1 + a2;
        formula = "2d" + W.f; riga = a1 + " + " + a2;
        righe.push(W.n + " · 1 freccia: 2D" + W.f + " [" + a1 + ", " + a2 + "]" + (crit ? " → CRITICO " : " = ") + somma);
        righe.push("🔸 Freccia elementale: 3 token (nessuno se il bersaglio è a meno di 5 quadretti)");
      } else {
        for(var j = 0; j < W.colpi; j++){ var v = d(W.f), c = o.crit || v === W.f; if(c) crit = true; dd.push(c ? W.f + "!" : v); somma += c ? W.f : v; }
        formula = W.colpi + "d" + W.f; riga = dd.join(" + ");
        righe.push(W.n + " · " + W.colpi + (W.colpi > 1 ? " colpi" : " colpo") + ": [" + dd.join(", ") + "]" + (W.colpi > 1 ? " · se un colpo va a vuoto togli i suoi danni" : ""));
        righe.push("🔸 Proiettile elementale: 1 token per raffica");
      }
      tot = somma;
    } else {
      var L = lancia(D.n, A.f); formula = D.n + "d" + A.f; riga = L.join(" + ");
      crit = o.crit || L.some(function(v){ return v === A.f; });
      var dadi = crit ? L.length * A.f : L.reduce(function(a, v){ return a + v; }, 0);
      var tipo = AB ? AB.tipo : x.tipo;
      if(AB && AB.solo){ righe.push(D.n + "D" + A.f + " [" + L.join(", ") + "]" + (crit ? " → CRITICO" : "") + " · solo i dadi dell'arma"); tot = dadi; }
      else if(mod === "p"){
        /* contro umanoidi (Manuale, cap. 21): danni = dadi dell'arma + FOR; niente celle, niente elemento, niente modificatori dell'arma */
        var base = dadi + E.bFOR;
        righe.push(D.n + "D" + A.f + " [" + L.join(", ") + "]" + (crit ? " → CRITICO " + dadi : " = " + dadi) + " · FOR " + segno(E.bFOR) + " = " + base);
        tot = base;
      } else {
        var T = TIPI[tipo], bon = T.st === "FOR" ? E.bFOR : E.bDES, base2 = dadi + bon;
        var P = percentuali(D, o, tipo, AB ? AB.pot : false), parz = perEccesso(base2 * (1 + P.tot / 100));
        var quad = AB && AB.quad ? Math.min(6, o.quad || 6) : 0;
        righe.push(T.n + (o.testa && tipo === "sto" ? " sulla testa" : "") + ": " + D.n + "D" + A.f + " [" + L.join(", ") + "]" + (crit ? " → CRITICO " + dadi : " = " + dadi) + " · " + T.st + " " + segno(bon) + " = " + base2);
        if(P.tot) righe.push("✖ " + P.L.join(", ") + " = " + segno(P.tot) + "% → " + parz);
        if(quad) righe.push("➕ rincorsa (" + quad + " quadretti) +" + quad);
        tot = parz + quad;
        if(tipo === "sto" && o.testa) righe.push("🌀 Allo stordimento (testa +50%): " + (perEccesso(base2 * (1 + (P.tot + 50) / 100)) + quad));
        if(AB && AB.vicine) righe.push("🔗 3 parti vicine, tutte diverse: " + Math.max(0, tot - 4) + " ciascuna");
      }
      if(AB) righe.unshift("✨ Abilità · " + (AB.tipo ? TIPI[AB.tipo].n.toLowerCase() + " · " : "") + "3 cariche consumate");
      else if(mod !== "p"){ var mx = o.crit ? A.f : Math.max.apply(null, L), car = mx >= A.c[1] ? 2 : mx >= A.c[0] ? 1 : 0; righe.push("⚡ " + (car ? "+" + car + (car === 1 ? " carica" : " cariche") : "nessuna carica")); }   /* le cariche solo contro i Behemoth */
    }
    var testa = (mod === "p" ? "🗡 contro NPC (umani e Slayer)" : "🐉 contro un Behemoth") + (D.st.length ? " · stati: " + D.st.join(", ") : "");
    righe.unshift(testa);
    var bott = !!o.crit;   /* critico forzato col pulsante: va segnato ovunque */
    if(bott){ righe.splice(1, 0, "⚠ Critico col pulsante"); nome += " ⚠ critico col pulsante"; }
    if(o.crit){ o.crit = false; disegna(); }
    if(typeof window.ssMostraTiro === "function")
      window.ssMostraTiro(nome, formula, riga, tot, '<div class="ss-es-dn">' + righe.map(function(r){ return "<div>" + esc(r) + "</div>"; }).join("") + "</div>", crit ? "su" : "", righe.join("\n"), nome + ": " + tot + " danni (" + formula + ")");
  }

  /* tiro per colpire: contro un Behemoth 1D20 + bonus del tipo d'attacco (DES con il modificatore dell'arma, FOR per lo stordente),
     CD = 5 + bonus DES del mostro; contro NPC e Slayer 1D20 + bonus DES SENZA il modificatore dell'arma, CD 13 (Manuale, «Tiri fondamentali»). */
  function bonusColpo(D, o, tipo, npc){
    var E = effetti(D, o), dD = E.bDES - bonus(D.DES);   /* gli stati che tolgono DES */
    if(npc) return { b: bonus(D.DESb) + dD, st: "DES", sv: D.st.indexOf("sovraesposto") >= 0 };   /* contro umanoidi: DES senza il modificatore dell'arma, qualunque tipo */
    var c = TIPI[tipo].c; return { b: c === "FOR" ? E.bFOR : E.bDES, st: c, sv: c === "DES" && D.st.indexOf("sovraesposto") >= 0 };
  }
  function colpire(tipo, npcF){
    var D = dati(); if(!D) return;
    var o = opz(), npc = npcF == null ? lotta() === "npc" : !!npcF, B = bonusColpo(D, o, tipo, npc);
    var a = d(20), b2 = B.sv ? d(20) : null, nat = b2 == null ? a : Math.min(a, b2), tot = nat + B.b;
    var nome = "Per colpire" + (npc ? "" : " · colpo " + TIPI[tipo].n.toLowerCase());
    var righe = [npc ? "🗡 contro umanoidi: CD 13 · 1D20 + DES (senza il modificatore dell'arma)" : "🐉 contro un Behemoth: CD = 5 + bonus DES del mostro (sulla Plancia)",
      "1D20 [" + a + (b2 != null ? ", " + b2 + "] svantaggio (sovraesposto) → " + nat : "]") + " " + B.st + " " + segno(B.b) + " = " + tot];
    if(nat === 20) righe.push("✨ 20 naturale"); if(nat === 1) righe.push("💀 1 naturale");
    if(typeof window.ssMostraTiro === "function")
      window.ssMostraTiro(nome, "1d20 " + segno(B.b), String(nat) + " " + segno(B.b), tot, '<div class="ss-es-dn">' + righe.map(function(r){ return "<div>" + esc(r) + "</div>"; }).join("") + "</div>", nat === 20 ? "su" : nat === 1 ? "giu" : "", righe.join("\n"), nome + ": " + tot);
  }

  /* il riquadro: il testo delle abilità resta (come sul sito completo) e accanto a ogni abilità c'è il suo tiro */
  var RL = ["Lv 1–5", "Lv 6–10", "Lv 11–15", "Lv 16–20", "Lv 21–30"];
  function riga(t){ return esc(t); }
  /* Elemento, condizioni delle celle e «Abilità aggiuntive» (sulla testa, Frenesia, Critico): valgono per l'attacco normale e per le abilità */
  function opzioni(D, o, npc, E, b){
    var h = '<div class="ss-dn-opz">';
    if(!npc){
      h += '<span class="ss-dn-g"><small>Elemento</small>' + b("el:1", "Opposto +25%", o.el === 1) + b("el:0", "Neutro", o.el === 0) + b("el:-1", "Stesso −25%", o.el === -1) + '</span>';
      var cond = E.fre ? [] : D.celle.filter(function(c){ return !c.tipo; });
      if(cond.length) h += '<span class="ss-dn-g"><small>Il Behemoth è…</small>' + cond.map(function(c){ return b("cel:" + c.n, esc(c.quando.replace("contro un Behemoth ", "")) + " · " + esc(c.n) + " +" + c.p + "%", o.cel.indexOf(c.n) >= 0); }).join("") + '</span>';
    }
    h += '<span class="ss-dn-g"><small>Abilità aggiuntive</small>'
      + (npc ? "" : b("testa", "🎯 Sulla testa · attacco stordente +50%", o.testa, ' title="Vale solo per gli attacchi stordenti"'))
      + (D.st.indexOf("frenesia") < 0 ? b("fre", "💢 Frenesia", o.fre) : "") + b("crit", "💥 Critico", o.crit) + '</span>';
    var cel = npc || E.fre ? [] : D.celle.filter(function(c){ return c.tipo; });
    h += '<p class="ss-dn-v">' + D.n + "D" + D.A.f + " · FOR " + segno(E.bFOR) + (npc ? "" : " · DES " + segno(E.bDES)) + (npc ? " · niente celle contro umanoidi" : E.fre ? " · celle spente (Frenesia)" : cel.length ? " · " + cel.map(function(c){ return c.n + " +" + c.p + "% (" + TIPI[c.tipo].n.toLowerCase() + ")"; }).join(", ") : "") + '</p></div>';
    return h;
  }
  function disegna(){
    var box = $("sc-winfo"); if(!box) return;
    var D = dati(), W = D && typeof WD !== "undefined" ? WD.filter(function(w){ return w.n === D.arma; })[0] : null;
    if(!D || !W){ var h0 = '<div class="sc-wempty">Scegli la categoria dell’arma principale per vederne qui abilità, danni e cariche, con i tiri.</div>'; if(box._h !== h0){ box._h = h0; box.innerHTML = h0; } return; }
    var o = opz(), npc = lotta() === "npc", E = effetti(D, o), AB = ABIL[D.arma] || [], tipoSc = TIPI[o.tipo] ? o.tipo : (D.A.tipi[0] || "mir");
    var b = function(a, testo, on, extra){ return '<button type="button" class="ss-dn-b' + (on ? " on" : "") + '" data-a="' + a + '"' + (extra || "") + '>' + testo + '</button>'; };
    var blocca = car() < 3 ? ' disabled title="Servono 3 cariche"' : "";
    var tiro = function(x, etichetta){
      if(npc) return '<span class="ss-dn-no">solo contro i Behemoth</span>';
      var tp = x.tipo ? '<span class="ss-dn-tp t-' + x.tipo + '">' + TIPI[x.tipo].n + '</span>' : "";
      if(x.nodmg) return '<span class="ss-dn-az">' + tp + b("usa:" + x.id, "✦ Usa · " + esc(etichetta || "") + " <small>−3</small>", false, blocca || ' title="Niente danni: consuma 3 cariche"') + '</span>';
      return '<span class="ss-dn-az">' + tp + (x.tipo && !x.solo ? b("abc:" + x.id, "🎯 Per colpire", false, blocca || ' title="1D20 + ' + TIPI[x.tipo].c + '"') : "")
        + b("ab:" + x.id, "🎲 " + esc(etichetta || "Tira") + " <small>−3</small>", false, blocca || ' title="' + esc(x.n) + ' · consuma 3 cariche"') + '</span>'; };
    var ri = Math.max(0, ["novizio","cacciatore","discepolo","maestro","fenice"].indexOf(((typeof scGv === "function") ? scGv("sc-rango") : "") || ""));
    var h = '<div class="ss-dn' + (npc ? " npc" : "") + '">';
    if(lottaVera() === "misto") h += '<div class="ss-dn-bers"><span>⚔ Scontro misto · le abilità e le cariche valgono solo contro i Behemoth</span></div>';
    /* testa: arma, dadi per livello, tiri dell'attacco base */
    h += '<div class="sc-wh"><b>' + esc(W.n) + '</b><span>' + esc(W.t) + '</span></div>';
    h += '<div class="sc-wtr">' + W.tr.map(function(d, i){ return '<div class="' + (D.n && i === [1,2,3,4,6].indexOf(D.n) ? "on" : "") + '"><small>' + RL[i] + '</small>' + esc(d) + '</div>'; }).join("") + '</div>';
    /* l'attacco normale (per colpire, attacca, tipo di attacco) sta nel riquadro dell'arma: vedi disegnaArma() più sotto.
       Qui solo le abilità, ognuna col suo tipo fisso (Manuale, cap. 5: «Schianto Titanico (stordente)» ecc.) */
    if(npc) h += '<div class="ss-dn-tipo"><span class="ss-dn-no">contro umanoidi le abilità non si usano: niente cariche</span></div>';
    else if(car() < 3) h += '<div class="ss-dn-tipo ss-dn-blocco"><span>🔒 Abilità bloccate: servono <b>3 cariche</b> (ne hai ' + car() + '). Le cariche sono nel riquadro dell\'arma.</span></div>';
    /* scelte che valgono per tutti i tiri (le stesse anche nel riquadro dell'arma) */
    h += opzioni(D, o, npc, E, b);
    h += '<div class="sc-wch">Cariche: ' + esc(W.ch) + '</div>';
    if(W.bm) h += '<div class="sc-wsp bm"><div class="ss-dn-tx"><b>Mossa bonus</b>' + (W.bm.d ? '<div>' + riga(W.bm.d) + '</div>' : "") + (W.bm.r || []).map(function(r){ return '<div><i>' + riga(r[0]) + ':</i> ' + riga(r[1]) + '</div>'; }).join("") + '</div></div>';
    /* le abilità: testo a sinistra, tiri di lato */
    W.sp.forEach(function(sp){
      var mie = AB.filter(function(x){ return x.n.indexOf(sp.n) === 0; }), usati = [];
      var righe = (sp.d ? '<div>' + riga(sp.d) + '</div>' : "") + (sp.r || []).map(function(r){
        var k = String(r[0]).toLowerCase(), x = mie.filter(function(y){ return /vicino/.test(k) ? /da vicino/.test(y.n) : /lontano/.test(k) ? /da lontano/.test(y.n) : false; })[0];
        if(x) usati.push(x.id);
        return '<div class="ss-dn-r"><span><i>' + riga(r[0]) + ':</i> ' + riga(r[1]) + '</span>' + (x ? tiro(x, r[0]) : "") + '</div>';
      }).join("");
      var resto = mie.filter(function(x){ return usati.indexOf(x.id) < 0; });
      var lato = resto.map(function(x){ return tiro(x, x.n.indexOf(" · ") > 0 ? x.n.split(" · ")[1] : "Tira"); }).join("");
      if(resto.some(function(x){ return x.quad; })) lato += '<span class="ss-dn-q"><small>Quadretti di rincorsa</small>' + [1, 2, 3, 4, 5, 6].map(function(n){ return b("quad:" + n, String(n), (o.quad || 6) === n); }).join("") + '</span>';
      h += '<div class="sc-wsp"><div class="ss-dn-tx"><b>' + esc(sp.n) + (sp.tp ? " · " + esc(sp.tp) : "") + '</b>' + righe + '</div>' + (lato ? '<div class="ss-dn-lato">' + lato + '</div>' : "") + '</div>';
    });
    h += '</div>';
    if(box._h !== h){ box._h = h; box.innerHTML = h; }
  }
  /* cariche aetheriche: il contatore del riquadro dell'arma (CH_N in js/area-giocatori.js del sito della campagna) */
  function car(){ try { return CH_N; } catch(e){ return 0; } }
  /* ⚔ riquadro dell'arma, sotto le cariche: l'attacco normale, con la scelta del tipo (mirato, lacerante, stordente) */
  function disegnaArma(){
    [].forEach.call(document.querySelectorAll('#scheda .sc-wrap [data-pz="arma1"], #ss-ov [data-pz="arma1"]'), function(c){
      var el = c.querySelector(".ss-dn-arma");
      if(!el){ el = document.createElement("div"); el.className = "ss-dn-arma"; var bar = c.querySelector(":scope > .ss-bar"); c.insertBefore(el, bar); }
      var D = dati(), h;
      if(!D) h = '<div class="sc-wempty">Scegli la categoria dell’arma per attaccare da qui.</div>';
      else {
        /* 16/12/2026: due colonne, «Contro i Behemoth» e «Contro NPC». Nello scontro si vede solo quella che serve
           (con lo scontro misto o senza scontro tutte e due); il bersaglio lo dice il pulsante premuto */
        var o = opz(), L = lottaVera(), tipoSc = TIPI[o.tipo] ? o.tipo : (D.A.tipi[0] || "mir");
        var vediB = L !== "npc", vediN = L !== "beh", due = vediB && vediN;
        var BB = bonusColpo(D, o, tipoSc, false), BN = bonusColpo(D, o, tipoSc, true);
        var b = function(a, testo, on, extra){ return '<button type="button" class="ss-dn-b' + (on ? " on" : "") + '" data-a="' + a + '"' + (extra || "") + '>' + testo + '</button>'; };
        h = '<span class="sc-lbl">Attacco</span>';
        if(L === "misto") h += '<div class="ss-dn-bers"><span>⚔ Scontro misto: usa la colonna del bersaglio che stai colpendo</span></div>';
        else if(L) h += '<div class="ss-dn-bers"><span>' + (L === "beh" ? "🐉 Scontro contro un Behemoth" : "🗡 Scontro contro NPC") + ': qui vedi solo i tiri che servono</span></div>';
        h += '<div class="ss-dn-col' + (due ? " due" : "") + '">';
        if(vediB) h += '<div class="ss-dn-c beh"><div class="ss-dn-ct">🐉 Contro i Behemoth</div>'
          + '<div class="ss-dn-tipo"><small>Tipo di attacco</small>' + ["mir", "lac", "sto"].map(function(t){ return b("tipo:" + t, TIPI[t].n + ' <i>(' + TIPI[t].st + ')</i>', tipoSc === t); }).join("") + '</div>'
          + '<div class="ss-dn-base">' + b("colpo:" + tipoSc, "🎯 Per colpire · 1D20 " + BB.st + " " + segno(BB.b) + (BB.sv ? " (svantaggio)" : ""), false, ' title="CD = 5 + bonus DES del Behemoth"')
          + b("t:" + tipoSc, "🎲 Attacca · colpo " + TIPI[tipoSc].n.toLowerCase() + (tipoSc === "sto" && o.testa ? " sulla testa" : ""), false) + '</div>'
          + '<p class="ss-dn-v">CD = 5 + bonus DES del Behemoth · danni + ' + TIPI[tipoSc].st + ', poi le percentuali (elemento, celle) · le cariche si guadagnano solo qui</p>'
          + '</div>';
        if(vediN) h += '<div class="ss-dn-c npc"><div class="ss-dn-ct">🗡 Contro NPC <small>(umani e Slayer)</small></div>'
          + '<div class="ss-dn-tipo"><small>Tipo di attacco</small>' + ["mir", "lac", "sto"].map(function(t){ return b("nonpc:" + t, TIPI[t].n, false, ' aria-disabled="true" title="Contro gli NPC non ci sono tipi di attacco"'); }).join("") + '</div>'
          + (el._msg ? '<p class="ss-dn-msg">🚫 ' + esc(el._msg) + '</p>' : "")
          + '<div class="ss-dn-base">' + b("colpon", "🎯 Per colpire · 1D20 DES " + segno(BN.b) + (BN.sv ? " (svantaggio)" : ""), false, ' title="CD 13"')
          + b("princ", "🎲 Attacca", false) + b("sup", "🎲 " + esc(D.sup.n) + " " + (D.sup.dadi || D.sup.colpi) + "D" + D.sup.f, false) + '</div>'
          + '<p class="ss-dn-v">CD 13 · per colpire DES senza il modificatore dell\'arma · danni = dadi + FOR · niente celle, elemento, cariche né tipi di attacco</p>'
          + '</div>';
        h += '</div><div class="ss-dn">' + opzioni(D, o, !vediB, effetti(D, o), b) + (due ? '<p class="ss-dn-v">Elemento, celle e «sulla testa» contano solo nella colonna dei Behemoth.</p>' : "") + '</div>';
      }
      if(el._h !== h){ el._h = h; el.innerHTML = h; }
    });
  }
  /* quando cambiano le cariche si aggiornano subito i due riquadri (abilità sbloccate o no) */
  if(typeof window.chRender === "function" && !window.chRender._ss){
    var chR = window.chRender; window.chRender = function(){ var r = chR.apply(this, arguments); setTimeout(function(){ disegna(); disegnaArma(); }, 0); return r; }; window.chRender._ss = true;
  }
  window.wpnRender = function(){
    var sel = $("sc-wcat"); if(!sel) return;
    if(sel.options.length < 2 && typeof WD !== "undefined"){ sel.innerHTML = '<option value="">— scegli la categoria —</option>' + WD.map(function(w){ return '<option value="' + w.n + '">' + w.n + '</option>'; }).join(""); sel.value = sel.dataset.v || ""; }
    disegna(); disegnaArma();
  };
  document.addEventListener("click", function(e){
    var x = e.target.closest && e.target.closest("#sc-winfo .ss-dn-b[data-a], .ss-dn-arma .ss-dn-b[data-a]"); if(!x || x.disabled) return;
    e.preventDefault();
    var a = x.getAttribute("data-a"), o = opz(), p = a.split(":"), v = a.slice(p[0].length + 1);
    var box = x.closest(".ss-dn-arma");
    if(p[0] === "nonpc"){   /* contro gli NPC i tipi di attacco non esistono: lo spiego invece di tirare */
      if(box) box._msg = "Il colpo " + TIPI[v].n.toLowerCase() + " non si può fare contro gli NPC: contro umani e Slayer non ci sono attacchi mirati, laceranti o stordenti. Si colpisce con 1D20 + DES (CD 13) e i danni sono i dadi dell'arma + FOR.";
      disegnaArma(); return;
    }
    if(box && box._msg){ box._msg = ""; setTimeout(disegnaArma, 0); }
    if(p[0] === "t") return colpo({ tipo: v, npc: false });
    if(p[0] === "colpo") return colpire(v, false);
    if(p[0] === "colpon") return colpire(TIPI[o.tipo] ? o.tipo : "mir", true);
    /* le abilità: solo con 3 cariche, che si consumano quando la si usa (tiro dei danni o «Usa») */
    if(p[0] === "ab" || p[0] === "abc" || p[0] === "usa"){
      if(car() < 3) return;
      var AB = (ABIL[(dati() || {}).arma] || []).filter(function(y){ return y.id === v; })[0]; if(!AB) return;
      if(p[0] === "abc") return colpire(AB.tipo);
      if(typeof window.chUse === "function") window.chUse();
      if(p[0] === "usa"){ if(typeof window.ssMostraTiro === "function") window.ssMostraTiro(AB.n, "", "cariche", "−3", '<div class="ss-es-dn"><div>✨ Abilità usata: 3 cariche consumate</div>' + (AB.nota ? "<div>" + esc(AB.nota) + "</div>" : "") + "</div>", "", AB.n + ": 3 cariche consumate", AB.n + " (−3 cariche)"); return; }
      return colpo({ ab: v });
    }
    if(p[0] === "princ") return colpo({ tipo: "lac", npc: true });
    if(p[0] === "sup") return colpo({ sup: true, npc: true });
    if(p[0] === "el") o.el = +v;
    else if(p[0] === "cel"){ var i = o.cel.indexOf(v); if(i >= 0) o.cel.splice(i, 1); else o.cel.push(v); }
    else if(p[0] === "quad") o.quad = +v;
    else if(p[0] === "testa") o.testa = !o.testa;
    else if(p[0] === "tipo") o.tipo = v;   /* «sulla testa» resta scelto: vale solo quando l'attacco è stordente */
    else if(p[0] === "fre") o.fre = !o.fre;
    else if(p[0] === "crit") o.crit = !o.crit;
    salvaOpz(); disegna(); disegnaArma();
  });
  /* si aggiorna quando cambiano arma, livello, caratteristiche, celle, personaggio o tipo di combattimento */
  function tutti(){ disegna(); disegnaArma(); }
  document.addEventListener("change", function(e){ var t = e.target; if(t && t.id && /^(sc-wcat|sc-lvl|scv-FOR|scv-DES|sc-cella-\d|sc-arma2t)$/.test(t.id)) setTimeout(tutti, 30); }, true);
  document.addEventListener("input", function(e){ var t = e.target; if(t && t.id && /^(sc-lvl|scv-FOR|scv-DES)$/.test(t.id)) setTimeout(tutti, 30); }, true);
  window.addEventListener("tcj-lotta", tutti);
  setInterval(function(){ if(!document.hidden && $("sc-winfo")) tutti(); barra(); }, 3000);
  /* in modalità combattimento, sopra la scheda: «Combattimento contro 🐉 Behemoth / 🗡 NPC» (lo cambia solo il Master) */
  function barra(){
    var w = document.querySelector("#scheda .sc-wrap:not(.am-clone)"); if(!w || typeof window.grLottaBar !== "function") return;
    var el = document.querySelector("#scheda .ss-lotta-barra");
    if(!el){ el = document.createElement("div"); el.className = "ss-lotta-barra"; w.parentNode.insertBefore(el, w); }
    window.grLottaBar(el);
    /* sotto: i tiri che si possono fare in questo scontro (16/12), diversi contro un Behemoth o contro gli NPC */
    var g = document.querySelector("#scheda .ss-tiri-guida");
    if(!g){ g = document.createElement("details"); g.className = "ss-tiri-guida"; g.open = true; el.insertAdjacentElement("afterend", g); }
    var l = typeof window.grLotta === "function" ? window.grLotta() : "", h = '<summary>🎲 I tiri ' + (l === "npc" ? "contro gli NPC" : l === "beh" ? "contro il Behemoth" : l === "misto" ? "· scontro misto" : "in combattimento") + '</summary><ul>'
      + (typeof window.grTiriTesto === "function" ? window.grTiriTesto() : "") + '</ul>';
    if(g._h !== h){ g._h = h; g.innerHTML = h; }
  }
  window.addEventListener("tcj-lotta", barra);
})();

/* ================= 👑 Master: Plancia Behemoth e umanoidi accanto, foto su Telegram (5/12) =================
   Un pulsante «👑 Master» accanto ad Athena, Pan Lan e Asonnes. Lo usa solo il Master (con il suo token):
   per i player resta spento. Mostra la Plancia dei Behemoth e il Generatore di umanoidi uno accanto all'altro
   (con «⚔ Aggiungi allo scontro» e i tiri), e sotto «Mostra su Telegram» (personaggi e cartella). */
(function(){
  "use strict";
  var M = typeof TCJ_MASTER !== "undefined" && !!TCJ_MASTER;
  var box = document.getElementById("ss-master");
  function tasto(){
    var t = document.getElementById("sc-tabs"); if(!t) return;
    var b = t.querySelector(".ss-mtab");
    if(!b){
      b = document.createElement("button"); b.type = "button"; b.className = "sc-tab ss-mtab";
      b.innerHTML = '<span aria-hidden="true">👑</span> Master';
      if(!M){ b.disabled = true; b.title = "Solo per il Master"; }
      t.appendChild(b);
    }
    b.classList.toggle("active", document.documentElement.classList.contains("ss-master-on"));
    b.setAttribute("aria-pressed", String(document.documentElement.classList.contains("ss-master-on")));
  }
  function apri(on){
    if(!M || !box) return;
    var t = document.getElementById("sc-tabs");
    if(on && t && box.previousElementSibling !== t) t.insertAdjacentElement("afterend", box);
    box.hidden = !on;
    /* in cima alla vista Master: contro chi si combatte (sceglierlo accende lo scontro) */
    if(on && !box.querySelector(".ss-m-lotta")){ var lb = document.createElement("div"); lb.className = "ss-m-lotta"; box.insertBefore(lb, box.firstChild); }
    if(on && typeof window.grLottaBar === "function") window.grLottaBar(box.querySelector(".ss-m-lotta"));
    if(on) box.querySelectorAll("#m-plancia, #m-npcgen").forEach(function(sec){ sec.classList.add("open"); var h = sec.querySelector(".msec-head"); if(h) h.setAttribute("aria-expanded", "true"); });
    document.documentElement.classList.toggle("ss-master-on", on);
    try { sessionStorage.setItem("tcj-ss-master", on ? "1" : "0"); } catch(e){}
    tasto();
  }
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest("#sc-tabs button, #sc-tabs .sc-tab"); if(!b) return;
    if(b.classList.contains("ss-mtab")){ e.preventDefault(); e.stopPropagation(); apri(!document.documentElement.classList.contains("ss-master-on")); }
    else if(document.documentElement.classList.contains("ss-master-on")) apri(false);
  }, true);
  tasto();
  new MutationObserver(tasto).observe(document.getElementById("sc-tabs") || document.body, { childList: true });
  window.addEventListener("load", function(){ tasto(); try { if(sessionStorage.getItem("tcj-ss-master") === "1") apri(true); } catch(e){} });
})();
