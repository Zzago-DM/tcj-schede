/* Rifà le foto delle armi «A muro» (armi/*.webp) partendo dai modelli 3D del sito della campagna (careless-journey/armi3d/).
   Da rilanciare quando si ritocca un modello o se ne aggiunge uno, poi cambiare ARMI_V in js/scheda.js.
     node strumenti/foto_armi.js        (con la cartella careless-journey accanto a questa; servono Node, Playwright e Chrome)
   Tre forme, perché l'arma occupi bene il riquadro: tel (telefono), pc (mezza scheda), largo (scheda intera). */
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
const QUI = path.resolve(__dirname, ".."), CASA = path.resolve(QUI, "..");
const FORME = [["tel", 322, 198, 2], ["pc", 638, 198, 2], ["largo", 1312, 198, 1.5]];
const TIPI = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".css": "text/css" };
(async () => {
  const srv = http.createServer((q, r) => {
    const f = path.join(CASA, decodeURIComponent(q.url.split("?")[0]));
    if (!f.startsWith(CASA) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "Content-Type": TIPI[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + srv.address().port + "/careless-journey/armi3d/";
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const armi = fs.readdirSync(path.join(CASA, "careless-journey/armi3d")).filter(f => f.endsWith(".html")).map(f => f.replace(".html", ""));
  fs.mkdirSync(path.join(QUI, "armi"), { recursive: true });
  for (const a of armi) for (const [n, w, h, dpr] of FORME) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    await p.goto(base + a + ".html?q=bassa&mini&ripiano", { waitUntil: "load" });
    await p.waitForFunction(() => window.__pronto, null, { timeout: 120000 }); await p.waitForTimeout(3000);
    const png = (await p.screenshot()).toString("base64");
    const webp = await p.evaluate(async u => {   /* PNG → WebP con il browser stesso */
      const i = new Image(); i.src = "data:image/png;base64," + u; await i.decode();
      const c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext("2d").drawImage(i, 0, 0);
      return c.toDataURL("image/webp", .86).split(",")[1];
    }, png);
    const f = path.join(QUI, "armi", a + "-" + n + ".webp"); fs.writeFileSync(f, Buffer.from(webp, "base64"));
    console.log(path.relative(QUI, f), Math.round(fs.statSync(f).size / 1024) + " KB"); await p.close();
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e.message); process.exit(1); });
