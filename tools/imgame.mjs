// Sätze im Spiel aus- bzw. wieder einschalten (Sheet, Spalte „Im Game (ja/nein)“).
// Aufruf: node tools/imgame.mjs <datei>
//   <datei> enthält die Kurznamen aller Sätze mit „Im Game = nein“ (dennis2, jonny7 …), getrennt durch Komma,
//   Leerzeichen oder Zeilenumbruch. Auch die Form „dennis: 2, 3, 8“ (eine Zeile pro Figur) geht.
// Schreibt js/imgame.js komplett neu (alte Liste wird ersetzt, also immer die VOLLE Nein-Liste übergeben).
// Die Satz-IDs kommen aus stimme/zuordnung.csv; texte.js bleibt unverändert (Schlüssel und Nummern bleiben).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const datei = process.argv[2];
if (!datei) { console.error('Aufruf: node tools/imgame.mjs <datei mit Kurznamen>'); process.exit(1); }

const kurz = [];
for (const zeile of readFileSync(datei, 'utf8').split(/\r?\n/)) {
  const m = zeile.match(/^\s*([a-z]+)\s*:\s*(.*)$/i);
  if (m && !/\d/.test(m[1])) { for (const n of m[2].split(/[\s,;]+/).filter(Boolean)) kurz.push(m[1].toLowerCase() + n); continue; }
  for (const k of zeile.split(/[\s,;]+/).filter(Boolean)) kurz.push(k.toLowerCase().replace(/\.(mp3|m4a|wav)$/, ''));
}

const zuordnung = new Map();
for (const zeile of readFileSync(join(wurzel, 'stimme/zuordnung.csv'), 'utf8').split(/\r?\n/).slice(1)) {
  const [k, id] = zeile.split(';');
  if (k && id) zuordnung.set(k.trim().toLowerCase(), id.trim());
}

const { satzText } = await import('../js/texte.js');
const zeilen = [], fehlt = [], doppelt = new Set();
for (const k of kurz) {
  if (doppelt.has(k)) continue;
  doppelt.add(k);
  const id = zuordnung.get(k);
  if (!id) { fehlt.push(k + ' (nicht in zuordnung.csv)'); continue; }
  const text = satzText(id);
  if (text == null) { fehlt.push(`${k} = ${id} (kein Satz in texte.js)`); continue; }
  zeilen.push(`  '${id}', // ${k}: ${text.replace(/\s+/g, ' ').slice(0, 70)}`);
}

writeFileSync(join(wurzel, 'js/imgame.js'), `// Sätze, die im Spiel NICHT vorkommen (Sheet „Sätze“, Spalte „Im Game (ja/nein)“ = nein).
// Erzeugt mit: node tools/imgame.mjs <liste>  (nicht von Hand pflegen, immer die volle Nein-Liste übergeben)
// Die Sätze bleiben in texte.js stehen (Schlüssel und Nummern ändern sich nie), werden aber nie gewählt, nie gezeigt
// und nie abgespielt. Ist dadurch eine ganze Situation leer, bleibt sie stumm.
export const AUS = [
${zeilen.join('\n')}
];
`);
console.log(`${zeilen.length} Sätze ausgeschaltet, js/imgame.js geschrieben.`);
if (fehlt.length) { console.log('Nicht gefunden:'); for (const f of fehlt) console.log('  ' + f); process.exitCode = 1; }
