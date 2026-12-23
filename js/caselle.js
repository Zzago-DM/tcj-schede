/* 📱 Telefono: la scheda a caselle (23/12/2026), come la Plancia di comando della Zona Master.
   Ogni sezione è una casella piccola con icona, nome e i numeri che servono. Toccandola si apre a tutta larghezza, al suo
   posto, e le altre restano piccole; toccando il suo titolo si richiude. Quali sono aperte si ricorda per ogni personaggio
   e per ogni pagina, su questo dispositivo (tcj-ss-aperte-<pg>).
   Nella pagina Lotta anche il quadro del gruppo è una casella, in cima.

   Ordine: quello della scheda composta dal computer (✥ Componi, js/area-modifica.js del sito completo). Se da telefono se ne
   sceglie un altro vale quello: sta nella stessa chiave tcj-lay-<pg>, voce «tel», e va online con la scheda. Chi non ha
   mai cambiato l'ordine trova prima quello che serve in combattimento (PRIMA).
   Da computer non cambia niente: le caselle sono solo stile (css/scheda.css, «caselle») sotto i 760 px. */
(function(){
  if(!window.TCJ_PAGINA_SCHEDA) return;
  var H = document.documentElement, MQ = matchMedia("(max-width:760px)");
  /* chiave data-pz → [icona, nome breve] */
  var SEZ = {
    pv: ["❤️", "Punti Vita"], stati: ["🌀", "Stati alterati"], arma1: ["⚔️", "Arma principale"], abilita: ["✨", "Abilità arma"],
    nuclei: ["🔮", "Nuclei"], arma2: ["🏹", "Arma secondaria"], equip: ["🎒", "Equipaggia\u00admento"], livello: ["⭐", "Livello e Benny"],
    malus: ["📝", "Malus e note"], statistiche: ["📊", "Statistiche"], competenze: ["🎯", "Competenze"], licenza: ["🪪", "Licenza"],
    celle: ["💎", "Celle"], corone: ["👑", "Corone"], inventario: ["📦", "Inventario"], stivag: ["🧳", "Stiva del gruppo"],
    salvataggi: ["☁️", "Salvataggi"], note: ["📜", "Note personali"], diario: ["📔", "Diario"], incontri: ["🤝", "Incontri"]
  };
  var PRIMA = Object.keys(SEZ);
  /* l'ordine di partenza della scheda da computer: chi ce l'ha ancora non ha scelto niente */
  var CLASSICO = "licenza,livello,pv,malus,stati,statistiche,competenze,arma1,abilita,nuclei,arma2,equip,inventario,celle,corone,note,salvataggi";

  function $(id){ return document.getElementById(id); }
  function pg(){ try { return scCur || ""; } catch(e){ return ""; } }
  function pagina(){ return H.getAttribute("data-ss-pag") || "lotta"; }
  function wrap(){ return document.querySelector("#scheda .sc-wrap"); }
  function carta(k){ var w = wrap(); return w ? w.querySelector(':scope > [data-pz="' + k + '"]') : null; }
  function carte(){ var w = wrap(); return w ? [].slice.call(w.querySelectorAll(":scope > [data-pz]")).filter(function(c){ return SEZ[c.getAttribute("data-pz")]; }) : []; }
  function chiave(c){ return c.getAttribute("data-pz"); }
  function qui(c){ return pagina() === "lotta" ? c.getAttribute("data-lotta") === "1" : c.getAttribute("data-pag") === pagina(); }   /* sta nella pagina aperta adesso? */
  function leggi(k){ try { return JSON.parse(localStorage.getItem(k) || "null"); } catch(e){ return null; } }
  function suono(n){ try { if(typeof sfxPlay === "function") sfxPlay(n); } catch(e){} }
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function corto(s, n){ s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1).trim() + "…" : s; }
  function val(id){ var e = $(id); return e ? String(e.value == null ? "" : e.value).trim() : ""; }
  function testo(sel){ var e = document.querySelector(sel); return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; }

  /* ================= aperte e chiuse ================= */
  function aperte(){ return (leggi("tcj-ss-aperte-" + pg()) || {})[pagina()] || []; }   /* la prima volta sono tutte chiuse */
  function salvaAperte(l){ var a = leggi("tcj-ss-aperte-" + pg()) || {}; a[pagina()] = l; try { localStorage.setItem("tcj-ss-aperte-" + pg(), JSON.stringify(a)); } catch(e){} }
  function apri(k, on){
    var l = aperte().slice(), i = l.indexOf(k); if(on === undefined) on = i < 0;
    if(on && i < 0) l.push(k); else if(!on && i >= 0) l.splice(i, 1);
    salvaAperte(l); segna(); suono("paper"); return on;
  }
  /* dove finiscono le barre ferme in alto: quella del sito e quella degli strumenti oppure, a scontro aperto, quella dei turni
     (allora gli strumenti scorrono via con la pagina: in alto non c'è posto per tutto) */
  var turni = 0;
  function cima(){
    var n = document.querySelector("nav"), b = document.querySelector(".ss-tools"), t = $("gi-pop"), y = n ? n.offsetHeight : 0, q;
    var suTurni = !!(t && !t.hidden && H.hasAttribute("data-gi-pos") && (q = t.getBoundingClientRect()).height && q.top < innerHeight / 4 && q.width > innerWidth / 2);
    turni = suTurni ? Math.max(turni, Math.round(q.bottom)) : 0;
    if(H.classList.contains("ss-turni-alto") !== suTurni) H.classList.toggle("ss-turni-alto", suTurni);
    return Math.round(suTurni ? q.bottom + 4 : b ? Math.max(y, (parseFloat(getComputedStyle(b).top) || 0) + b.offsetHeight) : y);
  }
  /* porta la casella sotto le barre in alto, se non si vede tutta */
  function inVista(c, sempre){
    var su = cima() + 8, r = c.getBoundingClientRect(); if(!sempre && r.top >= su && r.bottom <= innerHeight - 70) return;
    scrollTo({ top: Math.max(0, r.top + scrollY - su), behavior: "auto" });
  }
  function segna(){
    var a = aperte(), n = 0;
    carte().forEach(function(c){
      var on = a.indexOf(chiave(c)) >= 0, b = c.querySelector(":scope > .ss-cas > .ss-cas-b");
      c.classList.toggle("ss-aperta", on); if(b) b.setAttribute("aria-expanded", String(on));
      if(on && qui(c)) n++;
    });
    if(a.indexOf("note") >= 0 && typeof paGrow === "function") document.querySelectorAll("#pa-notes .pa-note-b").forEach(function(t){ if(t.offsetWidth) paGrow(t); });   /* da chiuse non si possono misurare: senza questo le note lunghe restavano tagliate */
    var g = H.classList.contains("ss-gr-aperto"), bg = document.querySelector(".ss-cas-gruppo"); if(bg) bg.setAttribute("aria-expanded", String(g));
    if(g && pagina() === "lotta") n++;
    var r = document.querySelector('.ss-tools [data-t="riduci"]'); if(r) r.hidden = !n || pagina() === "gruppo";
  }

  /* ================= caselle ================= */
  function testata(c){
    var k = chiave(c), S = SEZ[k]; if(c.querySelector(":scope > .ss-cas")) return;
    var t = document.createElement("div"); t.className = "ss-cas";
    t.innerHTML = '<button type="button" class="ss-cas-b" aria-expanded="false"><span class="ss-cas-i" aria-hidden="true">' + S[0] + '</span><span class="ss-cas-t"><b>' + S[1] + '</b><small></small></span><span class="ss-cas-f" aria-hidden="true">▾</span></button>'
      + '<button type="button" class="ss-cas-g" title="A tutto schermo" aria-label="' + esc(S[1].replace(/\u00ad/g, "")) + ' a tutto schermo">⤢</button>';
    c.insertBefore(t, c.firstChild);
  }
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest(".ss-cas-b, .ss-cas-g, .ss-cas-gruppo"); if(!b) return;
    if(b.classList.contains("ss-cas-gruppo")){ gruppo(!H.classList.contains("ss-gr-aperto")); inVista(b, false); return; }
    var c = b.closest("[data-pz]"); if(!c) return;
    if(b.classList.contains("ss-cas-g")){ var g = c.querySelector(':scope > .ss-bar [data-ss="gr"]'); if(g) g.click(); return; }
    apri(chiave(c)); requestAnimationFrame(function(){ inVista(c, false); });
  });

  /* chi porta a una sezione precisa la trova aperta, anche se sta in un'altra pagina: «💾 Salvataggi» nella barra in alto,
     la propria carta nel gruppo (→ Stati alterati), «Round» nella barra dei turni (→ la fila dell'iniziativa) */
  function cambiaPagina(p){ var b = document.querySelector('.ss-pagine [data-p="' + p + '"]'); if(b && pagina() !== p) b.click(); }
  function vai(k){ var c = carta(k); if(!c) return; if(!qui(c)) cambiaPagina(c.getAttribute("data-pag")); if(aperte().indexOf(k) < 0) apri(k, true); requestAnimationFrame(function(){ inVista(c, true); }); }
  document.addEventListener("click", function(e){
    if(!MQ.matches || !e.target.closest) return; var m;
    if(e.target.closest('.pa-bar [data-gh="vai"]')){ e.stopPropagation(); vai("salvataggi"); }
    else if((m = e.target.closest("#gr-board .gr-card")) && typeof paIsOpen === "function" && paIsOpen(m.getAttribute("data-k"))){
      e.stopPropagation(); if(m.getAttribute("data-k") !== pg() && typeof scSwitch === "function") scSwitch(m.getAttribute("data-k")); vai("stati"); }
    else if(e.target.closest('#gi-pop [data-a="vai"]')){ if(pagina() === "lotta") gruppo(true); else cambiaPagina("gruppo"); }
  }, true);

  /* ---------- il quadro del gruppo nella pagina Lotta ---------- */
  function gruppo(on){
    H.classList.toggle("ss-gr-aperto", on); try { localStorage.setItem("tcj-ss-gr-aperto", on ? "1" : "0"); } catch(e){}
    segna(); suono("paper");
  }
  function testataGruppo(){
    var g = document.querySelector("#gruppo .si"); if(!g || g.querySelector(".ss-cas-gruppo")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "ss-cas-gruppo"; b.setAttribute("aria-expanded", "false");
    b.innerHTML = '<span class="ss-cas-i" aria-hidden="true">👥</span><span class="ss-cas-t"><b>Il gruppo</b><small></small></span><span class="ss-cas-f" aria-hidden="true">▾</span><span class="ss-cas-pvg"></span>';
    g.insertBefore(b, g.firstChild);
    if(localStorage.getItem("tcj-ss-gr-aperto") === "1") H.classList.add("ss-gr-aperto");
  }

  /* ================= i numeri sulle caselle ================= */
  function mod(id){ var n = parseInt(val("scv-" + id), 10); if(isNaN(n)) return "—"; n = Math.floor((n - 10) / 2); return (n < 0 ? "−" : "+") + Math.abs(n); }
  function scelta(id){ var s = $(id), o = s && s.selectedOptions && s.selectedOptions[0]; return s && s.value && o ? o.textContent.replace(/\s+/g, " ").trim() : "—"; }
  function online(){ var g = window.ghSync; try { if(!g || !g.collegato || !g.collegato(pg())) return "Solo su questo telefono"; return (g.stato(pg()) || {}).dirty ? "● Da salvare online" : "☁ Salvata online"; } catch(e){ return ""; } }
  var DATI = {
    pv: function(){ return (val("sc-pv") || "—") + " / " + (val("sc-pvmax") || "—"); },
    stati: function(){ var c = document.querySelector('#gr-board .gr-card[data-k="' + pg() + '"] .gr-chips'); if(!c || c.querySelector(".gr-none")) return "Nessuno"; return corto([].map.call(c.children, function(x){ return x.textContent.trim(); }).join(" · "), 40); },
    arma1: function(){ var n = testo("#ae-n").replace(/\s/g, ""); return corto(val("sc-arma") || val("sc-wcat") || "Da scegliere", 22) + (n ? " · ⚡ " + n : ""); },
    abilita: function(){ return val("sc-wcat") || "Scegli prima l'arma"; },
    nuclei: function(){ return "⚔ " + scelta("sc-natt-s") + " · 🛡 " + scelta("sc-ndef-s"); },
    arma2: function(){ var a = val("sc-arma2t") === "arco"; return (a ? "Arco" : "Pistola") + " · " + (val("sc-proiettili") || "0") + (a ? " frecce" : " colpi"); },
    equip: function(){ return corto([].map.call(document.querySelectorAll("#eq-box .eq-slot:not(.eq-vuoto)"), function(s){ return ((s.querySelector(".eq-n") || {}).textContent || "").replace(/^(Tonic[oi]|Pilon[ei])\s+(di |d'|del |della )?/i, "") + " " + ((s.querySelector(".eq-num") || {}).textContent || "").replace(/\s/g, ""); }).join(" · "), 44); },
    livello: function(){ return "Liv. " + (val("sc-lvl") || "1") + " · Benny " + (val("sc-benny") || "0") + " · Isp. " + (val("sc-ispirazione") || "0"); },
    malus: function(){ return corto(val("sc-malus"), 40) || "Niente"; },
    statistiche: function(){ return "FOR " + mod("FOR") + " · DES " + mod("DES") + " · COST " + mod("COST"); },
    competenze: function(){ var n = document.querySelectorAll("#sc-comps-grid .sc-dot:not(.off)").length; return n ? n + (n === 1 ? " segnata" : " segnate") : "Nessuna segnata"; },
    licenza: function(){ var r = $("sc-rango"); return corto(val("pa-id-nome"), 22) || (r && r.value ? scelta("sc-rango") : "Chi sei"); },
    celle: function(){ var n = [].filter.call(document.querySelectorAll('[id^="sc-cella-"]'), function(s){ return !!s.value; }).length; return n ? n + (n === 1 ? " montata" : " montate") : "Nessuna montata"; },
    corone: function(){ return (testo("#cr-count") || "0") + " di 12"; },
    inventario: function(){ return corto(val("sc-equip"), 40) || "Vuoto"; },
    stivag: function(){ var b = testo("#ss-st-corpo .ss-st-viv b"); try { if(window.STV.stato() !== "ok") return "…"; } catch(e){} return b ? b + (b === "1" ? " giorno di viveri" : " giorni di viveri") : "…"; },
    salvataggi: online,
    note: function(){ var n = document.querySelectorAll("#pa-notes .pa-note").length; return n + (n === 1 ? " sezione" : " sezioni"); },
    diario: function(){ var o = new Date().toDateString(), n = (leggi("tcj-ss-diario-" + pg()) || []).filter(function(x){ return new Date(x.t).toDateString() === o; }).length; return n ? n + (n === 1 ? " riga oggi" : " righe oggi") : "Niente oggi"; },
    incontri: function(){ return "Chi avete conosciuto"; }
  };
  function scrivi(el, t){ if(el && el.textContent !== t) el.textContent = t; }
  function numeri(){
    carte().forEach(function(c){
      if(!qui(c)) return;
      var k = chiave(c), s = c.querySelector(":scope > .ss-cas .ss-cas-t > small"); if(!s) return;
      var t = ""; try { t = DATI[k] ? DATI[k]() : ""; } catch(e){} scrivi(s, t);
      if(k === "pv"){   /* la vita: anche la barra, con il colore che ha nella scheda */
        var b = $("sc-pvbar"), f = b && b.querySelector(".gr-fill"), tc = c.querySelector(":scope > .ss-cas"), p = f ? f.style.width : "";
        if(tc.style.getPropertyValue("--p") !== p) tc.style.setProperty("--p", p || "0%");
        var h = b ? b.style.getPropertyValue("--hp") : ""; if(h && tc.style.getPropertyValue("--hp") !== h) tc.style.setProperty("--hp", h);
      }
    });
    if(pagina() !== "lotta") return;
    var g = document.querySelector(".ss-cas-gruppo"); if(!g) return;
    var d = testo("#gr-tb-done"); scrivi(g.querySelector("small"), /tocca a/.test(d) ? d.replace("🎯", "").trim() : "Turno " + (testo("#gr-turno") || "—"));
    var h2 = [].map.call(document.querySelectorAll("#gr-board .gr-card"), function(c){
      var f = c.querySelector(".gr-fill"), b2 = c.querySelector(".gr-bar");
      return '<span class="ss-gm" style="--p:' + (f ? f.style.width : "0%") + ";--hp:" + (b2 ? b2.style.getPropertyValue("--hp") : "") + '"><b>' + esc((c.querySelector(".gr-nm") || {}).textContent || "").split(" ").slice(0, /^Pan /.test((c.querySelector(".gr-nm") || {}).textContent || "") ? 2 : 1).join(" ") + "</b><i>" + esc((c.querySelector(".gr-pv") || {}).textContent || "—") + "<small> " + esc((c.querySelector(".gr-max") || {}).textContent || "") + "</small></i></span>";
    }).join("");
    var box = g.querySelector(".ss-cas-pvg"); if(box._h !== h2){ box._h = h2; box.innerHTML = h2; }
  }
  var nT = null; function presto(){ clearTimeout(nT); nT = setTimeout(function(){ if(MQ.matches) numeri(); }, 120); }
  ["input", "change", "click"].forEach(function(ev){ document.addEventListener(ev, function(e){ if(MQ.matches && e.target.closest && e.target.closest("#scheda,#gruppo")) presto(); }); });

  /* ================= ordine ================= */
  function completa(o){
    o = o.filter(function(k, i, a){ return SEZ[k] && a.indexOf(k) === i; });
    PRIMA.forEach(function(k, i){   /* le sezioni che mancano vanno dopo quella che le precede di solito */
      if(o.indexOf(k) >= 0) return; var p = -1;
      for(var j = i - 1; j >= 0; j--){ var q = o.indexOf(PRIMA[j]); if(q >= 0){ p = q; break; } }
      o.splice(p + 1, 0, k);
    });
    return o;
  }
  function diBase(){ var L = leggi("tcj-lay-" + pg()); return completa(L && Array.isArray(L.o) && L.o.join() !== CLASSICO ? L.o.slice() : PRIMA.slice()); }   /* quello composto dal computer, o il nostro */
  function ordine(){ var L = leggi("tcj-lay-" + pg()); return L && L.tel && Array.isArray(L.tel.o) ? completa(L.tel.o.slice()) : diBase(); }
  function ordina(){ ordine().forEach(function(k, i){ var c = carta(k); if(c && c.style.order !== String(i)) c.style.order = String(i); }); }

  /* ================= ✥ Componi da telefono: l'ordine delle caselle ================= */
  var ov = null;
  window.ssOrdina = function(){
    if(ov || !carte().some(function(c){ return c.offsetWidth; }) && pagina() !== "gruppo") return;   /* area ancora chiusa dal codice: niente da ordinare */
    var p = pagina() === "gruppo" ? "lotta" : pagina(), lista = null;
    var nomi = { lotta: "Lotta", pg: "Personaggio", zaino: "Zaino", diario: "Diario" };
    function dellaPagina(k){ var c = carta(k); return !!c && (p === "lotta" ? c.getAttribute("data-lotta") === "1" : c.getAttribute("data-pag") === p); }
    function riempi(o){ lista.innerHTML = o.filter(dellaPagina).map(function(k){
      return '<li data-k="' + k + '"><span class="ss-ord-m" title="Trascina">≡</span><span class="ss-cas-i" aria-hidden="true">' + SEZ[k][0] + '</span><b>' + SEZ[k][1] + '</b><button type="button" data-o="su" aria-label="Sposta su">▲</button><button type="button" data-o="giu" aria-label="Sposta giù">▼</button></li>'; }).join(""); }
    ov = document.createElement("div"); ov.className = "ss-ord"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Ordine delle sezioni");
    ov.innerHTML = '<div class="ss-ord-t"><b>✥ Ordine delle sezioni</b><span>Pagina ' + nomi[p] + ' · trascina ≡ oppure usa le frecce</span></div><ol class="ss-ord-l"></ol>'
      + '<div class="ss-ord-b"><button type="button" data-o="base">↺ Ordine di partenza</button><button type="button" data-o="no">Annulla</button><button type="button" data-o="ok" class="si">💾 Salva</button></div>';
    document.body.appendChild(ov); H.classList.add("ss-ordina"); lista = ov.querySelector("ol"); riempi(ordine()); suono("paper");
    var base = false;   /* «Ordine di partenza»: si toglie l'ordine scelto da telefono */
    function chiudi(){ if(!ov) return; ov.remove(); ov = null; H.classList.remove("ss-ordina"); document.removeEventListener("keydown", tasto); document.dispatchEvent(new CustomEvent("tcj-am-fine")); }
    function tasto(e){ if(e.key === "Escape") chiudi(); }
    document.addEventListener("keydown", tasto);
    function salva(){
      var k = pg(), L = leggi("tcj-lay-" + k), qua = [].map.call(lista.children, function(x){ return x.getAttribute("data-k"); });
      if(base){ if(L) delete L.tel; }
      else {   /* le sezioni di questa pagina prendono il nuovo ordine nei posti che occupavano; le altre restano dove sono */
        var i = 0, o = ordine().map(function(x){ return qua.indexOf(x) >= 0 ? qua[i++] : x; });
        L = L || { g: 24 }; L.tel = { o: o };
      }
      try { if(L && (L.o || L.tel)) localStorage.setItem("tcj-lay-" + k, JSON.stringify(L)); else localStorage.removeItem("tcj-lay-" + k); } catch(e){}
      chiudi(); ordina(); suono("on"); if(window.amSalvaOnline) window.amSalvaOnline(k);
    }
    ov.addEventListener("click", function(e){
      var b = e.target.closest("[data-o]"); if(!b) return; var a = b.getAttribute("data-o"), li = b.closest("li");
      if(a === "su" && li.previousElementSibling){ lista.insertBefore(li, li.previousElementSibling); base = false; suono("tick"); b.focus(); }
      else if(a === "giu" && li.nextElementSibling){ lista.insertBefore(li.nextElementSibling, li); base = false; suono("tick"); b.focus(); }
      else if(a === "base"){ riempi(diBase()); base = true; suono("paper"); }
      else if(a === "no") chiudi(); else if(a === "ok") salva();
    });
    /* trascinare con il dito dalla maniglia ≡: si spostano le altre righe, mai quella tenuta (sull'iPhone il gesto si interromperebbe) */
    var tr = null;
    function muovi(e){
      if(!tr || e.pointerId !== tr.id) return; e.preventDefault();
      var r = lista.getBoundingClientRect(); if(e.clientY < r.top + 40) lista.scrollTop -= 10; else if(e.clientY > r.bottom - 40) lista.scrollTop += 10;
      var su = tr.li.previousElementSibling, giu = tr.li.nextElementSibling, q;
      if(su && (q = su.getBoundingClientRect(), e.clientY < q.top + q.height / 2)){ lista.insertBefore(su, giu); base = false; }
      else if(giu && (q = giu.getBoundingClientRect(), e.clientY > q.top + q.height / 2)){ lista.insertBefore(giu, tr.li); base = false; }
    }
    function lascia(e){ if(!tr || e.pointerId !== tr.id) return; tr.li.classList.remove("presa"); tr = null; suono("tick");
      document.removeEventListener("pointermove", muovi); document.removeEventListener("pointerup", lascia); document.removeEventListener("pointercancel", lascia); }
    lista.addEventListener("pointerdown", function(e){
      var m = e.target.closest(".ss-ord-m"); if(!m || tr) return; e.preventDefault();
      tr = { li: m.closest("li"), id: e.pointerId }; tr.li.classList.add("presa");
      document.addEventListener("pointermove", muovi, { passive: false }); document.addEventListener("pointerup", lascia); document.addEventListener("pointercancel", lascia);
    });
  };

  /* ================= avvio ================= */
  function riduci(){   /* «Riduci tutto», nella barra in alto: compare solo se qualcosa è aperto */
    var t = document.querySelector(".ss-tools"); if(!t || t.querySelector('[data-t="riduci"]')) return;
    var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-t", "riduci"); b.hidden = true; b.innerHTML = '<span aria-hidden="true">▴</span> Riduci tutto';
    b.addEventListener("click", function(){ salvaAperte([]); H.classList.remove("ss-gr-aperto"); try { localStorage.setItem("tcj-ss-gr-aperto", "0"); } catch(e){} segna(); suono("paper"); var w = document.querySelector("#gruppo") || wrap(); if(w && scrollY > 200) scrollTo({ top: 0, behavior: "auto" }); });
    t.insertBefore(b, t.querySelector(".ss-vassoio"));
  }
  function tutto(){
    var tel = MQ.matches; H.classList.toggle("ss-caselle", tel); if(!tel || !wrap()) return;
    carte().forEach(testata); testataGruppo(); riduci(); ordina(); segna(); numeri(); misura();
  }
  /* il titolo della sezione aperta resta sotto le barre in alto mentre la si scorre */
  function misura(){
    /* «turni»: dove finisce la barra dei turni, la misura più alta vista in questo scontro, così la pagina non balla a ogni turno */
    var c = cima() + "px", t = (turni ? Math.round(turni + 8 - (parseFloat(getComputedStyle(document.body).paddingTop) || 0)) : 0) + "px";
    if(H.style.getPropertyValue("--ss-cima") !== c) H.style.setProperty("--ss-cima", c);
    if(H.style.getPropertyValue("--ss-turni") !== t) H.style.setProperty("--ss-turni", t);
  }
  tutto();
  document.addEventListener("tcj-am-applicata", tutto);     /* scheda ricostruita: cambio personaggio, versione online… */
  document.addEventListener("ss-pagina", function(){ if(MQ.matches){ segna(); numeri(); } });
  if(MQ.addEventListener) MQ.addEventListener("change", tutto);
  setInterval(function(){ if(!MQ.matches || document.hidden) return; if(!document.querySelector('.ss-tools [data-t="riduci"]') || carte().some(function(c){ return !c.querySelector(":scope > .ss-cas"); })) tutto(); else { numeri(); misura(); } }, 1000);
})();
