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
    v.forEach(function(x, i){ var p = pt(i, R * Math.max(0.04, x / max)); h += '<circle class="ss-esa-p" cx="' + p[0] + '" cy="' + p[1] + '" r="3.2"/>'; });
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
