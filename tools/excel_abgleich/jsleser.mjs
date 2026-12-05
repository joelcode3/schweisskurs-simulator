// Kleiner JS-Leser für den Excel-Abgleich (keine Zusatzpakete).
// Zerlegt eine JS-Datei in Tokens (Strings, Template-Strings mit ${…}, Namen, Zahlen, Zeichen),
// findet Aufrufe wie ui.hinweis(…) und löst Ausdrücke in Text-Varianten auf:
//   'a' + b      -> "a{b}"           (unbekanntes wird zu {…} Platzhalter)
//   x ? 'a' : 'b' -> ["a", "b"]      (Bedingung egal, beide Varianten)
//   `n ${k === 1 ? 'Tasse' : 'Tassen'}` -> ["n Tasse", "n Tassen"]
//   TABELLE[id]  -> alle Werte der Tabelle (wenn TABELLE ein Objekt/Array aus Texten ist)

const PUNKTE = ['...', '===', '!==', '**=', '<<=', '>>=', '>>>', '&&=', '||=', '??=', '=>', '==', '!=', '<=', '>=', '&&', '||', '??', '?.', '++', '--', '+=', '-=', '*=', '/=', '%=', '**', '<<', '>>'];
const REGEX_DAVOR = new Set(['(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';', '&&', '||', '??', '=>', 'return', 'typeof', 'case', '+', '-', '*', '%', '<', '>', '==', '===', '!=', '!==']);

export function zerlege(src, start = 0, bisKlammer = false) {
  const toks = [];
  let i = start, tiefe = 0;
  const letzter = () => { const t = toks[toks.length - 1]; return t ? (t.t === 'p' || t.t === 'id' ? t.v : '#') : '('; };
  while (i < src.length) {
    const c = src[i];
    if (c === '\n' || c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '/' && src[i + 1] === '/') { const e = src.indexOf('\n', i); i = e < 0 ? src.length : e; continue; }
    if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? src.length : e + 2; continue; }
    if (c === "'" || c === '"') {
      let j = i + 1, v = '';
      while (j < src.length && src[j] !== c) {
        if (src[j] === '\\') { v += esc(src, j); j += escLen(src, j); continue; }
        v += src[j++];
      }
      toks.push({ t: 'str', v, a: i, b: j + 1 });
      i = j + 1; continue;
    }
    if (c === '`') {
      const teile = []; let j = i + 1, s = '';
      while (j < src.length && src[j] !== '`') {
        if (src[j] === '\\') { s += esc(src, j); j += escLen(src, j); continue; }
        if (src[j] === '$' && src[j + 1] === '{') {
          if (s) teile.push(s); s = '';
          const r = zerlege(src, j + 2, true);
          teile.push({ toks: r.toks, a: j + 2, b: r.ende });
          j = r.ende + 1; continue;
        }
        s += src[j++];
      }
      if (s) teile.push(s);
      toks.push({ t: 'tpl', teile, a: i, b: j + 1 });
      i = j + 1; continue;
    }
    if (c === '/' && REGEX_DAVOR.has(letzter())) {
      let j = i + 1, klasse = false;
      while (j < src.length && (src[j] !== '/' || klasse) && src[j] !== '\n') {
        if (src[j] === '\\') j++;
        else if (src[j] === '[') klasse = true;
        else if (src[j] === ']') klasse = false;
        j++;
      }
      j++;
      while (/[a-z]/.test(src[j] || '')) j++;
      toks.push({ t: 'rx', v: src.slice(i, j), a: i, b: j });
      i = j; continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      const m = /^(0x[0-9a-fA-F_]+|[0-9_]*\.?[0-9_]+(e[-+]?[0-9]+)?)/.exec(src.slice(i));
      const roh = m ? m[0] : c;
      toks.push({ t: 'num', v: Number(roh.replace(/_/g, '')), a: i, b: i + roh.length });
      i += roh.length; continue;
    }
    if (/[A-Za-z_$À-ɏ]/.test(c)) {
      const m = /^[A-Za-z0-9_$À-ɏ]+/.exec(src.slice(i));
      toks.push({ t: 'id', v: m[0], a: i, b: i + m[0].length });
      i += m[0].length; continue;
    }
    if (bisKlammer) {
      if (c === '{') tiefe++;
      if (c === '}') { if (tiefe === 0) return { toks, ende: i }; tiefe--; }
    }
    const p = PUNKTE.find((q) => src.startsWith(q, i)) || c;
    toks.push({ t: 'p', v: p, a: i, b: i + p.length });
    i += p.length;
  }
  return { toks, ende: i };
}

function escLen(src, j) {
  const n = src[j + 1];
  if (n === 'u') return src[j + 2] === '{' ? src.indexOf('}', j) - j + 1 : 6;
  if (n === 'x') return 4;
  return 2;
}
function esc(src, j) {
  const n = src[j + 1];
  if (n === 'n') return '\n';
  if (n === 't') return '\t';
  if (n === 'u') { const h = src[j + 2] === '{' ? src.slice(j + 3, src.indexOf('}', j)) : src.slice(j + 2, j + 6); return String.fromCodePoint(parseInt(h, 16)); }
  if (n === 'x') return String.fromCharCode(parseInt(src.slice(j + 2, j + 4), 16));
  if (n === '\n') return '';
  return n;
}

const AUF = new Set(['(', '[', '{']), ZU = new Set([')', ']', '}']);

// Ende der Klammer, die bei toks[i] aufgeht (Index der schließenden)
export function klammerEnde(toks, i) {
  let d = 0;
  for (let k = i; k < toks.length; k++) {
    const t = toks[k];
    if (t.t !== 'p') continue;
    if (AUF.has(t.v)) d++;
    else if (ZU.has(t.v)) { d--; if (d === 0) return k; }
  }
  return toks.length - 1;
}

// Tokens zwischen toks[i] (öffnende Klammer) und ihrem Ende an Kommas der obersten Ebene teilen
export function argumente(toks, i) {
  const ende = klammerEnde(toks, i);
  const args = []; let akt = [], d = 0;
  for (let k = i + 1; k < ende; k++) {
    const t = toks[k];
    if (t.t === 'p' && AUF.has(t.v)) d++;
    if (t.t === 'p' && ZU.has(t.v)) d--;
    if (d === 0 && t.t === 'p' && t.v === ',') { args.push(akt); akt = []; continue; }
    akt.push(t);
  }
  if (akt.length) args.push(akt);
  return { args, ende };
}

// Aufrufe finden: name (oder obj.name), gefolgt von '('
export function aufrufe(toks, name, { objekt = null } = {}) {
  const treffer = [];
  for (let k = 0; k < toks.length - 1; k++) {
    const t = toks[k];
    if (t.t !== 'id' || t.v !== name) continue;
    if (toks[k + 1].t !== 'p' || toks[k + 1].v !== '(') continue;
    const vor = toks[k - 1], vorvor = toks[k - 2];
    if (vor && vor.t === 'id' && vor.v === 'function') continue; // Definition
    if (vor && vor.t === 'p' && (vor.v === '.' || vor.v === '?.')) {
      if (objekt && !(vorvor && vorvor.t === 'id' && vorvor.v === objekt)) continue;
    } else if (objekt) continue;
    const { args, ende } = argumente(toks, k + 1);
    treffer.push({ k, a: t.a, args, ende });
  }
  // auch in Template-Teilen suchen
  for (const t of toks) if (t.t === 'tpl') for (const teil of t.teile) if (typeof teil !== 'string') treffer.push(...aufrufe(teil.toks, name, { objekt }));
  return treffer;
}

// Konstanten einer Datei sammeln: const X = 'text' | `tpl` | 123 | { k: 'text', … } | [ 'a', 'b' ]
export function konstanten(toks, src) {
  const k = new Map();
  for (let i = 0; i < toks.length - 3; i++) {
    if (toks[i].t !== 'id' || toks[i].v !== 'const') continue;
    const n = toks[i + 1], gl = toks[i + 2];
    if (n.t !== 'id' || gl.t !== 'p' || gl.v !== '=') continue;
    const w = toks[i + 3];
    if (w.t === 'num' && !/^[A-Z0-9_]+$/.test(n.v)) continue; // Zahlen nur bei GROSS geschriebenen Konstanten
    if (w.t === 'str' || w.t === 'num') { const nach = toks[i + 4]; if (!nach || (nach.t === 'p' && [';', ','].includes(nach.v)) || nach.t === 'id') k.set(n.v, { art: 'wert', toks: [w] }); continue; }
    if (w.t === 'tpl') { k.set(n.v, { art: 'wert', toks: [w] }); continue; }
    if (w.t === 'p' && (w.v === '{' || w.v === '[')) {
      const tab = tabelle(toks, i + 3, src);
      if (tab) k.set(n.v, { art: 'tabelle', werte: tab });
    }
  }
  return k;
}

// Objekt-/Array-Literal aus lauter Texten (auch verschachtelt) -> Liste [{schluessel, toks}]; sonst null
export function tabelle(toks, i, src) {
  const ende = klammerEnde(toks, i);
  const istArray = toks[i].v === '[';
  const { args } = argumente(toks, i);
  const werte = [];
  let n = 0;
  for (const a of args) {
    if (!a.length) continue;
    let schluessel, wert;
    if (istArray) { schluessel = String(++n); wert = a; }
    else {
      const dp = a.findIndex((t) => t.t === 'p' && t.v === ':');
      if (dp !== 1) return null;
      schluessel = a[0].t === 'str' ? a[0].v : a[0].t === 'id' || a[0].t === 'num' ? String(a[0].v) : null;
      if (schluessel == null) return null;
      wert = a.slice(2);
    }
    if (wert.length === 1 && (wert[0].t === 'str' || wert[0].t === 'tpl')) werte.push({ schluessel, toks: wert });
    else if (wert.length && wert[0].t === 'p' && (wert[0].v === '{' || wert[0].v === '[') && klammerEnde(wert, 0) === wert.length - 1) {
      const sub = tabelle(wert, 0, src);
      if (!sub) return null;
      for (const s of sub) werte.push({ schluessel: `${schluessel}.${s.schluessel}`, toks: s.toks });
    } else return null;
  }
  return werte.length ? werte : null;
  void ende;
}

const MAX_VAR = 40;

// Ausdruck (Token-Liste) -> Liste von Text-Varianten
export function aufloesen(toks, src, konst = new Map(), tiefe = 0) {
  toks = toks.filter(Boolean);
  if (!toks.length) return [''];
  if (tiefe > 12) return [platzhalter(toks, src)];
  // äußere Klammern weg
  while (toks.length > 1 && toks[0].t === 'p' && toks[0].v === '(' && klammerEnde(toks, 0) === toks.length - 1) toks = toks.slice(1, -1);
  const oben = obersteEbene(toks);
  // Ternär: a ? b : c
  const fz = oben.find((k) => toks[k].v === '?');
  if (fz != null) {
    let d = 0, dp = -1;
    for (const k of oben) {
      if (k <= fz) continue;
      if (toks[k].v === '?') d++;
      if (toks[k].v === ':') { if (d === 0) { dp = k; break; } d--; }
    }
    if (dp > 0) return eindeutig([...aufloesen(toks.slice(fz + 1, dp), src, konst, tiefe + 1), ...aufloesen(toks.slice(dp + 1), src, konst, tiefe + 1)]);
  }
  // a || b, a ?? b: beide Varianten (ohne reine Platzhalter, wenn es Text gibt)
  for (const op of ['||', '??']) {
    const st = oben.filter((k) => toks[k].v === op);
    if (st.length) {
      const teile = schneiden(toks, st);
      const v = teile.flatMap((t) => aufloesen(t, src, konst, tiefe + 1));
      return eindeutig(v);
    }
  }
  // a && b: nur b
  const und = oben.filter((k) => toks[k].v === '&&');
  if (und.length) return aufloesen(toks.slice(und[und.length - 1] + 1), src, konst, tiefe + 1);
  // a + b + c
  const plus = oben.filter((k) => toks[k].v === '+');
  if (plus.length) {
    let erg = [''];
    for (const teil of schneiden(toks, plus)) erg = kreuz(erg, aufloesen(teil, src, konst, tiefe + 1));
    return erg;
  }
  if (toks.length === 1) {
    const t = toks[0];
    if (t.t === 'str') return [t.v];
    if (t.t === 'num') return [String(t.v)];
    if (t.t === 'tpl') {
      let erg = [''];
      for (const teil of t.teile) erg = kreuz(erg, typeof teil === 'string' ? [teil] : aufloesen(teil.toks, src, konst, tiefe + 1));
      return erg;
    }
    if (t.t === 'id' && konst.has(t.v) && konst.get(t.v).art === 'wert') return aufloesen(konst.get(t.v).toks, src, konst, tiefe + 1);
  }
  // TABELLE[x] oder TABELLE.k
  if (toks[0].t === 'id' && konst.has(toks[0].v) && konst.get(toks[0].v).art === 'tabelle' && toks.length > 1) {
    const tab = konst.get(toks[0].v).werte;
    if (toks[1].v === '[' && klammerEnde(toks, 1) === toks.length - 1) return eindeutig(tab.flatMap((w) => aufloesen(w.toks, src, konst, tiefe + 1)));
    if (toks[1].v === '.' && toks.length === 3) { const w = tab.find((x) => x.schluessel === toks[2].v); if (w) return aufloesen(w.toks, src, konst, tiefe + 1); }
  }
  return [platzhalter(toks, src)];
}

function obersteEbene(toks) {
  const k = []; let d = 0;
  toks.forEach((t, i) => {
    if (t.t !== 'p') return;
    if (AUF.has(t.v)) d++;
    else if (ZU.has(t.v)) d--;
    else if (d === 0) k.push(i);
  });
  return k;
}
function schneiden(toks, stellen) {
  const teile = []; let von = 0;
  for (const s of stellen) { teile.push(toks.slice(von, s)); von = s + 1; }
  teile.push(toks.slice(von));
  return teile;
}
function kreuz(a, b) {
  const erg = [];
  for (const x of a) for (const y of b) { erg.push(x + y); if (erg.length >= MAX_VAR) return erg; }
  return erg;
}
function eindeutig(l) { return [...new Set(l)].slice(0, MAX_VAR); }
export function roh(toks, src) {
  if (!toks.length) return '';
  return src.slice(toks[0].a, toks[toks.length - 1].b).replace(/\s+/g, ' ');
}
function platzhalter(toks, src) { return `{${roh(toks, src)}}`; }

// Zeilennummer zu einer Position
export function zeilenFinder(src) {
  const starts = [0];
  for (let i = 0; i < src.length; i++) if (src[i] === '\n') starts.push(i + 1);
  return (pos) => {
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (starts[m] <= pos) lo = m; else hi = m - 1; }
    return lo + 1;
  };
}

// Eigenschaft prop: … in einem Objekt-Literal (Tokens des Literals inkl. Klammern)
export function eigenschaft(objToks, prop) {
  if (!objToks.length || objToks[0].v !== '{') return null;
  const { args } = argumente(objToks, 0);
  for (const a of args) if (a[0] && (a[0].v === prop) && a[1] && a[1].v === ':') return a.slice(2);
  return null;
}
