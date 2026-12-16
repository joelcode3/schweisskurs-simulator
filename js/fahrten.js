// Fahren im Spiel: Der Spieler steigt in den Mini-Jeep oder den Hoflader (Schlüssel steckt vorerst), Jonny, Waldo und
// Torben drehen ab und zu eine Runde oder fahren weg und kommen wieder. Torben fährt rasant und rumst mit dem Hoflader gern
// irgendwo gegen (Grill umgefahren: aufstellen, bevor Dennis es selbst machen muss). In Dennis' Augen fahren alle lebensgefährlich.
import * as THREE from 'three';
import { AUGENHOEHE } from './world.js';
import { DENNIS, JONNY, WALDO, TORBEN } from './texte.js';
import { blip, klonk, hupe, aufprall, fxDauer } from './audio.js';
import * as ui from './ui.js';
import { TORBEN_PLATZ } from './torben.js';
import { FELDWEG, inHindernis, muellTeil, MUELL_NAMEN, MUELL_ARTEN } from './draussen.js';
import { gelaendeHoehe, eierKaputtModell, wurstModell } from './landschaft.js';
import { wegNach } from './wege.js';

// Vorerst steckt der Schlüssel im Hoflader (Betreiber: später gibt Dennis ihn raus, wenn man etwas damit erledigen muss)
export const LADER_SCHLUESSEL_STECKT = true;

const TUER_INNEN = { x: -0.35, z: 3.0 }, TUER_AUSSEN = { x: -0.35, z: 5.0 };
const FELDWEG_FERN = FELDWEG[8];
// den Feldweg entlang (vom Hof weg / zum Hof hin)
const WEG_RAUS = FELDWEG.slice(1, 9), WEG_REIN = FELDWEG.slice(0, 8).reverse();
// Runden über den Hof (Routen enden kurz vor der Anfahrt zum Parkplatz, siehe fz.mitAnfahrt)
const RUNDE_JEEP = [{ x: 4.4, z: 7.5 }, { x: 6.2, z: 8.8 }, { x: 5.0, z: 10.9 }, { x: -2.5, z: 11.2 }, { x: -8.5, z: 10.2 }, { x: -9.5, z: 6.8 }, { x: -6.5, z: 6.2 },
  { x: -2.0, z: 6.4 }, { x: -0.6, z: 8.6 }, { x: -0.2, z: 10.6 }];
// Hoflader (Paket E2a): parkt im Carport hinter dem Schrottplatz (Bucht „Weidemann“ ganz hinten), vorwärts eingeparkt.
// Raus: erst rückwärts aus der Bucht (Heck schwenkt nach hinten, LADER_RUECK), dann vorwärts zum Weg rechts am Haus.
// Rein: denselben Weg zurück und vorwärts in die Bucht.
export const LADER_RUECK = [{ x: -0.8, z: -19.85 }, { x: 1.4, z: -20.5 }, { x: 2.6, z: -22.2 }];
export const LADER_RAUS = [{ x: 3.4, z: -18.4 }, { x: 5.8, z: -14.0 }, { x: 8.4, z: -9.5 }, { x: 8.9, z: -1.5 }, { x: 8.4, z: 2.6 }];
export const LADER_REIN = [{ x: 8.9, z: 0.0 }, { x: 8.8, z: -8.0 }, { x: 6.2, z: -14.6 }, { x: 3.6, z: -18.6 }];
export const RUNDE_LADER = [...LADER_RAUS, { x: 7.3, z: 4.8 }, { x: 7.6, z: 8.0 }, { x: 5.0, z: 11.0 }, { x: -2.0, z: 11.3 }, { x: -8.5, z: 10.0 }, { x: -9.5, z: 6.6 }, { x: -6.5, z: 6.3 },
  { x: -2.0, z: 6.5 }, { x: -0.8, z: 9.6 }, { x: 4.6, z: 10.7 }, { x: 8.3, z: 8.6 }, { x: 8.9, z: 4.0 }, ...LADER_REIN];
// weg vom Hof und zurück
const WEG = { jeep: [{ x: 4.4, z: 7.5 }, { x: 6.0, z: 8.9 }, ...WEG_RAUS], lader: [...LADER_RAUS, { x: 7.3, z: 4.8 }, { x: 7.4, z: 8.2 }, ...WEG_RAUS] };
const ZURUECK = { jeep: [...WEG_REIN.slice(1), { x: 4.0, z: 11.3 }, { x: -0.6, z: 11.0 }], lader: [...WEG_REIN.slice(1), { x: 8.4, z: 8.6 }, { x: 8.9, z: 4.0 }, ...LADER_REIN] };
// Fahrhilfe im Hoflader (pritsche.js hängt eigene Tasten an)
export const LADER_HILFE = 'W/S fahren · A/D knicken · R/F Gabel hoch/runter · Leertaste hupen · E aussteigen';
// Paket 11: Waldos Segway (lehnt sich beim Gasgeben nach vorn, beim Bremsen nach hinten)
export const SEGWAY_HILFE = 'W/S vor/zurück (sanft) · A/D drehen · Leertaste klingeln · E absteigen';
// Fahrstile
const STIL = {
  jonny: { jeep: { v: 1.3, wackeln: 0.15 }, lader: { v: 2.0, wackeln: 0.1 } },
  waldo: { jeep: { v: 1.0, wackeln: 0.35 }, lader: { v: 1.6, wackeln: 0.3 } },
  torben: { jeep: { v: 7.0, wackeln: 0.5, lenkFaktor: 3.4, knapp: true }, lader: { v: 3.8, wackeln: 0.35, knapp: true } },
};
// Paket 11: Waldos Segway (Runde über den Hof wie beim Jeep, gemütlich; Torben etwas flotter)
STIL.jonny.segway = { v: 2.2, wackeln: 0.15 }; STIL.waldo.segway = { v: 2.6, wackeln: 0.1 }; STIL.torben.segway = { v: 3.2, wackeln: 0.3 };
// vom Parkplatz vor dem Tor (Front -x) einmal über den Hof, von Osten zurück (mitAnfahrt hängt die Anfahrt an)
// (im Uhrzeigersinn um den geparkten Jeep herum, zurück an der Werkstattfront entlang)
const RUNDE_SEGWAY = [{ x: -2.8, z: 7.6 }, { x: -2.0, z: 9.8 }, { x: 1.0, z: 11.6 }, { x: 4.6, z: 11.0 }, { x: 5.8, z: 8.8 }, { x: 5.2, z: 6.0 }, { x: 2.6, z: 5.8 }];

export function baueFahrten(c) {
  const { fz, welt, scene, dennis, jonny, waldo, torben, steuerung, kamera, hand, z, jz, wz, sag, dennisSagt, aerger, lob, sekunden, warte, dennisFrei } = c;
  const A = (text, symbol, tun) => ({ text, symbol, tun });
  const T = welt.draussen.fahrzeuge;
  const sitzVon = { jonny: (an) => jonny.sitzen(an ? 0.5 : null), torben: (an) => { torben.sitzen(an ? 0.5 : null); torben.posenSperre(an); }, waldo: (an) => waldo.haltung(an ? 'sitzen' : 'stehen', 0.5) };
  // auf dem Segway wird gestanden, nicht gesessen
  const stehVon = { jonny: (an) => { jonny.sitzen(null); jonny.lenker(an); }, torben: (an) => { torben.sitzen(null); if (!an) torben.posenSperre(false); torben.lenker?.(an); if (an) torben.posenSperre(true); }, waldo: (an) => waldo.haltung(an ? 'fahren' : 'stehen') };
  const figurVon = { jonny, waldo, torben };
  const sagVon = { jonny: ui.jonnySagt, waldo: ui.waldoSagt, torben: ui.torbenSagt };
  const fz2 = { aktiv: null, meckerAb: 0, rumsAb: 0, ersteFahrt: true, npc: false,
    naechsteFahrt: 150 + Math.random() * 60, grill: 'steht', grillSeit: 0, tonnen: 'stehen', tonnenSeit: 0,
    torben: { da: false, naechsterBesuch: 110 + Math.random() * 80, bisWeg: 0, naechsteFahrt: 0, unterwegs: false } };

  // im Carport stehen von Anfang an schon Paletten (Paket E2a): die zählen nicht als „neu gebracht“
  if (z.palettenRekord === undefined) z.palettenRekord = fz.palettenAmPlatz();

  // ---------- Spieler fährt ----------
  function fussgaenger() {
    const l = [];
    if (dennis.wurzel.visible) l.push(dennis.position);
    for (const f of [jonny, waldo, torben]) if (f.wurzel.visible && f.wurzel.parent === scene) l.push(f.position);
    return l;
  }
  function einsteigen(f) {
    if (f.fahrer) return ui.hinweis('Da sitzt gerade jemand drin.');
    if (f.art === 'segway' && (f.seg.mitWaldo || f.seg.faehrtAllein)) return ui.hinweis('Da steht gerade jemand drauf.');
    if (hand.item && fz2.vorEinsteigen && fz2.vorEinsteigen(f)) { /* Ding wurde aufs Fahrzeug gelegt */ }
    if (hand.item) return ui.hinweis('Erst die Hände frei machen, dann einsteigen.');
    f.fahrer = 'spieler';
    fz2.aktiv = f;
    fz2.eingestiegen = performance.now(); // derselbe E-Druck soll nicht gleich wieder aussteigen
    steuerung.fahrModus({ steuern: (tasten, dt, neu) => steuern(f, tasten, dt, neu) }, f.art === 'lader' ? f.psi : f.psi);
    ui.fahrHilfe(f.art === 'lader'
      ? LADER_HILFE
      : f.art === 'segway' ? SEGWAY_HILFE
      : `W/S fahren · A/D lenken · Leertaste hupen · E aussteigen${f.gedrosselt ? ' · (gedrosselt: nur Schritttempo)' : ''}`);
    blip(f.art === 'lader' ? 120 : f.art === 'segway' ? 880 : 520, f.art === 'segway' ? 0.12 : 0.25, 0.12);
    if (f.art === 'lader' && !fz2.palettenTipp) { fz2.palettenTipp = true; setTimeout(() => ui.hinweis('Tipp: Herumliegende Paletten einsammeln und hinterm Haus im Carport beim Schild „Paletten“ stapeln. Dennis freut sich.', 6000), 1500); }
    // über die Fahrweise meckert Dennis erst, wenn der Jeep entdrosselt ist (Schritttempo ist ihm egal); Hoflader immer
    if (sekunden() > fz2.meckerAb && !(f.art === 'jeep' && f.gedrosselt)) {
      fz2.meckerAb = sekunden() + 35 + Math.random() * 15;
      setTimeout(() => dennisSagt(sag(DENNIS.fahrenSpieler), true, { prio: 0 }), 1200);
      if (fz2.ersteFahrt) { fz2.ersteFahrt = false; aerger(2); }
    }
  }
  function aussteigen() {
    const f = fz2.aktiv;
    if (!f) return;
    // neben dem Fahrersitz aussteigen (links), sonst rechts, sonst hinten/vorne – immer mit Abstand zum Fahrzeug selbst
    // (auch zu dessen Hindernis-Kasten), damit man danach nicht festhängt
    f.g.updateMatrixWorld(true);
    const seite = f.art === 'lader' ? 1.25 : f.art === 'segway' ? 0.75 : 1.0;
    const hinten = f.art === 'lader' ? -2.4 : f.art === 'segway' ? -0.8 : -1.6, vorn = f.art === 'lader' ? 2.8 : f.art === 'segway' ? 0.9 : 1.6;
    const kandidaten = [[seite, f.sitz.z], [-seite, f.sitz.z], [seite + 0.5, f.sitz.z], [-seite - 0.5, f.sitz.z], [0, hinten], [0, vorn], [seite, f.sitz.z - 1], [-seite, f.sitz.z + 1]];
    if (f.art === 'segway') kandidaten.unshift([0, hinten]); // Segway: nach hinten absteigen, sonst seitlich wie bisher
    for (const [lx, lz] of kandidaten) {
      const p = f.g.localToWorld(new THREE.Vector3(lx, 0, lz));
      const imWeg = welt.hindernisse.some((h) => !h.niedrig && inHindernis(h, p.x, p.z, 0.32));
      if (welt.begehbar(p.x, p.z, 0.32) && !imWeg) {
        f.fahrer = null;
        f.v = 0;
        fz2.aktiv = null;
        steuerung.fahrModus(null);
        const vorn = new THREE.Vector3(Math.sin(f.psi), 0, Math.cos(f.psi));
        const gh = gelaendeHoehe(p.x, p.z);
        steuerung.setze([p.x, AUGENHOEHE + gh, p.z], [p.x + vorn.x * 3, 1.2 + gh, p.z + vorn.z * 3]);
        ui.fahrHilfe('');
        fz.anwenden(f, 0);
        return;
      }
    }
    ui.hinweis('Hier kommst du nicht raus. Fahr ein Stück weiter.');
  }
  // ---------- Ladefläche des Jeeps: Eier und Mettenden hinten drauf; nur ein Aufprall (Rums) = fällt runter (N7) ----------
  const LADE = [[-0.22, -0.7], [0.22, -0.7], [-0.22, -0.82], [0.22, -0.82]];
  function ladung() { return fz.jeep.g.children.filter((o) => o.userData.ladung); }
  function aufLadeflaeche(obj) {
    const l = ladung();
    if (l.length >= LADE.length) { ui.hinweis('Die Ladefläche ist voll.'); return false; }
    const frei = LADE.find(([x, zz]) => !l.some((o) => Math.abs(o.position.x - x) < 0.05 && Math.abs(o.position.z - zz) < 0.05));
    obj.rotation.copy(obj.userData.ruhe ? obj.userData.ruhe.rot : obj.rotation);
    if (obj.userData.ruhe) obj.scale.copy(obj.userData.ruhe.skala);
    fz.jeep.g.add(obj);
    obj.position.set(frei[0], 0.43, frei[1]);
    obj.rotation.y = Math.random() * 0.6 - 0.3;
    obj.userData.ladung = true;
    klonk(0.15);
    ui.hinweis('Liegt auf der Ladefläche. Nirgends gegenfahren!', 2600);
    return true;
  }
  function ladungFaellt(f, warum) {
    const l = ladung();
    if (!l.length) return;
    for (const o of l) {
      o.userData.ladung = false;
      scene.attach(o);
      const sx = (Math.random() - 0.5) * 1.6, sz = -0.6 - Math.random() * 1.2;
      const p = f.g.localToWorld(new THREE.Vector3(sx, 0, sz));
      o.position.set(p.x, gelaendeHoehe(p.x, p.z) + 0.04, p.z);
      o.rotation.set(0, Math.random() * 6, (Math.random() - 0.5) * 0.4);
      // Eier gehen kaputt: leerer Karton, die Eier liegen aufgeplatzt auf dem Boden (nicht mehr zu gebrauchen)
      if (o.userData.interaktiv?.id === 'eier') {
        const k = eierKaputtModell();
        k.position.copy(o.position); k.rotation.y = o.rotation.y;
        k.userData.interaktiv = { id: 'eierKaputt', name: 'Kaputte Eier', station: null };
        o.removeFromParent();
        scene.add(k);
      }
      // Mettenden: die Packung platzt, die drei Würste rollen einzeln durcheinander, sind aber noch heil und aufhebbar
      else if (o.userData.interaktiv?.id === 'mettenden') {
        o.removeFromParent();
        for (let i = 0; i < 3; i++) {
          const w = wurstModell();
          w.position.set(p.x + (Math.random() - 0.5) * 1.2, gelaendeHoehe(p.x, p.z) + 0.02, p.z + (Math.random() - 0.5) * 1.2);
          w.rotation.set(0, Math.random() * 6, 0);
          w.scale.setScalar(1.0);
          w.userData.interaktiv = { id: 'wurst', name: 'Mettenden', station: null };
          scene.add(w);
        }
      }
    }
    klonk(0.4); blip(300, 0.1, 0.06);
    ui.hinweis(warum === 'kurve' ? 'Zu scharf in die Kurve: die Ladung ist runtergefallen!' : warum === 'aufprall' ? 'Rums! Beim Aufprall ist die Ladung runtergefallen!' : 'Zu hart gebremst: die Ladung ist runtergefallen!', 3200);
  }
  // Paket Sounds: 0045 Hoflader-Hydraulik (solange die Gabel sich bewegt), 0047 Segway surrt (solange es fährt).
  // Nur beim selbst Fahren; hört steuern() auf (ausgestiegen, Minispiel ...), stoppt update() die Töne.
  const fahrTon = { hydraulik: null, segway: null, zeit: 0 };
  function fahrTonStopp() {
    if (fahrTon.hydraulik) { fahrTon.hydraulik.stopp(); fahrTon.hydraulik = null; }
    if (fahrTon.segway) { fahrTon.segway.stopp(); fahrTon.segway = null; }
  }
  function fahrTonSchritt(f, hubBewegt) {
    fahrTon.zeit = performance.now();
    if (hubBewegt && !fahrTon.hydraulik) fahrTon.hydraulik = fxDauer('0045', 0.6);
    if (!hubBewegt && fahrTon.hydraulik) { fahrTon.hydraulik.stopp(); fahrTon.hydraulik = null; }
    const surrt = f.art === 'segway' && Math.abs(f.v || 0) > 0.15;
    if (surrt && !fahrTon.segway) fahrTon.segway = fxDauer('0047', 0.5);
    if (!surrt && fahrTon.segway) { fahrTon.segway.stopp(); fahrTon.segway = null; }
    if (fahrTon.segway) fahrTon.segway.pegel(0.5 + Math.min(1, Math.abs(f.v) / 3) * 0.7);
  }
  function steuern(f, tasten, dt, neu) {
    // E2b: während eines Minispiels steht das Fahrzeug
    if (fz2.pause) { f.v = 0; fahrTonStopp(); return { dpsi: 0, auge: f.g.localToWorld(f.auge.clone()) }; }
    let hubBewegt = false;
    const pose = { x: f.x, z: f.z, psi: f.psi, knick: f.knick || 0, v: f.v };
    const gas = (tasten.has('w') || tasten.has('arrowup') ? 1 : 0) - (tasten.has('s') || tasten.has('arrowdown') ? 1 : 0);
    const lenk = (tasten.has('a') || tasten.has('arrowleft') ? 1 : 0) - (tasten.has('d') || tasten.has('arrowright') ? 1 : 0);
    if (f.art === 'lader') {
      const hub = (tasten.has('r') ? 1 : 0) - (tasten.has('f') ? 1 : 0);
      const phiVor = fz.lader.phi;
      const ereignis = fz.gabel(dt, hub);
      hubBewegt = Math.abs(fz.lader.phi - phiVor) > 1e-5;
      if (ereignis) {
        klonk(0.35);
        ui.hinweis({ aufgenommen: 'Palette auf der Gabel.', aufgenommenMehrere: `${fz.lader.last?.length || 2} Paletten auf der Gabel.`, abgesetzt: 'Palette abgesetzt.', abgesetztMehrere: 'Paletten abgesetzt.',
          jeepAuf: fz.jeep.fahrer ? 'Jeep samt Fahrer auf der Gabel!' : 'Jeep auf der Gabel.', jeepAb: 'Jeep wieder abgesetzt.' }[ereignis]);
        if (ereignis === 'abgesetzt' || ereignis === 'abgesetztMehrere') palettenGezaehlt();
        if (ereignis === 'jeepAuf') {
          aerger(2);
          setTimeout(() => dennisSagt(sag(DENNIS.jeepHoch), true, { prio: 1 }), 800);
          const wer = fz.jeep.fahrerName;
          if (fz.jeep.fahrer && sagVon[wer]) setTimeout(() => sagVon[wer](sag({ jonny: JONNY, waldo: WALDO, torben: TORBEN }[wer].angehoben)), 300);
        }
      }
    }
    // festgefahren (Gas gedrückt, aber seit 1,5 s keine Bewegung): kurz durch Hindernisse hindurch befreien
    const vorher = { x: f.x, z: f.z };
    if (gas && fz2.festSeit > 1.5 && !fz2.befreiHinweis) { fz2.befreiHinweis = true; ui.hinweis('Festgefahren – du ruckelst dich frei.', 1500); }
    if (!fz2.festSeit) fz2.befreiHinweis = false;
    const { dpsi, rums, treffer } = fz.schritt(f, dt, gas, lenk, fz.vMax(f), fussgaenger(), gas !== 0 && fz2.festSeit > 1.5);
    const bewegt = Math.hypot(f.x - vorher.x, f.z - vorher.z) > 0.002;
    fz2.festSeit = gas && !bewegt ? (fz2.festSeit || 0) + dt : bewegt ? 0 : fz2.festSeit || 0;
    // gegen Grill oder Mülltonnen gefahren: umgefahren
    const schnell = Math.abs(fz2.vorher || 0) > 0.5;
    if (treffer && schnell && treffer === T.feuerHindernis && fz2.grill === 'steht') grillUm();
    else if (treffer && schnell && treffer === T.tonnenHindernis && fz2.tonnen === 'stehen') tonnenUm();
    else if (rums) {
      aufprall(Math.min(1, Math.abs(fz2.vorher || 0) / 6));
      if (sekunden() > fz2.rumsAb) { fz2.rumsAb = sekunden() + 20; aerger(1); setTimeout(() => dennisSagt(sag(DENNIS.anstoss), true, { prio: 1 }), 600); }
    }
    fz2.vorher = f.v;
    // Ladung (N7): fällt nur noch bei einem Aufprall runter (gegen Wand, Zaun, Grill, Tonnen ...), nicht mehr beim
    // Gasgeben, in Kurven oder beim Bremsen
    if (f.art === 'jeep' && dt > 0 && (rums || (treffer && schnell))) ladungFaellt(f, 'aufprall');
    // beim Fahren meckert Dennis ab und zu
    if (Math.abs(f.v) > 0.4 && sekunden() > fz2.meckerAb && !(f.art === 'jeep' && f.gedrosselt)) { fz2.meckerAb = sekunden() + 35 + Math.random() * 15; dennisSagt(sag(DENNIS.fahrenSpieler), true, { prio: 0 }); }
    // E2b (pritsche.js): Anhänger nachziehen, Tasten für Bergen/Abschleppen/Abstellen
    if (fz2.nachSchritt) fz2.nachSchritt(f, neu, pose, dt);
    fahrTonSchritt(f, hubBewegt);
    if (neu.has(' ')) { if (f.art === 'segway') { blip(1760, 0.06, 0.12); setTimeout(() => blip(1760, 0.06, 0.12), 110); } else hupe(f.art); }
    if (neu.has('e') && performance.now() - (fz2.eingestiegen || 0) > 400) setTimeout(aussteigen, 0);
    return { dpsi, auge: f.g.localToWorld(f.auge.clone()), neigung: f.art === 'segway' ? { vor: f.vor || 0, seite: f.seite || 0 } : null };
  }

  // ---------- Grill (Feuerschale mit Dreibein) umgefahren ----------
  const grill = T.feuerstelle;
  const grillAufrecht = { pos: grill.position.clone(), rot: grill.rotation.clone(), h: { ...T.feuerHindernis } };
  // weich kippen: erst langsam, dann schneller (wie fallend), kurzer Nachfeder am Boden
  function kippe(obj, zielPos, zielRot, dauer = 0.7) {
    const p0 = obj.position.clone(), r0 = obj.rotation.clone(), t0 = performance.now();
    const schritt = (jetzt) => {
      const k = Math.min(1, (jetzt - t0) / 1000 / dauer);
      const e = k < 0.85 ? (k / 0.85) ** 2 : 1 - Math.sin(((k - 0.85) / 0.15) * Math.PI) * 0.04;
      obj.position.lerpVectors(p0, zielPos, Math.min(1, e));
      obj.rotation.set(r0.x + (zielRot.x - r0.x) * e, r0.y + (zielRot.y - r0.y) * e, r0.z + (zielRot.z - r0.z) * e);
      if (k < 1) requestAnimationFrame(schritt);
      else { obj.position.copy(zielPos); obj.rotation.copy(zielRot); }
    };
    requestAnimationFrame(schritt);
  }
  function grillUm() {
    if (fz2.grill !== 'steht') return;
    fz2.grill = 'um';
    fz2.grillSeit = sekunden();
    kippe(grill, new THREE.Vector3(grillAufrecht.pos.x, 0.12, grillAufrecht.pos.z + 0.3), new THREE.Euler(1.42, grillAufrecht.rot.y, 0.12), 0.75);
    Object.assign(T.feuerHindernis, { xMin: -5.1, xMax: -3.5, zMin: 7.6, zMax: 9.7 });
    aufprall(0.7); setTimeout(() => klonk(0.6), 650); setTimeout(() => klonk(0.35), 800);
    setTimeout(() => { aerger(3); dennisSagt(sag(DENNIS.grillUm), true, { prio: 1 }); }, 1500);
  }
  function grillAuf() {
    grill.position.copy(grillAufrecht.pos);
    grill.rotation.copy(grillAufrecht.rot);
    Object.assign(T.feuerHindernis, grillAufrecht.h);
    fz2.grill = 'steht';
  }
  async function dennisStelltGrillAuf() {
    z.dennisRaeumt = true;
    (z.zuSpaet ||= []).push({ text: 'Zu spät: Dennis stellt den Grill selbst auf', seit: sekunden() });
    dennis.stimmung('sauer');
    // N4: erst meckern, „Grill steht wieder“ erst NACH dem Aufstellen (vorher kam der Satz zufällig schon beim Losgehen)
    dennisSagt(DENNIS.grillSelbst[0], true, { prio: 1 });
    for (const p of [TUER_INNEN, TUER_AUSSEN, { x: -4.3, z: 6.6 }]) await Promise.race([dennis.gehZu(p.x, p.z, 1.6), warte(9000)]);
    if (fz2.grill === 'um') { klonk(0.5); grillAuf(); aerger(8); dennisSagt(DENNIS.grillSelbst[1], false, { prio: 1 }); }
    for (const p of [TUER_AUSSEN, TUER_INNEN]) await Promise.race([dennis.gehZu(p.x, p.z, 1.6), warte(9000)]);
    z.dennisRaeumt = false;
    dennis.stimmung('ruhig');
    dennis.heim();
  }
  // Tonnen umgefahren (vom Spieler): kippen nach vorn, Müll fliegt raus; aufstellen oder Dennis macht es nach 75 s selbst
  const tonnenTeile = T.tonnen.children.filter((c) => c.isGroup && c.children.length > 10);
  const tonnenStart = tonnenTeile.map((t) => ({ pos: t.position.clone(), rot: t.rotation.clone() }));
  const tonnenH = { ...T.tonnenHindernis };
  const muell = new THREE.Group();
  // beim Umfahren fliegt richtiger Müll raus: Pizzakarton, Bananenschalen, Dosen, Flaschen, Chipstüte, Zeitung ...
  ['pizza', 'banane', 'banane', 'dose', 'dose', 'flasche', 'chips', 'becher', 'zeitung', 'karton', 'karton', 'dose'].forEach((art, i) => {
    const m = muellTeil(art);
    m.position.set(-0.6 + (i % 6) * 0.42 + (Math.random() - 0.5) * 0.2, 0, 1.15 + Math.floor(i / 6) * 0.5 + Math.random() * 0.3);
    m.rotation.y = Math.random() * 6.28;
    muell.add(m);
  });
  muell.visible = false;
  T.tonnen.add(muell);
  function tonnenUm() {
    fz2.tonnen = 'um';
    fz2.tonnenSeit = sekunden();
    tonnenTeile.forEach((t, i) => kippe(t, new THREE.Vector3(t.position.x, 0.36, tonnenStart[i].pos.z + 0.05), new THREE.Euler(1.45, tonnenStart[i].rot.y + (i - 1) * 0.3, 0), 0.55 + i * 0.12));
    setTimeout(() => { muell.visible = true; }, 500);
    Object.assign(T.tonnenHindernis, { zMax: tonnenH.zMax + 1.0 });
    aufprall(0.8); setTimeout(() => klonk(0.5), 550); setTimeout(() => klonk(0.4), 700);
    setTimeout(() => { aerger(3); dennisSagt(sag(DENNIS.tonnenUm), true, { prio: 1 }); }, 1300);
  }
  function tonnenAuf() {
    tonnenTeile.forEach((t, i) => { t.position.copy(tonnenStart[i].pos); t.rotation.copy(tonnenStart[i].rot); });
    muell.visible = false;
    Object.assign(T.tonnenHindernis, tonnenH);
    fz2.tonnen = 'stehen';
  }
  async function dennisStelltTonnenAuf() {
    z.dennisRaeumt = true;
    (z.zuSpaet ||= []).push({ text: 'Zu spät: Dennis stellt die Mülltonnen selbst auf', seit: sekunden() });
    dennis.stimmung('sauer');
    dennisSagt(sag(DENNIS.tonnenSelbst), true, { prio: 1 });
    for (const p of [TUER_INNEN, TUER_AUSSEN, { x: -3.6, z: 6.4 }]) await Promise.race([dennis.gehZu(p.x, p.z, 1.6), warte(9000)]);
    if (fz2.tonnen === 'um') { klonk(0.5); tonnenAuf(); aerger(8); }
    for (const p of [TUER_AUSSEN, TUER_INNEN]) await Promise.race([dennis.gehZu(p.x, p.z, 1.6), warte(9000)]);
    z.dennisRaeumt = false;
    dennis.stimmung('ruhig');
    dennis.heim();
  }
  // Tonnen wackeln, wenn jemand dagegen fährt
  function tonnenWackeln() {
    aufprall(0.5);
    const t0 = performance.now();
    const tick = () => {
      const k = (performance.now() - t0) / 900;
      T.tonnen.rotation.z = k < 1 ? Math.sin(k * 20) * 0.05 * (1 - k) : 0;
      if (k < 1) requestAnimationFrame(tick);
    };
    tick();
  }

  // ---------- Figuren fahren ----------
  function parkt(f) { return !f.fahrer && !f.gesperrt && f.schluessel !== false && Math.hypot(f.x - f.park.x, f.z - f.park.z) < 1.0 && f.g.visible; }
  function einstiegPunkt(f) { return f.g.localToWorld(f.art === 'segway' ? new THREE.Vector3(0, 0, -0.75) : new THREE.Vector3(f.art === 'lader' ? 1.0 : 1.05, 0, f.sitz.z)); }
  // Frist je Punkt nach der echten Weglänge (vorher fest 12 s, zu kurz für den Weg zum Carport); hängt die Figur trotzdem
  // fest, springt sie zum Punkt
  async function geheWeg(figur, punkte, tempo = 1.3) {
    for (const p of punkte) {
      let l = 0, q = figur.wurzel.position;
      for (const w of wegNach(q, p)) { l += Math.hypot(w.x - q.x, w.z - q.z); q = w; }
      const ok = await Promise.race([figur.gehZu(p.x, p.z, tempo), warte(6000 + (l / Math.max(0.3, tempo)) * 2000).then(() => 'zeit')]);
      if (ok === 'zeit') { figur.halt?.(); if (figur.wurzel.parent?.userData?.fahrzeugAnker) return false; figur.wurzel.position.set(p.x, figur.wurzel.position.y, p.z); continue; }
      if (!ok) return false;
    }
    return true;
  }
  async function figurFaehrt(wer, f, { weg = false, drinnen = true } = {}) {
    const figur = figurVon[wer];
    const stil = STIL[wer][f.art];
    if (figur.wurzel.parent?.userData.fahrzeugAnker || f.fahrer) return false; // sitzt schon in einem Fahrzeug / ist besetzt
    fz2.npc = true;
    const ein = einstiegPunkt(f);
    if (wer === 'waldo') waldo.haltung('stehen');
    // zum Hoflader (Carport hinterm Haus) sucht sich die Figur den Weg selbst (Hintertür, wege.js), zum Jeep durchs Tor
    const vorne = f.art !== 'lader';
    if (drinnen && vorne) await geheWeg(figur, [TUER_INNEN, TUER_AUSSEN]);
    await geheWeg(figur, [ein]);
    if (f.fahrer || !parkt(f)) {
      // jemand war schneller (der Spieler)
      if (drinnen && vorne) await geheWeg(figur, [TUER_AUSSEN, TUER_INNEN]);
      fz2.npc = false;
      return false;
    }
    const haltung = f.art === 'segway' ? stehVon[wer] : sitzVon[wer];
    fz.figurRein(f, figur, haltung);
    f.fahrerName = wer;
    blip(f.art === 'lader' ? 120 : 520, 0.25, 0.1);
    if (Math.random() < 0.7) sagVon[wer](sag(wer === 'torben' ? TORBEN.fahren : JONNY.fahren));
    if (!(f.art === 'jeep' && f.gedrosselt) && f.art !== 'segway') setTimeout(() => { aerger(1); dennisSagt(sag(DENNIS.fahrenAndere), true, { prio: 0 }); }, 2500);
    const opt = {
      // anhalten vor Leuten (auch dem Spieler) und dem anderen Fahrzeug, nicht durch sie durch
      hindernisse: () => {
        const l = [];
        if (!fz2.aktiv) l.push({ x: kamera.position.x, z: kamera.position.z, r: 1.6 });
        for (const g of [dennis, jonny, waldo, torben]) if (g !== figur && g.wurzel.visible && g.wurzel.parent === scene) l.push({ x: g.position.x, z: g.position.z, r: 1.2 });
        for (const o of [fz.jeep, fz.lader]) if (o !== f && o.g.visible && !o.aufGabel) {
          const sx = Math.sin(o.psi), sz = Math.cos(o.psi);
          for (const k of [-1, 0, 1]) l.push({ x: o.x + sx * k, z: o.z + sz * k, r: 1.4 });
        }
        return l;
      },
      beiRums: (was) => {
        if (was === 'grill') grillUm();
        else tonnenWackeln();
        if (wer === 'torben') { setTimeout(() => ui.torbenSagt(sag(TORBEN.rums)), 700); if (Math.random() < 0.4) tw.nachRums = true; }
      },
    };
    // Hoflader steht vorwärts im Carport: erst rückwärts raus
    if (f.art === 'lader' && fz.rueckwaerts && Math.hypot(f.x - f.park.x, f.z - f.park.z) < 1.0) await fz.rueckwaerts(f, LADER_RUECK);
    if (weg) {
      await fz.fahreRoute(f, WEG[f.art], stil, opt);
      fz.verstecken(f, true);
      figur.wurzel.visible = false;
      await warte((50 + Math.random() * 40) * 1000);
      f.x = FELDWEG_FERN.x; f.z = FELDWEG_FERN.z; f.psi = Math.atan2(FELDWEG[7].x - FELDWEG_FERN.x, FELDWEG[7].z - FELDWEG_FERN.z); f.knick = 0;
      fz.verstecken(f, false);
      figur.wurzel.visible = true;
      await fz.fahreRoute(f, fz.mitAnfahrt(f, ZURUECK[f.art]), stil, opt);
    } else {
      let route = f.art === 'jeep' ? RUNDE_JEEP : f.art === 'segway' ? RUNDE_SEGWAY : RUNDE_LADER;
      // Torben rumst mit dem Hoflader: Grill (wenn er steht) oder die Mülltonnen
      if (wer === 'torben' && f.art === 'lader') {
        route = [...route];
        const i = route.findIndex((p) => p.x === -6.5);
        route.splice(i + 1, 0, fz2.grill === 'steht' && Math.random() < 0.7 ? { x: -4.3, z: 6.75, rums: 'grill', v: 0.7 } : { x: -4.0, z: 5.62, rums: 'tonnen', v: 0.7 });
      }
      await fz.fahreRoute(f, fz.mitAnfahrt(f, route), stil, opt);
    }
    await fz.einparken(f);
    const aus = einstiegPunkt(f);
    fz.figurRaus(f, figur, haltung, aus.x, aus.z);
    blip(200, 0.15, 0.08);
    fz2.npc = false;
    if (wer === 'jonny') { if (vorne) await geheWeg(jonny, [TUER_AUSSEN, TUER_INNEN]); await jonny.heim(); }
    if (wer === 'waldo') { await geheWeg(waldo, [...(vorne ? [TUER_AUSSEN, TUER_INNEN] : []), { x: 2.6, z: 2.75 }]); waldo.haltung('handy'); wz.ort = 'stehen'; }
    if (wer === 'torben') await geheWeg(torben, [TORBEN_PLATZ]);
    return true;
  }

  // ---------- F1: Torben ist ein Choleriker: wird schnell laut und wirft Dinge (nie auf den Spieler) ----------
  // Auslöser: Spieler stört (zweimal Quatschen), etwas geht schief (Jeep, Rums), Dennis meckert ihn an.
  // Er wirft Werkzeug, Tasse, Flasche oder Spaghetti nur zur Seite oder auf den Boden. Dennis reagiert mit Abklingzeit.
  const tw = { quatschZuletzt: -999, dennisAb: 0, anzahl: 0, nachRums: false };
  function torbenIstFrei() {
    return torben.wurzel.visible && torben.wurzel.parent === scene && !torben.gesperrt && !torben.wirft && !torben.isst;
  }
  // Wurfziel: seitlich zum Spieler (70 bis 110 Grad daneben), weit weg von ihm, oder knapp vor Torbens Füße auf den Boden
  function wurfZiel(boden) {
    const k = kamera.position, v = torben.position;
    const zum = Math.atan2(k.x - v.x, k.z - v.z);
    for (let i = 0; i < 24; i++) {
      const ang = zum + (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 0.7);
      const d = boden ? 0.7 + Math.random() * 0.5 : 2.0 + Math.random() * 1.8;
      const ziel = { x: v.x + Math.sin(ang) * d, z: v.z + Math.cos(ang) * d };
      if (Math.hypot(ziel.x - k.x, ziel.z - k.z) < 2.2) continue;
      if (Math.hypot(ziel.x - dennis.position.x, ziel.z - dennis.position.z) < 1.3) continue;
      // Wurfweg darf dem Spieler nie nahe kommen
      const ax = ziel.x - v.x, az = ziel.z - v.z, l2 = ax * ax + az * az || 1;
      const tt = Math.max(0, Math.min(1, ((k.x - v.x) * ax + (k.z - v.z) * az) / l2));
      if (Math.hypot(v.x + ax * tt - k.x, v.z + az * tt - k.z) < 1.4) continue;
      return ziel;
    }
    // Notlösung: genau vom Spieler weg auf den Boden
    return { x: v.x - Math.sin(zum) * 1.0, z: v.z - Math.cos(zum) * 1.0 };
  }
  async function torbenWuetet(grund = 'zufall', art = null) {
    const tb = fz2.torben;
    if (!torbenIstFrei() || (tb.unterwegs && grund !== 'test')) return false;
    const war = tb.unterwegs;
    tb.unterwegs = true;
    torben.halt();
    const arten = { gestoert: ['werkzeug', 'tasse', 'spaghetti'], jeep: ['werkzeug', 'flasche'], dennis: ['tasse', 'spaghetti', 'flasche'], rums: ['werkzeug', 'flasche'], zufall: ['werkzeug', 'tasse', 'flasche', 'spaghetti'], test: ['werkzeug', 'tasse', 'flasche', 'spaghetti'] };
    const wahl = art || (arten[grund] || arten.zufall)[Math.floor(Math.random() * (arten[grund] || arten.zufall).length)];
    torben.dreheZu(kamera.position);
    ui.torbenSagt(sag(TORBEN.wut), 3200);
    const boden = wahl === 'spaghetti' ? Math.random() < 0.5 : Math.random() < 0.25;
    const ziel = wurfZiel(boden);
    await warte(900);
    torben.dreheZu(ziel);
    await torben.werfen(wahl, ziel, { boden });
    tw.anzahl++;
    // Dennis meckert über die Sauerei, aber nicht bei jedem Wurf (Abklingzeit)
    const t = sekunden();
    if (t > tw.dennisAb && dennis.wurzel.visible && !z.vorbei) {
      tw.dennisAb = t + 45;
      aerger(3);
      setTimeout(() => dennisSagt(sag(DENNIS.torbenWirft[wahl]), true, { prio: 1 }), 1400);
    }
    tb.unterwegs = war;
    return true;
  }
  // zum Testen (Testmenü): Torben her holen, mitten in den Blick des Spielers
  function torbenHerholen() {
    const tb = fz2.torben;
    if (torben.gesperrt) torben.posenSperre(false);
    torben.halt();
    if (torben.wurzel.parent !== scene) scene.attach(torben.wurzel);
    const k = kamera.position;
    const r = new THREE.Vector3(); kamera.getWorldDirection(r); r.y = 0; r.normalize();
    torben.sichtbar(true);
    torben.wurzel.position.set(k.x + r.x * 2.8, 0, k.z + r.z * 2.8);
    torben.dreheZu(k);
    tb.da = true; tb.unterwegs = false; tb.bisWeg = sekunden() + 400; tb.naechsteFahrt = Math.max(tb.naechsteFahrt, sekunden() + 90);
    return torben;
  }

  // ---------- Torben kommt ab und zu vorbei (zu Fuß den Feldweg hoch) ----------
  async function torbenKommt() {
    const tb = fz2.torben;
    tb.da = true;
    tb.unterwegs = true;
    torben.sichtbar(true);
    torben.wurzel.position.set(FELDWEG[7].x, 0, FELDWEG[7].z);
    await geheWeg(torben, [...FELDWEG.slice(0, 7).reverse(), TORBEN_PLATZ], 1.5);
    ui.torbenSagt(sag(TORBEN.hallo));
    setTimeout(() => dennisSagt(sag(DENNIS.torbenDa), true, { prio: 0 }), 2500);
    // Dennis meckert ihn an: manchmal rastet Torben dann aus (F1)
    if (Math.random() < 0.5) setTimeout(() => { if (tb.da && !tb.unterwegs) torbenWuetet('dennis'); }, 7000);
    tb.bisWeg = sekunden() + 120 + Math.random() * 60;
    tb.naechsteFahrt = sekunden() + 15 + Math.random() * 15;
    tb.unterwegs = false;
  }
  async function torbenGeht() {
    const tb = fz2.torben;
    tb.unterwegs = true;
    ui.torbenSagt(sag(TORBEN.tschuess));
    await geheWeg(torben, [FELDWEG[0], ...FELDWEG.slice(1, 8)], 1.5);
    torben.sichtbar(false);
    tb.da = false;
    tb.unterwegs = false;
    tb.naechsterBesuch = sekunden() + 150 + Math.random() * 90;
  }

  function update() {
    if ((fahrTon.hydraulik || fahrTon.segway) && (z.vorbei || !fz2.aktiv || performance.now() - fahrTon.zeit > 250)) fahrTonStopp();
    if (z.vorbei) return;
    const t = sekunden();
    // Grill liegt: nach 75 s macht Dennis es selbst
    if (fz2.grill === 'um' && t - fz2.grillSeit > 75 && !z.dennisRaeumt && dennisFrei()) dennisStelltGrillAuf();
    if (fz2.tonnen === 'um' && t - fz2.tonnenSeit > 75 && !z.dennisRaeumt && dennisFrei()) dennisStelltTonnenAuf();
    const tb = fz2.torben;
    if (!tb.da && !tb.unterwegs && t > tb.naechsterBesuch && !fz2.npc && !z.telefon) torbenKommt(); // nicht beim Telefonieren
    if (tw.nachRums && tb.da && !tb.unterwegs) { tw.nachRums = false; setTimeout(() => torbenWuetet('rums'), 1500); }
    if (tb.da && !tb.unterwegs && !fz2.npc && !torben.wirft && !torben.isst) {
      if (t > tb.bisWeg) torbenGeht();
      else if (t > tb.naechsteFahrt) {
        tb.naechsteFahrt = t + 30 + Math.random() * 30;
        // Paket 11: steht Waldos Segway frei am Parkplatz, ist er auch eine Wahl
        const zz = Math.random(), f = fz.segway && zz > 0.75 && parkt(fz.segway) ? fz.segway : zz < 0.45 ? fz.jeep : fz.lader;
        if (parkt(f)) { tb.unterwegs = true; figurFaehrt('torben', f, { drinnen: false, weg: f.art === 'jeep' && Math.random() < 0.25 }).finally(() => { tb.unterwegs = false; }); }
      }
    }
    // Jonny oder Waldo drehen ab und zu eine Runde oder fahren kurz weg
    if (!fz2.npc && t > fz2.naechsteFahrt) {
      fz2.naechsteFahrt = t + 120 + Math.random() * 90;
      const zz = Math.random(), f = fz.segway && zz > 0.7 && parkt(fz.segway) ? fz.segway : zz < 0.5 ? fz.jeep : fz.lader;
      if (!parkt(f)) return;
      const jonnyFrei = jz.da && !jz.draussen && !jz.beschaeftigt && jz.stoertSeit < 0 && jonny.wurzel.visible;
      const waldoFrei = waldo.wurzel.visible && wz.ort && !wz.beschaeftigt && !wz.streit;
      if (jonnyFrei && (!waldoFrei || Math.random() < 0.6)) {
        jz.beschaeftigt = true;
        jonny.rauchen(false); z.jonnyRaucht = false;
        figurFaehrt('jonny', f, { weg: f.art === 'jeep' && Math.random() < 0.5 }).finally(() => { jz.beschaeftigt = false; });
      } else if (waldoFrei) {
        wz.beschaeftigt = true;
        figurFaehrt('waldo', f).finally(() => { wz.beschaeftigt = false; });
      }
    }
  }

  // Paletten hinterm Haus stapeln (Paket G): jede neue Palette auf dem Platz macht Dennis froh und gibt einen Punkt für die Note
  function palettenGezaehlt() {
    const n = fz.palettenAmPlatz();
    const gesamt = fz.paletten.filter((q) => !q.userData.sonder).length;
    const neu = n - (z.palettenRekord || 0);
    if (neu <= 0) return;
    z.palettenRekord = n;
    z.wut = Math.max(0, z.wut - 3 * neu);
    ui.hinweis(`Paletten hinterm Haus: ${n} von ${gesamt}.`, 3000);
    if (n >= gesamt) { z.wut = Math.max(0, z.wut - 8); lob(sag(DENNIS.paletten.alle)); }
    else if (!z.palettenGelobt || n % 3 === 0) { z.palettenGelobt = true; lob(sag(DENNIS.paletten.danke)); }
    else klonk(0.2);
  }
  // Aufgehobener Müll kommt nicht auf einmal und gleich wieder: nach und nach taucht einzeln neuer auf
  // (alle 1–2,5 Minuten ein Teil, andere Sorte, andere Stelle), nie mehr als vorher dalag
  function muellStueckWeg(obj) {
    obj.visible = false;
    klonk(0.2);
    const rest = T.tonnen.children.filter((c) => c.userData.liegeMuell && c.visible).length;
    if (!rest) {
      z.wut = Math.max(0, z.wut - 2);
      lob(sag(DENNIS.muellAufgehoben));
    } else ui.hinweis(`In die Tonne. Noch ${rest} Teil${rest > 1 ? 'e' : ''}.`, 1600);
    muellNachschub();
  }
  let nachschubTimer = null;
  function muellNachschub() {
    if (nachschubTimer) return;
    nachschubTimer = setTimeout(() => {
      nachschubTimer = null;
      const weg = T.tonnen.children.filter((c) => c.userData.liegeMuell && !c.visible);
      if (!weg.length) return;
      const alt = weg[Math.floor(Math.random() * weg.length)];
      const art = MUELL_ARTEN[Math.floor(Math.random() * MUELL_ARTEN.length)];
      const neu = muellTeil(art);
      neu.position.set(-0.9 + Math.random() * 3.6, 0, 0.45 + Math.random() * 0.65);
      neu.rotation.y = Math.random() * Math.PI * 2;
      neu.userData.liegeMuell = true;
      neu.userData.interaktiv = { id: 'muellStueck', name: MUELL_NAMEN[art] || 'Müll', station: null };
      T.tonnen.remove(alt);
      T.tonnen.add(neu);
      muellNachschub();
    }, (60 + Math.random() * 90) * 1000);
  }
  function menue(id, obj) {
    switch (id) {
      case 'minijeep': {
        const f = fz.jeep;
        if (f.fahrer && f.fahrer !== 'spieler') return ['Mini-Jeep', 'Da sitzt gerade jemand drin.', []];
        return ['Mini-Jeep', f.gedrosselt ? 'Rosa Elektro-Jeep in Kindergröße. Gedrosselt: fährt nur Schritttempo. Torben wüsste, wie man das ändert.' : 'Rosa Elektro-Jeep. Entdrosselt. Der geht jetzt richtig ab.',
          [A('Einsteigen und fahren', 'hand', () => einsteigen(f))]];
      }
      case 'segway': {
        const f = fz.segway;
        if (!f) return null;
        if (f.seg.mitWaldo || f.seg.faehrtAllein) return ['Waldos Segway', 'Da steht gerade jemand drauf.', []];
        if (f.fahrer === 'spieler') return ['Waldos Segway', 'Du stehst drauf.', [A('Absteigen', 'hand', aussteigen)]];
        return ['Waldos Segway', 'Grüner Segway von Waldo. Geparkt. Waldo ist gerade nicht drauf.', [A('Aufsteigen und fahren', 'hand', () => einsteigen(f))]];
      }
      case 'weidemann': {
        const f = fz.lader;
        if (f.fahrer && f.fahrer !== 'spieler') return ['Hoflader', 'Da sitzt gerade jemand drin.', []];
        if (f.schluessel === false) return ['Hoflader', 'Kein Schlüssel drin. Den hat Dennis in den Schlüsseltresor am Carport gehängt.', []]; // Paket 10
        if (!LADER_SCHLUESSEL_STECKT) return ['Hoflader', 'Abgeschlossen. Den Schlüssel hat Dennis.', [A('Trotzdem probieren', 'hand', () => dennisSagt(sag(DENNIS.weidemannZu), true, { prio: 2 }))]];
        return ['Hoflader', 'Roter Hoflader, Knicklenker mit Palettengabel. Der Schlüssel steckt.', [A('Einsteigen und fahren', 'hand', () => einsteigen(f))]];
      }
      case 'feuerschale':
        if (fz2.grill === 'um') return ['Feuerschale', 'Umgefahren. Asche überall. Dennis wird das nicht gefallen.', [A('Wieder aufstellen', 'hand', () => {
          grillAuf();
          klonk(0.4);
          z.wut = Math.max(0, z.wut - 6);
          lob(sag(DENNIS.grillDanke));
        })]];
        return null;
      case 'palettenSchild': {
        const n = fz.palettenAmPlatz();
        return ['Schild: Paletten', `Hier im Carport hinterm Haus werden die Paletten gestapelt. Mit dem Hoflader einsammeln (Gabel: R hoch, F runter) und hier absetzen. Schon da: ${n} von ${fz.paletten.filter((q) => !q.userData.sonder).length}.`, []];
      }
      case 'muellStueck': {
        // ein Teil aufheben und in die Tonne; ist alles weg, freut sich Dennis; nach ein paar Minuten liegt wieder was rum
        return [obj?.userData.interaktiv.name || 'Müll', '', [A('Aufheben und in die Tonne', 'hand', () => muellStueckWeg(obj))]];
      }
      case 'muelltonnen': {
        // rumliegender Müll neben den Tonnen: aufheben und reinwerfen freut Dennis; nach ein paar Minuten liegt wieder was rum
        const liegt = T.tonnen.children.filter((c) => c.userData.liegeMuell && c.visible);
        if (fz2.tonnen !== 'um' && liegt.length) return ['Mülltonnen', 'Daneben liegt Müll rum. Einzeln anklicken und aufheben.', []];
      }
      // falls through
      case 'muelltonnenUm':
        if (id === 'muellStueck') return null;
        if (fz2.tonnen === 'um') return ['Mülltonnen', 'Umgefahren. Der Müll liegt überall.', [A('Wieder aufstellen und Müll einsammeln', 'hand', () => {
          tonnenAuf();
          klonk(0.4);
          z.wut = Math.max(0, z.wut - 4);
          lob(sag(DENNIS.tonnenDanke));
        })]];
        return null;
      case 'torben':
        return ['Torben', 'Erledigt die schweren Sachen. Fährt alles, was Räder hat.', [
          A('Quatschen', 'frage', () => {
            // zweimal kurz hintereinander angequatscht: Torben fühlt sich gestört und rastet aus
            const t = sekunden();
            const gestoert = t - tw.quatschZuletzt < 25;
            tw.quatschZuletzt = t;
            if (gestoert) torbenWuetet('gestoert');
            else ui.torbenSagt(sag(TORBEN.quatschen));
          }),
          A('Lieb fragen: Jeep entdrosseln?', 'hand', () => {
            if (fz.jeep.gedrosselt) { fz.entdrosseln(); ui.torbenSagt(sag(TORBEN.entdrosseln), 6000); blip(700, 0.1); }
            else { ui.torbenSagt(sag(TORBEN.schonEntdrosselt)); if (Math.random() < 0.6) setTimeout(() => torbenWuetet('jeep'), 2800); }
          }),
        ]];
      default:
        return null;
    }
  }

  // E ohne etwas in der Hand neben einem Fahrzeug: einsteigen
  function einsteigenInDerNaehe() {
    const p = kamera.position;
    let best = null, bestD = Infinity;
    for (const f of [fz.jeep, fz.lader, fz.segway].filter(Boolean)) {
      if (!f.g.visible || f.fahrer || f.aufGabel) continue;
      if (f.art === 'segway' && (f.seg.mitWaldo || f.seg.faehrtAllein)) continue;
      // Abstand zum Fahrzeug selbst (Rechteck drumherum), nicht zum Bezugspunkt: auch hinten am Lader klappt E
      const h = f.hindernis;
      const dx = Math.max(h.xMin - p.x, 0, p.x - h.xMax), dz = Math.max(h.zMin - p.z, 0, p.z - h.zMax);
      const d = f.art === 'segway' ? Math.max(0, Math.hypot(f.g.position.x - p.x, f.g.position.z - p.z) - 0.45) : Math.hypot(dx, dz);
      if (d < 1.3 && d < bestD) { best = f; bestD = d; }
    }
    if (!best) return false;
    if (best.art === 'lader' && best.schluessel === false) { ui.hinweis('Kein Schlüssel im Hoflader. Der hängt im Schlüsseltresor am Carport.', 3000); return true; }
    if (best.art === 'lader' && !LADER_SCHLUESSEL_STECKT) { dennisSagt(sag(DENNIS.weidemannZu), true, { prio: 2 }); return true; }
    einsteigen(best);
    return true;
  }
  return {
    menue,
    palettenGezaehlt, // auch für Tests
    update,
    // Müllteile, die um die Tonnen herum liegen (für die Aufgabenliste)
    muellRest: () => T.tonnen.children.filter((c) => c.userData.liegeMuell && c.visible).length,
    einsteigenInDerNaehe,
    get faehrt() { return !!fz2.aktiv; },
    zustand: fz2,
    grill, // Feuerschale (E4 grillen.js)
    // nur für Tests
    aufLadeflaeche,
    test: { aufLadeflaeche, ladung, torbenIstAm: (w) => (w === 'wirft' ? torben.wirft : torben.isst), torbenWuetet, torbenHerholen, torbenWurfZiel: wurfZiel, ladungFaellt, einsteigen, aussteigen, figurFaehrt, torbenKommt, torbenGeht, grillUm, grillAuf, dennisStelltGrillAuf, tonnenUm, tonnenAuf },
  };
}
