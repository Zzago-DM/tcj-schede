# The Careless Journey — Scheda dello Slayer

Sito della sola scheda dello Slayer: zzago-dm.github.io/tcj-schede

- È la stessa Area dello Slayer del sito della campagna (stessi dati, stesso salvataggio online), più grande e a riquadri,
  con il riepilogo della stiva, la vista a 360° del personaggio e l'arma appesa al muro o in 3D.
- I file della scheda restano nel sito della campagna (Zzago-DM/careless-journey) e la pagina li prende da lì. Qui ci sono solo:
  - `css/scheda.css` — l'aspetto di questo sito;
  - `js/scheda.js` — riquadri, vista a 360°, arma, stiva, controllo delle versioni nuove;
  - `js/funzioni.js` — modalità combattimento, «Componi», tiri, diario, pagine del telefono;
  - `js/aggiunte.js` — esagono, stati, nuclei, note, danni dell'arma (con il secondo colpo per le armi leggere e bilanciate);
  - `js/caselle.js` — da telefono: le sezioni come caselle che si aprono, e il loro ordine;
  - `armi/` — le foto delle armi a muro. Si rifanno con `node strumenti/foto_armi.js` quando si ritocca un modello in
    `careless-journey/armi3d/`; poi si cambia `ARMI_V` in `js/scheda.js`;
  - `personaggi3d/` — i fotogrammi della vista a 360° (`strumenti/giro360/`).
- `index.html` si crea con `python3 strumenti/genera.py` (con la cartella careless-journey accanto a questa):
  da rilanciare a ogni modifica, qui o ai file della scheda nel sito della campagna.
