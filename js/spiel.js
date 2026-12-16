// Spielablauf: Zustand, Aktionen, Fehler, Dennis-Reaktionen, Bewertung.
import * as THREE from 'three';
import { STATIONEN, AUGENHOEHE } from './world.js';
import { FELDWEG, inHindernis } from './draussen.js';
import { bereich, freierPunkt, wegNach } from './wege.js';
import { hoeren } from './hoerweite.js';
import { eierKartonModell, mettendenModell, kaeseModell } from './landschaft.js';
import { setze } from './toon.js';
import { auftritt, hatClip, buehneBelegt } from './clips.js';
import { pfadSpiel, schlackeSpiel, hulaSpiel, DENNIS_HULA_REKORD, ventilSpiel, spuelSpiel, anzeichnenSpiel, lackierSpiel, bitsatzSpiel, akkuschrauberSpiel, siebSpiel, kaffeeSpiel, rohrSpiel, leiterSpiel, spanngurtSpiel, pumpeSpiel, poempelSpiel, fingerSpiel } from './minispiele.js';
import { bierAuf, blip, kratzen, jingle, klonk as klonkRoh, brummeln, dauer as dauerTon, technoAn, technoAus, technoBeat, spuelTon, mampfen, klick as schalterKlick, stimmeAbspielen, stimmenVorladen, husten, gertenKlatsch, fxEinmal, fxDauer } from './audio.js';
import * as ui from './ui.js';
import { DENNIS, JONNY, WALDO, TORBEN, KUMPEL, satzId, DAVID } from './texte.js';
import { SYMBOL } from './gesicht.js';
import { baueFahrten } from './fahrten.js';
import { bauePritsche } from './pritsche.js';
import { baueMetall } from './metall.js';
import { baueMotorhaube } from './motorhaube.js';
import { baueGrillen } from './grillen.js';
import { baueZielMarken } from './zielmarke.js';

// Im Spiel ausgeschaltete Sätze (imgame.js) sind in texte.js leer (''): die werden nie gewählt. Sind alle aus, kommt ''
// zurück, und wer '' bekommt, bleibt still (dennisSagt, Sprechblasen, Lob ohne Blase).
const zufallAus = (liste) => { const l = liste.filter((x) => x !== ''); return l.length ? l[Math.floor(Math.random() * l.length)] : ''; };
// Text aus einer Liste zufällig wählen (oder den einzelnen Text nehmen): mehr Abwechslung bei Dennis
const sag = (x) => (Array.isArray(x) ? zufallAus(x) : x);

// Fehler: Stufe, Wutpunkte, Clip-Kategorie, Platzhalter-Sprüche
const FEHLER = {
  brille: {
    stufe: 'mittel', wut: 20, clip: 'fehler_brille', name: 'Ohne Schutzbrille geflext',
    texte: DENNIS.fehler.brille,
  },
  handschuhe: {
    stufe: 'leicht', wut: 8, clip: 'fehler_handschuhe', name: 'Ohne Handschuhe gearbeitet',
    texte: DENNIS.fehler.handschuhe,
  },
  schweissenHandschuhe: {
    stufe: 'mittel', wut: 15, clip: 'fehler_handschuhe', name: 'Ohne Handschuhe geschweißt',
    texte: DENNIS.fehler.schweissenHandschuhe,
  },
  gasflasche: {
    stufe: 'voll', wut: 45, clip: 'fehler_gasflasche', name: 'Ungespülte Gasflasche aufgeschnitten',
    texte: DENNIS.fehler.gasflasche,
  },
  helm: {
    stufe: 'voll', wut: 40, clip: 'fehler_helm', name: 'Ohne Schweißhelm geschweißt',
    texte: DENNIS.fehler.helm,
  },
  masse: {
    stufe: 'leicht', wut: 8, clip: 'fehler_masse', name: 'Masseklemme vergessen',
    texte: DENNIS.fehler.masse,
  },
  strom: {
    stufe: 'leicht', wut: 10, clip: 'fehler_strom', name: 'Stromstärke falsch eingestellt',
    texte: DENNIS.fehler.stromHoch,
  },
  naht: {
    stufe: 'leicht', wut: 8, clip: 'fehler_naht', name: 'Schlechte Schweißnaht',
    texte: DENNIS.fehler.naht,
  },
  schnitt: {
    stufe: 'leicht', wut: 6, clip: 'fehler_schnitt', name: 'Schiefer Schnitt',
    texte: DENNIS.fehler.schnitt,
  },
  maske: {
    stufe: 'mittel', wut: 15, clip: 'fehler_brille', name: 'Ohne Atemmaske lackiert',
    texte: DENNIS.fehler.maske,
  },
  ventilDrinnen: {
    stufe: 'voll', wut: 30, clip: 'fehler_gasflasche', name: 'Gas in der Werkstatt abgelassen',
    texte: DENNIS.fehler.ventilDrinnen,
  },
  ventilSchnell: {
    stufe: 'leicht', wut: 6, clip: 'fehler_gasflasche', name: 'Ventil zu schnell aufgerissen',
    texte: DENNIS.fehler.ventilSchnell,
  },
  anzeichnen: {
    stufe: 'leicht', wut: 5, clip: 'fehler_schnitt', name: 'Tür krakelig angezeichnet',
    texte: DENNIS.fehler.anzeichnen,
  },
  lacknasen: {
    stufe: 'leicht', wut: 5, clip: 'fehler_naht', name: 'Lacknasen am Ofen',
    texte: DENNIS.fehler.lacknasen,
  },
  schlacke: {
    stufe: 'leicht', wut: 6, clip: 'fehler_schlacke', name: 'Schlacke nicht entfernt',
    texte: DENNIS.fehler.schlacke,
  },
  schlackeBrille: {
    stufe: 'mittel', wut: 15, clip: 'fehler_brille', name: 'Schlacke ohne Brille geklopft',
    texte: DENNIS.fehler.schlackeBrille,
  },
  kaffee: {
    stufe: 'mittel', wut: 20, nebensache: true, clip: 'fehler_kaffee', name: 'An Dennis’ Kaffee gegangen',
    texte: DENNIS.fehler.kaffee,
  },
  kiwi: {
    stufe: 'mittel', wut: 12, nebensache: true, clip: 'fehler_kiwi', name: 'Dennis’ Kiwis geplündert',
    texte: DENNIS.fehler.kiwi,
  },
  brotdose: {
    stufe: 'voll', wut: 30, nebensache: true, clip: 'fehler_brotdose', name: 'In Dennis’ Brotdose gebissen',
    texte: DENNIS.fehler.brotdose,
  },
  kaffeeZuviel: {
    stufe: 'leicht', wut: 8, nebensache: true, clip: 'fehler_kaffee', name: 'Dennis mit Kaffee abgefüllt',
    texte: [DENNIS.kaffee.genug],
  },
  milch: {
    stufe: 'leicht', wut: 10, nebensache: true, clip: 'fehler_kaffee', name: 'Milch in Dennis’ Kaffee',
    texte: [DENNIS.kaffee.milch],
  },
  feuer: {
    stufe: 'mittel', wut: 12, nebensache: true, clip: 'ermahnung', name: 'Feuer im Mülleimer nicht gelöscht',
    texte: [...DENNIS.feuer.sauer, ...DENNIS.feuer.sauerJohnny],
  },
  geweckt: {
    stufe: 'leicht', wut: 6, nebensache: true, clip: 'ermahnung', name: 'Dennis aus dem Mittagsschlaf geweckt',
    texte: DENNIS.geweckt,
  },
  licht: {
    stufe: 'leicht', wut: 4, nebensache: true, clip: 'licht', nurZeichnung: true, name: 'Licht ausgemacht',
    texte: DENNIS.licht,
  },
  huefte: {
    stufe: 'leicht', wut: 3, nebensache: true, clip: 'huefte', nurZeichnung: true, name: 'Dennis am Boden liegen lassen',
    texte: DENNIS.huefte.jammern,
  },
  handy: {
    stufe: 'leicht', wut: 6, nebensache: true, clip: 'ermahnung', name: 'Am Handy gedaddelt',
    texte: [DENNIS.hand.handy],
  },
  waescheHeiss: {
    stufe: 'leicht', wut: 10, nebensache: true, name: 'Dennis’ Wäsche zu heiß gewaschen',
    texte: DENNIS.waesche.heiss,
  },
  waescheSieb: {
    stufe: 'leicht', wut: 5, nebensache: true, name: 'Trockner mit dreckigem Flusensieb',
    texte: DENNIS.waesche.sieb,
  },
  figur: {
    stufe: 'leicht', wut: 5, nebensache: true, ton: 'stimme/murmeln-9.mp3', clip: 'ermahnung', name: 'Dennis’ Skulptur angefasst',
    texte: DENNIS.hand.figur,
  },
  werfen: {
    stufe: 'leicht', wut: 6, nebensache: true, clip: 'ermahnung', name: 'Mit Werkzeug geworfen',
    texte: [DENNIS.hand.werfen],
  },
  sachenWerfen: {
    stufe: 'leicht', wut: 4, nebensache: true, clip: 'ermahnung', name: 'Mit Sachen geworfen',
    texte: [DENNIS.wurf.sonst],
  },
  tasseWerfen: {
    stufe: 'leicht', wut: 6, nebensache: true, clip: 'ermahnung', name: 'Tasse geworfen',
    texte: [DENNIS.wurf.tasse],
  },
  figurWerfen: {
    stufe: 'mittel', wut: 20, nebensache: true, clip: 'sauer', name: 'Dennis’ Skulptur durch die Gegend geworfen',
    texte: DENNIS.hand.figurWerfen,
  },
  getroffen: {
    stufe: 'voll', wut: 35, nebensache: true, ton: 'stimme/abwerfen-1.mp3', clip: 'ausraster', name: 'Dennis abgeworfen',
    texte: [DENNIS.hand.getroffen],
  },
  metallGefallen: {
    stufe: 'voll', wut: 30, clip: 'ausraster', name: 'Stahl mit dem alten Schlupf fallen gelassen',
    texte: DENNIS.metall.gerissen,
  },
  gespruehrt: {
    stufe: 'voll', wut: 30, clip: 'ausraster', name: 'Dennis mit dem Feuerlöscher eingesprüht',
    texte: DENNIS.hand.gespruehrt,
  },
  loescherSpielen: {
    stufe: 'leicht', wut: 8, nebensache: true, clip: 'ermahnung', name: 'Feuerlöscher sinnlos leer gesprüht',
    texte: DENNIS.hand.loescherSpielen,
  },
  flexAufDennis: {
    stufe: 'mittel', wut: 15, clip: 'sauer', name: 'Mit laufender Flex auf Dennis gezeigt',
    texte: DENNIS.hand.flexAufDennis,
  },
  musikPause: {
    stufe: 'mittel', wut: 14, nebensache: true, clip: 'sauer', name: 'Musik angemacht, während Dennis Pause macht',
    texte: DENNIS.musikPause,
  },
  nassgespritzt: {
    stufe: 'mittel', wut: 15, nebensache: true, clip: 'sauer', name: 'Dennis nassgespritzt',
    texte: DENNIS.schlauch.nass,
  },
  rumspritzen: {
    stufe: 'leicht', wut: 4, nebensache: true, clip: 'ermahnung', name: 'Mit dem Schlauch rumgespritzt',
    texte: DENNIS.schlauch.rumspritzen,
  },
  nerven: {
    stufe: 'leicht', wut: 6, clip: 'fehler_nerven', name: 'Dennis zu oft gefragt',
    texte: DENNIS.fehler.nerven,
  },
};
const ARGERN_BEI = ['kaffee', 'kiwi', 'brotdose'];
const KLO_TOENE = ['stimme/klo-1.mp3', 'stimme/klo-2.mp3'];
// Was Dennis sagt, wenn man etwas wirft (je nach Ding)
const WURF_ART = {
  kaffee: 'kaffee',
  flex: 'werkzeug', hammer: 'werkzeug', rohrzange: 'werkzeug', edding: 'edding',
  brille: 'ausruestung', handschuhe: 'ausruestung', helm: 'ausruestung',
  tasse: 'tasse', hulahup: 'reifen', klemmbrett: 'notizen', besen: 'besen', feuerloescher: 'loescher', bierflasche: 'bierflasche',
};
const ARGERN_TOENE = ['stimme/aergern-1.mp3', 'stimme/aergern-2.mp3'];
const STUFEN_CLIP = { leicht: 'ermahnung', mittel: 'sauer', voll: 'ausraster' };
const STUFEN_STIMMUNG = { leicht: 'skeptisch', mittel: 'sauer', voll: 'wut' };

const LOB = DENNIS.lob;

const NAEHTE = {
  scharniere: { name: 'Scharniere und Griffe', form: 'zwei', text: 'Zwei kurze Nähte. Gleichmäßig von links nach rechts ziehen, zwischendurch absetzen.' },
  beine: { name: 'Beine', form: 'kreisKlein', text: 'Rund um das Bein. Ruhig und gleichmäßig führen (für alle drei Beine).' },
  rohr: { name: 'Ofenrohr', form: 'kreis', text: 'Einmal komplett rundherum. Nicht hetzen, nicht trödeln.' },
};

export function baueSpiel({ welt, dennis, jonny, waldo, torben, kumpels, fz, segway, steuerung, kamera, hand }) {
  const z = {
    ppe: { brille: false, handschuhe: false, helm: false, maske: false },
    ventilAuf: false,
    gespuelt: false,
    ort: 'wasch',
    angezeichnet: false,
    geschnitten: false,
    schnittQ: null,
    strom: 140,
    stromGesetzt: false,
    stromGemeldet: false,
    masse: false,
    naehte: { scharniere: null, beine: null, rohr: null },
    schlackeWeg: false,
    lackiert: false,
    wut: 15, // Dennis ist heute gereizt (Gehwegplatte auf dem Benz, nachts um 4)
    wutMax: 15,
    fehler: [],
    fragen: 0,
    start: performance.now(),
    beschaeftigt: false,
    kaffeeInHand: false,
    kaffeeMilch: false,
    kaffeesSeitKlo: 0,
    aufKlo: false,
    kaffees: 0,
    kiwisGegessen: 0,
    kiwisWeg: 0,
    aergern: 0,
    musik: false,
    licht: true,
    lichtAusSeit: 0,
    lichtGemeckert: 0,
    huefte: 'nie',
    nebenDennis: 0,
    mittag: 'nie',
    feuer: 'nie',
    feuerAb: 200,
    dennisLoescht: false,
    klo: 'nie',
    dennisFegt: false,
    dennisHatGefegt: false,
    dreckSeit: 0,
    baustelleZuletzt: -999,
    jammerTimer: 0,
    waesche: 'nie', // nie, tasche, laeuft, gewaschen, nass, trocknet, trocken, zuDennis, erledigt
    waescheGrad: 40,
    waescheZeit: 0,
    sieb: 'drin', // drin (dreckig), hand, sauber (in der Hand), eingesetzt
    verstopft: 'nie', // nie, ja, dennis, erledigt
    vorbei: false,
  };
  const multi = 1;

  function alleNaehte() { return Object.values(z.naehte).every((q) => q !== null); }
  function irgendeineNaht() { return Object.values(z.naehte).some((q) => q !== null); }

  // Auftragszettel links: vom Ofen nur die erledigten (die älteren zusammengefasst), den aktuellen und den nächsten
  // Schritt; darunter die offenen Nebenaufgaben. Einmalige Sachen verschwinden, wenn sie vorbei sind (erledigt: noch kurz
  // mit Haken, abgelaufen: sofort weg).
  const nebenErledigt = new Map(); // text -> Zeitpunkt erledigt
  // Aufgabe abgelaufen, Dennis (oder jemand) hat es selbst gemacht: 10 s als rote Zeile in der Liste
  function zuSpaet(was, wut) {
    (z.zuSpaet ||= []).push({ text: `Zu spät: ${was}${wut ? ` (Puls +${Math.round(wut * 1.2)})` : ''}`, seit: sekundenSeitStart() });
    aufgabenListeAuffrischen?.();
  }
  function aufgaben() {
    const ofen = [
      { text: 'Flasche nach draußen tragen', fertig: z.ventilAuf || z.ort === 'draussen' },
      { text: 'Draußen Restgas ablassen (Ventil auf)', fertig: z.ventilAuf },
      { text: 'Zurück zum Waschplatz tragen', fertig: z.gespuelt || (z.ventilAuf && z.ort === 'wasch') },
      { text: 'Flasche mit Wasser spülen', fertig: z.gespuelt },
      { text: 'Flasche zur Werkbank tragen', fertig: z.ort === 'werkbank' || z.geschnitten },
      { text: 'Ofentür anzeichnen', fertig: z.angezeichnet },
      { text: 'Ofentür ausschneiden', fertig: z.geschnitten },
      { text: 'Flasche zum Schweißplatz tragen', fertig: z.ort === 'schweiss' || irgendeineNaht() },
      { text: 'Schweißgerät einstellen', fertig: z.stromGesetzt },
      { text: 'Scharniere und Griffe anschweißen', fertig: z.naehte.scharniere !== null },
      { text: 'Beine anschweißen', fertig: z.naehte.beine !== null },
      { text: 'Ofenrohr anschweißen', fertig: z.naehte.rohr !== null },
      { text: 'Schlacke abklopfen', fertig: alleNaehte() && z.schlackeWeg },
      { text: 'Ofen schwarz lackieren', fertig: z.lackiert },
      { text: 'Ofen bei Dennis abgeben', fertig: z.vorbei },
    ];
    const erst = ofen.findIndex((a) => !a.fertig);
    let sicht;
    if (erst < 0) sicht = [{ text: `Ofen fertig: alle ${ofen.length} Schritte erledigt`, fertig: true }];
    else {
      const davor = ofen.slice(0, erst).filter((a) => a.fertig);
      const offen = ofen.slice(erst).filter((a) => !a.fertig);
      const alt = davor.length - 1;
      sicht = [
        ...(alt > 0 ? [{ text: `${alt} ${alt === 1 ? 'Schritt' : 'Schritte'} erledigt`, fertig: true, sammel: true }] : []),
        ...davor.slice(-1),
        ...offen.slice(0, 2),
        ...(offen.length > 2 ? [{ text: `noch ${offen.length - 2} weitere ${offen.length - 2 === 1 ? 'Schritt' : 'Schritte'}`, fertig: false, mehr: true }] : []),
      ];
    }
    // Nebenaufgaben (nur die gerade laufenden, einmaligen)
    // (pritsche, metall, grillen, fahrten werden erst weiter unten gebaut: beim ersten Aufruf noch nicht da)
    const sicher = (f) => { try { return f(); } catch { return undefined; } };
    const pz = sicher(() => pritsche.pz), mz = sicher(() => metall.mz), gz = sicher(() => grillen.gz), fz2 = sicher(() => fahrten.zustand);
    const neben = [];
    // ring = hat ein Zeitlimit (steht dann oben); id = Symbol wie unten rechts
    const n = (id, text, an = true, ring = false) => { if (an) neben.push({ id, text, fertig: false, neben: true, ring }); };
    n('erstehilfe', 'Torben verarzten (Erste-Hilfe-Kasten)', TU.zustand === 'liegt', true);
    n('huefte', 'Dennis aufhelfen', z.huefte === 'liegt', true);
    n('pumpe', 'Kackepumpe abwaschen', wz.pumpe === 'imWeg', true);
    n('pumpe', 'Kackepumpe hinter den Kompressor stellen', wz.pumpe === 'sauber');
    n('leiter', 'Jonny die Leiter geben', jz.leiter === 'wartet', true);
    if (!['nie', 'erledigt', 'dennis'].includes(z.waesche)) {
      const schritt = { holt: 'Wäsche: Tasche von Dennis holen', tasche: 'Wäsche bei 40 Grad waschen', laeuft: 'Wäsche: Waschmaschine läuft', gewaschen: 'Wäsche aus der Maschine holen', nass: z.sieb === 'eingesetzt' ? 'Wäsche in den Trockner' : z.sieb === 'boden' ? 'Flusensieb vom Boden aufheben, Wäsche in den Trockner' : 'Flusensieb ausblasen, Wäsche in den Trockner', trocknet: 'Wäsche: Trockner läuft', trocken: 'Wäsche aus dem Trockner holen', zuDennis: 'Wäsche zu Dennis bringen' }[z.waesche];
      n('waesche', schritt || 'Wäsche für Dennis', true, z.waesche === 'gewaschen' || z.waesche === 'trocken');
    }
    n('tonnen', 'Mülltonnen wieder aufstellen', fz2?.tonnen === 'um', true);
    n('grill', 'Grill wieder aufstellen', fz2?.grill === 'um', true);
    n('akku', 'Waldos Akkuschrauber reparieren', z.akku === 'liegt');
    // Kleinkram in einer Zeile: Tassen, Flaschen, Spanngurte
    {
      const teile = [];
      const tassenN = z.tassenSeit != null && !z.dennisRaeumt ? sicher(() => welt.tassen.filter((q) => q.parent && q.visible && !q.userData.aufgeraeumt).length) || 0 : 0;
      const flaschenN = z.flaschenSeit != null && !z.dennisRaeumt ? sicher(() => offeneFlaschen().length) || 0 : 0;
      if (tassenN) teile.push(`${tassenN} ${tassenN === 1 ? 'Tasse' : 'Tassen'}`);
      if (flaschenN) teile.push(`${flaschenN} ${flaschenN === 1 ? 'Flasche' : 'Flaschen'}`);
      if (z.gurte === 'boden') teile.push('Spanngurte');
      n(z.gurte === 'boden' ? 'gurte' : tassenN ? 'tassen' : 'flaschen', `Aufräumen: ${teile.join(', ')}`, teile.length > 0, true);
    }
    n('pritsche', 'Joel: Pritsche bergen und abschleppen', !!pz && !['aus', 'fertig', 'joelKommt'].includes(pz.phase));
    n('metall', 'Jonas: Stahl in den Metallcontainer', !!mz && (mz.phase === 'wartet' || mz.phase === 'offen'));
    n('mettende', 'Mettenden grillen', gz?.phase === 'liegt');
    neben.sort((x, y) => (y.ring ? 1 : 0) - (x.ring ? 1 : 0));
    // erledigte Einmal-Aufgaben: noch 15 s mit Haken
    const t = sekundenSeitStart();
    if (z.bitsatz === 'sortiert' && !nebenErledigt.has('Bitsatz im Regal sortiert')) nebenErledigt.set('Bitsatz im Regal sortiert', t);
    if (z.akku === 'repariert' && !nebenErledigt.has('Waldos Akkuschrauber repariert')) nebenErledigt.set('Waldos Akkuschrauber repariert', t);
    if (z.waesche === 'erledigt' && !nebenErledigt.has('Wäsche für Dennis erledigt')) nebenErledigt.set('Wäsche für Dennis erledigt', t);
    if (TU.zustand === 'sofa' && !nebenErledigt.has('Torben verarztet')) nebenErledigt.set('Torben verarztet', t);
    if (wz.pumpe === 'zurueck' && wz.pumpeSeit && !nebenErledigt.has('Kackepumpe zurück')) nebenErledigt.set('Kackepumpe zurück', t);
    for (const [text, seit] of nebenErledigt) if (t - seit < 15) neben.push({ text, fertig: true, neben: true });
    // abgelaufen: 10 s rote Zeile
    if (z.zuSpaet) { z.zuSpaet = z.zuSpaet.filter((q) => t - q.seit < 10); for (const q of z.zuSpaet) neben.push({ text: q.text, fertig: false, neben: true, spaet: true }); }
    return [...sicht, ...neben];
  }
  let letzteListe = '';
  function aufgabenListeAuffrischen() {
    const l = aufgaben(), k = JSON.stringify(l);
    if (k !== letzteListe) { letzteListe = k; ui.aufgabenZeigen(l); }
  }

  function aktualisieren() {
    aufgabenListeAuffrischen();
    ui.ausruestungZeigen(z.ppe);
    ui.wutZeigen(z.wut, stimmungAusWut());
    welt.objekte.flasche.zeige(z);
    if (z.ort !== 'hand' && z.ort !== 'abgegeben') welt.setzeFlasche(z.ort, z.naehte.beine !== null);
    hand.handschuhe(z.ppe.handschuhe);
    handleisteZeigen();
  }

  function stimmungAusWut() {
    return z.wut >= 70 ? 'wut' : z.wut >= 40 ? 'sauer' : z.wut >= 12 ? 'skeptisch' : 'ruhig';
  }

  // ---------- Dennis kommt rüber ----------
  function platzVorSpieler(abstand) {
    const vorne = steuerung.blickRichtung();
    vorne.y = 0;
    vorne.normalize();
    const p = kamera.position;
    const frei = (x, zz) => x > -4.6 && x < 4.6 && zz > -3.6 && zz < 3.6
      && !welt.hindernisse.some((h) => x > h.xMin - 0.3 && x < h.xMax + 0.3 && zz > h.zMin - 0.3 && zz < h.zMax + 0.3);
    const a = { x: p.x + vorne.x * abstand, z: p.z + vorne.z * abstand };
    if (frei(a.x, a.z)) return a;
    const zuDennis = new THREE.Vector3(dennis.position.x - p.x, 0, dennis.position.z - p.z).normalize();
    const b = { x: p.x + zuDennis.x * abstand, z: p.z + zuDennis.z * abstand };
    if (frei(b.x, b.z)) return b;
    // seitlich probieren
    for (const w of [Math.PI / 2, -Math.PI / 2, Math.PI]) {
      const v = vorne.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), w);
      const c = { x: p.x + v.x * abstand, z: p.z + v.z * abstand };
      if (frei(c.x, c.z)) return c;
    }
    return b;
  }

  async function dennisKommt(tempo) {
    if (dennis.modus === 'liegen') {
      await steuerung.dreheZu(dennis.kopfPosition(), 0.35);
      return;
    }
    const nah = Math.hypot(dennis.position.x - kamera.position.x, dennis.position.z - kamera.position.z);
    if (nah < 1.9 && nah > 0.8) {
      await steuerung.dreheZu(dennis.kopfPosition(), 0.35);
      return;
    }
    const ziel = platzVorSpieler(1.15);
    const ankunft = dennis.gehZu(ziel.x, ziel.z, tempo);
    let zuSpaet = false;
    await Promise.race([ankunft, new Promise((r) => setTimeout(() => { zuSpaet = true; r(); }, 3500))]);
    if (zuSpaet) {
      const p = dennis.position;
      dennis.springZu(ziel.x, ziel.z);
      dennis.wurzel.rotation.y = Math.atan2(kamera.position.x - p.x, kamera.position.z - p.z);
    }
    await steuerung.dreheZu(dennis.kopfPosition(), 0.35);
  }

  async function fehler(id, extraText, { ton: tonVorgabe = null } = {}) {
    const f = FEHLER[id];
    telefonAuflegen();
    ui.schliesseMenue();
    z.beschaeftigt = true;
    if (dennis.modus === 'tanzen') { z.tanzGestoert = true; dennis.setzeModus('normal'); }
    // nur beim richtigen Ausraster steht man still; bei Ermahnungen und Meckern läuft man weiter
    const sperren = f.stufe === 'voll';
    if (sperren) steuerung.sperre(true);
    const plus = f.wut * multi;
    z.wut = Math.min(100, z.wut + plus);
    z.wutMax = Math.max(z.wutMax, z.wut);
    z.fehler.push(f.name);
    ui.wutZeigen(z.wut, STUFEN_STIMMUNG[f.stufe]);
    ui.wutWackeln();
    dennis.stimmung(STUFEN_STIMMUNG[f.stufe]);
    if (f.stufe === 'voll') {
      document.getElementById('welt').animate(
        [{ transform: 'translate(0,0)' }, { transform: 'translate(-12px,6px)' }, { transform: 'translate(10px,-8px)' }, { transform: 'translate(-6px,4px)' }, { transform: 'translate(0,0)' }],
        { duration: 450 },
      );
    }
    if (!dennis.wurzel.visible) {
      dennis.springZu(welt.KLO.x, welt.KLO.z);
      dennis.sichtbar(true);
    }
    if ((dennis.modus === 'sitzen' || dennis.modus === 'schlafen') && id !== 'geweckt') {
      mittagGeweckt = true;
      dennis.aufstehen(welt.SOFA.x, welt.SOFA.vorneZ);
      welt.objekte.brotdose.visible = true;
      z.mittag = 'erledigt';
    }
    // Video/Blase startet sofort, Dennis läuft währenddessen schon los
    const kommt = f.stufe !== 'leicht' ? dennisKommt(f.stufe === 'voll' ? 3.6 : 2.4) : Promise.resolve();
    const text = extraText ?? zufallAus(f.texte); // '' = mitgegebener Satz ist ausgeschaltet (imgame.js): still
    // An Kaffee, Kiwis, Brotdose: Originalton ärgernleicht1, dann 2, dann abwechselnd
    let ton = null;
    if (tonVorgabe) ton = tonVorgabe;
    else if (ARGERN_BEI.includes(id)) ton = ARGERN_TOENE[z.aergern++ % ARGERN_TOENE.length];
    else if (f.ton) ton = f.ton;
    // Video nur beim richtigen Ausraster, sonst Sprechblase mit Ton
    // Sicherheitsnetz: hängt etwas (Warteschlange, Video), geht es nach spätestens 12 bzw. 20 s trotzdem weiter
    const notAus = warte(f.stufe === 'voll' ? 20000 : 12000);
    // Satz ausgeschaltet und kein Video: nur die Folgen (Wut usw.), kein Auftritt
    if (!text && !(f.stufe === 'voll' && !f.nebensache && hatClip(f.clip))) await Promise.race([kommt, notAus]);
    else if (f.nebensache || f.stufe !== 'voll') await Promise.race([Promise.all([kommt, dennisSagt(text, f.stufe !== 'leicht', { ton })]), notAus]);
    else {
      nebenbeiStoppen();
      if (hatClip(f.clip) && stimmeJetzt) stimmeJetzt.stopp(0.15); // beim Ausraster-Video spricht sonst niemand dazwischen
      await Promise.race([notAus, Promise.all([kommt, auftritt({ schluessel: f.nurZeichnung ? [f.clip] : [f.clip, STUFEN_CLIP[f.stufe]], text, stufe: f.stufe, stimmung: STUFEN_STIMMUNG[f.stufe], seite: true })])]);
    }
    if (z.wut >= 100) {
      await rausgeflogen();
      return;
    }
    dennis.stimmung(stimmungAusWut() === 'wut' ? 'sauer' : 'ruhig');
    if (!dennis.istDaheim()) dennis.heim();
    aktualisieren();
    if (sperren) steuerung.sperre(false);
    z.beschaeftigt = false;
    if (f.stufe === 'voll') z.letzterAusraster = sekundenSeitStart();
    else vielleichtAusraster();
  }

  // Nebensachen: Sprechblase rechts, gleichzeitig Originalton (falls vorhanden) oder Gebrabbel.
  // Lautstärke nach Abstand zu Dennis. Beim Tanzen sagt er nichts (außer mit beimTanzen).
  let stimmen = null;
  async function stimmenLaden() {
    if (stimmen) return;
    try { stimmen = (await (await fetch('stimme/stimme.json')).json()).saetze || {}; } catch { stimmen = {}; }
    stimmenVorladen([...Object.values(stimmen).map((d) => `stimme/${d}`), ...MURMELN, TANZ_RUF, HULA_TON, ...ARGERN_TOENE, ...KLO_TOENE, ...NAEHE_1, ...NAEHE_2, 'stimme/murmeln-9.mp3', 'stimme/hand.handy.mp3', 'stimme/hand.handyNochmal.mp3', 'stimme/abwerfen-1.mp3', 'stimme/muell.mp3', 'assets/klospuelung.mp3']);
  }
  let stimmeJetzt = null;
  function sprechLautstaerke() {
    return lautstaerkeNachAbstand(8);
  }
  // Paket „Dennis Hörweite“: Dennis draußen hört man nur bis ca. 30 m, Gebäude dazwischen dämpfen (Regel in hoerweite.js)
  function dennisDraussen() { return dennis.wurzel.visible && bereich(dennis.position.x, dennis.position.z) === 'draussen'; }
  function hoerGain() { return hoeren(kamera.position, dennis.position).gain; }
  // Sprechblasen aller Figuren blenden nach Hörweite ein und aus (ui.js fragt hier nach; Lob bleibt immer sichtbar)
  const figurOrt = { DENNIS: () => (dennis.wurzel.visible || z.aufKlo ? dennis.position : null), JONNY: () => jonny.position, WALDO: () => waldo.position, TORBEN: () => torben.position,
    DAVID: () => kumpels.alle.david?.wurzel.position, JOEL: () => kumpels.alle.joel?.wurzel.position, JONAS: () => kumpels.alle.jonas?.wurzel.position };
  ui.setzeHoerweite((name) => { const p = figurOrt[name]?.(); return p ? hoeren(kamera.position, p).gain : null; });

  // Alles, was Dennis sagt, kommt nacheinander, nie gleichzeitig. Wichtigkeit (prio):
  //   2 = von uns provoziert (Fehler, Reaktionen), 1 = Ereignis (Klo, Feuer, Hüfte), 0 = nebenbei (Was los, Jammern, Mittag)
  // Wichtiges kommt zuerst; läuft gerade etwas Nebensächliches (auch Gemurmel), wird es kurz ausgeblendet.
  const sprechListe = [];
  let sprechAktiv = null;
  let sprichtGerade = false;
  function nebenbeiStoppen() {
    if (murmelTon && !murmelTon.hula) { murmelTon.stopp(0.2); murmelTon = null; }
    if (sprechAktiv && sprechAktiv.prio === 0) { if (stimmeJetzt) stimmeJetzt.stopp(0.2); sprechAktiv.abbrechen(); }
  }
  function dennisSagt(text, sauer = false, optionen = {}) {
    if (!text) return Promise.resolve(); // Satz im Spiel ausgeschaltet (imgame.js): kein Ton, keine Blase, kein Gebrabbel
    return new Promise((fertig) => {
      const e = { text, sauer, optionen, prio: optionen.prio ?? 2, zeit: performance.now(), fertig };
      e.abbruch = new Promise((r) => { e.abbrechen = r; });
      sprechListe.push(e);
      if (e.prio > 0) nebenbeiStoppen();
      sprechSchleife();
    });
  }
  async function sprechSchleife() {
    if (sprichtGerade) return;
    sprichtGerade = true;
    while (sprechListe.length) {
      sprechListe.sort((a, b) => b.prio - a.prio || a.zeit - b.zeit);
      const e = sprechListe.shift();
      // Nebensächliches, das zu lange warten musste, fällt weg
      if (e.prio === 0 && performance.now() - e.zeit > 6000) { e.fertig(); continue; }
      sprechAktiv = e;
      try { await sprechen(e); } catch { /* weiter */ }
      sprechAktiv = null;
      e.fertig();
    }
    sprichtGerade = false;
  }
  // Ruhe für Gemurmel/Nähe-Sprüche: nichts in der Warteschlange und niemand spricht
  const ruhig = () => !sprichtGerade && !sprechListe.length && !stimmeJetzt;

  async function sprechen(e) {
    const { text, sauer } = e;
    const { minMs = 0, beimTanzen = false, ton = null } = e.optionen;
    // Beim Tanzen sagt er nur Nebensächliches nicht; alles Wichtige (Ärger, Ereignisse) unterbricht das Tanzen
    if (dennis.modus === 'tanzen' && !beimTanzen) { if (e.prio > 0) { z.tanzGestoert = true; dennis.setzeModus('normal'); } else return; }
    // N4: ist man weit weg (draußen, anderer Bereich), redet Dennis nicht ins Leere: Nebensächliches und Ereignis-Sprüche
    // fallen weg (keine Sprechblase, kein Gebrabbel). Nur Wichtiges (prio 2, z. B. Reaktion auf einen Fehler) kommt noch.
    // Draußen gilt stattdessen die Hörweite (unten): leise bzw. unsichtbar, je nach Entfernung und Gebäuden dazwischen
    // Hörweite & Text-Ausblenden (hoerweite.js) gilt jetzt überall, drinnen wie draußen: weit weg läuft der Satz unhörbar mit
    // Beim Hula-Hoop nur „hello fresh“: Nebensächliches fällt weg, Wichtiges wartet
    if (z.hula) {
      if (e.prio < 2) return;
      for (let i = 0; i < 60 && z.hula; i++) await warte(200);
    }
    await stimmenLaden();
    // Gemurmel (Nähe, Tanz, Fegen): Wichtiges blendet es aus, Nebensächliches wartet
    if (murmelTon && e.prio > 0 && !murmelTon.hula) { murmelTon.stopp(0.2); murmelTon = null; }
    if (murmelTon) await Promise.race([murmelTon.fertig, warte(7000)]);
    // Läuft gerade ein Video von Dennis (mit Ton), erst danach sprechen
    for (let i = 0; i < 60 && buehneBelegt(); i++) await warte(200);
    const datei = ton || (stimmen[satzId(text)] ? `stimme/${stimmen[satzId(text)]}` : null);
    let dauer = Math.max(2200, text.length * 55 + 1000, minMs);
    let t = null;
    if (datei) t = await stimmeAbspielen(datei, sprechLautstaerke());
    if (t) {
      dauer = Math.max(minMs, 1600, t.dauer * 1000 + 600);
    } else {
      t = brummeln(Math.max(3, Math.round(text.length / 6)), sauer ? 0.5 : 0, sprechLautstaerke());
      dauer = Math.max(dauer, t.dauer * 1000 + 500);
      t.fertig = warte(t.dauer * 1000 + 100);
    }
    stimmeJetzt = t;
    if (e.optionen.blase !== false) ui.sprechzeile(text, dauer, sauer);
    const satzEnde = Promise.race([t.fertig, warte(15000), e.abbruch]);
    await satzEnde;
    if (stimmeJetzt === t) stimmeJetzt = null;
    await warte(250);
  }

  // Lob: senkt die Wut (Standard 5, richtig gute Arbeit bis 12)
  async function lob(text, minus = 5) {
    z.beschaeftigt = true;
    z.wut = Math.max(0, z.wut - minus);
    dennis.stimmung('froh');
    jingle(true);
    // '' = Satz ausgeschaltet: Lob zählt (Wut runter, Jingle), aber ohne Blase; nichts übergeben = allgemeines Lob
    const lobText = text ?? zufallAus(LOB);
    if (lobText) ui.lobZeigen(lobText);
    await new Promise((r) => setTimeout(r, 600));
    dennis.stimmung('ruhig');
    aktualisieren();
    z.beschaeftigt = false;
  }

  // ---------- Aktionen ----------
  // Dennis auf dem Klo = keine Aufsicht = Arbeitspause
  function ohneAufsicht() {
    if (!z.aufKlo) return false;
    ui.hinweis(DENNIS.kloOhneAufsicht, 3200);
    return true;
  }
  function gehZuStation(id) {
    if (steuerung.station() === id) return Promise.resolve();
    return steuerung.zuStation(id);
  }

  async function ventilAufdrehen() {
    if (ohneAufsicht()) return;
    // Restgas nur draußen ablassen! Drinnen gibt es sofort Ärger
    if (z.ort !== 'draussen') return fehler('ventilDrinnen');
    steuerung.sperre(true);
    z.beschaeftigt = true;
    const e = await ventilSpiel();
    steuerung.sperre(false);
    z.beschaeftigt = false;
    if (!e || e.abgebrochen) return;
    z.ventilAuf = true;
    welt.objekte.flasche.ventil.rotation.z += Math.PI * 3;
    ui.hinweis('Zischt nicht mehr. Restgas ist raus.');
    aktualisieren();
    if (e.zuSchnell) await fehler('ventilSchnell');
  }

  async function spuelen() {
    if (ohneAufsicht()) return;
    if (z.ort !== 'wasch') { ui.hinweis('Die Flasche muss dafür zum Waschplatz.'); return; }
    if (!z.ventilAuf) { ui.hinweis('Das Ventil ist noch zu. Da kommt kein Wasser rein.'); return; }
    steuerung.sperre(true);
    z.beschaeftigt = true;
    const e = await spuelSpiel();
    steuerung.sperre(false);
    z.beschaeftigt = false;
    if (!e || e.abgebrochen) return;
    z.gespuelt = true;
    ui.hinweis('Gespült und ausgekippt. Jetzt ist kein Gas mehr drin.');
    aktualisieren();
  }

  async function anzeichnen() {
    if (ohneAufsicht()) return;
    if (z.ort !== 'werkbank') { ui.hinweis('Erst die Flasche auf die Werkbank legen.'); return; }
    if (z.angezeichnet) { ui.hinweis('Ist schon angezeichnet.'); return; }
    if (hand.item?.id !== 'edding') { ui.hinweis('Nimm den blauen Edding in die Hand (liegt auf der Werkbank).'); return; }
    steuerung.sperre(true);
    z.beschaeftigt = true;
    const e = await anzeichnenSpiel();
    steuerung.sperre(false);
    z.beschaeftigt = false;
    if (!e || e.abgebrochen) return;
    kratzen();
    z.angezeichnet = true;
    z.anzeichnenQ = e.qualitaet;
    ui.hinweis(`Tür angezeichnet. Genauigkeit ${e.qualitaet} %.`);
    aktualisieren();
    if (e.qualitaet < 50) await fehler('anzeichnen');
    else if (e.qualitaet >= 90) await lob(sag(DENNIS.lobAnzeichnen), e.qualitaet >= 97 ? 12 : 10);
  }

  async function schneiden() {
    if (ohneAufsicht()) return;
    if (z.ort !== 'werkbank') { ui.hinweis('Erst die Flasche auf die Werkbank legen.'); return; }
    if (z.geschnitten) { ui.hinweis('Die Tür ist schon raus.'); return; }
    if (!z.angezeichnet) { ui.hinweis('Erst anzeichnen, sonst wird das krumm.'); return; }
    if (hand.item?.id !== 'flex') { ui.hinweis('Nimm die Flex in die Hand.'); return; }
    if (motorhaube.vorDemFlexen()) return; // Paket 10: Motorhaube kommt spätestens vor dem Flexen
    if (!z.gespuelt) return fehler('gasflasche');
    if (!z.ppe.brille) return fehler('brille');
    if (!z.ppe.handschuhe) return fehler('handschuhe');
    steuerung.sperre(true);
    z.beschaeftigt = true;
    const e = await pfadSpiel({ art: 'schneiden', form: 'rechteck', titel: 'Tür ausschneiden', text: 'Am gelben Punkt ansetzen, gedrückt halten und die blaue Linie entlangfahren.' });
    steuerung.sperre(false);
    z.beschaeftigt = false;
    if (!e || e.abgebrochen) return;
    z.geschnitten = true;
    z.schnittQ = e.qualitaet;
    welt.dreckHin(0, -2.2, 5);
    z.dreckSeit = sekundenSeitStart();
    if (z.feuer === 'nie') z.feuerAb = Math.min(z.feuerAb, sekundenSeitStart() + 15 + Math.random() * 25);
    aktualisieren();
    if (e.qualitaet < 55) await fehler('schnitt');
    else if (e.qualitaet >= 88) await lob(sag(DENNIS.lobSchnitt), e.qualitaet >= 95 ? 12 : 10);
  }

  async function stromEinstellen() {
    if (ohneAufsicht()) return;
    const a = await ui.stromDialog(z.strom);
    if (a !== z.strom) z.stromGemeldet = false;
    z.strom = a;
    z.stromGesetzt = true;
    welt.zeigeStrom(a);
    aktualisieren();
  }

  function masseUmschalten() {
    z.masse = !z.masse;
    welt.klemmeMasse(z.masse);
    klonk(0.4);
    ui.hinweis(z.masse ? 'Masseklemme sitzt am Schweißtisch.' : 'Masseklemme abgemacht.');
  }

  async function schweissen(teil) {
    if (ohneAufsicht()) return;
    if (z.ort !== 'schweiss') { ui.hinweis('Die Flasche muss erst zum Schweißplatz.'); return; }
    if (!z.geschnitten) { ui.hinweis('Erst die Tür ausschneiden.'); return; }
    if (z.naehte[teil] !== null) { ui.hinweis('Ist schon dran.'); return; }
    if (!z.masse) return fehler('masse');
    if (!z.ppe.helm) return fehler('helm');
    if (!z.ppe.handschuhe) return fehler('schweissenHandschuhe');
    steuerung.sperre(true);
    z.beschaeftigt = true;
    const n = NAEHTE[teil];
    const e = await pfadSpiel({ art: 'schweissen', form: n.form, titel: `${n.name} anschweißen`, text: n.text, strom: z.strom, helm: z.ppe.helm });
    steuerung.sperre(false);
    z.beschaeftigt = false;
    if (!e || e.abgebrochen) return;
    z.naehte[teil] = e.qualitaet;
    z.schlackeWeg = false;
    welt.dreckHin(3.1, -2.1, 2);
    z.dreckSeit = sekundenSeitStart();
    aktualisieren();
    if (teil === 'beine') await steuerung.zuStation('schweiss');
    if (e.strom !== 'ok' && !z.stromGemeldet) {
      z.stromGemeldet = true;
      const text = zufallAus(e.strom === 'hoch' ? DENNIS.fehler.stromHoch : DENNIS.fehler.stromNiedrig);
      await fehler('strom', text);
    } else if (e.qualitaet < 50) {
      await fehler('naht');
    } else if (e.qualitaet >= 82) {
      await lob(undefined, e.qualitaet >= 92 ? 12 : 10);
    }
  }

  async function schlackeKlopfen() {
    if (ohneAufsicht()) return;
    if (z.ort !== 'schweiss' || !irgendeineNaht()) { ui.hinweis('Da ist noch keine Naht zum Abklopfen.'); return; }
    if (z.schlackeWeg) { ui.hinweis('Ist schon blank.'); return; }
    if (hand.item?.id !== 'hammer') { ui.hinweis('Nimm den Schlackenhammer in die Hand.'); return; }
    if (!z.ppe.brille) return fehler('schlackeBrille');
    steuerung.sperre(true);
    z.beschaeftigt = true;
    const e = await schlackeSpiel();
    steuerung.sperre(false);
    z.beschaeftigt = false;
    if (e.fertig) {
      z.schlackeWeg = true;
      ui.hinweis(alleNaehte() ? 'Alle Nähte blank. Jetzt noch lackieren.' : 'Blank. Fehlen aber noch Nähte.');
      aktualisieren();
    }
  }

  async function lackieren() {
    if (ohneAufsicht()) return;
    if (!alleNaehte() || !z.schlackeWeg) { ui.hinweis('Erst alles fertig schweißen und die Schlacke abklopfen.'); return; }
    // Lackdämpfe: ohne Atemmaske gibt es Ärger
    if (!z.ppe.maske) return fehler('maske');
    steuerung.sperre(true);
    z.beschaeftigt = true;
    const e = await lackierSpiel();
    steuerung.sperre(false);
    z.beschaeftigt = false;
    if (!e || e.abgebrochen) return;
    z.lackiert = true;
    z.lackQ = e.qualitaet;
    ui.hinweis(e.nasen ? `Lackiert, aber ${e.nasen} Lacknasen. Ab zu Dennis damit.` : 'Schick! Ab zu Dennis damit.');
    aktualisieren();
    if (e.nasen >= 3) await fehler('lacknasen');
    else if (!e.nasen) await lob(sag(DENNIS.lobLack), e.qualitaet >= 97 ? 12 : 10);
  }

  function naechsterTipp() {
    const t = DENNIS.tipp;
    if (!z.ventilAuf) return z.ort === 'draussen' ? t.ventilDraussen : t.ventil;
    if (!z.gespuelt) return z.ort === 'wasch' ? t.spuelen : t.zurueckWasch;
    if (z.ort === 'wasch') return t.werkbank;
    if (!z.angezeichnet) return t.anzeichnen;
    if (!z.geschnitten) return z.ppe.brille && z.ppe.handschuhe ? t.schneiden : t.schneidenAusruestung;
    if (z.ort !== 'schweiss') return t.schweissplatz;
    if (!z.stromGesetzt) return t.strom;
    if (!alleNaehte()) {
      if (!z.masse && !z.ppe.helm) return t.schweissenMasseHelm;
      if (!z.masse) return t.schweissenMasse;
      if (!z.ppe.helm) return t.schweissenHelm;
      return t.schweissen;
    }
    if (!z.schlackeWeg) return t.schlacke;
    if (!z.lackiert) return z.ppe.maske ? t.lackieren : t.lackierenMaske;
    return t.fertig;
  }

  async function dennisFragen() {
    z.fragen++;
    if (z.fragen > 3 && z.fragen % 3 === 1) return fehler('nerven');
    dennis.stimmung('ruhig');
    await dennisSagt(naechsterTipp(), false, { minMs: 6000 });
  }

  async function abgeben() {
    if (!alleNaehte()) {
      await dennisSagt(sag(DENNIS.nichtFertig));
      return;
    }
    if (!z.schlackeWeg) {
      await fehler('schlacke');
      return;
    }
    if (!z.lackiert) {
      await dennisSagt(sag(DENNIS.nichtLackiert));
      return;
    }
    if (hand.item?.id !== 'ofen') {
      await dennisSagt(sag(DENNIS.ofenBringen));
      return;
    }
    await ofenUebergeben();
    await ende();
  }

  // Fertigen Ofen hochheben und zu Dennis tragen
  function ofenHochheben() {
    // Mit Werkzeug in der Hand geht das nicht. Nur Dinge, die man nicht einfach hinlegen kann (Kaffee, Wäsche, Sieb), darf man halten.
    if (hand.item && !['kaffee', 'waeschetasche', 'sieb'].includes(hand.item.id)) { ui.hinweis('Für den Ofen brauchst du beide Hände. Erst ablegen.'); return; }
    hand.nimm('ofen', welt.objekte.flasche.gruppe);
    z.ortVorher = z.ort;
    z.ort = 'hand';
    klonk(0.3);
    aktualisieren();
    ui.hinweis('Schwer! Jetzt zu Dennis tragen und auf ihn klicken.', 3200);
  }

  // Ofen vor Dennis auf den Boden stellen
  async function ofenUebergeben() {
    const ofen = hand.loslassen();
    z.ort = 'abgegeben';
    const d = dennis.wurzel.position;
    const p = kamera.position;
    const r = Math.hypot(p.x - d.x, p.z - d.z) || 1;
    // Neben Dennis abstellen (leicht zum Spieler hin), damit er nicht verdeckt wird
    const vx = (p.x - d.x) / r, vz = (p.z - d.z) / r;
    ofen.position.set(d.x + vx * 0.35 - vz * 0.75, 0.335 + 0.56, d.z + vz * 0.35 + vx * 0.75);
    ofen.rotation.set(0, Math.atan2(p.x - d.x, p.z - d.z), 0);
    klonk(0.6);
    handleisteZeigen();
    await warte(500);
  }


  // ---------- Nebenaufgabe: Dennis' 40-Grad-Wäsche ----------
  const WASCH_DAUER = 50;
  const TROCKEN_DAUER = 35;
  function wm() { return welt.objekte.waschmaschine; }
  function tr() { return welt.objekte.trockner; }
  function klemmbrettZurueck() {
    const kb = hand.loslassen();
    if (!kb) return;
    kb.position.copy(kb.userData.start.pos);
    kb.rotation.copy(kb.userData.start.rot);
  }
  async function waescheUebernehmen() {
    if (z.waesche !== 'nie') { ui.hinweis(z.waesche === 'holt' ? 'Dennis holt die Wäsche schon.' : 'Die Wäsche machst du schon.'); return; }
    if (!dennisSiehts() || dennis.modus !== 'normal' || z.dennisLoescht || z.dennisFegt || z.hula || z.dennisRaeumt) { ui.hinweis('Dennis ist gerade beschäftigt. Gleich nochmal.'); return; }
    // man bleibt frei beweglich: Dennis holt die Tasche oben vom Trockner und bringt sie
    z.waesche = 'holt';
    z.dennisRaeumt = true;
    klemmbrettZurueck();
    handleisteZeigen();
    aktualisieren();
    dennis.stimmung('froh');
    dennisSagt(sag(DENNIS.waesche.holen), false, { prio: 1 });
    const tasche = welt.objekte.waeschetasche;
    const T = welt.objekte.trockner.g.position;
    for (const p of [{ x: 1.4, z: 3.4 }, welt.KLO_DRIN, { x: T.x - 0.75, z: T.z }]) await Promise.race([dennis.gehZu(p.x, p.z, 1.5), warte(8000)]);
    dennis.trage(tasche);
    klonk(0.25);
    for (const p of [welt.KLO_DRIN, { x: 1.4, z: 3.4 }]) await Promise.race([dennis.gehZu(p.x, p.z, 1.5), warte(8000)]);
    await dennisKommt(1.6);
    // Hände frei? Sonst kurz warten, notfalls stellt er die Tasche vor einem ab
    for (let i = 0; i < 20 && hand.item; i++) { if (i === 0) ui.hinweis('Mach die Hände frei, Dennis gibt dir die Wäschetasche.'); await warte(500); }
    dennis.trage(null);
    z.waesche = 'tasche';
    if (!hand.item) {
      hand.nimm('waeschetasche', tasche);
      tasche.userData.waesche.visible = true;
    } else {
      dennis.wurzel.parent.add(tasche);
      tasche.position.set(dennis.position.x + 0.5, 0, dennis.position.z + 0.3);
      tasche.rotation.set(0, 0, 0);
      tasche.visible = true;
    }
    klonk(0.3);
    aktualisieren();
    z.dennisRaeumt = false;
    for (const satz of DENNIS.waesche.anleitung) await dennisSagt(satz, false, { prio: 1, minMs: 5200 });
    dennis.stimmung('ruhig');
    dennis.heim();
  }
  async function waescheStarten(grad) {
    if (hand.item?.id !== 'waeschetasche' || z.waesche !== 'tasche') return;
    ui.schliesseMenue();
    hand.weg();
    welt.objekte.waeschetasche.visible = false;
    z.waesche = 'laeuft';
    z.waescheGrad = grad;
    z.waescheZeit = WASCH_DAUER;
    wm().laeuft = true;
    wm().waesche.visible = true;
    wm().knopf.rotation.x = (grad - 40) / 30;
    blip(700, 0.08);
    aktualisieren();
    ui.hinweis(`Waschmaschine läuft (${grad} Grad). Dauert ein bisschen.`, 3200);
    if (grad > 40) {
      await warte(1200);
      if (dennisSiehts()) await fehler('waescheHeiss');
      else z.waescheHeimlich = true;
    } else if (grad < 40 && dennisSiehts()) dennisSagt(sag(DENNIS.waesche.kalt), false, { prio: 1 });
  }
  function waescheRaus() {
    if (hand.item) { ui.hinweis('Für die nasse Wäsche brauchst du beide Hände frei.'); return; }
    z.waesche = 'nass';
    wm().waesche.visible = false;
    wm().anzeige.zeig('--:--');
    hand.nimm('waeschetasche', welt.objekte.waeschetasche);
    welt.objekte.waeschetasche.userData.waesche.visible = true;
    klonk(0.3);
    aktualisieren();
    ui.hinweis('Nasse Wäsche in der Tasche. Ab in den Trockner obendrauf.', 3000);
  }
  function siebRaus() {
    if (hand.item) { ui.hinweis('Erst die Hände frei machen.'); return; }
    tr().sieb.userData.interaktiv = undefined;
    hand.nimm('sieb', tr().sieb);
    z.sieb = 'hand';
    blip(480, 0.05);
    aktualisieren();
    ui.hinweis('Voller Fusseln! Am Kompressor (Ecke rechts neben dem Regal) mit Druckluft ausblasen.', 3200);
  }
  // geworfenes Sieb vom Boden aufheben (N6)
  function siebAufheben(obj) {
    if (hand.item) { ui.hinweis('Erst die Hände frei machen.'); return; }
    obj.userData.interaktiv = undefined;
    hand.nimm('sieb', obj);
    z.sieb = z.siebWarSauber ? 'sauber' : 'hand';
    blip(480, 0.05);
    aktualisieren();
    ui.hinweis(z.sieb === 'sauber' ? 'Noch sauber. Zurück in den Trockner damit.' : 'Immer noch voller Fusseln. Am Kompressor ausblasen.', 2800);
  }
  function siebRein(dreckig = false) {
    const sieb = hand.weg();
    sieb.userData.interaktiv = undefined;
    tr().g.add(sieb);
    sieb.position.set(-0.29, 0.13, 0);
    sieb.rotation.set(0, 0, 0);
    sieb.scale.set(1, 1, 1);
    z.sieb = dreckig ? 'drin' : 'eingesetzt';
    klonk(0.25);
    aktualisieren();
    ui.hinweis(dreckig ? 'Dreckiges Sieb wieder reingesteckt. Für den Trockner muss es aber erst sauber sein.' : 'Sieb sitzt. Jetzt kann der Trockner laufen.');
  }
  async function siebAusblasen() {
    if (hand.item?.id !== 'sieb' || z.sieb !== 'hand') return;
    z.beschaeftigt = true;
    steuerung.sperre(true);
    const e = await siebSpiel();
    steuerung.sperre(false);
    z.beschaeftigt = false;
    if (!e || e.abgebrochen) return;
    const k = welt.objekte.kompressor.position;
    welt.pulver(new THREE.Vector3(k.x + 0.6, 1.0, k.z + 0.2), new THREE.Vector3(k.x + 1.8, 1.4, k.z + 0.6));
    hand.item.obj.userData.sauber(true);
    z.sieb = 'sauber';
    aktualisieren();
    ui.hinweis('Blitzsauber. Zurück in den Trockner damit.');
  }
  async function trocknerStarten() {
    if (hand.item?.id !== 'waeschetasche' || z.waesche !== 'nass') return;
    if (z.sieb !== 'eingesetzt') {
      if (!z.siebGemeckert && dennisSiehts()) { z.siebGemeckert = true; await fehler('waescheSieb'); }
      else ui.hinweis('Erst das Flusensieb ausbauen, am Kompressor ausblasen und wieder einsetzen.', 3200);
      return;
    }
    hand.weg();
    welt.objekte.waeschetasche.visible = false;
    z.waesche = 'trocknet';
    z.waescheZeit = TROCKEN_DAUER;
    tr().laeuft = true;
    tr().waesche.visible = true;
    blip(700, 0.08);
    aktualisieren();
    ui.hinweis('Trockner läuft.', 2500);
  }
  function trockenRaus() {
    if (hand.item) { ui.hinweis('Erst die Hände frei machen.'); return; }
    z.waesche = 'zuDennis';
    tr().waesche.visible = false;
    tr().anzeige.zeig('--:--');
    hand.nimm('waeschetasche', welt.objekte.waeschetasche);
    welt.objekte.waeschetasche.userData.waesche.visible = true;
    klonk(0.3);
    aktualisieren();
    ui.hinweis('Warm und trocken. Jetzt zu Dennis bringen.', 3000);
  }
  async function waescheGeben() {
    hand.weg();
    welt.objekte.waeschetasche.visible = false;
    z.waesche = 'erledigt';
    handleisteZeigen();
    const heiss = z.waescheGrad > 40;
    z.wut = Math.max(0, z.wut - (heiss ? 5 : 15));
    dennis.stimmung('froh');
    jingle(true);
    aktualisieren();
    await dennisSagt(sag(heiss ? DENNIS.waesche.dankeHalb : DENNIS.waesche.danke), false, { prio: 1, minMs: 4000 });
    dennis.stimmung('ruhig');
  }
  function waescheUpdate(dt) {
    for (const [d, lauf, fertig, text] of [[wm(), 'laeuft', 'gewaschen', 'Waschmaschine ist fertig! Wäsche raus und in den Trockner.'], [tr(), 'trocknet', 'trocken', 'Trockner ist fertig! Wäsche raus und zu Dennis bringen.']]) {
      if (z.waesche !== lauf) continue;
      z.waescheZeit -= dt;
      const sek = Math.max(0, Math.ceil(z.waescheZeit));
      const anzeige = `0:${String(sek).padStart(2, '0')}`;
      if (d.anzeige.letzte !== anzeige) { d.anzeige.letzte = anzeige; d.anzeige.zeig(anzeige); }
      if (z.waescheZeit <= 0) {
        z.waesche = fertig;
        z.waescheFertigSeit = sekundenSeitStart();
        d.laeuft = false;
        d.anzeige.zeig('ENDE', '#ffd23a');
        d.anzeige.letzte = '';
        blip(988, 0.15, 0.3);
        setTimeout(() => blip(988, 0.15, 0.3), 260);
        setTimeout(() => blip(1318, 0.25, 0.3), 520);
        ui.hinweis(text, 4000);
        aktualisieren();
        // zu heiß gewaschen, ohne dass Dennis es gesehen hat: merkt er beim Rausholen
        if (fertig === 'gewaschen' && z.waescheHeimlich) { z.waescheHeimlich = false; fehler('waescheHeiss'); }
      }
    }
  }


  // Einkaufen bei Lühmann: nimmt man, schreibt an, Dennis freut sich, wenn man ihm was mitbringt
  function einkaufen(art) {
    if (hand.item) { ui.hinweis(`Du hast schon ${hand.item.cfg.name} in der Hand.`); return; }
    // dieselben detaillierten Modelle wie im Laden (landschaft.js)
    const obj = art === 'eier' ? eierKartonModell() : art === 'kaese' ? kaeseModell() : mettendenModell();
    obj.userData.interaktiv = { id: art, name: art === 'eier' ? 'Eier' : art === 'kaese' ? 'Käse' : 'Mettenden', station: null };
    hand.nimm(art, obj);
    handleisteZeigen();
    const eintrag = art === 'eier' ? '10 Eier' : art === 'kaese' ? '1 Stück Käse' : '3 Mettenden';
    z.angeschrieben = z.angeschrieben ? `${z.angeschrieben}, ${eintrag}` : eintrag;
    blip(660, 0.06);
    ui.hinweis(`Angeschrieben: ${eintrag}. Lühmann kennt uns.`, 3000);
  }

  // ---------- Gerte aus dem Benz-Kofferraum (Schlüssel intern weiter „peitsche“): Dennis damit durch die Gegend jagen ----------
  // Die ersten zwei Male freut sich Dennis (Klatsch, Gekicher, Wut sinkt). Beim dritten Mal ist Schluss: er schimpft einmal,
  // danach will er nichts mehr davon wissen.
  // N5: Klatsch mit sichtbarem Schwung der Gerte in der Hand
  function gerteSchlag(laut) {
    if (hand.item?.id === 'peitsche') hand.schwing(0.45);
    gertenKlatsch(laut);
  }
  async function dennisJagen() {
    if (z.jagd || dennis.modus !== 'normal' || z.aufKlo || !dennis.wurzel.visible || z.beschaeftigt || z.dennisRaeumt) { ui.hinweis('Gerade nicht.'); return; }
    if ((z.jagdZahl || 0) >= 2) {
      if (z.jagdSchluss) { ui.hinweis('Dennis will davon nichts mehr wissen. Schluss mit der Gerte.'); return; }
      z.jagdSchluss = true;
      z.jagd = true;
      gerteSchlag(0.5);
      dennis.stimmung('sauer');
      aerger(4);
      await dennisSagt(sag(DENNIS.peitsche.zuViel), true, { prio: 2 });
      await dennisSagt(sag(DENNIS.peitsche.sauer), true, { prio: 2 });
      z.jagd = false;
      dennis.stimmung('ruhig');
      return;
    }
    z.jagdZahl = (z.jagdZahl || 0) + 1;
    z.jagd = true;
    gerteSchlag();
    dennis.stimmung('ruhig');
    dennisSagt(sag(DENNIS.peitsche.flucht), false, { prio: 2 });
    // Dennis schlägt Haken weg vom Spieler, man knallt hinterher
    for (let i = 0; i < 4 && !z.vorbei; i++) {
      const p = kamera.position, d = dennis.position;
      let dx = d.x - p.x, dz = d.z - p.z;
      const l = Math.hypot(dx, dz) || 1;
      dx /= l; dz /= l;
      let ziel = null;
      for (const w of [(Math.random() - 0.5) * 1.4, 0.9, -0.9, 1.6, -1.6, Math.PI]) {
        const c = Math.cos(w), sn = Math.sin(w);
        const nx = d.x + (dx * c - dz * sn) * 2.2, nz = d.z + (dx * sn + dz * c) * 2.2;
        if (welt.begehbar(nx, nz, 0.4) && !welt.hindernisse.some((h) => !h.niedrig && nx > h.xMin - 0.3 && nx < h.xMax + 0.3 && nz > h.zMin - 0.3 && nz < h.zMax + 0.3)) { ziel = { x: nx, z: nz }; break; }
      }
      if (ziel) await Promise.race([dennis.gehZu(ziel.x, ziel.z, 3.2), warte(2500)]);
      else await warte(700);
      gerteSchlag(0.6);
      if (i === 1) dennisSagt(sag(DENNIS.peitsche.quieken), false, { prio: 0 });
    }
    z.wut = Math.max(0, z.wut - 6); aktualisieren(); await dennisSagt(sag(DENNIS.peitsche.lacht), false, { prio: 1 });
    z.jagd = false;
    dennis.stimmung('ruhig');
    dennis.heim();
  }

  // ---------- Lockencreme: Dennis cremt sich die Locken ein und beruhigt sich ----------
  async function cremeGeben() {
    const creme = hand.weg();
    handleisteZeigen();
    dennis.stimmung('froh');
    // kurz in die Haare greifen (Hand hoch), dann Creme zurück ans Waschbecken
    const zuletzt = z.cremeZuletzt ?? -999;
    z.cremeZuletzt = sekundenSeitStart();
    const genug = sekundenSeitStart() - zuletzt < 90;
    // er schmiert sie sich sichtbar in die Locken
    dennis.geste('creme', 4.5);
    await dennisSagt(sag(genug ? DENNIS.creme.schonDrin : DENNIS.creme.danke), false, { prio: 2, minMs: 3500 });
    if (!genug) {
      z.wut = Math.max(0, z.wut - 12);
      aktualisieren();
      jingle(true);
    }
    welt.cremeZurueck(creme);
    dennis.stimmung('ruhig');
  }

  // ---------- Stahlträger in der Ecke: Torbens Job ----------
  function traegerAnfassen() {
    z.traegerZuletzt = sekundenSeitStart();
    if (!dennisSiehts()) { ui.hinweis('Keinen Millimeter bewegt. Viel zu schwer.'); return; }
    dennisSagt(sag(DENNIS.traeger), false, { prio: 2 });
  }

  // nur für das Testmenü: Ofen-Bau auf den Stand VOR Schritt n (1–15) setzen, damit man jeden Schritt einzeln spielen kann
  const OFEN_SCHRITTE = ['Flasche nach draußen tragen', 'Restgas ablassen (Ventil)', 'Zurück zum Waschplatz', 'Flasche spülen', 'Zur Werkbank tragen',
    'Ofentür anzeichnen', 'Ofentür ausschneiden', 'Zum Schweißplatz tragen', 'Schweißgerät einstellen', 'Scharniere und Griffe schweißen',
    'Beine schweißen', 'Ofenrohr schweißen', 'Schlacke abklopfen', 'Ofen lackieren', 'Ofen bei Dennis abgeben'];
  function ofenStand(n) {
    if (hand.item && (hand.item.id === 'flasche' || hand.item.id === 'ofen')) hand.loslassen();
    Object.assign(z, { ventilAuf: n > 2, gespuelt: n > 4, angezeichnet: n > 6, geschnitten: n > 7, stromGesetzt: n > 9, masse: n > 9,
      schlackeWeg: n > 13, lackiert: n > 14, beschaeftigt: false });
    if (n > 9) z.strom = 90;
    if (n > 6) z.anzeichnenQ = z.anzeichnenQ ?? 0.9;
    if (n > 7) z.schnittQ = z.schnittQ ?? 0.9;
    if (n > 14) z.lackQ = z.lackQ ?? 0.9;
    z.naehte = { scharniere: n > 10 ? 0.9 : null, beine: n > 11 ? 0.9 : null, rohr: n > 12 ? 0.9 : null };
    const ort = n <= 1 ? 'wasch' : n <= 3 ? 'draussen' : n <= 5 ? 'wasch' : n <= 8 ? 'werkbank' : 'schweiss';
    z.ort = ort;
    if (ort === 'draussen') welt.flaschePlatz('draussen', { x: -0.4, y: 0, z: 6.6 });
    aktualisieren();
    const station = { wasch: 'wasch', werkbank: 'werkbank', schweiss: 'schweiss' }[ort];
    if (station) steuerung.zuStation(station);
    else steuerung.setze([-0.4, AUGENHOEHE, 8.0], [-0.4, 0.5, 6.6]);
    ui.hinweis(`Testmenü: Ofen-Bau steht vor Schritt ${n}: ${OFEN_SCHRITTE[n - 1]}.`, 3500);
  }
  function schutzAn() {
    for (const id of ['brille', 'handschuhe', 'helm', 'maske']) { if (!z.ppe[id]) { z.ppe[id] = true; welt.objekte[id]?.removeFromParent(); } }
    aktualisieren();
  }

  // ---------- E1: Torben und der Stahlträger ----------
  // Torben kommt (nur wenn der Spieler in der Werkstatt ist), Dennis hilft einen Träger raustragen, lässt nach ein paar Metern los,
  // der Träger fällt Torben auf den Finger. Torben liegt, Dennis rennt panisch rum. Spieler: Erste-Hilfe-Kasten holen, auf Torben
  // klicken, Minispiel. Danach liegt Torben eine Weile auf dem Sofa und hat ab dann dauerhaft einen weißen Verband.
  const TU = { zustand: null, ab: 360 + Math.random() * 240, seit: 0 }; // null | laeuft | liegt | verarztet | sofa | fertig
  const TORBEN_FRIST = 90;
  let torbenVerband = null;
  function torbenVerbandAn() {
    if (torbenVerband) return;
    const hand = torben._test.rechts.hand;
    torbenVerband = new THREE.Group();
    const weiss = new THREE.MeshToonMaterial({ color: 0xfbfbf8 });
    const wickel = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.05, 0.1, 12), weiss);
    wickel.position.set(0, -0.05, 0);
    torbenVerband.add(wickel);
    const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.07, 4, 8), weiss);
    finger.position.set(-0.02, -0.13, 0.01);
    torbenVerband.add(finger);
    for (const y of [-0.02, -0.07]) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.005, 4, 14), new THREE.MeshToonMaterial({ color: 0xd8d4c8 })); band.rotation.x = Math.PI / 2; band.position.y = y; torbenVerband.add(band); }
    hand.add(torbenVerband);
  }
  const TU_SZENE = () => dennis.wurzel.parent;
  const RAUM_X0 = -5, RAUM_X1 = 5; // Innenwände der Werkstatt (world.js RAUM)
  // Arm so stellen, dass die Hand möglichst genau an ziel (Welt) liegt: grobe Suche, dann fein (Schulter x/z, Ellbogen x)
  function armAnpassen(arm, ziel) {
    const v = new THREE.Vector3();
    const probe = (sx, sz, ex) => { arm.schulter.rotation.set(sx, 0, sz); arm.ellbogen.rotation.set(ex, 0, 0); arm.schulter.updateMatrixWorld(true); arm.hand.getWorldPosition(v); return v.distanceTo(ziel); };
    let best = [0, 0, 0], bd = Infinity;
    for (let sx = -3.1; sx <= 0.6; sx += 0.15) for (let sz = -1.3; sz <= 1.4; sz += 0.15) for (let ex = -2.5; ex <= 0.1; ex += 0.15) {
      const d = probe(sx, sz, ex); if (d < bd) { bd = d; best = [sx, sz, ex]; }
    }
    const [bx, bz, be] = best;
    for (let sx = bx - 0.15; sx <= bx + 0.15; sx += 0.03) for (let sz = bz - 0.15; sz <= bz + 0.15; sz += 0.03) for (let ex = be - 0.15; ex <= be + 0.15; ex += 0.03) {
      const d = probe(sx, sz, ex); if (d < bd) { bd = d; best = [sx, sz, ex]; }
    }
    probe(...best);
    return { s: [best[0], 0, best[1]], e: [best[2], 0, 0], fehler: bd };
  }
  function torbenLiegt(an, x, zz, drehung = 0, hoehe = 0.12) {
    const w = torben.wurzel;
    w.rotation.order = 'YXZ';
    if (an) { torben.halt(); w.position.set(x, hoehe, zz); w.rotation.set(-Math.PI / 2, drehung, 0); }
    else { w.rotation.set(0, drehung, 0); w.position.set(x, 0, zz); }
  }
  async function torbenUnfall() {
    if (TU.zustand) return;
    const tb = fahrten.zustand.torben;
    TU.zustand = 'laeuft';
    tb.unterwegs = true;
    torben.posenSperre(true); // Spaghetti weg, Arme gehören jetzt dem Unfall (Tragen, Liegen)
    z.beschaeftigt = true; z.spielerFrei = true; // Dennis und Torben sind beschäftigt, der Spieler darf weiter arbeiten
    torben.sitzen(null);
    if (!torben.wurzel.visible) { torben.wurzel.position.set(-0.35, 0, 5.8); torben.sichtbar(true); }
    await Promise.race([torben.gehZu(dennis.position.x + 0.8, dennis.position.z + 0.5, 1.4), warte(15000)]);
    torben.dreheZu(dennis.position);
    dennis.wurzel.rotation.y = Math.atan2(torben.position.x - dennis.position.x, torben.position.z - dennis.position.z);
    ui.torbenSagt(sag(TORBEN.traegerHilfe), 4000);
    await warte(2600);
    await dennisSagt(sag(DENNIS.traegerUnfall.helfen), false, { prio: 2 });
    // zu den Trägern: Dennis links, Torben rechts davor
    await Promise.all([Promise.race([dennis.gehZu(2.45, 2.72, 1.3), warte(9000)]), Promise.race([torben.gehZu(4.45, 2.72, 1.3), warte(9000)])]);
    const beam = welt.objekte.traegerOben;
    TU_SZENE().attach(beam);
    // Tassen, die auf dem oberen Träger standen, rutschen auf die unteren (schweben sonst in der Luft)
    { const lift = beam.position.y; beam.position.y += 3; beam.updateMatrixWorld(true); welt.tassenNachrutschen(2.1, 5.0, 2.9, 4.1); beam.position.y = lift; }
    // beide drehen sich Richtung Tor (−x) und nehmen den Träger auf die rechte Schulter; wer nicht ganz hingekommen ist
    // (umgelaufen, Zeit um), steht jetzt genau an seinem Platz – sonst hängt der Träger schief durch die Wand
    dennis.halt?.(); torben.halt();
    dennis.platziere(2.45, 0, 2.72, -Math.PI / 2);
    torben.wurzel.position.set(4.45, 0, 2.72);
    torben.wurzel.rotation.y = -Math.PI / 2;
    await warte(300);
    const traegerY = 1.44, seitlich = 0.2; // rechts = +z, wenn man nach −x schaut
    const z0 = (dennis.position.z + torben.position.z) / 2;
    const p0 = beam.position.clone();
    for (let k = 0; k <= 20; k++) { const t = k / 20; beam.position.set(p0.x + (3.45 - p0.x) * t, p0.y + (traegerY - p0.y) * t * (2 - t), p0.z + (z0 + seitlich - p0.z) * t); beam.rotation.set(0, 0, 0); await warte(20); }
    klonk(0.4);
    // rechte Hand oben auf dem Träger über der Schulter (Arm wird passend gestellt)
    const greifen = (fig, arme) => {
      fig.wurzel.updateMatrixWorld(true);
      const p = fig.position;
      const r = armAnpassen(arme.rechts, new THREE.Vector3(p.x + 0.05, traegerY + 0.06, z0 + seitlich + 0.02));
      // linker Arm hängt leicht abgespreizt zum Ausbalancieren (schwer!)
      return { rs: r.s, re: r.e, ls: [0.1, 0, -0.38], le: [-0.35, 0, 0] };
    };
    const tPose = greifen(torben, torben._test);
    const dPose = greifen(dennis, dennis._test);
    dennis.armPose(dPose);
    const tArme = torben._test;
    const torbenHalten = () => { tArme.rechts.schulter.rotation.set(...tPose.rs); tArme.rechts.ellbogen.rotation.set(...tPose.re); tArme.links.schulter.rotation.set(...tPose.ls); tArme.links.ellbogen.rotation.set(...tPose.le); };
    torbenHalten();
    let tragen = true;
    // Träger liegt beiden auf der Schulter; schwer: beide neigen sich etwas weg, er wippt bei jedem Schritt
    const folgen = async () => {
      while (tragen) {
        const a = dennis.position, b = torben.position;
        // Träger (2,4 m) bleibt ganz im Raum, auch wenn einer der beiden hängen bleibt
        const mx = Math.max(RAUM_X0 + 1.3, Math.min(RAUM_X1 - 1.3, (a.x + b.x) / 2));
        beam.position.set(mx, traegerY + Math.sin(performance.now() / 160) * 0.015, z0 + seitlich);
        beam.rotation.set(0, 0, 0);
        dennis.wurzel.rotation.z = -0.07; torben.wurzel.rotation.z = -0.07;
        torbenHalten();
        await warte(16);
      }
      dennis.wurzel.rotation.z = 0; torben.wurzel.rotation.z = 0;
    };
    folgen();
    // ein paar Meter Richtung Tor, dann lässt Dennis los
    const d1 = dennis.gehZu(0.6, 2.72, 0.7), t1 = torben.gehZu(2.6, 2.72, 0.7);
    await warte(2600);
    dennis.halt?.(); torben.halt();
    dennis.platziere(dennis.position.x, 0, dennis.position.z, -Math.PI / 2);
    void d1; void t1;
    await dennisSagt(sag(DENNIS.traegerUnfall.loslassen), true, { prio: 2, minMs: 1500 });
    tragen = false;
    dennis.armPose(null);
    torben.leiterHalten(false);
    // Dennis' Ende knallt runter, dann rutscht der ganze Träger auf Torbens Hand
    const a = dennis.position.clone(), b = torben.position.clone();
    const start = beam.position.clone(), r0 = beam.rotation.y;
    // Ende liegt am Schluss genau bei Torben (auf seiner Hand), das andere Ende Richtung Dennis
    const rx = a.x - b.x, rz = a.z - b.z, rl = Math.hypot(rx, rz) || 1;
    const ziel = new THREE.Vector3(b.x + (rx / rl) * 1.05, 0.1, b.z + (rz / rl) * 1.05 + 0.25);
    for (let k = 0; k <= 24; k++) {
      const t = k / 24;
      // erst kippt Dennis' Ende runter, dann rutscht alles auf den Boden
      beam.position.set(start.x + (ziel.x - start.x) * t, 0.78 + (0.1 - 0.78) * t * t, start.z + (ziel.z - start.z) * t);
      beam.rotation.set(0, r0, Math.sin(t * Math.PI) * 0.35 * (a.x < b.x ? 1 : -1));
      await warte(16);
    }
    beam.rotation.set(0, r0, 0);
    klonk(0.9); setTimeout(() => klonk(0.6), 120);
    ui.torbenSagt(sag(TORBEN.aua), 4000);
    // Torben fällt nach hinten um, die rechte Hand bleibt unter dem Trägerende
    torbenLiegt(true, b.x + 0.05, b.z - 0.1, 0);
    TU.zustand = 'liegt';
    TU.seit = sekundenSeitStart();
    TU.liegt = { x: torben.wurzel.position.x, y: torben.wurzel.position.y, z: torben.wurzel.position.z };
    z.beschaeftigt = false; z.spielerFrei = false;
    z.dennisRaeumt = true; // Dennis ist mit Panik beschäftigt: keine Tassen, Flaschen, Gurte nebenbei
    ui.hinweis('Torben liegt am Boden! Schnell den Erste-Hilfe-Kasten holen (rechte Wand) und Torben verarzten.', 6000);
    dennisPanik();
  }
  async function dennisPanik() {
    const PUNKTE = [[-2, 0], [1, 1.2], [2.5, -1], [-1, -1.5], [0, 2], [3, 1.4], [-3, 1.6], [1.8, 0.2]];
    let n = 0;
    while (TU.zustand === 'liegt' && !z.vorbei) {
      const [x, zz] = PUNKTE[Math.floor(Math.random() * PUNKTE.length)];
      if (n++ % 2 === 0) dennisSagt(sag(DENNIS.traegerUnfall.panik), true, { prio: 1 });
      dennis.stimmung('wut');
      await Promise.race([dennis.gehZu(x, zz, 3.4), warte(3500)]);
    }
  }
  // liegt Torben wirklich verletzt am Boden (in der Werkstatt, auf dem Rücken)?
  const torbenLiegtDa = () => TU.zustand === 'liegt' && torben.wurzel.visible && torben.wurzel.parent === TU_SZENE()
    && torben.wurzel.rotation.x < -1.2 && bereich(torben.position.x, torben.position.z) === 'werkstatt';
  async function torbenVerarzten(durchDennis = false) {
    if (TU.zustand !== 'liegt') return;
    if (!torbenLiegtDa()) {
      // sollte nicht vorkommen: Torben ist woanders (z. B. von einer anderen Aktion bewegt). Zurück an seinen Platz legen.
      if (TU.liegt) { torben.halt?.(); if (torben.wurzel.parent !== TU_SZENE()) TU_SZENE().attach(torben.wurzel); torben.sichtbar(true); torbenLiegt(true, TU.liegt.x, TU.liegt.z, 0, TU.liegt.y); }
      if (!torbenLiegtDa()) return;
    }
    TU.zustand = 'verarztet';
    z.beschaeftigt = true;
    z.dennisRaeumt = false;
    if (durchDennis) {
      // schläft oder sitzt Dennis (Mittagspause), wacht er erst auf; auf dem Klo: warten, bis er raus ist
      z.spielerFrei = true;
      if (dennis.modus === 'schlafen' || dennis.modus === 'sitzen') {
        mittagGeweckt = true; z.mittag = 'erledigt'; welt.objekte.brotdose.visible = true;
        dennis.aufstehen(welt.SOFA.x, welt.SOFA.vorneZ);
        await warte(800);
      }
      for (let i = 0; i < 120 && (z.aufKlo || !dennis.wurzel.visible); i++) await warte(500);
      zuSpaet('Dennis verarztet Torben selbst', 10);
      await Promise.race([dennis.gehZu(torben.position.x - 0.6, torben.position.z, 1.6), warte(8000)]);
      await warte(3500);
      torbenVerbandAn();
      aerger(10);
      dennisSagt(sag(DENNIS.traegerUnfall.selbst), true, { prio: 2 });
    } else {
      steuerung.sperre(true);
      const e = await fingerSpiel();
      steuerung.sperre(false);
      if (!e || e.abgebrochen) { TU.zustand = 'liegt'; z.beschaeftigt = false; z.spielerFrei = false; z.dennisRaeumt = true; dennisPanik(); return; }
      const box = hand.weg();
      if (box) welt.zurueckAnDieWand(box);
      handleisteZeigen();
      torbenVerbandAn();
      z.wut = Math.max(0, z.wut - (e.locker ? 6 : 12));
      aktualisieren();
      jingle(true);
      dennis.stimmung('froh');
      dennisSagt(sag(DENNIS.traegerUnfall.erleichtert), false, { prio: 2 });
    }
    ui.torbenSagt(sag(TORBEN.danke), 3500);
    // der verletzte Torben hat Vorrang: sitzt Waldo auf dem Sofa, steht er auf und geht
    waldoMachtSofaFrei();
    // Träger liegt jetzt halt da, wo er hingefallen ist; Torben steht auf und legt sich aufs Sofa
    const p = torben.position.clone();
    torbenLiegt(false, p.x, p.z, -Math.PI / 2);
    z.beschaeftigt = false; z.spielerFrei = false;
    dennis.heim();
    await Promise.race([torben.gehZu(-3.2, 2.6, 0.8), warte(15000)]);
    // Kopf auf dem Polster an der linken Lehne, Füße hängen über die rechte Armlehne (Torben ist länger als die Sitzfläche)
    torbenLiegt(true, -2.12, 3.42, Math.PI / 2, 0.6);
    TU.zustand = 'sofa';
    await warte(70000);
    torbenLiegt(false, -3.2, 2.6, Math.PI);
    ui.torbenSagt(sag(TORBEN.verband), 4000);
    TU.zustand = 'fertig';
    torben.posenSperre(false); // Spaghetti wieder in der Hand
    const tb = fahrten.zustand.torben;
    tb.da = true; tb.unterwegs = false; tb.bisWeg = sekundenSeitStart() + 30;
  }
  // Sofa in der Werkstatt: gehört dem verletzten Torben, solange er verarztet wird und dort liegt
  const torbenBrauchtSofa = () => TU.zustand === 'verarztet' || TU.zustand === 'sofa';
  async function waldoMachtSofaFrei() {
    for (let i = 0; i < 20 && wz.beschaeftigt; i++) await warte(500);
    if (wz.ort === 'sofa' && waldoDa()) await waldoGeht();
  }
  // nur Testmenü: Torben liegt sofort verletzt am Boden (ohne Tragen); Frist sofort vorbei (Dennis hilft selbst)
  function torbenLiegtTest() {
    if (TU.zustand && TU.zustand !== 'fertig') return;
    const tb = fahrten.zustand.torben;
    if (torben.wurzel.parent !== TU_SZENE()) TU_SZENE().attach(torben.wurzel);
    torben.sichtbar(true); torben.posenSperre(true); torben.sitzen(null);
    tb.da = true; tb.unterwegs = true;
    torbenLiegt(true, 2.6, 2.6, 0);
    TU.zustand = 'liegt'; TU.seit = sekundenSeitStart();
    TU.liegt = { x: torben.wurzel.position.x, y: torben.wurzel.position.y, z: torben.wurzel.position.z };
    z.dennisRaeumt = true;
    dennisPanik();
  }
  function torbenFristVorbei() { if (TU.zustand === 'liegt') TU.seit = sekundenSeitStart() - TORBEN_FRIST - 1; }
  const tuAktiv = () => ['laeuft', 'liegt', 'verarztet', 'sofa'].includes(TU.zustand);
  function torbenUnfallUpdate() {
    const t = sekundenSeitStart();
    // solange der Unfall läuft, gehört Torben dem Unfall (kein Wegfahren, Werfen, Weggehen über fahrten.js)
    if (tuAktiv()) fahrten.zustand.torben.unterwegs = true;
    if (TU.zustand === 'liegt' && TU.liegt && !torbenLiegtDa() && !z.vorbei) { torben.halt?.(); if (torben.wurzel.parent !== TU_SZENE()) TU_SZENE().attach(torben.wurzel); torben.sichtbar(true); torbenLiegt(true, TU.liegt.x, TU.liegt.z, 0, TU.liegt.y); }
    if (TU.zustand === 'liegt' && t - TU.seit > TORBEN_FRIST) { torbenVerarzten(true); return; }
    if (TU.zustand || t < TU.ab || z.vorbei) return;
    const tb = fahrten.zustand.torben, p = kamera.position;
    if (bereich(p.x, p.z) !== 'werkstatt' || tb.unterwegs || fahrten.faehrt || fahrten.zustand.npc) return;
    if (z.beschaeftigt || z.motorhaube || !ruhig() || buehneBelegt() || dennis.modus !== 'normal' || !dennis.istDaheim() || z.aufKlo || z.mittag === 'gerade' || z.hula || z.dennisFegt || z.dennisLoescht || z.dennisRaeumt) return;
    torbenUnfall();
  }

  // ---------- Verstopftes Klo: Pömpel oben aus dem Regal holen ----------
  async function kloVerstopft() {
    z.verstopft = 'ja';
    z.verstopftSeit = sekundenSeitStart();
    welt.kloVerstopft(true);
    ui.warnung('klo', true);
    ui.hinweis('Das Klo ist verstopft! Den Pömpel oben aus dem Regal holen und im Bad aufs Klo klicken.', 4500);
    dennis.stimmung('skeptisch');
    await dennisSagt(sag(DENNIS.verstopft.hilfe), true, { prio: 1, minMs: 5000 });
    dennis.heim();
  }
  function verstopfungWeg() {
    z.verstopft = 'erledigt';
    welt.kloVerstopft(false);
    ui.warnung('klo', false);
  }
  async function poempeln() {
    if (z.verstopft !== 'ja') { ui.hinweis('Das Klo läuft. Nichts zu pömpeln.'); return; }
    z.beschaeftigt = true;
    steuerung.sperre(true);
    const e = await poempelSpiel();
    steuerung.sperre(false);
    z.beschaeftigt = false;
    if (!e || e.abgebrochen || z.verstopft !== 'ja') return;
    verstopfungWeg(); // gespült wird im Minispiel selbst (Spülkasten oben links, Aufnahme vom Betreiber)
    z.wut = Math.max(0, z.wut - 10);
    aktualisieren();
    jingle(true);
    dennis.stimmung('froh');
    // zu hektisch gepömpelt: es hat gespritzt, Dennis ekelt sich (aber das Klo läuft)
    if (e.spritzer > 2 && dennisSiehts()) { z.wut = Math.min(100, z.wut + 3); aktualisieren(); dennisSagt(sag(DENNIS.verstopft.gespritzt), true, { prio: 1 }); }
    else dennisSagt(sag(DENNIS.verstopft.danke), false, { prio: 1, minMs: 4000 });
  }
  async function dennisPoempelt() {
    z.verstopft = 'dennis';
    zuSpaet('Dennis hat das Klo selbst frei gemacht');
    if (!dennis.wurzel.visible) { dennis.springZu(welt.KLO.x, welt.KLO.z); dennis.sichtbar(true); }
    dennisSagt(sag(DENNIS.verstopft.selbst), true, { prio: 1 });
    await Promise.race([dennis.gehZu(welt.KLO.x, welt.KLO.z, 3.2), warte(6000)]);
    await Promise.race([dennis.gehZu(welt.KLO_DRIN.x, welt.KLO_DRIN.z, 2.4), warte(2500)]);
    dennis.sichtbar(false);
    await warte(4000);
    verstopfungWeg();
    spuelTon(0.6);
    dennis.springZu(welt.KLO_DRIN.x, welt.KLO_DRIN.z);
    dennis.sichtbar(true);
    await wutPlus({ wut: 8, name: 'Verstopftes Klo Dennis überlassen' });
    dennisSagt(sag(DENNIS.verstopft.sauer), true, { prio: 1 });
    await Promise.race([dennis.gehZu(welt.KLO.x, welt.KLO.z, 2.4), warte(2500)]);
    dennis.heim();
  }
  function haendeWaschen() {
    const ton = dauerTon('wasser', 0.5);
    setTimeout(() => ton.stopp(), 1500);
    ui.hinweis('Hände gewaschen. Dennis wäre stolz.');
  }
  async function kloSpuelen() {
    await spuelTon(0.8);
  }


  // ---------- Kommen und Gehen draußen: sichtbar über den Hof, hinter die Werkstatt, den Feldweg runter oder auf Dennis' Terrasse ----------
  const DRAUSSEN = {
    tuerInnen: { x: -0.35, z: 3.2 }, tuerAussen: { x: -0.35, z: 5.0 },
    wege: {
      // hinten: um die Werkstatt herum und hinten über die Wiese weg (Küche im Wohnhaus dahinter)
      hinten: [{ x: 0.2, z: 7.4 }, { x: 4.6, z: 7.7 }, { x: 7.6, z: 4.6 }, { x: 8.6, z: -1.0 }, { x: 8.2, z: -6.2 }, { x: 4.0, z: -9.5 }, { x: 2.0, z: -16 }],
      feldweg: [{ x: 2.0, z: 10.0 }, ...FELDWEG.slice(0, 8)],
      terrasse: [{ x: -6.2, z: 6.3 }, { x: -10.6, z: 11.0 }, { x: -14.4, z: 10.7 }, { x: -14.42, z: 9.25 }],
    },
    // Dennis' Sofa auf der Wohnwagen-Terrasse (Blick nach +z)
    sofa: { x: -14.42, z: 8.95, hoehe: 0.63, boden: 0.18 }, // boden = Holzterrasse
  };
  // Läuft die Wegpunkte ab. Frist je Punkt nach der echten Weglänge (vorher fest 15 s: bei langen Wegen brach es ab und die
  // Figur verschwand danach mitten in der Werkstatt). Hängt sie trotzdem fest, springt sie zum Punkt und läuft weiter.
  // false nur, wenn ein anderer Befehl das Laufen abgebrochen hat.
  async function lauf(figur, punkte, tempo = 1.1) {
    for (const p of punkte) {
      const pos = figur.wurzel.position;
      let l = 0, q = pos;
      for (const w of wegNach(pos, p)) { l += Math.hypot(w.x - q.x, w.z - q.z); q = w; }
      const frist = 6000 + (l / Math.max(0.3, tempo)) * 2000;
      const ok = await Promise.race([figur.gehZu(p.x, p.z, tempo), warte(frist).then(() => 'zeit')]);
      if (ok === 'zeit') { figur.halt?.(); figur.wurzel.position.set(p.x, figur.wurzel.position.y, p.z); continue; }
      if (!ok) return false;
    }
    return true;
  }
  function sitzt(figur, an) {
    if (figur === waldo) waldo.haltung(an ? 'sitzen' : 'handy', DRAUSSEN.sofa.hoehe, DRAUSSEN.sofa.boden);
    else figur.sitzen(an ? DRAUSSEN.sofa.hoehe : null);
  }
  // von irgendwo draußen rein in die Werkstatt
  async function reinkommen(figur, von, tempo = 1.1) {
    if (von === 'terrasse') {
      sitzt(figur, false);
      await lauf(figur, [...DRAUSSEN.wege.terrasse].reverse().slice(1), tempo);
    } else {
      const weg = [...DRAUSSEN.wege[von]].reverse();
      figur.wurzel.position.set(weg[0].x, 0, weg[0].z);
      figur.sichtbar(true);
      await lauf(figur, weg.slice(1), tempo);
    }
    await lauf(figur, [DRAUSSEN.tuerAussen, DRAUSSEN.tuerInnen], tempo);
  }
  // raus und irgendwohin; auf der Terrasse setzt man sich und chillt, sonst ist man irgendwann weg
  async function rausgehen(figur, wohin, tempo = 1.1) {
    const ziele = [DRAUSSEN.tuerInnen, DRAUSSEN.tuerAussen, ...DRAUSSEN.wege[wohin]];
    if (!(await lauf(figur, ziele, tempo))) {
      // unterbrochen: nie drinnen verschwinden, erst ganz raus
      const p = figur.wurzel.position;
      if (bereich(p.x, p.z) !== 'draussen') await lauf(figur, ziele, tempo);
    }
    if (wohin === 'terrasse') {
      const S = DRAUSSEN.sofa;
      await Promise.race([figur.gehZu(S.x, S.z, 0.8), warte(5000)]);
      figur.wurzel.rotation.y = 0;
      sitzt(figur, true);
    } else figur.sichtbar(false);
  }
  const zufallsZiel = () => ['hinten', 'feldweg', 'terrasse'][Math.floor(Math.random() * 3)];

  // ---------- F3: David (Zimmerer) mit Hund Coco ----------
  // Kommt ab und zu vorbei (manchmal mit Coco), nimmt die Rohrzange von der Wand und hängt sie zurück, prüft den Feuerlöscher
  // (TÜV abgelaufen), fragt Dennis nach dem Wochenende (Tischgestell), raucht mit Jonny eine selbstgedrehte, geht mit Coco Gassi.
  const dv = { da: false, beschaeftigt: false, mitCoco: false, naechsterBesuch: 260 + Math.random() * 200, bisWeg: 0, naechsteAktion: 0, tischGefragt: 0, gassiAb: 0 };
  const david = kumpels.alle.david;
  const coco = kumpels.coco;
  // hinlaufen; kommt er (langsames Gerät, verlaufen) nicht an, steht er danach direkt dort
  async function davidHin(x, zz, tempo = 1.1) {
    await Promise.race([david.gehZu(x, zz, tempo), warte(12000)]);
    if (Math.hypot(david.wurzel.position.x - x, david.wurzel.position.z - zz) > 0.4) { david.halt?.(); const q = freierPunkt({ x, z: zz }); david.wurzel.position.set(q.x, 0, q.z); } // nie in ein Möbel/die Tonne setzen
  }
  const davidFrei = () => dv.da && !dv.beschaeftigt && !(sd.id === 'david' && (sd.kumpelDa || sd.unterwegs));
  async function davidKommt(mitCoco = Math.random() < 0.5) {
    if (dv.da || (sd.id === 'david' && sd.kumpelDa)) return false;
    dv.da = true; dv.beschaeftigt = true; dv.mitCoco = mitCoco;
    david.halt?.();
    const von = Math.random() < 0.5 ? 'hinten' : 'feldweg';
    if (mitCoco) { const w = [...DRAUSSEN.wege[von]].reverse()[0]; coco.wurzel.position.set(w.x + 0.6, 0, w.z + 0.4); coco.sichtbar(true); }
    await reinkommen(david, von);
    await davidHin(-1.6, 1.4);
    david.dreheZu(kamera.position);
    ui.davidSagt(sag(mitCoco ? DAVID.hallo : DAVID.halloOhneHund));
    const t = sekundenSeitStart();
    dv.bisWeg = t + 150 + Math.random() * 90;
    dv.naechsteAktion = t + 12 + Math.random() * 10;
    dv.gassiAb = mitCoco ? t + 60 + Math.random() * 40 : Infinity;
    dv.beschaeftigt = false;
    return true;
  }
  async function davidGeht() {
    if (!dv.da) return;
    dv.beschaeftigt = true;
    if (david.hatRohrzange) await davidZangeZurueck();
    ui.davidSagt(sag(DAVID.tschuess));
    await rausgehen(david, Math.random() < 0.5 ? 'hinten' : 'feldweg');
    david.rauchen(false);
    coco.sichtbar(false);
    dv.da = false; dv.beschaeftigt = false; dv.mitCoco = false;
    dv.naechsterBesuch = sekundenSeitStart() + 300 + Math.random() * 240;
  }
  // mit Coco Gassi: beide raus, nach einer Weile wieder rein
  async function davidGassi() {
    if (!davidFrei() || !dv.mitCoco) return false;
    dv.beschaeftigt = true;
    ui.davidSagt(sag(DAVID.gassi));
    await lauf(david, [DRAUSSEN.tuerInnen, DRAUSSEN.tuerAussen, { x: 2.5, z: 9.5 }, { x: 6.5, z: 12 }], 1.0);
    await warte(25000);
    await lauf(david, [{ x: 2.5, z: 9.5 }, DRAUSSEN.tuerAussen, DRAUSSEN.tuerInnen, { x: -1.6, z: 1.4 }], 1.0);
    ui.davidSagt(sag(DAVID.zurueck));
    dv.gassiAb = Infinity;
    dv.beschaeftigt = false;
    return true;
  }
  // Rohrzange von der Wand nehmen, begutachten, ein Stück herumtragen und wieder zurückhängen (nur eine Sache in der Hand)
  const ZANGE_PLATZ = { x: 1.32, z: -3.35 };
  async function davidRohrzange() {
    const zange = welt.objekte.rohrzange;
    // nur wenn sie an der Wand hängt (nicht beim Spieler, nicht woanders) und er nichts anderes in der Hand hat
    if (!davidFrei() || david.hatRohrzange || !zange.parent || zange.position.distanceTo(zange.userData.wand.pos) > 0.05) return false;
    dv.beschaeftigt = true;
    await davidHin(ZANGE_PLATZ.x, ZANGE_PLATZ.z);
    david.wurzel.rotation.y = Math.PI;
    await david.zangeWand();
    // noch da? (Spieler könnte sie inzwischen genommen haben)
    if (zange.parent && hand.item?.obj !== zange) { zange.visible = false; david.rohrzange(true); ui.davidSagt(sag(DAVID.zange), 3500); }
    else { dv.beschaeftigt = false; return false; }
    await david.zangeAnsehen(2600);
    await davidHin(0.2, -1.5, 1.0);
    await warte(4000);
    await davidZangeZurueck();
    dv.beschaeftigt = false;
    return true;
  }
  async function davidZangeZurueck() {
    if (!david.hatRohrzange) return;
    await davidHin(ZANGE_PLATZ.x, ZANGE_PLATZ.z);
    david.wurzel.rotation.y = Math.PI;
    await david.zangeWand();
    david.rohrzange(false);
    const zange = welt.objekte.rohrzange;
    zange.position.copy(zange.userData.wand.pos); zange.rotation.copy(zange.userData.wand.rot); zange.visible = true;
    ui.davidSagt(sag(DAVID.zangeZurueck), 3000);
  }
  // Feuerlöscher prüfen: hinbeugen, Schild ansehen, meckern; Dennis wiegelt ab
  async function davidLoescher() {
    if (!davidFrei() || z.feuer === 'brennt' || hand.item?.id === 'feuerloescher') return false;
    dv.beschaeftigt = true;
    const L = welt.objekte.feuerloescher.position;
    await davidHin(L.x - 0.65, L.z);
    david.dreheZu(L);
    await david.loescherPruefen(3200);
    ui.davidSagt(sag(DAVID.tuev), 5000);
    if (dennisSiehts()) setTimeout(() => dennisSagt(sag(DENNIS.davidTuev), false, { prio: 0 }), 3000);
    await warte(1500);
    dv.beschaeftigt = false;
    return true;
  }
  // fragt Dennis nach dem Wochenende (Tischgestell): Dennis wird ein kleines bisschen sauer
  async function davidTischgestell() {
    if (!davidFrei() || !dennis.wurzel.visible || dennis.modus !== 'normal') return false;
    dv.beschaeftigt = true;
    await davidHin(dennis.position.x + 0.9, dennis.position.z + 0.4);
    david.dreheZu(dennis.position);
    ui.davidSagt(sag(DAVID.tisch), 5000);
    await warte(3000);
    aerger(1 + Math.round(Math.random()));
    await dennisSagt(sag(DENNIS.davidTisch), true, { prio: 1 });
    dv.tischGefragt++;
    dv.beschaeftigt = false;
    return true;
  }
  // raucht mit Jonny eine selbstgedrehte (Jonas hat noch keine eigene Figur: nur mit Jonny)
  async function davidRauchtMitJonny() {
    if (!davidFrei() || !jz.da || jz.beschaeftigt || !jonny.wurzel.visible) return false;
    dv.beschaeftigt = true; jz.beschaeftigt = true;
    ui.davidSagt(sag(DAVID.rauchen), 3500);
    // beide zur Tor-Ecke (dort raucht Jonny sonst auch)
    await Promise.all([davidHin(0.0, 2.7), Promise.race([jonny.gehZu(0.6, 3.15, 1.1), warte(12000)])]);
    david.dreheZu(jonny.position); jonny.dreheZu(david.position);
    await david.drehen();
    david.rauchen(true); jonny.rauchen(true); z.jonnyRaucht = true;
    await warte(18000);
    david.rauchen(false); jonny.rauchen(false); z.jonnyRaucht = false;
    jz.beschaeftigt = false;
    jonny.heim?.();
    dv.beschaeftigt = false;
    return true;
  }
  function davidUpdate() {
    const t = sekundenSeitStart();
    if (z.vorbei) return;
    if (!dv.da) { if (t > dv.naechsterBesuch && ruhigeLage() && !(sd.id === 'david' && sd.kumpelDa)) davidKommt(); return; }
    if (!davidFrei()) return;
    if (t > dv.bisWeg) { davidGeht(); return; }
    if (t > dv.gassiAb) { davidGassi(); return; }
    if (t < dv.naechsteAktion || z.motorhaube) return;
    dv.naechsteAktion = t + 30 + Math.random() * 30;
    const wahl = [davidRohrzange, davidLoescher, davidRauchtMitJonny];
    if (dv.tischGefragt < 2) wahl.push(davidTischgestell);
    wahl[Math.floor(Math.random() * wahl.length)]();
  }

  // ---------- Jonny: Bier, Kitzeln, Leiter abholen, Störenfried, Sodbrennen ----------
  // Jonny ist am Anfang noch nicht da, er kommt erst nach ein, zwei Minuten (beim ersten Besuch ohne Bier)
  const jz = { da: false, ersterBesuch: true, beschaeftigt: false, biere: 0, naechstesBier: 70 + Math.random() * 50, naechstesKitzeln: 110 + Math.random() * 80,
    leiterAb: 170 + Math.random() * 90, leiter: 'nie', naechstesStoeren: 90 + Math.random() * 60, stoertSeit: -1,
    // ab und zu ist Jonny draußen (Camper, Kiosk); Waldo kommt meist nur, wenn Jonny weg ist
    draussen: true, naechstesRaus: 100 + Math.random() * 80, zurueckAb: 50 + Math.random() * 50 };
  jonny.sichtbar(false);
  welt.tassenVerteilen(7);
  // Spüldienst: wechselt je Spiel (Zettel über dem Kühlschrank). Wer dran ist, nimmt auf Bitte alle Tassen vom Kühlschrank
  // mit in die Küche, dann ist wieder Platz. Jonas, David und Joel kommen dafür ab und zu kurz vorbei.
  const SPUELDIENST = { jonas: 'Jonas', david: 'David', waldo: 'Waldo', joel: 'Joel', jonny: 'Jonny' };
  const sd = { id: Object.keys(SPUELDIENST)[Math.floor(Math.random() * 5)], unterwegs: false, kumpelDa: false, kumpelAb: 90 + Math.random() * 60, tasseNeuAb: 50 + Math.random() * 40 };
  welt.setzeSpueldienst(SPUELDIENST[sd.id]);
  // Dennis ärgert sich über Jonny: Wut steigt etwas, ist aber kein Fehler des Spielers (höchstens bis 99);
  // Ausraster-Videos gibt es nur, wenn der Spieler selbst etwas ausgelöst hat (fehler/wutPlus)
  function aerger(n) {
    z.wut = Math.min(99, z.wut + n);
    z.wutMax = Math.max(z.wutMax, z.wut);
    ui.wutZeigen(z.wut, stimmungAusWut());
    ui.wutWackeln();
  }
  // Wird es ihm zu viel (Wut ab 50, gerade Ärger dazugekommen), rastet er aus (Video). Nicht, wenn er sich gerade beruhigt
  // (Wut in den letzten ~30 s gesunken), und höchstens alle 75 s.
  function vielleichtAusraster() {
    const t = sekundenSeitStart();
    if (z.vorbei || z.wut < 50 || z.wut >= 100 || t - (z.letzterAusraster ?? -999) < 75) return;
    const frueher = (z.wutVerlauf || []).find((v) => t - v.t >= 25 && t - v.t <= 40);
    if (frueher && z.wut < frueher.wut) return;
    if (z.beschaeftigt || buehneBelegt() || !hatClip('ausraster') || dennis.modus === 'schlafen' || z.aufKlo) return;
    z.letzterAusraster = t;
    nebenbeiStoppen();
    dennis.stimmung('wut');
    auftritt({ schluessel: ['ausraster'], text: sag(DENNIS.zuViel), stufe: 'voll', stimmung: 'wut', seite: true }).then(() => {
      if (!z.vorbei) dennis.stimmung(stimmungAusWut() === 'wut' ? 'sauer' : 'ruhig');
    });
  }
  // ---------- Paket 7.1: Werkzeug von der Wand liegen lassen ----------
  // Werkzeug mit festem Platz (Zurückhängen gibt es schon): liegt es woanders herum (nicht in der Hand, nicht an seinem
  // Platz) und wird gerade nicht gebraucht, meckert Dennis nach 25 s, wenn er es sieht (wie beim Dreck: leichter Fehler,
  // etwas Wut). Danach erst wieder, wenn es zwischendurch aufgeräumt war.
  const WERKZEUG_FRIST = 25;
  const WANDWERKZEUG = [
    ['rohrzange', 'Rohrzange', () => z.leck === 'spritzt'],
    ['besen', 'Besen', () => !!welt.dreck || jz.leiter === 'wartet'],
    ['poempel', 'Pömpel', () => z.verstopft === 'ja'],
    ['feuerloescher', 'Feuerlöscher', () => z.feuer === 'brennt'],
    ['ersteHilfe', 'Erste-Hilfe-Kasten', () => TU.zustand === 'liegt'],
    ['helm', 'Schweißhelm', () => z.ort === 'schweiss' || z.ort === 'werkbank'],
  ];
  const werkzeugLiegt = {}; // id -> { seit, gemeckert }
  function werkzeugFrist(t) {
    for (const [id, name, gebraucht] of WANDWERKZEUG) {
      const o = welt.objekte[id];
      if (!o?.userData.wand) continue;
      const amPlatz = o.parent && o.position.distanceTo(o.userData.wand.pos) < 0.08;
      const inHand = hand.item?.obj === o;
      const weg = !o.parent || !o.visible; // z. B. angezogen (Helm auf) oder bei David
      if (amPlatz || inHand || weg || gebraucht()) { delete werkzeugLiegt[id]; continue; }
      const w = (werkzeugLiegt[id] ||= { seit: t, gemeckert: false });
      if (w.gemeckert || t - w.seit < WERKZEUG_FRIST) continue;
      if (z.beschaeftigt || buehneBelegt() || !dennisSiehts() || !ruhig()) continue;
      w.gemeckert = true;
      wutPlus({ wut: 4, name: `${name} nicht zurückgehängt` });
      dennisSagt(sag(DENNIS.werkzeugLiegt), true, { prio: 1 });
    }
  }

  // Paket 10: während der Motorhaube laufen keine Fristen weiter (Uhren stehen, danach geht es dort weiter, wo es war)
  let einfrierZuletzt = null;
  function fristenEinfrieren() {
    // nach Spieluhr (nicht nach Bild-Takt, der ist bei ruckeligen Bildern gedeckelt)
    const t = sekundenSeitStart(), dt = einfrierZuletzt == null ? 0 : t - einfrierZuletzt;
    einfrierZuletzt = z.motorhaube ? t : null;
    if (!z.motorhaube || !(dt > 0)) return;
    for (const k of ['kuehlOffenSeit', 'gurteSeit', 'tassenSeit', 'flaschenSeit', 'huefteSeit', 'waescheFertigSeit', 'verstopftSeit', 'dreckSeit']) if (z[k] != null) z[k] += dt;
    if (TU.zustand === 'liegt' && TU.seit != null) TU.seit += dt;
    for (const w of Object.values(werkzeugLiegt)) w.seit += dt;
  }

  // ---------- Paket 7.3: Trödeln macht Dennis ungeduldig ----------
  // Leerlauf = keine Aktion (Klick auf etwas, Hand-Aktion, Minispiel) und gerade keine offene Aufgabe mit Frist.
  // Gezählt wird nur, solange Dennis einen sieht (dennisSiehts); außer Sichtweite pausiert der Zähler (geht nicht zurück).
  // Nach 60 s gezählter Leerlauf steigt die Wut alle 30 s um 2 (nie über 99, also nie Rausschmiss), jedes zweite Mal mahnt er.
  const TROEDEL_START = 60, TROEDEL_TAKT = 30;
  let troedelNaechst = TROEDEL_START, troedelMal = 0, troedelZuletzt = null;
  function aktiv() { z.troedelZeit = 0; troedelNaechst = TROEDEL_START; }
  function troedelUpdate(t, offeneAufgaben) {
    const dt = troedelZuletzt == null ? 0 : Math.min(1, t - troedelZuletzt);
    troedelZuletzt = t;
    z.troedelZeit ??= 0;
    // läuft etwas (Ereignis, Dennis weg/schläft, Pause), zählt es nicht als Trödeln
    const pause = offeneAufgaben > 0 || z.beschaeftigt || z.motorhaube || z.aufKlo || z.mittag === 'gerade' || dennis.modus === 'schlafen' || !dennis.wurzel.visible || fahrten.faehrt;
    if (pause) { aktiv(); return; }
    if (!dennisSiehts()) return; // außer Sichtweite: Zähler pausiert
    z.troedelZeit += dt;
    if (z.troedelZeit < troedelNaechst) return;
    troedelNaechst = z.troedelZeit + TROEDEL_TAKT;
    aerger(2);
    troedelMal++;
    // jedes zweite Mal mahnen; spricht Dennis gerade, wird die Mahnung beim nächsten Mal nachgeholt
    if (troedelMal % 2 === 1 || z.troedelVerpasst) {
      if (ruhig() && !buehneBelegt()) { z.troedelVerpasst = false; dennisSagt(sag(DENNIS.troedeln), true, { prio: 0 }); } else z.troedelVerpasst = true;
    }
  }

  // ---------- Paket 7.2: Kühlschrank offen (Jonny) ----------
  const KUEHL_FRIST = 30;
  function kuehlschrankOffen() {
    welt.kuehlschrank(true);
    if (z.kuehlOffenSeit == null) z.kuehlOffenSeit = sekundenSeitStart();
  }
  function kuehlschrankZu() {
    welt.kuehlschrank(false);
    klonk(0.25);
    z.kuehlOffenSeit = null;
    ui.hinweis('Kühlschrank zu. Das Bier bleibt kalt.', 2200);
  }
  async function kuehlFrist() {
    if (z.kuehlOffenSeit == null || z.dennisKuehl || z.vorbei) return;
    if (sekundenSeitStart() - z.kuehlOffenSeit < KUEHL_FRIST) return;
    if (z.beschaeftigt || buehneBelegt() || !normalOderTanzt() || !dennis.istDaheim()) return;
    z.dennisKuehl = true;
    await Promise.race([dennis.gehZu(KUEHLSCHRANK_VOR.x, KUEHLSCHRANK_VOR.z, 1.4), warte(9000)]);
    if (z.kuehlOffenSeit != null) {
      welt.kuehlschrank(false);
      klonk(0.4);
      z.kuehlOffenSeit = null;
      zuSpaet('Kühlschrank zumachen', 5);
      if (!(await wutPlus({ wut: 5, name: 'Kühlschrank offen gelassen' }))) dennisSagt(sag(DENNIS.kuehlschrankSelbst), true, { prio: 1 });
    }
    z.dennisKuehl = false;
    dennis.heim();
  }
  const KUEHLSCHRANK_VOR = { x: -4.05, z: 2.42 };
  const BOX_VOR = { x: -4.05, z: 1.0 }; // vor der Soundbox (Box steht bei -4,66 | 1,0)
  async function jonnyBier(ueberredet) {
    if (!jz.da || jz.beschaeftigt) return;
    if (jz.ersterBesuch) { if (ueberredet) ui.jonnySagt(sag(JONNY.bierNochNicht)); return; }
    jz.beschaeftigt = true;
    jonny.rauchen(false); z.jonnyRaucht = false;
    ui.jonnySagt(sag(ueberredet ? JONNY.bierJa : JONNY.bierSelbst));
    await Promise.race([jonny.gehZu(KUEHLSCHRANK_VOR.x, KUEHLSCHRANK_VOR.z, 1.3), warte(9000)]);
    jonny.dreheZu(welt.objekte.kuehlschrank.position);
    welt.kuehlschrank(true);
    if (!fxEinmal('0041', 0.7)) klonk(0.2); // Paket Sounds: 0041 Kühlschrank öffnen
    await warte(900);
    jonny.bier(true);
    bierAuf();
    await warte(500);
    // Paket 7.2: Jonny lässt den Kühlschrank immer offen. Zumachen, sonst macht es Dennis (Ärger)
    kuehlschrankOffen();
    jz.biere++;
    if (dennisSiehts() && normalOderTanzt()) {
      aerger(3);
      dennisSagt(sag(DENNIS.jonnyBier), true, { prio: 1 });
    }
    // zum Trinken mal hier, mal da hinstellen
    const BIER_PLAETZE = [null, { x: 2.5, z: 2.55 }, { x: -1.0, z: 0.9 }, { x: -2.6, z: 1.4 }, { x: 3.4, z: -0.6 }, { x: -0.8, z: -1.6 }];
    const bp = BIER_PLAETZE[Math.floor(Math.random() * BIER_PLAETZE.length)];
    if (bp) { await Promise.race([jonny.gehZu(bp.x, bp.z, 1.1), warte(9000)]); jonny.dreheZu(kamera.position); }
    else await Promise.race([jonny.heim(), warte(9000)]);
    jonny.trinken(true);
    await warte(22000);
    jonny.trinken(false);
    jonny.bier(false);
    // leere Flasche bleibt irgendwo bei ihm liegen (Unordnung)
    const p = jonny.position;
    welt.leereFlasche(p.x + (Math.random() - 0.5) * 0.9, p.z - 0.3 - Math.random() * 0.4);
    if (bp) await Promise.race([jonny.heim(), warte(9000)]);
    jz.beschaeftigt = false;
    if (jz.biere >= 4) jonnySodbrennen();
  }
  async function jonnyRaus() {
    if (!jz.da || jz.beschaeftigt) return;
    jz.beschaeftigt = true;
    jonny.rauchen(false); z.jonnyRaucht = false;
    ui.jonnySagt(sag(JONNY.raus));
    jz.da = false;
    jz.draussen = true;
    jz.draussenOrt = zufallsZiel();
    await rausgehen(jonny, jz.draussenOrt);
    // auf der Terrasse raucht er eine
    if (jz.draussenOrt === 'terrasse') jonny.rauchen(true);
    jz.ersterBesuch = false;
    if (jz.naechstesBier === Infinity) jz.naechstesBier = sekundenSeitStart() + 40 + Math.random() * 40;
    jz.zurueckAb = sekundenSeitStart() + 70 + Math.random() * 60;
    jz.beschaeftigt = false;
  }
  async function jonnyRein() {
    if (jz.da || !jz.draussen || jz.beschaeftigt) return;
    jz.beschaeftigt = true;
    jz.draussen = false;
    jonny.rauchen(false);
    // beim ersten Mal kommt er den Feldweg hoch, später von dort, wo er gerade war
    await reinkommen(jonny, jz.draussenOrt || 'feldweg');
    jz.draussenOrt = null;
    jz.da = true;
    ui.jonnySagt(sag(jz.ersterBesuch ? JONNY.hallo : JONNY.zurueck));
    if (jz.ersterBesuch) jz.naechstesBier = Infinity;
    await Promise.race([jonny.heim(), warte(10000)]);
    besuchBringtTasse(jonny);
    jz.naechstesRaus = sekundenSeitStart() + 120 + Math.random() * 90;
    jz.beschaeftigt = false;
  }
  async function jonnySodbrennen() {
    if (!jz.da || jz.beschaeftigt) return;
    jz.beschaeftigt = true;
    ui.jonnySagt(sag(JONNY.sodbrennen), 5000);
    await warte(2500);
    // ganz selten pinkelt er vorher in den Ofen (egal wie weit der ist)
    if (Math.random() < 0.15 && !z.vorbei) {
      const o = new THREE.Vector3();
      welt.objekte.flasche.gruppe.getWorldPosition(o);
      await Promise.race([jonny.gehZu(o.x + 0.9, o.z + 0.5, 1.0), warte(12000)]);
      jonny.dreheZu(o);
      jonny.pinkeln(true);
      const ton = dauerTon('wasser', 0.25);
      await warte(1500);
      if (dennis.wurzel.visible) {
        aerger(10);
        dennis.stimmung('wut');
        dennisSagt(sag(DENNIS.jonnyPisst), true, { prio: 2, minMs: 4000 });
      }
      await warte(2500);
      ton.stopp();
      jonny.pinkeln(false);
      z.ofenAngepinkelt = true;
    }
    await rausgehen(jonny, 'feldweg', 1.0);
    jz.da = false;
    jz.draussen = false;
    jz.beschaeftigt = false;
    if (dennisSiehts() && !z.vorbei) dennisSagt(sag(DENNIS.jonnyWeg), false, { prio: 0 });
  }
  async function jonnyKitzelt() {
    if (!jz.da || jz.beschaeftigt) return;
    jz.beschaeftigt = true;
    // schleicht sich von hinten an; ist Dennis inzwischen weitergelaufen, hinterher (höchstens 3 Anläufe)
    const d = dennis.position;
    const nah = () => Math.hypot(jonny.position.x - d.x, jonny.position.z - d.z) < 0.85;
    for (let i = 0; i < 3 && !nah(); i++) {
      const r = dennis.wurzel.rotation.y;
      await Promise.race([jonny.gehZu(d.x - Math.sin(r) * 0.55, d.z - Math.cos(r) * 0.55, 1.4), warte(9000)]);
    }
    // gekitzelt wird nur direkt an Dennis
    if (nah() && dennis.modus === 'normal' && dennis.wurzel.visible && !z.vorbei) {
      jonny.dreheZu(dennis.position);
      jonny.kitzeln(true);
      ui.jonnySagt(sag(JONNY.kitzeln), 2500);
      await warte(1300);
      dennis.stimmung('sauer');
      aerger(4);
      await dennisSagt(sag(DENNIS.jonnyKitzeln), true, { prio: 2, ton: 'stimme/aergern-2.mp3' });
      jonny.kitzeln(false);
    }
    await Promise.race([jonny.heim(), warte(9000)]);
    dennis.stimmung('ruhig');
    jz.beschaeftigt = false;
  }
  async function jonnyLeiterHolen() {
    if (!jz.da || jz.beschaeftigt || jz.leiter !== 'nie') return;
    jz.beschaeftigt = true;
    jz.leiter = 'wartet';
    jz.leiterSeit = sekundenSeitStart();
    await Promise.race([jonny.gehZu(4.0, 0.3, 1.1), warte(10000)]);
    jonny.dreheZu(welt.objekte.leiter.position);
    ui.jonnySagt(sag(JONNY.leiterHolen), 6000);
    for (let i = 0; i < 45 && jz.leiter === 'wartet'; i++) await warte(1000);
    if (jz.leiter === 'wartet') {
      jz.leiter = 'nix';
      zuSpaet('Jonny hat keine Leiter bekommen');
      ui.jonnySagt(sag(JONNY.leiterNix));
      if (dennisSiehts()) setTimeout(() => dennisSagt(sag(DENNIS.leiter), true, { prio: 1 }), 2500);
    }
    // Leiter ist unten: Jonny trägt sie auf der Schulter raus (zum Camper), kommt später ohne wieder
    if (jz.leiter === 'weg') { await jonnyTraegtLeiterRaus(); return; }
    await Promise.race([jonny.heim(), warte(10000)]);
    jz.beschaeftigt = false;
  }
  async function jonnyTraegtLeiterRaus() {
    const L = welt.objekte.leiter;
    jonny.wurzel.add(L);
    // flach auf der rechten Schulter, längs in Gehrichtung (Leiter 1,75 m, Ursprung am Fußende; Jonny ist auf 0,95 skaliert)
    L.position.set(-0.2, 1.68, -0.9);
    L.rotation.set(Math.PI / 2, 0, 0, 'XYZ');
    L.scale.setScalar(1 / 0.95);
    L.visible = true;
    L.userData.interaktiv = null;
    jonny.leiterHalten(true);
    await warte(1200);
    ui.jonnySagt(sag(JONNY.leiterRaus));
    jz.da = false;
    jz.draussen = true;
    jz.draussenOrt = 'feldweg';
    await rausgehen(jonny, 'feldweg');
    L.removeFromParent();
    jonny.leiterHalten(false);
    jz.zurueckAb = sekundenSeitStart() + 70 + Math.random() * 60;
    jz.beschaeftigt = false;
  }
  // Leiter runterholen, Weg frei wählbar: Räuberleiter mit Jonny (Minispiel) oder mit dem Besen runterstupsen (laut, Dennis sauer)
  async function leiterRunterreichen(wie = 'raeuber') {
    if (jz.leiter !== 'wartet') return;
    if (wie === 'besen') {
      if (hand.item?.id !== 'besen') { ui.hinweis('Dafür brauchst du den Besen in der Hand.'); return; }
      jz.leiter = 'weg';
      klonk(1); setTimeout(() => klonk(0.8), 220); setTimeout(() => klonk(0.5), 480);
      ui.jonnySagt(sag(JONNY.leiterKnall));
      const L = welt.objekte.leiter;
      L.position.set(L.position.x - 0.25, 0.05, L.position.z); L.rotation.set(Math.PI / 2, -Math.PI / 2, Math.PI / 2, 'XYZ');
      if (dennisSiehts()) { await wutPlus({ wut: 4, name: 'Leiter runtergeknallt' }); setTimeout(() => dennisSagt(sag(DENNIS.leiterKnall), true, { prio: 2 }), 900); }
      return;
    }
    if (hand.item) { ui.hinweis('Für die Räuberleiter brauchst du beide Hände frei.'); return; }
    ui.jonnySagt(sag(JONNY.raeuberleiter));
    steuerung.sperre(true);
    const e = await leiterSpiel();
    steuerung.sperre(false);
    if (e.abgebrochen || jz.leiter !== 'wartet') return;
    jz.leiter = 'weg';
    welt.objekte.leiter.visible = false;
    klonk(0.6);
    ui.jonnySagt(sag(e.stuerze ? JONNY.raeuberFall : JONNY.leiterDanke));
    z.wut = Math.max(0, z.wut - 10);
    aktualisieren();
    jingle(true);
    setTimeout(() => dennisSagt(sag(DENNIS.leiterEndlich), false, { prio: 1 }), 2500);
  }
  async function jonnyStoert() {
    if (!jz.da || jz.beschaeftigt) return;
    jz.beschaeftigt = true;
    const p = kamera.position;
    const r = steuerung.blickRichtung();
    // stellt sich seitlich neben den Spieler
    await Promise.race([jonny.gehZu(p.x + r.z * 0.8 + r.x * 0.4, p.z - r.x * 0.8 + r.z * 0.4, 1.3), warte(9000)]);
    jonny.dreheZu(p);
    // Sprüche übers Werkstück („Was schweißt du da?“, „Sieht schief aus“) erst, wenn schon geschweißt wurde
    ui.jonnySagt(sag(irgendeineNaht() ? JONNY.stoeren : JONNY.stoeren.filter((t) => !/schwei|schief/i.test(t))), 6000);
    jz.stoertSeit = sekundenSeitStart();
    for (let i = 0; i < 15 && jz.stoertSeit > 0; i++) await warte(1000);
    if (jz.stoertSeit > 0) {
      jz.stoertSeit = -1;
      ui.jonnySagt(sag(JONNY.beleidigt));
    }
    await Promise.race([jonny.heim(), warte(9000)]);
    jz.beschaeftigt = false;
  }
  async function jonnyAntworten() {
    jz.stoertSeit = -1;
    ui.jonnySagt(sag(JONNY.quatschen));
    if (dennisSiehts()) {
      await warte(1500);
      await wutPlus({ wut: 5, name: 'Mit Jonny gequatscht statt gearbeitet' });
      dennisSagt(sag(DENNIS.jonnyQuatschen), true, { prio: 2 });
    }
  }
  // ---------- Waldo: kommt zu Besuch (Handy), sitzt auf Sofa oder Trägern; einmal sucht er mit Dennis die Kackepumpe ----------
  const wz = { beschaeftigt: false, ort: null, naechsterBesuch: 60 + Math.random() * 60, bleibtBis: 0, naechsterMecker: 0,
    pumpeAb: Math.random() < 0.7 ? 220 + Math.random() * 200 : Infinity,
    // Kackepumpe: daheim (hinterm Kompressor) | weg (Waldo hat sie) | imWeg (dreckig zurück) | sauber | zurueck
    pumpe: 'daheim', pumpeZurueckAb: Infinity, pumpeSeit: 0, pumpeGemeckert: false, streit: false,
    // einmal pro Spiel: Waldo bringt seinen Akkuschrauber, der im Regen lag
    akkuAb: 150 + Math.random() * 120 };
  // hier stellt Waldo die dreckige Pumpe hin: mitten im Weg
  const PUMPE_IM_WEG = { x: -0.7, z: 0.9 };
  const WALDO_ORTE = [
    { ort: 'stehen', x: 2.6, z: 2.75, haltung: 'handy' },
    { ort: 'traeger', x: 3.2, z: 3.36, haltung: 'sitzen', hoehe: 0.57, rot: Math.PI },
    { ort: 'sofa', x: -3.58, z: 3.42, haltung: 'sitzen', hoehe: 0.52, rot: Math.PI },
    { ort: 'mitte', x: -1.2, z: -0.4, haltung: 'handy' },
  ];
  // Sitzplätze vorne anlaufen, dann genau hinsetzen (nie seitlich oder mit den Beinen im Polster)
  async function waldoPlatzNehmen(o) {
    const vorne = o.haltung === 'sitzen' ? { x: o.x, z: o.z - 0.6 } : o;
    await Promise.race([waldo.gehZu(vorne.x, vorne.z, 1.0), warte(20000)]);
    waldo.halt();
    if (o.haltung === 'sitzen' || Math.hypot(waldo.position.x - o.x, waldo.position.z - o.z) > 0.6) waldo.wurzel.position.set(o.x, 0, o.z);
    waldo.wurzel.rotation.y = o.rot ?? Math.PI * 1.1;
    waldo.haltung(o.haltung, o.hoehe);
  }
  async function waldoBesuch() {
    if (waldoDa() || wz.beschaeftigt) return;
    wz.beschaeftigt = true;
    const moeglich = WALDO_ORTE.filter((o) => o.ort !== 'sofa' || (z.mittag !== 'gerade' && dennis.modus !== 'sitzen' && dennis.modus !== 'schlafen' && !torbenBrauchtSofa()));
    const o = moeglich[Math.floor(Math.random() * moeglich.length)];
    waldo.haltung('handy');
    await waldoKommt();
    await waldoPlatzNehmen(o);
    besuchBringtTasse(waldo);
    wz.ort = o.ort;
    wz.bleibtBis = sekundenSeitStart() + 50 + Math.random() * 40;
    wz.naechsterMecker = sekundenSeitStart() + 30;
    if (dennisSiehts() && !z.vorbei) {
      aerger(3);
      dennisSagt(sag(DENNIS.waldoBesuch), true, { prio: 1 });
    }
    wz.beschaeftigt = false;
  }
  // Segway-Parkplatz draußen links vor dem Tor (nicht am Bad, nie in der Werkstatt: das mag Dennis nicht)
  const SEGWAY_PARK = { x: -1.9, z: 6.4 };
  // Waldo ist in der Werkstatt (sichtbar und nicht draußen auf der Terrasse)
  const waldoDa = () => waldo.da && !wz.draussenOrt;
  // Paket 11 (B4): Waldo fuhr nur bis x 33 den Feldweg hoch und wurde dort mitten im Blick unsichtbar (und tauchte beim
  // Kommen dort aus dem Nichts auf). Jetzt (Joel 2.12.): er kommt mit dem Segway von der Hauptstraße den ganzen Feldweg
  // runter, stellt ihn vor dem Tor ab und lässt ihn dauerhaft stehen; weg geht er zu Fuß. Den stehenden Segway fahren ab
  // und zu Jonny, Waldo und Torben eine Runde (fahrten.js, wie der Jeep) und der Spieler.
  const SEG_ENDE = FELDWEG[FELDWEG.length - 1];
  async function segwayFahrt(punkte) { for (const p of punkte) await Promise.race([segway.fahreZu(p.x, p.z, p.v || 3.2), warte(20000)]); }
  // Waldo kommt: sitzt er noch auf Dennis' Terrasse, von dort; sonst zu Fuß von hinter der Werkstatt oder (solange der
  // Segway noch nicht hier steht) mit dem grünen Segway
  async function waldoKommt(tempo = 1.1, zuFuss = false) {
    if (wz.draussenOrt === 'terrasse') { await reinkommen(waldo, 'terrasse', tempo); wz.draussenOrt = null; return; }
    wz.draussenOrt = null;
    if (!zuFuss && !segway.gruppe.visible && Math.random() < 0.45) {
      wz.segway = true;
      segway.setze(SEG_ENDE.x, SEG_ENDE.z, -Math.PI / 2);
      segway.sichtbar(true);
      segway.anker.add(waldo.wurzel);
      waldo.wurzel.position.set(0, 0, 0);
      waldo.wurzel.rotation.set(0, 0, 0);
      waldo.haltung('fahren');
      waldo.sichtbar(true);
      // den ganzen Feldweg runter, dann von Osten auf den Parkplatz vor dem Tor (Front Richtung -x)
      await segwayFahrt([...FELDWEG.slice(0, -1).reverse().map((p, i, l) => ({ ...p, v: i < l.length - 4 ? 4.5 : 3.2 })), { x: 5.8, z: 8.0 }, { x: 4.6, z: 6.0, v: 2.4 }, { x: 1.0, z: 6.0, v: 2.4 }, { ...SEGWAY_PARK, v: 1.6 }]); // um den geparkten Jeep herum
      dennis.wurzel.parent.attach(waldo.wurzel);
      waldo.wurzel.position.y = 0;
      waldo.wurzel.rotation.set(0, waldo.wurzel.rotation.y, 0);
      segway.setze(SEGWAY_PARK.x, SEGWAY_PARK.z, -Math.PI / 2); // steht jetzt dauerhaft hier
      waldo.haltung('handy');
      await lauf(waldo, [DRAUSSEN.tuerAussen, DRAUSSEN.tuerInnen], tempo);
      return;
    }
    await reinkommen(waldo, 'hinten', tempo);
  }
  // Waldo geht zu Fuß irgendwohin, auch mal auf Dennis' Terrasse (der Segway bleibt stehen)
  async function waldoWeg(tempo = 1.1) {
    wz.segway = false;
    wz.draussenOrt = zufallsZiel();
    await rausgehen(waldo, wz.draussenOrt, tempo);
  }
  // vom Sofa oder von den Trägern erst nach vorne aufstehen (nicht durch die Lehne laufen)
  async function waldoAufstehen() {
    const sass = wz.ort === 'sofa' || wz.ort === 'traeger';
    waldo.haltung('handy');
    if (sass) await Promise.race([waldo.gehZu(waldo.position.x, 2.75, 0.9), warte(4000)]);
  }
  async function waldoGeht(text) {
    if (!waldoDa() || wz.beschaeftigt) return;
    wz.beschaeftigt = true;
    if (text) ui.waldoSagt(text);
    await waldoAufstehen();
    wz.ort = null;
    await waldoWeg();
    wz.naechsterBesuch = sekundenSeitStart() + 90 + Math.random() * 90;
    wz.beschaeftigt = false;
  }
  async function kackePumpe() {
    if (waldoDa() || wz.beschaeftigt) return;
    wz.beschaeftigt = true;
    wz.pumpeAb = Infinity;
    waldo.haltung('rennen');
    await waldoKommt(3.2, true);
    // N6: Dennis und Waldo regeln das unter sich; der Spieler bleibt frei und KANN helfen (Pumpe anklicken: Waldo zeigen)
    z.beschaeftigt = true; z.spielerFrei = true;
    const d = dennis.position;
    await Promise.race([waldo.gehZu(d.x + 0.7, d.z + 0.5, 3.2), warte(8000)]);
    waldo.dreheZu(dennis.position);
    waldo.haltung('stehen');
    ui.waldoSagt(sag(WALDO.pumpe), 4500);
    await warte(2500);
    dennis.stimmung('sauer');
    await dennisSagt(sag(DENNIS.pumpeWo), true, { prio: 2, minMs: 3000 });
    // beide suchen hektisch: Dennis am Regal, Waldo an der Werkbank. Zeigt der Spieler ihnen die Pumpe, geht es schneller.
    waldo.haltung('suchen');
    wz.suchtPumpe = true; wz.pumpeGezeigt = false;
    const gezeigt = new Promise((r) => { wz.pumpeZeigen = r; });
    await Promise.race([(async () => {
      await Promise.all([Promise.race([dennis.gehZu(-3.9, -0.6, 2.6), warte(7000)]), Promise.race([waldo.gehZu(0.8, -2.2, 2.6), warte(7000)])]);
      if (wz.pumpeGezeigt) return;
      ui.waldoSagt(sag(WALDO.pumpeNicht), 2500);
      await warte(1800);
      if (wz.pumpeGezeigt) return;
      await dennisSagt(sag(DENNIS.pumpeGefunden), true, { prio: 2 });
    })(), gezeigt]);
    wz.suchtPumpe = false; wz.pumpeZeigen = null;
    if (wz.pumpeGezeigt) { z.wut = Math.max(0, z.wut - 3); aktualisieren(); }
    await Promise.all([Promise.race([dennis.gehZu(-3.6, -1.85, 2.6), warte(7000)]), Promise.race([waldo.gehZu(-3.7, -2.95, 2.6), warte(9000)])]);
    waldo.dreheZu(welt.objekte.kackPumpe.position);
    await warte(700);
    welt.objekte.kackPumpe.visible = false;
    waldo.pumpe(true);
    wz.pumpe = 'weg';
    wz.pumpeZurueckAb = sekundenSeitStart() + 100 + Math.random() * 60;
    klonk(0.4);
    ui.waldoSagt(sag(WALDO.pumpeDanke), 3000);
    await warte(1200);
    waldo.haltung('rennen');
    await waldoWeg(3.4);
    waldo.pumpe(false);
    z.beschaeftigt = false; z.spielerFrei = false;
    dennis.stimmung('ruhig');
    dennisSagt(sag(DENNIS.pumpeWeg), false, { prio: 1 });
    dennis.heim();
    wz.naechsterBesuch = sekundenSeitStart() + 120 + Math.random() * 60;
    wz.beschaeftigt = false;
  }
  // Spieler zeigt Waldo die Pumpe (während die beiden suchen): Waldo rennt gleich hin
  function pumpeZeigen() {
    if (!wz.suchtPumpe || !wz.pumpeZeigen) return;
    wz.pumpeGezeigt = true;
    ui.hinweis('Du zeigst auf die Pumpe hinterm Kompressor. Waldo rennt hin.', 3000);
    blip(700, 0.06);
    wz.pumpeZeigen();
  }
  // Waldo bringt die Pumpe dreckig zurück und stellt sie mitten in den Weg
  async function waldoPumpeZurueck() {
    if (waldoDa() || wz.beschaeftigt) return;
    wz.beschaeftigt = true;
    wz.pumpeZurueckAb = Infinity;
    waldo.haltung('stehen');
    waldo.pumpe(true);
    await waldoKommt(1.2);
    await Promise.race([waldo.gehZu(PUMPE_IM_WEG.x + 0.35, PUMPE_IM_WEG.z + 0.35, 1.2), warte(12000)]);
    const p = welt.objekte.kackPumpe;
    welt.zurueckAnDieWand(p);
    p.position.set(PUMPE_IM_WEG.x, 0, PUMPE_IM_WEG.z);
    welt.pumpeDreckig(true);
    waldo.pumpe(false);
    klonk(0.3);
    wz.pumpe = 'imWeg';
    wz.pumpeSeit = sekundenSeitStart();
    wz.pumpeGemeckert = false;
    ui.waldoSagt(sag(WALDO.pumpeZurueck), 4000);
    ui.hinweis('Waldo hat die Kackepumpe dreckig mitten in den Weg gestellt. Abwaschen (Dusche, Waschbecken im Bad oder Spüle am Waschplatz), dann zurück hinter den Kompressor.', 6000);
    await warte(1800);
    if (dennisSiehts() && !z.vorbei) { aerger(3); dennisSagt(sag(DENNIS.pumpeIstDa), true, { prio: 1 }); }
    // setzt sich danach aufs Sofa (wie bei einem normalen Besuch), statt gleich wieder hinter die Werkstatt zu rennen
    const sofaFrei = z.mittag !== 'gerade' && dennis.modus !== 'sitzen' && dennis.modus !== 'schlafen' && !torbenBrauchtSofa();
    if (sofaFrei && !z.vorbei) {
      const sofa = WALDO_ORTE.find((x) => x.ort === 'sofa');
      await waldoPlatzNehmen(sofa);
      wz.ort = 'sofa';
      wz.bleibtBis = sekundenSeitStart() + 40 + Math.random() * 30;
      wz.naechsterMecker = sekundenSeitStart() + 40;
    } else {
      await waldoWeg(1.3);
      waldo.haltung('handy');
    }
    wz.naechsterBesuch = Math.max(wz.naechsterBesuch, sekundenSeitStart() + 90);
    wz.beschaeftigt = false;
  }
  function pumpeInDerHand() { return hand.item?.id === 'kackpumpe'; }
  async function pumpeWaschen() {
    if (!welt.pumpeIstDreckig) { ui.hinweis('Die ist schon sauber. Jetzt zurück hinter den Kompressor (auf den Kompressor klicken).', 3500); return; }
    steuerung.sperre(true);
    const e = await pumpeSpiel();
    steuerung.sperre(false);
    if (e.abgebrochen || !welt.pumpeIstDreckig) return;
    welt.pumpeDreckig(false);
    if (wz.pumpe === 'imWeg') wz.pumpe = 'sauber';
    blip(700, 0.06);
    ui.hinweis(e.gewuergt > 2 ? 'Sauber! Du bist zwar grün im Gesicht, aber sie glänzt. Jetzt zurück hinter den Kompressor (auf den Kompressor klicken).' : 'Sauber! Jetzt zurück hinter den Kompressor stellen (auf den Kompressor klicken).', 4500);
  }
  function pumpeZurueckstellen() {
    if (welt.pumpeIstDreckig) {
      if (dennisSiehts()) dennisSagt(sag(DENNIS.pumpeDreckigZurueck), true, { prio: 2 });
      else ui.hinweis('Die ist noch voller Gülle. Erst abwaschen (Dusche, Waschbecken im Bad oder Spüle am Waschplatz).', 3500);
      return;
    }
    const p = hand.weg();
    welt.zurueckAnDieWand(p);
    wz.pumpe = 'zurueck';
    klonk(0.25);
    handleisteZeigen();
    z.wut = Math.max(0, z.wut - 8);
    aktualisieren();
    jingle(true);
    dennis.stimmung('froh');
    ui.lobZeigen(sag(DENNIS.pumpeSauber));
    setTimeout(() => { if (!z.beschaeftigt) dennis.stimmung('ruhig'); }, 4000);
  }
  // keiner kümmert sich: Dennis wäscht sie selbst ab und ist sauer
  async function dennisPumpeSelbst() {
    wz.pumpe = 'dennis';
    zuSpaet('Dennis wäscht die Kackepumpe selbst ab', 8);
    const p = welt.objekte.kackPumpe;
    z.beschaeftigt = true;
    dennis.stimmung('sauer');
    await Promise.race([dennis.gehZu(p.position.x + 0.4, p.position.z, 1.4), warte(8000)]);
    p.visible = false;
    aerger(8);
    await dennisSagt(sag(DENNIS.pumpeSelbst), true, { prio: 2, minMs: 3000 });
    welt.pumpeDreckig(false);
    welt.zurueckAnDieWand(p);
    wz.pumpe = 'zurueck';
    z.beschaeftigt = false;
    dennis.stimmung('ruhig');
    dennis.heim();
  }
  function pumpeUpdate() {
    // nur solange sie dreckig im Weg steht: ist sie abgewaschen, stinkt nichts mehr (vorher blieb der Ring rot und Dennis
    // wurde trotzdem sauer, bis sie wieder hinterm Kompressor stand)
    if (wz.pumpe !== 'imWeg') return;
    if (pumpeInDerHand() || z.vorbei) return;
    const t = sekundenSeitStart() - wz.pumpeSeit;
    const dennisFrei = dennis.modus === 'normal' && dennis.wurzel.visible && !z.aufKlo && !z.hula && !z.beschaeftigt && !buehneBelegt() && z.mittag !== 'gerade';
    if (!wz.pumpeGemeckert && t > 50 && dennisFrei && ruhig()) {
      wz.pumpeGemeckert = true;
      aerger(3);
      dennisSagt(sag(DENNIS.pumpeMecker), true, { prio: 1 });
    }
    if (t > 120 && dennisFrei) dennisPumpeSelbst();
  }
  // Mittagspause, aber Waldo sitzt auf dem Sofa: Streit, der Spieler kann schlichten
  async function sofaStreit() {
    wz.beschaeftigt = true;
    wz.streit = true;
    dennis.stimmung('sauer');
    ui.hinweis('Streit ums Sofa! Klick auf Waldo, um zu schlichten.', 5000);
    await dennisSagt(sag(DENNIS.sofaStreit), true, { prio: 2 });
    for (let runde = 0; runde < 3 && wz.streit === true; runde++) {
      ui.waldoSagt(sag(runde ? WALDO.sofaNein2 : WALDO.sofaNein), 3500);
      for (let i = 0; i < 12 && wz.streit === true; i++) await warte(300);
      if (wz.streit !== true || runde === 2) break;
      await dennisSagt(sag(DENNIS.sofaStreit2), true, { prio: 2 });
    }
    const geschlichtet = wz.streit === 'geschlichtet';
    wz.streit = false;
    wz.beschaeftigt = false;
    if (geschlichtet) {
      waldoGeht(sag(WALDO.sofaGeschlichtet));
      z.wut = Math.max(0, z.wut - 6);
      aktualisieren();
      setTimeout(() => ui.lobZeigen(sag(DENNIS.sofaDanke)), 1200);
    } else {
      aerger(8);
      dennisSagt(sag(DENNIS.sofaRauswurf), true, { prio: 2 });
      waldoGeht(sag(WALDO.sofaRaus));
    }
    await warte(2200);
  }
  // ---------- Jonnys leere Flaschen: gehören in den Bierkasten links neben dem Sofa (wie die Tassen auf den Kühlschrank) ----------
  function offeneFlaschen() { return welt.leereFlaschenListe.filter((f) => f.parent && f.visible && hand.item?.obj !== f); }
  function flascheInKasten() {
    if (hand.item?.id !== 'bierflasche') return;
    if (welt.kastenVoll()) { ui.hinweis('Der Bierkasten ist voll.', 3000); return; }
    const f = hand.weg();
    if (!welt.flascheInKasten(f)) { hand.nimm('bierflasche', f); return; }
    klonk(0.15);
    handleisteZeigen();
    z.wut = Math.max(0, z.wut - 1);
    aktualisieren();
    ui.hinweis('Flasche im Bierkasten.', 1800);
  }
  // Dennis räumt selbst ein paar Flaschen weg und ist genervt
  async function dennisRaeumtFlaschen() {
    z.dennisRaeumt = true;
    zuSpaet('Dennis räumt die Flaschen selbst weg');
    dennis.stimmung('sauer');
    dennisSagt(sag(DENNIS.flaschenSelbst), true, { prio: 1 });
    const k = welt.bierKastenPos;
    for (let n = 0; n < 2; n++) {
      const liste = offeneFlaschen().filter((f) => !welt.istDraussen(f.position.x, f.position.z));
      if (!liste.length || dennis.modus !== 'normal' || z.vorbei || welt.kastenVoll()) break;
      const d = dennis.position;
      liste.sort((a, b) => Math.hypot(a.position.x - d.x, a.position.z - d.z) - Math.hypot(b.position.x - d.x, b.position.z - d.z));
      const f = liste[0];
      await Promise.race([dennis.gehZu(f.position.x + 0.35, f.position.z + 0.2, 1.4), warte(9000)]);
      if (!f.parent || hand.item?.obj === f) continue;
      f.visible = false;
      klonk(0.12);
      await Promise.race([dennis.gehZu(k.x + 0.5, k.z - 0.3, 1.4), warte(9000)]);
      f.visible = true;
      welt.flascheInKasten(f);
      klonk(0.15);
    }
    aerger(3);
    z.dennisRaeumt = false;
    dennis.stimmung('ruhig');
    dennis.heim();
  }
  // ---------- Kaffeetassen: stehen überall rum, gehören auf den Kühlschrank ----------
  // Paket 6: Hinsetzen auf das Werkstattsofa oder das Sofa vor dem Wohnwagen. Kamera auf Sitzhöhe, Laufen = aufstehen.
  // Zeit und Ereignisse laufen weiter. Man steht NIE von selbst auf (Joel); bei Ereignissen kommt nur ein Hinweis.
  let sitzOrt = null, sitzHinweis = null;
  async function hinsetzen(werkstatt) {
    if (hand.item) { ui.hinweis('Erst die Hände frei machen.', 2200); return; }
    sitzOrt = werkstatt ? 'werkstatt' : 'terrasse';
    sitzHinweis = null;
    const pos = werkstatt ? [-2.75, 1.08, 3.48] : [-14.18, 1.25, 8.95];
    const blick = werkstatt ? [-2.75, 0.95, 0] : [-14.18, 1.0, 14];
    steuerung.sperre(true);
    await steuerung.hinsetzen(pos, blick, () => { sitzOrt = null; ui.hinweis('Aufgestanden.', 1200); });
    steuerung.sperre(false);
    ui.hinweis('Du sitzt. Laufen (WASD) oder Leertaste = aufstehen.', 2600);
  }
  function sitzUpdate() {
    if (!steuerung.sitzt) { sitzOrt = null; sitzHinweis = null; return; }
    let grund = null;
    if (z.feuer === 'brennt') grund = 'Es brennt! Steh auf!';
    else if (z.leck === 'spritzt') grund = 'Wasserrohrbruch! Steh auf!';
    else if (z.verstopft === 'ja') grund = 'Das Klo ist verstopft. Steh auf!';
    else if (TU.zustand === 'liegt') grund = 'Torben liegt am Boden! Steh auf!';
    else if (z.huefte === 'liegt') grund = 'Dennis liegt am Boden! Steh auf!';
    else if (sitzOrt === 'werkstatt' && z.mittag === 'gerade') grund = 'Dennis will auf sein Sofa. Steh lieber auf.';
    // jeden Grund nur einmal melden (WASD oder Leertaste = aufstehen)
    if (grund && grund !== sitzHinweis) ui.hinweis(`${grund} (WASD oder Leertaste)`, 3500);
    sitzHinweis = grund;
  }
  // Bug 12: steht eine Tasse auf dem Erste-Hilfe-Kasten (rechte Wand) und man nimmt den Kasten, fällt sie runter
  hand.beimNehmen = (id) => {
    if (id !== 'verbandskasten') return;
    welt.tassenNachrutschen(4.6, 5.2, -1.85, -1.25, (t, y) => hand.fallen(t, y, () => klonk(0.2), 0));
  };
  function offeneTassen() { return welt.tassen.filter((t) => !t.userData.aufgeraeumt && t.parent && t.visible && hand.item?.obj !== t); }
  function tasseWegraeumen() {
    if (hand.item?.id !== 'tasse') return;
    if (welt.kuehlschrankVoll()) {
      ui.hinweis(`Der Kühlschrank ist voll. Spüldienst hat diese Woche ${SPUELDIENST[sd.id]} (Zettel über dem Kühlschrank).`, 4200);
      if (dennisSiehts() && ruhig()) dennisSagt(sag(DENNIS.tassenVoll), false, { prio: 0 });
      return;
    }
    const t = hand.weg();
    welt.tasseAufKuehlschrank(t);
    klonk(0.15);
    handleisteZeigen();
    z.wut = Math.max(0, z.wut - 2);
    aktualisieren();
    // pro Tasse ist Dennis kurz dankbar (für alle zusammen gibt es nichts extra, es kommen eh immer neue)
    if (dennisSiehts()) dennisSagt(sag(DENNIS.tasseDanke), false, { prio: 0 });
    else ui.hinweis('Tasse weggeräumt.', 1800);
  }
  // Dennis räumt selbst ein paar Tassen weg und ist genervt
  async function dennisRaeumtTassen() {
    z.dennisRaeumt = true;
    zuSpaet('Dennis räumt die Tassen selbst weg');
    dennis.stimmung('sauer');
    dennisSagt(sag(DENNIS.tassenSelbst), true, { prio: 1 });
    const k = welt.objekte.kuehlschrank.position;
    for (let n = 0; n < 2; n++) {
      const liste = offeneTassen().filter((t) => !welt.istDraussen(t.position.x, t.position.z));
      if (!liste.length || dennis.modus !== 'normal' || z.vorbei || welt.kuehlschrankVoll()) break;
      const d = dennis.position;
      liste.sort((a, b) => Math.hypot(a.position.x - d.x, a.position.z - d.z) - Math.hypot(b.position.x - d.x, b.position.z - d.z));
      const t = liste[0];
      await Promise.race([dennis.gehZu(t.position.x + 0.35, t.position.z + 0.2, 1.4), warte(9000)]);
      if (!t.parent || t.userData.aufgeraeumt || hand.item?.obj === t) continue;
      t.visible = false;
      klonk(0.12);
      await Promise.race([dennis.gehZu(k.x + 0.6, k.z + 0.1, 1.4), warte(9000)]);
      welt.tasseAufKuehlschrank(t);
      klonk(0.15);
    }
    aerger(4);
    z.dennisRaeumt = false;
    dennis.stimmung('ruhig');
    dennis.heim();
  }
  function tassenUpdate() {
    if (z.vorbei) return;
    const t = sekundenSeitStart();
    // irgendwo taucht immer wieder eine benutzte Tasse auf: aufgeräumt ist hier nie alles
    if (t > sd.tasseNeuAb) {
      const offen = offeneTassen().length;
      sd.tasseNeuAb = t + (offen === 0 ? 12 + Math.random() * 10 : 45 + Math.random() * 45);
      if (offen < 9) welt.neueTasse();
    }
    spueldienstUpdate();
    if (z.dennisRaeumt) return;
    if (z.tassenMeckerAb === undefined) z.tassenMeckerAb = 75 + Math.random() * 40;
    if (t < z.tassenMeckerAb) return;
    const offen = offeneTassen().length;
    const dennisFrei = dennis.modus === 'normal' && dennis.wurzel.visible && !z.aufKlo && !z.hula && !z.beschaeftigt && !buehneBelegt() && z.mittag !== 'gerade' && !z.dennisFegt && !z.dennisLoescht;
    if (offen < 3 || !dennisFrei || !ruhig()) return;
    z.tassenMeckerAb = t + 80 + Math.random() * 50;
    if (weitDraussenLassen()) return;
    if (welt.kuehlschrankVoll()) { aerger(2); dennisSagt(sag(DENNIS.tassenVoll), true, { prio: 0 }); }
    else { aerger(2); dennisSagt(sag(DENNIS.tassenMecker), true, { prio: 0 }); }
  }
  // ---------- Spanngurte (Paket C): jemand schmeißt sie auf den Boden, aufrollen und ins Regal; sonst macht Dennis es (sauer) ----------
  const REGAL = { x: -4.7, z: -0.6 };
  const GURT_FRIST = 90;
  function spanngurtEreignis() {
    if (z.gurte || z.vorbei || z.beschaeftigt) return false;
    const p = kamera.position;
    if (bereich(p.x, p.z) !== 'werkstatt' || !dennis.wurzel.visible || bereich(dennis.position.x, dennis.position.z) !== 'werkstatt') return false;
    const wer = jz.da && !jz.draussen && !jz.beschaeftigt ? 'jonny' : waldoDa() && !wz.beschaeftigt ? 'waldo' : null;
    if (!wer) return false;
    z.gurte = 'kommt';
    gurteHinwerfen(wer);
    return true;
  }
  // Jonny oder Waldo geht zum Regal und schmeißt die Gurte sichtbar als Knäuel auf den Boden
  async function gurteHinwerfen(wer) {
    const fig = wer === 'jonny' ? jonny : waldo, zust = wer === 'jonny' ? jz : wz;
    zust.beschaeftigt = true;
    if (wer === 'waldo') { await waldoAufstehen(); wz.ort = null; }
    const WURF_STAND = { x: -2.75, z: 0.15 };
    await Promise.race([fig.gehZu(WURF_STAND.x, WURF_STAND.z, 1.2), warte(9000)]);
    const ziel = { x: -3.85, z: 0 };
    fig.dreheZu(new THREE.Vector3(ziel.x, 0, ziel.z));
    if (wer === 'jonny') ui.jonnySagt(sag(JONNY.spanngurt)); else ui.waldoSagt(sag(WALDO.spanngurt), 3500);
    await warte(700);
    await gurtKnaeuelFliegt(fig.position, ziel);
    welt.objekte.gurteBodenAn(ziel.x, ziel.z);
    welt.objekte.gurteVerknotet(false);
    welt.objekte.gurteBoden.visible = true;
    z.gurte = 'boden';
    z.gurteVerknotet = false;
    z.gurteSeit = sekundenSeitStart();
    ui.hinweis(`${wer === 'jonny' ? 'Jonny' : 'Waldo'} schmeißt zwei Spanngurte vor das Regal. Dennis guckt schon.`, 4000);
    if (dennisSiehts()) setTimeout(() => { if (z.gurte === 'boden') { aerger(3); dennisSagt(sag(DENNIS.spanngurt.boden), true, { prio: 1 }); } }, 1500);
    await warte(1200);
    if (wer === 'jonny') await Promise.race([jonny.heim(), warte(9000)]);
    else { waldo.haltung('handy'); wz.ort = 'mitte'; }
    zust.beschaeftigt = false;
  }
  // Knäuel fliegt im Bogen von (von, Hüfthöhe) nach (ziel) und schlägt auf
  async function gurtKnaeuelFliegt(von, ziel) {
    const k = welt.objekte.gurtKnaeuel;
    k.visible = true;
    const t0 = performance.now(), dauer = 650;
    for (;;) {
      const t = Math.min(1, (performance.now() - t0) / dauer);
      k.position.set(von.x + (ziel.x - von.x) * t, 1.1 * (1 - t) + 0.06 + Math.sin(t * Math.PI) * 0.6, von.z + (ziel.z - von.z) * t);
      k.rotation.set(t * 7, t * 4, 0);
      if (t >= 1) break;
      await warte(16);
    }
    k.visible = false;
    klonk(0.5); setTimeout(() => klonk(0.35), 160);
  }
  async function gurteAufrollen() {
    if (z.gurte !== 'boden') return;
    if (hand.item) { ui.hinweis('Leg erst ab, was du in der Hand hast.'); return; }
    z.beschaeftigt = true;
    steuerung.sperre(true);
    const e = await spanngurtSpiel({ verknotet: !!z.gurteVerknotet });
    steuerung.sperre(false);
    z.beschaeftigt = false;
    if (!e || e.abgebrochen || z.gurte !== 'boden') return;
    welt.objekte.gurteBoden.visible = false;
    welt.objekte.gurteVerknotet(false);
    z.gurteVerknotet = false;
    z.gurte = 'hand';
    z.gurteVerdreht = e.verdreht || 0;
    const rollen = welt.objekte.gurteRegal.clone();
    rollen.position.set(0, 0, 0);
    rollen.visible = true;
    hand.nimm('gurte', rollen);
    handleisteZeigen();
    ui.hinweis('Aufgerollt. Jetzt unten ins Regal damit (Klick aufs Regal).', 3500);
  }
  function gurteInsRegal() {
    hand.weg();
    handleisteZeigen();
    welt.objekte.gurteRegal.visible = true;
    z.gurte = 'regal';
    klonk(0.3);
    if (dennisSiehts()) {
      if (z.gurteVerdreht > 1) { dennisSagt(sag(DENNIS.spanngurt.verdreht), false, { prio: 1 }); z.wut = Math.max(0, z.wut - 2); }
      else { z.wut = Math.max(0, z.wut - 6); jingle(true); setTimeout(() => ui.lobZeigen(sag(DENNIS.spanngurt.danke)), 600); }
      aktualisieren();
    } else ui.hinweis('Spanngurte im Regal. Ordnung!', 2000);
    gurteZurueckSetzen();
  }
  // nach einer Weile liegen die Gurte wieder bereit für das nächste Mal (aus dem Regal geholt)
  function gurteZurueckSetzen() {
    setTimeout(() => { if (z.gurte === 'regal') { z.gurte = null; welt.objekte.gurteRegal.visible = false; } }, 240000);
    z.gurteNaechste = sekundenSeitStart() + 300 + Math.random() * 180;
  }
  async function dennisRolltGurte() {
    z.gurte = 'dennis';
    zuSpaet('Dennis rollt die Spanngurte selbst auf');
    z.beschaeftigt = true;
    dennis.stimmung('sauer');
    const gm = welt.objekte.gurteBodenMitte();
    await Promise.race([dennis.gehZu(gm.x + 0.5, gm.z, 1.4), warte(8000)]);
    aerger(6);
    await dennisSagt(sag(DENNIS.spanngurt.selbst), true, { prio: 2, minMs: 2500 });
    welt.objekte.gurteBoden.visible = false;
    welt.objekte.gurteVerknotet(false);
    z.gurteVerknotet = false;
    welt.objekte.gurteRegal.visible = true;
    z.gurte = 'regal';
    z.beschaeftigt = false;
    dennis.stimmung('ruhig');
    dennis.heim();
    gurteZurueckSetzen();
  }
  function gurteUpdate() {
    const t = sekundenSeitStart();
    if (!z.gurte) {
      if (z.gurteNaechste === undefined) z.gurteNaechste = 160 + Math.random() * 120;
      if (t > z.gurteNaechste && ruhig() && !z.telefon && !z.motorhaube && !buehneBelegt() && schaffbar('gurte', [welt.objekte.gurteBoden], GURT_FRIST, 15)) { if (!spanngurtEreignis()) z.gurteNaechste = t + 30; }
      return;
    }
    if (z.gurte === 'boden' && t - z.gurteSeit > GURT_FRIST && dennis.modus === 'normal' && dennis.wurzel.visible && !z.aufKlo && !z.hula && !z.beschaeftigt && !buehneBelegt() && z.mittag !== 'gerade') dennisRolltGurte();
  }

  // Tassen als Aufgabe mit Frist (Paket B): ab 3 herumstehenden Tassen läuft die Uhr, nach TASSEN_FRIST räumt Dennis selbst
  const TASSEN_FRIST = 100;
  function tassenFrist() {
    const t = sekundenSeitStart();
    const offen = offeneTassen().length;
    if (offen < 3 || z.dennisRaeumt) { if (!z.dennisRaeumt) z.tassenSeit = null; return; }
    if (z.tassenSeit == null) z.tassenSeit = t;
    const dennisFrei = dennis.modus === 'normal' && dennis.wurzel.visible && !z.aufKlo && !z.hula && !z.beschaeftigt && !buehneBelegt() && z.mittag !== 'gerade' && !z.dennisFegt && !z.dennisLoescht;
    if (t - z.tassenSeit > TASSEN_FRIST && dennisFrei && !welt.kuehlschrankVoll()) { z.tassenSeit = null; dennisRaeumtTassen(); }
  }
  const FLASCHEN_FRIST = 110;
  function flaschenFrist() {
    const t = sekundenSeitStart();
    const offen = offeneFlaschen().length;
    if (offen < 3 || z.dennisRaeumt) { if (!z.dennisRaeumt) z.flaschenSeit = null; return; }
    if (z.flaschenSeit == null) z.flaschenSeit = t;
    const dennisFrei = dennis.modus === 'normal' && dennis.wurzel.visible && !z.aufKlo && !z.hula && !z.beschaeftigt && !buehneBelegt() && z.mittag !== 'gerade' && !z.dennisFegt && !z.dennisLoescht;
    if (t - z.flaschenSeit > FLASCHEN_FRIST && dennisFrei && !welt.kastenVoll()) { z.flaschenSeit = null; dennisRaeumtFlaschen(); }
  }
  // Hüfte: liegt Dennis zu lange, steht er allein auf und ist sauer
  const HUEFTE_FRIST = 90, WAESCHE_FRIST = 90;
  function hueftenFrist(t) {
    if (z.huefte !== 'liegt' || z.huefteSeit == null || t - z.huefteSeit < HUEFTE_FRIST || z.vorbei) return;
    z.huefte = 'erledigt';
    dennis.setzeModus('normal');
    aerger(6);
    zuSpaet('Dennis ist allein aufgestanden', 6);
    dennisSagt(sag(DENNIS.huefte.selbst), true, { prio: 1 });
    setTimeout(() => dennis.heim(), 2500);
  }
  // Wäsche liegt fertig in der Maschine oder im Trockner und keiner holt sie: Dennis holt sie selbst (muffig!)
  function waescheFrist(t) {
    if (!(z.waesche === 'gewaschen' || z.waesche === 'trocken') || z.waescheFertigSeit == null || t - z.waescheFertigSeit < WAESCHE_FRIST || z.vorbei) return;
    const dennisFrei = dennis.modus === 'normal' && dennis.wurzel.visible && !z.aufKlo && !z.hula && !z.beschaeftigt && !buehneBelegt() && z.mittag !== 'gerade' && !z.dennisFegt && !z.dennisLoescht;
    if (dennisFrei) dennisWaescheSelbst();
  }
  async function dennisWaescheSelbst() {
    const war = z.waesche;
    z.waesche = 'dennis';
    zuSpaet('Dennis holt die Wäsche selbst', 5);
    z.beschaeftigt = true; z.spielerFrei = true;
    dennis.stimmung('sauer');
    const B = welt.BAD;
    await Promise.race([dennis.gehZu(B.xMax - 1.05, B.zMin + 0.5, 1.4), warte(14000)]);
    const d = war === 'gewaschen' ? wm() : tr();
    d.waesche.visible = false; d.anzeige.zeig('--:--'); d.anzeige.letzte = '';
    klonk(0.25);
    aerger(5);
    await dennisSagt(sag(DENNIS.waesche.muffig), true, { prio: 1, minMs: 3000 });
    z.beschaeftigt = false; z.spielerFrei = false;
    dennis.stimmung('ruhig');
    aktualisieren();
    dennis.heim();
  }
  // nur Testmenü: Wäsche liegt fertig in der Maschine; Wartefristen (Hüfte, Wäsche) sofort ablaufen lassen
  function waescheFertigTest() {
    z.waesche = 'gewaschen'; z.waescheFertigSeit = sekundenSeitStart();
    wm().laeuft = false; wm().waesche.visible = true; wm().anzeige.zeig('ENDE', '#ffd23a');
    aktualisieren();
  }
  function fristenVorbei() {
    const t = sekundenSeitStart();
    if (z.huefte === 'liegt') z.huefteSeit = t - HUEFTE_FRIST - 1;
    if (z.waescheFertigSeit != null) z.waescheFertigSeit = t - WAESCHE_FRIST - 1;
  }
  // Klick auf ein Aufgaben-Icon unten rechts: Hinweis, wo die Sache ist und was zu tun ist
  const AUFGABE_WO = {
    feuer: 'Es brennt! Feuerlöscher hängt an der rechten Wand.',
    wasser: 'Rohrbruch am Waschplatz (rechte Wand). Hinlaufen und abdichten.',
    dreck: 'Dreck auf dem Boden. Besen steht links neben dem Kühlschrank.',
    klo: 'Klo verstopft: Bad hinter der WC-Tür. Pömpel liegt oben im Regal.',
    pumpe: 'Kackepumpe steht mitten im Weg. Abwaschen: Dusche, Waschbecken im Bad oder Spüle am Waschplatz.',
    erstehilfe: 'Torben liegt am Boden. Erste-Hilfe-Kasten hängt an der rechten Wand.',
    gurte: 'Spanngurte liegen vor dem Regal. Anklicken und aufrollen.',
    flaschen: 'Leere Flaschen liegen herum. Ab in den Bierkasten links neben dem Sofa.',
    tassen: 'Tassen stehen überall. Auf den Kühlschrank damit.',
    tonnen: 'Mülltonnen liegen draußen links vor der Werkstatt um. Hingehen und aufstellen.',
    grill: 'Die Feuerschale liegt draußen links vor der Werkstatt um. Wieder aufstellen.',
    huefte: 'Dennis liegt mit der Hüfte am Boden. Hingehen und aufhelfen.',
    waesche: 'Wäsche ist fertig: Bad hinter der WC-Tür, Waschmaschine mit Trockner rechts.',
    kuehlschrank: 'Jonny hat den Kühlschrank offen gelassen (hinten links neben dem Sofa). Hingehen und zumachen.',
    leiter: 'Jonny wartet an der rechten Wand: die Leiter liegt dort oben. Anklicken (Räuberleiter) oder mit dem Besen runterholen.',
  };
  ui.beiAufgabeKlick((id) => { if (AUFGABE_WO[id]) ui.hinweis(AUFGABE_WO[id], 4200); });
  // Aufgaben-Icons mit Ring: Zeiten wie bei den „Dennis macht es selbst“-Abläufen (Feuer 16 s, Rohr 22 s, Dreck 32 s, Klo 70 s, Pumpe 120 s)
  let aufgabenTakt = 0;
  function aufgabenUpdate(dt) {
    aufgabenTakt -= dt;
    if (aufgabenTakt > 0) return;
    aufgabenTakt = 0.2;
    tassenFrist();
    flaschenFrist();
    gurteUpdate();
    const t = sekundenSeitStart();
    const l = [];
    const dazu = (id, titel, seit, dauer, dringend = false) => l.push({ id, titel, anteil: seit == null ? 0 : (t - seit) / dauer, rest: seit == null ? dauer : dauer - (t - seit), dringend });
    if (z.feuer === 'brennt' && !z.dennisLoescht) dazu('feuer', 'Feuer löschen', z.feuerSeit, 16, true);
    if (z.leck === 'spritzt' && !z.dennisRepariert) dazu('wasser', 'Rohrbruch', z.leckSeit, 22, true);
    if (welt.dreck && !z.dennisFegt) dazu('dreck', 'Fegen', z.dreckSeit, 32);
    if (z.verstopft === 'ja') dazu('klo', 'Klo verstopft', z.verstopftSeit, 70);
    if (wz.pumpe === 'imWeg') dazu('pumpe', 'Kackepumpe', wz.pumpeSeit, 120);
    if (TU.zustand === 'liegt') dazu('erstehilfe', 'Torben verarzten', TU.seit, TORBEN_FRIST, true);
    if (z.flaschenSeit != null && !z.dennisRaeumt) dazu('flaschen', 'Flaschen', z.flaschenSeit, FLASCHEN_FRIST);
    if (z.gurte === 'boden') dazu('gurte', 'Spanngurte', z.gurteSeit, GURT_FRIST);
    const fz2 = fahrten.zustand;
    if (fz2.tonnen === 'um') dazu('tonnen', 'Mülltonnen', fz2.tonnenSeit, 75);
    if (fz2.grill === 'um') dazu('grill', 'Grill', fz2.grillSeit, 75);
    if (z.huefte === 'liegt') dazu('huefte', 'Dennis aufhelfen', z.huefteSeit, HUEFTE_FRIST, true);
    if ((z.waesche === 'gewaschen' || z.waesche === 'trocken') && z.waescheFertigSeit != null) dazu('waesche', 'Wäsche', z.waescheFertigSeit, WAESCHE_FRIST);
    if (jz.leiter === 'wartet' && jz.leiterSeit != null) dazu('leiter', 'Leiter', jz.leiterSeit, 45);
    if (z.kuehlOffenSeit != null && !z.dennisKuehl) dazu('kuehlschrank', 'Kühlschrank zu', z.kuehlOffenSeit, KUEHL_FRIST);
    kuehlFrist();
    werkzeugFrist(t);
    troedelUpdate(t, l.length);
    hueftenFrist(t); waescheFrist(t);
    ui.aufgabenIcons(z.vorbei ? [] : l);
    aufgabenListeAuffrischen();
  }
  // Spüldienst: geht zum Kühlschrank, nimmt alle Tassen mit (Küche im Wohnhaus hinten), Dennis freut sich
  async function spueldienstErledigen(figur, sagt) {
    if (sd.unterwegs) return false;
    sd.unterwegs = true;
    sagt();
    const k = welt.objekte.kuehlschrank.position;
    const hin = { x: k.x + 0.7, z: k.z + 0.2 };
    await Promise.race([figur.gehZu(hin.x, hin.z, 1.1), warte(12000)]);
    // nicht angekommen (unterbrochen oder sehr langsames Gerät): noch einmal, sonst direkt hinstellen
    if (Math.hypot(figur.wurzel.position.x - hin.x, figur.wurzel.position.z - hin.z) > 0.4) {
      await Promise.race([figur.gehZu(hin.x, hin.z, 1.1), warte(10000)]);
      if (Math.hypot(figur.wurzel.position.x - hin.x, figur.wurzel.position.z - hin.z) > 0.4) figur.wurzel.position.set(hin.x, 0, hin.z);
    }
    figur.dreheZu(k);
    await warte(900);
    // N4: herumstehende Tassen in der Werkstatt nimmt er gleich mit (wegräumen), nicht nur die auf dem Kühlschrank
    let rum = 0;
    for (const t of offeneTassen()) { if (welt.kuehlschrankVoll()) break; if (welt.tasseAufKuehlschrank(t) !== false) rum++; }
    const n = welt.tassenAbholen();
    klonk(0.12); setTimeout(() => klonk(0.1), 180); setTimeout(() => klonk(0.12), 380);
    ui.hinweis(`${SPUELDIENST[sd.id]} nimmt ${n} ${n === 1 ? 'Tasse' : 'Tassen'} mit in die Küche. Auf dem Kühlschrank ist wieder Platz.`, 3800);
    if (dennisSiehts()) {
      z.wut = Math.max(0, z.wut - 3);
      aktualisieren();
      setTimeout(() => dennisSagt(sag(DENNIS.spueldienstDanke), false, { prio: 1 }), 1400);
    }
    sd.unterwegs = false;
    return true;
  }
  async function jonnySpuelt() {
    if (jz.beschaeftigt || sd.unterwegs) return;
    jz.beschaeftigt = true;
    jz.stoertSeit = -1;
    await spueldienstErledigen(jonny, () => ui.jonnySagt(sag(JONNY.spueldienst)));
    await rausgehen(jonny, 'hinten');
    await warte(35000);
    if (!z.vorbei) { await reinkommen(jonny, 'hinten'); await Promise.race([jonny.heim(), warte(10000)]); }
    jz.beschaeftigt = false;
  }
  async function waldoSpuelt() {
    if (wz.beschaeftigt || sd.unterwegs) return;
    wz.beschaeftigt = true;
    await waldoAufstehen();
    wz.ort = null;
    await spueldienstErledigen(waldo, () => ui.waldoSagt(sag(WALDO.spueldienst)));
    await waldoWeg();
    wz.naechsterBesuch = sekundenSeitStart() + 90 + Math.random() * 90;
    wz.beschaeftigt = false;
  }
  const kumpelSagt = (text) => text && ui.hinweis(`${SPUELDIENST[sd.id]}: „${text}“`, 3800);
  async function kumpelSpuelt() {
    const f = kumpels.alle[sd.id];
    if (!(await spueldienstErledigen(f, () => kumpelSagt(sag(KUMPEL.spueldienst))))) return;
    await rausgehen(f, 'hinten');
    sd.kumpelDa = false;
    sd.kumpelAb = sekundenSeitStart() + 120 + Math.random() * 60;
  }
  // Jonas, David oder Joel (wer Spüldienst hat) kommt ab und zu kurz auf einen Kaffee vorbei
  function spueldienstUpdate() {
    if (!audioFrei()) return; // Bug (Sound) / Audio-Regel: keine Besuche, solange etwas mit Ton läuft
    if (!kumpels || !kumpels.alle[sd.id] || sd.kumpelDa || sd.unterwegs || (sd.id === 'david' && dv.da) || (sd.id === 'jonas' && metall.jonasDa)) return;
    const t = sekundenSeitStart();
    if (t < sd.kumpelAb) return;
    sd.kumpelAb = t + 150 + Math.random() * 90;
    kumpelBesuch();
  }
  async function kumpelBesuch() {
    const f = kumpels.alle[sd.id];
    sd.kumpelDa = true;
    await reinkommen(f, Math.random() < 0.5 ? 'hinten' : 'feldweg');
    await Promise.race([f.gehZu(-3.2, 1.7, 1.1), warte(10000)]);
    f.dreheZu(kamera.position);
    kumpelSagt(sag(KUMPEL.hallo));
    const ende = sekundenSeitStart() + 60 + Math.random() * 40;
    while (sekundenSeitStart() < ende && !z.vorbei) {
      await warte(1000);
      if (sd.unterwegs || !sd.kumpelDa) return; // Spüldienst läuft: der geht danach selbst
    }
    await rausgehen(f, Math.random() < 0.5 ? 'hinten' : 'feldweg');
    sd.kumpelDa = false;
  }
  // Jonny oder Waldo bringen ab und zu eine Tasse mit und stellen sie irgendwo ab
  function besuchBringtTasse(wer) {
    if (Math.random() > 0.4) return;
    const t = welt.neueTasse(wer.position);
    if (t && dennisSiehts() && Math.random() < 0.5) setTimeout(() => dennisSagt(sag(DENNIS.tasseMitgebracht), true, { prio: 0 }), 1500);
  }
  // Dennis läuft hin; dauert es viel zu lange (langsames Gerät), steht er danach direkt dort.
  // false nur, wenn ihn etwas anderes unterbrochen hat (neues Ziel, hinsetzen ...)
  async function dennisLaufZu(x, zz, tempo) {
    const weit = Math.hypot(dennis.position.x - x, dennis.position.z - zz);
    const ok = await Promise.race([dennis.gehZu(x, zz, tempo), warte(3000 + (weit / tempo) * 2000).then(() => 'spaet')]);
    if (ok === 'spaet') { dennis.springZu(x, zz); return true; }
    return ok;
  }
  // ---------- Dennis ruft zwischendurch selbst an (Handy am Ohr, steht still, brabbelt) ----------
  const telefonReihe = [];
  // nach dem Telefonieren wieder rein (nur wenn er noch draußen ist und nichts anderes ihn geholt hat)
  async function telefonRein() {
    if (dennis.modus === 'normal' && welt.istDraussen(dennis.position.x, dennis.position.z)) {
      for (const p of [{ x: -0.35, z: 5.0 }, { x: -0.35, z: 3.0 }]) {
        if (!(await dennisLaufZu(p.x, p.z, 1.4))) break;
      }
    }
    z.dennisDraussen = false;
    if (dennis.modus === 'normal') dennis.heim();
  }
  async function dennisTelefoniert() {
    z.telefon = true;
    // zum Telefonieren geht er raus vor die Werkstatt
    z.dennisDraussen = true;
    for (const p of [{ x: -0.35, z: 3.0 }, { x: -0.35, z: 5.0 }, { x: -1.6 + Math.random() * 2.4, z: 6.4 + Math.random() * 1.2 }]) {
      if (!(await dennisLaufZu(p.x, p.z, 1.3)) || dennis.modus !== 'normal') break;
    }
    dennis.telefon(true);
    // wählen und warten, bis jemand rangeht (ohne Piepen: die Handy-Töne klangen wie Waldos Handy)
    await warte(3500);
    if (!dennis.telefoniert || dennis.modus !== 'normal' || z.vorbei) {
      dennis.telefon(false);
      await telefonRein();
      z.telefon = false;
      z.naechstesTelefon = sekundenSeitStart() + 60;
      return;
    }
    // jedes Gespräch erst wieder, wenn alle anderen dran waren
    if (!telefonReihe.length) telefonReihe.push(...DENNIS.telefon.map((_, i) => i).sort(() => Math.random() - 0.5));
    const satz = DENNIS.telefon[telefonReihe.shift()];
    for (const zeile of satz) {
      if (!dennis.telefoniert || dennis.modus !== 'normal' || z.vorbei) break;
      if (!zeile) continue; // Zeile im Spiel ausgeschaltet (imgame.js)
      await dennisSagt(zeile, false, { prio: 0, minMs: 3200 });
      await warte(900 + Math.random() * 800);
    }
    dennis.telefon(false);
    await telefonRein();
    z.telefon = false;
    z.naechstesTelefon = sekundenSeitStart() + 180 + Math.random() * 60;
  }
  function telefonUpdate() {
    const t = sekundenSeitStart();
    if (z.naechstesTelefon === undefined) z.naechstesTelefon = 120 + Math.random() * 60;
    if (z.telefon || z.vorbei || t < z.naechstesTelefon) return;
    const frei = dennis.modus === 'normal' && dennis.wurzel.visible && !dennis.geht && !z.aufKlo && !z.hula && !z.beschaeftigt && !z.dennisRaeumt
      && !buehneBelegt() && z.mittag !== 'gerade' && !z.dennisFegt && !z.dennisLoescht && z.feuer !== 'brennt' && z.leck !== 'spritzt';
    if (!frei || !ruhig() || z.motorhaube) { z.naechstesTelefon = t + 8; return; }
    dennisTelefoniert();
  }
  // Ärger, Fehler oder Wegrennen beendet das Telefonat sofort
  function telefonAuflegen() { if (dennis.telefoniert) dennis.telefon(false); }
  // ---------- Nebenaufgabe Bitsatz (muss man selbst entdecken) ----------
  async function bitsatzSortieren() {
    if (z.bitsatz === 'sortiert') return;
    steuerung.sperre(true);
    z.beschaeftigt = true;
    const e = await bitsatzSpiel();
    steuerung.sperre(false);
    z.beschaeftigt = false;
    if (!e || e.abgebrochen) return;
    z.bitsatz = 'sortiert';
    welt.bitsatzOrdnen();
    z.wut = Math.max(0, z.wut - 8);
    aktualisieren();
    jingle(true);
    await lob(sag(DENNIS.bitsatzLob));
  }
  // ---------- Waldos nasser Akkuschrauber ----------
  async function waldoAkkuschrauber() {
    if (waldoDa() || wz.beschaeftigt) return;
    wz.beschaeftigt = true;
    wz.akkuAb = Infinity;
    const akku = welt.objekte.akkuschrauber;
    waldo.haltung('stehen');
    waldo.trage(akku);
    await waldoKommt(1.2);
    const d = dennis.position;
    await Promise.race([waldo.gehZu(d.x + 0.7, d.z + 0.5, 1.3), warte(14000)]);
    waldo.dreheZu(dennis.position);
    dennis.schaue(waldo.position);
    ui.waldoSagt(sag(WALDO.akkuFrage), 4500);
    await warte(2600);
    dennis.stimmung('skeptisch');
    await dennisSagt(sag(DENNIS.nichtMeineBranche), false, { prio: 2, minMs: 2200 });
    ui.waldoSagt(sag(WALDO.akkuTrotzdem), 3500);
    await Promise.race([waldo.gehZu(0.85, -2.2, 1.3), warte(14000)]);
    waldo.dreheZu(new THREE.Vector3(0.85, 0, -3));
    await warte(500);
    waldo.trage(null);
    welt.akkuAufWerkbank();
    klonk(0.3);
    z.akku = 'liegt';
    z.akkuSeit = sekundenSeitStart();
    z.akkuMecker = 0;
    aktualisieren();
    if (!z.vorbei) { aerger(5); dennis.stimmung('sauer'); dennisSagt(sag(DENNIS.akkuAufWerkbank), true, { prio: 2 }); }
    ui.hinweis('Waldos nasser Akkuschrauber liegt jetzt auf Dennis\' Werkbank. Vielleicht kriegst du ihn wieder hin?', 5000);
    await waldoWeg(1.3);
    wz.naechsterBesuch = Math.max(wz.naechsterBesuch, sekundenSeitStart() + 90);
    wz.beschaeftigt = false;
  }
  async function akkuReparieren() {
    if (z.akku !== 'liegt') return;
    steuerung.sperre(true);
    z.beschaeftigt = true;
    const e = await akkuschrauberSpiel();
    steuerung.sperre(false);
    z.beschaeftigt = false;
    if (!e || e.abgebrochen) return;
    z.akku = 'repariert';
    welt.akkuRepariert();
    z.wut = Math.max(0, z.wut - 8);
    aktualisieren();
    jingle(true);
    await lob(sag(DENNIS.akkuLob));
  }
  function akkuUpdate() {
    if (z.akku !== 'liegt' || z.vorbei || z.akkuMecker >= 2) return;
    const t = sekundenSeitStart();
    if (t - z.akkuSeit < 60 + z.akkuMecker * 70) return;
    if (!normalOderTanzt() || z.aufKlo || z.beschaeftigt || !ruhig() || !dennisSiehts()) return;
    if (weitDraussenLassen()) { z.akkuSeit += 40; return; }
    z.akkuMecker++;
    aerger(2);
    dennisSagt(sag(DENNIS.akkuMecker), true, { prio: 0 });
  }
  function waldoUpdate() {
    akkuUpdate();
    tassenUpdate();
    telefonUpdate();
    if (dennis.telefoniert && (dennis.modus !== 'normal' || z.beschaeftigt)) telefonAuflegen();
    // Bug (Sound): während Dennis telefoniert, keine neuen zufälligen Ereignisse (Besuche, Kitzeln, Pumpe …), sonst ist es
    // vom Ton her zu verwirrend. Was schon läuft, läuft weiter; Neues startet erst nach dem Auflegen.
    if (z.telefon) return;
    davidUpdate();
    torbenUnfallUpdate();
    pumpeUpdate();
    if (wz.beschaeftigt || z.vorbei) return;
    const t = sekundenSeitStart();
    const dennisFrei = audioFrei() && dennis.modus === 'normal' && dennis.wurzel.visible && !z.aufKlo && !z.hula && !z.dennisFegt && !z.dennisLoescht && !z.beschaeftigt && !buehneBelegt() && z.feuer !== 'brennt' && z.leck !== 'spritzt' && !z.motorhaube;
    if (!waldoDa()) {
      if (t > wz.pumpeAb && dennisFrei && schaffbar('pumpe', [dennis.position], 120, 30)) { kackePumpe(); return; }
      if (wz.pumpe === 'weg' && t > wz.pumpeZurueckAb && dennisFrei) { waldoPumpeZurueck(); return; }
      if (t > wz.akkuAb && dennisFrei && !jz.da && inHoerweite()) { waldoAkkuschrauber(); return; }
      if (t > wz.naechsterBesuch) {
        // ist Jonny da, kommt Waldo meist später (die beiden sind selten gleichzeitig hier)
        if (jz.da && Math.random() > 0.15) wz.naechsterBesuch = t + 20;
        else if (!ruhigeLage() && !(z.ueberlappOk && !z.motorhaube)) wz.naechsterBesuch = t + 20;
        else waldoBesuch();
      }
      return;
    }
    if (t > wz.bleibtBis) { waldoGeht(sag(WALDO.tschuess)); return; }
    if (t > wz.naechsterMecker && dennisSiehts() && ruhig() && !z.beschaeftigt && !z.motorhaube && normalOderTanzt()) {
      wz.naechsterMecker = t + 30 + Math.random() * 20;
      if (weitDraussenLassen()) return;
      aerger(2);
      dennisSagt(sag(DENNIS.waldoMecker), true, { prio: 0 });
    }
  }
  function jonnyUpdate() {
    if (z.vorbei || jz.beschaeftigt || z.telefon) return; // Bug (Sound): beim Telefonieren nicht stören
    const t = sekundenSeitStart();
    if (!jz.da) {
      // zurück, sobald Waldo weg ist (nur selten sind beide gleichzeitig da)
      if (jz.draussen && t > jz.zurueckAb) {
        if (waldoDa() && Math.random() > 0.15) jz.zurueckAb = t + 15;
        else jonnyRein();
      }
      return;
    }
    if (z.beschaeftigt) return;
    if (t > jz.naechstesRaus && !waldoDa()) { jonnyRaus(); return; }
    const dennisFrei = dennis.modus === 'normal' && dennis.wurzel.visible && !z.aufKlo && !z.hula && !z.dennisFegt && !z.dennisLoescht && !buehneBelegt();
    if (z.motorhaube) return; // Paket 10: während der Motorhaube keine Aktionen, die den Spieler fordern
    if (!audioFrei()) return; // Audio-Regel: Jonny wartet, bis gerade nichts mit Ton läuft
    if (jz.leiter === 'nie' && t > jz.leiterAb && schaffbar('leiter', [jonny.position], 45, 12)) { jonnyLeiterHolen(); return; }
    if (t > jz.naechstesBier && schaffbar('kuehl', [KUEHLSCHRANK_VOR], KUEHL_FRIST, 3)) { jz.naechstesBier = t + 70 + Math.random() * 60; jonnyBier(false); return; }
    if (dennisFrei && t > jz.naechstesKitzeln && inHoerweite()) { jz.naechstesKitzeln = t + 120 + Math.random() * 90; jonnyKitzelt(); return; }
    const st = steuerung.station();
    if ((st === 'werkbank' || st === 'schweiss') && t > jz.naechstesStoeren) { jz.naechstesStoeren = t + 100 + Math.random() * 60; jonnyStoert(); }
  }

  // ---------- Klicks auf Objekte ----------
  function wegFrei(a, b) {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.2);
    for (let i = 1; i <= n; i++) {
      const x = a.x + (b.x - a.x) * i / n, zz = a.z + (b.z - a.z) * i / n;
      if (!welt.begehbar(x, zz, 0.25)) return false;
      for (const h of welt.hindernisse) if (!h.niedrig && inHindernis(h, x, zz, 0.2)) return false;
    }
    return true;
  }
  async function hinZu(info, obj) {
    if (info.station) {
      await gehZuStation(info.station);
      return;
    }
    const ziel = new THREE.Vector3();
    obj.getWorldPosition(ziel);
    const p = kamera.position;
    const d = Math.hypot(ziel.x - p.x, ziel.z - p.z);
    if (d > 2.2) {
      const richtung = new THREE.Vector3(p.x - ziel.x, 0, p.z - ziel.z).normalize();
      const stand = [ziel.x + richtung.x * 1.3, AUGENHOEHE, ziel.z + richtung.z * 1.3];
      const blick = [ziel.x, ziel.y + (info.id === 'dennis' ? 1.5 : 0), ziel.z];
      // nur hinlaufen, wenn der Weg frei ist (nicht durch Zäune, Wände, Möbel: sonst landet man z. B. im Kuhgehege)
      if (wegFrei(p, { x: stand[0], z: stand[2] })) await steuerung.fahreZu(stand, blick);
      else await steuerung.dreheZu(new THREE.Vector3(...blick), 0.3);
    }
  }

  // ---------- Kaffeeecke, Box, Licht, Besen, Hüfte ----------
  async function kaffeeKochen() {
    if (hand.item) { ui.hinweis('Leg erst ab, was du in der Hand hast.'); return; }
    z.beschaeftigt = true;
    steuerung.sperre(true);
    const e = await kaffeeSpiel();
    steuerung.sperre(false);
    z.beschaeftigt = false;
    if (!e || e.abgebrochen) return;
    z.kaffeeStaerke = e.loeffel;
    z.kaffeeInHand = true;
    z.kaffeeMilch = false;
    hand.nimm('kaffee', hand.becher);
    handleisteZeigen();
    ui.hinweis(z.milchGezeigt ? 'Kaffee in der Hand. Ab zu Dennis damit.' : 'Kaffee in der Hand. Ab zu Dennis damit. Auf dem Kaffeetisch steht übrigens Milch (anklicken, solange du den Kaffee hältst).', z.milchGezeigt ? 3000 : 6000);
    z.milchGezeigt = true;
  }

  function milchRein() {
    z.kaffeeMilch = true;
    blip(500, 0.06);
    ui.hinweis('Schuss Milch rein. Sieht gleich viel freundlicher aus.');
  }

  async function wutPlus(f) {
    z.wut = Math.min(100, z.wut + f.wut * multi);
    z.wutMax = Math.max(z.wutMax, z.wut);
    if (!z.fehler.includes(f.name)) z.fehler.push(f.name);
    ui.wutZeigen(z.wut, stimmungAusWut());
    ui.wutWackeln();
    if (z.wut >= 100) { z.beschaeftigt = true; await rausgeflogen(); return true; }
    vielleichtAusraster();
    return false;
  }

  // Kaffee weggeworfen oder fallen gelassen: Becher ist leer, man kann neuen kochen
  function kaffeeWeg() {
    z.kaffeeInHand = false;
    z.kaffeeMilch = false;
  }
  async function kaffeeGeben() {
    const milch = z.kaffeeMilch;
    z.kaffeeInHand = false;
    hand.weg();
    handleisteZeigen();
    z.kaffeeMilch = false;
    z.kaffees++;
    z.kaffeesSeitKlo++;
    if (milch) {
      if (await wutPlus(FEHLER.milch)) return;
      kloPause(DENNIS.kaffee.milch, false);
      return;
    }
    if (z.kaffeesSeitKlo >= 3) {
      if (await wutPlus(FEHLER.kaffeeZuviel)) return;
      kloPause(DENNIS.kaffee.genug, false);
      return;
    }
    if (z.kaffees === 1) z.wut = Math.max(0, z.wut - 20);
    // hat er gerade gegähnt, wirkt der Kaffee besser
    const muede = sekundenSeitStart() < (z.muedeBis ?? 0);
    if (muede) { z.wut = Math.max(0, z.wut - 10); z.muedeBis = 0; }
    dennis.stimmung('froh');
    jingle(true);
    aktualisieren();
    ui.lobZeigen(muede ? sag(DENNIS.kaffeeMuede) : z.kaffeesSeitKlo === 1 ? sag(DENNIS.kaffee.danke) : sag(DENNIS.kaffee.nochmal));
    dennis.stimmung('ruhig');
  }

  // Ist der Spieler nah genug bei Dennis, dass der etwas mitbekommt? Weit weg (über 14 m) nie, durch die Wand
  // (einer drinnen, einer draußen) nur auf kurze Entfernung (unter 5 m, z. B. am Tor)
  // Normal oder gerade am Tanzen: beim Tanzen gelten Wut-Quellen genauso wie sonst (kein Schlupfloch)
  const normalOderTanzt = () => dennis.modus === 'normal' || dennis.modus === 'tanzen';
  function spielerNah() {
    const p = kamera.position, d = dennis.position;
    const ab = Math.hypot(p.x - d.x, p.z - d.z);
    if (ab > 14) return false;
    return ab < 5 || bereich(p.x, p.z) === bereich(d.x, d.z);
  }
  // Joel 16.12.: Ereignisse mit Frist starten erst, wenn man es von dort, wo man gerade ist, realistisch schafft.
  // Gerechnet wird der echte Weg (um Wände herum, durch Türen) im normalen Gehtempo (ohne Sprint) über alle nötigen
  // Stationen (z. B. erst Feuerlöscher, dann Feuer), plus Zeit für die Handgriffe. Das muss in 70 % der Frist passen.
  // Kurze Frist (Feuer 16 s) = man muss nah dran sein; lange Frist (Spanngurte 90 s) = es darf auch weiter weg sein.
  const GEH_TEMPO = 2.4;
  const schaffbarMerk = new Map();
  function ortVon(o) {
    if (!o) return null;
    if (o.isObject3D) { if (hand.item?.obj === o) return null; const v = new THREE.Vector3(); o.getWorldPosition(v); return { x: v.x, z: v.z }; }
    return o;
  }
  function wegLaenge(ziele) {
    let p = { x: kamera.position.x, z: kamera.position.z }, l = 0;
    for (const ziel of ziele.map(ortVon).filter(Boolean)) {
      let q = p;
      for (const w of wegNach(p, ziel)) { l += Math.hypot(w.x - q.x, w.z - q.z); q = w; }
      p = ziel;
    }
    return l;
  }
  function schaffbar(name, ziele, frist, handgriffe = 4) {
    // höchstens zweimal pro Sekunde neu rechnen (die Wegsuche ist nicht ganz billig)
    const jetzt = performance.now(), m = schaffbarMerk.get(name);
    if (m && jetzt - m.t < 500) return m.ok;
    const ok = wegLaenge(ziele) / GEH_TEMPO + handgriffe <= frist * 0.7;
    schaffbarMerk.set(name, { t: jetzt, ok });
    return ok;
  }
  // Ereignisse ohne Frist (Kitzeln, Stören, Besuch): nur, wenn man Dennis gerade hören kann
  function inHoerweite() { return dennis.wurzel.visible && hoeren(kamera.position, dennis.position).gain > 0.05; }
  // Kriegt Dennis gerade mit, was man macht? (nicht beim Schlafen, nicht auf dem Klo, nicht weit weg oder hinter der Wand)
  function dennisSiehts() {
    return dennis.wurzel.visible && dennis.modus !== 'schlafen' && !z.aufKlo && spielerNah();
  }
  // Werkstatt-Geräusche (Klonken, Scheppern) hört man draußen nur leise, weit weg gar nicht
  function werkstattLaut() {
    const p = kamera.position;
    if (bereich(p.x, p.z) !== 'draussen') return 1;
    return Math.pow(Math.max(0, Math.min(1, 1 - (Math.hypot(p.x, p.z) - 3) / 9)), 2);
  }
  function klonk(lautst = 0.6) {
    const l = lautst * werkstattLaut();
    if (l > 0.02) klonkRoh(l);
  }
  // Spieler ist weit draußen (mehr als ca. 18 m von der Werkstatt): Werkstatt-Ärger kommt dann seltener (meist ausgelassen)
  function weitDraussenLassen() {
    const p = kamera.position;
    return welt.istDraussen(p.x, p.z) && Math.hypot(p.x, p.z) > 18 && Math.random() < 0.7;
  }

  async function kiwiEssen() {
    if (z.kiwisWeg >= 6) { ui.hinweis('Keine Kiwis mehr da.'); return; }
    z.kiwisWeg++;
    welt.kiwisZeigen(6 - z.kiwisWeg);
    mampfen();
    if (!dennisSiehts()) { ui.hinweis('Heimlich eine Kiwi gegessen. Dennis hat nix gemerkt.'); return; }
    z.kiwisGegessen++;
    // die ersten beiden erlaubt Dennis: kein Spruch, nur das Bissgeräusch
    if (z.kiwisGegessen <= 2) {
      ui.hinweis(z.kiwisGegessen === 1 ? 'Lecker. Dennis nickt.' : 'Noch eine. Dennis zieht die Augenbraue hoch.');
    } else {
      await fehler('kiwi', z.kiwisWeg >= 6 ? DENNIS.kiwi.leer : undefined);
    }
  }

  function musikUmschalten() {
    // N4: nach seiner Tanzpause lässt Dennis die Box eine Weile nicht wieder an (er macht sie selbst aus: z.boxDennis)
    if (!z.musik && !z.boxDennis && sekundenSeitStart() < (z.boxGesperrtBis || 0)) {
      ui.hinweis('Dennis braucht gerade eine Pause. Die Box bleibt erstmal aus.', 2800);
      return;
    }
    z.musik = !z.musik;
    schalterKlick();
    if (z.musik) {
      technoAn();
      welt.boxTakt(technoBeat);
      ui.hinweis('Bumm. Bumm. Bumm.');
      // Musik an, während Dennis Mittagspause macht oder schläft: er wird wach und sauer
      if (z.mittag === 'gerade' && (dennis.modus === 'sitzen' || dennis.modus === 'schlafen')) {
        mittagGeweckt = true;
        dennis.aufstehen(welt.SOFA.x, welt.SOFA.vorneZ);
        dennis.mittagspause(false);
        welt.objekte.brotdose.visible = true;
        z.mittag = 'erledigt';
        // er macht die Musik selbst aus und hat danach ein paar Minuten keine Lust zu tanzen
        z.keinTanzBis = sekundenSeitStart() + 180 + Math.random() * 60;
        fehler('musikPause').then(() => dennisMachtMusikAus(false));
      } else if (sekundenSeitStart() < (z.keinTanzBis || 0)) {
        // wieder an, obwohl er gerade keine Lust hat: sauer, bis er sie selbst ausmacht
        dennisMachtMusikAus(true);
      }
    } else {
      technoAus();
      welt.boxTakt(null);
    }
  }

  // Dennis geht zur Box und macht die Musik aus; nochmal=true: der Spieler hat sie wieder angemacht (meckern, Wut)
  async function dennisMachtMusikAus(nochmal) {
    if (z.musikAusGang) return;
    z.musikAusGang = true;
    if (nochmal) { aerger(5); dennisSagt(sag(DENNIS.musikWiederAn), true, { prio: 2 }); }
    else dennisSagt(sag(DENNIS.musikMachIchAus), true, { prio: 2 });
    // warten, bis er frei ist (Ausraster, Aufstehen), dann hin; solange die Musik läuft, steigt die Wut
    for (let i = 0; i < 30 && (z.beschaeftigt || dennis.modus !== 'normal' || buehneBelegt()) && z.musik && !z.vorbei; i++) {
      await warte(1000);
      if (nochmal && i % 8 === 7) aerger(3);
    }
    const B = BOX_VOR;
    if (z.musik && !z.vorbei) {
      await Promise.race([dennis.gehZu(B.x, B.z, 2.4), warte(9000)]);
      if (z.musik) { dennis.wurzel.rotation.y = -Math.PI / 2; musikUmschalten(); } // Blick zur Box (-x)
    }
    z.musikAusGang = false;
    if (!z.vorbei) await Promise.race([dennis.heim(), warte(9000)]);
  }

  // N4: Dennis hört selbst auf zu tanzen: nach 60–100 s Tanzen oder wenn er dabei gestört wurde. Er sagt Bescheid, macht
  // die Musik aus, und die Box ist 2,5–3,5 min gesperrt (z.boxGesperrtBis, auch kein Tanzen: z.keinTanzBis)
  async function tanzPause() {
    if (z.tanzPauseLaeuft || z.vorbei) return;
    z.tanzPauseLaeuft = true;
    z.tanzZeit = 0; z.tanzEnde = null; z.tanzGestoert = false;
    const bis = sekundenSeitStart() + 150 + Math.random() * 60;
    z.keinTanzBis = bis; z.boxGesperrtBis = bis;
    if (dennis.modus === 'tanzen') dennis.setzeModus('normal');
    dennisSagt(sag(DENNIS.tanzPause), false, { prio: 1 });
    if (z.musik && !z.musikAusGang) {
      z.musikAusGang = true;
      await Promise.race([dennis.gehZu(BOX_VOR.x, BOX_VOR.z, 2.4), warte(9000)]);
      if (z.musik && !z.vorbei) { dennis.wurzel.rotation.y = -Math.PI / 2; z.boxDennis = true; musikUmschalten(); z.boxDennis = false; }
      z.musikAusGang = false;
      if (!z.vorbei) await Promise.race([dennis.heim(), warte(9000)]);
    }
    z.tanzPauseLaeuft = false;
  }

  function lichtUmschalten() {
    z.licht = !z.licht;
    // Paket Sounds und 4 Sätze: 0055 Lichtschalter (Aufnahme), sonst das live erzeugte Klicken
    if (!fxEinmal('0055', 0.8)) schalterKlick();
    welt.licht(z.licht);
    z.lichtAusSeit = 0;
  }

  // Fegen wie echt: Besen in der Hand, E gedrückt halten und über den Dreck gehen; der Besen schwingt, Dreck wird vor
  // einem hergeschoben und verschwindet, dazu Staub und Kehrgeräusch. Ist alles weg: Lob, Wut sinkt.
  let fegeLauf = null;
  function fegen() {
    if (!welt.dreck) { ui.hinweis('Ist schon sauber.'); return; }
    if (hand.item?.id !== 'besen') {
      if (hand.item) { ui.hinweis('Erst die Hände frei machen, dann den Besen nehmen.'); return; }
      aufnehmen('besen', welt.objekte.besen);
      ui.hinweis('E gedrückt halten und über den Dreck gehen.', 3200);
      return;
    }
    if (!fegeLauf) fegeLauf = { w: 0, ton: dauerTon('gas', 0.35), staub: 0 };
  }
  function fegeStopp() {
    if (!fegeLauf) return;
    fegeLauf.ton.stopp();
    fegeLauf = null;
    hand.fegeSchwung(0);
  }
  function fegeUpdate(dt) {
    if (!fegeLauf) return;
    if (hand.item?.id !== 'besen' || z.beschaeftigt || z.vorbei) { fegeStopp(); return; }
    const f = fegeLauf;
    f.w += dt * 9;
    hand.fegeSchwung(f.w);
    const r = steuerung.blickRichtung();
    const l = Math.hypot(r.x, r.z) || 1;
    const p = { x: kamera.position.x + (r.x / l) * 0.9, z: kamera.position.z + (r.z / l) * 0.9 };
    const menge = welt.kehre(p, r.x / l, r.z / l, 1.0, dt);
    f.ton.staerke && f.ton.staerke(menge > 0 ? 1 : 0.2);
    f.staub += dt;
    if (menge > 0 && f.staub > 0.15) { f.staub = 0; welt.staub && welt.staub(p.x, p.z); }
    // N4: solange man fegt, wartet Dennis (sonst kam er mitten im Fegen und „musste selbst fegen“);
    // sind nur noch ein paar Krümel übrig (höchstens 20 %), ist der Boden sauber
    if (menge > 0) z.dreckSeit = Math.max(z.dreckSeit || 0, sekundenSeitStart() - 10);
    if (welt.dreck && welt.dreck <= Math.max(2, Math.floor(welt.dreckStart * 0.2))) welt.dreckWeg();
    if (!welt.dreck) {
      fegeStopp();
      z.gefegt = true;
      z.wut = Math.max(0, z.wut - 8);
      aktualisieren();
      ui.hinweis('Boden ist sauber.');
      ui.lobZeigen(sag(DENNIS.fegen));
    }
  }

  // ---------- Dennis fegt selbst, wenn der Dreck zu lange liegt ----------
  const warte = (ms) => new Promise((r) => setTimeout(r, ms));
  function nebenDing(obj) {
    const p = new THREE.Vector3();
    obj.getWorldPosition(p);
    return { x: THREE.MathUtils.clamp(p.x, -4.35, 4.35), z: THREE.MathUtils.clamp(p.z, -3.35, 3.35) };
  }
  async function dennisFegt() {
    const besen = welt.objekte.besen;
    if (hand.item?.id === 'besen') {
      z.dreckSeit = sekundenSeitStart();
      dennisSagt(sag(DENNIS.besenInDerHand), false, { prio: 1 });
      return;
    }
    z.dennisFegt = true;
    zuSpaet('Dennis fegt selbst');
    if (dennis.modus === 'tanzen') dennis.setzeModus('normal');
    const abbruch = () => {
      dennis.besen(false);
      dennis.setzeModus('normal');
      welt.zurueckAnDieWand(besen);
      z.dennisFegt = false;
    };
    const bp = nebenDing(besen);
    if (!(await dennis.gehZu(bp.x, bp.z, 1.3))) return abbruch();
    if (hand.item?.id === 'besen' || !welt.dreck) return abbruch();
    besen.visible = false;
    dennis.besen(true);
    const m = welt.dreckMitte;
    if (!m) return abbruch();
    if (!(await dennis.gehZu(m.x, m.z + 0.55, 1.2))) return abbruch();
    dennis.wurzel.rotation.y = Math.PI;
    dennis.setzeModus('fegen');
    const ton = await ortsTon('stimme/muell.mp3');
    await warte(5200);
    if (ton) ton.stopp();
    if (dennis.modus !== 'fegen') return abbruch();
    welt.dreckWeg();
    z.dennisHatGefegt = true;
    if (!(await wutPlus({ wut: 8, name: 'Dennis musste selbst fegen' }))) dennisSagt(sag(DENNIS.dreck.selbst), true, { prio: 1 });
    dennis.setzeModus('normal');
    if (!(await dennis.gehZu(welt.BESEN.x, welt.BESEN.z, 1.3))) return abbruch();
    abbruch();
    dennis.heim();
  }

  // ---------- Murmeln: Originaltöne, lauter je näher man ist ----------
  const MURMELN = []; // keine Zufalls-Murmler mehr: ansprechen2 kommt nur noch bei der Holzfigur
  // Sprüche, wenn man in Dennis' Nähe kommt: 1 = entspannt (nah zu hören), 2 = gereizt (auch weiter weg zu hören)
  const NAEHE_1 = ['stimme/naehe-1a.mp3', 'stimme/naehe-1b.mp3']; // ansprechen1, ansprechen11
  const NAEHE_2 = ['stimme/naehe-2b.mp3', 'stimme/naehe-2c.mp3']; // ansprechen22, 22222 (ansprechen2 nur bei der Holzfigur)
  let naechsterNaehe = 30;
  // Nur beim Tanzen (Box an): immer mal wieder dieser Spruch, sonst sagt er beim Tanzen nichts
  const TANZ_RUF = 'stimme/murmeln-8.mp3';
  let naechsterTanzRuf = 0;
  let murmelTon = null;
  let naechstesMurmeln = 20;
  let letzterMurmel = -1;
  // Je näher, desto lauter; auch in der hintersten Ecke noch hörbar (größere Reichweite = lauter aus der Ferne)
  function lautstaerkeNachAbstand(reichweite = 5.5) {
    return Math.min(1.15, 0.95 * hoerGain()); // Hörweite überall (drinnen wie draußen), Regel in hoerweite.js
    const d = Math.hypot(kamera.position.x - dennis.position.x, kamera.position.z - dennis.position.z);
    // N4: weit weg (anderer Bereich oder über 14 m) wird Dennis leiser und ab 20 m ganz still (vorher blieb ein Rest von 0,3)
    const boden = !spielerNah() ? Math.max(0, 0.3 * (1 - (d - 8) / 12)) : reichweite >= 8 ? 0.3 : 0.2;
    return Math.max(boden, Math.min(1.15, 1.6 / (d + 0.4)));
  }
  async function ortsTon(url, reichweite = 5.5) {
    const t = await stimmeAbspielen(url, lautstaerkeNachAbstand(reichweite), { nurWennStill: true });
    if (!t) return null;
    t.reichweite = reichweite;
    murmelTon = t;
    t.fertig.then(() => { if (murmelTon === t) murmelTon = null; });
    return t;
  }
  async function murmeln() {
    if (!MURMELN.length) return;
    let n;
    do { n = Math.floor(Math.random() * MURMELN.length); } while (n === letzterMurmel && MURMELN.length > 1);
    letzterMurmel = n;
    const t = await ortsTon(MURMELN[n]);
    if (t) t.murmeln = true;
  }

  // Klo: regulär ("Warte kurz!", danach entspannter) oder von uns ausgelöst (Kaffee, Milch). Blockiert nichts.
  async function kloPause(text = DENNIS.klo, regulaer = true) {
    if (regulaer) z.klo = 'erledigt';
    if (dennis.modus !== 'normal') dennis.aufstehen();
    // erst Bescheid sagen (Dennis bleibt kurz stehen), dann rennt er raus
    await dennisSagt(text, !regulaer, { prio: regulaer ? 1 : 2 });
    z.aufKlo = true;
    ui.pauseZeigen(true, 'Dennis ist auf dem Klo: Arbeitspause, bis er zurück ist');
    await Promise.race([dennis.gehZu(welt.KLO.x, welt.KLO.z, regulaer ? 3.4 : 4.2), warte(6000)]);
    // Steht man selbst im Bad, wenn Dennis ankommt: zu spät, eingeschissen, sofort Rausschmiss
    if (welt.imBad(kamera.position.x, kamera.position.z) && !z.vorbei) {
      z.aufKlo = false;
      ui.pauseZeigen(false);
      z.wut = 100;
      z.wutMax = 100;
      z.fehler.push('Bad blockiert, als Dennis dringend musste');
      ui.wutZeigen(100, 'wut');
      dennis.stimmung('wut');
      await dennisSagt(sag(DENNIS.eingeschissen), true, { prio: 2, minMs: 3500 });
      z.beschaeftigt = true;
      await rausgeflogen(sag(DENNIS.eingeschissenRaus));
      return;
    }
    // durch die WC-Tür ins Bad, Tür zu (außer man steht selbst im Bad)
    await Promise.race([dennis.gehZu(welt.KLO_DRIN.x, welt.KLO_DRIN.z, 2.4), warte(2500)]);
    if (!welt.imBad(kamera.position.x, kamera.position.z) && !welt.inKloTuer(kamera.position.x, kamera.position.z)) welt.kloTuer(false);
    dennis.sichtbar(false);
    // Geräusch vom Klo (laut, abwechselnd die beiden Aufnahmen vom Betreiber)
    await warte(2500);
    if (!dennis.wurzel.visible) stimmeAbspielen(KLO_TOENE[(z.kloTon = (z.kloTon || 0) + 1) % KLO_TOENE.length], 1.4);
    await warte(3500 + Math.random() * 4000);
    if (!dennis.wurzel.visible) {
      // Spülung als Aufnahme (assets/klospuelung.mp3), sonst live erzeugt
      await spuelTon(Math.max(0.35, lautstaerkeNachAbstand()));
      await warte(2500);
    }
    welt.kloTuer(true);
    if (!dennis.wurzel.visible) {
      dennis.springZu(welt.KLO_DRIN.x, welt.KLO_DRIN.z);
      dennis.sichtbar(true);
      await Promise.race([dennis.gehZu(welt.KLO.x, welt.KLO.z, 2.4), warte(2500)]);
    }
    z.aufKlo = false;
    // ganz viel Pech: einmal pro Spiel ist danach das Klo verstopft
    if (z.verstopft === 'nie' && Math.random() < 0.3 && schaffbar('klo', [welt.objekte.poempel, welt.KLO], 70, 15)) {
      ui.pauseZeigen(false);
      z.kaffeesSeitKlo = 0;
      await kloVerstopft();
      return;
    }
    ui.pauseZeigen(false);
    z.kaffeesSeitKlo = 0;
    if (regulaer) {
      z.wut = Math.max(0, z.wut - 10);
      aktualisieren();
      dennisSagt(sag(DENNIS.kloZurueck), false, { prio: 1 });
    }
    await Promise.race([dennis.heim(), warte(9000)]);
  }

  // Mittagspause: aufs Sofa, Brotdose, Tomate, dann kurzer Mittagsschlaf. Blockiert nichts.
  let mittagGeweckt = false;
  async function mittagspause() {
    z.mittag = 'gerade';
    mittagGeweckt = false;
    const S = welt.SOFA;
    welt.objekte.brotdose.visible = false;
    dennis.mittagspause(true);
    const angekommen = await Promise.race([dennis.gehZu(S.x, S.vorneZ, 1.2), warte(7000).then(() => false)]);
    const abbruch = () => {
      dennis.aufstehen(S.x, S.vorneZ);
      welt.objekte.brotdose.visible = true;
      z.mittag = 'erledigt';
      dennis.heim();
    };
    if (z.mittag !== 'gerade') return;
    if (waldoDa() && wz.ort === 'sofa') {
      dennis.schaue(waldo.position);
      await sofaStreit();
      if (z.mittag !== 'gerade') return;
    }
    if (!angekommen && dennis.position.distanceTo(new THREE.Vector3(S.x, 0, S.vorneZ)) > 0.3) dennis.springZu(S.x, S.vorneZ);
    dennis.platziere(S.x, 0, S.sitzZ, Math.PI);
    dennis.setzeModus('sitzen');
    const essStart = performance.now();
    // Brotdose auf: sofort der Originalton (Brotdose, Tomaten, Bananen)
    await dennisSagt(DENNIS.tomate, false, { prio: 1 });
    await warte(Math.max(1500, 8000 - (performance.now() - essStart)));
    if (z.mittag !== 'gerade' || mittagGeweckt) return;
    dennis.mittagspause(false);
    welt.objekte.brotdose.visible = true;
    // hinlegen und schlafen
    // Hintern auf dem Polster, Kopf zur rechten Lehne, Füße auf der linken Lehne
    dennis.platziere(S.x + 0.03, 0, S.z - 0.02, -Math.PI / 2);
    dennis.sofa(true);
    dennis.setzeModus('schlafen');
    const schlafStart = performance.now();
    while (performance.now() - schlafStart < 22000) {
      await warte(300);
      if (mittagGeweckt || z.mittag !== 'gerade') return;
    }
    abbruch();
  }

  async function wecken() {
    mittagGeweckt = true;
    const S = welt.SOFA;
    dennis.aufstehen(S.x, S.vorneZ);
    welt.objekte.brotdose.visible = true;
    z.mittag = 'erledigt';
    await fehler('geweckt');
    dennis.heim();
  }

  // ---------- Hula-Hoop: Dennis holt sich ab und zu den Reifen (oder man bringt ihn) ----------
  const HULA_TON = 'stimme/murmeln-10.mp3'; // „hello fresh“, nur noch beim Hula-Hoop
  function reifenAnDerWand() {
    const r = welt.objekte.hulahup;
    return r.parent && r.visible && hand.item?.id !== 'hulahup' && r.position.distanceTo(r.userData.wand.pos) < 0.05;
  }
  // Minispiel: selbst Hula-Hoop machen und Dennis' Rekord knacken
  async function hulaRekord() {
    if (z.hula) { ui.hinweis('Dennis hat den Reifen gerade.'); return; }
    const r = welt.objekte.hulahup;
    if (hand.item?.id === 'hulahup') { hand.weg(); handleisteZeigen(); } else r.visible = false;
    steuerung.sperre(true);
    z.beschaeftigt = true;
    const e = await hulaSpiel();
    welt.zurueckAnDieWand(r);
    steuerung.sperre(false);
    z.beschaeftigt = false;
    if (e.runden > DENNIS_HULA_REKORD) {
      jingle(true);
      if (dennisSiehts()) { z.wut = Math.max(0, z.wut - 5); aktualisieren(); dennisSagt(sag(DENNIS.hula.gebrochen)); }
      else ui.hinweis(`${e.runden} Runden! Neuer Rekord. Schade, dass Dennis es nicht gesehen hat.`, 3500);
    } else if (dennisSiehts() && e.runden > 0) {
      dennisSagt(e.runden >= 30 ? sag(DENNIS.hula.knapp) : sag(DENNIS.hula.schwach));
    } else {
      ui.hinweis(`${e.runden} Runden. Dein Rekord: ${e.bester}.`);
    }
  }

  async function hulaHoop(selbstHolen = true) {
    z.hula = true;
    const r = welt.objekte.hulahup;
    if (selbstHolen) {
      const W = welt.HULA_PLATZ;
      const da = await Promise.race([dennis.gehZu(W.x, W.z, 1.3), warte(8000).then(() => null)]);
      if (da === false || !reifenAnDerWand()) { z.hula = false; dennis.heim(); return; }
      r.visible = false;
    } else {
      r.removeFromParent();
    }
    dennis.wurzel.rotation.y = Math.atan2(kamera.position.x - dennis.position.x, kamera.position.z - dennis.position.z);
    dennis.setzeModus('hula');
    const ton = await ortsTon(HULA_TON);
    if (ton) ton.hula = true;
    await warte(Math.max(5500, (ton?.dauer || 0) * 1000 + 1200));
    if (dennis.modus === 'hula') dennis.setzeModus('normal');
    // Reifen zurück an die Wand
    const W = welt.HULA_PLATZ;
    await Promise.race([dennis.gehZu(W.x, W.z, 1.3), warte(8000)]);
    welt.zurueckAnDieWand(r);
    z.hula = false;
    z.naechsterHula = sekundenSeitStart() + 90 + Math.random() * 60;
    dennis.heim();
  }

  // ---------- Feuer im Mülleimer ----------
  let feuerTon = null;
  // Grund: nach dem Flexen Funken, vorher hat Johnny seine Kippe reingeschnippt
  function feuerStart() {
    z.letztesEreignis = sekundenSeitStart();
    z.feuer = 'brennt';
    z.feuerGrund = z.geschnitten ? 'funken' : 'kippe';
    if (z.feuerGrund === 'kippe') { jonny.rauchen(false); z.jonnyRaucht = false; z.jonnyNaechsteKippe = sekundenSeitStart() + 90; setTimeout(() => ui.jonnySagt(sag(JONNY.feuer)), 6000); }
    z.feuerSeit = sekundenSeitStart();
    welt.feuer(true);
    feuerTon = dauerTon('schweissen', 1, { fx: '0030', fxLautst: 0.7 }); // Paket Sounds: 0030 Feuer knistert
    feuerTon.staerke(0.35);
    ui.hinweis('Es brennt! Der Mülleimer neben der Werkbank!');
    ui.warnung('feuer', true);
    // Dennis lässt es eine Weile brennen, bevor er selbst löscht (ist trotzdem nicht begeistert)
    setTimeout(() => { if (z.feuer === 'brennt') dennisLoescht(); }, 16000);
  }
  // Paket 7.4: solange es brennt und noch 5 s nach dem Löschen ist Sprühen kein „sinnlos leergesprüht“
  function loeschKulanz() { return z.feuer === 'brennt' || sekundenSeitStart() - (z.feuerAusSeit ?? -999) < 5; }
  function feuerAus() {
    z.feuer = 'aus';
    z.feuerAusSeit = sekundenSeitStart(); // 7.4: danach noch 5 s sprühen ohne Fehler
    ui.warnung('feuer', false);
    welt.feuer(false);
    if (feuerTon) { feuerTon.stopp(); feuerTon = null; }
  }
  async function dennisLoescht() {
    if (z.dennisLoescht || z.feuer !== 'brennt') return;
    z.dennisLoescht = true;
    zuSpaet('Dennis löscht selbst');
    dennisSagt(z.feuerGrund === 'kippe' ? sag(DENNIS.feuer.rufJohnny) : sag(DENNIS.feuer.ruf), true, { prio: 1 });
    if (z.huefte === 'liegt') { z.huefte = 'erledigt'; aerger(6); setTimeout(() => dennisSagt(sag(DENNIS.huefteTrotzdem), true, { prio: 1 }), 1500); }
    // aus Pause, Klo, Schlaf oder Liegen raus
    if (dennis.modus === 'sitzen' || dennis.modus === 'schlafen') { mittagGeweckt = true; z.mittag = 'erledigt'; welt.objekte.brotdose.visible = true; }
    if (dennis.modus !== 'normal') dennis.aufstehen(dennis.position.x, dennis.position.z);
    if (!dennis.wurzel.visible) { dennis.springZu(welt.KLO.x, welt.KLO.z); dennis.sichtbar(true); }
    dennis.besen(false);
    const F = welt.FEUER;
    const loescher = welt.objekte.feuerloescher;
    if (hand.item?.id === 'feuerloescher') {
      // Spieler hält den Löscher: Dennis drängelt, die Wut steigt, bis gelöscht ist
      dennisSagt(sag(DENNIS.feuer.duHastIhn), true);
      while (z.feuer === 'brennt' && hand.item?.id === 'feuerloescher') {
        await warte(9000);
        if (z.feuer !== 'brennt') break;
        if (await wutPlus({ wut: 5, name: 'Feuer brennen lassen' })) return;
        dennisSagt(sag(DENNIS.feuer.duHastIhn), true);
      }
      if (z.feuer !== 'brennt') { z.dennisLoescht = false; dennis.heim(); return; }
    }
    const L = nebenDing(loescher);
    await Promise.race([dennis.gehZu(L.x, L.z, 3.2), warte(6000)]);
    if (hand.item?.id === 'feuerloescher') { z.dennisLoescht = false; return dennisLoescht(); }
    if (z.feuer !== 'brennt') { z.dennisLoescht = false; dennis.heim(); return; }
    loescher.visible = false;
    dennis.feuerloescher(true);
    await Promise.race([dennis.gehZu(F.vorX, F.vorZ, 3.2), warte(7000)]);
    dennis.wurzel.rotation.y = Math.PI;
    const von = dennis.position.clone().add(new THREE.Vector3(0, 0.9, -0.3));
    welt.pulver(von, new THREE.Vector3(F.x, 0.6, F.z));
    const zisch = dauerTon('gas', 1, { fx: '0031', fxLautst: 0.8 }); // Paket Sounds: 0031 Löscher-Pulver
    await warte(1300);
    zisch.stopp();
    feuerAus();
    await warte(800);
    dennis.stimmung('sauer');
    if (!(await wutPlus(FEHLER.feuer))) dennisSagt(z.feuerGrund === 'kippe' ? sag(DENNIS.feuer.sauerJohnny) : sag(DENNIS.feuer.sauer), true);
    await warte(2500);
    const W = welt.LOESCHER;
    await Promise.race([dennis.gehZu(W.x, W.z, 1.6), warte(9000)]);
    dennis.feuerloescher(false);
    welt.zurueckAnDieWand(loescher);
    z.dennisLoescht = false;
    dennis.stimmung('ruhig');
    dennis.heim();
  }

  // Hüfte: Dennis humpelt auf freien Boden und legt sich dort hin (nicht unters Sofa)
  async function hueftePlatt() {
    z.huefte = 'geht';
    // erst still hinhumpeln und hinlegen, dann rufen und jammern
    const P = welt.HUEFTE_PLATZ;
    const da = await Promise.race([dennis.gehZu(P.x, P.z, 0.8), warte(9000).then(() => null)]);
    if (z.huefte !== 'geht') return;
    if (da === false) { z.huefte = 'nie'; return; }
    if (da === null) dennis.springZu(P.x, P.z);
    dennis.wurzel.rotation.y = P.dreh;
    dennis.setzeModus('liegen');
    z.huefte = 'liegt';
    z.huefteSeit = sekundenSeitStart();
    z.jammerTimer = 16;
    await warte(900);
    dennisSagt(sag(DENNIS.huefte.start), true, { prio: 1 });
    dennisSagt(DENNIS.huefte.jammern[0], true, { minMs: 8000, prio: 1 });
  }

  async function aufhelfen() {
    // Mit Werkzeug in der Hand geht das nicht. Kaffee, Wäschetasche und Sieb darf man dabei halten.
    if (hand.item && !['kaffee', 'waeschetasche', 'sieb'].includes(hand.item.id)) { ui.hinweis(`Mit ${hand.item.cfg.name} in der Hand? Erst ablegen (auf eine Fläche klicken) oder fallen lassen (G), dann Dennis aufhelfen.`, 3800); return; }
    z.huefte = 'erledigt';
    z.beschaeftigt = true;
    dennis.setzeModus('normal');
    await new Promise((r) => setTimeout(r, 900));
    z.wut = Math.max(0, z.wut - 12);
    dennis.stimmung('froh');
    jingle(true);
    ui.lobZeigen(sag(DENNIS.huefte.danke));
    setTimeout(() => { if (!z.beschaeftigt) dennis.stimmung('ruhig'); }, 4000);
    z.beschaeftigt = false;
    aktualisieren();
    dennis.heim();
  }

  // ---------- Dinge in der Hand ----------
  const AUFNEHMBAR = ['brille', 'handschuhe', 'helm', 'flex', 'edding', 'hammer', 'feuerloescher', 'besen', 'figur', 'handy', 'klemmbrett', 'hulahup', 'rohrzange', 'schlauch', 'poempel', 'creme', 'kackpumpe', 'tasse', 'maske', 'peitsche'];
  const ANZIEHBAR = ['brille', 'handschuhe', 'helm', 'maske'];
  let handyMal = 0;

  function handleisteZeigen() {
    const el = document.getElementById('handleiste');
    if (!el) return;
    steuerung.tempo = hand.schwer ? 0.6 : 1;
    const it = hand.item;
    if (!it) { el.classList.add('versteckt'); el.innerHTML = ''; return; }
    const cfg = it.cfg;
    const knoepfe = [];
    if (ANZIEHBAR.includes(it.id)) knoepfe.push(['anziehen', cfg.tragen || 'Anziehen', 'E']);
    else if (it.id === 'klemmbrett') { if (z.waesche === 'nie') knoepfe.push(['benutzen', 'Aufgabe übernehmen: 40-Grad-Wäsche', 'E']); }
    else if (it.id === 'sieb') knoepfe.push(['benutzen', z.sieb === 'hand' ? 'Am Kompressor ausblasen' : 'In den Trockner (Klick auf Trockner)', 'E']);
    else if (cfg.benutzen) knoepfe.push(['benutzen', cfg.benutzen, 'E']);
    if (it.id === 'flasche') knoepfe.push(['', 'Klick auf Werkbank, Schweißtisch oder Waschplatz = abstellen', '']);
    else if (it.id === 'ofen') knoepfe.push(['', z.lackiert ? 'Klick auf Dennis = abgeben, Klick auf den Boden = abstellen' : 'Klick auf Dennis = abgeben, Klick auf Schweißplatz = abstellen', '']);
    else if (it.id === 'waeschetasche') knoepfe.push(['', z.waesche === 'tasche' ? 'Klick auf Waschmaschine' : z.waesche === 'nass' ? 'Klick auf Trockner' : 'Klick auf Dennis = abgeben', '']);
    else if (!cfg.nichtAblegen) knoepfe.push(['', it.obj?.userData.wand ? 'Klick auf Fläche = ablegen, auf seinen Platz = zurückhängen' : 'Klick auf Fläche = ablegen', '']);
    if (!cfg.nichtWerfen) knoepfe.push(['werfen', 'Werfen (halten = weiter, antippen = fallen lassen)', 'Q']);
    if (!cfg.nichtAblegen && it.id !== 'flasche' && it.id !== 'ofen') knoepfe.push(['fallen', 'Fallen lassen', 'G']);
    if (it.id === 'schlauch') knoepfe.push(['fallen', 'Zurückhängen', 'G']);
    if (it.id === 'kaffee') knoepfe.push(['fallen', 'Fallen lassen', 'G']);
    el.innerHTML = `<div class="hand-name">${SYMBOL.hand}<span>${cfg.name}</span></div>${knoepfe.map(([k, t, taste]) => (k
      ? `<button type="button" data-k="${k}">${taste ? `<kbd>${taste}</kbd>` : ''}${t}</button>`
      : `<span class="hand-tipp">${t}</span>`)).join('')}`;
    el.querySelectorAll('[data-k]').forEach((b) => {
      if (it.id === 'schlauch' && b.dataset.k === 'benutzen') {
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); handAktion('benutzen'); });
        for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, spritzStopp);
      } else b.addEventListener('click', () => handAktion(b.dataset.k));
    });
    el.classList.remove('versteckt');
  }

  function handAktion(k, kraft) {
    aktiv();
    // N5: läuft ein Ereignis, bei dem der Spieler frei ist (z.spielerFrei), gehen Hand-Tasten trotzdem (Helm aufsetzen usw.)
    if (z.vorbei || (z.beschaeftigt && !z.spielerFrei) || !hand.item) return;
    if (k === 'anziehen') anziehen();
    else if (k === 'benutzen') benutzen();
    else if (k === 'werfen') werfen(kraft);
    else if (k === 'fallen') fallenLassen();
  }
  function aufnehmen(id, obj) {
    if (id === 'schlauch' && !hand.item) {
      // nur die Spritzpistole kommt in die Hand, der Schlauch bleibt an der Wand
      welt.objekte.schlauch.userData.pistole.visible = false;
      hand.nimm('schlauch', hand.spritze);
      blip(520, 0.05);
      handleisteZeigen();
      return;
    }
    if (hand.item) { ui.hinweis(`Du hast schon ${hand.item.cfg.name} in der Hand. Erst ablegen (auf eine Fläche klicken) oder fallen lassen (G).`, 3200); return; }
    obj.userData.interaktiv.station = null;
    hand.nimm(id, obj);
    blip(520, 0.05);
    handleisteZeigen();
    if (id === 'figur' && dennisSiehts()) fehler('figur');
    if (id === 'handy') handyReaktion();
    if (id === 'klemmbrett' && z.waesche === 'nie') ui.hinweis('Ganz unten: 40-Grad-Wäsche. E drücken = Aufgabe übernehmen, Dennis erklärt dir alles.', 4500);
  }

  async function handyReaktion() {
    if (!dennisSiehts()) return;
    handyMal++;
    // Ton und Text abwechselnd: handy1, handy2, handy1, ... (ab dem 2. Mal mit Wut)
    const erster = handyMal % 2 === 1;
    const text = erster ? DENNIS.hand.handy : DENNIS.hand.handyNochmal;
    const ton = erster ? 'stimme/hand.handy.mp3' : 'stimme/hand.handyNochmal.mp3';
    if (handyMal === 1) { dennisSagt(text, true, { ton }); return; }
    await fehler('handy', text, { ton });
  }

  function anziehen() {
    const id = hand.item.id;
    hand.weg();
    z.ppe[id] = true;
    blip(660, 0.08);
    const namen = { brille: 'Schutzbrille aufgesetzt.', handschuhe: 'Handschuhe angezogen.', helm: 'Schweißhelm aufgesetzt.', maske: 'Atemmaske aufgesetzt.' };
    ui.hinweis(namen[id]);
    aktualisieren();
  }

  // Ausrüstung wieder abnehmen: kommt in die Hand
  function abnehmen(id) {
    if (z.vorbei || (z.beschaeftigt && !z.spielerFrei) || !z.ppe[id]) return;
    if (hand.item) { ui.hinweis('Hände voll. Erst ablegen, dann abnehmen.'); return; }
    z.ppe[id] = false;
    hand.nimm(id, welt.objekte[id]);
    welt.objekte[id].userData.interaktiv.station = null;
    blip(440, 0.06);
    aktualisieren();
  }
  document.getElementById('ausruestung').addEventListener('click', (e) => {
    const k = e.target.closest('[data-k]')?.dataset.k;
    if (k) abnehmen(k);
  });

  // Schaut man ungefähr auf Dennis?
  function blickAufDennis(maxAbstand = 3) {
    if (!dennis.wurzel.visible) return false;
    const zu = dennis.kopfPosition().clone().sub(kamera.position);
    const d = zu.length();
    return d < maxAbstand && zu.normalize().dot(steuerung.blickRichtung()) > 0.85;
  }

  async function benutzen() {
    const id = hand.item.id;
    if (id === 'feuerloescher') return loeschStart();
    if (id === 'besen') return fegen();
    if (id === 'handy') { ui.hinweis('3 neue Nachrichten. Alle unwichtig.'); return handyReaktion(); }
    if (id === 'hulahup') { ui.hinweis('Klick auf Dennis, dann gibst du ihm den Reifen.'); return; }
    if (id === 'schlauch') return spritzen();
    if (id === 'klemmbrett') return waescheUebernehmen();
    if (id === 'verbandskasten') { ui.hinweis(TU.zustand === 'liegt' ? 'Klick auf Torben, dann verarztest du ihn.' : 'Gerade ist keiner verletzt. Zurück an seinen Platz neben dem Feuerlöscher.', 2800); return; }
    if (id === 'creme') { ui.hinweis('Die ist für Dennis. Klick auf Dennis, dann gibst du sie ihm.'); return; }
    if (id === 'peitsche') { gerteSchlag(); return; }
    if (id === 'tasse') {
      const k = welt.objekte.kuehlschrank.position;
      if (Math.hypot(kamera.position.x - k.x, kamera.position.z - k.z) < 2.3) return tasseWegraeumen();
      ui.hinweis('Die Tassen kommen auf den Kühlschrank in der Pausenecke (auf den Kühlschrank klicken).', 3500);
      return;
    }
    if (id === 'kackpumpe') {
      const nah = (o) => Math.hypot(kamera.position.x - o.position.x, kamera.position.z - o.position.z) < 2.2;
      if (nah(welt.objekte.dusche) || nah(welt.objekte.waschbecken) || nah(welt.objekte.spuele)) return pumpeWaschen();
      if (nah(welt.objekte.kompressor)) return pumpeZurueckstellen();
      ui.hinweis(welt.pumpeIstDreckig ? 'Abwaschen: in der Dusche, am Waschbecken im Bad oder an der Spüle am Waschplatz.' : 'Zurück hinter den Kompressor (auf den Kompressor klicken).', 3500);
      return;
    }
    if (id === 'poempel') {
      const t = welt.objekte.toilette.position;
      if (Math.hypot(kamera.position.x - t.x, kamera.position.z - t.z) < 2.2) return poempeln();
      ui.hinweis(z.verstopft === 'ja' ? 'Ab ins Bad damit, aufs Klo klicken.' : 'Gerade ist nichts verstopft.');
      return;
    }
    if (id === 'sieb') {
      const k = welt.objekte.kompressor.position;
      if (z.sieb === 'hand' && Math.hypot(kamera.position.x - k.x, kamera.position.z - k.z) < 2.5) return siebAusblasen();
      ui.hinweis(z.sieb === 'hand' ? 'Geh zum Kompressor in der Ecke rechts neben dem Regal.' : 'Klick auf den Trockner, dann setzt du das Sieb ein.');
      return;
    }
    if (id === 'rohrzange') {
      const L = welt.LECK;
      if (z.leck === 'spritzt' && Math.hypot(kamera.position.x - L.x, kamera.position.z - L.z) < 3) return reparieren();
      ui.hinweis(z.leck === 'spritzt' ? 'Geh näher an den Waschplatz, dann kannst du das Rohr abdichten.' : 'Hier ist nichts zu reparieren.');
      return;
    }
    if (id === 'flex') {
      if (ohneAufsicht()) return;
      const ton = dauerTon('flex');
      await warte(1300);
      ton.stopp();
      // Bug (Sound): Dennis redete bei jedem Anwerfen, die Aufnahmen wiederholten sich schnell. Jetzt mit Pausen:
      // Ermahnung „Flex auf Dennis“ höchstens alle 30 s, der Spruch „Pass auf mit der Flex“ höchstens alle 45 s.
      const jetzt = sekundenSeitStart();
      if (blickAufDennis(3.5)) {
        if (jetzt - (z.flexFehlerSeit ?? -999) < 30) return;
        z.flexFehlerSeit = jetzt; z.flexMeckerSeit = jetzt;
        return fehler('flexAufDennis');
      }
      if (dennisSiehts() && jetzt - (z.flexMeckerSeit ?? -999) > 45) { z.flexMeckerSeit = jetzt; dennisSagt(sag(DENNIS.hand.flexLaeuft)); }
    }
  }

  // ---------- Feuerlöscher: Pulver, solange E gedrückt ist ----------
  let loeschLauf = null;
  function loeschStart() {
    if (loeschLauf || hand.item?.id !== 'feuerloescher') return;
    loeschLauf = { ton: dauerTon('gas', 1, { fx: '0031', fxLautst: 0.8 }), dauer: 0, feuer: 0, takt: 0, gemeckert: false };
  }
  function loeschStopp() {
    if (!loeschLauf) return;
    loeschLauf.ton.stopp();
    loeschLauf = null;
  }
  function loeschUpdate(dt) {
    if (!loeschLauf) return;
    if (hand.item?.id !== 'feuerloescher' || z.beschaeftigt || z.vorbei) { loeschStopp(); return; }
    const l = loeschLauf;
    l.dauer += dt;
    const vorne = steuerung.blickRichtung();
    const von = kamera.position.clone().add(vorne.clone().multiplyScalar(0.5));
    von.y -= 0.35;
    l.takt += dt;
    if (l.takt > 0.12) { l.takt = 0; welt.pulver(von, von.clone().add(vorne.clone().multiplyScalar(2.5))); }
    const F = welt.FEUER;
    const zumFeuer = new THREE.Vector3(F.x, 0.6, F.z).sub(kamera.position);
    if (z.feuer === 'brennt' && Math.hypot(zumFeuer.x, zumFeuer.z) < 3.4 && zumFeuer.normalize().dot(vorne) > 0.72) {
      l.feuer += dt;
      if (l.feuer > 0.9) {
        feuerAus();
        z.wut = Math.max(0, z.wut - 5);
        aktualisieren();
        dennis.stimmung('froh');
        jingle(true);
        ui.lobZeigen(sag(DENNIS.hand.loeschen));
      }
      return;
    }
    if (blickAufDennis(3.5)) { loeschStopp(); fehler('gespruehrt'); return; }
    if (l.dauer > 1.0 && !l.gemeckert && !loeschKulanz() && dennisSiehts()) { l.gemeckert = true; fehler('loescherSpielen'); }
  }

  // ziel: 'feuer', 'dennis' oder leer (dann zählt, wohin man guckt)
  // ---------- Wasserschlauch: rumspritzen ----------
  function schlauchZurueck() {
    hand.weg();
    welt.objekte.schlauch.userData.pistole.visible = true;
    handleisteZeigen();
  }
  // Düsenspitze der Spritzpistole vor der Kamera (passt zur Haltung in hand.js)
  const DUESE = new THREE.Vector3(0.2, -0.15, -0.72);
  // Dauerstrahl, solange E (oder der Knopf unten) gedrückt ist
  let spritzLauf = null;
  function spritzen() {
    if (spritzLauf || hand.item?.id !== 'schlauch') return;
    spritzLauf = { ton: dauerTon('wasser', 0.7), dauer: 0, feuer: 0, takt: 0 };
  }
  function spritzStopp() {
    if (!spritzLauf) return;
    spritzLauf.ton.stopp();
    spritzLauf = null;
  }
  function spritzUpdate(dt) {
    if (!spritzLauf) return;
    if (hand.item?.id !== 'schlauch' || z.beschaeftigt || z.vorbei) { spritzStopp(); return; }
    const sl = spritzLauf;
    sl.dauer += dt;
    const vorne = steuerung.blickRichtung();
    kamera.updateMatrixWorld();
    const von = kamera.localToWorld(DUESE.clone());
    sl.takt += dt;
    while (sl.takt > 0.012) {
      sl.takt -= 0.012;
      welt.wasser(von, von.clone().add(vorne.clone().multiplyScalar(3.2)), 2, 0.2);
    }
    // Feuer: kurz draufhalten löscht es
    const F = welt.FEUER;
    const zumFeuer = new THREE.Vector3(F.x, 0.6, F.z).sub(kamera.position);
    if (z.feuer === 'brennt' && Math.hypot(zumFeuer.x, zumFeuer.z) < 4.5 && zumFeuer.normalize().dot(vorne) > 0.7) {
      sl.feuer += dt;
      if (sl.feuer > 0.8) {
        feuerAus();
        z.wut = Math.max(0, z.wut - 5);
        aktualisieren();
        jingle(true);
        ui.lobZeigen(sag(DENNIS.hand.loeschen));
      }
      return;
    }
    if (blickAufDennis(4.5)) { spritzStopp(); fehler('nassgespritzt'); return; }
    if (sl.dauer > 1.5 && dennisSiehts() && sekundenSeitStart() - (z.spritzGemeckert || -99) > 10) {
      z.spritzGemeckert = sekundenSeitStart();
      // meckern, ohne den Strahl zu unterbrechen
      wutPlus(FEHLER.rumspritzen);
      dennisSagt(sag(DENNIS.schlauch.rumspritzen), false);
    }
  }

  // ---------- Wasserrohrbruch (Frost): Rohrzange holen und abdichten ----------
  let leckTon = null;
  function leckStart() {
    z.letztesEreignis = sekundenSeitStart();
    z.leck = 'spritzt';
    z.leckSeit = sekundenSeitStart();
    welt.leck(true);
    ui.warnung('wasser', true);
    leckTon = dauerTon('wasser', 0.35, { fx: '0032', fxLautst: 0.6 }); // Paket Sounds: 0032 Rohrbruch spritzt
    ui.hinweis('Wasserrohrbruch am Waschplatz! Rohrzange von der Werkzeugwand holen!', 4000);
    dennisSagt(sag(DENNIS.leck.ruf), true, { prio: 1 });
    // nach 22 s macht Dennis es selbst (nicht, während man gerade selbst am Rohr dreht)
    const dennisMachts = () => { if (z.leck !== 'spritzt') return; if (z.rohrSpiel) setTimeout(dennisMachts, 5000); else dennisRepariert(); };
    setTimeout(dennisMachts, 22000);
  }
  function leckAus() {
    z.leck = 'dicht';
    welt.leck(false);
    ui.warnung('wasser', false);
    if (leckTon) { leckTon.stopp(); leckTon = null; }
  }
  async function reparieren() {
    if (ohneAufsicht()) return;
    z.beschaeftigt = true;
    steuerung.sperre(true);
    z.rohrSpiel = true;
    const e = await rohrSpiel();
    z.rohrSpiel = false;
    steuerung.sperre(false);
    z.beschaeftigt = false;
    if (!e || e.abgebrochen || z.leck !== 'spritzt') return;
    klonk(0.6);
    leckAus();
    z.wut = Math.max(0, z.wut - 5);
    aktualisieren();
    jingle(true);
    ui.lobZeigen(sag(DENNIS.leck.gut));
  }
  async function dennisRepariert() {
    if (z.dennisRepariert || z.leck !== 'spritzt') return;
    z.dennisRepariert = true;
    zuSpaet('Dennis repariert das Rohr selbst');
    if (z.huefte === 'liegt') { z.huefte = 'erledigt'; aerger(6); setTimeout(() => dennisSagt(sag(DENNIS.huefteTrotzdem), true, { prio: 1 }), 1500); }
    if (dennis.modus === 'sitzen' || dennis.modus === 'schlafen') { mittagGeweckt = true; z.mittag = 'erledigt'; welt.objekte.brotdose.visible = true; }
    if (dennis.modus !== 'normal') dennis.aufstehen(dennis.position.x, dennis.position.z);
    if (!dennis.wurzel.visible) { dennis.springZu(welt.KLO.x, welt.KLO.z); dennis.sichtbar(true); }
    const zange = welt.objekte.rohrzange;
    // Spieler hält die Zange: Dennis drängelt, bis abgedichtet ist
    while (z.leck === 'spritzt' && hand.item?.id === 'rohrzange') {
      dennisSagt(sag(DENNIS.leck.duHastSie), true);
      await warte(9000);
      if (z.leck !== 'spritzt') break;
      if (await wutPlus({ wut: 4, name: 'Wasser laufen lassen' })) return;
    }
    if (z.leck !== 'spritzt') { z.dennisRepariert = false; dennis.heim(); return; }
    const Z = nebenDing(zange);
    await Promise.race([dennis.gehZu(Z.x, Z.z, 3), warte(8000)]);
    if (hand.item?.id === 'rohrzange') { z.dennisRepariert = false; return dennisRepariert(); }
    if (z.leck !== 'spritzt') { z.dennisRepariert = false; dennis.heim(); return; }
    zange.visible = false;
    const L = welt.LECK;
    await Promise.race([dennis.gehZu(L.vorX, L.vorZ, 3), warte(8000)]);
    dennis.wurzel.rotation.y = Math.PI / 2;
    for (let i = 0; i < 4; i++) { klonk(0.4); await warte(600); }
    leckAus();
    if (!(await wutPlus({ wut: 12, name: 'Wasserrohrbruch Dennis überlassen' }))) dennisSagt(sag(DENNIS.leck.stinkig), true);
    await warte(2500);
    const W = welt.ROHRZANGE;
    await Promise.race([dennis.gehZu(W.x, W.z, 1.6), warte(9000)]);
    welt.zurueckAnDieWand(zange);
    z.dennisRepariert = false;
    dennis.heim();
  }

  async function spruehen(ziel) {
    const F = welt.FEUER;
    const feuerPos = new THREE.Vector3(F.x, 0.6, F.z);
    const vorne = steuerung.blickRichtung();
    const von = kamera.position.clone().add(vorne.clone().multiplyScalar(0.5));
    von.y -= 0.35;
    const zisch = dauerTon('gas', 1, { fx: '0031', fxLautst: 0.8 }); // Paket Sounds: 0031 Löscher-Pulver
    setTimeout(() => zisch.stopp(), 1300);
    const zumFeuer = feuerPos.clone().sub(kamera.position);
    const feuerNah = z.feuer === 'brennt' && Math.hypot(zumFeuer.x, zumFeuer.z) < 3.2;
    if (!ziel) ziel = feuerNah && zumFeuer.normalize().dot(vorne) > 0.75 ? 'feuer' : blickAufDennis(3.5) ? 'dennis' : '';
    if (ziel === 'dennis') {
      welt.pulver(von, dennis.kopfPosition().clone());
      return fehler('gespruehrt');
    }
    if (ziel === 'feuer' && feuerNah) {
      welt.pulver(von, feuerPos);
      await warte(1200);
      feuerAus();
      z.wut = Math.max(0, z.wut - 5);
      aktualisieren();
      dennis.stimmung('froh');
      jingle(true);
      ui.lobZeigen(sag(DENNIS.hand.loeschen));
      return;
    }
    welt.pulver(von, von.clone().add(vorne.multiplyScalar(2.5)));
    if (!loeschKulanz() && dennisSiehts()) await fehler('loescherSpielen');
  }

  function werfen(kraft = 0.5) {
    const it = hand.item;
    if (it.cfg.nichtWerfen) {
      if (it.id === 'flasche' || it.id === 'ofen') dennisSagt(sag(DENNIS.hand.flascheWerfen), true);
      else ui.hinweis(it.id === 'kaffee' ? 'Den Kaffee wirfst du besser nicht.' : `${it.cfg.name}: lieber nicht werfen.`);
      return;
    }
    const id = it.id;
    if (id === 'gurte') return gurteWerfen(kraft);
    // E4: Mettenden auf den Grill werfen (landet auf dem Rost oder daneben, kein Ärger fürs Werfen)
    if (grillen.istWurst(id)) return grillen.wurf(id, steuerung.blickRichtung(), kraft);
    if (id === 'kaffee') kaffeeWeg();
    // N6: Flusensieb darf fliegen; es liegt danach auf dem Boden und kann wieder aufgehoben werden
    if (id === 'sieb') { z.siebWarSauber = z.sieb === 'sauber'; z.sieb = 'boden'; }
    let getroffen = false;
    hand.wirf(steuerung.blickRichtung(), (gid, obj) => {
      klonkRoh(gid === 'figur' || gid === 'feuerloescher' ? 0.8 : 0.4);
      if (gid === 'sieb') obj.userData.interaktiv = { id: 'sieb', name: 'Flusensieb' };
    }, () => {
      getroffen = true;
      fehler('getroffen');
    }, null, kraft);
    handleisteZeigen();
    setTimeout(() => {
      if (getroffen || !dennisSiehts() || z.vorbei) return;
      if (id === 'figur') fehler('figurWerfen');
      else if (id === 'handy') dennisSagt(sag(DENNIS.hand.handyWerfen));
      // N5: nur echtes Werkzeug (Flex, Schlackehammer, Rohrzange) zählt als „Mit Werkzeug geworfen“, der Rest ist „Sachen“
      else if (!WURF_ART[id]) fehler('sachenWerfen', sag(DENNIS.wurf.sonst));
      else fehler(id === 'tasse' ? 'tasseWerfen' : 'werfen', sag(DENNIS.wurf[WURF_ART[id]]));
    }, 700);
  }

  // aufgerollte Spanngurte werfen: fliegen weg und liegen danach wieder (verknotet) auf dem Boden
  function gurteWerfen(kraft) {
    hand.wirf(steuerung.blickRichtung(), (gid, obj) => {
      obj.removeFromParent();
      klonkRoh(0.35 * werkstattLaut());
      welt.objekte.gurteBodenAn(obj.position.x, obj.position.z);
      welt.objekte.gurteVerknotet(true);
      welt.objekte.gurteBoden.visible = true;
      z.gurte = 'boden';
      z.gurteVerknotet = true;
      z.gurteSeit = sekundenSeitStart();
      ui.hinweis('Jetzt liegen sie da. Verknotet. Glückwunsch.', 2800);
      if (dennisSiehts() && !z.vorbei) { aerger(4); dennisSagt(sag(DENNIS.spanngurt.geworfen), true, { prio: 2 }); }
    }, null, null, kraft);
    handleisteZeigen();
  }

  function fallenLassen() {
    const it = hand.item;
    if (it.id === 'schlauch') return schlauchZurueck();
    if (it.id === 'kaffee') {
      kaffeeWeg();
      hand.fallenLassen(steuerung.blickRichtung());
      klonk(0.3);
      handleisteZeigen();
      if (dennisSiehts()) dennisSagt(sag(DENNIS.kaffee.weg), false);
      return;
    }
    if (it.cfg.nichtAblegen) { ui.hinweis(it.cfg.ablegenHinweis || 'Den bringst du besser Dennis.'); return; }
    if (it.id === 'ofen') { ui.hinweis('Den Ofen nicht fallen lassen! Zu Dennis bringen oder am Schweißplatz abstellen.'); return; }
    if (it.id === 'flasche') { ui.hinweis('Die Flasche nicht einfach fallen lassen. Auf Werkbank, Schweißtisch oder Waschplatz klicken.'); return; }
    hand.fallenLassen(steuerung.blickRichtung());
    klonk(0.3);
    handleisteZeigen();
  }

  // Gasflasche hochheben und woanders hinstellen
  function flascheHochheben() {
    // Paket 9: Kleinkram in der Hand (z. B. der Edding nach dem Anzeichnen) wird automatisch auf der Werkbank abgelegt,
    // sonst kam man nach dem Anzeichnen nicht mehr mit der Flasche zum Spülen zurück
    if (hand.item && !hand.item.cfg.schwer && !hand.item.cfg.nichtAblegen && z.ort === 'werkbank') {
      const name = hand.item.cfg.name;
      hand.lege(new THREE.Vector3(0.75, 0.905, -2.72), 0.3);
      handleisteZeigen();
      ui.hinweis(`${name} auf die Werkbank gelegt.`, 1800);
    }
    if (hand.item) { ui.hinweis('Für die Flasche brauchst du beide Hände. Erst ablegen.'); return; }
    hand.nimm('flasche', welt.objekte.flasche.gruppe);
    z.ortVorher = z.ort;
    z.ort = 'hand';
    klonk(0.3);
    aktualisieren();
    ui.hinweis('Schwer! Jetzt auf die Werkbank, den Schweißtisch, den Waschplatz oder irgendwo auf den Boden klicken (Restgas nur draußen).', 3600);
  }
  // Paket 9: Flasche von der Werkbank zum Waschplatz tragen und gleich spülen
  async function zumSpuelen() {
    flascheHochheben();
    if (hand.item?.id !== 'flasche') return;
    await flascheAbstellen(new THREE.Vector3(4.05, 0.9, 1.95));
    if (z.ort === 'wasch') await spuelen();
  }
  async function flascheAbstellen(punkt) {
    const beine = z.naehte.beine !== null;
    let ort = punkt ? welt.flaschenOrtBei(punkt, beine) : null;
    // N4: der fertige (lackierte) Ofen darf überall auf den Boden, drinnen und draußen
    if (z.lackiert && punkt && ort !== 'schweiss') { const o2 = welt.flaschenOrtBei(punkt, false); ort = o2 === 'boden' || o2 === 'draussen' ? o2 : null; }
    if (ort && (irgendeineNaht() || beine) && ort !== 'schweiss' && !(z.lackiert && (ort === 'boden' || ort === 'draussen'))) ort = null;
    if (!ort) { ui.hinweis('Da passt die Flasche nicht hin. Werkbank, Schweißtisch, Waschplatz oder irgendwo auf den Boden.'); return; }
    hand.loslassen();
    // auf den Boden (drinnen oder draußen): bleibt genau da stehen, kein Hinlaufen
    const frei = ort === 'draussen' || ort === 'boden';
    if (frei) welt.flaschePlatz(ort, punkt);
    z.ort = ort;
    klonk(0.5);
    aktualisieren();
    if (frei) return;
    steuerung.sperre(true);
    await gehZuStation(ort);
    steuerung.sperre(false);
  }

  // Klick, während man etwas in der Hand hat. true = erledigt
  async function klickMitHand(treffer) {
    const it = hand.item;
    const info = treffer.info;
    if (it.id === 'ofen') {
      if (info?.id === 'dennis') {
        if (dennis.modus !== 'normal' || z.aufKlo || z.dennisLoescht || z.dennisFegt) { ui.hinweis('Dennis hat gerade keine Hand frei. Gleich nochmal.'); return true; }
        steuerung.sperre(true);
        await hinZu(info, treffer.obj);
        steuerung.sperre(false);
        await abgeben();
        return true;
      }
      if (treffer.abstand > 4) { ui.hinweis('Zu weit weg. Geh näher ran.'); return true; }
      const p = treffer.punkt || kamera.position;
      const bodenOk = z.lackiert && ['boden', 'draussen'].includes(welt.flaschenOrtBei(p, false));
      if (welt.flaschenOrtBei(p, true) !== 'schweiss' && !bodenOk) { ui.hinweis('Bring den Ofen zu Dennis. Oder stell ihn irgendwo auf den Boden.'); return true; }
      await flascheAbstellen(treffer.punkt);
      return true;
    }
    if (it.id === 'flasche') {
      if (treffer.abstand > 4) { ui.hinweis('Zu weit weg. Geh näher ran.'); return true; }
      await flascheAbstellen(treffer.punkt);
      return true;
    }
    if (it.id === 'gurte') {
      const p = treffer.punkt;
      if (p && Math.hypot(p.x - REGAL.x, p.z - REGAL.z) < 1.0 && treffer.abstand < 3.5) gurteInsRegal();
      else ui.hinweis('Die kommen unten ins Regal (links an der Wand). Klick aufs Regal.', 3000);
      return true;
    }
    // Pömpel: irgendwo aufs Regal klicken reicht, er kommt an seinen Platz oben im Regal
    const aufsRegal = it.id === 'poempel' && treffer.punkt && treffer.punkt.x < -4.25 && treffer.punkt.z > -1.5 && treffer.punkt.z < 0.3 && treffer.abstand < 3.5;
    if (it.obj?.userData.wand && treffer.punkt && (aufsRegal || (treffer.punkt.distanceTo(it.obj.userData.wand.pos) < 0.6 && (!info || info.id === it.id)))) {
      const o = hand.weg();
      welt.zurueckAnDieWand(o);
      klonk(0.3);
      handleisteZeigen();
      ui.hinweis(`${it.cfg.name} hängt wieder an der Wand.`);
      return true;
    }
    if (info && info.id !== 'sofa' && info.id !== 'terrassensofa') {
      const ziel = info.id;
      if (it.id === 'feuerloescher' && (ziel === 'muelleimer' || ziel === 'dennis')) {
        steuerung.sperre(true);
        await hinZu(info, treffer.obj);
        await steuerung.dreheZu(ziel === 'dennis' ? dennis.kopfPosition() : new THREE.Vector3(welt.FEUER.x, 0.6, welt.FEUER.z), 0.3);
        steuerung.sperre(false);
        await spruehen(ziel === 'dennis' ? 'dennis' : 'feuer');
        return true;
      }
      if (it.id === 'peitsche' && ziel === 'dennis') { dennisJagen(); return true; }
      if (it.id === 'besen' && ziel === 'leiter' && jz.leiter === 'wartet') { await leiterRunterreichen('besen'); return true; }
      if ((it.id === 'mettenden' || it.id === 'wurst') && ziel === 'feuerschale' && grillen.drauflegen()) return true;
      if ((it.id === 'eier' || it.id === 'mettenden' || it.id === 'kaese' || it.id === 'wurst') && ziel === 'minijeep') {
        const o = hand.item.obj;
        hand.weg();
        if (!fahrten.aufLadeflaeche(o)) hand.nimm(it.id, o);
        handleisteZeigen();
        return true;
      }
      if ((it.id === 'eier' || it.id === 'mettenden' || it.id === 'kaese' || it.id === 'wurst') && ziel === 'dennis') {
        if (dennis.modus !== 'normal' || z.aufKlo) { ui.hinweis('Dennis hat gerade keine Hand frei.'); return true; }
        await hinZu(info, treffer.obj);
        hand.weg();
        handleisteZeigen();
        const zuOft = sekundenSeitStart() - (z.einkaufZuletzt ?? -999) < 90;
        z.einkaufZuletzt = sekundenSeitStart();
        if (!zuOft) { z.wut = Math.max(0, z.wut - (it.id === 'wurst' ? 3 : 8)); aktualisieren(); }
        dennisSagt(sag(it.id === 'eier' ? DENNIS.einkauf.eier : it.id === 'kaese' ? DENNIS.einkauf.kaese : it.id === 'wurst' ? DENNIS.einkauf.wurst : DENNIS.einkauf.mettenden), false, { prio: 2 });
        return true;
      }
      if (it.id === 'creme' && ziel === 'dennis') {
        if (dennis.modus !== 'normal' || z.aufKlo) { ui.hinweis('Dennis hat gerade keine Hand frei.'); return true; }
        await hinZu(info, treffer.obj);
        await cremeGeben();
        return true;
      }
      if (it.id === 'verbandskasten' && ziel === 'torben' && TU.zustand === 'liegt') { if (!torbenLiegtDa()) { ui.hinweis('Torben ist gerade nicht da.', 2200); return true; } await hinZu(info, treffer.obj); await torbenVerarzten(); return true; }
      if (it.id === 'bierflasche' && ziel === 'bierkasten') { await hinZu(info, treffer.obj); flascheInKasten(); return true; }
      if (it.id === 'tasse' && ziel === 'kuehlschrank') { await hinZu(info, treffer.obj); tasseWegraeumen(); return true; }
      if (it.id === 'kackpumpe' && (ziel === 'dusche' || ziel === 'waschbecken' || ziel === 'spuele')) { await hinZu(info, treffer.obj); await pumpeWaschen(); return true; }
      if (it.id === 'kackpumpe' && ziel === 'kompressor') { await hinZu(info, treffer.obj); pumpeZurueckstellen(); return true; }
      if (it.id === 'poempel' && ziel === 'toilette') { await hinZu(info, treffer.obj); await poempeln(); return true; }
      if (it.id === 'sieb' && ziel === 'kompressor') { await hinZu(info, treffer.obj); await siebAusblasen(); return true; }
      if (it.id === 'sieb' && ziel === 'trockner') {
        await hinZu(info, treffer.obj);
        if (z.sieb === 'sauber') siebRein();
        else siebRein(true);
        return true;
      }
      if (it.id === 'waeschetasche' && (ziel === 'waschmaschine' || ziel === 'trockner')) return false;
      if (it.id === 'waeschetasche' && ziel === 'dennis') {
        if (z.waesche !== 'zuDennis') { ui.hinweis(z.waesche === 'nass' ? 'Die ist noch nass. Erst in den Trockner.' : 'Die Wäsche muss erst gewaschen werden.'); return true; }
        if (dennis.modus !== 'normal' || z.aufKlo) { ui.hinweis('Dennis hat gerade keine Hand frei.'); return true; }
        await hinZu(info, treffer.obj);
        await waescheGeben();
        return true;
      }
      if (it.id === 'rohrzange' && ziel === 'wasserhahn') {
        await hinZu(info, treffer.obj);
        if (z.leck === 'spritzt') await reparieren(); else ui.hinweis('Das Rohr ist dicht.');
        return true;
      }
      if (it.id === 'kaffee' && ziel === 'dennis' && dennis.modus === 'normal') { await hinZu(info, treffer.obj); await kaffeeGeben(); return true; }
      if (it.id === 'hulahup' && ziel === 'dennis') {
        if (dennis.modus !== 'normal' || z.dennisLoescht || z.dennisFegt || z.aufKlo) { ui.hinweis('Dennis hat gerade keine Zeit für Hula-Hoop.'); return true; }
        await hinZu(info, treffer.obj);
        hand.weg();
        handleisteZeigen();
        hulaHoop(false);
        return true;
      }
      const passt = { edding: z.ort === 'werkbank' && !z.angezeichnet, flex: z.ort === 'werkbank' && !z.geschnitten, hammer: irgendeineNaht() && !z.schlackeWeg };
      if (ziel === 'flasche' && passt[it.id]) {
        await hinZu(info, treffer.obj);
        if (it.id === 'edding') await anzeichnen();
        else if (it.id === 'flex') await schneiden();
        else await schlackeKlopfen();
        return true;
      }
      if (AUFNEHMBAR.includes(ziel)) { aufnehmen(ziel, treffer.obj); return true; }
      return false;
    }
    // Fläche: hinlegen
    if (it.cfg.nichtAblegen) { ui.hinweis(it.cfg.ablegenHinweis || 'Den Kaffee bringst du Dennis.'); return true; }
    if (treffer.abstand > 3) { ui.hinweis('Zu weit weg zum Ablegen.'); return true; }
    if (!treffer.normale || treffer.normale.y < 0.6) { ui.hinweis('Da hält nichts. Leg es auf eine ebene Fläche.'); return true; }
    const r = steuerung.blickRichtung();
    hand.lege(treffer.punkt, Math.atan2(r.x, r.z));
    klonk(0.25);
    handleisteZeigen();
    return true;
  }

  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement || e.repeat) return;
    if (!document.getElementById('dialog').classList.contains('versteckt')) return;
    if (fahrten.faehrt) return;
    const k = e.key.toLowerCase();
    if (k === 'e' && !hand.item && !z.vorbei && !z.beschaeftigt && fahrten.einsteigenInDerNaehe()) return;
    if (k === 'e') handAktion(hand.item && ANZIEHBAR.includes(hand.item.id) ? 'anziehen' : 'benutzen');
    else if (k === 'q') wurfLaden();
    else if (k === 'g') handAktion('fallen');
    else if (k === 'f' && document.getElementById('minispiel').classList.contains('versteckt')) ui.vollbildUmschalten();
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'e') { spritzStopp(); loeschStopp(); fegeStopp(); }
    if (k === 'q') wurfLoslassen();
  });
  window.addEventListener('blur', () => { spritzStopp(); loeschStopp(); wurfAbbrechen(); });

  // Bug 8: Wurfkraft. Q gedrückt halten = Kraft lädt (nach 3 s voll), Ring um den Zielpunkt zeigt sie. Loslassen = werfen,
  // kurz antippen (unter 0,2 s) = fallen lassen. Gilt für alles, was man werfen kann.
  const WURF_VOLL = 3, WURF_TIPP = 0.2;
  let wurf = null;
  const wurfRing = document.getElementById('wurfring');
  const wurfFuell = document.getElementById('wurfring-fuell');
  function wurfKraft() { return wurf ? Math.min(1, (performance.now() - wurf.start) / 1000 / WURF_VOLL) : 0; }
  function wurfRingMalen() {
    if (!wurf) return;
    if (!hand.item || hand.item !== wurf.item || z.vorbei) { wurfAbbrechen(); return; }
    const sek = (performance.now() - wurf.start) / 1000;
    const k = wurfKraft();
    // erst nach dem Antipp-Fenster zeigen, sonst blitzt der Ring beim Fallenlassen kurz auf
    wurfRing.classList.toggle('versteckt', sek < WURF_TIPP);
    wurfFuell.setAttribute('stroke-dashoffset', (163.4 * (1 - k)).toFixed(1));
    wurfFuell.setAttribute('stroke', k < 0.5 ? '#ffd23a' : k < 0.9 ? '#ff9a2a' : '#ff4a2e');
    wurfRing.classList.toggle('voll', k >= 1);
    requestAnimationFrame(wurfRingMalen);
  }
  function wurfLaden() {
    if (wurf || !hand.item || z.vorbei || (z.beschaeftigt && !z.spielerFrei)) return;
    // was man nicht werfen soll, meldet sich sofort (wie bisher)
    if (hand.item.cfg.nichtWerfen) { handAktion('werfen'); return; }
    wurf = { start: performance.now(), item: hand.item };
    requestAnimationFrame(wurfRingMalen);
  }
  function wurfAbbrechen() {
    wurf = null;
    wurfRing.classList.add('versteckt');
    wurfRing.classList.remove('voll');
  }
  function wurfLoslassen() {
    if (!wurf) return;
    const sek = (performance.now() - wurf.start) / 1000;
    const kraft = wurfKraft();
    const item = wurf.item;
    wurfAbbrechen();
    if (hand.item !== item) return;
    if (sek < WURF_TIPP) handAktion('fallen');
    else handAktion('werfen', kraft);
  }

  function menueFuer(id, obj = null) {
    const A = (text, symbol, tun) => ({ text, symbol, tun });
    if (id === 'torben' && TU.zustand === 'liegt') return ['Torben', 'Liegt am Boden und hält sich den Finger. Erste-Hilfe-Kasten holen (rechte Wand)!', []];
    if (id === 'torben' && TU.zustand === 'sofa') return ['Torben', 'Liegt auf dem Sofa, den Finger hoch. Lass ihn mal.', []];
    const ausHaube = motorhaube.menue(id, obj);
    if (ausHaube) return ausHaube;
    const ausMetall = metall.menue(id, obj);
    if (ausMetall) return ausMetall;
    const ausGrill = grillen.menue(id, obj);
    if (ausGrill) return ausGrill;
    const ausPritsche = pritsche.menue(id, obj);
    if (ausPritsche) return ausPritsche;
    const ausFahrten = fahrten.menue(id, obj);
    if (ausFahrten) return ausFahrten;
    // Platzhalter-Kumpels (noch ohne Aufgabe)
    if (id.startsWith('kumpel-')) {
      const name = obj?.userData.interaktiv.name || 'Kumpel';
      if (id.slice(7) !== sd.id || !sd.kumpelDa) return [name, 'Platzhalter. Hat noch keinen Job im Spiel.', []];
      const a = [A('Quatschen', 'frage', () => kumpelSagt(sag(KUMPEL.quatschen)))];
      if ((welt.tassenOben() || offeneTassen().length) && !sd.unterwegs) a.push(A('Bitten, die Tassen wegzuräumen und zu spülen (Spüldienst)', 'tasse', kumpelSpuelt));
      return [name, 'Hat diese Woche Spüldienst (steht auf dem Zettel über dem Kühlschrank).', a];
    }
    switch (id) {
      case 'brille':
      case 'handschuhe':
      case 'helm':
      case 'maske': {
        const namen = { brille: 'Schutzbrille', handschuhe: 'Schweißerhandschuhe', helm: 'Schweißhelm', maske: 'Atemmaske' };
        return [namen[id], 'Gehört zur Schutzausrüstung.', [
          A(id === 'handschuhe' ? 'Anziehen' : 'Aufsetzen', id, () => {
            z.ppe[id] = true;
            welt.objekte[id].removeFromParent();
            blip(660, 0.08);
            ui.hinweis(`${namen[id]}: ${id === 'handschuhe' ? 'angezogen' : 'aufgesetzt'}.`);
            aktualisieren();
          }),
          A('In die Hand nehmen', 'hand', () => aufnehmen(id, welt.objekte[id])),
        ]];
      }
      case 'flasche': {
        const a = [];
        if (z.lackiert && (z.ort === 'draussen' || z.ort === 'boden')) {
          a.push(A('Hochheben und zu Dennis bringen', 'tragen', ofenHochheben));
        } else if (z.ort === 'draussen' || z.ort === 'boden') {
          if (!z.ventilAuf) a.push(A('Ventil aufdrehen, Restgas ablassen', 'ventil', ventilAufdrehen));
          a.push(A('Hochheben und tragen', 'tragen', flascheHochheben));
        } else if (z.ort === 'wasch') {
          if (!z.ventilAuf) a.push(A('Ventil aufdrehen, Restgas ablassen', 'ventil', ventilAufdrehen));
          if (!z.gespuelt) a.push(A('Mit Wasser spülen', 'wasser', spuelen));
          a.push(A('Hochheben und tragen', 'tragen', flascheHochheben));
        } else if (z.ort === 'werkbank') {
          // Paket 9: nicht gespült? Dann direkt zurück zum Waschplatz (egal ob schon angezeichnet)
          if (z.ventilAuf && !z.gespuelt) a.push(A('Zum Spülen zurück zum Waschplatz bringen', 'wasser', zumSpuelen));
          if (!z.angezeichnet) a.push(A('Tür anzeichnen (Edding)', 'stift', anzeichnen));
          if (!z.geschnitten) a.push(A('Tür ausschneiden (Flex)', 'funke', schneiden));
          a.push(A('Hochheben und tragen', 'tragen', flascheHochheben));
        } else {
          for (const [k, n] of Object.entries(NAEHTE)) if (z.naehte[k] === null) a.push(A(`${n.name} anschweißen`, 'funke', () => schweissen(k)));
          if (irgendeineNaht() && !z.schlackeWeg) a.push(A('Schlacke abklopfen', 'hammer', schlackeKlopfen));
          if (alleNaehte() && z.schlackeWeg && !z.lackiert) a.push(A('Mit Ofenlack schwarz lackieren', 'funke', lackieren));
          if (!irgendeineNaht()) a.push(A('Hochheben und tragen', 'tragen', flascheHochheben));
          if (z.lackiert) a.push(A('Hochheben und zu Dennis bringen', 'tragen', ofenHochheben));
        }
        const info = z.lackiert && (z.ort === 'boden' || z.ort === 'draussen') ? 'Fertig lackiert. Bring ihn zu Dennis.'
          : z.ort === 'boden' ? `Steht auf dem Boden. ${z.ventilAuf ? 'Ventil offen.' : 'Restgas darf nur draußen raus!'}`
          : z.ort === 'draussen' ? `Steht draußen. ${z.ventilAuf ? 'Ventil offen, Restgas ist raus.' : 'Ventil zu. Hier darf das Gas raus.'}`
          : z.ort === 'wasch'
          ? `Propanflasche 11 kg, angeblich leer. ${z.ventilAuf ? 'Ventil offen.' : 'Ventil zu.'} ${z.gespuelt ? 'Gespült.' : 'Nicht gespült.'}`
          : z.ort === 'werkbank' ? (z.geschnitten ? 'Tür ist raus.' : z.angezeichnet ? 'Tür ist angezeichnet.' : 'Liegt bereit.') : z.lackiert ? 'Fertig lackiert. Bring ihn zu Dennis.'
            : z.naehte.beine !== null ? 'Steht auf seinen Beinen vor dem Schweißtisch.' : 'Liegt auf dem Schweißtisch.';
        return [irgendeineNaht() ? 'Ofen' : 'Gasflasche', info, a];
      }
      case 'flex':
        return ['Winkelschleifer', 'Mit Trennscheibe. Dreht mit 11.000 Umdrehungen.', [A('In die Hand nehmen', 'hand', () => aufnehmen('flex', welt.objekte.flex))]];
      case 'edding':
        return ['Edding', 'Blau, wasserfest.', [A('In die Hand nehmen', 'hand', () => aufnehmen('edding', welt.objekte.edding))]];
      case 'schlauch':
        return ['Wasserschlauch', 'Gartenschlauch mit Spritzdüse.', [
          ...(z.ort === 'wasch' && !z.gespuelt ? [A('Flasche spülen', 'wasser', spuelen)] : []),
          A('In die Hand nehmen', 'hand', () => aufnehmen('schlauch', welt.objekte.schlauch)),
        ]];
      case 'rohrzange':
        return ['Rohrzange', 'Für Wasserrohre und alles, was klemmt.', [A('In die Hand nehmen', 'hand', () => aufnehmen('rohrzange', welt.objekte.rohrzange))]];
      case 'wasserhahn':
        return ['Wasserrohr', z.leck === 'spritzt' ? 'Es spritzt! Hol die Rohrzange von der Werkzeugwand.' : 'Hält hoffentlich. Im Winter friert es gern mal ein.', []];
      case 'geraet':
        return ['Schweißgerät', `Elektrodenschweißen. Eingestellt: ${z.strom} A.`, [A('Stromstärke einstellen', 'regler', stromEinstellen)]];
      case 'masse':
        return ['Masseklemme', z.masse ? 'Sitzt am Tisch.' : 'Liegt auf dem Boden.', [A(z.masse ? 'Abklemmen' : 'An den Schweißtisch klemmen', 'klemme', masseUmschalten)]];
      case 'halter': {
        const a = [];
        if (z.ort === 'schweiss' && z.geschnitten) for (const [k, n] of Object.entries(NAEHTE)) if (z.naehte[k] === null) a.push(A(`${n.name} anschweißen`, 'funke', () => schweissen(k)));
        return ['Elektrodenhalter', z.ort === 'schweiss' ? 'Elektrode ist eingespannt.' : 'Noch nichts zum Schweißen da.', a];
      }
      case 'hammer':
        return ['Schlackenhammer', 'Für die Schlacke auf den Nähten.', [A('In die Hand nehmen', 'hand', () => aufnehmen('hammer', welt.objekte.hammer))]];
      case 'kaffee':
        return ['Kaffeetasse', 'Steht CHEF drauf. Riecht gut.', [A('Einen Schluck nehmen', 'tasse', () => (dennisSiehts() ? fehler('kaffee') : ui.hinweis('Heimlich ein Schluck. Kalt und bitter. Dennis hat nix gemerkt.')))]];
      case 'figur':
        return ['Holzfigur', 'Handgeschnitzt. Dennis’ ganzer Stolz. Frag besser nicht.', [A('In die Hand nehmen', 'hand', () => aufnehmen('figur', welt.objekte.figur))]];
      case 'feuerloescher':
        return ['Feuerlöscher', 'Pulverlöscher, 6 kg.', [A('In die Hand nehmen', 'hand', () => aufnehmen('feuerloescher', welt.objekte.feuerloescher))]];
      case 'waschmaschine': {
        const a = [];
        if (z.waesche === 'tasche' && hand.item?.id === 'waeschetasche') {
          for (const g of [30, 40, 60, 90]) a.push(A(`Wäsche rein, ${g} Grad starten`, 'wasser', () => waescheStarten(g)));
        }
        if (z.waesche === 'gewaschen') a.push(A('Nasse Wäsche rausnehmen', 'hand', waescheRaus));
        const info = z.waesche === 'laeuft' ? `Läuft noch (${z.waescheGrad} Grad).` : z.waesche === 'gewaschen' ? 'Fertig gewaschen.' : z.waesche === 'tasche' ? 'Tür auf, Wäsche rein, Temperatur wählen.' : 'Steht DENNIS drauf. Mit Edding.';
        if (z.waesche === 'tasche' && hand.item?.id !== 'waeschetasche') return ['Waschmaschine', 'Hol erst die Wäschetasche.', []];
        return ['Waschmaschine', info, a];
      }
      case 'waeschetasche':
        if (z.waesche === 'nie') return ['Wäschetasche', 'Liegt oben auf dem Trockner.', [A('Runterholen', 'hand', () => dennisSagt(sag(DENNIS.waesche.selbstHolen), true, { prio: 2 }))]];
        if (z.waesche === 'tasche' && !hand.item) return ['Wäschetasche', '', [A('In die Hand nehmen', 'hand', () => { hand.nimm('waeschetasche', welt.objekte.waeschetasche); welt.objekte.waeschetasche.userData.waesche.visible = true; handleisteZeigen(); })]];
        return null;
      case 'trockner': {
        const a = [];
        // Sieb ausbauen geht immer sofort (ohne Menü), wenn die Hände frei sind und keine trockene Wäsche wartet
        if (z.sieb === 'drin' && !hand.item && z.waesche !== 'trocken') return ['Trockner', '', [A('Flusensieb ausbauen', 'hand', siebRaus)]];
        if (z.sieb === 'drin' && !hand.item) a.push(A('Flusensieb ausbauen', 'hand', siebRaus));
        if (z.waesche === 'nass' && hand.item?.id === 'waeschetasche') a.push(A('Wäsche rein, Trockner starten', 'funke', trocknerStarten));
        if (z.waesche === 'trocken') a.push(A('Trockene Wäsche rausnehmen', 'hand', trockenRaus));
        const info = z.waesche === 'trocknet' ? 'Läuft noch.' : z.sieb === 'drin' ? 'Das Flusensieb unten in der Tür ist voller Fusseln.' : z.sieb === 'eingesetzt' ? 'Flusensieb ist sauber.' : z.sieb === 'boden' ? 'Das Flusensieb fehlt. Liegt irgendwo auf dem Boden.' : 'Das Flusensieb fehlt.';
        return ['Trockner', info, a];
      }
      case 'kompressor':
        return ['Kompressor', z.sieb === 'hand' ? 'Druckluft. Damit kriegst du das Sieb sauber.' : 'Druckluft, 8 bar. Brummt laut.', z.sieb === 'hand' && hand.item?.id === 'sieb' ? [A('Flusensieb ausblasen', 'funke', siebAusblasen)] : []];
      case 'klemmbrett':
        return ['Dennis’ Klemmbrett', 'Eine Liste in Dennis’ Handschrift.', [A('In die Hand nehmen', 'hand', () => aufnehmen('klemmbrett', welt.objekte.klemmbrett))]];
      case 'hulahup':
        return ['Hula-Hoop-Reifen', `Gehört Dennis. Sein Rekord: ${DENNIS_HULA_REKORD} Runden.`, [
          A('Dennis’ Rekord knacken (Minispiel)', 'funke', hulaRekord),
          A('In die Hand nehmen', 'hand', () => aufnehmen('hulahup', welt.objekte.hulahup)),
        ]];
      case 'kloTuer':
        if (z.aufKlo) return ['WC-Tür', 'Besetzt! Dennis ist drin.', []];
        return ['WC-Tür', '', [A(welt.kloOffen ? 'Tür zumachen' : 'Tür aufmachen', 'hand', () => {
          if (welt.kloOffen && welt.inKloTuer(kamera.position.x, kamera.position.z)) { ui.hinweis('Du stehst in der Tür. Erst ein Stück weg.'); return; }
          welt.kloTuer(!welt.kloOffen); klonk(0.3);
        })]];
      case 'toilette':
        if (z.verstopft === 'ja') return ['Toilette', 'Verstopft! Das Wasser steht bis oben. Pömpel holen (oben im Regal).', []];
        return ['Toilette', 'Riecht nach Dennis.', [A('Spülen', 'wasser', kloSpuelen)]];
      case 'dusche':
        return ['Dusche', 'Jetzt nicht. Erst wird gearbeitet.', []];
      case 'waschbecken':
        return ['Waschbecken', 'Mit Spiegel. Siehst müde aus.', [A('Hände waschen', 'wasser', haendeWaschen)]];
      case 'waldo':
        if (wz.streit === true) return ['Waldo', 'Streitet mit Dennis ums Sofa.', [A('Streit schlichten', 'hand', () => { wz.streit = 'geschlichtet'; })]];
        return ['Waldo', wz.ort ? 'Guckt aufs Handy. Im Bart hängt noch das Frühstück.' : 'Hat es eilig.', [
          A('Quatschen', 'frage', () => ui.waldoSagt(sag(WALDO.quatschen))),
          A('Auf die Krümel im Bart hinweisen', 'frage', () => ui.waldoSagt(sag(WALDO.kruemel))),
          ...(sd.id === 'waldo' && (welt.tassenOben() || offeneTassen().length) && !wz.beschaeftigt && !sd.unterwegs ? [A('Bitten, die Tassen wegzuräumen und zu spülen (Spüldienst)', 'tasse', waldoSpuelt)] : []),
          ...(wz.beschaeftigt ? [] : [A('Sagen, dass Dennis keinen Besuch will', 'hand', () => {
            waldoGeht(sag(WALDO.rausgeschickt));
            if (dennisSiehts()) { z.wut = Math.max(0, z.wut - 4); aktualisieren(); setTimeout(() => dennisSagt(sag(DENNIS.waldoDanke), false, { prio: 1 }), 2500); }
          })]),
        ]];
      case 'jonny': {
        if (jz.stoertSeit > 0) return ['Jonny', 'Steht neben dir und will quatschen.', [A('Antworten', 'frage', jonnyAntworten), A('Ignorieren', 'hand', () => { jz.stoertSeit = -1; ui.jonnySagt(sag(JONNY.beleidigt)); })]];
        const a = [A('Quatschen', 'frage', () => ui.jonnySagt(sag(JONNY.quatschen)))];
        if (!jz.beschaeftigt) a.push(A('Zu einem Bier überreden', 'tasse', () => jonnyBier(true)));
        // N4: ist Jonny dran, kann man ihn immer fragen (auch wenn nur Tassen rumstehen); ist er beschäftigt, kommt ein Hinweis
        if (sd.id === 'jonny' && (welt.tassenOben() || offeneTassen().length)) a.push(A('Bitten, die Tassen wegzuräumen und zu spülen (Spüldienst)', 'tasse', () => {
          if (jz.beschaeftigt || sd.unterwegs) { ui.hinweis('Jonny ist gerade beschäftigt. Gleich nochmal fragen.', 2600); return; }
          jonnySpuelt();
        }));
        if (jz.leiter === 'nie' || jz.leiter === 'nix') a.push(A('Nach der Leiter fragen', 'frage', () => {
          ui.jonnySagt(sag(JONNY.leiter));
          if (dennisSiehts()) setTimeout(() => dennisSagt(sag(DENNIS.leiter), true, { prio: 1 }), 2500);
        }));
        return ['Jonny', 'Zimmermann. Steht gern rum. Raucht gern. Trinkt gern.', a];
      }
      case 'spuelzettel':
        return ['Zettel: Spüldienst', `Spüldienst diese Woche: ${SPUELDIENST[sd.id]}. Ist der Kühlschrank voll mit Tassen, ${SPUELDIENST[sd.id]} ansprechen, wenn er da ist.`, []];
      case 'kuehlschrank':
        if (z.kuehlOffenSeit != null) return ['Kühlschrank', 'Steht sperrangelweit offen. Jonny natürlich.', [A('Zumachen', 'hand', kuehlschrankZu)]];
        return ['Kühlschrank', 'Bier, Bier, Senf, Bier. Gehört Dennis. Jonny bedient sich trotzdem.', [A('Reinschauen', 'auge', () => { welt.kuehlschrank(true); fxEinmal('0041', 0.8); setTimeout(() => welt.kuehlschrank(false), 1800); if (dennisSiehts()) dennisSagt(sag(DENNIS.kuehlschrank), false, { prio: 2 }); })]];
      case 'bitsatz':
        if (z.bitsatz === 'sortiert') return ['Bitsatz', 'Ordentlich sortiert. Jedes Bit in seinem Fach.', []];
        return ['Bitsatz', 'Total durcheinander, die Hälfte liegt neben der Kassette.', [A('Bitsatz sortieren', 'werkzeug', bitsatzSortieren)]];
      case 'akkuschrauber':
        if (z.akku === 'repariert') return ['Akkuschrauber', 'Surrt wieder. Waldo kann ihn abholen.', []];
        return ['Akkuschrauber', 'Waldos Akkuschrauber. Nass, schlammig, macht keinen Mucks mehr.', [A('Reparieren', 'werkzeug', akkuReparieren)]];
      case 'tasse':
        if (obj?.userData.aufgeraeumt) return ['Kaffeetasse', 'Steht ordentlich auf dem Kühlschrank.', []];
        return ['Kaffeetasse', 'Benutzt, mit eingetrocknetem Kaffeerest. Gehört auf den Kühlschrank.', [A('In die Hand nehmen', 'hand', () => aufnehmen('tasse', obj))]];
      case 'leereflasche':
        if (hand.item) return ['Leere Bierflasche', `Du hast schon ${hand.item.cfg.name} in der Hand. Immer nur eine Sache.`, []];
        return ['Leere Bierflasche', 'Von Jonny. Natürlich. Gehört in den Bierkasten links neben dem Sofa.', [A('In die Hand nehmen (werfen mit Q)', 'hand', () => {
          if (!obj.userData.ruhe) { obj.rotation.set(0, 0, 0); obj.userData.liegend = true; }
          hand.nimm('bierflasche', obj);
          blip(520, 0.05);
          handleisteZeigen();
        })]];
      case 'spuele':
        return ['Spüle am Waschplatz', 'Edelstahlbecken mit Kalt- und Warmwasser. Hier kann man auch die Kackepumpe abwaschen.', []];
      case 'bierkasten':
        return ['Bierkasten', `Hier kommen Jonnys leere Flaschen rein. ${welt.kastenAnzahl()} von 20 Fächern belegt.`, []];
      case 'leiter':
        if (jz.leiter === 'wartet') return ['Johnnys Leiter', 'Jonny steht drunter und kommt nicht ran. Wie holst du sie runter?', [
          A('Räuberleiter mit Jonny (Minispiel)', 'hand', () => leiterRunterreichen('raeuber')),
          A('Mit dem Besen runterstupsen', 'werkzeug', () => leiterRunterreichen('besen')),
        ]];
        return ['Johnnys Leiter', 'Alu-Leiter von einem alten Camper. Hängt hier schon ewig.', [A('Anfassen', 'hand', () => {
          z.leiterZuletzt = sekundenSeitStart();
          if (dennisSiehts()) dennisSagt(sag(DENNIS.leiter), true, { prio: 2 });
          else ui.hinweis('Hängt fest. Und ist nicht deine.');
        })]];
      case 'stromwuerfel':
        return ['Stromverteiler', 'Gelber Würfel mit Steckdosen an jeder Seite. Hängt ziemlich tief.', [A('Anstupsen', 'hand', () => {
          const w = welt.stromWuerfelBei(kamera.position.x, kamera.position.z, 3);
          if (w) welt.anstossen(w);
          klonk(0.3);
        })]];
      case 'sieb':
        return ['Flusensieb', z.siebWarSauber ? 'Liegt auf dem Boden. Sauber war es mal.' : 'Liegt auf dem Boden, voller Fusseln.', [A('In die Hand nehmen', 'hand', () => siebAufheben(obj))]];
      case 'kackpumpe':
        if (wz.suchtPumpe) return ['Kackepumpe', 'Da ist sie! Hinterm Kompressor. Dennis und Waldo suchen sie gerade wie verrückt.', [A('Waldo zeigen', 'hand', () => pumpeZeigen())]];
        if (wz.pumpe === 'daheim' || wz.pumpe === 'zurueck') return ['Kackepumpe', 'Waldos Tauchpumpe für den Tank im Garten. Steht hier hinterm Kompressor. Holt Waldo sie, finden er und Dennis sie selbst.', []];
        return ['Kackepumpe', welt.pumpeIstDreckig ? 'Voller Gülle. Stinkt fürchterlich, Fliegen schwirren rum.' : 'Sauber abgewaschen. Gehört hinter den Kompressor.', [A('In die Hand nehmen', 'hand', () => aufnehmen('kackpumpe', welt.objekte.kackPumpe))]];
      case 'eier':
      case 'mettenden':
        return [id === 'eier' ? 'Lühmanns Landeier' : 'Mettenden', 'Für Dennis. Oder hinten auf den Jeep laden.', [A('In die Hand nehmen', 'hand', () => aufnehmen(id, obj))]];
      case 'wurst':
        return ['Mettwurst', 'Einzeln auf den Boden gepurzelt, aber noch heil. Dennis würde sie trotzdem nehmen.', [A('In die Hand nehmen', 'hand', () => aufnehmen('wurst', obj))]];
      case 'eierKaputt':
        return ['Kaputte Eier', 'Gelber Matsch. Die kann Dennis nicht mehr gebrauchen.', [A('Wegräumen', 'hand', () => { obj.removeFromParent(); klonk(0.1); ui.hinweis('Weggeräumt. Neue gibt’s bei Lühmann.'); })]];
      case 'creme':
        return ['Lockencreme', 'Dennis’ Lockencreme. Ohne die sitzt nix.', [A('In die Hand nehmen', 'hand', () => aufnehmen('creme', welt.objekte.creme))]];
      case 'latexhose':
        return ['Latexunterhose', 'Schwarz, eng, glänzend. Hängt am Haken. Frag lieber nicht.', [A('Lieber nicht anfassen', 'hand', () => {
          if (dennisSiehts()) dennisSagt(sag(DENNIS.latexhose), false, { prio: 2 });
          else ui.hinweis('Du lässt sie lieber hängen.');
        })]];
      case 'traeger':
        return ['Stahlträger', 'HEB 200, je gut 160 kg. Liegen hier rum.', [A('Anfassen', 'hand', traegerAnfassen)]];
      case 'poempel':
        return ['Pömpel', 'Saugglocke mit Holzstiel. Für alles, was nicht abläuft.', [A('In die Hand nehmen', 'hand', () => aufnehmen('poempel', welt.objekte.poempel))]];
      case 'ersteHilfe':
        if (TU.zustand === 'liegt' && !hand.item) return ['Erste-Hilfe-Kasten', 'Schnell!', [A('Kasten nehmen', 'hand', () => { hand.nimm('verbandskasten', welt.objekte.ersteHilfe); blip(520, 0.05); handleisteZeigen(); ui.hinweis('Jetzt auf Torben klicken.', 2500); })]];
        // N5: jederzeit in die Hand (und werfbar); Zurückhängen = Klick auf seinen Platz an der Wand
        return ['Erste-Hilfe-Kasten', 'Pflaster, Verband, Brandgel. Hoffentlich brauchst du den nicht.', hand.item ? [] : [A('In die Hand nehmen', 'hand', () => { hand.nimm('verbandskasten', welt.objekte.ersteHilfe); blip(520, 0.05); handleisteZeigen(); })]];
      case 'handy':
        return ['Dein Handy', '3 neue Nachrichten.', [A('In die Hand nehmen', 'hand', () => aufnehmen('handy', welt.objekte.handy))]];
      case 'muelleimer':
        if (z.feuer === 'brennt') return ['Mülleimer', 'Es brennt! Feuerlöscher holen, der hängt rechts an der Wand zwischen Schweißplatz und Waschplatz.', []];
        return ['Mülleimer', 'Voll mit Pappe und Schleifstaub. Brennt bestimmt gut.', []];
      case 'milch':
        return ['Milch', z.kaffeeInHand ? (z.kaffeeMilch ? 'Ist schon Milch drin.' : 'Dennis trinkt schwarz. Oder?') : 'Erst einen Kaffee kochen.', z.kaffeeInHand && !z.kaffeeMilch ? [A('Milch in den Kaffee', 'tasse', milchRein)] : []];
      case 'kaffeemaschine':
        return ['Kaffeemaschine', z.kaffeeInHand ? 'Du hast schon einen Kaffee in der Hand.' : 'Dennis’ ganzer Stolz.', z.kaffeeInHand ? [] : [A('Kaffee für Dennis kochen', 'tasse', kaffeeKochen)]];
      case 'kiwi':
        return ['Kiwis', z.kiwisWeg >= 6 ? 'Leer.' : `Noch ${6 - z.kiwisWeg} Kiwis. Gehören Dennis.`, z.kiwisWeg >= 6 ? [] : [A('Eine Kiwi nehmen und essen', 'hand', kiwiEssen)]];
      case 'brotdose':
        return ['Brotdose', 'Steht DENNIS drauf. Mit Edding.', [
          A('Reinschauen', 'auge', () => ui.hinweis('Eine Tomate und eine Banane. Riecht nach Mittagspause.')),
          A('Einmal abbeißen', 'hand', () => { mampfen(); return dennisSiehts() ? fehler('brotdose') : ui.hinweis('Heimlich abgebissen. Dennis hat nix gemerkt.'); }),
        ]];
      case 'box':
        return ['Soundbox', 'Ziemlich groß. Ziemlich laut.', [A(z.musik ? 'Ausschalten' : 'Anschalten', 'funke', musikUmschalten)]];
      case 'licht':
        return ['Lichtschalter', '', [A(z.licht ? 'Licht ausschalten' : 'Licht einschalten', 'hand', lichtUmschalten)]];
      case 'besen':
        return ['Besen', welt.dreck ? 'Der Boden könnte es vertragen.' : 'Alles sauber.', [A('Fegen', 'hand', fegen), A('In die Hand nehmen', 'hand', () => aufnehmen('besen', welt.objekte.besen))]];
      case 'dennis': {
        if (dennis.modus === 'liegen') return ['Dennis', 'Liegt auf dem Boden und hält sich die Hüfte.', [A('Dennis aufhelfen', 'hand', aufhelfen)]];
        if (dennis.modus === 'schlafen') return ['Dennis', 'Schläft. Schnarcht leise.', [A('Wecken', 'hand', wecken)]];
        if (dennis.modus === 'sitzen') return ['Dennis', 'Isst gerade. Lass ihn.', []];
        const a = [A('Fragen, was als Nächstes dran ist', 'frage', dennisFragen),
          A('Nach der Hüfte fragen', 'frage', () => nettSein('huefte')),
          A('Zuhören (er erzählt was)', 'frage', () => nettSein('zuhoeren')),
          A('Über Lydia reden', 'frage', () => nettSein('lydia'))];
        if (alleNaehte()) a.unshift(A('Ofen abgeben', 'abgeben', abgeben));
        if (z.kaffeeInHand) a.unshift(A('Kaffee geben', 'tasse', kaffeeGeben));
        return ['Dennis', 'Dein Schweißkurslehrer.', a];
      }
      // ---------- Landschaft: Lühmanns Hof, Schilder, Briefkasten, umgekippter T5 ----------
      case 'sb_eier':
        return ['Lühmanns Landeier', 'Frische Eier vom Hof. Wir dürfen anschreiben.', [A('10 Eier nehmen und anschreiben', 'hand', () => einkaufen('eier'))]];
      case 'sb_mettenden': {
        const ks = welt.draussen.landschaft.kuehlschrank;
        if (!ks.istAuf) return ['Peters Kühlschrank', 'Hier gibt es Mettenden und Käse. Tür aufmachen und nachsehen.', [A('Tür öffnen', 'hand', () => { ks.auf(true); if (!fxEinmal('0041', 0.8)) klonk(0.25); })]];
        return ['Peters Kühlschrank', 'Offen. Innen leuchtet es: Mettenden, geräuchert, und Käse. Dennis liebt beides.', [
          A('Mettenden nehmen und anschreiben', 'hand', () => einkaufen('mettenden')),
          A('Käse nehmen und anschreiben', 'hand', () => einkaufen('kaese')),
          A('Tür zumachen', 'hand', () => { ks.auf(false); klonk(0.2); }),
        ]];
      }
      case 'sb_liste':
        return ['Anschreibeliste', `Auf der Liste stehen schon: Dennis 10 Eier, Dennis 4 Mettenden, Waldo 2 Mettenden, Jonny 6 Eier${z.angeschrieben ? `, und von dir: ${z.angeschrieben}` : ''}.`, []];
      case 'sb_kasse':
        return ['Vertrauenskasse', 'Bezahlen müssen wir nicht, wir schreiben an. Lühmann kennt uns.', []];
      case 'kuh':
        return ['Peters Kuh', sag(['Muuuh. Guckt dich an und kaut weiter.', 'Schwarzbunt und sehr entspannt.', 'Interessiert sich nur für Gras.']), [A('Streicheln', 'hand', () => { ui.hinweis('Die Kuh schnaubt zufrieden.'); blip(160, 0.25, 0.12); })]];
      case 'huhn':
        return ['Peters Huhn', 'Pickt im Gras. Legt vermutlich Lühmanns Landeier.', []];
      case 'huehnermobil':
        return ['Hühnermobil', 'Peters grüner Hühnerstall auf Rädern. Wird alle paar Tage weitergezogen.', []];
      case 'schild_landeier':
        return ['Schild', 'Lühmanns Landeier – da lang.', []];
      case 'schild_reich':
        return ['Schild', 'DENNIS REICH – Kein Zutritt! Selbst in den Boden gehauen.', []];
      case 'schild_rad':
        return ['Schild', '(Fahrradfahrer werden geduldet)', []];
      case 'schild_privat':
        return ['Schild', 'Privatweg. Befahren auf eigene Gefahr.', []];
      case 'schild_vorsicht':
        return ['Schild', 'Vorsicht! Freilaufender Dennis.', []];
      case 'briefkasten':
        return ['Dennis’ Briefkasten', z.briefGelesen ? 'Leer. Die Werbung hast du schon rausgeholt.' : 'Das Fähnchen ist oben. Da ist Post drin.', z.briefGelesen ? [] : [A('Reingucken', 'auge', () => { z.briefGelesen = true; ui.hinweis('Drin: Werbung vom Baumarkt, ein dicker Stapel GEZ-Forderungen und eine Postkarte von Lydia.', 6000); })]];
      case 'vw_t5':
        return ['Umgekippter VW T5', 'Doppelkabine mit Pritsche, liegt auf der Seite. Die Reifenspuren in der Wiese erzählen den Rest. Keiner verletzt, aber der Wagen ist hin.', []];
      case 'kofferraum': {
        const k = welt.carport;
        return ['Kofferraum', k.kofferAuf ? 'Offen. Drin liegen ein Kettenhemd und eine Gerte. Fragen wir nicht.' : 'Der Kofferraum vom Benz. Nicht abgeschlossen.',
          [A(k.kofferAuf ? 'Zumachen' : 'Aufmachen', 'hand', () => { k.kofferraum(!k.kofferAuf); klonk(0.3); })]];
      }
      case 'spanngurte':
        return ['Spanngurte', 'Zwei Spanngurte, wild auf den Boden geschmissen. Dennis hasst das.', z.gurte === 'boden' ? [A('Aufrollen', 'hand', gurteAufrollen)] : []];
      case 'kettenhemd':
        if (dennisSiehts() && ruhig() && sekundenSeitStart() - (z.kettenhemdZuletzt ?? -99) > 60) { z.kettenhemdZuletzt = sekundenSeitStart(); setTimeout(() => dennisSagt(sag(DENNIS.kettenhemd), false, { prio: 0 }), 500); }
        return ['Kettenhemd', 'Ein echtes Kettenhemd. Schwer. Riecht nach Leder und Geheimnissen. Besser nicht nachfragen.', []];
      case 'peitsche':
        if (!welt.carport.kofferAuf && obj?.parent === welt.carport.benz) return ['Gerte', 'Liegt im Kofferraum. Erst aufmachen.', []];
        return ['Gerte', 'Schwarze Lederwicklung, schmale Schlaufe. Was macht die in Dennis\' Kofferraum?', [A('In die Hand nehmen', 'hand', () => aufnehmen('peitsche', obj))]];
      case 'benz':
        if (dennisSiehts() && ruhig() && sekundenSeitStart() - (z.benzZuletzt ?? -99) > 40) { z.benzZuletzt = sekundenSeitStart(); aerger(1); setTimeout(() => dennisSagt(sag(DENNIS.benz), true, { prio: 0 }), 600); }
        return ['Mercedes 123', 'Dennis\' ein und alles: weißer W123. In der Motorhaube steckt eine Gehwegplatte, die Plane darüber hat ein Loch. Passiert heute Nacht um 4.', []];
      case 'sofa':
      case 'terrassensofa': {
        const werkstatt = id === 'sofa';
        if (werkstatt && (dennis.modus === 'sitzen' || dennis.modus === 'schlafen' || z.mittag === 'gerade')) return ['Sofa', 'Dennis’ Sofa. Gerade liegt er selbst drauf.', []];
        return [werkstatt ? 'Sofa' : 'Sofa auf der Terrasse', werkstatt ? 'Dennis’ altes Sofa. Durchgesessen, aber gemütlich.' : 'Altes Zweisitzer-Sofa vor dem Wohnwagen. Blick auf die Wiese.',
          [A('Hinsetzen', 'sitzen', () => hinsetzen(werkstatt))]];
      }
      case 'wohnwagen':
        return ['Wohnwagen', 'Alter Wohnwagen unterm Carport, mit kleiner Holzterrasse und Lichterkette. Die Tür ist zu.', []];
      case 'carport':
        return ['Carport', 'Auf dem Dach liegen alte Turnmatten, beschwert mit Gehwegplatten. Damit die Eicheln nicht so laut prasseln. Eine Matte fehlt.', []];
      case 'turnmatte':
        return ['Turnmatte', 'Vom Carport-Dach geweht. Die Gehwegplatte, die drauf lag, ist jetzt im Benz.', []];
      case 'muelltonnen':
        return ['Mülltonnen', 'Restmüll, Papier, Bio. Die blaue geht nicht mehr zu.', []];
      case 'hintertuer':
        return ['Hintertür', 'Geht raus auf den Schrottplatz. Dahinter steht das Carport für Hoflader, Paletten und Pritsche.', []];
      case 'schrott':
        return ['Schrott', 'Altmetall, Felgen, kaputte Fahrräder, alte Gasflaschen. Dennis sagt, das ist alles noch was wert.', []];
      case 'betonmischer':
        return ['Betonmischer', 'Ein Rad fehlt, der Motor ist ausgebaut, die Trommel hat eine Delle. Dennis sagt, den macht er noch fertig.', []];
      case 'ventilator':
        return ['Ventilator', 'Alter Standventilator, umgekippt. Ein Flügel ist abgebrochen.', []];
      case 'mofa':
        return ['Mofa', 'Kaputtes Mofa, der Motor fehlt. Nur noch Rahmen, Räder und Lenker.', []];
      case 'schrauben':
        return ['Schraubenhaufen', 'Schrauben, Muttern, Scheiben. Irgendwann sortiert Dennis die. Sagt er.', []];
      case 'stepper':
        return ['Stepper', 'Weißer Heimtrainer, kaputt: ein Pedal ist ab, der Lenker verbogen, das Display gesprungen. Benutzt hat ihn eh keiner.', []];
      case 'treckerreifen':
        return ['Treckerreifen', 'Riesig. Wo der herkommt, weiß keiner. Dennis meint, daraus wird mal ein Sandkasten.', []];
      case 'kicker':
        return ['Kicker', 'Alter Tischkicker. Ein Bein ab, eine Stange fehlt, die Roten haben trotzdem gewonnen.', []];
      case 'gitterbox':
        return ['Gitterbox', 'Randvoll: Kleinteile oder alte Felgen. Sortiert hat das nie jemand.', []];
      case 'container':
        return ['Metallcontainer', 'Blauer Metallcontainer, an der Längsseite aufgeschnitten. Drin liegt Material: Träger, Vierkant, Rohre, Flachstahl, alles 6 Meter. Passt gerade so rein.', []];
      case 'carportHinten':
        return ['Carport hinterm Haus', 'Drei Plätze: Paletten, Pritsche, Weidemann. Die Pritsche fehlt noch.', []];
      case 'weidemann':
        return ['Hoflader', 'Roter Hoflader mit geschlossener Kabine und Palettengabel. Schlüssel steckt nicht.', []];
      case 'minijeep':
        return ['Mini-Jeep', 'Rosa Elektro-Jeep in Kindergröße. Wem der wohl gehört?', []];
      case 'feuerschale':
        return ['Feuerschale', 'Kalte graue Asche, oben auf dem Rost eine schwarze, uralte Bratwurst.', []];
      default:
        return null;
    }
  }

  async function klick(treffer) {
    if (z.vorbei) return;
    if (fahrten.faehrt) { ui.hinweis('Erst aussteigen (E).'); return; }
    // Schalter (Box, Licht) reagieren sofort, ohne erst hinzulaufen
    const schalter = treffer?.info && (treffer.info.id === 'box' || treffer.info.id === 'licht');
    if (schalter && !steuerung.gesperrt && !ui.menueOffen()) {
      if (treffer.info.id === 'box') musikUmschalten(); else lichtUmschalten();
      return;
    }
    if (z.beschaeftigt && !z.spielerFrei) return;
    if (ui.menueOffen()) { ui.schliesseMenue(); return; }
    if (!treffer) return;
    const { info, obj } = treffer;
    if (z.beschaeftigt && (info?.id === 'dennis' || info?.id === 'torben')) { ui.hinweis(TU.zustand === 'laeuft' ? 'Dennis und Torben schleppen gerade den Träger.' : 'Gerade nicht.', 2200); return; }
    if (obj && !obj.visible) {
      if (info.id === 'dennis') ui.hinweis('Dennis ist gerade auf dem Klo.');
      return;
    }
    if (info || hand.item) aktiv();
    if (steuerung.sitzt && info && treffer.abstand > 2.2) { ui.hinweis('Zu weit weg. Erst aufstehen (WASD oder Leertaste).', 2200); return; }
    if (hand.item && (await klickMitHand(treffer))) return;
    if (!info) return;
    steuerung.sperre(true);
    await hinZu(info, obj);
    steuerung.sperre(false);
    const m = menueFuer(info.id, obj);
    if (!m) return;
    const [titel, text, aktionen] = m;
    if (!aktionen.length) { ui.hinweis(`${titel}: ${text || 'Gerade nichts zu tun.'}`); return; }
    // Nur eine Möglichkeit: direkt ausführen, kein Menü
    if (aktionen.length === 1) { aktionen[0].tun(); return; }
    ui.aktionsMenue(titel, text, aktionen);
  }

  async function stationWaehlen(id) {
    if (z.vorbei || (z.beschaeftigt && !z.spielerFrei)) return;
    ui.schliesseMenue();
    steuerung.sperre(true);
    if (id === 'dennis') {
      await hinZu({ id: 'dennis' }, dennis.wurzel);
      steuerung.sperre(false);
      const [t, i, a] = menueFuer('dennis');
      ui.aktionsMenue(t, i, a);
    } else {
      await steuerung.zuStation(id);
      steuerung.sperre(false);
    }
  }

  // ---------- Anfang und Ende ----------
  async function intro() {
    stimmenLaden();
    z.beschaeftigt = true;
    steuerung.sperre(true);
    aktualisieren();
    await new Promise((r) => setTimeout(r, 400));
    await dennisKommt(1.6);
    await auftritt({ schluessel: ['begruessung'], text: DENNIS.begruessung, stufe: 'mittel', stimmung: 'ruhig' });
    dennis.heim();
    steuerung.sperre(false);
    z.beschaeftigt = false;
  }

  function note() {
    const qs = [z.anzeichnenQ ?? 0, z.schnittQ ?? 0, ...Object.values(z.naehte).map((q) => q ?? 0), z.lackQ ?? 0];
    const qualitaet = qs.reduce((a, b) => a + b, 0) / qs.length;
    // Arbeit zählt 75 Punkte, Dennis' Laune 25 (Mittel aus höchster Wut und Wut am Ende), dazu Abzüge
    const wut = (z.wutMax + z.wut) / 2;
    const teile = {
      arbeit: qualitaet * 0.75,
      laune: (100 - wut) * 0.25,
      fehler: -Math.min(15, z.fehler.length * 1.5),
      werkstatt: -((welt.dreck ? 4 : 0) + (z.dennisHatGefegt ? 2 : 0)),
      paletten: Math.min(6, z.palettenRekord || 0), // Paket G: je gestapelte Palette hinterm Haus 1 Punkt, höchstens 6
    };
    const punkte = Math.min(100, teile.arbeit + teile.laune + teile.fehler + teile.werkstatt + teile.paletten);
    const n = punkte >= 85 ? 1 : punkte >= 72 ? 2 : punkte >= 58 ? 3 : punkte >= 45 ? 4 : punkte >= 30 ? 5 : 6;
    return { n, qualitaet: Math.round(qualitaet), punkte: Math.round(punkte), teile, wut: Math.round(wut) };
  }

  async function ende() {
    z.vorbei = true;
    z.beschaeftigt = true;
    steuerung.sperre(true);
    aktualisieren();
    const { n, qualitaet, punkte, teile, wut } = note();
    const pkt = (x) => `${x > 0 ? '+' : ''}${Math.round(x)}`;
    const kat = n <= 2 ? 'ende_gut' : n <= 4 ? 'ende_mittel' : 'ende_schlecht';
    const texte = { ende_gut: DENNIS.ende.gut, ende_mittel: DENNIS.ende.mittel, ende_schlecht: DENNIS.ende.schlecht };
    const stimmung = n <= 2 ? 'froh' : n <= 4 ? 'skeptisch' : 'sauer';
    dennis.stimmung(stimmung);
    if (z.ort !== 'abgegeben') await dennisKommt(1.6);
    jingle(n <= 4);
    if (n >= 5) await auftritt({ schluessel: [kat, 'rausgeflogen', 'ausraster'], text: texte[kat], stufe: 'voll', stimmung, seite: true });
    else await dennisSagt(texte[kat], false, { minMs: 4500 });
    const minuten = Math.round((performance.now() - z.start) / 60000);
    const naehte = Object.entries(NAEHTE).map(([k, nn]) => `<li><span>${nn.name}</span><b>${z.naehte[k]} %</b></li>`).join('');
    const bestanden = n <= 4;
    await ui.infoDialog(bestanden ? 'Bestanden!' : 'Nicht bestanden!', `
      <img class="ende-foto" src="assets/ende-${bestanden ? 'bestanden' : 'nichtbestanden'}.webp" alt="">
      <div class="note" style="color:${n <= 2 ? '#2b7a2b' : n <= 4 ? '#b5641b' : '#b3170d'}">Note ${n}</div>
      <ul class="wertung-liste">
        <li><span>Anzeichnen</span><b>${z.anzeichnenQ ?? 0} %</b></li>
        <li><span>Schnitt</span><b>${z.schnittQ} %</b></li>${naehte}
        <li><span>Lack</span><b>${z.lackQ ?? 0} %</b></li>
        <li><span>Verarbeitung gesamt</span><b>${qualitaet} %</b></li>
        <li><span>Dennis-Puls am Ende</span><b>${ui.pulsAusWut(z.wut)}</b></li>
        <li><span>Höchster Dennis-Puls</span><b>${ui.pulsAusWut(z.wutMax)}</b></li>
        <li><span>Werkstatt</span><b>${welt.dreck ? 'dreckig' : z.dennisHatGefegt ? 'Dennis musste fegen' : 'gefegt'}</b></li>
        <li><span>Zeit</span><b>${minuten} Min.</b></li>
      </ul>
      <p><b>So kommt die Note zustande (${punkte} von 100 Punkten):</b></p>
      <ul class="wertung-liste">
        <li><span>Arbeit (${qualitaet} % Verarbeitung, max. 75)</span><b>${pkt(teile.arbeit)}</b></li>
        <li><span>Dennis’ Laune (Puls im Schnitt ${ui.pulsAusWut(wut)}, max. 25)</span><b>${pkt(teile.laune)}</b></li>
        <li><span>Fehler (je 1,5, höchstens 15)</span><b>${pkt(teile.fehler)}</b></li>
        <li><span>Werkstatt</span><b>${pkt(teile.werkstatt)}</b></li>
        <li><span>Paletten hinterm Haus (je 1, höchstens 6)</span><b>${pkt(teile.paletten)}</b></li>
      </ul>
      <p class="klein">Note 1 ab 85, 2 ab 72, 3 ab 58, 4 ab 45 Punkten (bestanden), 5 ab 30, darunter 6.</p>
      ${z.fehler.length ? `<p><b>Fehler (${z.fehler.length}):</b></p><ul class="fehler-liste">${z.fehler.map((f) => `<li>${f}</li>`).join('')}</ul>` : '<p><b>Kein einziger Fehler. Dennis ist sprachlos.</b></p>'}`,
    [{ text: 'Nochmal' }]);
    location.reload();
  }

  async function rausgeflogen(text = DENNIS.rausgeflogen) {
    z.vorbei = true;
    dennis.stimmung('wut');
    await auftritt({ schluessel: ['rausgeflogen', 'ausraster'], text, stufe: 'voll', stimmung: 'wut' });
    jingle(false);
    await ui.infoDialog('Rausgeflogen!', `<img class="ende-foto" src="assets/ende-nichtbestanden.webp" alt="">
      <p>Dennis ist der Kragen geplatzt.</p>
      <ul class="fehler-liste">${z.fehler.map((f) => `<li>${f}</li>`).join('')}</ul>
      <p class="klein">Tipp: Die Regeln an der Wand hinter der Werkbank lesen.</p>`,
    [{ text: 'Nochmal versuchen', klasse: 'rot' }]);
    location.reload();
  }

  // Dennis guckt misstrauisch, wenn gleich was schiefgehen könnte
  function beobachten() {
    if (z.beschaeftigt || z.vorbei || dennis.modus === 'liegen') return;
    const st = steuerung.station();
    let riskant = false;
    if (st === 'werkbank' && z.ort === 'werkbank' && !z.geschnitten && (!z.gespuelt || !z.ppe.brille)) riskant = true;
    if (st === 'schweiss' && z.ort === 'schweiss' && (!z.ppe.helm || !z.masse)) riskant = true;
    const s = riskant ? 'skeptisch' : stimmungAusWut() === 'wut' ? 'sauer' : 'ruhig';
    dennis.stimmung(s);
  }

  let letztePos = null;
  let letzteDennisPos = null;
  let zuletztGelaufen = -99;
  let dennisZuletztGelaufen = 0;
  const sekundenSeitStart = () => (performance.now() - z.start) / 1000;

  // ---------- Wut baut sich ab, Vorzeichen (Gähnen, Hüfte, Uhr), überlappende Ereignisse ----------
  // Läuft gerade kein anderes Ereignis?
  // Audio-Regel (Joel): ein neues Ereignis mit Ton startet nicht, solange schon etwas mit Ton läuft (Telefonat, Dennis
  // spricht oder hat noch Sätze in der Warteschlange, Video, Hula-Hoop). Es wartet, bis das vorbei ist.
  function audioFrei() { return !z.telefon && !z.hula && ruhig() && !buehneBelegt(); }
  function ruhigeLage() {
    return audioFrei() && z.feuer !== 'brennt' && z.leck !== 'spritzt' && z.huefte !== 'liegt' && z.huefte !== 'geht' && z.huefte !== 'vorzeichen'
      && z.mittag !== 'gerade' && z.mittag !== 'vorzeichen' && !z.aufKlo && z.verstopft !== 'ja' && !waldoDa() && !z.motorhaube;
  }
  function wutUndVorzeichen(dt) {
    const t = sekundenSeitStart();
    // Wut sinkt von selbst: kommt 20 s lang kein neuer Ärger dazu, alle 10 s um 1 Punkt
    if (z.wut > (z.wutVorher ?? z.wut) + 0.01) z.letzterAerger = t;
    if (t - (z.letzterAerger ?? 0) > 20 && z.wut > 0) {
      if (z.abbauSeit === undefined) z.abbauSeit = t;
      if (t - z.abbauSeit >= 10) {
        z.abbauSeit = t;
        z.wut = Math.max(0, z.wut - 1);
        ui.wutZeigen(z.wut, stimmungAusWut());
      }
    } else z.abbauSeit = undefined;
    z.wutVorher = z.wut;
    if (t - (z.wutVerlaufZuletzt ?? -99) >= 5) {
      z.wutVerlaufZuletzt = t;
      (z.wutVerlauf = z.wutVerlauf || []).push({ t, wut: z.wut });
      while (z.wutVerlauf.length && t - z.wutVerlauf[0].t > 60) z.wutVerlauf.shift();
    }
    // Überlappende Ereignisse: in den ersten 4 Minuten nie, danach immer öfter (alle 20 s neu gewürfelt, höchstens 55 %)
    if (t > (z.ueberlappWurf ?? 0)) {
      z.ueberlappWurf = t + 20;
      z.ueberlappOk = t > 240 && Math.random() < Math.min(0.55, (t - 240) / 600);
    }
    const kannGeste = dennis.modus === 'normal' && dennis.wurzel.visible && !z.beschaeftigt && !dennis.telefoniert && !z.hula && !z.dennisFegt && !z.dennisLoescht;
    // Vorzeichen-Gesten: Hüfte reiben bzw. auf die Uhr schauen, alle paar Sekunden
    if ((z.huefte === 'vorzeichen' || z.mittag === 'vorzeichen') && kannGeste && t > (z.naechsteGeste ?? 0)) {
      z.naechsteGeste = t + 6;
      dennis.geste(z.huefte === 'vorzeichen' ? 'huefte' : 'uhr', 3.5);
    }
    // Gähnen: alle 100–160 s; danach 40 s lang wirkt Kaffee besser
    if (z.naechstesGaehnen === undefined) z.naechstesGaehnen = 70 + Math.random() * 40;
    if (t > z.naechstesGaehnen && kannGeste && !buehneBelegt()) {
      z.naechstesGaehnen = t + 100 + Math.random() * 60;
      z.muedeBis = t + 40;
      dennis.geste('gaehnen', 3.2);
      brummeln(2, 0, 0.6);
      if (ruhig() && Math.random() < 0.6) setTimeout(() => dennisSagt(sag(DENNIS.gaehnen), false, { prio: 0 }), 1400);
      // ein zweites Mal gähnen, wenn noch kein Kaffee kam
      setTimeout(() => { if (sekundenSeitStart() < (z.muedeBis ?? 0) && dennis.modus === 'normal') dennis.geste('gaehnen', 3); }, 18000);
    }
  }
  // Nett sein: entspannt (unter „sauer“) sinkt die Wut, gestresst wird er stinkig; nicht beliebig oft
  function nettSein(was) {
    const t = sekundenSeitStart();
    if (!dennisSiehts()) return;
    z.nett = z.nett || {};
    // Hüfte fragen, während er sie sich reibt: man kommt ihm zuvor, das Ereignis fällt aus
    if (was === 'huefte' && z.huefte === 'vorzeichen') {
      z.huefte = 'vermieden';
      z.nett.zuletzt = t; z.nett.huefte = t;
      z.wut = Math.max(0, z.wut - 8);
      aktualisieren();
      dennis.stimmung('froh');
      ui.lobZeigen(sag(DENNIS.huefteVermieden));
      setTimeout(() => dennis.stimmung('ruhig'), 4000);
      return;
    }
    // Spam: dasselbe Thema innerhalb von 60 s oder irgendwas innerhalb von 15 s nervt
    if (t - (z.nett[was] ?? -999) < 60 || t - (z.nett.zuletzt ?? -999) < 15) {
      z.nett.zuletzt = t;
      aerger(3);
      dennisSagt(sag(DENNIS.nettNerven), true, { prio: 2 });
      return;
    }
    z.nett[was] = t; z.nett.zuletzt = t;
    if (z.wut >= 40) {
      aerger(4);
      dennisSagt(sag(DENNIS.nettGestresst), true, { prio: 2 });
      return;
    }
    z.wut = Math.max(0, z.wut - 5);
    aktualisieren();
    dennisSagt(sag(DENNIS.nett[was]), false, { prio: 2, minMs: 5500 });
  }

  // ---------- Fahrzeuge: selbst fahren, Jonny/Waldo/Torben fahren rum (js/fahrten.js) ----------
  const fahrten = baueFahrten({
    fz, welt, scene: dennis.wurzel.parent, dennis, jonny, waldo, torben, steuerung, kamera, hand, z, jz, wz, sag, dennisSagt, aerger, lob,
    sekunden: sekundenSeitStart, warte,
    dennisFrei: () => dennis.modus === 'normal' && dennis.wurzel.visible && !z.aufKlo && !z.hula && !z.beschaeftigt && !buehneBelegt()
      && z.mittag !== 'gerade' && !z.dennisFegt && !z.dennisLoescht && !z.dennisRaeumt,
  });  // ---------- E2b: Joels Pritsche abschleppen (js/pritsche.js) ----------
  // Paket 4, Bug 4: grüne Ablage-Markierung, nur solange das passende Ding in der Hand ist
  const zielMarken = baueZielMarken(dennis.wurzel.parent);
  const _zm = new THREE.Vector3();
  // Kackepumpe (sauber) -> ihr Platz am Kompressor
  zielMarken.regel('pumpeKompressor', () => (hand.item?.id === 'kackpumpe' && !welt.pumpeIstDreckig
    ? _zm.set(welt.objekte.kackPumpe.userData.wand.pos.x + 0.1, 0, welt.objekte.kackPumpe.userData.wand.pos.z) : null), 1.6);
  // Spanngurte (aufgerollt) -> unten ins Regal links (Markierung am Boden vor dem Regal)
  zielMarken.regel('gurteRegal', () => (hand.item?.id === 'gurte' ? _zm.set(REGAL.x + 0.35, 0, REGAL.z) : null), 1.6);
  // Kackepumpe (dreckig) -> Spüle am Waschplatz zum Abwaschen (geht auch im Bad, markiert ist der nächste Platz)
  zielMarken.regel('pumpeSpuele', () => (hand.item?.id === 'kackpumpe' && welt.pumpeIstDreckig
    ? _zm.set(welt.objekte.spuele.position.x - 0.55, 0, welt.objekte.spuele.position.z) : null), 1.4);
  // Pritsche (Carport-Bucht) und Metall (vor dem Container) haben schon ihre eigene grüne Fläche (pritsche.js, metall.js)
  const pritsche = bauePritsche({ welt, scene: dennis.wurzel.parent, fz, fahrten, kumpels, hand, kamera, steuerung, ui, z, sag, dennisSagt, aerger, lob,
    sekunden: sekundenSeitStart, warte, reinkommen, rausgehen, ruhigeLage, handleisteZeigen, klonk, blip, sd, andererAuftrag: () => metall.aktiv });
  // ---------- E3: Metall-Lieferung (js/metall.js) ----------
  const metall = baueMetall({ welt, scene: dennis.wurzel.parent, fz, fahrten, kumpels, pritsche, hand, kamera, steuerung, ui, z, sag, dennisSagt, aerger, lob, fehler,
    sekunden: sekundenSeitStart, warte, reinkommen, rausgehen, ruhigeLage, handleisteZeigen, klonk, blip, sd });
  // ---------- E4: Mettenden grillen (js/grillen.js) ----------
  // Gäste: wer gerade da und frei ist, kommt zum Grill (belegen = für andere Abläufe blockieren)
  const gaeste = () => {
    const tb = fahrten.zustand.torben;
    const g = (id, name, figur, frei, belegen, sagt, texte) => ({ id, name, figur, frei, belegen, sagt, texte,
      gehZu: (x, zz, t) => figur.gehZu(x, zz, t), zurueck: (p) => figur.gehZu(p.x, p.z, 1.3) });
    const liste = [
      { ...g('dennis', 'Dennis', dennis, () => dennis.modus === 'normal' && dennis.wurzel.visible && !z.aufKlo && !z.hula && !z.beschaeftigt && !buehneBelegt()
        && z.mittag !== 'gerade' && !z.dennisFegt && !z.dennisLoescht && !z.dennisRaeumt && z.feuer !== 'brennt',
      (an) => { z.beschaeftigt = an; }, (t) => dennisSagt(t, false, { prio: 1 }),
      { frage: DENNIS.grillen.frage, gut: DENNIS.grillen.bekommtGut, verkohlt: DENNIS.grillen.bekommtVerkohlt, roh: DENNIS.grillen.bekommtRoh, keine: DENNIS.grillen.keine }),
      zurueck: () => dennis.heim() },
      g('jonny', 'Jonny', jonny, () => jz.da && !jz.beschaeftigt && jonny.wurzel.visible && !z.jonnyRaucht, (an) => { jz.beschaeftigt = an; }, (t) => ui.jonnySagt(t), JONNY.mettende),
      g('waldo', 'Waldo', waldo, () => waldoDa() && !wz.beschaeftigt && waldo.wurzel.visible, (an) => { wz.beschaeftigt = an; }, (t) => ui.waldoSagt(t), WALDO.mettende),
      g('torben', 'Torben', torben, () => tb.da && !tb.unterwegs && torben.wurzel.visible && !fahrten.faehrt && !['laeuft', 'liegt', 'sofa'].includes(TU.zustand),
        (an) => { if (an) { tb.grillPause = tb.naechsteFahrt; tb.naechsteFahrt = Infinity; } else tb.naechsteFahrt = sekundenSeitStart() + 20; }, (t) => ui.torbenSagt(t), TORBEN.mettende),
      g('kumpel-david', 'David', kumpels.alle.david, () => davidFrei() && kumpels.alle.david.wurzel.visible, (an) => { dv.beschaeftigt = an; }, (t) => ui.davidSagt(t), DAVID.mettende),
    ];
    if (sd.kumpelDa && sd.id !== 'david' && kumpels.alle[sd.id]?.wurzel.visible) {
      const f = kumpels.alle[sd.id], name = f.wurzel.userData.interaktiv.name;
      liste.push(g(`kumpel-${sd.id}`, name, f, () => !sd.unterwegs, (an) => { sd.unterwegs = an; }, (t) => t && ui.hinweis(`${name}: „${t}“`, 3800), KUMPEL.mettende));
    }
    return liste;
  };
  const grillen = baueGrillen({ welt, scene: dennis.wurzel.parent, fz, fahrten, hand, kamera, steuerung, ui, z, sag, dennisSagt, aerger, lob,
    sekunden: sekundenSeitStart, warte, handleisteZeigen, klonk, gaeste });
  // ---------- Paket 10: Motorhaube für den Benz (js/motorhaube.js) ----------
  // startet nicht, solange ein anderes Ereignis läuft, das den Spieler fordert
  const andereEreignisse = () => metall.aktiv || !(pritsche.pz.phase === 'aus' || pritsche.pz.phase === 'fertig') || grillen.gz.phase === 'liegt' || grillen.gz.spielt || (!!TU.zustand && TU.zustand !== 'fertig')
    || (!!z.gurte && z.gurte !== 'regal') || z.kuehlOffenSeit != null || z.leck === 'spritzt' || z.feuer === 'brennt' || jz.leiter === 'wartet' || waldoDa() || dv.da;
  const motorhaube = baueMotorhaube({ welt, scene: dennis.wurzel.parent, fz, fahrten, hand, kamera, steuerung, ui, z, sag, dennis, dennisSagt, lob,
    sekunden: sekundenSeitStart, ruhigeLage, buehneBelegt, zielMarken, andereEreignisse, handleisteZeigen, klonk, blip, warte });


  // Paket Sounds: Schritte, solange man zu Fuß geht (0036 Kies draußen, 0037 Werkstatt/Bad drinnen), Schleife an
  // zufälliger Stelle; Stehenbleiben, Fahren, Sitzen = still. Sprung (Testmenü, Teleport) zählt nicht als Gehen.
  const schrittTon = { ton: null, nr: null, x: null, z: null, still: 0 };
  function schrittUpdate(dt) {
    const p = kamera.position;
    const weg = schrittTon.x === null || dt <= 0 ? 0 : Math.hypot(p.x - schrittTon.x, p.z - schrittTon.z);
    schrittTon.x = p.x; schrittTon.z = p.z;
    const tempo = dt > 0 ? weg / dt : 0;
    const geht = tempo > 0.6 && tempo < 8 && !fahrten.faehrt && !z.vorbei;
    schrittTon.still = geht ? 0 : schrittTon.still + dt;
    const nr = welt.istDraussen(p.x, p.z) ? '0036' : '0037';
    if (schrittTon.ton && (schrittTon.still > 0.15 || nr !== schrittTon.nr)) { schrittTon.ton.stopp(); schrittTon.ton = null; }
    if (geht && !schrittTon.ton) { schrittTon.ton = fxDauer(nr, nr === '0036' ? 0.45 : 0.4); schrittTon.nr = nr; }
    if (schrittTon.ton) schrittTon.ton.pegel(tempo > 3 ? 1.25 : 1);
  }

  return {
    zustand: z,
    klick,
    test: { schneiden, zumSpuelen, hinsetzen, zielMarken, kuehlschrankOffen, werkzeugLiegt, sek: () => sekundenSeitStart(), wegLaenge, schaffbar, fehler, dennisFragen, waescheFertigTest, fristenVorbei, torbenLiegtTest, torbenFristVorbei, lauf, rausgehen, waldoFigur: waldo, pritsche, metall, grillen, motorhaube, gaesteFrei: () => gaeste().map((g) => g.id + ':' + g.frei()), dv, davidKommt, davidGeht, davidGassi, davidRohrzange, davidLoescher, davidTischgestell, davidRauchtMitJonny, get z() { return z; }, OFEN_SCHRITTE, ofenStand, schutzAn, armAnpassen, setzeWut(w) { z.wut = w; aktualisieren(); }, zeitVor(sek) { z.start -= sek * 1000; }, waescheUebernehmen, kaffeeKochen, hulaHoop, einkaufen, kiwiEssen, TU, torbenUnfall, torbenVerarzten, torbenVerbandAn, spanngurtEreignis, gurteHinwerfen, gurteAufrollen, dennisRolltGurte, feuerStart, leckStart, kloVerstopft, poempeln, siebRaus, tanzPause, musikUmschalten, handVoll: () => !!hand.item, dennisSiehts, werkstattLaut, dennisJagen, fahrten, nettSein, wutUndVorzeichen, ruhigeLage, bitsatzSortieren, waldoAkkuschrauber, akkuReparieren, tasseWegraeumen, dennisRaeumtTassen, sd, kumpelBesuch, jonnySpuelt, waldoSpuelt, kumpelSpuelt, dennisTelefoniert, flascheHochheben, flascheAbstellen, ventilAufdrehen, spuelen, anzeichnen, lackieren, hueftePlatt, mittagspause, kloPause, wz, waldoBesuch, waldoGeht, kackePumpe, waldoPumpeZurueck, sofaStreit, jonnyRaus, jonnyRein, aufnehmen, pumpeWaschen, pumpeZurueckstellen, jz, jonnyBier, jonnyKitzelt, jonnyLeiterHolen, leiterRunterreichen, jonnyStoert, jonnySodbrennen }, // nur für Tests (Playwright)
    stationWaehlen,
    intro,
    aktualisieren,
    update(dt) {
      fristenEinfrieren();
      aufgabenUpdate(dt);
      beobachten();
      spritzUpdate(dt);
      loeschUpdate(dt);
      fegeUpdate(dt);
      schrittUpdate(dt);
      if (z.vorbei) return;
      fahrten.update();
      pritsche.update(dt);
      metall.update(dt);
      grillen.update(dt);
      motorhaube.update(dt);
      sitzUpdate();
      zielMarken.update(dt);
      wutUndVorzeichen(dt);
      waescheUpdate(dt);
      jonnyUpdate();
      waldoUpdate();
      // in die Nähe der Stahlträger: Dennis ruft (höchstens alle 45 s)
      const tr = welt.objekte.traeger.position;
      if (!welt.imBad(kamera.position.x, kamera.position.z) && Math.hypot(kamera.position.x - tr.x, kamera.position.z - tr.z) < 1.9 && sekundenSeitStart() - (z.traegerZuletzt ?? -99) > 45 && dennisSiehts() && !z.beschaeftigt && ruhig()) {
        z.traegerZuletzt = sekundenSeitStart();
        // N4: nur ein Kommentar (normale Blase, keine Wut), nicht als Ärger
        dennisSagt(sag(DENNIS.traeger), false, { prio: 1 });
      }
      if (z.verstopft === 'ja' && sekundenSeitStart() - z.verstopftSeit > 70 && !z.beschaeftigt && dennis.modus === 'normal' && !z.aufKlo && !z.dennisLoescht && !z.dennisFegt && !z.hula && !buehneBelegt()) dennisPoempelt();
      // Tanzen, wenn die Box läuft und Dennis Zeit hat
      const sollTanzen = z.musik && !z.musikAusGang && sekundenSeitStart() >= (z.keinTanzBis || 0) && !z.beschaeftigt && !z.dennisFegt && !z.dennisLoescht && dennis.istDaheim() && dennis.modus !== 'liegen';
      if (sollTanzen && dennis.modus === 'normal') {
        // war er beim Tanzen gestört worden, tanzt er nicht weiter, sondern macht Pause (N4)
        if (z.tanzGestoert && !z.tanzPauseLaeuft) tanzPause();
        else dennis.setzeModus('tanzen', technoBeat);
      }
      if (!sollTanzen && dennis.modus === 'tanzen') dennis.setzeModus('normal');
      if (dennis.modus === 'tanzen') {
        if (!z.tanzEnde) z.tanzEnde = 60 + Math.random() * 40;
        z.tanzZeit = (z.tanzZeit || 0) + dt;
        if (z.tanzZeit > z.tanzEnde && !z.beschaeftigt && !buehneBelegt()) tanzPause();
      }
      if (!z.musik) { z.tanzGestoert = false; z.tanzZeit = 0; z.tanzEnde = null; }
      // Licht aus: Dennis meckert nach kurzer Zeit
      if (!z.licht) {
        z.lichtAusSeit += dt;
        if (z.lichtAusSeit > 2.5 && !z.beschaeftigt && !buehneBelegt()) {
          z.lichtAusSeit = -8;
          z.lichtGemeckert++;
          if (z.lichtGemeckert === 1) dennisSagt(sag(DENNIS.licht), true);
          else fehler('licht');
        }
      }
      // Neben Dennis stehen bleiben: Baustellenfeeling (nicht im Liegen, höchstens alle 40 s)
      const abstand = Math.hypot(kamera.position.x - dennis.position.x, kamera.position.z - dennis.position.z);
      const steht = letztePos ? kamera.position.distanceTo(letztePos) < 0.002 : false;
      letztePos = kamera.position.clone();
      if (!steht) zuletztGelaufen = sekundenSeitStart();
      const dennisSteht = letzteDennisPos ? dennis.position.distanceTo(letzteDennisPos) < 0.002 : false;
      letzteDennisPos = dennis.position.clone();
      if (!dennisSteht) dennisZuletztGelaufen = sekundenSeitStart();
      // nur wenn wir hingegangen sind (gerade noch gelaufen) und Dennis schon eine Weile stand
      const hingegangen = sekundenSeitStart() - zuletztGelaufen < 4 && zuletztGelaufen - dennisZuletztGelaufen > 1.5;
      const passt = abstand < 1.9 && steht && hingegangen && dennis.modus === 'normal' && dennis.wurzel.visible && !z.beschaeftigt;
      if (!passt) z.nebenDennis = 0;
      else if (!z.nebenDennis) z.nebenDennis = sekundenSeitStart();
      if (z.nebenDennis && sekundenSeitStart() - z.nebenDennis > 1.0 && sekundenSeitStart() - z.baustelleZuletzt > 40 && !buehneBelegt() && ruhig() && !murmelTon) {
        z.baustelleZuletzt = sekundenSeitStart();
        z.nebenDennis = 0;
        dennisSagt(DENNIS.baustellenfeeling, false, { prio: 0, blase: false });
      }
      // Dreck: nach 18 s meckert Dennis (etwas Wut), nach 32 s fegt er selbst und ist sauer
      if (welt.dreck && !z.dreckGemeckert && sekundenSeitStart() - z.dreckSeit > 18 && dennisSiehts() && !z.beschaeftigt && !z.hula) {
        z.dreckGemeckert = true;
        wutPlus({ wut: 4, name: 'Dreck liegen lassen' });
        dennisSagt(sag(DENNIS.dreck.meckern), true, { prio: 1 });
      }
      if (!welt.dreck) z.dreckGemeckert = false;
      if (welt.dreck && !z.dennisFegt && !z.dennisLoescht && sekundenSeitStart() - z.dreckSeit > 32 && !z.beschaeftigt && normalOderTanzt() && dennis.istDaheim() && !buehneBelegt()) {
        dennisFegt();
      }
      // Murmeln in der Nähe (nicht während Dennis spricht oder weg ist)
      // Gemurmel nur, wenn Dennis nichts anderes zu tun hat (nicht beim Schlafen, Löschen, Hüfte, Mittag, Klo, Fegen)
      const dennisFrei = dennis.modus === 'normal' && !z.dennisLoescht && !z.dennisFegt && !z.aufKlo
        && z.mittag !== 'gerade' && z.huefte !== 'geht' && z.huefte !== 'liegt';
      if (stimmeJetzt) stimmeJetzt.lautstaerke(sprechLautstaerke());
      if (murmelTon) {
        const weg = (buehneBelegt() && !z.dennisFegt) || (murmelTon.murmeln && !dennisFrei) || (murmelTon.tanz && dennis.modus !== 'tanzen') || (murmelTon.hula && dennis.modus !== 'hula');
        if (weg) { murmelTon.stopp(); murmelTon = null; } else murmelTon.lautstaerke(lautstaerkeNachAbstand(murmelTon.reichweite));
      }
      // In der Nähe: zufällig ein Spruch, je nach Laune aus Liste 1 (entspannt) oder 2 (gereizt)
      const gereizt = z.wut >= 35;
      const liste = gereizt ? NAEHE_2 : NAEHE_1;
      const reichweite = gereizt ? 8 : 4.5;
      if (liste.length && !murmelTon && ruhig() && dennisFrei && dennis.wurzel.visible && !z.beschaeftigt && !buehneBelegt()
        && sekundenSeitStart() > naechsterNaehe && abstand < reichweite - 1.2 && Math.random() < dt * 0.5) {
        naechsterNaehe = sekundenSeitStart() + 20 + Math.random() * 20;
        naechstesMurmeln = Math.max(naechstesMurmeln, sekundenSeitStart() + 10);
        ortsTon(liste[Math.floor(Math.random() * liste.length)], reichweite).then((t) => { if (t) t.murmeln = true; });
      }
      // Tanzen: gleich beim Anschalten und dann immer mal wieder der Tanz-Spruch
      if (dennis.modus !== 'tanzen') naechsterTanzRuf = 0;
      else if (!murmelTon && ruhig() && sekundenSeitStart() >= naechsterTanzRuf && !buehneBelegt()) {
        naechsterTanzRuf = sekundenSeitStart() + 9 + Math.random() * 8;
        ortsTon(TANZ_RUF).then((t) => { if (t) t.tanz = true; });
      }
      if (!murmelTon && ruhig() && sekundenSeitStart() > naechstesMurmeln && !z.beschaeftigt && !buehneBelegt() && dennis.wurzel.visible && dennisFrei && lautstaerkeNachAbstand() > 0.15) {
        naechstesMurmeln = sekundenSeitStart() + 15 + Math.random() * 20;
        murmeln();
      }
      // Feuer im Mülleimer: einmal pro Spiel, nach dem Flexen bald, sonst irgendwann
      // Jonny raucht zwischendurch an der Tor-Ecke (obwohl das Schild direkt daneben hängt)
      if (z.jonnyRauchtBis === undefined) { z.jonnyRauchtBis = 0; z.jonnyNaechsteKippe = 40 + Math.random() * 40; }
      if (!z.jonnyRaucht && jz.da && !jz.beschaeftigt && sekundenSeitStart() > z.jonnyNaechsteKippe) {
        z.jonnyRaucht = true;
        z.jonnyRauchtBis = sekundenSeitStart() + 18 + Math.random() * 10;
        z.hustenAb = sekundenSeitStart() + 3 + Math.random() * 2;
        z.hustenMal = 0;
        jonny.rauchen(true);
      } else if (z.jonnyRaucht && z.hustenMal < 2 && sekundenSeitStart() > z.hustenAb && dennis.wurzel.visible && !z.aufKlo
        && dennis.modus !== 'schlafen' && dennis.modus !== 'liegen' && dennis.modus !== 'hula' && !z.vorbei) {
        // Dennis hustet extra laut und demonstrativ, weil Jonny drinnen raucht
        z.hustenMal++;
        z.hustenAb = sekundenSeitStart() + 8 + Math.random() * 5;
        husten(1.5, 3 + Math.floor(Math.random() * 2));
        dennis.stimmung('sauer');
        aerger(3);
        dennisSagt(sag(z.hustenMal === 1 ? DENNIS.husten : DENNIS.hustenNochmal), true, { prio: 1 });
      } else if (z.jonnyRaucht && sekundenSeitStart() > z.jonnyRauchtBis) {
        z.jonnyRaucht = false;
        z.jonnyNaechsteKippe = sekundenSeitStart() + 60 + Math.random() * 60;
        jonny.rauchen(false);
        // manchmal ruft Dennis rüber
        if (dennisSiehts() && ruhig() && !z.beschaeftigt && Math.random() < 0.5) dennisSagt(sag(DENNIS.jonnyRaucht), true, { prio: 0 });
      }
      // Dennis läuft gegen einen tief hängenden Stromwürfel
      if (dennis.wurzel.visible && dennis.modus !== 'liegen' && dennis.modus !== 'sitzen' && dennis.modus !== 'schlafen') {
        const w = sekundenSeitStart() > 120 ? welt.stromWuerfelBei(dennis.position.x, dennis.position.z, 0.26) : null;
        if (w && sekundenSeitStart() - (w.zuletzt ?? -99) > 6) {
          w.zuletzt = sekundenSeitStart();
          welt.anstossen(w);
          klonk(0.35);
          if (sekundenSeitStart() - (z.wuerfelSpruch ?? -99) > 60 && ruhig()) {
            z.wuerfelSpruch = sekundenSeitStart();
            dennisSagt(sag(DENNIS.stromwuerfel), true, { prio: 1 });
          }
        }
      }
      // Zwischendurch regt sich Dennis über Johnnys Leiter auf (alle 2,5–4 min, nur wenn es ruhig ist)
      if (z.leiterZuletzt === undefined) z.leiterZuletzt = sekundenSeitStart() - 60 * Math.random();
      if (jz.leiter !== 'weg' && sekundenSeitStart() - z.leiterZuletzt > 150 + (z.leiterZufall ?? 60) && dennisSiehts() && dennis.modus === 'normal' && !z.beschaeftigt && ruhig() && !buehneBelegt()) {
        z.leiterZuletzt = sekundenSeitStart();
        z.leiterZufall = Math.random() * 90;
        if (!weitDraussenLassen()) dennisSagt(sag(DENNIS.leiter), true, { prio: 0 });
      }
      // Feuer und Wasserrohrbruch nie kurz hintereinander: mindestens 90 s Abstand
      // N4: Feuer, Rohrbruch, Hüfte nur, wenn der Spieler in der Nähe ist (draußen weit weg kamen zu viele Ereignisse auf einmal)
      // Joel 16.12.: statt „Spieler in der Nähe“ dynamisch: nur, wenn man es in der Frist schaffen kann (schaffbar)
      const ereignisPause = sekundenSeitStart() - (z.letztesEreignis ?? -999) > 90;
      const dennisBereit = (dennis.modus === 'normal' && z.mittag !== 'gerade') || (z.ueberlappOk && (dennis.modus === 'liegen' || z.mittag === 'gerade'));
      if (z.feuer === 'nie' && sekundenSeitStart() > z.feuerAb && (z.geschnitten || jz.da) && ereignisPause && !z.beschaeftigt && !z.aufKlo && !z.dennisFegt && dennisBereit && (audioFrei() && (ruhigeLage() || (z.ueberlappOk && !z.motorhaube))) && !buehneBelegt() && schaffbar('feuer', [welt.objekte.feuerloescher, { x: welt.FEUER.vorX, z: welt.FEUER.vorZ }], 16, 5)) feuerStart();
      // Wasserrohrbruch (Frost): einmal pro Spiel, irgendwann
      if (!z.leckAb) z.leckAb = 160 + Math.random() * 140;
      if (!z.leck && sekundenSeitStart() > z.leckAb && ereignisPause && !z.beschaeftigt && !z.aufKlo && z.feuer !== 'brennt' && !z.hula && dennisBereit && (audioFrei() && (ruhigeLage() || (z.ueberlappOk && !z.motorhaube))) && !buehneBelegt() && schaffbar('leck', [welt.objekte.rohrzange, welt.objekte.wasserhahn], 22, 6)) leckStart();
      // Der Schlauch reicht nicht durch die ganze Werkstatt
      if (hand.item?.id === 'schlauch' && Math.hypot(kamera.position.x - 4.6, kamera.position.z - 1.8) > 5.2) {
        spritzStopp();
    schlauchZurueck();
        ui.hinweis(DENNIS.schlauch.zuKurz);
      }
      // Klo-Pause: einmal pro Spiel, nicht gleich am Anfang
      if (z.klo === 'nie' && !z.aufKlo && sekundenSeitStart() > 100 && (audioFrei() && (ruhigeLage() || (z.ueberlappOk && !z.motorhaube))) && !z.beschaeftigt && !z.dennisFegt && !z.dennisLoescht && z.mittag !== 'gerade' && dennis.modus === 'normal' && dennis.istDaheim() && !buehneBelegt() && Math.random() < dt * 0.03) {
        kloPause();
      }
      // Mittagspause: Dennis kommt mit Brotdose rüber und isst eine Tomate (einmal pro Spiel)
      if (z.mittag === 'nie' && !tuAktiv() && sekundenSeitStart() > 140 && (audioFrei() && (ruhigeLage() || (z.ueberlappOk && !z.motorhaube))) && !z.beschaeftigt && !z.dennisFegt && !z.dennisLoescht && !z.aufKlo && dennis.modus === 'normal' && dennis.istDaheim() && !buehneBelegt() && Math.random() < dt * 0.03) {
        // erst ein paar Mal auf die Uhr schauen, dann Mittagspause
        z.mittag = 'vorzeichen';
        z.vorzeichenBis = sekundenSeitStart() + 20;
        z.naechsteGeste = 0;
        if (ruhig()) dennisSagt(sag(DENNIS.mittagBald), false, { prio: 0 });
      }
      if (z.mittag === 'vorzeichen' && !tuAktiv() && sekundenSeitStart() > z.vorzeichenBis && !z.beschaeftigt && !z.dennisFegt && !z.dennisLoescht && !z.aufKlo && dennis.modus === 'normal' && !buehneBelegt()) {
        z.mittag = 'nie';
        mittagspause();
      }
      // Hula-Hoop ab und zu (Reifen hängt an der Wand)
      if (!z.naechsterHula) z.naechsterHula = 60 + Math.random() * 40;
      if (!z.hula && sekundenSeitStart() > z.naechsterHula && !z.beschaeftigt && !z.dennisFegt && !z.dennisLoescht && !z.aufKlo && z.mittag !== 'gerade' && z.huefte !== 'geht' && z.huefte !== 'liegt' && dennis.modus === 'normal' && dennis.istDaheim() && !buehneBelegt() && !z.musik && reifenAnDerWand()) {
        z.naechsterHula = sekundenSeitStart() + 90 + Math.random() * 60;
        hulaHoop(true);
      }
      // Ab und zu stellt sich Dennis woanders hin (nicht immer vor dem Sofa)
      if (!z.naechsterPlatz) z.naechsterPlatz = sekundenSeitStart() + 25 + Math.random() * 20;
      if (sekundenSeitStart() > z.naechsterPlatz && !z.beschaeftigt && !z.dennisFegt && !z.dennisLoescht && !z.aufKlo && z.mittag !== 'gerade' && z.huefte !== 'geht' && dennis.modus === 'normal' && dennis.istDaheim() && !buehneBelegt() && !z.musik) {
        z.naechsterPlatz = sekundenSeitStart() + 30 + Math.random() * 25;
        dennis.neuerPlatz();
      }
      // Hüfte: einmal pro Spiel legt sich Dennis hin und jammert, bis man ihm aufhilft
      const sekunden = (performance.now() - z.start) / 1000;
      if (z.huefte === 'nie' && sekunden > 75 && spielerNah() && schaffbar('huefte', [dennis.position], 90, 5) && (audioFrei() && (ruhigeLage() || (z.ueberlappOk && !z.motorhaube))) && dennis.modus === 'normal' && !z.beschaeftigt && !z.dennisFegt && !z.dennisLoescht && dennis.istDaheim() && !buehneBelegt() && Math.random() < dt * 0.04) {
        // erst reibt er sich eine Weile die Hüfte: Wer jetzt nachfragt, kommt ihm zuvor
        z.huefte = 'vorzeichen';
        z.huefteVorBis = sekunden + 28;
        z.naechsteGeste = 0;
        if (ruhig()) setTimeout(() => dennisSagt(sag(DENNIS.huefteVorzeichen), true, { prio: 0 }), 1200);
      }
      if (z.huefte === 'vorzeichen' && sekunden > z.huefteVorBis && dennis.modus === 'normal' && !z.beschaeftigt && !z.dennisFegt && !z.dennisLoescht && !buehneBelegt()) {
        hueftePlatt();
      }
      if (z.huefte === 'liegt' && dennis.modus === 'liegen') {
        z.jammerTimer -= dt;
        if (z.jammerTimer <= 0 && !z.beschaeftigt && !buehneBelegt()) {
          z.jammerTimer = 12;
          z.wut = Math.min(100, z.wut + 3 * multi);
          z.wutMax = Math.max(z.wutMax, z.wut);
          if (!z.fehler.includes(FEHLER.huefte.name)) z.fehler.push(FEHLER.huefte.name);
          ui.wutZeigen(z.wut, stimmungAusWut());
          ui.wutWackeln();
          dennisSagt(zufallAus(DENNIS.huefte.jammern), true, { minMs: 8000, prio: 0 });
          if (z.wut >= 100) { z.beschaeftigt = true; rausgeflogen(); }
        }
      }
    },
  };
}

export function hatEchteClips() {
  return hatClip('begruessung') || hatClip('ausraster');
}
