#!/usr/bin/env node
// Excel-Abgleich, Schritt 2: zwei Stände (JSON aus auslesen.mjs) vergleichen und nur die Unterschiede ausgeben.
// Aufruf:  node tools/excel_abgleich/vergleichen.mjs <alt.json> <neu.json> [--voll]
// Ohne --voll werden lange Listen je Bereich nach 40 Zeilen gekürzt.
import fs from 'fs';

const [altDatei, neuDatei] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const VOLL = process.argv.includes('--voll');
if (!altDatei || !neuDatei) { console.error('Aufruf: node tools/excel_abgleich/vergleichen.mjs <alt.json> <neu.json> [--voll]'); process.exit(1); }
const ALT = JSON.parse(fs.readFileSync(altDatei, 'utf8'));
const NEU = JSON.parse(fs.readFileSync(neuDatei, 'utf8'));

const aus = [];
const kurz = (s, n = 110) => { s = String(s ?? ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const t = (v) => (Array.isArray(v) ? v.join(' | ') : v ?? '');
const datei = (o) => (o || '').split(':')[0];
let summe = 0;

function abschnitt(titel, zeilen) {
  if (!zeilen.length) return;
  summe += zeilen.length;
  aus.push(`\n== ${titel} (${zeilen.length}) ==`);
  const z = VOLL ? zeilen : zeilen.slice(0, 40);
  aus.push(...z);
  if (z.length < zeilen.length) aus.push(`  … ${zeilen.length - z.length} weitere (mit --voll alle zeigen)`);
}

// Liste ohne feste ID: gleicher Inhalt = gleich (Zeilennummern dürfen wandern).
// Übrig gebliebene alt/neu-Paare in derselben Gruppe (Datei + Art + Funktion) gelten als "geändert".
function liste(titel, alt = [], neu = [], { schluessel, zeige, gruppe }) {
  const zaehle = (l) => { const m = new Map(); for (const x of l) { const k = schluessel(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return m; };
  const a = zaehle(alt), n = zaehle(neu);
  const weg = [], dazu = [];
  for (const [k, l] of a) { const m = n.get(k)?.length || 0; if (l.length > m) weg.push(...l.slice(m)); }
  for (const [k, l] of n) { const m = a.get(k)?.length || 0; if (l.length > m) dazu.push(...l.slice(m)); }
  const zeilen = [];
  for (const x of [...weg]) {
    const i = dazu.findIndex((y) => gruppe(y) === gruppe(x));
    if (i >= 0) {
      const y = dazu.splice(i, 1)[0]; weg.splice(weg.indexOf(x), 1);
      zeilen.push(`  geändert  ${y.ort || ''}  ${kurz(zeige(x), 80)}\n            -> ${kurz(zeige(y), 160)}`);
    }
  }
  for (const y of dazu) zeilen.push(`  neu       ${y.ort || ''}  ${kurz(zeige(y), 160)}`);
  for (const x of weg) zeilen.push(`  entfernt  ${x.ort || ''}  ${kurz(zeige(x), 160)}`);
  abschnitt(titel, zeilen);
}

// Liste mit fester ID
function tabelle(titel, alt = [], neu = [], { id, felder, zeige }) {
  const a = new Map(alt.map((x) => [id(x), x])), n = new Map(neu.map((x) => [id(x), x]));
  const zeilen = [];
  for (const [k, y] of n) {
    const x = a.get(k);
    if (!x) { zeilen.push(`  neu       ${k}  ${kurz(zeige(y), 150)}`); continue; }
    for (const f of felder) {
      const va = JSON.stringify(x[f] ?? null), vn = JSON.stringify(y[f] ?? null);
      if (va !== vn) zeilen.push(`  geändert  ${k}  ${f}: ${kurz(t(x[f]), 70)}\n            -> ${kurz(t(y[f]), 150)}`);
    }
  }
  for (const [k, x] of a) if (!n.has(k)) zeilen.push(`  entfernt  ${k}  ${kurz(zeige(x), 150)}`);
  abschnitt(titel, zeilen);
}

aus.push(`Vergleich ${ALT.meta?.commit} (${ALT.meta?.version}, ${ALT.meta?.anzeige}) -> ${NEU.meta?.commit} (${NEU.meta?.version}, ${NEU.meta?.anzeige})`);
const zz = Object.keys({ ...ALT.zaehler, ...NEU.zaehler }).map((k) => `${k} ${ALT.zaehler?.[k] ?? '-'}->${NEU.zaehler?.[k] ?? '-'}`).filter((s) => !/ (\S+)->\1$/.test(s));
aus.push(zz.length ? `Zähler: ${zz.join(' · ')}` : 'Zähler: unverändert');

// (a) Sätze
tabelle('a) Sätze', ALT.saetze, NEU.saetze, { id: (x) => x.id, felder: ['text', 'kurzname', 'aufnahme'], zeige: (x) => `${x.kurzname || 'ohne Nummer'}: ${x.text}` });
// (b) Hinweise
liste('b) Hinweise', ALT.hinweise, NEU.hinweise, { schluessel: (x) => `${x.art}|${t(x.texte)}`, zeige: (x) => `[${x.art}] ${t(x.texte)}`, gruppe: (x) => `${datei(x.ort)}|${x.art}|${x.in}` });
// (c) Minispiele
liste('c) Minispiel-Texte', ALT.minispiele, NEU.minispiele, { schluessel: (x) => `${x.art}|${x.tabelle || ''}|${x.schluessel || ''}|${t(x.texte)}`, zeige: (x) => `[${x.art}${x.in ? ' ' + x.in : ''}] ${t(x.texte)}`, gruppe: (x) => `${datei(x.ort)}|${x.art}|${x.in}|${x.tabelle || ''}|${x.schluessel || ''}` });
// (d) Hover
liste('d) Hover-Namen', ALT.hover, NEU.hover, { schluessel: (x) => `${t(x.id)}|${t(x.name)}`, zeige: (x) => `${t(x.id) || '-'}: ${t(x.name)}`, gruppe: (x) => `${datei(x.ort)}|${t(x.id)}` });
// (e) Menü
liste('e) Menü-Köpfe', ALT.menue?.filter((x) => x.art === 'kopf'), NEU.menue?.filter((x) => x.art === 'kopf'), { schluessel: (x) => `${t(x.titel)}|${t(x.info)}`, zeige: (x) => `${x.objekt || '?'}: ${t(x.titel)} / ${t(x.info)}`, gruppe: (x) => `${datei(x.ort)}|${x.objekt}|${t(x.titel)}` });
liste('e) Menü-Einträge', ALT.menue?.filter((x) => x.art === 'eintrag'), NEU.menue?.filter((x) => x.art === 'eintrag'), { schluessel: (x) => `${x.objekt}|${t(x.texte)}|${x.symbol}`, zeige: (x) => `${x.objekt || '?'}: ${t(x.texte)} (${x.symbol})`, gruppe: (x) => `${datei(x.ort)}|${x.objekt}|${x.in}` });
// (f) Aufgaben
const A0 = ALT.aufgaben || {}, A1 = NEU.aufgaben || {};
liste('f) Aufgaben: Ofen-Zettel', A0.ofen, A1.ofen, { schluessel: (x) => t(x.texte), zeige: (x) => t(x.texte), gruppe: () => 'ofen' });
tabelle('f) Aufgaben: Nebenaufgaben', A0.neben, A1.neben, { id: (x) => `${t(x.icon)}|${t(x.texte)}`, felder: ['mitRing'], zeige: (x) => `${t(x.icon)}: ${t(x.texte)}` });
tabelle('f) Aufgaben: Wo-Hinweise', A0.wo, A1.wo, { id: (x) => x.icon, felder: ['text'], zeige: (x) => x.text });
tabelle('f) Aufgaben: Fristen', A0.fristen, A1.fristen, { id: (x) => x.icon, felder: ['titel', 'sekunden', 'dringend'], zeige: (x) => `${x.titel}, ${x.sekunden} s${x.dringend ? ', dringend' : ''}` });
tabelle('f) Aufgaben: Frist-Konstanten', Object.entries(A0.fristKonstanten || {}).map(([k, v]) => ({ k, v })), Object.entries(A1.fristKonstanten || {}).map(([k, v]) => ({ k, v })), { id: (x) => x.k, felder: ['v'], zeige: (x) => x.v });
// (g) Testmenü
tabelle('g) Testmenü', ALT.testmenue, NEU.testmenue, { id: (x) => x.nr, felder: ['text', 'gruppe'], zeige: (x) => `${x.text} [${x.gruppe}]` });
// (h) Wut und Noten
tabelle('h) Wut: FEHLER-Tabelle', ALT.wut?.fehler, NEU.wut?.fehler, { id: (x) => x.schluessel, felder: ['name', 'wut', 'stufe', 'clip'], zeige: (x) => `${x.name}, Wut ${x.wut}, ${x.stufe}` });
liste('h) Wut: wutPlus', ALT.wut?.wutPlus, NEU.wut?.wutPlus, { schluessel: (x) => `${t(x.name)}|${x.wut}`, zeige: (x) => `${t(x.name)}: +${x.wut}`, gruppe: (x) => `${datei(x.ort)}|${t(x.name)}` });
liste('h) Wut: aerger', ALT.wut?.aerger, NEU.wut?.aerger, { schluessel: (x) => `${x.in}|${x.wert}`, zeige: (x) => `${x.in}: aerger(${x.wert})`, gruppe: (x) => `${datei(x.ort)}|${x.in}` });
liste('h) Wut: direkt gesetzt', ALT.wut?.direkt, NEU.wut?.direkt, { schluessel: (x) => `${x.in}|${x.ausdruck}`, zeige: (x) => `${x.in}: ${x.ausdruck}`, gruppe: (x) => `${datei(x.ort)}|${x.in}` });
{
  const z = [];
  for (const f of ['teile', 'schwellen', 'sonst']) if (JSON.stringify(ALT.noten?.[f]) !== JSON.stringify(NEU.noten?.[f])) z.push(`  geändert  ${f}: ${kurz(JSON.stringify(ALT.noten?.[f]), 200)}\n            -> ${kurz(JSON.stringify(NEU.noten?.[f]), 200)}`);
  abschnitt('h) Noten', z);
}
// (i) Medien
tabelle('i) Clips', ALT.medien?.clips, NEU.medien?.clips, { id: (x) => `${x.kategorie}/${x.datei}`, felder: ['text', 'start', 'ende'], zeige: (x) => x.text || '' });
for (const f of ['kategorienLeer', 'loseClips', 'loseStimmen', 'direktImCode', 'fehlendeDateien']) {
  const a = new Set(ALT.medien?.[f] || []), n = new Set(NEU.medien?.[f] || []);
  abschnitt(`i) ${f}`, [...[...n].filter((x) => !a.has(x)).map((x) => `  neu       ${x}`), ...[...a].filter((x) => !n.has(x)).map((x) => `  entfernt  ${x}`)]);
}
for (const f of ['zuordnungOhneSatz', 'aufnahmeOhneSatz']) {
  const k = (x) => (typeof x === 'string' ? x : `${x.kurzname} ${x.id}`);
  const a = new Set((ALT[f] || []).map(k)), n = new Set((NEU[f] || []).map(k));
  abschnitt(`Prüfung: ${f}`, [...[...n].filter((x) => !a.has(x)).map((x) => `  neu       ${x}`), ...[...a].filter((x) => !n.has(x)).map((x) => `  entfernt  ${x}`)]);
}

aus.push(summe ? `\nInsgesamt ${summe} Unterschiede.` : '\nKeine Unterschiede.');
console.log(aus.join('\n'));
