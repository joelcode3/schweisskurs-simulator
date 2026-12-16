// Geräusche werden live erzeugt. Paket Sounds: Für einige gibt es Aufnahmen (assets/fx/NNNN.m4a, Nummer = Reiter
// „Sounds“ im Sheet). Liegt eine Datei vor und ließ sie sich laden, hat sie Vorrang; sonst bleibt das live erzeugte Geräusch.
let ctx = null;
let master = null;
let werk = null;
let rausch = null;
let lautstaerke = 0.8;
let spielTonAus = false; // während eines Ausraster-Videos: alle Spielgeräusche aus (nur der Videoton läuft)
export function setzeLautstaerke(v) {
  lautstaerke = v;
  if (master) master.gain.setTargetAtTime(spielTonAus ? 0 : v * 0.875, ctx.currentTime, 0.03);
}
export function spielTonStumm(an) {
  spielTonAus = an;
  if (master) master.gain.setTargetAtTime(an ? 0 : lautstaerke * 0.875, ctx.currentTime, 0.05);
}

export function werkLautstaerke(v) { if (werk) werk.gain.setTargetAtTime(v, ctx.currentTime, 0.15); }

export function audioStart() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = lautstaerke * 0.875;
    master.connect(ctx.destination);
    werk = ctx.createGain(); // Geräusche aus der Werkstatt: draußen mit Abstand leiser (werkLautstaerke)
    werk.connect(master);
    const len = ctx.sampleRate * 2;
    rausch = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = rausch.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    fxLaden();
  }
  if (ctx.state === 'suspended') ctx.resume();
}

// ---------- Paket Sounds: Aufnahmen (FX) ----------
// Nummer -> Beschreibung (aus dem Reiter „Sounds“ im Sheet; nur lesen, nichts umbenennen)
export const FX_LISTE = {
  '0020': 'Bier aufmachen', '0021': 'Gertenklatsch', '0030': 'Feuer knistert (Mülleimer)', '0031': 'Feuerlöscher-Pulver',
  '0032': 'Rohrbruch spritzt', '0033': 'Grill brutzelt', '0035': 'Bier zischt auf Glut', '0036': 'Schritte auf Kies',
  '0037': 'Schritte Werkstatt', '0040': 'Akkuschrauber', '0041': 'Kühlschrank öffnen', '0045': 'Hoflader-Hydraulik',
  '0047': 'Segway surrt', '0049': 'Pömpel gluckert', '0060': 'Bremsenreiniger sprühen', '0061': 'Stichflamme',
  '0063': 'Explosion',
  '0002': 'Hühner gackern', '0003': 'Kühe muhen', '0008': 'Flex', '0053': 'Motorhaube polieren', '0055': 'Licht ausschalten',
  '0062': 'Gasflasche entlüften',
};
const fxPuffer = {};       // Nummer -> AudioBuffer (nur wenn geladen)
const fxStatus = {};       // Nummer -> 'laedt' | 'da' | 'fehlt'
const nichtEingebaut = (nr) => FX_LISTE[nr].startsWith('(noch nicht eingebaut)');
// alle = auch die noch nicht eingebauten (nur für den Sound-Test T146, sonst unnötige Ladezeit)
export function fxLaden(alle = false) {
  if (!ctx) return;
  for (const nr of Object.keys(FX_LISTE)) {
    if (fxStatus[nr] || (!alle && nichtEingebaut(nr))) continue;
    fxStatus[nr] = 'laedt';
    fetch(`assets/fx/${nr}.m4a`)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then((b) => new Promise((ok, nein) => { const p = ctx.decodeAudioData(b, ok, nein); if (p && p.then) p.then(ok, nein); }))
      .then((buf) => { fxPuffer[nr] = buf; fxStatus[nr] = 'da'; })
      .catch(() => { fxStatus[nr] = 'fehlt'; });
  }
}
export function fxDa(nr) { return !!fxPuffer[nr]; }
export function fxZustand() { return { ...fxStatus }; }
// Einmal abspielen (von vorn). bis = höchstens so viele Sekunden (dann kurz ausblenden). ziel: 'werk' = Werkstatt-Bus.
// Rückgabe: Griff { stopp(), dauer }, wenn die Datei spielt (sonst false: dann das live erzeugte Geräusch nehmen)
export function fxEinmal(nr, lautst = 1, { bis = 0, ab = 0, ziel = null, pan = null } = {}) {
  if (!ctx || !fxPuffer[nr]) return false;
  const t = ctx.currentTime, buf = fxPuffer[nr];
  const q = ctx.createBufferSource(); q.buffer = buf;
  const g = ctx.createGain(); g.gain.value = lautst;
  // pan: -1 links … 1 rechts (Umgebungsgeräusche nach Richtung)
  let kette = q.connect(g);
  if (pan !== null && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; kette = kette.connect(p); }
  kette.connect(ziel === 'werk' ? werk : master);
  // ab = 'zufall': irgendwo einsteigen, so dass „bis“ noch hineinpasst
  const start = ab === 'zufall' ? Math.random() * Math.max(0, buf.duration - (bis || 0.5)) : Math.min(ab, Math.max(0, buf.duration - 0.05));
  q.start(t, start);
  const lang = bis > 0 ? Math.min(bis, buf.duration - start) : buf.duration - start;
  if (bis > 0 && lang < buf.duration - start) { g.gain.setValueAtTime(lautst, t + Math.max(0, lang - 0.12)); g.gain.linearRampToValueAtTime(0, t + lang); q.stop(t + lang + 0.02); }
  // Rückgabe: Griff zum vorzeitigen Stoppen (zählt als „true“)
  return { stopp() { try { const j = ctx.currentTime; g.gain.cancelScheduledValues(j); g.gain.setValueAtTime(g.gain.value, j); g.gain.linearRampToValueAtTime(0, j + 0.08); q.stop(j + 0.1); } catch { /* schon aus */ } }, dauer: lang };
}
// Schleife, solange etwas läuft: steigt an einer zufälligen Stelle ein (Dateien sind teils länger als nötig) und fängt am
// Ende wieder von vorn an. Rückgabe wie dauer(): { stopp(), staerke(x), pegel(g) } oder null, wenn keine Datei geladen ist.
function fxSchleife(nr, lautst = 1, ziel = null) {
  if (!ctx || !fxPuffer[nr]) return null;
  const t = ctx.currentTime, buf = fxPuffer[nr];
  const q = ctx.createBufferSource(); q.buffer = buf; q.loop = true;
  const aus = ctx.createGain();
  aus.gain.setValueAtTime(0, t); aus.gain.linearRampToValueAtTime(lautst, t + 0.04);
  const pegelG = ctx.createGain(); pegelG.gain.value = 1;
  const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  if (panner) q.connect(pegelG).connect(aus).connect(panner).connect(ziel === 'werk' ? werk : master);
  else q.connect(pegelG).connect(aus).connect(ziel === 'werk' ? werk : master);
  q.start(t, Math.random() * Math.max(0, buf.duration - 0.5));
  let weg = false;
  return {
    staerke() {},
    pegel(x) { if (!weg) pegelG.gain.setTargetAtTime(Math.max(0, x), ctx.currentTime, 0.1); },
    richtung(p) { if (!weg && panner) panner.pan.setTargetAtTime(Math.max(-0.9, Math.min(0.9, p)), ctx.currentTime, 0.1); },
    stopp() {
      if (weg) return; weg = true;
      const j = ctx.currentTime;
      aus.gain.cancelScheduledValues(j); aus.gain.setValueAtTime(aus.gain.value, j); aus.gain.linearRampToValueAtTime(0, j + 0.12);
      q.stop(j + 0.15);
    },
  };
}
export function fxDauer(nr, lautst = 1, ziel = null) { return fxSchleife(nr, lautst, ziel); }

function rauschQuelle() {
  const q = ctx.createBufferSource();
  q.buffer = rausch;
  q.loop = true;
  q.loopStart = Math.random();
  return q;
}

function huelle(gain, t, a, h, r, wert = 1) {
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(wert, t + a);
  gain.gain.setValueAtTime(wert, t + a + h);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + a + h + r);
}

export function blip(hoch = 880, lang = 0.08, lautst = 0.25) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'square';
  o.frequency.setValueAtTime(hoch, t);
  o.frequency.exponentialRampToValueAtTime(hoch * 1.5, t + lang);
  huelle(g, t, 0.005, lang * 0.5, lang * 0.5, lautst);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + lang + 0.05);
}

export function klonk(lautst = 0.6) {
  if (!ctx) return;
  const t = ctx.currentTime;
  for (const [f, v] of [[620, 1], [1480, 0.5], [2650, 0.3]]) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = f * (0.95 + Math.random() * 0.1);
    huelle(g, t, 0.002, 0.01, 0.25, lautst * v);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.35);
  }
  const q = rauschQuelle();
  const f = ctx.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = 2500;
  const g = ctx.createGain();
  huelle(g, t, 0.001, 0.01, 0.05, lautst * 0.6);
  q.connect(f).connect(g).connect(master);
  q.start(t);
  q.stop(t + 0.1);
}

export function kratzen() {
  if (!ctx) return;
  const t = ctx.currentTime;
  for (let i = 0; i < 4; i++) {
    const q = rauschQuelle();
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 3000 + Math.random() * 1500;
    f.Q.value = 2;
    const g = ctx.createGain();
    huelle(g, t + i * 0.16, 0.02, 0.08, 0.04, 0.35);
    q.connect(f).connect(g).connect(master);
    q.start(t + i * 0.16);
    q.stop(t + i * 0.16 + 0.2);
  }
}

// Dauergeräusche: Flex, Schweißen, Gas, Wasser. Rückgabe: { stopp(), staerke(x) }
export function dauer(art, lautst = 1, { fx = null, fxLautst = null, fxStaerke = false } = {}) {
  if (!ctx) return { stopp() {}, staerke() {}, pegel() {} };
  // Paket Sounds: Aufnahme vorhanden? Dann die (in Schleife), sonst wie bisher live erzeugt.
  // fxStaerke: staerke(x) regelt bei der Aufnahme die Lautstärke (z. B. Flex: Druck beim Schneiden)
  if (fx) {
    const s = fxSchleife(fx, fxLautst ?? lautst, art === 'flex' || art === 'schweissen' ? 'werk' : null);
    if (s) { if (fxStaerke) s.staerke = (x) => s.pegel(0.35 + 0.65 * Math.max(0, Math.min(1, x))); return s; }
  }
  const t = ctx.currentTime;
  const aus = ctx.createGain();
  // sofort da (sehr kurzes Einblenden, kein Verzögerungsgefühl)
  aus.gain.setValueAtTime(0, t);
  aus.gain.linearRampToValueAtTime(lautst, t + 0.02);
  aus.connect(art === 'flex' || art === 'schweissen' ? werk : master); // Werkstattgeräusche draußen leiser, eigene Geräte nicht
  const knoten = [];
  let staerkeGain = null;

  if (art === 'flex') {
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = 190;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 23;
    const lfoG = ctx.createGain();
    lfoG.gain.value = 6;
    lfo.connect(lfoG).connect(o.frequency);
    const og = ctx.createGain();
    og.gain.value = 0.08;
    o.connect(og).connect(aus);
    const q = rauschQuelle();
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 4200;
    f.Q.value = 0.8;
    staerkeGain = ctx.createGain();
    staerkeGain.gain.value = 0.05;
    q.connect(f).connect(staerkeGain).connect(aus);
    knoten.push(o, lfo, q);
  } else if (art === 'schweissen') {
    const q = rauschQuelle();
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 1800;
    const knister = ctx.createGain();
    knister.gain.value = 0;
    q.connect(f).connect(knister).connect(aus);
    // zufälliges Knistern
    const intervall = setInterval(() => {
      if (!ctx) return;
      const jetzt = ctx.currentTime;
      knister.gain.cancelScheduledValues(jetzt);
      knister.gain.setValueAtTime(0.05 + Math.random() * 0.35 * (staerkeGain ? staerkeGain.gain.value : 1), jetzt);
      knister.gain.exponentialRampToValueAtTime(0.03, jetzt + 0.04);
    }, 35);
    staerkeGain = ctx.createGain();
    staerkeGain.gain.value = 1;
    const brumm = ctx.createOscillator();
    brumm.type = 'square';
    brumm.frequency.value = 100;
    const bg = ctx.createGain();
    bg.gain.value = 0.02;
    brumm.connect(bg).connect(aus);
    knoten.push(q, brumm);
    knoten.intervall = intervall;
  } else if (art === 'gas' || art === 'wasser') {
    const q = rauschQuelle();
    const f = ctx.createBiquadFilter();
    f.type = art === 'gas' ? 'highpass' : 'lowpass';
    f.frequency.value = art === 'gas' ? 3500 : 900;
    const g = ctx.createGain();
    g.gain.value = art === 'gas' ? 0.18 : 0.4;
    q.connect(f).connect(g).connect(aus);
    if (art === 'wasser') {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 7;
      const lg = ctx.createGain();
      lg.gain.value = 300;
      lfo.connect(lg).connect(f.frequency);
      knoten.push(lfo);
    }
    knoten.push(q);
  } else if (art === 'benz') {
    // Paket 10: Dennis' Benz (alter Diesel): tiefes Nageln, staerke(x) = Drehzahl 0…1
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 34;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 11;
    const lg = ctx.createGain(); lg.gain.value = 0.5;
    const am = ctx.createGain(); am.gain.value = 0.55;
    lfo.connect(lg).connect(am.gain);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320;
    o.connect(lp).connect(am);
    const n = rauschQuelle(), nf = ctx.createBiquadFilter(), ng = ctx.createGain();
    nf.type = 'bandpass'; nf.frequency.value = 900; nf.Q.value = 1.2; ng.gain.value = 0.09;
    n.connect(nf).connect(ng).connect(am);
    staerkeGain = ctx.createGain(); staerkeGain.gain.value = 0.5;
    am.connect(staerkeGain).connect(aus);
    knoten.push(o, lfo, n);
    knoten.benz = { o, lfo, lp };
  }
  for (const k of knoten) k.start(t);
  return {
    staerke(x) {
      if (art === 'flex' && staerkeGain) staerkeGain.gain.setTargetAtTime(0.05 + x * 0.25, ctx.currentTime, 0.05);
      if (art === 'schweissen' && staerkeGain) staerkeGain.gain.value = x;
      if (art === 'benz' && knoten.benz) {
        const j = ctx.currentTime, b = knoten.benz;
        b.o.frequency.setTargetAtTime(34 + x * 40, j, 0.2); b.lfo.frequency.setTargetAtTime(11 + x * 16, j, 0.2); b.lp.frequency.setTargetAtTime(320 + x * 500, j, 0.2);
      }
    },
    // Paket 10: Lautstärke nach Entfernung (nur benz)
    pegel(g) { if (staerkeGain && art === 'benz') staerkeGain.gain.setTargetAtTime(Math.max(0, g), ctx.currentTime, 0.15); },
    stopp() {
      const j = ctx.currentTime;
      aus.gain.cancelScheduledValues(j);
      aus.gain.setValueAtTime(aus.gain.value, j);
      aus.gain.linearRampToValueAtTime(0, j + 0.1);
      for (const k of knoten) k.stop(j + 0.15);
      if (knoten.intervall) clearInterval(knoten.intervall);
    },
  };
}

// Platzhalter-Stimme für Dennis, solange keine echten Clips da sind: Brummeln in Silben.
// Gebrabbel ohne Aufnahme: gedämpfte Posaune wie die Erwachsenen bei den Peanuts ("wah-wah-wah")
// Rückgabe: { dauer, stopp(ausblenden), lautstaerke(v) }
export function brummeln(silben = 8, wut = 0, lautst = 1) {
  if (!ctx) return { dauer: 0, stopp() {}, lautstaerke() {} };
  const bus = ctx.createGain();
  bus.gain.value = lautst;
  bus.connect(master);
  const quellen = [];
  let t = ctx.currentTime + 0.02;
  const start = t;
  const woerter = Math.max(2, Math.ceil(silben * 0.7));
  // Wah-Kurve: Dämpfer geht auf und wieder zu
  const kurve = (lo, hi) => Float32Array.from({ length: 24 }, (_, i) => lo + (hi - lo) * Math.pow(Math.sin(Math.PI * i / 23), 1.5));
  for (let i = 0; i < woerter; i++) {
    const lang = (0.14 + Math.random() * 0.12) * (1 - wut * 0.2);
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    const grund = (140 + wut * 45) * (0.86 + Math.random() * 0.28);
    o.frequency.setValueAtTime(grund, t);
    o.frequency.linearRampToValueAtTime(grund * 1.12, t + lang * 0.5);
    o.frequency.linearRampToValueAtTime(grund * 0.92, t + lang);
    const offen = kurve(500, 2400 + wut * 800);
    const f1 = ctx.createBiquadFilter();
    const f2 = ctx.createBiquadFilter();
    for (const f of [f1, f2]) {
      f.type = 'lowpass';
      f.Q.value = 2.5 + wut * 2;
      f.frequency.setValueCurveAtTime(offen, t, lang);
    }
    const g = ctx.createGain();
    huelle(g, t, 0.025, lang - 0.05, 0.04, 0.55 + wut * 0.35);
    o.connect(f1).connect(f2).connect(g).connect(bus);
    o.start(t);
    o.stop(t + lang + 0.06);
    quellen.push(o);
    t += lang + (0.03 + Math.random() * 0.1) * (1 - wut * 0.5);
  }
  const dauer = t - start;
  let aus = false;
  return {
    dauer,
    lautstaerke(v) { if (!aus) bus.gain.setTargetAtTime(v, ctx.currentTime, 0.02); },
    stopp(ausblenden = 0.25) {
      if (aus) return;
      aus = true;
      const j = ctx.currentTime;
      bus.gain.cancelScheduledValues(j);
      bus.gain.setValueAtTime(bus.gain.value, j);
      bus.gain.linearRampToValueAtTime(0, j + ausblenden);
      for (const o of quellen) { try { o.stop(j + ausblenden + 0.05); } catch { /* schon aus */ } }
    },
  };
}

// Paket 10: Anlasser (Orgeln), danach springt der Diesel an
export function anlasser(lautst = 0.5) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(18, t);
  const lfo = ctx.createOscillator(); lfo.frequency.value = 7;
  const lg = ctx.createGain(); lg.gain.value = 0.6;
  const am = ctx.createGain(); am.gain.value = 0.5;
  lfo.connect(lg).connect(am.gain);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lautst * 0.5, t + 0.05); g.gain.setValueAtTime(lautst * 0.5, t + 1.0); g.gain.linearRampToValueAtTime(0, t + 1.15);
  o.connect(lp).connect(am).connect(g).connect(master);
  o.start(t); lfo.start(t); o.stop(t + 1.2); lfo.stop(t + 1.2);
}

export function rumms() {
  if (!ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(40, t + 0.3);
  huelle(g, t, 0.005, 0.05, 0.35, 0.9);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.5);
}

export function jingle(gut = true) {
  if (!ctx) return;
  const noten = gut ? [523, 659, 784, 1046] : [392, 370, 349, 262];
  noten.forEach((f, i) => {
    const t = ctx.currentTime + i * 0.13;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = f;
    huelle(g, t, 0.01, 0.08, 0.2, 0.3);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.4);
  });
}

// Gesprochene Dennis-Sätze (Aufnahmen aus stimme/). Rückgabe: { fertig, pegel(), stopp() } oder null.
const stimmPuffer = new Map();
async function ladeStimme(url) {
  if (!stimmPuffer.has(url)) {
    stimmPuffer.set(url, fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${r.status}`);
      return r.arrayBuffer();
    }).then((d) => new Promise((ok, fehler) => ctx.decodeAudioData(d, ok, fehler))));
  }
  return stimmPuffer.get(url);
}
// Dennis spricht nie zwei Sätze gleichzeitig: eine neue Dennis-Stimme blendet die alte aus.
// opt.nurWennStill (Gemurmel): spricht gerade jemand, wird nichts abgespielt. opt.gruppe 'effekt' = kein Sprechen (Klospülung).
const dennisStimmen = new Set();
export async function stimmeAbspielen(url, lautst = 1.1, opt = {}) {
  if (!ctx) return null;
  const gruppe = opt.gruppe || 'dennis';
  let puffer;
  try {
    puffer = await ladeStimme(url);
  } catch {
    stimmPuffer.delete(url);
    return null;
  }
  if (gruppe === 'dennis') {
    if (opt.nurWennStill && dennisStimmen.size) return null;
    for (const alt of [...dennisStimmen]) alt.stopp(0.1);
  }
  const quelle = ctx.createBufferSource();
  quelle.buffer = puffer;
  const analyse = ctx.createAnalyser();
  analyse.fftSize = 512;
  const g = ctx.createGain();
  g.gain.value = lautst;
  quelle.connect(analyse).connect(g).connect(master);
  const daten = new Uint8Array(analyse.fftSize);
  const fertig = new Promise((res) => { quelle.onended = res; });
  quelle.start();
  const stimme = {
    dauer: puffer.duration,
    fertig,
    lautstaerke(v) { g.gain.setTargetAtTime(v, ctx.currentTime, 0.02); },
    pegel() {
      analyse.getByteTimeDomainData(daten);
      let summe = 0;
      for (const v of daten) summe += ((v - 128) / 128) ** 2;
      return Math.sqrt(summe / daten.length);
    },
    stopp(ausblenden = 0.2) {
      const j = ctx.currentTime;
      g.gain.cancelScheduledValues(j);
      g.gain.setValueAtTime(g.gain.value, j);
      g.gain.linearRampToValueAtTime(0, j + ausblenden);
      try { quelle.stop(j + ausblenden + 0.02); } catch { /* schon zu Ende */ }
      dennisStimmen.delete(stimme);
    },
  };
  if (gruppe === 'dennis') {
    dennisStimmen.add(stimme);
    fertig.then(() => dennisStimmen.delete(stimme));
  }
  return stimme;
}
// Aufnahmen vorab laden, damit Ton und Sprechblase gleichzeitig kommen
export function stimmenVorladen(urls) {
  if (!ctx) return;
  for (const u of urls) ladeStimme(u).catch(() => stimmPuffer.delete(u));
}

// Techno aus der Box: 128 BPM, Kick, Offbeat-Hihat, Clap, Bass. Wird live erzeugt.
let techno = null;
export function technoAn() {
  if (!ctx || techno) return;
  const spb = 60 / 128;
  const bus = ctx.createGain();
  bus.gain.value = 0.5;
  bus.connect(werk);
  const start = ctx.currentTime + 0.05;
  let naechste = start;
  let schritt = 0;
  const bassNoten = [55, 55, 65.41, 55, 55, 73.42, 55, 49];
  function kick(t) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    huelle(g, t, 0.002, 0.02, 0.25, 1);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + 0.32);
  }
  function rauschen(t, typ, freq, lautst, lang) {
    const q = rauschQuelle();
    const f = ctx.createBiquadFilter();
    f.type = typ;
    f.frequency.value = freq;
    const g = ctx.createGain();
    huelle(g, t, 0.001, 0.005, lang, lautst);
    q.connect(f).connect(g).connect(bus);
    q.start(t);
    q.stop(t + lang + 0.05);
  }
  function bass(t, freq) {
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = freq;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = 6;
    f.frequency.setValueAtTime(900, t);
    f.frequency.exponentialRampToValueAtTime(180, t + spb / 4);
    const g = ctx.createGain();
    huelle(g, t, 0.005, spb / 8, spb / 8, 0.28);
    o.connect(f).connect(g).connect(bus);
    o.start(t);
    o.stop(t + spb / 4 + 0.05);
  }
  const iv = setInterval(() => {
    while (naechste < ctx.currentTime + 0.2) {
      const s = schritt % 16;
      if (s % 4 === 0) kick(naechste);
      if (s % 4 === 2) rauschen(naechste, 'highpass', 7000, 0.22, 0.05);
      if (s === 4 || s === 12) rauschen(naechste, 'bandpass', 1500, 0.45, 0.12);
      if (s % 2 === 1) bass(naechste, bassNoten[(schritt >> 1) % 8]);
      naechste += spb / 4;
      schritt++;
    }
  }, 40);
  techno = { iv, bus, start, spb };
}
export function technoAus() {
  if (!techno) return;
  clearInterval(techno.iv);
  const j = ctx.currentTime;
  techno.bus.gain.setValueAtTime(techno.bus.gain.value, j);
  techno.bus.gain.exponentialRampToValueAtTime(0.0001, j + 0.3);
  techno = null;
}
// Aktuelle Position im Takt (1.0 = ein Schlag) oder null, wenn aus
export function technoBeat() {
  if (!techno) return null;
  return Math.max(0, (ctx.currentTime - techno.start) / techno.spb);
}

// Klospülung überall als Aufnahme vom Betreiber (assets/klospuelung.mp3, 7,5 s mit Ausblenden). Nur wenn die Datei
// nicht lädt, kommt die live erzeugte Spülung (klospuelung) als Notlösung (N6: die klang schlecht).
export async function spuelTon(lautst = 0.8) {
  const sp = await stimmeAbspielen('assets/klospuelung.mp3', lautst, { gruppe: 'effekt' });
  if (!sp) klospuelung(lautst);
  return sp;
}
// Klospülung: Hebel, rauschendes Wasser mit Gluckern, danach leises Nachlaufen
export function klospuelung(lautst = 1) {
  if (!ctx) return;
  const t = ctx.currentTime + 0.02;
  const bus = ctx.createGain();
  bus.gain.value = 0.5 * lautst;
  bus.connect(werk);
  // Hebel: kurzes Klacken
  const k = rauschQuelle();
  const kf = ctx.createBiquadFilter();
  kf.type = 'bandpass';
  kf.frequency.value = 2500;
  kf.Q.value = 3;
  const kg = ctx.createGain();
  huelle(kg, t, 0.002, 0.01, 0.05, 0.6);
  k.connect(kf).connect(kg).connect(bus);
  k.start(t);
  k.stop(t + 0.1);
  // Wasserschwall: Rauschen, tiefer werdend, schwankende Lautstärke (Strudel)
  const w = rauschQuelle();
  const wf = ctx.createBiquadFilter();
  wf.type = 'bandpass';
  wf.Q.value = 0.8;
  wf.frequency.setValueAtTime(1400, t + 0.15);
  wf.frequency.exponentialRampToValueAtTime(500, t + 3.2);
  const wg = ctx.createGain();
  wg.gain.setValueAtTime(0.0001, t + 0.1);
  wg.gain.exponentialRampToValueAtTime(0.9, t + 0.45);
  wg.gain.setValueAtTime(0.9, t + 2.0);
  wg.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
  const strudel = ctx.createOscillator();
  strudel.frequency.value = 6;
  const sg = ctx.createGain();
  sg.gain.value = 0.25;
  const mod = ctx.createGain();
  mod.gain.value = 0.75;
  strudel.connect(sg).connect(mod.gain);
  w.connect(wf).connect(wg).connect(mod).connect(bus);
  w.start(t + 0.1);
  w.stop(t + 3.7);
  strudel.start(t + 0.1);
  strudel.stop(t + 3.7);
  // Gluckern: kurze steigende Blubber-Töne
  for (let i = 0; i < 14; i++) {
    const b = t + 0.8 + Math.random() * 2.6;
    const o = ctx.createOscillator();
    o.type = 'sine';
    const f0 = 220 + Math.random() * 260;
    o.frequency.setValueAtTime(f0, b);
    o.frequency.exponentialRampToValueAtTime(f0 * 2.4, b + 0.06);
    const g = ctx.createGain();
    huelle(g, b, 0.005, 0.02, 0.05, 0.12 + Math.random() * 0.1);
    o.connect(g).connect(bus);
    o.start(b);
    o.stop(b + 0.1);
  }
  // Spülkasten läuft nach: leises hohes Zischen
  const n = rauschQuelle();
  const nf = ctx.createBiquadFilter();
  nf.type = 'bandpass';
  nf.frequency.value = 3200;
  nf.Q.value = 1.5;
  const ng = ctx.createGain();
  huelle(ng, t + 2.8, 0.4, 1.6, 0.8, 0.12);
  n.connect(nf).connect(ng).connect(bus);
  n.start(t + 2.8);
  n.stop(t + 5.8);
}

export function mampfen() {
  if (!ctx) return;
  for (let i = 0; i < 4; i++) {
    const t = ctx.currentTime + i * 0.22;
    const q = rauschQuelle();
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 900 + Math.random() * 600;
    const g = ctx.createGain();
    huelle(g, t, 0.01, 0.04, 0.08, 0.3);
    q.connect(f).connect(g).connect(master);
    q.start(t);
    q.stop(t + 0.2);
  }
}

export function klick() {
  blip(1500, 0.03, 0.15);
}

// Husten: kurze, kräftige Rauschstöße mit Brust-Resonanz (laut = Dennis hustet demonstrativ)
export function husten(lautst = 1, stoesse = 3) {
  if (!ctx) return;
  let t = ctx.currentTime + 0.02;
  for (let i = 0; i < stoesse; i++) {
    const q = rauschQuelle();
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 420 + Math.random() * 160;
    f.Q.value = 1.1;
    const g = ctx.createGain();
    huelle(g, t, 0.012, 0.05, 0.16, lautst * (i === 0 ? 1 : 0.8));
    q.connect(f).connect(g).connect(master);
    // tiefer „Kehl“-Anteil
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(90, t + 0.18);
    const og = ctx.createGain();
    huelle(og, t, 0.01, 0.03, 0.14, lautst * 0.18);
    o.connect(og).connect(master);
    q.start(t); q.stop(t + 0.3);
    o.start(t); o.stop(t + 0.25);
    t += 0.24 + Math.random() * 0.12;
  }
}

// Bierflasche öffnen: Kronkorken-Plopp und kurzes Zischen
export function bierAuf(lautst = 0.7) {
  if (!ctx) return;
  if (fxEinmal('0020', lautst * 1.2)) return; // Paket Sounds: Aufnahme 0020
  const t = ctx.currentTime;
  // Plopp: kurzer, tief fallender Ton
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(900, t);
  o.frequency.exponentialRampToValueAtTime(180, t + 0.06);
  huelle(g, t, 0.002, 0.01, 0.08, lautst);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.15);
  // Kronkorken klickt
  const k = ctx.createOscillator();
  const kg = ctx.createGain();
  k.type = 'triangle';
  k.frequency.value = 3200;
  huelle(kg, t + 0.01, 0.001, 0.005, 0.04, lautst * 0.35);
  k.connect(kg).connect(master);
  k.start(t + 0.01);
  k.stop(t + 0.08);
  // Zischen (Kohlensäure)
  const q = rauschQuelle();
  const f = ctx.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = 4500;
  const zg = ctx.createGain();
  huelle(zg, t + 0.04, 0.01, 0.12, 0.45, lautst * 0.45);
  q.connect(f).connect(zg).connect(master);
  q.start(t + 0.04);
  q.stop(t + 0.7);
}

// Hupen: Jeep = helle Spielzeug-Doppelhupe („möp möp“), Hoflader = tiefes, kräftiges Zweiklang-Horn
export function hupe(art = 'jeep', lautst = 0.5) {
  if (!ctx) return;
  const t = ctx.currentTime;
  // Jeep „möp möp“; Weidemann: kräftige Doppelton-Tellerhupe (zwei kurze, schnarrende Stöße wie beim echten Hoflader)
  const toene = art === 'jeep' ? [[0, 0.16, [740, 932]], [0.22, 0.2, [740, 932]]] : [[0, 0.32, [415, 523]], [0.42, 0.42, [415, 523]]];
  for (const [ab, lang, frequenzen] of toene) {
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = art === 'jeep' ? 2600 : 2200;
    f.Q.value = 2;
    huelle(g, t + ab, 0.015, lang - 0.05, 0.06, lautst * (art === 'jeep' ? 0.35 : 0.3));
    g.connect(master);
    f.connect(g);
    for (const hz of frequenzen) {
      const o = ctx.createOscillator();
      o.type = 'square';
      o.frequency.setValueAtTime(hz * (art === 'jeep' ? 1.04 : 1), t + ab);
      o.frequency.exponentialRampToValueAtTime(hz, t + ab + 0.05);
      // leichtes Flattern wie bei einer echten Membran
      const lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.value = art === 'jeep' ? 28 : 55; // Tellerhupe schnarrt
      lg.gain.value = hz * 0.01;
      lfo.connect(lg).connect(o.frequency);
      o.connect(f);
      o.start(t + ab); lfo.start(t + ab);
      o.stop(t + ab + lang + 0.1); lfo.stop(t + ab + lang + 0.1);
    }
  }
}

// Gertenklatsch: kurzes Pfeifen durch die Luft, dann ein klatschender, nicht zu heller Schlag (kein Peitschenknall)
export function gertenKlatsch(lautst = 0.8) {
  if (!ctx) return;
  if (fxEinmal('0021', lautst)) return; // Paket Sounds: Aufnahme 0021
  const t = ctx.currentTime;
  const zisch = rauschQuelle();
  const zf = ctx.createBiquadFilter(); zf.type = 'bandpass'; zf.frequency.setValueAtTime(900, t); zf.frequency.exponentialRampToValueAtTime(3500, t + 0.12); zf.Q.value = 1.5;
  const zg = ctx.createGain(); huelle(zg, t, 0.04, 0.05, 0.04, lautst * 0.12);
  zisch.connect(zf).connect(zg).connect(master);
  zisch.start(t); zisch.stop(t + 0.2);
  const knall = rauschQuelle();
  const kf = ctx.createBiquadFilter(); kf.type = 'bandpass'; kf.frequency.value = 1100; kf.Q.value = 0.7;
  const kg = ctx.createGain(); huelle(kg, t + 0.13, 0.002, 0.012, 0.09, lautst * 1.1);
  knall.connect(kf).connect(kg).connect(master);
  knall.start(t + 0.13); knall.stop(t + 0.32);
  // dumpfes Patschen darunter
  const o = ctx.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(190, t + 0.13); o.frequency.exponentialRampToValueAtTime(70, t + 0.24);
  const og = ctx.createGain(); huelle(og, t + 0.13, 0.002, 0.01, 0.1, lautst * 0.5);
  o.connect(og).connect(master); o.start(t + 0.13); o.stop(t + 0.35);
}

// Zusammenstoß mit dem Fahrzeug: dumpfer Schlag, Knirschen und etwas Blechscheppern (staerke 0…1)
// Spaghetti schlürfen (F1): feuchtes, hohes Rauschen mit fallendem Filter, am Ende ein kleines Schmatzen
export function schluerfen(lautst = 0.5) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const q = rauschQuelle();
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass'; f.Q.value = 6;
  f.frequency.setValueAtTime(3200, t);
  f.frequency.exponentialRampToValueAtTime(900, t + 0.7);
  const g = ctx.createGain();
  huelle(g, t, 0.05, 0.3, 0.35, 0.5 * lautst);
  q.connect(f).connect(g).connect(master);
  q.start(t); q.stop(t + 0.8);
  // Schmatzer
  for (let i = 0; i < 2; i++) {
    const tt = t + 0.75 + i * 0.16;
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(260 + i * 60, tt);
    o.frequency.exponentialRampToValueAtTime(120, tt + 0.07);
    huelle(og, tt, 0.004, 0.03, 0.04, 0.3 * lautst);
    o.connect(og).connect(master);
    o.start(tt); o.stop(tt + 0.12);
  }
}

// Wurfgeräusch (F1): Luftzischen von hoch nach tief plus kurzes Grunzen (Torben wirft Dinge)
export function torbenWurfTon(art = 'werkzeug', lautst = 0.6) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const q = rauschQuelle();
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass'; f.Q.value = 1.4;
  f.frequency.setValueAtTime(1800, t);
  f.frequency.exponentialRampToValueAtTime(500, t + 0.3);
  const g = ctx.createGain();
  huelle(g, t, 0.02, 0.1, 0.2, 0.45 * lautst);
  q.connect(f).connect(g).connect(master);
  q.start(t); q.stop(t + 0.4);
  // Grunzen: tiefe Säge, fallend
  const o = ctx.createOscillator();
  const og = ctx.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(190, t);
  o.frequency.exponentialRampToValueAtTime(95, t + 0.25);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 700;
  huelle(og, t, 0.02, 0.1, 0.15, 0.28 * lautst);
  o.connect(lp).connect(og).connect(master);
  o.start(t); o.stop(t + 0.35);
}

export function aufprall(staerke = 0.6) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const v = Math.max(0.15, Math.min(1, staerke));
  // dumpfer Schlag
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(95, t);
  o.frequency.exponentialRampToValueAtTime(38, t + 0.28);
  huelle(g, t, 0.003, 0.03, 0.3, 0.7 * v);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + 0.45);
  // Knirschen (gefiltertes Rauschen)
  const q = rauschQuelle();
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass'; f.frequency.value = 700 + Math.random() * 400; f.Q.value = 0.9;
  const gr = ctx.createGain();
  huelle(gr, t, 0.002, 0.05, 0.25, 0.55 * v);
  q.connect(f).connect(gr).connect(master);
  q.start(t);
  // Scheppern: ein paar kurze Metalltöne hinterher
  for (let i = 0; i < 3; i++) setTimeout(() => klonk(0.25 * v * (1 - i * 0.25)), 40 + i * 70 + Math.random() * 40);
}

// ---------- Umgebungsgeräusche draußen (Paket H): Vögel, Diesel am Hoflader, E-Motor vom Jeep, Hühner, Kühe ----------
// Alles live erzeugt und nach Entfernung und Richtung (links/rechts) geregelt; in der Werkstatt gedämpft.
// umweltUpdate wird mehrmals pro Sekunde aus main.js aufgerufen.
let umw = null;
function umweltBauen() {
  const u = { vogel: 1.5, huhn: 3, kuh: 7 };
  // Diesel: tiefes Tuckern (Sägezahn mit Zylinder-Takt) plus dumpfes Klappern aus Rauschen
  u.dOsc = ctx.createOscillator(); u.dOsc.type = 'sawtooth'; u.dOsc.frequency.value = 40;
  u.dLfo = ctx.createOscillator(); u.dLfo.frequency.value = 12;
  const dLfoG = ctx.createGain(); dLfoG.gain.value = 0.45;
  const dAm = ctx.createGain(); dAm.gain.value = 0.55;
  u.dLfo.connect(dLfoG).connect(dAm.gain);
  const dLp = ctx.createBiquadFilter(); dLp.type = 'lowpass'; dLp.frequency.value = 260;
  u.dGain = ctx.createGain(); u.dGain.gain.value = 0;
  u.dPan = ctx.createStereoPanner();
  u.dOsc.connect(dLp).connect(dAm);
  const dN = rauschQuelle(), dNf = ctx.createBiquadFilter(), dNg = ctx.createGain();
  dNf.type = 'bandpass'; dNf.frequency.value = 650; dNf.Q.value = 0.9; dNg.gain.value = 0.07;
  dN.connect(dNf).connect(dNg).connect(dAm);
  dAm.connect(u.dGain).connect(u.dPan).connect(master);
  // E-Motor vom Jeep: Heulton, der mit der Geschwindigkeit steigt
  // N7: tiefer und weicher (vorher hell heulend bis 1400 Hz): Grundton 70–260 Hz, dazu ein Brummen eine Oktave tiefer,
  // alles durch einen Tiefpass (kein schrilles Pfeifen mehr)
  u.eOsc = ctx.createOscillator(); u.eOsc.type = 'triangle'; u.eOsc.frequency.value = 70;
  u.eOsc2 = ctx.createOscillator(); u.eOsc2.type = 'sine'; u.eOsc2.frequency.value = 35;
  const eG2 = ctx.createGain(); eG2.gain.value = 0.6;
  u.eGain = ctx.createGain(); u.eGain.gain.value = 0;
  u.eFilt = ctx.createBiquadFilter(); u.eFilt.type = 'lowpass'; u.eFilt.frequency.value = 420; u.eFilt.Q.value = 0.5;
  u.ePan = ctx.createStereoPanner();
  u.eOsc.connect(u.eGain); u.eOsc2.connect(eG2).connect(u.eGain);
  u.eGain.connect(u.eFilt).connect(u.ePan).connect(master);
  for (const o of [u.dOsc, u.dLfo, dN, u.eOsc, u.eOsc2]) o.start();
  return u;
}
// einzelner kurzer Ton mit Tonhöhenverlauf (Vogelruf, Gackern, Muh)
function umweltTon(art, f0, f1, dauer, gain, pan, opt = {}) {
  const t = ctx.currentTime + (opt.verzoeger || 0);
  const o = ctx.createOscillator();
  o.type = art;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dauer);
  let kette = o;
  if (opt.vibrato) {
    const l = ctx.createOscillator(), lg = ctx.createGain();
    l.frequency.value = opt.vibrato[0]; lg.gain.value = opt.vibrato[1];
    l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dauer + 0.1);
  }
  if (opt.filter) {
    for (const [typ, fr, q] of opt.filter) { const b = ctx.createBiquadFilter(); b.type = typ; b.frequency.value = fr; b.Q.value = q || 1; kette.connect(b); kette = b; }
  }
  const g = ctx.createGain();
  huelle(g, t, opt.attack ?? 0.01, Math.max(0.001, dauer * 0.35), dauer * 0.6, gain);
  const p = ctx.createStereoPanner(); p.pan.value = pan;
  kette.connect(g).connect(p).connect(master);
  o.start(t); o.stop(t + dauer + 0.15);
}
function umweltRausch(f, q, dauer, gain, pan, verzoeger = 0) {
  const t = ctx.currentTime + verzoeger;
  const n = rauschQuelle(), b = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner();
  b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; p.pan.value = pan;
  huelle(g, t, 0.004, dauer * 0.3, dauer * 0.7, gain);
  n.connect(b).connect(g).connect(p).connect(master);
  n.start(t); n.stop(t + dauer + 0.1);
}
function vogelRuf(gain, pan) {
  const art = Math.floor(Math.random() * 4);
  if (art === 0) { // tschilp-tschilp
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) umweltTon('sine', 3000 + Math.random() * 500, 4300 + Math.random() * 600, 0.07, gain, pan, { verzoeger: i * 0.13 });
  } else if (art === 1) { // Triller
    umweltTon('sine', 3300, 3300, 0.55, gain * 0.8, pan, { vibrato: [38, 700] });
  } else if (art === 2) { // zwei Pfiffe (Amsel)
    umweltTon('sine', 2200, 1700, 0.28, gain, pan);
    umweltTon('sine', 1900, 2500, 0.32, gain, pan, { verzoeger: 0.36 });
  } else { // Meise: zi-zi-zi-bää
    for (let i = 0; i < 3; i++) umweltTon('sine', 5200, 4700, 0.05, gain * 0.8, pan, { verzoeger: i * 0.1 });
    umweltTon('triangle', 2400, 1900, 0.16, gain * 0.7, pan, { verzoeger: 0.38 });
  }
}
function huhnRuf(gain, pan) {
  if (Math.random() < 0.25) { // langes „Gaaaack“
    umweltTon('sawtooth', 700, 420, 0.42, gain * 0.5, pan, { vibrato: [24, 40], filter: [['bandpass', 1100, 1.3]] });
    umweltRausch(1400, 1.2, 0.4, gain * 0.3, pan);
    return;
  }
  const n = 2 + Math.floor(Math.random() * 4);
  for (let i = 0; i < n; i++) {
    umweltTon('square', 560 + Math.random() * 80, 380, 0.07, gain * 0.35, pan, { verzoeger: i * 0.14, filter: [['bandpass', 900, 1.5]] });
    umweltRausch(1000, 2, 0.05, gain * 0.25, pan, i * 0.14);
  }
}
function kuhRuf(gain, pan) {
  umweltTon('sawtooth', 108, 82, 1.5, gain, pan, { attack: 0.18, vibrato: [5.5, 4], filter: [['lowpass', 900, 0.7], ['bandpass', 520, 1.4]] });
  umweltTon('sawtooth', 216, 164, 1.4, gain * 0.35, pan, { attack: 0.2, filter: [['bandpass', 1100, 2]] });
}
// s: { p:{x,z} Spieler, f:{x,z} Blickrichtung, bereich: 'draussen'|'werkstatt'|'bad', lader:{x,z,v,fahrer}, jeep:{x,z,v,fahrer}, huehner:[{x,z}], kuehe:[{x,z}] }
export function umweltUpdate(dt, s) {
  if (!ctx || ctx.state !== 'running') return;
  if (!umw) umw = umweltBauen();
  const t = ctx.currentTime;
  const innen = s.bereich === 'draussen' ? 1 : s.bereich === 'werkstatt' ? 0.3 : 0.15;
  // Werkstattgeräusche (Klonken, Flex, Schweißen, Musik) draußen: ab 3 m leiser, über 12 m nicht mehr zu hören
  werkLautstaerke(s.bereich === 'draussen' ? Math.pow(Math.max(0, 1 - (Math.hypot(s.p.x, s.p.z) - 3) / 9), 2) : 1);
  const rechts = { x: -s.f.z, z: s.f.x };
  const dist = (a) => Math.hypot(a.x - s.p.x, a.z - s.p.z);
  const pan = (a) => { const d = dist(a) || 1; return Math.max(-0.9, Math.min(0.9, ((a.x - s.p.x) * rechts.x + (a.z - s.p.z) * rechts.z) / d)); };
  const nah = (a, max) => Math.pow(Math.max(0, 1 - dist(a) / max), 1.5);
  // Diesel am Hoflader
  if (s.lader) {
    const l = s.lader, fahrt = l.fahrer === 'spieler';
    const g = fahrt ? 0.28 : 0.2 * nah(l, 16) * innen;
    umw.dGain.gain.setTargetAtTime(g, t, 0.15);
    umw.dPan.pan.setTargetAtTime(fahrt ? 0 : pan(l), t, 0.15);
    const v = Math.abs(l.v || 0);
    umw.dOsc.frequency.setTargetAtTime(40 + v * 9, t, 0.2);
    umw.dLfo.frequency.setTargetAtTime(12 + v * 2.2, t, 0.2);
  }
  // E-Motor vom Jeep (nur in Bewegung)
  if (s.jeep) {
    const j = s.jeep, v = Math.abs(j.v || 0), fahrt = j.fahrer === 'spieler';
    const g = v < 0.08 ? 0 : (fahrt ? 0.06 : 0.12 * nah(j, 40) * innen);
    umw.eGain.gain.setTargetAtTime(g, t, 0.15);
    umw.ePan.pan.setTargetAtTime(fahrt ? 0 : pan(j), t, 0.1);
    const fr = Math.min(260, 70 + v * 14);
    umw.eOsc.frequency.setTargetAtTime(fr, t, 0.15);
    umw.eOsc2.frequency.setTargetAtTime(fr * 0.5, t, 0.15);
  }
  // Vögel: überall draußen (Bäume, Wiese), in der Werkstatt kaum
  umw.vogel -= dt;
  if (umw.vogel < 0) {
    umw.vogel = 0.6 + Math.random() * 3.4;
    const w = Math.random() * Math.PI * 2;
    vogelRuf(0.07 * innen, Math.sin(w) * 0.8);
  }
  // Hühner am Hühnermobil
  umw.huhn -= dt;
  if (umw.huhn < 0) {
    umw.huhn = 1 + Math.random() * 4.5;
    const h = (s.huehner || [])[Math.floor(Math.random() * ((s.huehner || []).length || 1))];
    if (h && nah(h, 40) > 0.02 && !fxPuffer['0002']) huhnRuf(0.75 * nah(h, 40) * innen, pan(h));
  }
  // Paket Sounds und 4 Sätze: 0002 Hühner gackern als Schleife, lauter je näher man dem Hühnermobil kommt (live erzeugtes
  // Gackern oben bleibt als Ersatz, falls die Datei fehlt)
  if (fxPuffer['0002']) {
    let naechstes = null, dMin = Infinity;
    for (const h of s.huehner || []) { const d = dist(h); if (d < dMin) { dMin = d; naechstes = h; } }
    const g = naechstes ? 0.7 * nah(naechstes, 40) * innen : 0;
    if (g > 0.02 && !umw.huhnFx) umw.huhnFx = fxSchleife('0002', 1);
    if (g < 0.005 && umw.huhnFx) { umw.huhnFx.stopp(); umw.huhnFx = null; }
    if (umw.huhnFx) { umw.huhnFx.pegel(g); umw.huhnFx.richtung(pan(naechstes)); }
  }
  // Kühe bei Peter
  umw.kuh -= dt;
  if (umw.kuh < 0) {
    umw.kuh = 9 + Math.random() * 14;
    const k = (s.kuehe || [])[Math.floor(Math.random() * ((s.kuehe || []).length || 1))];
    // Paket Sounds und 4 Sätze: 0003 Kühe muhen, ein Stück der Aufnahme, nur in der Nähe (bis ca. 35 m); sonst live erzeugt
    if (fxPuffer['0003']) {
      // die nächste Kuh muht (eine zufällige stand oft zu weit weg)
      let kn = null, dMin = Infinity; for (const q of s.kuehe || []) { const d = dist(q); if (d < dMin) { dMin = d; kn = q; } }
      if (kn && nah(kn, 35) > 0.02) fxEinmal('0003', 0.7 * nah(kn, 35) * innen, { ab: 'zufall', bis: 3.5, pan: pan(kn) });
    }
    else if (k && nah(k, 55) > 0.02) kuhRuf(0.35 * nah(k, 55) * innen, pan(k));
  }
}
