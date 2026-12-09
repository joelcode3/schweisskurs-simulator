# Sound-Aufnahmen (FX)

Dateiname = vierstellige Nummer aus dem Reiter „Sounds“ im Sheet (nur lesen, nichts umbenennen), z. B. `0030.m4a`.
Die Liste der Nummern steht in `js/audio.js` (`FX_LISTE`). Neue Nummer: dort eintragen und an der passenden Stelle einbauen.

- Liegt eine Datei vor und lässt sie sich laden, hat sie Vorrang. Sonst bleibt das live erzeugte Geräusch (wo es eins gibt).
- Dauergeräusche laufen in Schleife nur so lange wie nötig, steigen an einer zufälligen Stelle ein und fangen am Ende von
  vorn an. Dateien werden nicht zugeschnitten.
- Anhören: Testmenü (`?test`) T146 „Sound-Test“.
- Neue ZIP: Dateien vergleichen (neu / ersetzt / unverändert), gelöschte nicht automatisch entfernen.

| Nr | Sound | Wo |
|----|-------|----|
| 0020 | Bier aufmachen | Bier öffnen (bierAuf) |
| 0021 | Gertenklatsch | Gerte (gertenKlatsch) |
| 0030 | Feuer knistert | Mülleimer-Feuer, solange es brennt |
| 0031 | Löscher-Pulver | Feuerlöscher sprühen (Spieler und Dennis) |
| 0032 | Rohrbruch spritzt | Leck-Ereignis, solange es spritzt; Minispiel Rohr abdichten |
| 0033 | Grill brutzelt | Grill-Minispiel und Feuerschale auf dem Hof, solange Würste auf dem heißen Rost liegen |
| 0035 | Bier zischt auf Glut | noch keine Stelle im Spiel (nur T146) |
| 0036 | Schritte auf Kies | zu Fuß draußen |
| 0037 | Schritte Werkstatt | zu Fuß drinnen (Werkstatt, Bad) |
| 0040 | Akkuschrauber | Minispiel Akkuschrauber, Probelauf am Ende |
| 0041 | Kühlschrank öffnen | Werkstatt-Kühlschrank (Jonny, Reinschauen), Peters Kühlschrank |
| 0045 | Hoflader-Hydraulik | Weidemann, solange die Gabel sich bewegt |
| 0047 | Segway surrt | Segway selbst fahren, solange es rollt |
| 0049 | Pömpel gluckert | Pömpel-Minispiel: je Hub ein Stück, beim Ablaufen in Schleife |
| 0060 | Bremsenreiniger sprühen | Grill-Minispiel, solange gesprüht wird |
| 0061 | Stichflamme | Grill-Minispiel beim Zünden, Lautstärke nach Stärke (Datei am 8.12. ersetzt) |
| 0063 | Explosion | Grill-Minispiel: 2 s nach dem Zünden, nur bei Stichflamme und Feuerball (nicht beim Puff) |
| 0002 | Hühner gackern | Hühnermobil auf dem Hof: Schleife, lauter je näher (bis ca. 40 m), mit Richtung; ersetzt das live erzeugte Gackern |
| 0003 | Kühe muhen | Weide bei Peter: in unregelmäßigen Abständen (9–23 s) ein Stück, nur in der Nähe (bis ca. 35 m) |
| 0008 | Flex | Minispiel Schneiden: solange geschnitten wird, Lautstärke folgt dem Druck/Tempo |
| 0053 | Motorhaube polieren | Minispiel Motorhaube, Schritt 4 (Lappen): solange gerieben wird |
| 0055 | Licht ausschalten | Lichtschalter in der Werkstatt, bei jedem Klick (an und aus) |
| 0062 | Gasflasche entlüften | Minispiel Restgas ablassen (Ventil): solange Gas rauszischt, leiser mit sinkendem Druck |
