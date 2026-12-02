// Waldos grüner Segway: zwei große Räder, Trittbrett, Lenkstange mit Lenker. Fährt auf Wegpunkten (fahreZu), Waldo steht drauf.
// Paket 11: neigt sich beim Beschleunigen nach vorn, beim Bremsen nach hinten, in Kurven zur Seite (auch mit Waldo).
// Der Spieler kann ihn selbst fahren: dann steuert fahrzeuge.js (art 'segway', Objekt in .fz), update() bewegt ihn nicht.
import * as THREE from 'three';
import { quader, zylinder, setze, teil } from './toon.js';

export function baueSegway(scene) {
  const GRUEN = 0x3f9a3a, SCHW = 0x1d1d1f;
  const g = new THREE.Group();
  g.rotation.order = 'YXZ'; // erst drehen, dann neigen
  // Trittbrett mit grünen Kotflügeln über den Rädern
  // Trittbrett tief genug, dass man hinter der Lenksäule steht (Füße hinten, Säule vorn)
  g.add(setze(quader(0.5, 0.07, 0.36, SCHW, { umriss: 0.003 }), 0, 0.17, 0.02));
  g.add(setze(quader(0.46, 0.012, 0.32, 0x3a3c40, { umriss: false }), 0, 0.21, 0.02));
  const raeder = [];
  for (const sx of [-1, 1]) {
    const r = new THREE.Group();
    r.add(teil(new THREE.CylinderGeometry(0.2, 0.2, 0.09, 20), SCHW, { umriss: 0.003 }));
    r.add(setze(zylinder(0.12, 0.12, 0.095, 0x9aa0a6, { umriss: false }, 14), 0, 0, 0));
    r.rotation.z = Math.PI / 2;
    r.position.set(sx * 0.32, 0.2, 0);
    g.add(r);
    raeder.push(r);
    const kot = teil(new THREE.CylinderGeometry(0.23, 0.23, 0.11, 16, 1, true, Math.PI * 0.1, Math.PI * 0.8), GRUEN, { umriss: 0.002, mat: { side: THREE.DoubleSide } });
    kot.rotation.z = Math.PI / 2;
    kot.position.set(sx * 0.32, 0.2, 0);
    g.add(kot);
  }
  // Lenkstange und Lenker
  g.add(setze(zylinder(0.025, 0.03, 1.0, GRUEN, { umriss: 0.002 }, 10), 0, 0.7, 0.2, -0.1, 0, 0));
  g.add(setze(zylinder(0.02, 0.02, 0.5, SCHW, { umriss: 0.002 }, 8), 0, 1.12, 0.16, 0, 0, Math.PI / 2));
  for (const sx of [-1, 1]) g.add(setze(zylinder(0.026, 0.026, 0.1, 0x2a2a2e, { umriss: false }, 8), sx * 0.22, 1.12, 0.16, 0, 0, Math.PI / 2));
  g.add(setze(quader(0.08, 0.05, 0.03, 0x9ad94a, { umriss: false }), 0, 1.08, 0.18));
  // Waldo steht drauf (Füße hinten auf dem Trittbrett, hinter der Lenksäule)
  const anker = new THREE.Group();
  anker.position.set(0, 0.21, -0.1);
  anker.userData.fahrzeugAnker = true; // wer hier steht, läuft nicht los
  g.add(anker);
  g.visible = false;
  g.userData.interaktiv = { id: 'segway', name: 'Waldos Segway', station: null };
  scene.add(g);
  let ziel = null, tempo = 2.5, fertig = null;
  // Neigung (vor/zurück und seitlich), weich nachgezogen
  let vAlt = 0, vor = 0, seite = 0;
  const api = {
    gruppe: g,
    anker,
    raeder,
    fz: null, // Fahrzeug-Objekt in fahrzeuge.js (nach dem Anmelden)
    get mitWaldo() { return anker.children.length > 0; }, // jemand (Waldo oder eine andere Figur) steht drauf
    get faehrtAllein() { return !!ziel; },
    sichtbar(an) { g.visible = an; },
    setze(x, z, dreh = 0) { g.position.set(x, 0, z); g.rotation.set(0, dreh, 0); vAlt = 0; vor = 0; seite = 0; api.abgleichen(); },
    // Fahrzeug-Objekt (für Zusammenstöße der anderen Fahrzeuge) auf die Stelle des Segways setzen
    abgleichen() { const f = api.fz; if (f && f.fahrer !== 'spieler') { f.x = g.position.x; f.z = g.position.z; f.psi = g.rotation.y; f.v = 0; } },
    fahreZu(x, z, v = 2.8) {
      if (fertig) fertig(false);
      ziel = new THREE.Vector3(x, 0, z); tempo = v;
      return new Promise((r) => { fertig = r; });
    },
    zeitraffer: 1, // nur für Tests
    update(dt) {
      if (api.fz?.fahrer) return; // Spieler oder eine Figur fährt über fahrzeuge.js (Neigung kommt dann von dort)
      dt *= api.zeitraffer;
      if (!(dt > 0)) return;
      let v = 0, dreh = 0;
      if (ziel) {
        const d = new THREE.Vector3().subVectors(ziel, g.position);
        d.y = 0;
        const rest = d.length();
        if (rest < 0.05) { ziel = null; const r = fertig; fertig = null; if (r) r(true); }
        else {
          const soll = Math.atan2(d.x, d.z);
          let diff = soll - g.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          dreh = diff * Math.min(1, dt * 5);
          g.rotation.y += dreh;
          // sanft anfahren und vor dem Ziel abbremsen (kein Ruck), dabei die Neigung
          const vSoll = Math.min(tempo, Math.sqrt(2 * 1.6 * rest) + 0.3);
          v = vAlt + Math.max(-2.4 * dt, Math.min(1.6 * dt, vSoll - vAlt));
          const s = Math.min(rest, v * dt);
          g.position.addScaledVector(d.normalize(), s);
          for (const r of raeder) r.rotation.x += s / 0.2;
        }
      }
      const a = (v - vAlt) / dt;
      vAlt = v;
      neigen(a, v, dreh / dt, dt);
      g.rotation.x = vor; g.rotation.z = seite;
      api.abgleichen();
    },
  };
  // vorne/hinten: Beschleunigen = nach vorn, Bremsen = nach hinten, dazu bei Fahrt ein wenig nach vorn; Kurve = zur Kurveninnenseite
  function neigen(a, v, w, dt) {
    const vorSoll = THREE.MathUtils.clamp(a * 0.075 + v * 0.018, -0.2, 0.24);
    const seiteSoll = THREE.MathUtils.clamp(-v * w * 0.045, -0.14, 0.14);
    const k = Math.min(1, dt * 5);
    vor += (vorSoll - vor) * k; seite += (seiteSoll - seite) * k;
  }
  api.neigen = (a, v, w, dt) => { neigen(a, v, w, dt); return { vor, seite }; };
  return api;
}
