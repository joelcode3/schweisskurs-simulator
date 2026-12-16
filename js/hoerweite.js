// Paket „Dennis Hörweite“: Wie gut hört (und liest) man Dennis, wenn er draußen spricht?
// Regel (einfach und nachvollziehbar):
//  - Hörweite ca. 30 m um Dennis. Bis 3 m voll, dann wird es leiser, ab 30 m ist nichts mehr zu hören und zu lesen.
//  - Gebäude schirmen ab: Liegt ein Gebäude (Werkstatt, Bad, Wohnwagen, Carport hinten mit den Buchten) zwischen Spieler
//    und Dennis auf der geraden Linie, zählt die Entfernung 2,5-fach (hinter einem Gebäude also nur noch ca. 12 m Reichweite,
//    hinter zweien ca. 5 m). Steht man selbst in der Werkstatt und die Linie geht durch die offene Schlupftür im Tor
//    (vorne) oder durch die Hintertür, schirmt die Werkstatt nicht ab. Genauso die Klotür zwischen Werkstatt und Bad.
//  - Gilt für alle, die sprechen (Dennis drinnen und draußen, Jonny, Waldo, Torben, David, Joel, Jonas).
import { RAUM, BAD } from './world.js';
import { CARPORT, HINTERTUER } from './platzhinten.js';

export const HOERWEITE = 30;
const VOLL_BIS = 3;
const FAKTOR_GEBAEUDE = 2.5;

const GEBAEUDE = [
  { name: 'Werkstatt', xMin: RAUM.xMin, xMax: RAUM.xMax, zMin: RAUM.zMin, zMax: RAUM.zMax, tueren: true },
  { name: 'Bad', xMin: BAD.xMin, xMax: BAD.xMax, zMin: BAD.zMin, zMax: BAD.zMax, tueren: true },
  { name: 'Wohnwagen', xMin: -17.45, xMax: -12.95, zMin: 6.3, zMax: 8.5 },
  { name: 'Carport hinten', xMin: CARPORT.x0, xMax: CARPORT.x1, zMin: CARPORT.z0, zMax: CARPORT.z1 },
];
// Türen der Werkstatt: Schlupftür im Tor (vorne, Wand z = RAUM.zMax) und Hintertür (hinten, Wand z = RAUM.zMin)
const TUEREN = [
  { z: RAUM.zMax, x0: -0.35 - 0.55, x1: -0.35 + 0.55 },
  { z: RAUM.zMin, x0: HINTERTUER.x0, x1: HINTERTUER.x1 },
  { z: RAUM.zMax, x0: 1.4 - 0.5, x1: 1.4 + 0.5 }, // Klotür Werkstatt <-> Bad
];

const drin = (p, k) => p.x > k.xMin && p.x < k.xMax && p.z > k.zMin && p.z < k.zMax;
// Teil der Strecke a-b, der im Kasten liegt (Liang-Barsky): [t0, t1] oder null
function strecke(a, b, k) {
  let t0 = 0, t1 = 1;
  const dx = b.x - a.x, dz = b.z - a.z;
  for (const [p, q] of [[-dx, a.x - k.xMin], [dx, k.xMax - a.x], [-dz, a.z - k.zMin], [dz, k.zMax - a.z]]) {
    if (Math.abs(p) < 1e-9) { if (q < 0) return null; continue; }
    const t = q / p;
    if (p < 0) { if (t > t1) return null; if (t > t0) t0 = t; } else { if (t < t0) return null; if (t < t1) t1 = t; }
  }
  return t1 - t0 > 1e-4 ? [t0, t1] : null;
}
// Geht die Strecke a-b (a drinnen in der Werkstatt) durch eine Werkstatt-Tür nach draußen?
function durchTuer(a, b) {
  for (const t of TUEREN) {
    if ((a.z - t.z) * (b.z - t.z) >= 0) continue; // kreuzt diese Wand nicht
    const k = (t.z - a.z) / (b.z - a.z), x = a.x + (b.x - a.x) * k;
    if (x > t.x0 && x < t.x1) return true;
  }
  return false;
}

// spieler, dennis: { x, z }. Rückgabe: { gain 0…1, gebaeude: [Namen], abstand, wirksam }
export function hoeren(spieler, dennis) {
  const abstand = Math.hypot(spieler.x - dennis.x, spieler.z - dennis.z);
  const gebaeude = [];
  for (const g of GEBAEUDE) {
    const sDrin = drin(spieler, g), dDrin = drin(dennis, g);
    if (sDrin && dDrin) continue;                 // beide im selben Gebäude: keine Wand dazwischen
    if (!strecke(spieler, dennis, g)) continue;   // Linie geht nicht durchs Gebäude
    if (g.tueren && (sDrin || dDrin) && durchTuer(sDrin ? spieler : dennis, sDrin ? dennis : spieler)) continue;
    gebaeude.push(g.name);
  }
  const wirksam = abstand * Math.pow(FAKTOR_GEBAEUDE, gebaeude.length);
  const gain = wirksam <= VOLL_BIS ? 1 : Math.pow(Math.max(0, 1 - (wirksam - VOLL_BIS) / (HOERWEITE - VOLL_BIS)), 1.5);
  return { gain, gebaeude, abstand, wirksam };
}
