// Paket 10: Motorhaube für Dennis' Benz.
// Nach dem Ventil (frühestens nach 3 Minuten, spätestens bevor geflext wird) bringt ein Laster die neue Motorhaube auf einer
// Palette vorne an den Briefkasten. Dennis will sie SOFORT dran haben: Arbeitspause am Ofen, solange es dauert
// (z.motorhaube sperrt alle Ereignisse mit Zeitdruck, laufende Fristen stehen still, siehe spiel.js).
// Ablauf: Dennis sagt den Code (284650#) für den Schlüsseltresor am Carport-Pfosten -> Tastenfeld (tresorSpiel) ->
// Weidemann-Schlüssel -> mit dem Weidemann die Palette holen und an der grünen Markierung vor dem Benz absetzen ->
// Dennis kommt raus, jammert (Rücken) und hat keine Ahnung -> Minispiel Motorhaube (haubeSpiel, 4 Schritte) ->
// Probefahrt (Benz fährt raus und zurück, Motor) -> weiter am Ofen.
import * as THREE from 'three';
import { quader, setze, zylinder, teil, leinwandTextur } from './toon.js';
import { DENNIS } from './texte.js';
import { tresorSpiel, haubeSpiel } from './minispiele.js';
import { dauer, anlasser, hupe } from './audio.js';
import { LADER_HILFE } from './fahrten.js';

export const MH_CODE = '284650';
// Palette neben Dennis' Briefkasten (Feldweg-Ende an der Hauptstraße), Ziel schräg vor dem Benz (nicht im Weg der Probefahrt)
export const MH_LIEFER = { x: 127.4, z: 13.7, ry: 0.15 };
export const MH_ZIEL = { x: -11.3, z: 2.2 };
const ZIEL_R = 1.5;
const TRESOR = { x: -18.1 + 0.1, y: 1.38, z: 9.1 }; // großes Carport, von vorn (Hof) gesehen der Pfosten hinten links, Tastenfeld nach vorn
// Start (Joel 2.12.): erst nach dem Ventil, frühestens nach 3 Minuten, zufällig bis ca. 7 Minuten. Vorrang hat: spätestens vor
// dem Flexen (will der Spieler flexen und die Haube war noch nicht dran, startet sie sofort, auch vor den 3 Minuten).
// Erst danach ist der Weidemann frei.
const AB_MIN = 180, AB_SPANNE = 240;

export function baueMotorhaube(c) {
  const { welt, scene, fz, fahrten, hand, kamera, steuerung, ui, z, sag, dennis, dennisSagt, lob, sekunden, ruhigeLage, buehneBelegt,
    zielMarken, andereEreignisse, handleisteZeigen, klonk, blip, warte } = c;
  const A = (text, symbol, tun) => ({ text, symbol, tun });
  const lader = fz.lader, fz2 = fahrten.zustand;
  const cp = welt.carport, mh = cp.motorhaube, benz = cp.benz;
  // phase: aus -> tresor (geliefert, Code gesagt) -> holen (Schlüssel da) -> anbauen (Palette am Benz) -> probefahrt -> fertig
  const hz = { phase: 'aus', lauf: 0, falsch: 0, q: null, nachfrageAb: 0, spielt: false, hinweisAb: 0, dennisDa: false, probe: null, ab: AB_MIN + Math.random() * AB_SPANNE };
  // der Weidemann ist abgeschlossen, bis man den Schlüssel aus dem Tresor geholt hat (danach bleibt er stecken)
  lader.schluessel = false;

  // ---------- Palette mit der neuen Haube ----------
  const pal = fz.palette();
  pal.userData.sonder = true;
  pal.userData.ueberstand = 0.06; // die Haube ist etwas länger als die Palette
  const lose = new THREE.Group();
  {
    // neue Haube wie am Benz (Blech, Sicken, Kante), dazu Dämmmatte unten, Scharniere hinten und der Stern vorn
    const blech = mh.neu.clone();
    blech.visible = true;
    blech.position.set(-mh.mitte.x, -mh.mitte.y, -mh.mitte.z);
    lose.add(blech);
    lose.add(setze(quader(1.1, 0.012, 1.1, 0x3a3c40, { umriss: false }), 0, -0.012, -0.02)); // Dämmmatte
    // Blechkante rundum (dunkle Unterkante = sichtbare Dicke und Umriss), Chromleiste vorn, kräftige Sicken
    const KANTE = 0x9a978f;
    lose.add(setze(quader(1.27, 0.035, 0.025, KANTE, { umriss: 0.002 }), 0, -0.05, 0.635));
    lose.add(setze(quader(1.27, 0.03, 0.025, KANTE, { umriss: 0.002 }), 0, -0.01, -0.64));
    for (const sx of [-1, 1]) lose.add(setze(quader(0.025, 0.03, 1.26, KANTE, { umriss: 0.002 }), sx * 0.625, -0.02, 0));
    lose.add(setze(quader(1.0, 0.018, 0.022, 0xd8dce2, { umriss: 0.001 }), 0, -0.03, 0.648));
    for (const x of [-0.3, 0.3]) lose.add(setze(quader(0.03, 0.012, 1.0, 0xc4c1b8, { umriss: 0.001 }), x, 0.022, -0.04));
    for (const x of [-0.42, 0.42]) {
      lose.add(setze(quader(0.05, 0.03, 0.12, 0x2a2c30, { umriss: 0.001 }), x, -0.01, -0.6)); // Scharnier
      lose.add(setze(zylinder(0.012, 0.012, 0.07, 0x8a8f96, { umriss: false }, 8), x, -0.01, -0.66, 0, 0, Math.PI / 2));
    }
    // Mercedes-Stern: Ring mit drei Speichen auf einem kleinen Sockel, vorn mittig
    const stern = new THREE.Group();
    const CHROM = 0xd8dce2;
    stern.add(teil(new THREE.TorusGeometry(0.075, 0.009, 8, 32), CHROM, { umriss: 0.002 }));
    for (const w of [Math.PI / 2, Math.PI / 2 + Math.PI * 2 / 3, Math.PI / 2 + Math.PI * 4 / 3]) {
      const sp = setze(quader(0.016, 0.075, 0.01, CHROM, { umriss: 0.001 }), Math.cos(w) * 0.0375, Math.sin(w) * 0.0375, 0);
      sp.rotation.z = w - Math.PI / 2;
      stern.add(sp);
    }
    stern.add(setze(zylinder(0.03, 0.042, 0.035, CHROM, { umriss: 0.002 }, 14), 0, -0.1, 0));
    stern.position.set(0, 0.115, 0.52);
    lose.add(stern);
    // Kantenschutz aus Wellpappe: Eckkappen an allen vier Ecken (L-förmig, mit Lasche nach unten) und Kantenwinkel,
    // wo die Gurte über die Blechkante laufen
    const PAPPE = 0xc49a5c, PAPPE_D = 0x9a7440;
    const hoehe = (x) => 0.025 * (1 - (x / 0.62) ** 2) + 0.004; // Oberseite der Haube (Wölbung)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const ecke = new THREE.Group();
      const yo = hoehe(0.56) + 0.004;
      ecke.add(setze(quader(0.17, 0.007, 0.06, PAPPE, { umriss: 0.0015 }), -0.055, yo, -0.0));     // Schenkel quer (oben)
      ecke.add(setze(quader(0.06, 0.007, 0.17, PAPPE, { umriss: 0.0015 }), 0.0, yo, -0.055));      // Schenkel längs (oben)
      ecke.add(setze(quader(0.17, 0.07, 0.007, PAPPE, { umriss: 0.0015 }), -0.055, yo - 0.035, 0.03)); // Lasche vorn runter
      ecke.add(setze(quader(0.007, 0.07, 0.17, PAPPE, { umriss: 0.0015 }), 0.03, yo - 0.035, -0.055)); // Lasche seitlich runter
      for (const d of [-0.11, -0.07, -0.03]) ecke.add(setze(quader(0.004, 0.0015, 0.06, PAPPE_D, { umriss: false }), d, yo + 0.004, 0)); // Wellen
      ecke.add(setze(quader(0.05, 0.0015, 0.05, 0x2a2c30, { umriss: false }), -0.01, yo + 0.004, -0.01)); // aufgedruckter Pfeil (dunkel)
      ecke.position.set(sx * 0.6, 0, sz * 0.62);
      ecke.scale.set(sx, 1, sz);
      lose.add(ecke);
    }
    // Spanngurte: zwei Gurte quer über die Haube, folgen der Wölbung, über Kantenwinkel an der Blechkante, runter und unter
    // das obere Palettenbrett; rechts je eine Ratsche, links und rechts Haken
    const gurtTex = leinwandTextur(64, 256, (g, b, h) => {
      g.fillStyle = '#f2a21c'; g.fillRect(0, 0, b, h);
      g.fillStyle = '#c9800e'; g.fillRect(0, 0, 5, h); g.fillRect(b - 5, 0, 5, h);
      g.strokeStyle = 'rgba(120,70,0,0.25)'; g.lineWidth = 1;
      for (let y = 0; y < h; y += 4) { g.beginPath(); g.moveTo(5, y); g.lineTo(b - 5, y + 2); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = 20; y < h; y += 60) g.fillRect(b / 2 - 2, y, 4, 26);
    });
    gurtTex.wrapT = THREE.RepeatWrapping;
    const gurtMat = new THREE.MeshLambertMaterial({ map: gurtTex, side: THREE.DoubleSide });
    for (const gz of [-0.33, 0.33]) {
      // Kantenwinkel an der Blechkante unter dem Gurt
      for (const sx of [-1, 1]) {
        lose.add(setze(quader(0.06, 0.007, 0.12, PAPPE, { umriss: 0.0015 }), sx * 0.6, hoehe(0.6) + 0.006, gz));
        lose.add(setze(quader(0.007, 0.075, 0.12, PAPPE, { umriss: 0.0015 }), sx * 0.637, hoehe(0.6) - 0.03, gz));
      }
      const pkt = [[-0.36, -0.125], [-0.43, -0.112], [-0.56, -0.085], [-0.645, -0.045], [-0.648, 0.0], [-0.6, 0.03], [-0.45, 0.024],
        [-0.2, 0.034], [0, 0.036], [0.2, 0.034], [0.45, 0.024], [0.6, 0.03], [0.648, 0.0], [0.645, -0.045], [0.56, -0.085], [0.43, -0.112], [0.36, -0.125]]
        .map(([x, y]) => new THREE.Vector3(x, y, gz));
      const kurve = new THREE.CatmullRomCurve3(pkt, false, 'catmullrom', 0.3);
      const n = 60, BR = 0.045, P = [], UV = [], I = [];
      for (let i = 0; i <= n; i++) {
        const q = kurve.getPointAt(i / n), dreh = Math.sin(i / n * Math.PI * 3) * 0.004; // leicht verdreht/wellig
        P.push(q.x, q.y + dreh, q.z - BR / 2, q.x, q.y - dreh, q.z + BR / 2);
        UV.push(0, i / n * 6, 1, i / n * 6);
        if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
      geo.setIndex(I); geo.computeVertexNormals();
      lose.add(new THREE.Mesh(geo, gurtMat));
      // Ratsche rechts am schrägen Stück, Haken an beiden Enden (unter dem Palettenbrett)
      const ratsche = new THREE.Group();
      ratsche.add(setze(quader(0.11, 0.028, 0.06, 0x8a8f96, { umriss: 0.002 }), 0, 0, 0));
      ratsche.add(setze(zylinder(0.016, 0.016, 0.07, 0x6a6e74, { umriss: 0.001 }, 10), -0.03, 0.01, 0, Math.PI / 2, 0, 0));
      ratsche.add(setze(quader(0.09, 0.012, 0.05, 0x1d1d1f, { umriss: 0.001 }), 0.04, 0.022, 0)); // Griff
      ratsche.position.set(0.6, -0.065, gz); ratsche.rotation.z = -1.0;
      lose.add(ratsche);
      for (const sx of [-1, 1]) lose.add(setze(quader(0.03, 0.04, 0.035, 0xb8bcc2, { umriss: 0.0015 }), sx * 0.355, -0.13, gz));
    }
    const zettel = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: leinwandTextur(256, 170, (g, b, h) => {
      g.fillStyle = '#f4f0e0'; g.fillRect(0, 0, b, h); g.strokeStyle = '#1d1d1f'; g.lineWidth = 6; g.strokeRect(4, 4, b - 8, h - 8);
      g.textAlign = 'center'; g.fillStyle = '#1d1d1f';
      g.font = 'bold 30px Arial'; g.fillText('MOTORHAUBE', b / 2, 52);
      g.font = 'bold 22px Arial'; g.fillText('für Dennis', b / 2, 92);
      g.font = '20px Arial'; g.fillText('Baureihe 123, weiß', b / 2, 128);
    }) }));
    zettel.rotation.x = -Math.PI / 2; zettel.position.set(0.22, 0.033, 0.0);
    lose.add(zettel);
  }
  // liegt vorn auf einem Kantholz etwas höher (schräg), damit man die Form sieht
  lose.position.y = 0.144 + 0.11;
  lose.rotation.x = -0.07;
  lose.add(setze(quader(0.9, 0.08, 0.1, 0xb08a52, { umriss: 0.002 }), 0, -0.07, 0.5));
  pal.add(lose);
  // alte Haube (nach dem Abschrauben): kommt auf den Schrottplatz hinter der Werkstatt, schräg an den Haufen gelehnt
  const altePlatz = new THREE.Group();
  altePlatz.position.set(-7.2, 0.6, -4.55);
  altePlatz.rotation.set(-1.1, Math.PI + 0.25, 0.04, 'YXZ'); // steil an den Haufen gelehnt, Delle zur Werkstatt
  scene.add(altePlatz);
  pal.userData.interaktiv = { id: 'motorhaubePalette', name: 'Palette mit Motorhaube', station: null };
  welt.interaktiv?.push(pal);
  function palWeg() {
    if (lader.last?.includes(pal)) { for (const q of lader.last) scene.attach(q); lader.last = null; }
    pal.visible = false;
    pal.position.set(900, 0, 900); pal.rotation.set(0, 0, 0);
    fz.palettenBox(pal);
  }
  function palAn(x, zz, ry) {
    if (lader.last?.includes(pal)) { for (const q of lader.last) scene.attach(q); lader.last = null; }
    pal.visible = true;
    pal.position.set(x, 0, zz); pal.rotation.set(0, ry, 0);
    fz.palettenSetzen();
  }
  palWeg();

  // ---------- Schlüsseltresor am Carport-Pfosten ----------
  const tresor = new THREE.Group();
  {
    tresor.add(quader(0.14, 0.2, 0.07, 0xc4c8cc, { umriss: 0.003 })); // hellgrau
    // Tastenfeld 3x4 auf der Vorderseite (lokal +z)
    for (let i = 0; i < 12; i++) tresor.add(setze(quader(0.024, 0.02, 0.008, i === 11 ? 0x3a8a3a : i === 9 ? 0x8a3a3a : 0x5a5e64, { umriss: false }), -0.035 + (i % 3) * 0.035, 0.035 - Math.floor(i / 3) * 0.03, 0.038));
    tresor.add(setze(quader(0.09, 0.025, 0.006, 0x9fb88a, { umriss: false }), 0, 0.075, 0.037)); // Anzeige
    tresor.userData.led = setze(quader(0.012, 0.012, 0.006, 0xd23a2e, { umriss: false }), 0.05, 0.075, 0.037);
    tresor.add(tresor.userData.led);
    // Bügel um den Pfosten
    tresor.add(setze(quader(0.18, 0.025, 0.012, 0x5a5d62, { umriss: false }), 0, 0.06, -0.04));
  }
  tresor.position.set(TRESOR.x + 0.06, TRESOR.y, TRESOR.z);
  tresor.rotation.y = Math.PI / 2;
  tresor.userData.interaktiv = { id: 'schluesseltresor', name: 'Schlüsseltresor', station: null };
  scene.add(tresor);
  welt.interaktiv?.push(tresor);

  // ---------- grüne Markierung vor dem Benz (solange die Palette auf der Gabel ist) ----------
  const _v = new THREE.Vector3();
  zielMarken.regel('motorhaubeBenz', () => (hz.phase === 'holen' && lader.last?.includes(pal) ? _v.set(MH_ZIEL.x, 0, MH_ZIEL.z) : null), 6);

  const hilfe = (extra) => { if (fz2.aktiv === lader) ui.fahrHilfe(extra ? `${LADER_HILFE} · ${extra}` : LADER_HILFE); };
  const amZiel = () => pal.parent === scene && Math.hypot(pal.position.x - MH_ZIEL.x, pal.position.z - MH_ZIEL.z) < ZIEL_R;
  const sperre = (an) => { z.motorhaube = an; ui.pauseZeigen(an, an ? 'Motorhaube für Dennis: Arbeitspause am Ofen' : ''); };

  // ---------- Start: Laster war da, Dennis will die Haube sofort ----------
  function kannStarten() {
    return hz.phase === 'aus' && !z.vorbei && z.ventilAuf && sekunden() > hz.ab && ruhigeLage() && !z.beschaeftigt && !buehneBelegt()
      && !fz2.aktiv && !lader.fahrer && !lader.last && !andereEreignisse() && dennis.modus === 'normal' && dennis.wurzel.visible;
  }
  function start() {
    if (hz.phase !== 'aus') return false;
    const lauf = ++hz.lauf;
    hz.phase = 'tresor'; hz.falsch = 0; hz.q = null;
    sperre(true);
    palAn(MH_LIEFER.x, MH_LIEFER.z, MH_LIEFER.ry);
    lader.schluessel = false; // der Schlüssel hängt im Tresor
    lader.gesperrt = true; // Torben fährt in der Zeit nicht damit rum
    tresor.userData.led.material.color.set(0xd23a2e);
    hupe('lader', 0.3); // der Laster hupt vorne an der Straße
    dennisSagt(sag(DENNIS.motorhaube.da), false, { prio: 1 });
    setTimeout(() => { if (lauf === hz.lauf) dennisSagt(sag(DENNIS.motorhaube.sofort), true, { prio: 1 }); }, 5200);
    setTimeout(() => { if (lauf === hz.lauf && hz.phase === 'tresor') dennisSagt(sag(DENNIS.motorhaube.code), false, { prio: 1 }); }, 10500);
    setTimeout(() => { if (lauf === hz.lauf && hz.phase === 'tresor') ui.hinweis('Schlüsseltresor am großen Carport, hinterer Pfosten links (beim Wohnwagen). Code: 284650#', 6000); }, 12000);
    hz.nachfrageAb = sekunden() + 120;
    return true;
  }

  // Spieler will flexen: vorher muss die Haube dran sein (Vorrang vor der Wartezeit). true = Flexen nicht starten
  function vorDemFlexen() {
    if (hz.phase === 'fertig' || z.vorbei) return false;
    if (hz.phase === 'aus') {
      if (fz2.aktiv) return false;
      start();
      ui.hinweis('Stopp! Bevor geflext wird, will Dennis erst seine neue Motorhaube dran haben.', 4500);
      return true;
    }
    ui.hinweis('Erst die Motorhaube für Dennis, dann wird geflext.', 3000);
    return true;
  }

  // ---------- Tresor ----------
  async function tresorOeffnen() {
    if (hz.phase !== 'tresor' || hz.spielt) return;
    if (hand.item) { ui.hinweis(`Erst die Hände frei machen (${hand.item.cfg.name}).`, 2400); return; }
    hz.spielt = true; steuerung.sperre(true);
    const e = await tresorSpiel({ code: MH_CODE });
    nachTresor(e);
  }
  function nachTresor(e) {
    steuerung.sperre(false); hz.spielt = false;
    if (e.abgebrochen) return;
    hz.falsch += e.falsch || 0;
    if (hz.falsch >= 2) setTimeout(() => dennisSagt(sag(DENNIS.motorhaube.falscherCode), true, { prio: 0 }), 600);
    hz.phase = 'holen';
    lader.schluessel = true;
    tresor.userData.led.material.color.set(0x3a8a3a);
    klonk(0.25);
    ui.hinweis('Weidemann-Schlüssel steckt. Palette mit der Haube vom Briefkasten holen und vor dem Benz absetzen (grün).', 5200);
    setTimeout(() => dennisSagt(sag(DENNIS.motorhaube.schluessel), false, { prio: 1 }), 1400);
    hz.nachfrageAb = sekunden() + 150;
  }

  // ---------- Palette abgestellt: Dennis kommt raus ----------
  async function abgestellt() {
    hz.phase = 'anbauen';
    const lauf = hz.lauf;
    hilfe('');
    klonk(0.3);
    ui.hinweis('Haube ist am Benz. Jetzt den Benz anklicken: Motorhaube tauschen.', 4500);
    dennisSagt(sag(DENNIS.motorhaube.abgestellt), false, { prio: 1 });
    hz.nachfrageAb = sekunden() + 90;
    // Dennis geht raus zum Benz (Rücken!)
    z.beschaeftigt = true; z.spielerFrei = true; hz.dennisDa = true; // Dennis ist draußen beschäftigt, der Spieler darf aber weiter klicken (Benz anklicken)
    dennis.setzeModus('normal');
    await Promise.race([dennis.gehZu(-11.6, 3.4, 1.0), warte(16000)]);
    if (lauf !== hz.lauf) return;
    dennis.schaue?.(benz.localToWorld(mh.mitte.clone()));
    dennis.geste('huefte', 4);
    setTimeout(() => { if (lauf === hz.lauf && hz.phase === 'anbauen') dennisSagt(sag(DENNIS.motorhaube.ruecken), false, { prio: 0 }); }, 4500);
  }

  // ---------- Minispiel Motorhaube ----------
  function haubeZustand(stufe) {
    // 0 = alles kaputt, 1 = Platte raus, 2 = alte Haube ab (auf der Palette), 3 = neue drauf
    mh.platte.visible = stufe < 1;
    if (stufe < 2) { if (mh.kaputt.parent !== benz) { benz.add(mh.kaputt); mh.kaputt.position.set(0, 0, 0); mh.kaputt.rotation.set(0, 0, 0); } }
    else if (mh.kaputt.parent !== altePlatz) { altePlatz.add(mh.kaputt); mh.kaputt.position.set(-mh.mitte.x, -mh.mitte.y, -mh.mitte.z); }
    lose.visible = stufe < 3;
    mh.neu.visible = stufe >= 3;
  }
  async function anbauen() {
    if (hz.phase !== 'anbauen' || hz.spielt) return;
    if (hand.item) { ui.hinweis(`Erst die Hände frei machen (${hand.item.cfg.name}).`, 2400); return; }
    hz.spielt = true; steuerung.sperre(true);
    dennisSagt(sag(DENNIS.motorhaube.ahnungslos), false, { prio: 1 });
    const e = await haubeSpiel({ beiSchritt: (i) => { haubeZustand(i + 1); if (i === 1) setTimeout(() => dennisSagt(sag(DENNIS.motorhaube.ruecken), false, { prio: 0 }), 300); } });
    nachAnbauen(e);
  }
  function nachAnbauen(e) {
    steuerung.sperre(false); hz.spielt = false;
    if (e.abgebrochen) { haubeZustand(0); return; }
    haubeZustand(3);
    hz.q = e.q ?? 1;
    // kein harter Fehler: schlecht = Dennis brummelt nur
    if (hz.q >= 0.7) lob(sag(DENNIS.motorhaube.fertigGut), 8);
    else dennisSagt(sag(DENNIS.motorhaube.fertigNaja), false, { prio: 1 });
    setTimeout(() => probefahrt(), 4500);
  }

  // ---------- Probefahrt: Benz fährt aus dem Anbau, biegt über den Hof Richtung Wiese ab und setzt wieder zurück ----------
  const BENZ_START = { x: benz.position.x, z: benz.position.z, ry: benz.rotation.y };
  // Weg in Weltkoordinaten (vor dem Anbau frei, an der Werkstattwand und den Hof-Paletten vorbei)
  const WEG = new THREE.CatmullRomCurve3([[-15.3, 4.41], [-12.5, 4.41], [-10.2, 4.9], [-8.6, 7.2], [-7.8, 10.5], [-7.3, 14.0]].map(([x, zz]) => new THREE.Vector3(x, 0, zz)));
  const WEG_LANG = WEG.getLength();
  let motor = null;
  function probefahrt() {
    if (hz.phase !== 'anbauen') return;
    hz.phase = 'probefahrt';
    dennisSagt(sag(DENNIS.motorhaube.probefahrt), false, { prio: 1 });
    // Dennis steigt ein
    setTimeout(() => {
      if (hz.phase !== 'probefahrt') return;
      dennis.sichtbar(false);
      anlasser(0.5);
      setTimeout(() => { if (hz.phase === 'probefahrt') { motor = dauer('benz', 0.6); hz.probe = { t: 0 }; } }, 1100);
    }, 3800);
  }
  // Benz an Stelle u (0…1) des Wegs, Front in Wegrichtung (fährt hin vorwärts, zurück rückwärts)
  const _p = new THREE.Vector3(), _t = new THREE.Vector3();
  function benzAuf(u) {
    WEG.getPointAt(u, _p); WEG.getTangentAt(u, _t);
    const anbau = benz.parent;
    anbau.updateWorldMatrix(true, false);
    const lokal = anbau.worldToLocal(_p.clone());
    benz.position.set(lokal.x, benz.position.y, lokal.z);
    // im Anbau steht der Benz um 180° gedreht, seine Front zeigt in der Welt nach +x (Winkel pi/2)
    benz.rotation.y = BENZ_START.ry + (Math.atan2(_t.x, _t.z) - Math.PI / 2);
  }
  // Fahrprofil: raus (9 s), stehen und hupen (3 s), rückwärts zurück (11 s)
  const HIN = 9, PAUSE = 3, ZURUECK = 11;
  function probeSchritt(dt) {
    const p = hz.probe;
    p.t += dt;
    const glatt = (u) => u * u * (3 - 2 * u);
    let u = 0, gas = 0.2;
    if (p.t < HIN) { u = glatt(p.t / HIN); gas = 0.3 + Math.sin(p.t / HIN * Math.PI) * 0.65; }
    else if (p.t < HIN + PAUSE) { u = 1; gas = 0.08; if (!p.gehupt) { p.gehupt = true; hupe('jeep', 0.35); } }
    else if (p.t < HIN + PAUSE + ZURUECK) { u = 1 - glatt((p.t - HIN - PAUSE) / ZURUECK); gas = 0.25 + Math.sin((p.t - HIN - PAUSE) / ZURUECK * Math.PI) * 0.35; }
    else { ende(); return; }
    benzAuf(u);
    if (motor) {
      motor.staerke(gas);
      const w = benz.getWorldPosition(_v);
      motor.pegel(0.55 * Math.max(0.1, 1 - Math.hypot(w.x - kamera.position.x, w.z - kamera.position.z) / 40));
    }
  }
  function ende() {
    hz.probe = null;
    benz.position.set(BENZ_START.x, benz.position.y, BENZ_START.z); benz.rotation.y = BENZ_START.ry;
    if (motor) { motor.stopp(); motor = null; }
    hz.phase = 'fertig';
    dennis.sichtbar(true);
    dennis.platziere?.(-11.6, 0, 3.4);
    dennisSagt(sag(DENNIS.motorhaube.zurueck), false, { prio: 1 });
    z.beschaeftigt = false; z.spielerFrei = false; hz.dennisDa = false;
    lader.gesperrt = false;
    sperre(false);
    setTimeout(() => dennis.heim(), 3000);
  }

  // ---------- jedes Bild ----------
  function update(dt) {
    if (hz.probe) probeSchritt(Math.min(dt, 0.1));
    if (z.vorbei) return;
    if (kannStarten()) { start(); return; }
    if (hz.phase === 'holen') {
      const drauf = !!lader.last?.includes(pal);
      if (amZiel() && !drauf) { abgestellt(); return; }
      if (hz.warDrauf && !drauf) ui.hinweis('Nicht hier absetzen: vor dem Benz an der grünen Markierung.', 3200);
      hz.warDrauf = drauf;
      if (fz2.aktiv === lader) {
        const d = Math.round(Math.hypot((lader.last?.includes(pal) ? MH_ZIEL.x : pal.position.x) - lader.x, (lader.last?.includes(pal) ? MH_ZIEL.z : pal.position.z) - lader.z));
        hilfe(lader.last?.includes(pal) ? `Haube zum Benz (grün, ${d} m), dort absetzen (F)` : `Palette mit Motorhaube: ${d} m (vorne am Briefkasten)`);
      }
    }
    const t = sekunden();
    if ((hz.phase === 'tresor' || hz.phase === 'holen' || hz.phase === 'anbauen') && !hz.spielt && t > hz.nachfrageAb && !buehneBelegt() && dennis.wurzel.visible) {
      hz.nachfrageAb = t + 120 + Math.random() * 40;
      const M = DENNIS.motorhaube;
      dennisSagt(sag(hz.phase === 'tresor' ? M.codeNochmal : hz.phase === 'holen' ? M.wo : M.ruecken), false, { prio: 0 });
      if (hz.phase === 'anbauen') dennis.geste('huefte', 4);
    }
  }

  // ---------- Menü (Klick) ----------
  function menue(id) {
    if (id === 'schluesseltresor') {
      if (hz.phase === 'tresor') return ['Schlüsseltresor', 'Kleiner Tresor mit Tastenfeld. Da drin hängt der Weidemann-Schlüssel. Code von Dennis: 284650#', [A('Code eintippen', 'hand', tresorOeffnen)]];
      return ['Schlüsseltresor', hz.phase === 'aus' ? 'Kleiner Tresor mit Tastenfeld, zu. Was da drin ist, weiß nur Dennis.' : 'Offen. Der Schlüssel steckt im Weidemann.', []];
    }
    if (id === 'motorhaubePalette') {
      if (hz.phase === 'tresor' || hz.phase === 'holen') return ['Palette mit Motorhaube', 'Die neue Haube für den Benz. Viel zu sperrig zum Tragen: mit dem Weidemann holen (Gabel unter die Palette, R hoch).', []];
      if (hz.phase === 'anbauen') return ['Palette mit Motorhaube', 'Steht am Benz. Den Benz anklicken: Motorhaube tauschen.', [A('Motorhaube tauschen', 'hand', anbauen)]];
      return ['Palette', hz.phase === 'aus' ? 'Eine Palette.' : 'Leer. Die alte Haube liegt auf dem Schrottplatz.', []];
    }
    if (id === 'benz') {
      if (hz.phase === 'anbauen') return ['Mercedes 123', 'Die Gehwegplatte steckt noch in der Haube. Neue Haube steht daneben.', [A('Motorhaube tauschen', 'hand', anbauen)]];
      if (hz.phase === 'tresor' || hz.phase === 'holen') return ['Mercedes 123', 'Gehwegplatte in der Motorhaube. Die neue Haube steht noch vorne am Briefkasten.', []];
      if (hz.phase === 'probefahrt') return ['Mercedes 123', 'Dennis macht eine Probefahrt.', []];
    }
    return null;
  }

  // ---------- Test (Testmenü) ----------
  function zuruecksetzen() {
    hz.lauf++;
    if (hz.probe) { hz.probe = null; benz.position.set(BENZ_START.x, benz.position.y, BENZ_START.z); benz.rotation.y = BENZ_START.ry; }
    if (motor) { motor.stopp(); motor = null; }
    if (hz.dennisDa || !dennis.wurzel.visible) { dennis.sichtbar(true); z.beschaeftigt = false; z.spielerFrei = false; dennis.heim(); }
    haubeZustand(0);
    palWeg();
    lader.schluessel = true; lader.gesperrt = false;
    tresor.userData.led.material.color.set(0xd23a2e);
    Object.assign(hz, { phase: 'aus', falsch: 0, q: null, spielt: false, dennisDa: false });
    sperre(false);
    hilfe('');
  }
  function testStart() {
    if (fz2.aktiv) fahrten.test.aussteigen();
    zuruecksetzen();
    start();
  }
  // Schlüssel schon da, Spieler sitzt im Weidemann vor der Palette am Briefkasten
  function testHolen() {
    testStart();
    nachTresor({ abgebrochen: false, falsch: 0 });
    if (hand.item) { hand.weg(); handleisteZeigen(); }
    const ry = MH_LIEFER.ry;
    Object.assign(lader, { x: MH_LIEFER.x - Math.sin(ry) * 2.4, z: MH_LIEFER.z - Math.cos(ry) * 2.4, psi: ry, knick: 0, v: 0, phi: 0 });
    fz.anwenden(lader, 0);
    fahrten.test.einsteigen(lader);
  }
  // Palette auf der Gabel, kurz vor dem Benz
  function testAmBenz() {
    testHolen();
    Object.assign(lader, { x: MH_ZIEL.x + 4.5, z: MH_ZIEL.z, psi: -Math.PI / 2, knick: 0, v: 0, phi: 0 });
    fz.anwenden(lader, 0);
    lader.g.updateMatrixWorld(true);
    // Palette genau über die Zinken stellen und Gabel heben (nimmt sie auf)
    const zm = lader.gabel.localToWorld(welt.draussen.fahrzeuge.lader.zinke.clone());
    palAn(zm.x, zm.z, -Math.PI / 2);
    for (let i = 0; i < 40 && !lader.last; i++) fz.gabel(0.05, 1);
    for (let i = 0; i < 6; i++) fz.gabel(0.05, 1);
  }
  // Palette steht schon am Benz, Dennis draußen
  function testAnbauen() {
    if (fz2.aktiv) fahrten.test.aussteigen();
    zuruecksetzen();
    hz.phase = 'holen'; sperre(true); lader.schluessel = true;
    palAn(MH_ZIEL.x, MH_ZIEL.z, -Math.PI / 2);
    abgestellt();
  }
  function testProbefahrt() {
    testAnbauen();
    haubeZustand(3);
    hz.q = 1;
    probefahrt();
  }

  return { hz, update, menue, start, vorDemFlexen, pal, tresor, get aktiv() { return hz.phase !== 'aus' && hz.phase !== 'fertig'; },
    test: { benzAuf, zuruecksetzen, testStart, testHolen, testAmBenz, testAnbauen, testProbefahrt, tresorOeffnen, anbauen, nachTresor, nachAnbauen, haubeZustand, probefahrt, amZiel } };
}
