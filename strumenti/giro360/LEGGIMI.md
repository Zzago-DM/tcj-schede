# Viste a 360° dei personaggi (personaggi3d/)

72 fotogrammi per personaggio (uno ogni 5°), `g/` 900 px per il computer, `p/` 560 px per il telefono.

- Pan Lan e Athena: `estrai.py` (fotogrammi dal video) → `scontorna.py` (via lo sfondo) → `finali.py` (ritaglio e WebP).
- Asonnes: video senza cappuccio + video col cappuccio.
  - `candidati.py`: per ogni angolo, i fotogrammi del video senza cappuccio presi dai vari giri avanti e indietro.
  - `ason_fondo2.py`: sceglie il fotogramma con meno sciarpa e toglie la sciarpa che vola usando lo sfondo pulito; di schiena il corpo viene dal video col cappuccio.
  - `cappuccio.html` + `rendi.py`: il cappuccio disegnato in 3D (three.js), girato e messo sulla testa per ogni angolo.
  - `metti.py`: colori e grana del cappotto sul cappuccio; pelle e pelo del colletto restano davanti.
I file servono le cartelle di lavoro fuori dal repo (video e fotogrammi grezzi), non il sito.
