#!/usr/bin/env node
// Excel-Abgleich, Schritt 3: Hover-Namen direkt aus dem laufenden Spiel holen (Playwright + Chromium).
// Startet einen eigenen kleinen Webserver auf dem Projektordner, startet das Spiel, sammelt alle Objekte
// mit userData.interaktiv (id, name) und vergleicht optional mit der Code-Auslese.
// Aufruf:  node tools/excel_abgleich/hover_browser.cjs <ausgabeordner> [stand.json]
const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require('playwright');

const WURZEL = path.resolve(__dirname, '../..');
const [ziel, standDatei] = process.argv.slice(2);
if (!ziel) { console.error('Aufruf: node tools/excel_abgleich/hover_browser.cjs <ausgabeordner> [stand.json]'); process.exit(1); }
fs.mkdirSync(ziel, { recursive: true });

const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.csv': 'text/plain' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const datei = path.join(WURZEL, p);
  if (!datei.startsWith(WURZEL) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPEN[path.extname(datei)] || 'application/octet-stream' });
  fs.createReadStream(datei).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  // Videos werden nicht gebraucht (Chromium hier kann kein H.264)
  await page.route(/\.mp4$/, (r) => r.fulfill({ status: 404, body: '' }));
  await page.goto(url);
  await page.waitForSelector('#start-los', { state: 'visible', timeout: 90000 });
  await page.click('#start-los');
  await page.waitForFunction(() => window.__werkstatt && window.__werkstatt.spiel, null, { timeout: 90000 });
  await page.waitForTimeout(4000);

  const sammeln = () => page.evaluate(() => {
    const l = [];
    window.__werkstatt.scene.traverse((o) => {
      const i = o.userData && o.userData.interaktiv;
      if (!i) return;
      let sichtbar = true;
      for (let p = o; p; p = p.parent) if (p.visible === false) { sichtbar = false; break; }
      l.push({ id: i.id ?? null, name: i.name ?? null, station: i.station ?? null, sichtbar });
    });
    return l;
  });
  const start = await sammeln();
  // nach einer Weile noch einmal (Figuren, die später kommen)
  await page.waitForTimeout(20000);
  const spaeter = await sammeln();
  await browser.close();
  server.close();

  const alle = new Map();
  for (const x of [...start, ...spaeter]) {
    const k = `${x.id}|${x.name}`;
    if (!alle.has(k)) alle.set(k, { ...x, anzahl: 0 });
  }
  for (const x of start) alle.get(`${x.id}|${x.name}`).anzahl++;
  const liste = [...alle.values()].sort((a, b) => String(a.name).localeCompare(String(b.name), 'de'));
  const datei = path.join(ziel, 'hover-browser.json');
  fs.writeFileSync(datei, JSON.stringify({ erstellt: new Date().toISOString(), anzahl: liste.length, fehler, liste }, null, 1));
  console.log(`geschrieben: ${datei} (${liste.length} verschiedene Hover-Namen)`);
  for (const x of liste) console.log(`  ${x.name}  [${x.id}]${x.anzahl > 1 ? ` x${x.anzahl}` : ''}${x.sichtbar ? '' : ' (unsichtbar)'}`);
  if (fehler.length) console.log(`Seitenfehler: ${fehler.length} (stehen in der Datei)`);

  if (standDatei) {
    const stand = JSON.parse(fs.readFileSync(standDatei, 'utf8'));
    const ausCode = new Set();
    const platzhalter = [];
    for (const h of stand.hover || []) for (const n of h.name || []) { if (/\{/.test(n)) platzhalter.push(`${h.ort}: ${n}`); else ausCode.add(n); }
    for (const m of stand.menue || []) if (m.art === 'kopf') for (const n of m.titel || []) if (!/\{/.test(n)) ausCode.add(n);
    const nurBrowser = liste.filter((x) => x.name && !ausCode.has(x.name));
    console.log(`\nIm Spiel, aber nicht in der Code-Auslese (${nurBrowser.length}):`);
    for (const x of nurBrowser) console.log(`  ${x.name}  [${x.id}]`);
    const imBrowser = new Set(liste.map((x) => x.name));
    const nurCode = [...new Set((stand.hover || []).flatMap((h) => h.name || []))].filter((n) => !/\{/.test(n) && !imBrowser.has(n));
    console.log(`\nIn der Code-Auslese, aber beim Start nicht im Spiel (${nurCode.length}, meist Dinge aus Ereignissen):`);
    for (const n of nurCode) console.log(`  ${n}`);
    if (platzhalter.length) { console.log(`\nIm Code nur als Platzhalter (Name kommt zur Laufzeit, ${platzhalter.length}):`); for (const p of platzhalter) console.log(`  ${p}`); }
  }
})().catch((e) => { console.error(e); server.close(); process.exit(1); });
