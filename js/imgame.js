// Sätze, die im Spiel NICHT vorkommen (Sheet „Sätze“, Spalte „Im Game (ja/nein)“ = nein).
// Erzeugt mit: node tools/imgame.mjs <liste>  (nicht von Hand pflegen, immer die volle Nein-Liste übergeben)
// Die Sätze bleiben in texte.js stehen (Schlüssel und Nummern ändern sich nie), werden aber nie gewählt, nie gezeigt
// und nie abgespielt. Ist dadurch eine ganze Situation leer, bleibt sie stumm.
export const AUS = [
  'benz.1', // dennis2: Guck da nicht hin. Mein Benz. Mein armer Benz.
  'benz.2', // dennis3: Die Platte lag auf der Turnmatte. Wegen der Eicheln! Und dann kommt de
  'kloZurueck.2', // dennis8: So. Erleichtert. Wo waren wir?
  'feuer.sauer.2', // dennis14: Muss ich hier alles selber löschen?! Das nächste Mal machst du das!
  'feuer.sauer.3', // dennis15: Super. Jetzt riecht die ganze Werkstatt verkohlt. Aufpassen!
  'feuer.duHastIhn.2', // dennis18: Worauf wartest du? Draufhalten!
  'feuer.rufJohnny.2', // dennis21: Johnny! Deine Kippe! Der Mülleimer brennt!
  'besenInDerHand.3', // dennis28: Na? Willst du mit dem Besen tanzen oder fegen?
  'hand.handyWerfen.3', // dennis32: Haha, Handy kaputt. Endlich wird gearbeitet.
  'hand.figur.3', // dennis36: Die Skulptur bleibt, wo sie ist! Hände weg!
  'hand.figurWerfen.2', // dennis39: Wer wirft denn bitte eine Skulptur?! Das ist Kunst!
  'hand.flexAufDennis.1', // dennis51: Zeig nicht mit der laufenden Flex auf mich!
  'hand.flexAufDennis.2', // dennis52: Flex weg von mir! Sofort!
  'hand.loeschen.1', // dennis54: Gut reagiert! Genau so.
  'hand.loeschen.3', // dennis56: Schnell reagiert. So muss das.
  'hand.loescherSpielen.1', // dennis57: Der Feuerlöscher ist kein Spielzeug! Den muss ich jetzt neu befüllen l
  'wurf.kaffee.1', // dennis60: Mein KAFFEE! Wirfst du jetzt mit Kaffee?!
  'wurf.werkzeug.3', // dennis64: Das ist Werkzeug, kein Wurfgeschoss!
  'wurf.edding.2', // dennis66: Der Edding ist zum Anzeichnen da, nicht zum Werfen!
  'wurf.notizen.3', // dennis73: Nicht meine Notizen! Wo soll ich mir denn sonst Lydia aufschreiben?!
  'wurf.besen.2', // dennis75: Besen werfen? Das ist hier kein Hexentreffen!
  'wurf.loescher.2', // dennis77: Der Löscher fliegt nicht! Der rettet hier Leben!
  'musikPause.1', // dennis78: Ey! Ich mach Pause! Mach die Mucke aus!
  'schlauch.nass.3', // dennis83: Ich hab schon geduscht, danke!
  'schlauch.rumspritzen.3', // dennis86: Jetzt ist alles nass. Super gemacht.
  'leck.ruf.1', // dennis87: Wasserrohrbruch! Am Waschplatz! Schnell, die Rohrzange!
  'leck.stinkig.3', // dennis94: Nächstes Mal holst du die Rohrzange, klar?!
  'leck.gut.3', // dennis97: Rohr dicht. Du kannst ja doch was.
  'dreck.selbst.2', // dennis102: Ich fege jetzt. Und das merk ich mir!
  'dreck.selbst.3', // dennis103: Super. Der Chef fegt. Wie immer.
  'hula.gebrochen.2', // dennis105: Das gibt’s nicht! Neuer Rekord?! Nochmal, ich will das sehen!
  'hula.gebrochen.3', // dennis106: Mehr als ich?! ... Ich war heute nicht in Form.
  'hula.schwach.3', // dennis112: Hüfte locker lassen! So wird das nix.
  'geweckt.2', // dennis114: Ey! Ich hab gerade so schön geträumt!
  'fehler.brille.2', // dennis117: Wo ist deine Brille? Ein Funke im Auge und du kannst Feierabend machen
  'fehler.handschuhe.1', // dennis118: Handschuhe! Die Dinger liegen da nicht zur Deko.
  'fehler.gasflasche.1', // dennis121: STOPP! STOPP! STOPP! Die Flasche ist nicht gespült! Da ist noch Gas dr
  'fehler.helm.2', // dennis124: HALT! Helm! Verblitzte Augen sind kein Spaß, das tut tagelang weh!
  'fehler.masse.1', // dennis125: Da passiert nix? Logisch. Ohne Masse kein Lichtbogen. Klemme dran!
  'fehler.stromNiedrig.1', // dennis128: Viel zu wenig Strom! Damit klebt die Elektrode doch dauernd fest. Dreh
  'fehler.schnitt.2', // dennis132: Gerade heißt gerade. Nicht so ungefähr.
  'fehler.ventilDrinnen.2', // dennis137: HALT! Nicht hier drin aufdrehen! Hier wird geschweißt, Mensch! Die Fla
  'fehler.ventilSchnell.1', // dennis138: Langsam mit dem Ventil! Wenn da noch Druck drauf ist, fliegt dir das u
  'fehler.lacknasen.1', // dennis142: Lacknasen! Nicht so lange auf eine Stelle halten, gleichmäßig!
  'fehler.kiwi.1', // dennis147: MEINE KIWIS! Die sind abgezählt! Finger weg!
  'fehler.nerven.1', // dennis150: Guck auf deinen Zettel! Ich sag das nicht nochmal.
  'fehler.nerven.2', // dennis151: Schon wieder du? Steht alles auf dem Zettel.
  'kaffee.nochmal.2', // dennis156: Noch ein Kaffee? Du willst mich wohl einschleimen.
  'kaffee.nichtsInDerHand', // dennis160: Und wo ist der Kaffee?
  'kaffee.weg.2', // dennis162: Schade um den guten Kaffee.
  'kiwi.leer', // dennis165: Alle weg?! Das waren meine Kiwis für die ganze Woche!
  'licht.1', // dennis168: Hallo?! Wer hat das Licht ausgemacht? Ich seh nix!
  'huefte.start.2', // dennis172: Uff, die Hüfte! Hinten links schon wieder ...
  'huefte.start.3', // dennis173: Autsch! Hüfte! Ich muss mal kurz auf den Boden ...
  'huefte.jammern.2', // dennis175: Hallo?! Ich lieg hier immer noch!
  'huefte.jammern.4', // dennis177: Das ist das Wetter. Immer hinten links. Hilf mir mal!
  'huefte.danke.1', // dennis178: Danke dir! Ohne dich läg ich da noch. Und erzähl das keinem.
  'fegen.3', // dennis183: Geht doch. Besen ist dein Freund.
  'lobAnzeichnen.1', // dennis189: Sauber angezeichnet. So wird das was.
  'lobLack.2', // dennis192: Mattschwarz und sauber. Schick!
  'tipp.ventil', // dennis196: Erst mal raus mit der Flasche! Restgas wird DRAUSSEN abgelassen, nicht
  'tipp.ventilDraussen', // dennis197: Gut, draußen. Jetzt Ventil aufdrehen und das Restgas ablassen. Langsam
  'tipp.zurueckWasch', // dennis198: Restgas ist raus. Jetzt die Flasche zurück zum Waschplatz und mit Wass
  'tipp.spuelen', // dennis199: Jetzt die Flasche mit Wasser spülen. Schlauch hängt an der Wand. Ohne 
  'tipp.werkbank', // dennis200: Flasche rüber auf die Werkbank.
  'tipp.anzeichnen', // dennis201: Mit dem blauen Edding die Tür anzeichnen. Liegt auf der Werkbank.
  'tipp.schneiden', // dennis202: Jetzt mit der Flex die Tür ausschneiden. Sauber auf der Linie!
  'tipp.schneidenAusruestung', // dennis203: Tür ausschneiden. Aber vorher Brille und Handschuhe aus dem Regal, kla
  'tipp.schweissplatz', // dennis204: Ab zum Schweißplatz mit dem Ding.
  'tipp.strom', // dennis205: Schweißgerät einstellen. 2,5er Elektrode, also so 70 bis 100 Ampere.
  'tipp.schweissenMasseHelm', // dennis206: Jetzt wird geschweißt. Aber erst: Masse dran und Helm auf!
  'tipp.schweissenMasse', // dennis207: Jetzt wird geschweißt. Aber erst: Masse dran!
  'tipp.schweissenHelm', // dennis208: Jetzt wird geschweißt. Aber erst: Helm auf!
  'tipp.schweissen', // dennis209: Scharniere, Beine und Rohr anschweißen. Ruhige Hand!
  'tipp.schlacke', // dennis210: Schlacke abklopfen. Hammer liegt auf dem Tisch. Brille auf!
  'tipp.lackieren', // dennis211: Jetzt noch schwarz lackieren. Ofenlack, nicht irgendwas!
  'tipp.lackierenMaske', // dennis212: Jetzt lackieren. Aber vorher die Atemmaske aus dem Regal auf! Die Dämp
  'tipp.fertig', // dennis213: Fertig? Dann gib her, ich guck mir das an.
  'nichtFertig.3', // dennis216: Nee nee. Erst alles anschweißen, dann reden wir.
  'waesche.sieb.1', // dennis224: Halt! Erst das Flusensieb sauber machen! Sonst fängt der Trockner Feue
  'waesche.dankeHalb.1', // dennis228: Danke. Auch wenn mein Hoodie jetzt kneift.
  'stromwuerfel.2', // dennis230: AU! Schon wieder dieser Würfel! Wer hat den so tief gehängt?!
  'stromwuerfel.4', // dennis232: Wer hängt denn Steckdosen auf Kopfhöhe?! Ehrlich!
  'creme.danke.2', // dennis234: Locken-Notfall gelöst. Danke! Jetzt bin ich gleich viel entspannter.
  'creme.schonDrin.2', // dennis237: Nee, lass mal, zu viel Creme ist auch nicht gut für die Locken.
  'eingeschissen.2', // dennis242: Was machst du im Bad?! Ich muss DRINGEND ... ach du Scheiße. Wortwörtl
  'eingeschissen.3', // dennis243: Ich hab doch gesagt, ich muss! Jetzt ist es passiert! Die ganze Hose!
  'leiter.4', // dennis249: Wer braucht denn eine Leiter für einen Camper, den es gar nicht mehr g
  'waldoBesuch.3', // dennis252: Waldo! Kein Besuch während dem Kurs, das hab ich hundertmal gesagt!
  'waldoMecker.3', // dennis255: Wenn du schon da bist, Waldo, dann fass wenigstens nix an.
  'waldoDanke.1', // dennis257: Danke. Endlich Ruhe hier.
  'pumpeWo.1', // dennis259: Was?! Der Tank ist SCHON WIEDER voll?! Wo ist die Pumpe?! Such mit!
  'pumpeGefunden.1', // dennis261: Hinterm Kompressor! Da hab ich sie zuletzt hingestellt!
  'pumpeWeg.1', // dennis263: Immer dieser Tank. Jede Woche das Gleiche.
  'sofaStreit2.3', // dennis270: Ich schlaf gleich im Stehen, Waldo! Mach Platz!
  'sofaDanke.2', // dennis272: Na also. Geht doch. Danke dir.
  'pumpeIstDa.2', // dennis276: Boah, wie das stinkt! Das Ding ist ja voll Gülle!
  'pumpeMecker.2', // dennis278: Mach mal einer die Pumpe sauber und räum sie weg. Ich riech das bis hi
  'pumpeSelbst.2', // dennis280: Bäh! Ich wasch die jetzt selbst ab. Danke für nix.
  'waldoKruemel.2', // dennis286: Waldo, isst du schon wieder? Wir haben grad erst Mittag gemacht!
  'jonnyQuatschen.1', // dennis298: Nicht quatschen, arbeiten! Jonny, lass den in Ruhe!
  'jonnyQuatschen.2', // dennis299: Du bist hier zum Schweißen, nicht zum Labern!
  'telefon.1.4', // dennis307: Und jetzt? Neue Haube kostet ein Vermögen, gebraucht findest du keine 
  'telefon.1.5', // dennis308: Nee, ausbeulen geht da nicht mehr. ... Ja. Ich meld mich. Tschüss.
  'telefon.3.4', // dennis317: Und bitte nicht verzundert. Und bitte nicht aus dem hinteren Regal, di
  'telefon.3.5', // dennis318: Wann kommt das? ... Vormittags. Aber nicht vor neun und nicht nach hal
  'bitsatzLob.1', // dennis319: Hast du etwa den Bitsatz sortiert? Ohne dass ich was sagen musste? Res
  'nichtMeineBranche.1', // dennis321: Nicht meine Branche.
  'akkuLob.1', // dennis327: Du hast den Akkuschrauber wieder hingekriegt? Na guck mal an. Dann ist
  'tassenMecker.3', // dennis331: Ich hab gleich keine Tasse mehr, weil alle hier rumstehen!
  'tassenSelbst.2', // dennis333: Na toll. Tassen-Dienst. Ich mach das ja gern. NICHT.
  'husten.2', // dennis339: *HUST HUST HUST* Muss das HIER drinnen sein?!
  'jonnyRaucht.2', // dennis344: Jonny, mach die Kippe aus! Hier steht Gas rum!
  'traeger.3', // dennis348: Die Träger lässt du liegen. Das ist Torbens Job, nicht deiner!
  'verstopft.selbst.2', // dennis354: Keiner hilft mir. Dann pömpel ich eben selber.
  'ofenBringen.1', // dennis357: Schön! Dann bring ihn mal her, ich will ihn in die Hand nehmen.
  'ofenBringen.2', // dennis358: Na dann her damit! Hochheben und zu mir bringen.
  'ofenBringen.3', // dennis359: Bring ihn rüber, dann gucken wir.
  'nichtLackiert.3', // dennis362: Lackieren fehlt noch. Ofenlack, mattschwarz!
  'fahrenSpieler.1', // dennis367: Bist du lebensmüde?! Runter von der Karre!
  'torbenDa.2', // dennis376: Oh nein. Torben ist da. Versteckt die Fahrzeugschlüssel.
  'grillDanke.2', // dennis383: Grill steht wieder? Gut. Torben kriegt Grillverbot.
  'gaehnen.2', // dennis389: *gähn* ... Die Nacht war zu kurz. Danke, Wind.
  'kaffeeMuede.1', // dennis391: Genau DAS hab ich jetzt gebraucht. Du bist ein Schatz.
  'kaffeeMuede.2', // dennis392: Kaffee, genau als ich wegpenne. Du hast es verstanden!
  'huefteVorzeichen.1', // dennis393: Aua ... die Hüfte zwickt schon wieder. Hinten links.
  'huefteVermieden.1', // dennis395: Gut, dass du fragst. Die zwickt schon den ganzen Morgen. Ich mach mal 
  'huefteVermieden.2', // dennis396: Ja, die Hüfte. Danke der Nachfrage. Ich setz mich gleich mal anders hi
  'nett.huefte.1', // dennis401: Die Hüfte? Geht so. Hinten links, wie immer. Nett, dass du fragst.
  'nett.huefte.2', // dennis402: Der Orthopäde sagt, ich soll mich mehr bewegen. Ich sag: Ich schweiß d
  'nett.huefte.3', // dennis403: Heute geht es eigentlich. Nur wenn ich mich bücke. Und wenn ich stehe.
  'nett.zuhoeren.1', // dennis404: Der W123, das ist ein Auto. Den fährst du, bis du umfällst. Wenn keine
  'nett.zuhoeren.2', // dennis405: Früher hab ich auf der Werft geschweißt. Dagegen ist das hier Kinderge
  'nett.zuhoeren.3', // dennis406: Das Feine-Sahne-Konzert damals, ey. Ich war drei Tage heiser.
  'nett.zuhoeren.4', // dennis407: Eigentlich wollte ich nur einen Ofen für den Wohnwagen. Jetzt bauen hi
  'nett.lydia.1', // dennis408: Lydia? Die ist super. Die hält mich aus. Das muss man erst mal schaffe
  'nett.lydia.2', // dennis409: Lydia sagt, ich soll weniger fluchen. Ich sag: Ich fluche nicht, ich e
  'nett.lydia.3', // dennis410: Lydia will, dass ich den Benz verkaufe. Niemals. NIEMALS.
  'nettGestresst.3', // dennis413: Kann jetzt nicht!
  'nettGestresst.4', // dennis414: Nicht jetzt! Mach lieber deine Arbeit!
  'nettNerven.2', // dennis417: Hab ich dir doch gerade erst erzählt. Hörst du nicht zu?
  'nettNerven.3', // dennis418: Du laberst mir ein Ohr ab. Ran an die Flasche!
  'waesche.holen.2', // dennis420: Warte, ich hol dir die Tasche vom Trockner. Da kommst du eh nicht ran.
  'waesche.selbstHolen.1', // dennis421: Finger weg, die hol ich selber runter! Frag mich einfach.
  'peitsche.flucht.2', // dennis435: Oh jaaa! Äh, ich meine: Neiiin! Hahaha!
  'peitsche.flucht.3', // dennis436: Ich war ein böser Junge! Hihi!
  'peitsche.quieken.2', // dennis438: Hihi! Nicht! Nicht!
  'peitsche.lacht.2', // dennis440: Haha, der Tag wird doch noch gut. Weiter jetzt!
  'peitsche.zuViel.2', // dennis442: Ey! Zweimal war lustig. Jetzt ist Schluss!
  'peitsche.sauer.1', // dennis443: Leg die Gerte zurück in den Kofferraum. SOFORT.
  'kettenhemd.2', // dennis446: Das Kettenhemd geht dich gar nix an. Das ist für den Fetisch-Abend.
  'jeepHoch.2', // dennis448: Der Jeep ist doch keine Palette! Runter damit!
  'tonnenUm.2', // dennis450: Ach du Scheiße, die Tonnen! Wer hat dir den Führerschein gegeben?!
  'tonnenDanke.2', // dennis452: Na also. Tonnen stehen, Müll ist drin. Geht doch.
  'tonnenSelbst.2', // dennis454: Tonnen aufstellen, Müll aufsammeln. Mein Traumjob.
  'einkauf.eier.2', // dennis458: Oh, frische Eier! Hast du angeschrieben? Gut so.
  'einkauf.mettenden.2', // dennis460: Für mich? Mettenden? Ich könnt dich knutschen. Mach ich aber nicht.
  'musikMachIchAus.2', // dennis462: Gib her, ich mach das selber aus.
  'leiterKnall.1', // dennis465: Was knallt hier so?! Meine Wand! Mach das doch vernünftig!
  'wurf.tasse.1', // dennis467: Eine Tasse ist kein Wurfgeschoss! Die ist zum Trinken da!
  'spanngurt.boden.1', // dennis469: Wer schmeißt denn hier die Spanngurte auf den Boden?! Aufrollen, aber 
  'spanngurt.danke.2', // dennis472: Endlich mal einer, der Spanngurte richtig aufrollt. Danke!
  'spanngurt.selbst.1', // dennis474: Muss ich die Spanngurte jetzt auch noch selbst aufrollen?! Unglaublich
  'paletten.danke.2', // dennis477: Noch eine Palette auf dem Stapel. So sieht ein Hof aus!
  'einkauf.kaese.2', // dennis480: Ein Stück Käse? Aus Peters Kühlschrank? Du bist mein Held.
  'einkauf.wurst.1', // dennis481: Eine einzelne Mettwurst? Vom Boden? Na gut, zehn Sekunden Regel gilt n
  'flaschenSelbst.2', // dennis486: Flaschen, Flaschen, überall Flaschen. Dann mach ich das eben selbst. S
  'spanngurt.geworfen.1', // dennis487: Hast du die Gurte gerade WIEDER hingeschmissen?! Ich glaub es nicht!
  'verstopft.gespritzt.2', // dennis490: Danke. Aber die Spritzer an der Wand machst du auch weg!
  'traegerUnfall.panik.2', // dennis494: Was mach ich denn jetzt?! Erste Hilfe! ERSTE HILFE!
  'davidTisch.1', // dennis502: Am Wochenende sind Schweißkurse! Wie oft denn noch?!
  'davidTisch.2', // dennis503: Nein! Wochenende ist Kurs. Kauf dir einen Tisch!
  'pritsche.joel.1', // dennis505: Joel und seine Pritsche. Nimm den Weidemann, aber fahr bloß vorsichtig
  'pritsche.schaden.1', // dennis506: Was war das?! Das war die Ölwanne, oder?
  'pritsche.schaden.2', // dennis507: Vorsichtig! Das ist kein Bagger-Wettbewerb!
  'pritsche.schaden.3', // dennis508: Der Kühler! Jetzt ist auch noch der Kühler hin.
  'pritsche.geborgen.1', // dennis509: Steht wieder auf den Rädern. Gut gemacht.
  'pritsche.abgestellt.1', // dennis510: Da steht sie. Ordentlich. Respekt.
  'pritsche.alterSchlupf.1', // dennis513: Den alten? Steht doch dran: lebensgefährlich! Für die Pritsche hält de
  'metall.anstoss.2', // dennis521: Klong, klong, klong. Fahr doch nicht überall gegen!
  'metall.fertigNaja.1', // dennis526: Ist ja jetzt drin. Aber frag nicht, wie.
  'wurf.sonst.2', // dennis546: Was fliegt denn hier durch die Gegend?! Hier wird nichts geworfen!
  'kuehlschrankSelbst.2', // dennis549: Kühlschrank AUF?! Ich bin hier doch nicht der Hausmeister!
  'werkzeugLiegt.2', // dennis551: Wer lässt denn hier das Werkzeug rumliegen? Zurück an seinen Platz!
  'jonny.leiter.2', // jonny7: Welche Leiter? Ach DIE. Ja, irgendwann.
  'jonny.leiter.3', // jonny8: Der Camper ist weg, aber die Leiter ist noch gut. Die bleibt hier.
  'jonny.stoeren.2', // jonny20: Ey, hast du schon gehört, was Waldo gestern gemacht hat?
  'jonny.beleidigt.1', // jonny22: Pff. Dann eben nicht.
  'jonny.beleidigt.2', // jonny23: Okay, ich merk schon, du bist beschäftigt.
  'jonny.leiterNix.1', // jonny28: Na gut. Dann nächste Woche.
  'jonny.bierNochNicht.1', // jonny34: Nee, ich bin doch gerade erst gekommen. Später vielleicht.
  'jonny.bierNochNicht.2', // jonny35: Jetzt noch nicht. Erst mal ankommen.
  'jonny.zurueck.1', // jonny39: Bin wieder da. Hab ich was verpasst?
  'jonny.fahren.1', // jonny42: Ich dreh mal ne Runde mit dem Jeep.
  'jonny.angehoben.2', // jonny48: Wooah! Was soll das denn?!
  'jonny.leiterKnall.1', // jonny51: Uff! Hätte man auch leiser machen können.
  'jonny.leiterKnall.2', // jonny52: Ach du Scheiße. Ist sie noch ganz?
  'jonny.raeuberleiter.2', // jonny54: Fuß in meine Hände. Ich halt dich. Glaub ich.
  'jonny.raeuberFall.2', // jonny56: Wackelig, aber geschafft. Danke!
  'waldo.pumpeNicht.1', // waldo7: Hier ist sie nicht!
  'waldo.kruemel.1', // waldo17: Was? Wo? ... Ach, das spar ich mir für später.
  'waldo.kruemel.2', // waldo18: Das ist kein Krümel, das ist Vorrat.
  'waldo.kruemel.3', // waldo19: Lass mal, der Bart isst mit.
  'waldo.sofaNein2.1', // waldo30: Mann, du bist heute wieder empfindlich.
  'waldo.sofaNein2.2', // waldo31: Ich hab aber auch Mittag. Mampf.
  'waldo.sofaGeschlichtet.1', // waldo32: Na gut, für dich. Ich geh ja schon.
  'waldo.sofaRaus.1', // waldo34: Ist ja gut! Nicht am Bart!
  'waldo.spueldienst.2', // waldo39: Ich? Schon wieder? ... Na gut.
  'waldo.angehoben.2', // waldo41: Ey, mein Handy! Fast runtergefallen!
  'torben.tschuess.2', // torben4: Tschö! Die Träger mach ich nächste Woche.
  'torben.quatschen.1', // torben5: Stahlträger? Ja, die mach ich. Bald.
  'torben.schonEntdrosselt.2', // torben11: Mehr geht nicht. Der ist schon entdrosselt.
  'torben.fahren.2', // torben16: Mal gucken, was der Jeep heute schafft.
  'torben.fahren.3', // torben17: Ich stell mal den Hoflader um.
  'torben.angehoben.2', // torben19: Okay, okay, das ist sogar für mich zu viel.
  'torben.verband.1', // torben24: Der Verband bleibt jetzt dran. Ehrenzeichen.
  'torben.wut.4', // torben28: Immer ich! Immer ich!
  'torben.wut.5', // torben29: Verdammte Kacke, das gibt es doch nicht!
  'torben.mettende.frage.1', // torben32: Mettenden! Gib mir zwei!
  'torben.mettende.gut.1', // torben33: Läuft! Danke!
  'torben.mettende.verkohlt.1', // torben34: Krosser geht nicht, ich nehm sie trotzdem.
  'torben.mettende.roh.1', // torben35: Ich ess alles. Auch roh.
  'torben.mettende.keine.1', // torben36: Was, schon alle?!
  'kumpel.hallo.1', // kumpel1: Moin! Ich hol mir nur kurz nen Kaffee.
  'kumpel.hallo.2', // kumpel2: Na? Alles klar hier?
  'kumpel.quatschen.1', // kumpel3: Läuft bei dir? Sieht gut aus.
  'kumpel.quatschen.2', // kumpel4: Ich bin nur kurz hier, Kaffee holen.
  'kumpel.quatschen.3', // kumpel5: Dennis guckt schon wieder so. Ich sag nix.
  'kumpel.spueldienst.1', // kumpel6: Ja, ja, ich mach ja schon. Gib her.
  'kumpel.spueldienst.2', // kumpel7: Oh Mann. Okay, ich nehm die mit in die Küche.
  'kumpel.mettende.frage.1', // kumpel8: Grillst du? Kann ich eine haben?
  'kumpel.mettende.gut.1', // kumpel9: Danke, ist richtig gut!
  'kumpel.mettende.verkohlt.1', // kumpel10: Bisschen dunkel, aber geht.
  'kumpel.mettende.roh.1', // kumpel11: Noch roh. Ich warte lieber.
  'kumpel.mettende.keine.1', // kumpel12: Alle weg? Schade.
  'david.gassi.2', // david6: Coco! Komm, wir gehen raus.
  'david.zange.2', // david9: Wem gehört die Rohrzange? Egal.
  'david.zangeZurueck.1', // david10: So, hängt wieder.
  'david.tisch.1', // david14: Dennis, kann ich mir am Wochenende ein Tischgestell schweißen? Dauert 
  'joel.fahrt.1', // joel5: Nicht so schnell! Ich fall hier gleich runter!
  'joel.fahrt.2', // joel6: Uiii, das ist besser als Kirmes.
  'jonas.nachfrage.1', // jonas5: Und, hast du den Stahl schon geholt?
  'jonas.auge.1', // jonas10: Frag nicht. Funke ins Auge. Die Brille lag daneben.
];
