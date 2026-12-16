// Test-Zugang für den Betreiber: Adresse mit "?test" (z. B. https://joelcode3.github.io/schweisskurs-simulator/?test) zeigt links unten
// ein kleines Menü, mit dem man Minispiele, Nebenaufgaben und Ereignisse sofort auslösen kann, ohne zu warten.
// Für normale Spieler unsichtbar. Neue Minispiele und Ereignisse bekommen hier IMMER einen eigenen Knopf.
import * as M from './minispiele.js';
import * as ui from './ui.js';
import { TORBEN, alleSaetze, istAus } from './texte.js';
import { stimmeAbspielen } from './audio.js';
const sag = (liste) => { if (!Array.isArray(liste)) return liste; const l = liste.filter((x) => x !== ''); return l.length ? l[Math.floor(Math.random() * l.length)] : ''; };

export function testMenueAktiv() {
  return new URLSearchParams(location.search).has('test');
}

export function baueTestMenue({ spiel, welt, kamera, steuerung, fahrten, fz }) {
  if (!testMenueAktiv() || document.getElementById('testmenue')) return;
  const t = spiel.test;
  const z = t.z;
  const ft = fahrten?.test || {};
  const el = document.createElement('div');
  el.id = 'testmenue';
  el.innerHTML = '<div class="tm-kopf"><b>Testmenü</b><button type="button" data-k="zu">einklappen</button></div><div class="tm-inhalt"></div>';
  document.body.appendChild(el);
  const inhalt = el.querySelector('.tm-inhalt');
  let gruppe = null;
  const ueberschrift = (text) => {
    const d = document.createElement('details');
    d.innerHTML = `<summary>${text}</summary><div class="tm-knoepfe"></div>`;
    inhalt.appendChild(d);
    gruppe = d.querySelector('.tm-knoepfe');
  };
  // jede Zeile hat eine FESTE Nummer (T01 …); Nummern verschieben sich nie, neue Einträge bekommen die nächste freie Nummer.
  // opt.laeuft(): läuft gerade (grün). opt.sperre(): Text, warum es gerade nicht geht (grau, Knopf aus).
  // opt.reset(): einmaliges Ereignis wieder freigeben (Knopf „zurücksetzen“ erscheint, solange gesperrt).
  // opt.resetNoetig(): nur dann „zurücksetzen“ zeigen (wenn die Sperre auch andere Gründe haben kann).
  // Zusätzlich gilt alles als laufend, solange das vom Knopf gestartete Ereignis (Promise) noch nicht fertig ist.
  const zeilen = [];
  const knopf = (nr, text, tun, opt = {}) => {
    const zeile = document.createElement('div');
    zeile.className = 'tm-zeile';
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `<span class="tm-nr">${nr}</span> ${text}`;
    const grund = document.createElement('div');
    grund.className = 'tm-grund';
    const eintrag = { b, grund, opt, offen: 0, zeile, reset: null };
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      if (b.disabled) return;
      try {
        const r = tun();
        if (r && typeof r.then === 'function') { eintrag.offen++; r.finally(() => { eintrag.offen--; }); }
      } catch (err) { console.error('[testmenue]', text, err); }
      b.blur();
      setTimeout(status, 50);
    });
    zeile.append(b, grund);
    if (opt.reset) {
      const r = document.createElement('button');
      r.type = 'button';
      r.className = 'tm-reset';
      r.textContent = 'zurücksetzen';
      r.addEventListener('click', (e) => { e.stopPropagation(); try { opt.reset(); } catch (err) { console.error('[testmenue] reset', text, err); } r.blur(); setTimeout(status, 50); });
      zeile.appendChild(r);
      eintrag.reset = r;
    }
    gruppe.appendChild(zeile);
    zeilen.push(eintrag);
  };
  // Minispiel läuft, wenn das Minispiel-Fenster offen ist und der Titel passt
  const miniTitel = () => {
    const el = document.getElementById('minispiel');
    if (!el || el.classList.contains('versteckt')) return '';
    return el.querySelector('#minispiel-oben h3')?.textContent || '';
  };
  const titelEnthaelt = (...teile) => () => { const tt = miniTitel(); return !!tt && teile.some((x) => tt.includes(x)); };
  function status() {
    for (const e of zeilen) {
      let sperre = null, laeuft = false;
      try { laeuft = e.offen > 0 || !!e.opt.laeuft?.(); } catch { /* egal */ }
      try { sperre = laeuft ? null : e.opt.sperre?.() || null; } catch { /* egal */ }
      e.zeile.classList.toggle('tm-laeuft', laeuft);
      e.zeile.classList.toggle('tm-gesperrt', !!sperre);
      e.b.disabled = !!sperre;
      const hinweis = laeuft ? 'läuft gerade' : sperre || '';
      e.b.title = hinweis;
      e.grund.textContent = hinweis;
      if (e.reset) e.reset.hidden = !sperre || (e.opt.resetNoetig ? !e.opt.resetNoetig() : false);
    }
  }
  const frei = () => { z.beschaeftigt = false; };
  const mini = (f) => () => { frei(); f(); };

  ueberschrift('Minispiele (direkt)');
  knopf('T01', 'Anzeichnen', mini(() => M.anzeichnenSpiel()), { laeuft: titelEnthaelt('Ofentür anzeichnen') });
  knopf('T02', 'Schneiden (Flex)', mini(() => M.pfadSpiel({ art: 'schneiden', form: 'rechteck', titel: 'Tür ausschneiden', text: 'Testlauf.' })), { laeuft: titelEnthaelt('ausschneiden') });
  knopf('T03', 'Schweißen', mini(() => M.pfadSpiel({ art: 'schweissen', form: 'linie', titel: 'Naht schweißen', text: 'Testlauf.', strom: 80, helm: true })), { laeuft: titelEnthaelt('anschweißen', 'Naht schweißen') });
  knopf('T04', 'Schlacke klopfen', mini(() => M.schlackeSpiel()), { laeuft: titelEnthaelt('Schlacke') });
  knopf('T05', 'Lackieren', mini(() => M.lackierSpiel()), { laeuft: titelEnthaelt('lacken') });
  knopf('T06', 'Restgas ablassen (Ventil)', mini(() => M.ventilSpiel()), { laeuft: titelEnthaelt('Restgas') });
  knopf('T07', 'Flasche spülen', mini(() => M.spuelSpiel()), { laeuft: titelEnthaelt('Flasche spülen') });
  knopf('T08', 'Bitsatz sortieren', mini(() => M.bitsatzSpiel()), { laeuft: titelEnthaelt('Bitsatz') });
  knopf('T09', 'Akkuschrauber reparieren', mini(() => M.akkuschrauberSpiel()), { laeuft: titelEnthaelt('Akkuschrauber') });
  knopf('T10', 'Flusensieb ausblasen', mini(() => M.siebSpiel()), { laeuft: titelEnthaelt('Flusensieb') });
  knopf('T11', 'Kaffee kochen', mini(() => M.kaffeeSpiel()), { laeuft: titelEnthaelt('Kaffee kochen') });
  knopf('T12', 'Rohrbruch reparieren', mini(() => M.rohrSpiel()), { laeuft: titelEnthaelt('Rohrbruch fixen') });
  knopf('T13', 'Räuberleiter (Jonnys Leiter)', mini(() => M.leiterSpiel()), { laeuft: titelEnthaelt('Räuberleiter') });
  knopf('T14', 'Hula-Hoop', mini(() => M.hulaSpiel()), { laeuft: titelEnthaelt('Hula-Hoop') });
  knopf('T15', 'Kackepumpe putzen', mini(() => M.pumpeSpiel()), { laeuft: titelEnthaelt('Kackepumpe') });
  knopf('T16', 'Spanngurte entknoten', mini(() => M.spanngurtSpiel({ verknotet: true })), { laeuft: titelEnthaelt('Spanngurte') });
  if (M.poempelSpiel) knopf('T17', 'Klo pömpeln', mini(() => M.poempelSpiel()), { laeuft: titelEnthaelt('Klo pömpeln') });
  knopf('T18', 'Finger verarzten (Torben)', mini(() => M.fingerSpiel()), { laeuft: titelEnthaelt('Finger verarzten') });

  ueberschrift('Ofen-Bau: Stand springen');
  // springt auf den Stand VOR dem Schritt (alles davor erledigt, Flasche am richtigen Platz); den Schritt dann normal im Spiel machen
  t.OFEN_SCHRITTE.forEach((name, i) => knopf(`T${62 + i}`, `Schritt ${i + 1}: ${name}`, () => { frei(); t.ofenStand(i + 1); }));
  knopf('T77', 'Schutzausrüstung anziehen (alles)', () => t.schutzAn());

  ueberschrift('Nebenaufgaben');
  knopf('T19', 'Klo verstopft', () => { frei(); z.verstopft = null; t.kloVerstopft(); }, { laeuft: () => z.verstopft === 'ja' || z.verstopft === 'dennis' });
  knopf('T20', 'Feuer', () => { frei(); t.feuerStart(); }, { laeuft: () => z.feuer === 'brennt' });
  knopf('T21', 'Wasserrohrbruch', () => { frei(); t.leckStart(); }, { laeuft: () => z.leck === 'spritzt' });
  knopf('T22', 'Wäsche übernehmen', () => { frei(); return t.waescheUebernehmen(); }, {
    laeuft: () => z.waesche !== 'nie' && z.waesche !== 'erledigt',
    sperre: () => (z.waesche === 'erledigt' ? 'Wäsche ist schon erledigt' : null),
    reset: () => { z.waesche = 'nie'; },
  });
  knopf('T23', 'Akkuschrauber (Waldo bringt ihn)', () => { frei(); t.wz.beschaeftigt = false; return t.waldoAkkuschrauber(); });
  knopf('T24', 'Bitsatz sortieren', () => { frei(); return t.bitsatzSortieren(); }, {
    sperre: () => (z.bitsatz === 'sortiert' ? 'Bitsatz ist schon sortiert' : null),
    reset: () => { z.bitsatz = null; },
  });
  knopf('T25', 'Tassen verteilen', () => { welt.tassenVerteilen(6); });
  knopf('T26', 'Spüldienst (Kumpel-Besuch)', () => { frei(); return t.kumpelBesuch(); }, {
    laeuft: () => t.sd.kumpelDa, sperre: () => (t.sd.kumpelDa ? 'Kumpel ist schon da' : null),
  });
  knopf('T27', 'Kackepumpe (Waldo sucht sie)', () => { frei(); t.wz.beschaeftigt = false; return t.kackePumpe(); }, { laeuft: () => t.wz.pumpe === 'weg' || t.wz.pumpe === 'imWeg' || t.wz.pumpe === 'sauber' });
  knopf('T28', 'Kackepumpe dreckig zurück', () => { frei(); t.wz.beschaeftigt = false; return t.waldoPumpeZurueck(); });
  knopf('T29', 'Mülltonnen umfahren', () => { ft.tonnenUm?.(); });
  knopf('T30', 'Grill umfahren', () => { ft.grillUm?.(); });
  knopf('T31', 'Jonnys Leiter', () => { frei(); t.jz.beschaeftigt = false; return t.jonnyLeiterHolen(); }, {
    laeuft: () => t.jz.leiter === 'wartet',
    sperre: () => (!t.jz.da ? 'Jonny ist nicht da (erst T50)' : t.jz.leiter !== 'nie' ? 'War schon (einmal pro Spiel)' : null),
    reset: () => { t.jz.leiter = 'nie'; },
    resetNoetig: () => t.jz.leiter !== 'nie',
  });
  knopf('T32', 'Spanngurte hinwerfen', () => {
    frei();
    z.gurte = null;
    if (!t.spanngurtEreignis()) { z.gurte = 'kommt'; t.gurteHinwerfen(t.jz.da ? 'jonny' : 'waldo'); }
  });
  knopf('T33', 'Spanngurte aufrollen (im Spiel)', () => { frei(); welt.objekte.gurteBoden.visible = true; z.gurte = 'boden'; z.gurteSeit = 1e9; t.gurteAufrollen(); }, { laeuft: () => z.gurte === 'boden' });
  knopf('T34', 'Jonnys Bier (leere Flasche)', () => { frei(); t.jz.beschaeftigt = false; return t.jonnyBier(true); }, {
    sperre: () => (!t.jz.da ? 'Jonny ist nicht da (erst T50)' : t.jz.ersterBesuch ? 'Beim ersten Besuch trinkt Jonny noch nichts' : null),
  });
  knopf('T35', 'Leere Flaschen hinlegen (3)', () => {
    const p = kamera.position;
    for (let i = 0; i < 3; i++) welt.leereFlasche(p.x + Math.sin(i * 2.1) * 0.9, p.z + Math.cos(i * 2.1) * 0.9);
  });
  knopf('T36', 'Ladung fällt vom Jeep', () => { if (fz) ft.ladungFaellt?.(fz.jeep, 'test'); });
  knopf('T37', 'Hofladen: Eier nehmen', () => { frei(); t.einkaufen('eier'); });
  knopf('T38', 'Hofladen: Mettenden nehmen', () => { frei(); t.einkaufen('mettenden'); });
  knopf('T39', 'Torben-Unfall (Träger, Finger)', () => {
    frei();
    if (fahrten?.zustand?.torben) fahrten.zustand.torben.unterwegs = false;
    return t.torbenUnfall();
  }, {
    laeuft: () => !!t.TU.zustand && t.TU.zustand !== 'fertig',
    sperre: () => (t.TU.zustand === 'fertig' ? 'Schon passiert, Torben hat seinen Verband' : null),
    reset: () => { t.TU.zustand = null; },
  });

  ueberschrift('Ereignisse');
  // N3: Torben liegt sofort (zum Testen von Verarzten); Frist vorbei = Dennis hilft selbst, auch aus dem Mittagsschlaf (T42)
  knopf('T118', 'Torben liegt verletzt am Boden (sofort, ohne Tragen)', () => { frei(); t.torbenLiegtTest(); }, { sperre: () => (t.TU.zustand && t.TU.zustand !== 'fertig' ? 'Unfall läuft schon' : null) });
  knopf('T119', 'Frist vorbei: Dennis verarztet Torben selbst (auch wenn er schläft)', () => t.torbenFristVorbei(), { sperre: () => (t.TU.zustand !== 'liegt' ? 'Torben liegt gerade nicht (T118 oder T39)' : null) });
  // V3: Waldo sitzt auf dem Werkstatt-Sofa (dann T39: der verletzte Torben hat Vorrang, Waldo steht auf und geht)
  knopf('T116', 'Waldo sitzt auf dem Werkstatt-Sofa (mit T39: Torben hat Vorrang)', () => { const w = t.waldoFigur, wz = t.wz; w.halt(); w.sichtbar(true); w.wurzel.position.set(-3.58, 0, 3.42); w.wurzel.rotation.y = Math.PI; w.haltung('sitzen', 0.52); wz.ort = 'sofa'; wz.draussenOrt = null; wz.segway = false; wz.beschaeftigt = false; wz.bleibtBis = Infinity; });
  knopf('T40', 'Dennis telefoniert draußen (geht raus vor die Werkstatt)', () => { frei(); return t.dennisTelefoniert(); }, { laeuft: () => !!z.telefon });
  knopf('T41', 'Dennis Klo-Pause', () => { frei(); return t.kloPause(); }, { laeuft: () => !!z.aufKlo });
  knopf('T42', 'Mittagspause', () => { frei(); return t.mittagspause(); }, {
    laeuft: () => z.mittag === 'gerade',
    sperre: () => (z.mittag === 'erledigt' ? 'Mittagspause war schon' : null),
    reset: () => { z.mittag = 'nie'; },
  });
  // A1: Wäsche wartet fertig in der Maschine (Ring läuft); Wartefristen vorbei = Dennis macht es selbst (Hüfte, Wäsche)
  knopf('T120', 'Wäsche fertig gewaschen, wartet in der Maschine', () => t.waescheFertigTest(), { sperre: () => (['laeuft', 'trocknet', 'nass', 'zuDennis'].includes(z.waesche) ? 'Wäsche ist gerade unterwegs' : null) });
  knopf('T121', 'Wartefristen vorbei (Hüfte, Wäsche): Dennis macht es selbst', () => t.fristenVorbei());
  // N6: Flusensieb in die Hand (zum Werfen und wieder Aufheben), Klo verstopft und gleich pömpeln (mit Spülen am Spülkasten)
  knopf('T122', 'Flusensieb in die Hand (werfen mit Q, dann wieder aufheben)', () => { if (z.sieb !== 'drin') { z.sieb = 'drin'; } t.siebRaus(); }, { sperre: () => (t.handVoll() ? 'Erst die Hand frei machen' : null) });
  knopf('T123', 'Klo verstopft und gleich pömpeln (mit Spülen)', async () => { frei(); if (z.verstopft !== 'ja') { z.verstopft = null; await t.kloVerstopft(); } return t.poempeln(); }, { laeuft: titelEnthaelt('Klo pömpeln') });
  // N5: Dinge direkt in die Hand (Gerte schwingt beim Klatschen, Erste-Hilfe-Kasten und Helm: werfen, zurückhängen)
  const handVoll = { sperre: () => (t.handVoll() ? 'Erst die Hand frei machen' : null) };
  const findeKlick = (id) => { let o = null; window.__werkstatt?.scene.traverse((q) => { if (!o && q.userData.interaktiv?.id === id) o = q; }); return o; };
  knopf('T124', 'Gerte in die Hand (E = klatschen, Q = werfen)', () => { const o = findeKlick('peitsche'); if (o) { o.visible = true; t.aufnehmen('peitsche', o); } }, handVoll);
  knopf('T125', 'Erste-Hilfe-Kasten in die Hand (Q = werfen)', () => t.aufnehmen('verbandskasten', welt.objekte.ersteHilfe), handVoll);
  knopf('T126', 'Schweißhelm in die Hand (E = aufsetzen, Klick auf den Haken = zurückhängen)', () => t.aufnehmen('helm', welt.objekte.helm), handVoll);
  // Bug 12: Tasse auf den Erste-Hilfe-Kasten stellen, dann den Kasten nehmen (T125): die Tasse fällt runter
  knopf('T128', 'Tasse auf den Erste-Hilfe-Kasten stellen (dann T125: sie fällt runter)', () => {
    if (!welt.objekte.ersteHilfe.parent || welt.objekte.ersteHilfe.parent.type !== 'Scene') return;
    welt.tassenVerteilen(6);
    const tasse = welt.tassen.find((q) => q.parent && q.visible && !q.userData.aufgeraeumt);
    if (tasse) welt.tasseHinstellen(tasse, 4.93, -1.55, 1.75);
  });
  // N4: Tanzpause (Box an, Dennis tanzt; T127 = er hört nach ein paar Sekunden selbst auf, Box ist dann gesperrt)
  knopf('T127', 'Box an, Dennis tanzt kurz und macht dann Pause („Nee du, ich brauch mal ne Pause.“)', () => { frei(); z.keinTanzBis = 0; z.boxGesperrtBis = 0; if (!z.musik) t.musikUmschalten(); z.tanzZeit = 0; z.tanzEnde = 6; }, { laeuft: () => !!z.tanzPauseLaeuft });
  // Paket 6: Hinsetzen (T128 ist in Paket 1 vergeben)
  knopf('T129', 'Aufs Werkstattsofa setzen (WASD = aufstehen)', () => { frei(); return t.hinsetzen(true); });
  knopf('T130', 'Aufs Sofa vor dem Wohnwagen setzen (WASD = aufstehen)', () => { frei(); return t.hinsetzen(false); });
  // Paket 7 (T128 Paket 1, T129/T130 Paket 6)
  knopf('T131', 'Jonny hat den Kühlschrank offen gelassen (30 s zum Zumachen)', () => { frei(); t.kuehlschrankOffen(); });
  knopf('T132', 'Rohrzange liegt auf dem Boden, Dennis meckert gleich', () => { frei(); const o = welt.objekte.rohrzange; if (o.parent !== window.__werkstatt.scene) return; o.position.set(1.5, 0.02, 0.5); o.rotation.set(Math.PI / 2, 0, 0); t.werkzeugLiegt.rohrzange = { seit: t.sek() - 60, gemeckert: false }; });
  // T133: Spieler steht direkt bei Dennis (er sieht einen), 2 Minuten Leerlauf schon gezählt
  knopf('T133', 'Trödeln vor Dennis: 2 Minuten nichts getan (Dennis sieht dich)', () => { frei(); const d = window.__werkstatt.dennis.position; window.__werkstatt.steuerung.setze([d.x + 1.2, 1.6, d.z + 0.8], [d.x, 1.4, d.z]); t.z.troedelZeit = 120; });
  knopf('T43', 'Hüfte (Dennis liegt)', () => { frei(); return t.hueftePlatt(); }, {
    laeuft: () => z.huefte === 'geht' || z.huefte === 'liegt',
    sperre: () => (z.huefte === 'erledigt' ? 'Hüfte war schon' : null),
    reset: () => { z.huefte = 'nie'; },
  });
  knopf('T44', 'Kaffee kochen (im Spiel)', () => { frei(); return t.kaffeeKochen(); });
  knopf('T45', 'Dennis Hula-Hoop', () => { frei(); return t.hulaHoop(true); }, { laeuft: () => !!z.hula });
  knopf('T46', 'Torben kommt', () => ft.torbenKommt?.(), {
    laeuft: () => !!fahrten?.zustand?.torben?.unterwegs,
    sperre: () => (fahrten?.zustand?.torben?.da ? 'Torben ist schon da' : null),
  });
  knopf('T47', 'Kumpel-Besuch', () => { frei(); return t.kumpelBesuch(); }, {
    laeuft: () => t.sd.kumpelDa, sperre: () => (t.sd.kumpelDa ? 'Kumpel ist schon da' : null),
  });
  knopf('T48', 'Waldo-Besuch', () => { frei(); t.wz.beschaeftigt = false; return t.waldoBesuch(); });
  knopf('T49', 'Sofa-Streit (Waldo)', () => { frei(); return t.sofaStreit(); }, { laeuft: () => !!t.wz.streit });
  knopf('T50', 'Jonny kommt rein', () => { frei(); t.jz.beschaeftigt = false; return t.jonnyRein(); }, {
    sperre: () => (t.jz.da ? 'Jonny ist schon da' : !t.jz.draussen ? 'Jonny ist gerade nicht in der Nähe' : null),
  });
  knopf('T51', 'Jonny geht raus', () => { frei(); t.jz.beschaeftigt = false; return t.jonnyRaus(); }, { sperre: () => (!t.jz.da ? 'Jonny ist nicht da (erst T50)' : null) });
  knopf('T52', 'Jonny kitzelt Dennis', () => { frei(); t.jz.beschaeftigt = false; return t.jonnyKitzelt(); }, { sperre: () => (!t.jz.da ? 'Jonny ist nicht da (erst T50)' : null) });
  knopf('T53', 'Jonny stört', () => { frei(); t.jz.beschaeftigt = false; return t.jonnyStoert(); }, { sperre: () => (!t.jz.da ? 'Jonny ist nicht da (erst T50)' : null) });
  knopf('T54', 'Jonny Sodbrennen', () => { frei(); t.jz.beschaeftigt = false; return t.jonnySodbrennen(); }, { sperre: () => (!t.jz.da ? 'Jonny ist nicht da (erst T50)' : null) });
  knopf('T55', 'Kiwi essen', () => { frei(); return t.kiwiEssen(); }, {
    sperre: () => (z.kiwisWeg >= 6 ? 'Keine Kiwis mehr da' : null),
    reset: () => { z.kiwisWeg = 0; welt.kiwisZeigen?.(6); },
  });

  // F1: Torben (Choleriker, Spaghetti). Jeder Knopf holt Torben vor den Spieler, falls er nicht da ist.
  const torbenWut = (art) => () => { const w = ft.torbenHerholen?.(); if (!w) return; ft.torbenWuetet?.('test', art); };
  const torbenZeile = (nr, text, art) => knopf(nr, text, torbenWut(art), { laeuft: () => !!ft.torbenIstAm?.('wirft'), sperre: () => (t.TU.zustand && t.TU.zustand !== 'fertig' ? 'Torben ist gerade im Unfall' : null) });
  torbenZeile('T80', 'Torben wütet (wirft zufällig)', null);
  torbenZeile('T81', 'Torben wirft Werkzeug', 'werkzeug');
  torbenZeile('T82', 'Torben wirft Tasse', 'tasse');
  torbenZeile('T83', 'Torben wirft Flasche', 'flasche');
  torbenZeile('T84', 'Torben wirft Spaghetti', 'spaghetti');
  knopf('T85', 'Torben isst Spaghetti', () => { const w = ft.torbenHerholen?.(); if (w) return w.essen(); }, { laeuft: () => !!ft.torbenIstAm?.('isst'), sperre: () => (t.TU.zustand && t.TU.zustand !== 'fertig' ? 'Torben ist gerade im Unfall' : null) });

  // F3: David (Zimmerer) mit Coco. Die Abläufe brauchen David in der Werkstatt: erst T86 oder T87.
  const dvNichtDa = () => (!t.dv.da ? 'David ist nicht da (erst T86 oder T87)' : t.dv.beschaeftigt ? 'David ist gerade beschäftigt' : null);
  knopf('T86', 'David kommt (ohne Coco)', () => { frei(); return t.davidKommt(false); }, { sperre: () => (t.dv.da ? 'David ist schon da' : null) });
  knopf('T87', 'David kommt mit Coco', () => { frei(); return t.davidKommt(true); }, { sperre: () => (t.dv.da ? 'David ist schon da' : null) });
  knopf('T88', 'David nimmt die Rohrzange', () => t.davidRohrzange(), { sperre: dvNichtDa });
  knopf('T89', 'David prüft den Feuerlöscher', () => t.davidLoescher(), { sperre: dvNichtDa });
  knopf('T90', 'David fragt nach Tischgestell', () => t.davidTischgestell(), { sperre: dvNichtDa });
  knopf('T91', 'David raucht mit Jonny', () => t.davidRauchtMitJonny(), { sperre: () => dvNichtDa() || (!t.jz.da ? 'Jonny ist nicht da (erst T50)' : null) });
  knopf('T92', 'David geht mit Coco Gassi', () => t.davidGassi(), { sperre: () => dvNichtDa() || (!t.dv.mitCoco ? 'Coco ist nicht dabei' : null) });
  knopf('T93', 'David geht wieder', () => t.davidGeht(), { sperre: dvNichtDa });

  ueberschrift('Fahrzeuge');
  knopf('T78', 'Jeep entdrosseln (Torben)', () => {
    if (!fz) return;
    fz.entdrosseln();
    ui.torbenSagt(sag(TORBEN.entdrosseln), 6000);
  }, {
    sperre: () => (fz && !fz.jeep.gedrosselt ? 'Jeep ist schon entdrosselt' : null),
    reset: () => { if (fz) fz.jeep.gedrosselt = true; },
  });
  knopf('T79', 'Jeep wieder drosseln', () => { if (fz) fz.jeep.gedrosselt = true; }, {
    sperre: () => (fz && fz.jeep.gedrosselt ? 'Jeep ist schon gedrosselt' : null),
  });

  ueberschrift('E2b Pritsche abschleppen (Joel)');
  const pr = t.pritsche;
  const phase = () => pr?.pz.phase;
  knopf('T95', 'Joel kommt (Pritsche liegt um)', () => pr.joelKommt(), { sperre: () => (phase() !== 'aus' && phase() !== 'fertig' ? 'läuft schon (T100 zurücksetzen)' : null) });
  knopf('T96', 'Im Weidemann an der Pritsche (Joel, Schlupf dabei)', () => pr.test.testAnDiePritsche());
  knopf('T101', 'Joel fällt vom Weidemann (Aufprall)', () => pr.test.joelFaellt());
  knopf('T97', 'Minispiel Pritsche bergen (direkt)', mini(() => M.pritscheSpiel()), { laeuft: titelEnthaelt('Pritsche abschleppen') });
  knopf('T115', 'Nach dem Minispiel: Pritsche steht, Weidemann direkt davor', async () => { pr.test.testAnDiePritsche(); await new Promise((r) => setTimeout(r, 800)); if (ft.aussteigen) ft.aussteigen(); pr.test.nachSpiel([]); });
  knopf('T98', 'Pritsche steht, direkt abschleppen', () => pr.test.testAbschleppen());
  knopf('T99', 'Gespann kurz vor der Bucht PRITSCHE', () => pr.test.testVorDemCarport());
  knopf('T100', 'Pritsche zurücksetzen (liegt wieder um)', () => { if (ft.aussteigen && fahrten?.faehrt) ft.aussteigen(); pr.test.zuruecksetzen(); });

  ueberschrift('E3 Metall-Lieferung (Jonas)');
  const me = t.metall;
  const mphase = () => me?.mz.phase;
  const raus = () => { if (ft.aussteigen && fahrten?.faehrt) ft.aussteigen(); };
  knopf('T102', 'Jonas kommt (Eisen ist da)', () => me.jonasKommt(), { sperre: () => (mphase() !== 'aus' ? 'läuft schon (T110 zurücksetzen)' : null) });
  knopf('T103', 'Weidemann am Stahl, neuer Schlupf an der Gabel', () => me.test.testAmStahl(false));
  // Korrekturen 1: beide Versionen heißen gleich; unterscheiden am Erklärtext (nur die neue nennt Jonas)
  const mitJonas = () => (document.querySelector('#minispiel-oben p')?.textContent || '').includes('Jonas');
  knopf('T104', 'Minispiel Stangen ankoppeln (direkt, neu: Hau-Ruck mit Jonas)', mini(() => M.ankoppelSpiel()), { laeuft: () => titelEnthaelt('Stahl')() && mitJonas() });
  knopf('T117', 'Minispiel Stangen ankoppeln, bisherige Version (zum Vergleich)', mini(() => M.ankoppelSpielKlassisch()), { laeuft: () => titelEnthaelt('Stangen ankoppeln')() && !mitJonas() });
  knopf('T105', 'Stangen hängen dran, am Hof (neuer Schlupf)', () => me.test.testHaengt(false, 'hof'));
  knopf('T106', 'Stangen hängen dran, kurz vor der Werkstatt (ALTER Schlupf: reißt)', () => me.test.testHaengt(true, 'feldweg'));
  knopf('T107', 'Stangen hängen dran, vor dem Metallcontainer', () => me.test.testHaengt(false, 'container'));
  knopf('T108', 'Minispiel Stahl einsortieren (direkt)', mini(() => M.einsortierSpiel()), { laeuft: titelEnthaelt('Stahl einsortieren') });
  knopf('T109', 'Auftrag läuft, Jonas in der Werkstatt (zu Fuß)', () => { raus(); me.test.testStart(); });
  knopf('T110', 'Metall-Lieferung zurücksetzen', () => { raus(); me.test.zuruecksetzen(); });
  ueberschrift('E4 Mettenden grillen');
  const gr = t.grillen;
  knopf('T111', '3 Mettenden liegen auf dem Grill (roh)', () => gr.test.testDrauf(3));
  knopf('T112', 'Minispiel Mettenden grillen (direkt)', mini(() => M.grillSpiel({ anzahl: 3 })), { laeuft: titelEnthaelt('Mettenden grillen') });
  knopf('T113', 'Fertig gegrillt: alle kommen und fragen', () => gr.test.testFertig(['gut', 'gut', 'gut', 'verkohlt', 'roh']));
  knopf('T114', 'Grill zurücksetzen (alte Wurst wieder drauf)', () => gr.test.zuruecksetzen());
  knopf('T145', 'Feuerschale brennt (wie nach dem Anzünden, Blick drauf)', () => { if (ft.aussteigen && fahrten?.faehrt) ft.aussteigen(); gr.test.testBrennt(); },
    { sperre: () => (fahrten?.zustand?.grill !== 'steht' ? 'Feuerschale liegt um' : null) });

  ueberschrift('P10 Motorhaube für den Benz');
  const mh = t.motorhaube;
  knopf('T134', 'Lieferung ist da: Dennis sagt den Code (Ereignis starten)', () => { raus(); mh.test.testStart(); }, { sperre: () => (mh?.aktiv ? 'läuft schon (T141 zurücksetzen)' : null) });
  knopf('T135', 'Minispiel Schlüsseltresor (direkt, Code 284650#)', mini(() => M.tresorSpiel({ code: '284650' })), { laeuft: titelEnthaelt('Schlüsseltresor') });
  knopf('T136', 'Schlüssel da, im Weidemann vor der Palette am Briefkasten', () => mh.test.testHolen());
  knopf('T137', 'Palette auf der Gabel, kurz vor dem Benz', () => mh.test.testAmBenz());
  knopf('T138', 'Palette steht am Benz, Dennis kommt raus (dann Benz anklicken)', () => { raus(); mh.test.testAnbauen(); });
  knopf('T139', 'Minispiel Motorhaube tauschen (direkt, 4 Schritte)', mini(() => M.haubeSpiel()), { laeuft: titelEnthaelt('Motorhaube tauschen') });
  knopf('T140', 'Probefahrt (neue Haube drauf, Benz fährt raus und zurück)', () => { raus(); mh.test.testProbefahrt(); });
  knopf('T141', 'Motorhaube zurücksetzen (alte Haube mit Platte wieder dran)', () => { raus(); mh.test.zuruecksetzen(); });

  ueberschrift('P12 Aufnahmen');
  // alle Dennis-Sätze mit Aufnahme der Reihe nach abspielen (Text und Kurzname als Hinweis)
  let aufnahmeNr = 0;
  knopf('T143', 'Dennis-Aufnahmen durchhören (nächste)', async () => {
    const st = await (await fetch('stimme/stimme.json')).json();
    const liste = alleSaetze().filter((x) => st.saetze[x.id] && !istAus(x.id)); // ausgeschaltete Sätze (imgame.js) überspringen
    if (!liste.length) { ui.hinweis('Noch keine Aufnahmen.'); return; }
    const satz = liste[aufnahmeNr++ % liste.length];
    ui.hinweis(`${aufnahmeNr}/${liste.length} · ${satz.id}: ${satz.text}`, 6000);
    await stimmeAbspielen(`stimme/${st.saetze[satz.id]}`);
  });

  ueberschrift('P11 Waldos Segway');
  // Segway steht geparkt vor dem Tor (wie nach Waldos Besuch), Spieler steigt direkt auf
  knopf('T142', 'Segway fahren (steht vor dem Tor, direkt aufsteigen)', () => {
    const W = window.__werkstatt, seg = W.segway, f = W.fz.segway;
    if (!f || seg.mitWaldo || seg.faehrtAllein) { ui.hinweis('Waldo ist gerade mit dem Segway unterwegs.'); return; }
    if (fahrten?.faehrt) fahrten.test.aussteigen();
    if (t.handVoll()) { ui.hinweis('Erst die Hand frei machen.'); return; }
    seg.setze(-1.9, 6.4, Math.PI / 2); seg.sichtbar(true);
    fahrten.test.einsteigen(f);
  });

  ueberschrift('Orte (hinspringen)');
  // Paket E2a: direkt hinter die Werkstatt (vor die Hintertür, Blick auf Schrottplatz und Carport)
  const springen = (pos, blick) => () => { if (steuerung) steuerung.setze([pos[0], kamera.position.y, pos[1]], [blick[0], 1.2, blick[1]]); };
  const nichtBeimFahren = () => (fahrten?.faehrt ? 'Erst aussteigen (E)' : null);
  knopf('T94', 'Platz hinten: vor die Hintertür', springen([-2.9, -5.3], [-3.0, -16.0]), { sperre: nichtBeimFahren });

  // Paket Sounds: alle Aufnahmen (assets/fx) zum Anhören, je Zeile Nummer, Name, Ladezustand
  ueberschrift('Sounds');
  let soundFeld = null;
  knopf('T146', 'Sound-Test: alle FX-Sounds anhören (an/aus)', async () => {
    if (soundFeld) { soundFeld.aus(); soundFeld = null; return; }
    const A = await import('./audio.js');
    A.audioStart();
    A.fxLaden(true);
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:99999;background:rgba(20,20,22,0.92);color:#fff;'
      + 'font:13px/1.3 system-ui,sans-serif;padding:8px 10px;border-radius:8px;max-height:80vh;overflow:auto;min-width:340px;';
    box.innerHTML = '<b>Sound-Test (assets/fx)</b><div style="opacity:.7;margin:2px 0 6px">Klick = von vorn abspielen, nochmal = stopp</div>';
    const liste = document.createElement('div'); box.appendChild(liste);
    for (const ev of ['pointerdown', 'keydown', 'click']) box.addEventListener(ev, (e) => e.stopPropagation());
    document.body.appendChild(box);
    let laeuft = null;
    const zeilen = Object.entries(A.FX_LISTE).map(([nr, name]) => {
      const b = document.createElement('button'); b.type = 'button';
      b.style.cssText = 'display:flex;gap:8px;width:100%;text-align:left;margin:2px 0;padding:4px 6px;border-radius:5px;border:1px solid #444;background:#2b2d31;color:#fff;cursor:pointer;font:inherit;';
      const zustand = document.createElement('span'); zustand.style.cssText = 'margin-left:auto;opacity:.7;';
      b.innerHTML = `<span style="font-family:monospace">${nr}</span><span>${name}</span>`; b.appendChild(zustand);
      b.addEventListener('click', () => {
        if (laeuft && laeuft.nr === nr) { laeuft.griff.stopp(); laeuft = null; return; }
        if (laeuft) laeuft.griff.stopp();
        const griff = A.fxEinmal(nr, 0.9);
        laeuft = griff ? { nr, griff } : null;
        if (griff) setTimeout(() => { if (laeuft?.griff === griff) laeuft = null; }, griff.dauer * 1000 + 100);
      });
      liste.appendChild(b);
      return { nr, zustand };
    });
    const takt = setInterval(() => {
      const st = A.fxZustand();
      for (const zl of zeilen) zl.zustand.textContent = { da: (laeuft?.nr === zl.nr ? 'spielt' : 'geladen'), laedt: 'lädt ...', fehlt: 'FEHLT / nicht abspielbar' }[st[zl.nr]] || '?';
    }, 300);
    soundFeld = { aus() { clearInterval(takt); if (laeuft) laeuft.griff.stopp(); box.remove(); } };
  }, { laeuft: () => !!soundFeld });

  // Korrekturen 1: Rechtsklick im Vollbild geht in Safari nicht (in Chromium nicht nachstellbar). Das Protokoll zeigt oben
  // im Bild, was der Browser bei Klicks, Rechtsklick, Maus fangen und Vollbild wirklich meldet.
  ueberschrift('Diagnose');
  let protokoll = null;
  knopf('T144', 'Maus-Protokoll an/aus (Rechtsklick, Maus fangen, Vollbild)', () => {
    if (protokoll) { protokoll.aus(); protokoll = null; return; }
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:99999;pointer-events:none;'
      + 'background:rgba(0,0,0,0.82);color:#fff;font:12px/1.35 monospace;padding:6px 10px;border-radius:6px;max-width:92vw;white-space:pre;';
    document.body.appendChild(box);
    const zeilen = [];
    const t0 = performance.now();
    const ziel = (e) => { const z = e.target; return z && z.id ? '#' + z.id : (z && z.tagName ? z.tagName.toLowerCase() : '?'); };
    const L = (txt) => { zeilen.push(((performance.now() - t0) / 1000).toFixed(2) + 's ' + txt); while (zeilen.length > 14) zeilen.shift(); box.textContent = zeilen.join('\n'); };
    const lauscher = [
      ['pointerdown', (e) => L(`pointerdown Taste=${e.button} Art=${e.pointerType} ctrl=${e.ctrlKey} auf ${ziel(e)}`)],
      ['mousedown', (e) => L(`mousedown Taste=${e.button} ctrl=${e.ctrlKey} auf ${ziel(e)}`)],
      ['contextmenu', (e) => setTimeout(() => L(`contextmenu auf ${ziel(e)} verhindert=${e.defaultPrevented}`), 0)],
      ['pointerlockchange', () => L('Maus gefangen: ' + (document.pointerLockElement ? 'JA (' + (document.pointerLockElement.id || document.pointerLockElement.tagName) + ')' : 'nein'))],
      ['pointerlockerror', () => L('FEHLER: Browser verweigert Maus fangen (pointerlockerror)')],
      ['fullscreenchange', () => L('Vollbild: ' + (document.fullscreenElement ? 'an' : 'aus'))],
      ['webkitfullscreenchange', () => L('Vollbild (webkit): ' + (document.webkitFullscreenElement ? 'an' : 'aus'))],
    ];
    for (const [n, f] of lauscher) document.addEventListener(n, f, true);
    // jede Anfrage „Maus fangen“ mitschreiben, samt Absage
    const orig = HTMLCanvasElement.prototype.requestPointerLock;
    HTMLCanvasElement.prototype.requestPointerLock = function (...a) {
      L('Anfrage: Maus fangen');
      try {
        const r = orig.apply(this, a);
        if (r && r.catch) r.catch((err) => L('Absage: ' + (err && (err.name + ' ' + err.message))));
        return r;
      } catch (err) { L('Absage (sofort): ' + (err && (err.name + ' ' + err.message))); throw err; }
    };
    L(navigator.userAgent.replace(/^Mozilla\/5\.0 /, ''));
    L('Vollbild: ' + (document.fullscreenElement || document.webkitFullscreenElement ? 'an' : 'aus') + ', Maus gefangen: ' + (document.pointerLockElement ? 'ja' : 'nein'));
    protokoll = { aus() { for (const [n, f] of lauscher) document.removeEventListener(n, f, true); HTMLCanvasElement.prototype.requestPointerLock = orig; box.remove(); } };
  }, { laeuft: () => !!protokoll });

  ueberschrift('Puls und Zeit');
  knopf('T56', 'Puls auf 60 (tiefenentspannt)', () => t.setzeWut(0));
  knopf('T57', 'Puls auf 96', () => t.setzeWut(30));
  knopf('T58', 'Puls auf 132', () => t.setzeWut(60));
  knopf('T59', 'Puls auf 168', () => t.setzeWut(90));
  knopf('T60', 'Zeit + 5 Minuten', () => t.zeitVor(300));
  knopf('T61', 'Zeit + 15 Minuten', () => t.zeitVor(900));

  status();
  setInterval(() => { if (!inhalt.classList.contains('versteckt')) status(); }, 500);

  el.querySelector('[data-k="zu"]').addEventListener('click', (e) => {
    e.stopPropagation();
    const zu = inhalt.classList.toggle('versteckt');
    e.target.textContent = zu ? 'aufklappen' : 'einklappen';
  });
}
