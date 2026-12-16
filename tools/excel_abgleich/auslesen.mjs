#!/usr/bin/env node
// Excel-Abgleich, Schritt 1: Ist-Zustand aus dem Code lesen und als JSON schreiben.
// Aufruf (im Projektordner):  node tools/excel_abgleich/auslesen.mjs <ausgabeordner> [--wurzel <anderer-checkout>]
// Schreibt <ausgabeordner>/stand-<commit>.json (nicht ins Repo legen!). Siehe LIESMICH.md.
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { pathToFileURL, fileURLToPath } from 'url';
import { zerlege, aufrufe, aufloesen, konstanten, tabelle, klammerEnde, argumente, zeilenFinder, roh, eigenschaft } from './jsleser.mjs';

const argv = process.argv.slice(2);
const wi = argv.indexOf('--wurzel');
const WURZEL = wi >= 0 ? path.resolve(argv[wi + 1]) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
if (wi >= 0) argv.splice(wi, 2);
const ziel = argv[0] && path.resolve(argv[0]);
if (!ziel) { console.error('Aufruf: node tools/excel_abgleich/auslesen.mjs <ausgabeordner> [--wurzel <anderer-checkout>]'); process.exit(1); }
fs.mkdirSync(ziel, { recursive: true });
const p = (...x) => path.join(WURZEL, ...x);

// ---------- Dateien einlesen ----------
const JS = fs.readdirSync(p('js')).filter((f) => f.endsWith('.js')).sort();
const DATEI = {};
for (const f of JS) {
  const src = fs.readFileSync(p('js', f), 'utf8');
  const { toks } = zerlege(src);
  DATEI[f] = { src, toks, konst: konstanten(toks, src), zeile: zeilenFinder(src), fn: funktionen(toks) };
}
// Konstanten in GROSSBUCHSTABEN gelten dateiübergreifend (export const LADER_HILFE …): vorab zu Text auflösen
{
  const global = new Map();
  for (const f of JS) for (const [n, k] of DATEI[f].konst) {
    if (!/^[A-Z0-9_]+$/.test(n)) continue;
    const s = (v) => ({ t: 'str', v, a: 0, b: 0 });
    if (k.art === 'wert') { const v = aufloesen(k.toks, DATEI[f].src, DATEI[f].konst); if (v.length === 1) global.set(n, { art: 'wert', toks: [s(v[0])] }); }
    else global.set(n, { art: 'tabelle', werte: k.werte.map((w) => ({ schluessel: w.schluessel, toks: [s(aufloesen(w.toks, DATEI[f].src, DATEI[f].konst)[0])] })) });
  }
  for (const f of JS) { DATEI[f].eigene = new Set(DATEI[f].konst.keys()); for (const [n, k] of global) if (!DATEI[f].konst.has(n)) DATEI[f].konst.set(n, k); }
}
const ort = (f, pos) => `js/${f}:${DATEI[f].zeile(pos)}`;
const txt = (f, toks) => (toks && toks.length ? aufloesen(toks, DATEI[f].src, DATEI[f].konst) : []);
const rohText = (f, toks) => roh(toks || [], DATEI[f].src);
// in welcher Funktion: äußerste und innerste, z. B. "pfadSpiel/zeichnen"
const inFunktion = (f, pos) => {
  const kette = DATEI[f].fn.filter((r) => r.a <= pos && pos <= r.b).sort((x, y) => x.a - y.a).map((r) => r.name).filter((n) => n !== 'baueSpiel');
  if (!kette.length) return null;
  return kette.length === 1 ? kette[0] : `${kette[0]}/${kette[kette.length - 1]}`;
};
const nurText = (v) => v.some((x) => !/^\{[^}]*\}$/.test(x)); // mindestens eine Variante mit festem Text

// Funktionsrümpfe (für "in": in welcher Funktion steht die Stelle)
function funktionen(toks) {
  const l = [];
  for (let i = 0; i < toks.length - 2; i++) {
    const t = toks[i];
    let name = null, start = -1;
    if (t.t === 'id' && t.v === 'function' && toks[i + 1].t === 'id') { name = toks[i + 1].v; start = i + 2; }
    else if (t.t === 'id' && toks[i + 1].t === 'p' && toks[i + 1].v === '=' && toks[i - 1] && toks[i - 1].t === 'id' && ['const', 'let'].includes(toks[i - 1].v)) {
      // const name = (…) => {  /  const name = async (…) => {  /  const name = x => {
      let k = i + 2; if (toks[k] && toks[k].v === 'async') k++;
      if (toks[k] && toks[k].v === '(') k = klammerEnde(toks, k) + 1; else if (toks[k] && toks[k].t === 'id') k++; else continue;
      if (!toks[k] || toks[k].v !== '=>') continue;
      name = t.v; start = k + 1;
    } else continue;
    let k = start;
    if (toks[k] && toks[k].v === '(') k = klammerEnde(toks, k) + 1;
    if (toks[k] && toks[k].v === '{') l.push({ name, a: toks[k].a, b: toks[klammerEnde(toks, k)].b });
  }
  return l;
}

// ---------- (a) Sätze ----------
const zuordnung = new Map(); // id -> kurzname
for (const zeile of fs.readFileSync(p('stimme', 'zuordnung.csv'), 'utf8').trim().split('\n').slice(1)) {
  const [kurz, id] = zeile.split(';').map((s) => s.trim());
  if (id) zuordnung.set(id, kurz);
}
const stimme = JSON.parse(fs.readFileSync(p('stimme', 'stimme.json'), 'utf8'));
const texte = await import(pathToFileURL(p('js', 'texte.js')).href);
const FIGUREN = Object.keys(texte).filter((k) => /^[A-Z]+$/.test(k) && typeof texte[k] === 'object');
const saetze = [];
for (const fig of FIGUREN) {
  const praefix = fig === 'DENNIS' ? '' : fig.toLowerCase() + '.';
  (function sammeln(wert, pfad) {
    if (typeof wert === 'string') {
      const id = praefix + pfad;
      const kurz = zuordnung.get(id) || null;
      saetze.push({ id, figur: fig.toLowerCase(), text: wert, kurzname: kurz, nummer: kurz ? Number(kurz.replace(/\D/g, '')) : null, aufnahme: stimme.saetze?.[id] || null, imGame: texte.istAus ? !texte.istAus(id) : true });
    } else if (Array.isArray(wert)) wert.forEach((t, i) => sammeln(t, `${pfad}.${i + 1}`));
    else if (wert && typeof wert === 'object') for (const [k, v] of Object.entries(wert)) sammeln(v, pfad ? `${pfad}.${k}` : k);
  })(texte.vollerStand?.()[fig] ?? texte[fig], ''); // voller Stand: auch im Spiel ausgeschaltete Sätze (imgame.js) haben ihren Text
}
const idsImCode = new Set(saetze.map((s) => s.id));
const zuordnungOhneSatz = [...zuordnung].filter(([id]) => !idsImCode.has(id)).map(([id, kurz]) => ({ id, kurzname: kurz }));
const aufnahmeOhneSatz = Object.keys(stimme.saetze || {}).filter((id) => !idsImCode.has(id));

// ---------- (b) Hinweise ----------
const hinweise = [];
for (const f of JS) {
  const d = DATEI[f];
  for (const [name, arg, art] of [['hinweis', 0, 'hinweis'], ['fahrHilfe', 0, 'fahrHilfe'], ['pauseZeigen', 1, 'pauseZeigen']]) {
    if (f === 'ui.js') continue; // Definitionen
    for (const c of aufrufe(d.toks, name, { objekt: 'ui' })) {
      const t = c.args[arg]; if (!t || !t.length) continue;
      const v = txt(f, t);
      if (v.length === 1 && v[0] === '') continue;
      hinweise.push({ art, ort: ort(f, c.a), in: inFunktion(f, c.a), texte: v, roh: rohText(f, t), ...(f === 'testmenue.js' ? { testmenue: true } : {}) });
    }
  }
}

// ---------- (c) Minispiel-Texte ----------
const minispiele = [];
{
  const f = 'minispiele.js', d = DATEI[f];
  const HILFS = /(^|\/)(meld|sagen|schaden|fehlerDazu)$/;
  const neu = (art, c, t, extra = {}) => { const v = txt(f, t); if (!v.length || (v.length === 1 && v[0] === '')) return; if (HILFS.test(inFunktion(f, c.a ?? c) || '') && !nurText(v)) return; minispiele.push({ art, ort: ort(f, c.a ?? c), in: inFunktion(f, c.a ?? c), texte: v, roh: rohText(f, t), ...extra }); };
  for (const c of aufrufe(d.toks, 'spielRahmen')) { neu('titel', c, c.args[0]); neu('anleitung', c, c.args[1]); }
  for (const n of ['meld', 'sagen']) for (const c of aufrufe(d.toks, n)) if (!isDef(d.toks, c.k)) neu(n, c, c.args[0]);
  for (const n of ['schaden', 'fehlerDazu']) for (const c of aufrufe(d.toks, n)) if (!isDef(d.toks, c.k)) neu(n, c, c.args[1], { schluessel: rohText(f, c.args[0]) });
  for (const c of aufrufe(d.toks, 'fillText')) neu('beschriftung', c, c.args[0]);
  for (const c of aufrufe(d.toks, 'textMitte')) neu('beschriftung', c, c.args[1]);
  // textContent = …, innerHTML mit <button>
  for (let i = 0; i < d.toks.length - 2; i++) {
    const t = d.toks[i];
    if (t.t === 'id' && (t.v === 'textContent' || t.v === 'innerText') && d.toks[i + 1].v === '=') {
      const ende = ausdruckEnde(d.toks, i + 2);
      neu('beschriftung', t.a, d.toks.slice(i + 2, ende));
    }
    if ((t.t === 'str' || t.t === 'tpl') && /<button/.test(t.t === 'str' ? t.v : t.teile.filter((x) => typeof x === 'string').join(''))) {
      for (const v of txt(f, [t])) for (const m of v.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)) minispiele.push({ art: 'knopf', ort: ort(f, t.a), in: inFunktion(f, t.a), texte: [m[1].replace(/<[^>]+>/g, '').trim()], roh: '' });
    }
  }
  // Tabellen aus lauter Texten (z. B. tipp = { fuellen: '…', … })
  for (const [name, k] of d.konst) if (k.art === 'tabelle' && d.eigene.has(name)) {
    const pos = d.toks.find((t) => t.t === 'id' && t.v === name)?.a ?? 0;
    for (const w of k.werte) minispiele.push({ art: 'tabelle', tabelle: name, schluessel: w.schluessel, ort: ort(f, w.toks[0].a), in: inFunktion(f, w.toks[0].a), texte: txt(f, w.toks), roh: '' });
    void pos;
  }
  // Ablage (Doppelte raus: gleiche Stelle + gleicher Text)
}
// Minispiel-Aufrufe aus dem Spiel: *Spiel({ titel, text })
for (const f of JS) {
  if (f === 'minispiele.js' || f === 'testmenue.js') continue;
  const d = DATEI[f];
  for (let i = 0; i < d.toks.length - 2; i++) {
    const t = d.toks[i];
    if (t.t !== 'id' || !/Spiel$/.test(t.v) || d.toks[i + 1].v !== '(' || d.toks[i + 2].v !== '{') continue;
    const objEnde = klammerEnde(d.toks, i + 2);
    const obj = d.toks.slice(i + 2, objEnde + 1);
    for (const prop of ['titel', 'text']) {
      const w = eigenschaft(obj, prop);
      if (w && w.length) minispiele.push({ art: prop === 'titel' ? 'titel' : 'anleitung', spiel: t.v, ort: ort(f, t.a), in: inFunktion(f, t.a), texte: txt(f, w), roh: rohText(f, w) });
    }
  }
}
function isDef(toks, k) { const v = toks[k - 1], vv = toks[k - 2]; return (v && v.v === 'function') || (vv && ['const', 'let'].includes(vv.v) && v && v.v === '=') || (toks[k + 1] && toks[k + 2] && false); }
function ausdruckEnde(toks, i) {
  let d = 0;
  for (let k = i; k < toks.length; k++) {
    const t = toks[k];
    if (t.t === 'p' && '([{'.includes(t.v)) d++;
    if (t.t === 'p' && ')]}'.includes(t.v)) { if (d === 0) return k; d--; }
    if (d === 0 && t.t === 'p' && (t.v === ';' || t.v === ',')) return k;
  }
  return toks.length;
}

// ---------- (d) Hover-Namen ----------
const hover = [];
for (const f of JS) {
  const d = DATEI[f];
  for (const c of aufrufe(d.toks, 'merke')) {
    if (c.args.length < 3) continue;
    hover.push({ quelle: 'merke', id: txt(f, c.args[1]), name: txt(f, c.args[2]), ort: ort(f, c.a) });
  }
  // obj.userData.interaktiv = { id, name, … }
  for (let i = 0; i < d.toks.length - 3; i++) {
    const t = d.toks[i];
    if (t.t !== 'id' || t.v !== 'interaktiv' || d.toks[i + 1].v !== '=' || d.toks[i + 2].v !== '{') continue;
    const obj = d.toks.slice(i + 2, klammerEnde(d.toks, i + 2) + 1);
    const id = eigenschaft(obj, 'id'), name = eigenschaft(obj, 'name');
    if (!name) continue; // { id, name, station } aus merke selbst
    hover.push({ quelle: 'interaktiv', id: id ? txt(f, id) : [], name: txt(f, name), ort: ort(f, t.a) });
  }
}
// Kumpel-Namen (Platzhalter-Kumpels): name: '…' in kumpels.js
for (const f of ['kumpels.js']) {
  const d = DATEI[f]; if (!d) continue;
  for (let i = 0; i < d.toks.length - 2; i++) if (d.toks[i].t === 'id' && d.toks[i].v === 'name' && d.toks[i + 1].v === ':' && d.toks[i + 2].t === 'str') hover.push({ quelle: 'kumpel', id: [], name: [d.toks[i + 2].v], ort: ort(f, d.toks[i].a) });
}

// ---------- (e) Menütexte ----------
const menue = [];
for (const f of JS) {
  const d = DATEI[f];
  // Kontext: zuletzt gesehenes id === '…' / case '…': / id.startsWith('…') davor, in derselben Menü-Funktion
  const idVergleiche = [];
  for (let i = 0; i < d.toks.length - 2; i++) {
    const t = d.toks[i], n1 = d.toks[i + 1], n2 = d.toks[i + 2];
    if (t.t === 'id' && t.v === 'id' && ['===', '=='].includes(n1.v) && n2.t === 'str') idVergleiche.push({ a: t.a, id: n2.v });
    else if (t.t === 'id' && t.v === 'case' && n1.t === 'str') idVergleiche.push({ a: t.a, id: n1.v });
    else if (t.t === 'id' && t.v === 'id' && n1.v === '.' && n2.v === 'startsWith' && d.toks[i + 4]?.t === 'str') idVergleiche.push({ a: t.a, id: d.toks[i + 4].v + '…' });
  }
  const menueFn = d.fn.filter((r) => /^menue/.test(r.name));
  const kontext = (pos) => {
    const r = menueFn.find((x) => x.a <= pos && pos <= x.b);
    let k = null;
    for (const v of idVergleiche) { if (v.a > pos) break; if (!r || v.a >= r.a) k = v.id; }
    return r && k == null ? null : k;
  };
  const def = d.toks.some((t, i) => t.t === 'id' && t.v === 'A' && d.toks[i + 1]?.v === '=' && d.toks[i + 2]?.v === '(');
  if (def) for (const c of aufrufe(d.toks, 'A')) {
    if (!c.args.length) continue;
    menue.push({ art: 'eintrag', ort: ort(f, c.a), in: inFunktion(f, c.a), objekt: kontext(c.a), texte: txt(f, c.args[0]), symbol: c.args[1] ? txt(f, c.args[1]).join('|') : null });
  }
  // return [Titel, Info, Liste] in menueFuer / menue(…)
  for (let i = 0; i < d.toks.length - 2; i++) {
    if (d.toks[i].t !== 'id' || d.toks[i].v !== 'return' || d.toks[i + 1].v !== '[') continue;
    const { args } = argumente(d.toks, i + 1);
    if (args.length < 3) continue;
    const fn = inFunktion(f, d.toks[i].a);
    if (!(fn || '').split('/').some((n) => /^menue/.test(n))) continue;
    const titel = txt(f, args[0]), info = txt(f, args[1]);
    if (!nurText(info) && !nurText(titel)) continue;
    menue.push({ art: 'kopf', ort: ort(f, d.toks[i].a), in: fn, objekt: kontext(d.toks[i].a), titel, info });
  }
}

// ---------- (f) Aufgaben ----------
const aufgaben = { ofen: [], ofenSchritte: [], neben: [], erledigt: [], wo: [], fristen: [] };
{
  const f = 'spiel.js', d = DATEI[f];
  const fnAufg = d.fn.find((r) => r.name === 'aufgaben');
  for (let i = 0; i < d.toks.length - 3; i++) {
    const t = d.toks[i];
    if (fnAufg && t.a > fnAufg.a && t.a < fnAufg.b && t.t === 'id' && t.v === 'text' && d.toks[i + 1].v === ':' && d.toks[i - 1].v === '{') {
      const ende = ausdruckEnde(d.toks, i + 2);
      aufgaben.ofen.push({ ort: ort(f, t.a), texte: txt(f, d.toks.slice(i + 2, ende)) });
    }
  }
  const os = d.konst.get('OFEN_SCHRITTE');
  if (os?.werte) aufgaben.ofenSchritte = os.werte.map((w) => txt(f, w.toks)[0]);
  for (const c of aufrufe(d.toks, 'n')) {
    if (!fnAufg || c.a < fnAufg.a || c.a > fnAufg.b || c.args.length < 2) continue;
    aufgaben.neben.push({ icon: txt(f, c.args[0]), texte: txt(f, c.args[1]), mitRing: c.args[3] ? rohText(f, c.args[3]) : 'false', ort: ort(f, c.a) });
  }
  for (const c of aufrufe(d.toks, 'set')) {
    const vor = d.toks[c.k - 2];
    if (vor && vor.v === 'nebenErledigt' && c.args[0]) aufgaben.erledigt.push({ texte: txt(f, c.args[0]), ort: ort(f, c.a) });
  }
  const wo = d.konst.get('AUFGABE_WO');
  if (wo?.werte) aufgaben.wo = wo.werte.map((w) => ({ icon: w.schluessel, text: txt(f, w.toks)[0] }));
  const zahl = (toks) => { const v = txt(f, toks)[0]; return /^-?[0-9.]+$/.test(v) ? Number(v) : v; };
  for (const c of aufrufe(d.toks, 'dazu')) {
    if (c.args.length < 4) continue;
    aufgaben.fristen.push({ icon: txt(f, c.args[0])[0], titel: txt(f, c.args[1])[0], sekunden: zahl(c.args[3]), dringend: c.args[4] ? rohText(f, c.args[4]) === 'true' : false, ort: ort(f, c.a) });
  }
  // weitere *_FRIST-Konstanten
  aufgaben.fristKonstanten = {};
  for (const ff of JS) for (const [n, k] of DATEI[ff].konst) if (DATEI[ff].eigene.has(n) && /FRIST|_AB$|_ZEIT$/.test(n) && k.art === 'wert') aufgaben.fristKonstanten[`${ff}:${n}`] = txt(ff, k.toks)[0];
}

// ---------- (g) Testmenü ----------
const testmenue = [];
{
  const f = 'testmenue.js', d = DATEI[f];
  // Hilfsfunktionen wie const torbenZeile = (nr, text, art) => knopf(nr, text, …) zählen wie knopf
  const namen = ['knopf'];
  for (let i = 0; i < d.toks.length - 3; i++) {
    if (d.toks[i].v !== 'const' || d.toks[i + 2]?.v !== '=' || d.toks[i + 3]?.v !== '(') continue;
    const k = klammerEnde(d.toks, i + 3);
    if (d.toks[k + 1]?.v === '=>' && d.toks[k + 2]?.v === 'knopf') namen.push(d.toks[i + 1].v);
  }
  const st = [...aufrufe(d.toks, 'ueberschrift').map((c) => ({ ...c, art: 'u' })), ...namen.flatMap((n) => aufrufe(d.toks, n).map((c) => ({ ...c, art: 'k' })))].sort((a, b) => a.a - b.a);
  let gruppe = null;
  for (const c of st) {
    if (isDef(d.toks, c.k)) continue;
    if (c.art === 'u') { gruppe = txt(f, c.args[0])[0]; continue; }
    if (c.args.length < 2 || d.toks[c.k - 1]?.v === '=>') continue;
    if (c.args[0].length === 1 && c.args[0][0].t === 'id') continue; // knopf(nr, …) in der Hilfsfunktion selbst
    testmenue.push({ nr: txt(f, c.args[0])[0], text: txt(f, c.args[1]).join(' | '), gruppe, ort: ort(f, c.a) });
  }
}

// ---------- (h) Wut und Noten ----------
const wut = { fehler: [], wutPlus: [], aerger: [], direkt: [] };
{
  const f = 'spiel.js', d = DATEI[f];
  const i0 = d.toks.findIndex((t, i) => t.v === 'FEHLER' && d.toks[i - 1]?.v === 'const');
  if (i0 >= 0) {
    const { args } = argumente(d.toks, i0 + 2);
    for (const a of args) {
      if (!a.length || a[1]?.v !== ':') continue;
      const obj = a.slice(2);
      const w = (prop) => { const x = eigenschaft(obj, prop); return x ? txt(f, x)[0] : null; };
      wut.fehler.push({ schluessel: a[0].v, name: w('name'), wut: Number(w('wut')), stufe: w('stufe'), clip: w('clip'), texte: eigenschaft(obj, 'texte') ? rohText(f, eigenschaft(obj, 'texte')) : null, ort: ort(f, a[0].a) });
    }
  }
}
for (const f of JS) {
  const d = DATEI[f];
  for (const c of aufrufe(d.toks, 'wutPlus')) {
    if (isDef(d.toks, c.k) || !c.args[0]) continue;
    const obj = c.args[0];
    const w = eigenschaft(obj, 'wut'), n = eigenschaft(obj, 'name');
    wut.wutPlus.push({ wut: w ? txt(f, w)[0] : rohText(f, obj), name: n ? txt(f, n) : null, ort: ort(f, c.a), in: inFunktion(f, c.a) });
  }
  for (const c of aufrufe(d.toks, 'aerger')) {
    if (isDef(d.toks, c.k) || !c.args[0] || d.toks[c.k - 1]?.v === 'function') continue;
    wut.aerger.push({ wert: rohText(f, c.args[0]), ort: ort(f, c.a), in: inFunktion(f, c.a) });
  }
  // z.wut = … / z.wut -= … (Wut direkt gesenkt/gesetzt)
  for (let i = 0; i < d.toks.length - 3; i++) {
    const t = d.toks[i];
    if (t.t === 'id' && t.v === 'wut' && d.toks[i - 1]?.v === '.' && ['=', '-=', '+='].includes(d.toks[i + 1].v) && f !== 'testmenue.js') {
      const ende = ausdruckEnde(d.toks, i + 2);
      wut.direkt.push({ ausdruck: `${rohText(f, [d.toks[i - 2]])}.wut ${d.toks[i + 1].v} ${rohText(f, d.toks.slice(i + 2, ende))}`, ort: ort(f, t.a), in: inFunktion(f, t.a) });
    }
  }
}
const noten = {};
{
  const f = 'spiel.js', d = DATEI[f];
  const fn = d.fn.find((r) => r.name === 'note');
  if (fn) {
    const body = d.src.slice(fn.a, fn.b);
    noten.ort = ort(f, fn.a);
    noten.teile = [...body.matchAll(/^\s*(\w+):\s*(.+?),?\s*(\/\/.*)?$/gm)].map((m) => ({ teil: m[1], formel: m[2].trim() }));
    noten.schwellen = [...body.matchAll(/punkte >= (\d+) \? (\d)/g)].map((m) => ({ ab: Number(m[1]), note: Number(m[2]) }));
    noten.sonst = Number((/: (\d);\s*\n/.exec(body.slice(body.indexOf('const n ='))) || [])[1]) || null;
    noten.code = body.split('\n').map((l) => l.trim()).filter((l) => /\d/.test(l) && !l.startsWith('//'));
  }
}

// ---------- (i) Videos und Dateien ----------
const clipsJson = JSON.parse(fs.readFileSync(p('clips', 'clips.json'), 'utf8'));
const medien = { clips: [], kategorienLeer: [], loseClips: [], loseStimmen: [], direktImCode: [], fehlendeDateien: [] };
const alleQuellen = JS.map((f) => DATEI[f].src).join('\n');
const imCode = (name) => alleQuellen.includes(name) || alleQuellen.includes(name.replace(/\.[a-z0-9]+$/i, ''));
const benutzt = new Set();
for (const [kat, liste] of Object.entries(clipsJson)) {
  if (!Array.isArray(liste) || !liste.length) { medien.kategorienLeer.push(kat); continue; }
  for (const e of liste) {
    medien.clips.push({ kategorie: kat, ...e });
    if (e.datei) { benutzt.add(e.datei); if (!fs.existsSync(p('clips', e.datei))) medien.fehlendeDateien.push(`clips/${e.datei}`); }
  }
}
for (const f of fs.readdirSync(p('clips'))) if (/\.(mp4|webm|mov)$/i.test(f) && !benutzt.has(f)) (imCode(f) ? medien.direktImCode : medien.loseClips).push(`clips/${f}`);
const stimmDateien = new Set(Object.values(stimme.saetze || {}));
for (const f of fs.readdirSync(p('stimme'))) if (/\.(mp3|m4a|wav|ogg)$/i.test(f) && !stimmDateien.has(f)) (imCode(f) ? medien.direktImCode : medien.loseStimmen).push(`stimme/${f}`);
for (const f of stimmDateien) if (!fs.existsSync(p('stimme', f))) medien.fehlendeDateien.push(`stimme/${f}`);
medien.stimmenAnzahl = stimmDateien.size;

// ---------- Schreiben ----------
const git = (c) => { try { return execSync(c, { cwd: WURZEL, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return null; } };
const index = fs.readFileSync(p('index.html'), 'utf8');
const meta = {
  erstellt: new Date().toISOString(),
  commit: git('git rev-parse --short HEAD'),
  zweig: git('git rev-parse --abbrev-ref HEAD'),
  version: (/\?v=([0-9-]+)/.exec(index) || [])[1] || null,
  anzeige: (/id="versionsnr">([^<]+)</.exec(index) || [])[1] || null,
};
const stand = {
  meta,
  zaehler: {},
  saetze, zuordnungOhneSatz, aufnahmeOhneSatz,
  hinweise, minispiele, hover, menue, aufgaben, testmenue, wut, noten, medien,
};
stand.zaehler = {
  saetze: saetze.length, mitAufnahme: saetze.filter((s) => s.aufnahme).length, ohneNummer: saetze.filter((s) => !s.nummer).length,
  hinweise: hinweise.length, minispiele: minispiele.length, hover: hover.length, menue: menue.length,
  testmenue: testmenue.length, fehlerTabelle: wut.fehler.length, clips: medien.clips.length,
};
const datei = path.join(ziel, `stand-${meta.commit || 'ohne-git'}.json`);
fs.writeFileSync(datei, JSON.stringify(stand, null, 1));
console.log(`geschrieben: ${datei}`);
console.log(Object.entries(stand.zaehler).map(([k, v]) => `${k} ${v}`).join(' · '));
if (zuordnungOhneSatz.length) console.log(`Hinweis: ${zuordnungOhneSatz.length} Einträge in zuordnung.csv ohne Satz im Code`);
if (aufnahmeOhneSatz.length) console.log(`Hinweis: ${aufnahmeOhneSatz.length} Aufnahmen in stimme.json ohne Satz im Code`);
