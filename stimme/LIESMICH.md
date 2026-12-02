# Dennis-Stimme

Ohne Aufnahmen spricht Dennis im Spiel mit einer Brummelstimme (nur Sprechblase).
Liegt zu einem Satz eine Aufnahme hier im Ordner, spielt das Spiel sie ab und der
gezeichnete Mund bewegt sich dazu. Echte Video-Clips (Ordner `clips/`) haben Vorrang.

## Ablauf

1. `node tools/stimme.mjs liste` schreibt alle Sätze nach `SAETZE.md` und `saetze.csv`
   (Dateiname = ID des Satzes, z. B. `fehler.brille.1.mp3`).
2. Für jeden Satz eine MP3 mit genau diesem Namen hier ablegen
   (echte Aufnahmen von Dennis oder mit seinem Einverständnis erzeugte KI-Stimme).
3. `node tools/stimme.mjs eintragen` trägt alle vorhandenen Dateien in `stimme.json` ein.

Fehlt zu einem Satz die Datei, bleibt es dort bei der Brummelstimme.
Die Texte selbst stehen in `js/texte.js`. Beim Umformulieren die Schlüssel beibehalten,
sonst passt die Aufnahme nicht mehr.

## Aufnahmen der Jungs einpflegen (Paket 12, 2.12.2026)

Die Aufnahmen heißen wie in Joels Excel (`dennis13.mp3`, `jonny5.m4a` …). `zuordnung.csv` übersetzt den
Kurznamen in die Satz-ID. Jede Datei wird umgewandelt und als `stimme/<satz-id>.mp3` abgelegt:

    ffmpeg -i dennis13.mp3 -af "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.1,areverse,loudnorm=I=-16:TP=-1.5:LRA=11" -ac 1 -ar 24000 -c:a libmp3lame -b:a 48k stimme/<satz-id>.mp3

(Mono, 24 kHz, 48 kbit/s, Stille vorn/hinten weg, Lautstärke angeglichen; etwa 6 kB pro Sekunde.)
Danach `node tools/stimme.mjs eintragen`. Die vier älteren Original-Schnipsel von Dennis
(`baustellenfeeling`, `tomate`, `hand.handy`, `hand.handyNochmal`) bleiben, die neuen Aufnahmen dafür
(dennis166, dennis167, dennis29, dennis33) sind nicht eingebaut. Die Jungs und Joel sind einverstanden,
dass ihre Aufnahmen im öffentlichen Repo liegen.

## Wichtig

Stimmproben von Dennis (Rohaufnahmen zum Anlernen einer KI-Stimme) gehören **nicht** in
dieses Repository: Es ist öffentlich, und mit den Proben könnte jeder seine Stimme nachmachen.
