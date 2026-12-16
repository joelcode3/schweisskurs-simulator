# Excel-Abgleich

Werkzeug für den regelmäßigen Abgleich der Planungs-Excel (hhl-planung-NN-PRxx.xlsx) mit dem Spiel.
Es liest den Ist-Zustand aus dem Code. Die Excel selbst kommt nie ins Repo (öffentlich), die Ausgaben auch nicht:
immer einen Ordner außerhalb des Repos angeben (z. B. das Scratchpad).

Nur Node (ab 18) nötig, keine Zusatzpakete. Für Schritt 3 Playwright mit Chromium (in der Cloud-Umgebung vorinstalliert).

## 1) Auslesen

```
node tools/excel_abgleich/auslesen.mjs <ausgabeordner>
node tools/excel_abgleich/auslesen.mjs <ausgabeordner> --wurzel <anderer-checkout>   # z. B. alter Stand per git worktree
```

Schreibt `<ausgabeordner>/stand-<commit>.json` und zeigt die Zähler. Dauert unter einer Sekunde.
Bereiche im JSON:

| Schlüssel | Inhalt |
|---|---|
| `saetze` | alle Sätze aus js/texte.js: id (Schlüssel), figur, text, kurzname/nummer (stimme/zuordnung.csv), aufnahme (stimme/stimme.json), imGame (false = in js/imgame.js ausgeschaltet) |
| `zuordnungOhneSatz`, `aufnahmeOhneSatz` | Prüfung: Zeilen in zuordnung.csv bzw. Aufnahmen ohne Satz im Code |
| `hinweise` | ui.hinweis, ui.fahrHilfe, ui.pauseZeigen mit Ort (Datei:Zeile), Funktion, Text-Varianten, Rohausdruck; Testmenü-Hinweise mit `testmenue: true` |
| `minispiele` | Titel/Anleitung (spielRahmen und *Spiel({titel, text})), meld, sagen, schaden, fehlerDazu, Beschriftungen (fillText, textMitte, textContent), Knöpfe, Text-Tabellen (z. B. tipp) |
| `hover` | merke(…) und userData.interaktiv = { id, name } in allen Dateien, Namen der Platzhalter-Kumpels |
| `menue` | `kopf`: return [Titel, Info, …] in menueFuer / menue(…); `eintrag`: A('Text', 'symbol'); `objekt` = zugehörige id |
| `aufgaben` | Ofen-Zettel, OFEN_SCHRITTE, Nebenaufgaben mit Icon, erledigt-Texte, Wo-Hinweise (AUFGABE_WO), Fristen in Sekunden, *_FRIST-Konstanten |
| `testmenue` | knopf('Tnn', …) mit Gruppe (ueberschrift) |
| `wut` | FEHLER-Tabelle (name, wut, stufe, clip), wutPlus- und aerger-Stellen, direkte z.wut-Änderungen |
| `noten` | Teile der Notenformel, Schwellen (Punkte -> Note), Code-Zeilen aus note() |
| `medien` | Clips aus clips/clips.json, leere Kategorien, lose Clips/Stimmen, direkt im Code benutzte Dateien, fehlende Dateien |

### Wie Texte aufgelöst werden
- `'a' + b` wird zu `a{b}`: Unbekanntes steht als `{…}` Platzhalter mit dem Rohausdruck.
- `x ? 'a' : 'b'` und Template-Strings mit Ternären werden zu allen Varianten (höchstens 40 je Stelle).
- `a || 'b'` ergibt beide Varianten, `a && 'b'` nur `b`.
- Konstanten werden eingesetzt: Texte (`const X = '…'`), GROSS geschriebene Zahlen (`TORBEN_FRIST`) und
  Text-Tabellen (`AUFGABE_WO[id]` ergibt alle Werte). GROSS geschriebene Konstanten gelten auch dateiübergreifend (z. B. LADER_HILFE).

### Was die Auslese NICHT erkennt
- Texte, die erst zur Laufzeit entstehen: `sag(DENNIS.x)` (zufälliger Satz aus einer Liste) steht als `{sag(DENNIS.x)}` da,
  die Sätze selbst stehen in `saetze`. Ebenso Namen aus Variablen (`{name}`, `{hand.item.cfg.name}`, `{k.name}`).
- Zahlen in Variablen bleiben Platzhalter (z. B. `{n} Tassen`).
- Texte in Funktionen mit anderen Namen als oben (z. B. eigene Hilfsfunktionen, die intern ui.hinweis aufrufen) werden nur an der
  inneren Stelle gefunden, mit dem Parameter als Platzhalter.
- Der Objekt-Bezug bei Menüs (`objekt`) ist eine Schätzung: das letzte `id === '…'` / `case '…':` davor in derselben Menü-Funktion.
- `noten` liest die Formel als Text, rechnet sie nicht nach.
- Lose Dateien: „direkt im Code“ heißt nur, dass der Dateiname irgendwo im Code vorkommt.

## 2) Vergleichen

```
node tools/excel_abgleich/vergleichen.mjs <alt.json> <neu.json> [--voll]
```

Gibt nur die Unterschiede aus, je Bereich: `neu`, `geändert`, `entfernt`. Zeilennummern dürfen wandern, ohne dass etwas als
geändert gilt. Ein geänderter Text ohne feste ID (Hinweise, Minispiele, Menüs) wird als „geändert“ gezeigt, wenn alt und neu in
derselben Datei, Art und Funktion stehen, sonst als entfernt + neu. Ohne `--voll` höchstens 40 Zeilen je Bereich.

Typischer Ablauf beim Abgleich (etwa jeden 3. PR):
```
git worktree add /tmp/alt <commit-vom-letzten-abgleich>
node tools/excel_abgleich/auslesen.mjs <ordner> --wurzel /tmp/alt
node tools/excel_abgleich/auslesen.mjs <ordner>
node tools/excel_abgleich/vergleichen.mjs <ordner>/stand-<alt>.json <ordner>/stand-<neu>.json
git worktree remove /tmp/alt
```

## 3) Hover-Namen im Browser prüfen

```
node tools/excel_abgleich/hover_browser.cjs <ausgabeordner> [stand.json]
```

Startet einen eigenen kleinen Webserver auf dem Projektordner, startet das Spiel in Chromium, sammelt alle Objekte mit
`userData.interaktiv` (beim Start und nach 20 Sekunden) und schreibt `hover-browser.json`. Mit `stand.json` zeigt es zusätzlich:
Namen im Spiel, die die Code-Auslese nicht hat, und umgekehrt. Dauert etwa eine Minute.
Grenze: Dinge, die erst bei Ereignissen entstehen (Mettenden, Müll, Eier, Sieb …), sind beim Start noch nicht da und erscheinen
deshalb nur in der Liste „in der Code-Auslese, aber beim Start nicht im Spiel“.
