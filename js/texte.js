// Alles, was Dennis sagt. Reine Daten (auch von tools/saetze_export.mjs gelesen); einzige Abhängigkeit: imgame.js (Liste der
// im Spiel ausgeschalteten Sätze, siehe ganz unten).
import { AUS } from './imgame.js';
// Die Schlüssel sind die IDs für die Sprachaufnahmen in stimme/stimme.json – beim Umformulieren beibehalten.

export const DENNIS = {
  begruessung: 'Moin Schimanski! Heute baust du einen Ofen aus einer alten Gasflasche. Was zu tun ist, steht auf deinem Zettel. Halt dich an meine Regeln an der Wand, sonst werd ich sauer. Und bau keine Scheiße, ich seh das. Ich seh Alles!',
  benz: ['Guck da nicht hin. Mein Benz. Mein armer Benz.', 'Die Platte lag auf der Turnmatte. Wegen der Eicheln! Und dann kommt der Wind ...', 'Sag nichts. 4 Uhr nachts die scheiß Gehwegplatte... Ich hab mich fast eingeschissen!', 'Mein armer sexy... Weißt du, was ne neue Motorhaube kostet?!'],
  klo: 'Ooh der Kaffee drückt ich muss kurz weg. Solange wird NICHT gearbeitet. Keine Aufsicht, keine Arbeit!',
  kloZurueck: ['Ahh. Jetzt geht’s mir besser. Ich glaub ich hatte zu viel Hering!', 'So. Erleichtert. Wo waren wir?', 'Puh. Das war knapp. Ich muss unterhosen waschen.'],
  kloOhneAufsicht: 'Ohne Aufsicht wird nicht gearbeitet. Warte, bis Dennis vom Klo zurück ist.',
  feuer: {
    ruf: ['FEUER!! Im Mülleimer!! ALARM ALARM ALARM!', 'Das geht mir so auf den Sack!', 'FEUER! Guck doch mal, wo deine Funken hinfliegen! du vollidiot!'],
    sauer: ['Wenn sowas nochmal passiert dann kündige ich!', 'Muss ich hier alles selber löschen?! Das nächste Mal machst du das!', 'Super. Jetzt riecht die ganze Werkstatt verkohlt. Aufpassen!'],
    selbst: 'Doch nicht so dumm wie du aussiehst!',
    duHastIhn: ['Lösch das! sonst Backpfeifen', 'Worauf wartest du? Draufhalten!', 'Nicht gucken, löschen!'],
    rufJohnny: ['FEUER!! Johnny, hast du schon wieder deine Kippe in den Mülleimer geschnippt?!', 'Johnny! Deine Kippe! Der Mülleimer brennt!', 'Feuer! Das war wieder Johnny mit seinen Kippen überall! Kopf ab!'],
    sauerJohnny: ['Johnny! Geraucht wird DRAUSSEN! Und du stehst daneben und guckst zu, oder was?!', 'Johnny so eine Scheiße kann ich hier gar nicht gebrauchen verpiss dich!', 'Johnny fackelt die Bude fast ab und ich darf löschen.'],
  },
  besenInDerHand: ['Hälst du dich nur fest oder willst du auch noch fegen?', 'Der Besen fegt nicht von alleine!', 'Na? Willst du mit dem Besen tanzen oder fegen?'],
  hand: {
    handy: 'Handy weg! Hier wird gearbeitet, nicht gedaddelt!',
    handyWerfen: ['Display kaputt? Selber schuld.', 'Das Handy fliegt?! Na, dann ist es wenigstens weg du Lappen.', 'Haha, Handy kaputt. Endlich wird gearbeitet.'],
    handyNochmal: 'Schon wieder das Handy?! Das kriegst du nach Feierabend wieder!',
    figur: ['Finger weg von meiner Skulptur! Die hat drei Wochenenden gedauert!', 'Fass meinen Holzarsch nicht an!', 'Die Skulptur bleibt, wo sie ist! Hände weg!'],
    werfen: 'Werkzeug wird nicht geworfen! Hast du sie noch alle?',
    figurWerfen: ['MEINE SKULPTUR! Bist du wahnsinnig?!', 'Wer wirft denn bitte eine Skulptur?! Das ist Kunst!', 'Meine Holzfigur! Wenn da was abgebrochen ist dann bin ich weg!'],
    flascheWerfen: ['Spinnst du? Vorsicht damit!', 'Pass auf damit!', 'Bist du irre?'],
    getroffen: 'Ey, aua! Das gefährlich',
    gespruehrt: ['HÖR SOFORT AUF! Der ist für Notfälle!', 'Spinnst du? Jetzt ich hab überall Pulver...', 'Lass das!'],
    flexLaeuft: ['Pass mit der Flex auf du Affe!', 'Flex aus! Die ist kein Spielzeug!', 'Ey, pass auf damit, sonst Werkstattverbot!'],
    flexAufDennis: ['Zeig nicht mit der laufenden Flex auf mich!', 'Flex weg von mir! Sofort!', 'Die Scheibe zeigt nicht auf Menschen! Nie!'],
    loeschen: ['Gut reagiert! Genau so.', 'Sauber gelöscht. hundertprozentig!', 'Schnell reagiert. So muss das.'],
    loescherSpielen: ['Der Feuerlöscher ist kein Spielzeug! Den muss ich jetzt neu befüllen lassen!', 'Hör auf, mit dem Löscher rumzuspielen!', 'toll, jetzt kann ich mich wieder kümmern, dass der neu befüllt wird...'],
  },
  wurf: {
    tasse: ['Eine Tasse ist kein Wurfgeschoss! Die ist zum Trinken da!', 'Meine schöne Tasse! Wenn die kaputtgeht, zahlst du!'],
    kaffee: ['Mein KAFFEE! Wirfst du jetzt mit Kaffee?!', 'Jetzt liegt der Kaffee auf dem Boden. Du Sackgesicht!'],
    werkzeug: ['EY!', 'Ey, ey, ey! Werkzeug nicht schmeißen', 'Das ist Werkzeug, kein Wurfgeschoss!'],
    edding: ['Ey! Der Edding fliegt nicht, der malt!', 'Der Edding ist zum Anzeichnen da, nicht zum Werfen!'],
    ausruestung: ['Nicht werfen, zieh an die Scheisse!', 'Du dummer Kobold!'],
    reifen: ['Mein Hula-Hoop-Reifen! Sonst bekomm ich wieder Hüfte. Dann muss ich wieder Jan anrufen und der will dann geld haben und für geld muss ich meine mama anrufen und die meckert dann wieder mit mir. dann bin ich wieder traurig und dann muss ich uwe anrufen damit der mir sagt das alles gut wird.', 'Ey, mein Reifen! Der ist heilig!'],
    notizen: ['Ey man, meine Notizen! Ohne die bin ich aufgeschissen', 'Mein Klemmbrett! Da steht alles drauf, was ich heute noch muss!', 'Nicht meine Notizen! Wo soll ich mir denn sonst Lydia aufschreiben?!'],
    besen: [']Der Besen ist zum fegen da und nicht zum reiten, Der Besen ist zum fegen da und nicht zum reiten. Hexi Hexi you can call me sexy', 'Besen werfen? Das ist hier kein Hexentreffen!'],
    bierflasche: ['Ey! Muss doch nicht sein, da latscht noch einer rein!', 'Da ist Pfand drauf du Schwein!'],
    loescher: ['Den Feuerlöscher wirft man nicht! Ich wein gleich ey', 'Der Löscher fliegt nicht! Der rettet hier Leben!'],
    // N5: alles, was kein Werkzeug ist (Gerte, Pömpel, Creme, Kackepumpe, Sieb, Verbandskasten ...)
    sonst: ['Ey, hier wird nichts rumgeschmissen!', 'Was fliegt denn hier durch die Gegend?! Hier wird nichts geworfen!'],
  },
  musikPause: [
    'Ey! Ich mach Pause! Mach die Mucke aus!',
    'Schnauze! Opa brauch ne Pause',
    'EY mach die Scheiße aus hier ist Mittagsruhe!',
  ],
  // er macht die Musik nach dem Wecken selbst aus
  // N4: Dennis hört selbst auf zu tanzen (nach einer Weile oder wenn er gestört wurde), Box ist dann eine Zeit gesperrt
  tanzPause: ['Ne reicht jetzt wir sind hier nicht im Nachtclub!'],
  musikMachIchAus: ['So. Ich mach das jetzt aus. Jetzt ist erstmal Ruhe!', 'Gib her, ich mach das selber aus.'],
  // Musik wieder an, obwohl er gerade keine Lust hat
  musikWiederAn: ['Immer die selbe Scheiße ich brauch auch mal Ruhe!', 'Schon wieder?! Jetzt reicht’s aber!'],
  schlauch: {
    nass: ['EY! Spinnst du?', 'Diggi das ist mein einziger Satz Arbeitsklamotten!', 'Ich hab schon geduscht, danke!'],
    rumspritzen: ['Das ist eine Werkstatt, kein Freibad! Pack deinen Schlauch weg du perverse Sau', 'Für so eine scheiße steh ich hier nicht am Wochenende! Aber ich brauch das geld.', 'Jetzt ist alles nass. Super gemacht.'],
    zuKurz: 'Der Schlauch reicht nicht weiter. Er ist wieder an der Wand.',
  },
  leck: {
    ruf: ['Wasserrohrbruch! Am Waschplatz! Schnell, die Rohrzange!', 'Das Rohr ist geplatzt! Frost! Rohrzange holen, zack!', 'Rohrbruch!! Wo ist David wenn man ihn mal braucht!'],
    duHastSie: ['Mach das Rohr dicht!', 'Na los ran an den Hahn!'],
    stinkig: ['Muss ich hier wirklich ALLES selber machen?!', 'Ist das hier ne one men show oder was ist mit euch los?', 'Nächstes Mal holst du die Rohrzange, klar?!'],
    gut: ['Dicht! David wäre stolz auf dich!', 'Sauber abgedichtet. Respekt.', 'Rohr dicht. Du kannst ja doch was.'],
  },
  dreck: {
    meckern: ['Fegst du das noch weg, oder soll das da liegen bleiben?', 'Guck mal auf den Boden. Fällt dir was auf?', 'Der Dreck fegt sich nicht von alleine weg!'],
    selbst: ['Und wer muss die scheisse wieder sauber machen?', 'Ich fege jetzt. Und das merk ich mir!', 'Super. Der Chef fegt. Wie immer.'],
  },
  hula: {
    gebrochen: ['WAS?! Mehr als 47?! ... Das zählt nicht, ich hatte heute Hüfte!', 'Das gibt’s nicht! Neuer Rekord?! Nochmal, ich will das sehen!', 'Mehr als ich?! ... Ich war heute nicht in Form.'],
    knapp: ['Looser!', 'Schwach!', 'Schlecht!'],
    schwach: ['Kacke!', 'War nix!', 'Hüfte locker lassen! So wird das nix.'],
  },
  geweckt: ['Hä? geh mir nicht auf den Sack!', 'Ey! Ich hab gerade so schön geträumt!', 'Lass mich schlafen! Mittagspause ist heilig!'],

  fehler: {
    brille: [
      'Ohne Brille an die Flex?! BIST DU DUMM? ODER NUR HÄSSLICH?',
      'Wo ist deine Brille? Ein Funke im Auge und du kannst Feierabend machen. Für immer.',
    ],
    handschuhe: [
      'Handschuhe! Die Dinger liegen da nicht zur Deko.',
      'Zieh jetzt die scheiss Handschuhe an!',
    ],
    schweissenHandschuhe: [
      'Ohne Handschuhe schweißen?! Das gibt Verbrennungen bis zum Ellenbogen! Handschuhe an!',
    ],
    gasflasche: [
      'STOPP! STOPP! STOPP! Die Flasche ist nicht gespült! Da ist noch Gas drin! Willst du die ganze Halle in die Luft jagen?!',
      'BIST DU WAHNSINNIG?! Ungespülte Gasflasche und dann die Flex dran?! Raus mit dem Ding und erst SPÜLEN!',
    ],
    helm: [
      'OHNE HELM?! Uwe der zieht keinen helm auf.',
      'HALT! Helm! Verblitzte Augen sind kein Spaß, das tut tagelang weh!',
    ],
    masse: [
      'Da passiert nix? Logisch. Ohne Masse kein Lichtbogen. Klemme dran!',
      'Masseklemme. MASSE. MASSE!!!!!',
    ],
    stromHoch: [
      'Schweißgerät falsch eingestellt. Dumm.',
    ],
    stromNiedrig: [
      'Viel zu wenig Strom! Damit klebt die Elektrode doch dauernd fest. Dreh hoch, so um die 80 Ampere!',
    ],
    naht: [
      'Was ist das denn? Das sieht aus wie Taubenkacke.',
      'Die Naht hält vielleicht bis zur Tür.',
    ],
    schnitt: [
      'Schief wie ein Kuhschwanz.',
      'Gerade heißt gerade. Nicht so ungefähr.',
    ],
    schlacke: [
      'Und die Schlacke? Willst du die vielleicht noch abklopfen?',
    ],
    maske: [
      'Ohne Maske passiert hier garnichts.',
      'Zieh die maske an sonst biste drauf wie ich an Halloween',
    ],
    ventilDrinnen: [
      'BIST DU BEKLOPPT?! Gas in der Halle ablassen?! Raus!',
      'HALT! Nicht hier drin aufdrehen! Hier wird geschweißt, Mensch! Die Flasche kommt RAUS!',
    ],
    ventilSchnell: [
      'Langsam mit dem Ventil! Wenn da noch Druck drauf ist, fliegt dir das um die Ohren!',
      'not so fast. Take it easy',
    ],
    anzeichnen: [
      'Was ist das denn für ein Gekrakel? Na viel Spass beim flexen gleich...',
      'Boah, selten so ne scheiß Linie gesehen',
    ],
    lacknasen: [
      'Lacknasen! Nicht so lange auf eine Stelle halten, gleichmäßig!',
      'Ui, der zieht aber ordentlich Nasen... Naja..',
    ],
    schlackeBrille: [
      'Haste Bock auf n Gelben oder was? Brille an beim Schlacke klopfen!',
    ],
    kaffee: [
      'FINGER WEG VON MEINEM KAFFEE! Steht CHEF drauf. Kannst du lesen?',
      'Baah, nimm deine drecksgriffel von meiner Tasse.',
    ],
    kiwi: [
      'MEINE KIWIS! Die sind abgezählt! Finger weg!',
      'Kauf dir deine eigenen Kiwis!',
    ],
    brotdose: [
      'MEINE Brotdose. MEIN Mittagessen! Das find ich echt nicht witzig, leg die sofort zurück!',
    ],
    nerven: [
      'Guck auf deinen Zettel! Ich sag das nicht nochmal.',
      'Schon wieder du? Steht alles auf dem Zettel.',
    ],
  },

  kaffee: {
    danke: ['Danke, den hab ich jetzt gebraucht.', 'Ahh, Kaffee.', 'Schwarz, wie es sich gehört. Danke!'],
    nochmal: ['Na gut, einer noch, aber dann ist Schluss.', 'Noch ein Kaffee? Du willst mich wohl einschleimen.', 'Danke du rotbäckchen'],
    genug: 'Drei Kaffee?! Ohohohohohoh, ausm weg, ich muss auf klo',
    milch: 'Ist da Milch drin? GIFT!!',
    nichtsInDerHand: 'Und wo ist der Kaffee?',
    weg: ['Fast so eine Verschwendung wie du!', 'Schade um den guten Kaffee.'],
  },
  kiwi: {
    erste: 'Meine Kiwis? ... Na gut. Aber die sind abgezählt.',
    zweite: 'Seh ich aus wie die Wohlfahrt?',
    leer: 'Alle weg?! Das waren meine Kiwis für die ganze Woche!',
  },
  baustellenfeeling: 'Was los??',
  tomate: 'Mittagspause! Brotdose, Tomaten, Bananen ... *mampf*',
  licht: ['Hallo?! Wer hat das Licht ausgemacht? Ich seh nix!', 'LICHT AN! Hier wird geschweißt, nicht gekuschelt!', 'Ey! Licht wieder an sonst Kopf ab!'],
  huefte: {
    start: ['Aaah! Meine Hüfte! Ruf Jan Einrenken Mama an!', 'Uff, die Hüfte! Hinten links schon wieder ...', 'Autsch! Hüfte! Ich muss mal kurz auf den Boden ...'],
    jammern: [
      'Aua hilf mir doch mal!',
      'Hallo?! Ich lieg hier immer noch!',
      'Meine Hüfte! ihr seid so Schweine, lasst mich hier liegen!',
      'Das ist das Wetter. Immer hinten links. Hilf mir mal!',
    ],
    danke: ['Danke dir! Ohne dich läg ich da noch. Und erzähl das keinem.', 'Puh, danke. Das bleibt unter uns, klar?', 'Hätte ruhig schneller gehen können.'],
    selbst: ['Ihr Penner keiner hilft hier! Jan Einrenken geht auf euch nächstes mal!'],
  },
  fegen: ['wenigstens etwas', 'Geht besser aber naja', 'Geht doch. Besen ist dein Freund.'],

  lob: [
    'ist okay',
    'Jo. Passt.',
    'Geht doch.',
    'Sieht scheisse aus aber besser als nichts',
    'Ich kanns besser aber für dich ist es super.',
  ],
  lobAnzeichnen: ['Sauber angezeichnet. So wird das was.', 'Geile Linie'],
  lobLack: ['sauber gelackt sieht lecker aus!', 'Mattschwarz und sauber. Schick!'],
  lobSchnitt: ['Geiler Ausschnitt!', 'Schnurgerade.', 'Der schlitz sitzt.'],

  tipp: {
    ventil: 'Erst mal raus mit der Flasche! Restgas wird DRAUSSEN abgelassen, nicht hier drin. Flasche steht am Waschplatz.',
    ventilDraussen: 'Gut, draußen. Jetzt Ventil aufdrehen und das Restgas ablassen. Langsam!',
    zurueckWasch: 'Restgas ist raus. Jetzt die Flasche zurück zum Waschplatz und mit Wasser spülen.',
    spuelen: 'Jetzt die Flasche mit Wasser spülen. Schlauch hängt an der Wand. Ohne Spülen fasst die keiner an!',
    werkbank: 'Flasche rüber auf die Werkbank.',
    anzeichnen: 'Mit dem blauen Edding die Tür anzeichnen. Liegt auf der Werkbank.',
    schneiden: 'Jetzt mit der Flex die Tür ausschneiden. Sauber auf der Linie!',
    schneidenAusruestung: 'Tür ausschneiden. Aber vorher Brille und Handschuhe aus dem Regal, klar?',
    schweissplatz: 'Ab zum Schweißplatz mit dem Ding.',
    strom: 'Schweißgerät einstellen. 2,5er Elektrode, also so 70 bis 100 Ampere.',
    schweissenMasseHelm: 'Jetzt wird geschweißt. Aber erst: Masse dran und Helm auf!',
    schweissenMasse: 'Jetzt wird geschweißt. Aber erst: Masse dran!',
    schweissenHelm: 'Jetzt wird geschweißt. Aber erst: Helm auf!',
    schweissen: 'Scharniere, Beine und Rohr anschweißen. Ruhige Hand!',
    schlacke: 'Schlacke abklopfen. Hammer liegt auf dem Tisch. Brille auf!',
    lackieren: 'Jetzt noch schwarz lackieren. Ofenlack, nicht irgendwas!',
    lackierenMaske: 'Jetzt lackieren. Aber vorher die Atemmaske aus dem Regal auf! Die Dämpfe sind übel.',
    fertig: 'Fertig? Dann gib her, ich guck mir das an.',
  },
  nichtFertig: ['Das ist doch noch kein Ofen, sieht aus wie ein unfall', 'Fertig? Das ist doch noch nichts!', 'Nee nee. Erst alles anschweißen, dann reden wir.'],
  waesche: {
    anleitung: [
      'Ach, du machst meine Wäsche? Super! Die riecht auch wie nen vollgepisster obdachloser.',
      'Die Waschmaschine steht im Bad, hinter der WC-Tür. 40 Grad! Nicht mehr, sonst passt mir nix mehr.',
      'Wenn sie fertig ist, kommt alles in den Trockner. Aber vorher das Flusensieb rausziehen, das ist immer dicht wie ich beim frustsaufen.',
      'Das Sieb am Kompressor mit Druckluft ausblasen, wieder rein, dann Trockner an. Und dann bringst du mir die Wäsche.Gefaltet und gebügelt! Sonst Kopf ab!',
    ],
    heiss: ['Och nööö, zu heiß gewaschen, das zahlst du!', 'Ich hab 40 Grad gesagt und nicht 60 du Holzkopf!'],
    kalt: ['30 Grad? Das wird doch nicht sauber... Das packt selbst die gute Miele nicht.'],
    holen: ['Gute Idee, ich hol dir schnell die Wäsche vom Trockner. Bitte keine Fragen zu den braunen Spuren.', 'Warte, ich hol dir die Tasche vom Trockner. Da kommst du eh nicht ran.'],
    selbstHolen: ['Finger weg, die hol ich selber runter! Frag mich einfach.'],
    sieb: ['Halt! Erst das Flusensieb sauber machen! Sonst fängt der Trockner Feuer!', 'Flusensieb! Raus damit und blasen!'],
    danke: ['Ah, frische Wäsche!', 'Danke und jetzt sieh zu, dass du den Ofen fertig bekommst.'],
    muffig: ['Die Wäsche wird muffig kann auch mal jemand anderes mitdenken?!'],
    dankeHalb: ['Danke. Auch wenn mein Hoodie jetzt kneift.'],
  },
  stromwuerfel: ['Aua! Man, wer hängt die Scheiß dinger immer so tief?! TOOOOORBEN!', 'AU! Schon wieder dieser Würfel! Wer hat den so tief gehängt?!', 'Mein Kopf! Irgendwann reiß ich die Dinger ab! Ich bekomm schon ne kahle Stelle aufm kopp', 'Wer hängt denn Steckdosen auf Kopfhöhe?! Ehrlich!'],
  creme: {
    danke: ['Ah, meine Lockencreme, gute Idee.', 'Locken-Notfall gelöst. Danke! Jetzt bin ich gleich viel entspannter.', 'Ein bisschen Creme in die Locken ... ahh. Besser.'],
    schonDrin: ['Nee, nicht soviel, sonst fettet das.', 'Nee, lass mal, zu viel Creme ist auch nicht gut für die Locken.'],
  },
  latexhose: ['Finger weg! Die ist ... zum Trocknen da.', 'Was guckst du so? War n wildes Wochenende.', 'Finger weg, die brauch ich noch für yoga'],
  eingeschissen: ['RAUS DA! RAUS! Ich muss ... oh nein. OH NEIN. Jezt muss ich zu toom fahren und neue Unterhosen kaufen.', 'Was machst du im Bad?! Ich muss DRINGEND ... ach du Scheiße. Wortwörtlich.', 'Ich hab doch gesagt, ich muss! Jetzt ist es passiert! Die ganze Hose!'],
  eingeschissenRaus: ['Ich hab mir wegen dir in die Hose geschissen! In MEINE kurze Hose! Jetzt läuft alles die Beine runter.', 'Eingeschissen! Wegen DIR! Das wars, du fliegst! Pack deine Sachen!'],
  leiter: ['Hängt die Leiter von Johnny immer noch da?! Der soll die endlich abholen!', 'Johnny! Nimm deine Scheiss Leiter mit.', 'Ich schmeiß die Leiter bald auf den Schrott.', 'Wer braucht denn eine Leiter für einen Camper, den es gar nicht mehr gibt? Johnny!'],
  waldoBesuch: ['Waldo?! Was machst DU denn hier? Ich glaub mich tritt ein uwe', 'Waldo, nicht im Weg stehen! Ich bin wichtig', 'Waldo! Kein Besuch während dem Kurs, das hab ich hundertmal gesagt!'],
  waldoMecker: ['Waldo, leg mal das Handy weg oder geh nach Hause!', 'Waldo, du siehst schon aus wie das Sofa.', 'Wenn du schon da bist, Waldo, dann fass wenigstens nix an.', 'Waldo, du krümelst mir die ganze Werkstatt voll!'],
  waldoDanke: ['Danke. Endlich Ruhe hier.', 'WEG WEG WEG du sacknase'],
  pumpeWo: ['Was?! Der Tank ist SCHON WIEDER voll?! Wo ist die Pumpe?! Such mit!', 'Schon wieder alles Vollgeschissen ihr Schweine?'],
  pumpeGefunden: ['Hinterm Kompressor! Da hab ich sie zuletzt hingestellt!', 'Wer hat die denn da hingepackt?!'],
  pumpeWeg: ['Immer dieser Tank. Jede Woche das Gleiche.', 'Und bring die Pumpe diesmal sauber zurück, Waldo!'],
  sofaStreit: ['Waldo! Runter von meinem Sofa! Ich hab Mittagspause!', 'Das ist MEIN Sofa, Waldo. Hoch da!', 'Waldo, ich zähl bis drei. Eins ...'],
  sofaStreit2: ['Hast du mich nicht gehört du Ochse?', 'Ist dir der scheiss Bart schon in die Ohren gewachsen Gandalf?verpiss dich von meinem SOfa', 'Ich schlaf gleich im Stehen, Waldo! Mach Platz!'],
  sofaDanke: ['Geht doch!', 'Na also. Geht doch. Danke dir.'],
  sofaRauswurf: ['Raus aus meiner Werkstatt! Geh dahin wo der Pfeffer Wächst oder werd Feuerwehrmann oder so..', 'Verpiss dich jetzt ich hab die Schnauze voll!'],
  pumpeIstDa: ['Waldo! Die Pumpe ist ja voller Scheiße! Igit igit igit bäääääähhhh', 'Boah, wie das stinkt! Das Ding ist ja voll Gülle!'],
  pumpeMecker: ['Das Ding steht ja immernoch rum. Das stinkt bis hier!', 'Mach mal einer die Pumpe sauber und räum sie weg. Ich riech das bis hier hin!'],
  pumpeSelbst: ['Bin ich jetzt bei Team Danny oder warum muss ich die Scheiße machen?', 'Bäh! Ich wasch die jetzt selbst ab. Danke für nix.'],
  pumpeSauber: ['Wegen Scheiß Flohmarkt müssen wir jetzt jede Woche abpumpen..Die leute können doch auch mal zuhause scheissen!', 'Geil, wieder clean'],
  pumpeDreckigZurueck: ['Mach das sofort sauber du Schwein!', 'Nee, nee nee Freundchen. Die stinkt nach scheiße, erst schön lecki lecki sauber machen!'],
  waldoKruemel: ['Waldo! Du krümelst mir die ganze Werkstatt voll! Bist du das scheiss Krümmelmonster oder was ?', 'Waldo, isst du schon wieder? Wir haben grad erst Mittag gemacht!', 'Waldo, du hast da was im Bart.'],
  jonnyBier: ['Jonny! Das ist MEIN Bier! Und hier ist Schweißkurs, verpiss dich!', 'Jonny, du störst hier den ganzen Kurs!', 'Räum bloß deine ganzen Flaschen weg! Wenn du nen beschissenen Schweinestall sehen willst dann fahr nach Hause nach Wertzen!'],
  jonnyKitzeln: ['Ey! Lass das! Hau ab, Jonny!', 'JONNY! Nicht kitzeln! Verschwinde!', 'Finger weg! Raus hier, du Spinner!'],
  jonnyPisst: ['JONNY?! PISST DU IN DEN OFEN?! Bist du komplett bescheuert?!', 'Das ist ein Ofen und kein Pissoir! PACK DEINEN SCHNIEDEL EIN DU PAVIAN!'],
  jonnyWeg: ['Endlich ist Ruhe. Jonny ist weg.', 'Sodbrennen hehehehe hauptsache der geht mir nicht mehr auf den Sack!'],
  jonnyQuatschen: ['Nicht quatschen, arbeiten! Jonny, lass den in Ruhe!', 'Du bist hier zum Schweißen, nicht zum Labern!'],
  leiterKnall: ['Was knallt hier so?! Meine Wand! Mach das doch vernünftig!', 'Ey! hör auf mit der Scheiße!'],
  leiterEndlich: ['Ein Glück hat der seine Leiter wieder, 3 Jahre hat der uns hier vollgejammert..', 'Endlich ist die Schweineleiter aus meiner Werkstatt, der Idiot hat einfach jahrelang gesucht..'],
  kuehlschrank: ['Nicht mein Heineken! Das kostet fast 6 Dmarkt du hampelmann!', 'Ey du Lump. Nicht an papas Bier das darf nur der sexy trinken!'],
  // Paket 7: Kühlschrank offen gelassen (Dennis macht selbst zu), Werkzeug liegt rum, Trödeln
  kuehlschrankSelbst: ['Wer lässt den offen das verschwendet Energie und die Hülsen werden warm!', 'Kühlschrank AUF?! Ich bin hier doch nicht der Hausmeister!'],
  werkzeugLiegt: ['Überall liegt die Scheiße rum wofür haben wir denn alles makiert!', 'Wer lässt denn hier das Werkzeug rumliegen? Zurück an seinen Platz!'],
  troedeln: ['Trainierst du hier als Schaufensterpuppe oder wird das heute noch was?', 'Stehst dir hier schön die Beine in Bauch wa.', 'Ich bezahl dich nicht fürs Rumstehen!'],
  // Telefonate: Dennis ruft selbst an (seine Seite des Gesprächs, Zeile für Zeile)
  telefon: [
    ['Lydia? Ich bin\'s dein kleiner süsser schweißer Dennis.', 'Heute Nacht um vier ist mir etwas schreckliches Passiert. Ich lag gerade schön eingekuschelt in meinem Bettchen und habe Geträumt, Als plötzlich ein Surm aufkommt und ein Lauter knall mich aus meinem Schönheitsschlaf hochschrecken ließ. Eine Risiege Gehwegplatte vom Sturm getragen direkt in die Motorhaube von meinem Benz...Kannst du mir finanziell aushelfen? sonst bin ich ruiniert!', 'Ja, direkt in die Motorhaube! Nur 3 Meter weiter und dein kleiner Dennis wäre erschlagen worden!', 'Und jetzt? Neue Haube kostet ein Vermögen, gebraucht findest du keine in Weiß ...', 'Nee, ausbeulen geht da nicht mehr. ... Ja. Ich meld mich. Tschüss.'],
    ['Ja, Hello , Dennis Assmuss my Name von germany, i Am a Schweißer from Rüspel and i will report a schaden with my car.', 'yes Mercedes one two three, white. i call it sexy. A big Gehweg Stone on the enginehaube. this Night with storm', 'No no no it fall from the Sky because the Turnmatte and the wind!', 'Why fahrlässig?! the Matte was there because of the Eicheln! they were to loud on my dach', 'Teilkasko, yes. ... why, Selbstbeteiligung 500?! Pfund or Euro... Ja, send me the unterlagen'],
    ['Moin, Stahl Dennis hier. Ich will metall bestellen. Haben Sie was zum Schreiben?', 'Flachstahl S235, 40 mal 5. Sechs Meter. Aber gesägt auf zweimal 2,98, nicht 3000 Milimeter.', 'Ja, schön auf Gehrung. Rechtwinklig. Plus minus ein Millimeter maximal. Ich messe die alle nach.', 'Und bitte nicht verzundert. Und bitte nicht aus dem hinteren Regal, die sind krumm.', 'Wann kommt das? ... Vormittags. Aber nicht vor neun und nicht nach halb elf. Danke.'],
  ],
  bitsatzLob: ['Hast du etwa den Bitsatz sortiert? Ohne dass ich was sagen musste? Respekt!', 'Der Bitsatz ist sortiert! Das hat seit Jahren keiner gemacht.'],
  nichtMeineBranche: ['Nicht meine Branche.', 'Seh ich aus wie der Bosch service?'],
  akkuAufWerkbank: ['Waldo! Da muss noch gearbeitet werden!', 'Ey! jetzt liegt die Scheiße wieder bei mir in der Werkstatt!'],
  akkuMecker: ['Da krieg ich so n Hals wenn ich das schon wieder sehe!', 'Wann holt Waldo endlich seinen Schrott hier ab?!'],
  akkuLob: ['Du hast den Akkuschrauber wieder hingekriegt? Na guck mal an. Dann ist er wenigstens weg von meiner Werkbank.', 'Läuft wieder? Waldo schuldet dir ein Bier.'],
  tassenMecker: ['Wem gehören die ganzen Tassen hier?! Da bekom ich gleich wieder Hemorieden', 'Alle lassen ihre scheiß Tassen überall liegen!', 'Ich hab gleich keine Tasse mehr, weil alle hier rumstehen!'],
  flaschenSelbst: ['Überall diese Flaschen Jonny geht mir richtig aufn Sack', 'Flaschen, Flaschen, überall Flaschen. Dann mach ich das eben selbst. Super.'],
  tassenSelbst: ['Das ist so zum kotzen, jetzt muss ich das wieder machen.', 'Na toll. Tassen-Dienst. Ich mach das ja gern. NICHT.'],
  peitsche: {
    flucht: ['Hihi! Nicht die Gerte! Hahaha!', 'Oh jaaa! Äh, ich meine: Neiiin! Hahaha!', 'Ich war ein böser Junge! Hihi!'],
    quieken: ['Aua! Hahaha!', 'Hihi! Nicht! Nicht!'],
    lacht: ['Jetzt aber wieder an die Arbeit, die ist eigentlich fürs wochenende.', 'Haha, der Tag wird doch noch gut. Weiter jetzt!'],
    zuViel: ['Jetzt reicht\'s mit dem Quatsch!', 'Ey! Zweimal war lustig. Jetzt ist Schluss!'],
    sauer: ['Leg die Gerte zurück in den Kofferraum. SOFORT.', 'Noch einmal und du fliegst. Mitsamt Gerte.'],
  },
  spanngurt: {
    boden: ['Wer schmeißt denn hier die Spanngurte auf den Boden?! Aufrollen, aber ordentlich!', 'Spanngurte gehören aufgerollt ins Regal, nicht auf den Boden!'],
    danke: ['Ordentlich aufgerollt und im Regal. So mag ich das!', 'Endlich mal einer, der Spanngurte richtig aufrollt. Danke!'],
    verdreht: ['Die sind ja verdreht, wer macht denn sowas?'],
    selbst: ['Muss ich die Spanngurte jetzt auch noch selbst aufrollen?! Unglaublich.', 'Hier räumt keiner was weg in diesem Saustall!'],
    geworfen: ['Hast du die Gurte gerade WIEDER hingeschmissen?! Ich glaub es nicht!', 'Die waren aufgerollt! AUFGEROLLT! Und jetzt ist alles verknotet!'],
  },
  paletten: {
    danke: ['Die Paletten hinterm Haus gestapelt? Sehr gut, genau da gehören die hin!', 'Noch eine Palette auf dem Stapel. So sieht ein Hof aus!'],
    alle: ['Alle Paletten ordentlich hinterm Haus. Ich bin beeindruckt. Wirklich.'],
  },
  kettenhemd: ['Finger weg, das brauch ich für meine Kinky-Partys!', 'Das Kettenhemd geht dich gar nix an. Das ist für den Fetisch-Abend.'],
  muellAufgehoben: ['Den hast du bestimmt auch da hingeworfen.', 'Endlich hebt mal einer den Kram auf.'],
  einkauf: {
    eier: ['Lühmanns Landeier! lecker und das von dem alten Giftmischer!', 'Oh, frische Eier! Hast du angeschrieben? Gut so.'],
    kaese: ['Lecker Käse!', 'Ein Stück Käse? Aus Peters Kühlschrank? Du bist mein Held.'],
    wurst: ['Eine einzelne Mettwurst? Vom Boden? Na gut, zehn Sekunden Regel gilt noch.', 'Die Wurst hat schon bessere Tage gesehen.'],
    mettenden: ['Mettenden! ist geil aber wir sind hier nicht zum futtern.', 'Für mich? Mettenden? Ich könnt dich knutschen. Mach ich aber nicht.'],
  },
  jeepHoch: ['Bist du wahnsinnig?! Der läuft gerade erst wieder!', 'Der Jeep ist doch keine Palette! Runter damit!'],
  tonnenUm: ['Die Tonnen! Alles voller Müll jetzt! Ich mach das nicht weg!', 'Ach du Scheiße, die Tonnen! Wer hat dir den Führerschein gegeben?!'],
  tonnenDanke: ['Gut. Und der ganze Müll auch wieder rein. Danke.', 'Na also. Tonnen stehen, Müll ist drin. Geht doch.'],
  tonnenSelbst: ['Jetzt muss ich das auch noch machen. Ich krieg das kotzen hier!', 'Tonnen aufstellen, Müll aufsammeln. Mein Traumjob.'],
  tasseDanke: ['Danke dir, schön gesehen.', 'Ah, sehr gut. Danke!', 'Na also. Danke.', 'Danke, aber jetzt weitermachen!'],
  tassenVoll: ['Der Kühlschrank ist voll! Wer hat denn diese Woche Spüldienst?', 'Da passt nix mehr drauf. Guck mal auf den Zettel, wer spülen muss!'],
  spueldienstDanke: ['Endlich spült mal einer, dass ich das noch erleben darf.', 'Na bitte, geht doch. Saubere Tassen!'],
  tassenAlle: ['Endlich haste dich mal nützlich gemacht!', 'Sauber! Alle Tassen auf dem Kühlschrank. jetzt muss die nurnoch jemand abräumen.'],
  tasseMitgebracht: ['Bringt ihr die von zu Hause mit, oder was?!', 'Schon wieder eine Tasse mehr. Ich werd verrückt.'],
  husten: ['*HUST* *HUST* ... Jonny! Ich krieg hier keine Luft!', '*HUST HUST HUST* Muss das HIER drinnen sein?!', '*KEUCH* *HUST* Jonny, ich ersticke gleich!'],
  hustenNochmal: ['*HUST* Dein Ernst jetzt! Raus mit der Kippe!', '*HUST* *KEUCH* Rauchen kannst du in deiner eigenen Werkstatt Jonny!'],
  jonnyRaucht: ['Jonny! Da hängt ein Rauchen-verboten-Schild! Direkt neben dir!', 'Jonny, mach die Kippe aus! Hier steht Gas rum!', 'Und die Kippe NICHT in den Mülleimer, Jonny!'],
  // Fahrzeuge: in Dennis' Augen fahren grundsätzlich alle lebensgefährlich
  fahrenSpieler: ['Bist du lebensmüde?! Runter von der Karre!', 'Du fährst wie ein Henker! Pass auf meinen Grill auf!', 'Wer hat dir den Führerschein geschenkt?! Lebensgefährlich!', 'Langsam! Schrittgeschwindigkeit auf dem Betriebsgelände!'],
  fahrenAndere: ['Lebensgefährlich, wie der fährt. Ich guck da nicht hin.', 'Der fährt mir noch die Werkstatt um!', 'Jedes Mal das Gleiche. Irgendwann gibt es Tote.', 'Ich hör das doch, wie die da wieder rasen!'],
  torbenDa: ['Torben, gut dass du da bist, hilf mal bei dem extrem schweren Stahlträger, den man auf jeden Fall zu viert tragen sollte.', 'Oh nein. Torben ist da. Versteckt die Fahrzeugschlüssel.', 'Torben! Heute ist Schweißkurs, reiß dich also zusammen!'],
  grillUm: ['Super, Torben hat mal wieder den Grill umgefahren...', 'Mein Grill! Torben! Stell den sofort wieder hin!'],
  grillSelbst: ['Der Asmus muss es mal wieder selber machen...', 'So, Grill steht wieder. Danke für nichts.'],
  grillDanke: ['Danke, jetzt noch ne saftige Mettende drauf.', 'Grill steht wieder? Gut. Torben kriegt Grillverbot.'],
  anstoss: ['Was war das?', 'Hab ich da gerade was scheppern gehört?!'],
  weidemannZu: ['Finger weg vom Weidemann! Du solllst n Ofen schweißen!', 'Ohne Einweisung kein Schlüssel!'],
  // Vorzeichen: Gähnen (Kaffee wäre jetzt gut), Hüfte reiben, Blick auf die Uhr vor der Mittagspause
  gaehnen: ['Uaaaaah ... Ich bräucht jetzt nen Kaffee.', '*gähn* ... Die Nacht war zu kurz. Danke, Wind.', 'Uaah. jetzt n Kaffee...'],
  kaffeeMuede: ['Genau DAS hab ich jetzt gebraucht. Du bist ein Schatz.', 'Kaffee, genau als ich wegpenne. Du hast es verstanden!'],
  huefteVorzeichen: ['Aua ... die Hüfte zwickt schon wieder. Hinten links.', 'Hmm. Meine Hüfte. Das fühlt sich gar nicht gut an.'],
  huefteVermieden: ['Gut, dass du fragst. Die zwickt schon den ganzen Morgen. Ich mach mal kurz Dehnübungen.', 'Ja, die Hüfte. Danke der Nachfrage. Ich setz mich gleich mal anders hin, dann geht das.'],
  huefteTrotzdem: ['Warum hilft mir den keiner?! Leute das könnte ein Ernstfall sein.', 'Mit DER Hüfte jetzt aufstehen?! Unglaublich!'],
  mittagBald: ['Schon so spät? Gleich ist Mittag.', 'Hm. Gleich Mittagspause. Wo ist meine Brotdose?'],
  // Nett sein zu Dennis (Menü an Dennis): entspannt freut er sich, gestresst wird er stinkig
  nett: {
    huefte: ['Die Hüfte? Geht so. Hinten links, wie immer. Nett, dass du fragst.', 'Der Orthopäde sagt, ich soll mich mehr bewegen. Ich sag: Ich schweiß den ganzen Tag!', 'Heute geht es eigentlich. Nur wenn ich mich bücke. Und wenn ich stehe.'],
    zuhoeren: ['Der W123, das ist ein Auto. Den fährst du, bis du umfällst. Wenn keiner ne Gehwegplatte drauf schmeißt.', 'Früher hab ich auf der Werft geschweißt. Dagegen ist das hier Kindergeburtstag.', 'Das Feine-Sahne-Konzert damals, ey. Ich war drei Tage heiser.', 'Eigentlich wollte ich nur einen Ofen für den Wohnwagen. Jetzt bauen hier alle Öfen.'],
    lydia: ['Lydia? Die ist super. Die hält mich aus. Das muss man erst mal schaffen.', 'Lydia sagt, ich soll weniger fluchen. Ich sag: Ich fluche nicht, ich erkläre laut.', 'Lydia will, dass ich den Benz verkaufe. Niemals. NIEMALS.'],
  },
  nettGestresst: ["Geh mir nicht auf'n Sack, ich hab zu tun!", 'Bin gestresst! Später!', 'Kann jetzt nicht!', 'Nicht jetzt! Mach lieber deine Arbeit!', 'Junge, siehst du nicht, dass ich gerade voll unter Strom stehe?!'],
  nettNerven: ['Jetzt reicht\'s mit dem Gequatsche. Arbeite!', 'Hab ich dir doch gerade erst erzählt. Hörst du nicht zu?', 'Du laberst mir ein Ohr ab. Ran an die Flasche!'],
  // Ausraster, wenn es ihm zu viel wird (ab Wut 50, ausgelöst durch irgendeinen Ärger)
  zuViel: ['JETZT REICHT\'S MIR ABER!', 'Ich halt das hier nicht mehr aus! Was ist das hier für ein Zirkus?!', 'Noch so mein Ding und dann gibts Werkstattverbot!', 'Ich krieg gleich nen Hals! Echt jetzt!'],
  traeger: ['Nicht diesen Riesigen schweren Stahlträger anfassen! Das soll Torben machen!!', 'Finger weg von den Trägern! Das macht Torben.', 'Die Träger lässt du liegen. Das ist Torbens Job, nicht deiner!'],
  verstopft: {
    hilfe: ['OhManomanoman Ich war scheißen und jetzt ist alles verstopft!! ich hatte gestern Matjes vom letzten Jahr, ich dachte die gehen noch. Hol mal bitte den Pömpel der liegt im Regal.', 'Ach du Scheiße, die Wurst hängt quer. Hol mal den Pömpel, oben im Regal. Ich geh da nicht nochmal rein.'],
    danke: ['Läuft wieder! Geil, dann kann ich ja wieder Kaffee trinken.', 'Respekt. Hast du den Hecht einfach rausgefischt?'],
    selbst: ['Boah ist das widerlich...das sieht aus wie eine Kanalratte!', 'Keiner hilft mir. Dann pömpel ich eben selber.'],
    sauer: ['Nächstes Mal holst du den Pömpel, klar?! Auch das gehört zum Schweißkurs.', 'Das war ekelhaft. Und du hast nur zugeguckt!'],
    gespritzt: ['Läuft wieder, aber guck dir die Sauerei an! Da musst du nochmal ran.', 'Danke. Aber die Spritzer an der Wand machst du auch weg!'],
  },
  ofenBringen: ['Schön! Dann bring ihn mal her, ich will ihn in die Hand nehmen.', 'Na dann her damit! Hochheben und zu mir bringen.', 'Bring ihn rüber, dann gucken wir.'],
  nichtLackiert: ['Och Schimanski, der gammelt dir doch sofort weg. Ofenlack drauf, dann reden wir.', 'Ohne Lack geht der Ofen hier nicht aus der Werkstatt!', 'Lackieren fehlt noch. Ofenlack, mattschwarz!'],

  ende: {
    gut: 'Hm. Zeig mal her. ... naja ist okay aber nicht so gut wie meiner',
    mittel: 'Sieht scheisse aus aber ich hab nichts anderes erwartet',
    schlecht: 'Was soll das sein? Ein Ofen? Das ist ein haufen Schrott!',
  },
  rausgeflogen: 'DAS REICHT! RAUS! Raus raus raus raus raus!!!!! Hau ab und komm nie wieder!! und glaub jarnicht das du dein beschissenes geld wiederbekommst du Pfeife!!',
  traegerUnfall: {
    helfen: ['Na gut. Aber nur einen, ich hab Rücken.'],
    loslassen: ['Ah, die Hüfte! Ich muss loslassen! Pass auf!'],
    panik: ['Oh Fuck! Torben sowas passiert wenn man schnell macht!', 'Was mach ich denn jetzt?! Erste Hilfe! ERSTE HILFE!', 'Torben! Bleib liegen! Nicht bewegen! Oder doch?!'],
    erleichtert: ['Puh. Gut gemacht. Ich hätte das nicht gekonnt.'],
    selbst: ['So ne scheiße, dafür bin ich nicht ausgebildet was ist mit euch los!'],
  },
  // F1: Torben rastet aus und wirft Dinge; Dennis meckert über die Sauerei (je nach Wurfobjekt)
  // F3: Dennis reagiert auf David
  davidTisch: ['Am Wochenende sind Schweißkurse! Wie oft denn noch?!', 'Nein! Wochenende ist Kurs. Kauf dir einen Tisch!'],
  davidTuev: ['Ja David dann sieh zu! Ich kann nicht alles machen!'],
  torbenWirft: {
    tasse: ['Torben! Die Tasse war noch gut!'],
    werkzeug: ['Ey Torben, wie oft noch, hier wird nichts geworfen!'],
    flasche: ['keine Flaschen werfen Torben!'],
    spaghetti: ['Torben! Nudeln aus der Werkstatt!'],
  },
  // E2b: Joels Pritsche abschleppen
  pritsche: {
    joel: ['Joel und seine Pritsche. Nimm den Weidemann, aber fahr bloß vorsichtig!'],
    schaden: ['Was war das?! Das war die Ölwanne, oder?', 'Vorsichtig! Das ist kein Bagger-Wettbewerb!', 'Der Kühler! Jetzt ist auch noch der Kühler hin.'],
    geborgen: ['Steht wieder auf den Rädern. Gut gemacht.'],
    abgestellt: ['Da steht sie. Ordentlich. Respekt.', 'Na also, geht doch. Pritsche im Carport.'],
    abgestelltSchaden: ['Steht da, aber guck dir die Ölspur an. Na toll.'],
    sicherheit: ['Sag mal brennt ihr?? Joel ist runtergefallen! Wenn einer außen mitfährt, fährt man vorsichtig!', 'Hallo?! Sicherheit! Mit Leuten auf dem Tritt fährt man nicht gegen alles, was rumsteht!'],
    alterSchlupf: ['Den alten? Steht doch dran: lebensgefährlich! Für die Pritsche hält der vielleicht noch. Vielleicht.'],
  },
  // E3: Metall-Lieferung (Eisen Meyer), Jonas mit Augenklappe, Stangen mit Weidemann und Schlupf holen
  metall: {
    jonas: ['Ohne Brille geflext, da siehste was du davon hast... Jetzt läuft er rum wie ein Pirat.'],
    wo: ['Wo bleibt eigentlich die Metalllieferung?', 'Eisen Meyer wollte doch heute liefern. Wo ist mein Stahl?', 'Hat einer von euch meinen Stahl gesehen?'],
    anstoss: ['Pass auf mit den Stangen! Die sind sechstausend Milimeter breit!', 'Klong, klong, klong. Fahr doch nicht überall gegen!'],
    gerissen: ['Der alte Schlupf?! Was glaubst du, warum da ein Zettel dranhängt? Lebensgefährlich steht da! Kannst du nicht lesen?!', 'Sechs Meter Stahl auf meinem Hof verteilt! Mit dem alten Schlupf! Ich dreh durch!'],
    fertigGut: ['Stahl ist da, sauber einsortiert. So macht man das. Danke dir!', 'Na bitte. Alles im Metallcontainer, alles am Platz. Top.'],
    fertigNaja: ['Ist ja jetzt drin. Aber frag nicht, wie.', 'Na endlich. Hätte man auch gleich richtig machen können.'],
    falschSortiert: ['Wer hat denn die Träger zu den Flacheisen gelegt? Das sortier ich nachher selber um.'],
    gerutscht: ['Was scheppert da draußen? Hast du die Stangen verloren?'],
  },
  // Paket 10: Motorhaube für den Benz (Lieferung am Briefkasten, Schlüsseltresor, Weidemann, anbauen, Probefahrt)
  motorhaube: {
    da: ['Hörst du das? Der Laster! Meine neue Motorhaube ist da. Steht vorne am Briefkasten.'],
    sofort: ['Ofen hin oder her, die Haube kommt jetzt drauf. Sofort. Ich hab Rücken, also machst du das.'],
    code: ['Der Weidemann-Schlüssel hängt im Tresor am Carport. Code: zwei, acht, vier, sechs, fünf, null, Raute. Merk dir das!'],
    codeNochmal: ['Zwei, acht, vier, sechs, fünf, null, Raute. So schwer ist das nicht.'],
    falscherCode: ['Falsch getippt? Wenn das Ding gleich die Nachbarschaft zusammenpiept, bist du schuld.'],
    schluessel: ['Hast du den Schlüssel? Dann hol die Palette vom Briefkasten. Und wehe, die Haube fällt runter!'],
    wo: ['Wo bleibt meine Haube? Die steht da vorne nicht zum Angucken!', 'Was dauert denn da so lange? Das ist ein Hoflader, kein Rollator.'],
    abgestellt: ['Da ist sie. Wunderschön. Jetzt die Platte raus und die alte Haube ab. Ich kann mich nicht bücken, mein Rücken.'],
    ruecken: ['Mein Rücken... ich kann nicht mal die Schrauben angucken.', 'Ich würd ja helfen, aber dann lieg ich wieder flach.', 'Au. Nicht hingucken, mach weiter.'],
    ahnungslos: ['Welche Schrauben? Da sind Schrauben dran? Mach einfach.'],
    fertigGut: ['Guck dir das an. Wie neu! Der schönste Benz im ganzen Dorf.'],
    fertigNaja: ['Sitzt ein bisschen schief. Aber der Motor hat wieder ein Dach. Danke.'],
    probefahrt: ['Einmal um den Block. Ich muss ja wissen, ob die Haube hält.'],
    zurueck: ['Läuft wie ein Uhrwerk. Und jetzt zurück an den Ofen, der baut sich nicht von allein.'],
  },
  // E4: Mettenden grillen (Feuerschale draußen)
  grillen: {
    drauf: ['Mettenden. Gute Idee! Aber mach das Ding vorher sauber!'],
    daneben: ['Oh man Mach schnell 10 sekunden regel!'],
    fertigGut: ['Riecht gut! Kannste ab jetzt immer machen.'],
    fertigVerkohlt: ['Das ist Kohle, keine Wurst.'],
    fertigRoh: ['Digger die haben ja noch gar kein feuer gesehen!'],
    frage: ['Haste da noch eine über?'],
    bekommtGut: ['Mmmh. Siehste, geht doch.'],
    bekommtVerkohlt: ['N bisschen knusprig die kannste Jonny geben!'],
    bekommtRoh: ['Roh?! Willst du mich vergiften?'],
    keine: ['Alle weg? an mich hat wieder keiner gedacht ihr Penner!'],
    asche: ['Die ist wech, das kannste nochmal machen!'],
    wusch: ['WUSCH! Hahaha! So macht man ein Feuer an!'],
    feuerball: ['Bist du bescheuert?! Meine Augenbrauen! soll ich rumlaufen wie David?!'],
  },
};

// Alle Sätze flach mit ID, z. B. { id: 'fehler.brille.1', text: '...' }
export function alleSaetze() {
  const liste = [];
  (function sammeln(wert, pfad) {
    if (typeof wert === 'string') liste.push({ id: pfad, text: wert });
    // verschachtelte Listen (Telefonate: Gespräch G, Zeile Z) werden zu „telefon.G.Z“ (Paket Dennis-Aufnahmen 2)
    else if (Array.isArray(wert)) wert.forEach((t, i) => (Array.isArray(t) ? t.forEach((z, k) => liste.push({ id: `${pfad}.${i + 1}.${k + 1}`, text: z })) : liste.push({ id: `${pfad}.${i + 1}`, text: t })));
    else for (const [k, v] of Object.entries(wert)) sammeln(v, pfad ? `${pfad}.${k}` : k);
  })(ORIGINAL.DENNIS, '');
  return liste;
}

// Text -> ID, damit zu jedem gezeigten Satz die passende Aufnahme gefunden wird (beim ersten Aufruf gebaut)
let idZuText = null;
export function satzId(text) {
  idZuText ||= new Map(alleSaetze().map((s) => [s.text, s.id]));
  return idZuText.get(text) || null;
}

// Jonny (Zimmermann, Kumpel von Dennis)
export const JONNY = {
  angehoben: ['Ey! Ich hab mein Bier hier drin!', 'Wooah! Was soll das denn?!'],
  spueldienst: ['Spüldienst? Ich war doch letzte Woche erst dran!', 'Bin ich schon wieder dran kann doch gar nicht sein.'],
  quatschen: ['Wollen wir rummachen?', 'Komm mal her du süsse maus', 'Sägen ist Chefsache', 'Hast du mal Feuer?', 'Ey Wollen wir Schwerter kreuzen?'],
  leiter: ['Die Leiter von meinem Camper? ne die vergesse ich nicht.', 'Welche Leiter? Ach DIE. Ja, irgendwann.', 'Der Camper ist weg, aber die Leiter ist noch gut. Die bleibt hier.'],
  bierJa: ['eins ist keins sag ich immer.', 'gib her', 'Lecker Bierchen.'],
  bierSelbst: ['Ich hol nochmal eins', 'Das Bier schmeckt fast so gut wie Torben', 'Niergends schmeckts so gut, wies im grünen Drachen tut.'],
  sodbrennen: ['Uff. Sodbrennen. Ich glaub, ich geh nach Hause.', 'Oh Mann, mein Magen. Ich bin raus für heute.'],
  kitzeln: ['Kille kille, Dennis!', 'Dennis! Guck mal ... KITZEL!'],
  stoeren: ['Na, was schweißt du da? Zeig mal den Löres', 'Ey, hast du schon gehört, was Waldo gestern gemacht hat?', 'Sieht schief aus. Aber was weiß ich, ich bin Zimmermann.'],
  beleidigt: ['Pff. Dann eben nicht.', 'Okay, ich merk schon, du bist beschäftigt.'],
  leiterHolen: ['Ey! Da ist ja meine Leiter! Hilf mir mal schnell bitte.', 'Kannst du mir helfen? Das Teil habe ich 3 Jahre lang gesucht.'],
  leiterDanke: ['Danke! Die kommt jetzt endlich ans Auto.', 'Super, ganz stark!'],
  leiterNix: ['Na gut. Dann nächste Woche.', 'Egal, die hängt da ja gut.'],
  leiterRaus: ['So, ab in den Camper damit. Bis gleich!', 'Die nehm ich jetzt mit. Bevor der Alte wieder meckert.'],
  leiterKnall: ['Uff! Hätte man auch leiser machen können.', 'Ach du Scheiße. Ist sie noch ganz?'],
  raeuberleiter: ['Teamwork ist Dreamwork. Rauf mit dir!', 'Fuß in meine Hände. Ich halt dich. Glaub ich.'],
  raeuberFall: ['den Pimmel hab ich diesmal gerochen.', 'Wackelig, aber geschafft. Danke!'],
  spanngurt: ['Hab euch die Spanngurte vorne hingelegt bis später.'],
  feuer: ['Upsi. War ich das?', 'Die Kippe war doch aus! Glaub ich.'],
  hallo: ['Moin moin! Na, wird hier geschweißt? Ich guck nur mal.', 'Tach zusammen! Ich bin nur kurz hier. Ehrlich.'],
  bierNochNicht: ['Nee, ich bin doch gerade erst gekommen. Später vielleicht.', 'Jetzt noch nicht. Erst mal ankommen.'],
  raus: ['Ich guck mal kurz nach meinem Camper.', 'Bin mal kurz draußen, telefonieren.', 'Ich hol mir mal Kippen vom Kiosk.'],
  zurueck: ['Bin wieder da. Hab ich was verpasst?', 'So. Wo war ich?', 'Kiosk hatte zu. Egal.'],
  fahren: ['Ich dreh mal ne Runde mit dem Jeep.', 'Bin kurz Kippen holen.', 'Ich schau mal ob beim Event Team noch n Bier zu holen ist.'],
  // E4: Mettenden vom Grill
  mettende: { frage: ['Mhm ist da einer für mich dabei?'], gut: ['Boah, lecker. Danke dir!'], verkohlt: ['Schwarz wie meine Seele. Passt.'], roh: ['Die quiekt ja noch. Egal, her damit.'], keine: ['Alle weg? kannste noch welche holen?'] },
};

// Waldo (Kumpel, isst eigentlich immer)
export const WALDO = {
  spanngurt: ['Ich muss los mach ich vielleicht später.'],
  angehoben: ['Äh. Hallo? Ich bin hier noch drin.', 'Ey, mein Handy! Fast runtergefallen!'],
  spueldienst: ['Spülen? Okay, okay. Ich nehm die mit.', 'Ich? Schon wieder? ... Na gut.'],
  quatschen: ['Mmh. Willst du auch was?', 'Erstmal sitzen.', 'Wollen wir was essen gehen?', 'Schweißen macht hungrig. Auch vom Zugucken.'],
  pumpe: ['Dennis! DENNIS! Die Kackepumpe! Der Kacketank ist schon wieder voll! Ich muss umpumpen!', 'Dennis, schnell! Wo ist die Kackepumpe?! Der Tank läuft über!'],
  pumpeNicht: ['Hier ist sie nicht!', 'Wo ist das Ding?!'],
  pumpeDanke: ['Hab sie! Danke! Ich muss los, sonst schimmen die Würste bis zu Peter.', 'Hab Sie, wünscht mir Glück!'],
  sofaRunter: ['Schon gut, schon gut, ich geh ja.'],
  tschuess: ['So, ich bin dann mal wieder weg.', 'Okay, ich lass euch mal.', 'Tschö. Viel Spaß noch mit Opa Asmus.'],
  rausgeschickt: ['Ja ja, ich geh ja schon.', 'Pff. Ich wollte eh grad los.'],
  kruemel: ['Was? Wo? ... Ach, das spar ich mir für später.', 'Das ist kein Krümel, das ist Vorrat.', 'Lass mal, der Bart isst mit.'],
  antwort: ['Ich krümel doch gar nicht.', 'Ist doch nur ein Toast, Dennis!', 'Du fegst doch später eh.'],
  akkuFrage: ['Welcher Idiot hat den Akkuschrauber wieder im Regen liegen lassen, kann das mal einer reparieren bitte?', 'Dennis, der Akkuschrauber lag im Regen, ich hab n wichtigen Termin, machst du den heile?'],
  akkuTrotzdem: ['Ich leg ihn dir einfach mal auf die Werkbank, ja?', 'Ach komm, du kriegst das schon hin. Ich leg ihn dir hin.'],
  sofaNein: ['Ich sitz hier grad so gut.', 'Fünf Minuten noch, Dennis!', 'Das Sofa ist groß genug für zwei.'],
  sofaNein2: ['Mann, du bist heute wieder empfindlich.', 'Ich hab aber auch Mittag. Mampf.'],
  sofaGeschlichtet: ['Na gut, für dich. Ich geh ja schon.', 'Okay, okay. Schlaf schön, Dennis.'],
  sofaRaus: ['Ist ja gut! Nicht am Bart!', 'Pff. Ich komm nie wieder.'],
  pumpeZurueck: ['Hier, die Pumpe. Ist noch ein bisschen ... naja.', 'Einmal die Pumpe zurück, ich muss dringend los, ist noch bisschen dreckig...'],
  // E4: Mettenden vom Grill
  mettende: { frage: ['Ich wusste ich riech da was. Ist noch eine über?'], gut: ['Sehr gut. Content für mein Kanal'], verkohlt: ['Eher was für die Tonne, aber wir lassen nix verkommen.'], roh: ['Roh? Dann komm ich lieber gleich wieder.'], keine: ['Typisch. Ich komm immer zu spät.'] },
};

// Torben (Kumpel, erledigt die schweren Sachen, fährt alles, was Räder hat)
export const TORBEN = {
  angehoben: ['Haha! Höher du krankes Schwein!', 'Okay, okay, das ist sogar für mich zu viel.'],
  hallo: ['Moin! Ich bin nur kurz da. Wo steht der Hoflader?', 'Na, ihr kleinen Schweißhelden? Ich dreh nur mal ne Runde.'],
  tschuess: ['So, ich bin wieder weg. Bis später ihr Fickers', 'Tschö! Die Träger mach ich nächste Woche.'],
  spanngurt: ['Die Gurte vom Hänger leg ich mal hier hin.'],
  quatschen: ['Stahlträger? Ja, die mach ich. Bald.', 'Der Jeep geht ab, wenn man ihn lässt. Glaub mir.', 'Ich bin da nicht gegen gefahren zumindest hab ich nichts gemerkt.'],
  entdrosseln: ['Weil du so lieb fragst: zwei Kabel umstecken, fertig. Jetzt geht der richtig ab!', 'Na gut. Aber du hast das nicht von mir.'],
  schonEntdrosselt: ['Der ist schon offen. Schneller geht nicht, sonst brennt der Motor durch.', 'Mehr geht nicht. Der ist schon entdrosselt.'],
  rums: ['Wer hat die Scheiße hier in Weg gestellt!', 'Wo kommt das denn her?!', 'Hat keiner gesehen, oder?'],
  fahren: ['Ich mach mal ne Probefahrt.', 'Mal gucken, was der Jeep heute schafft.', 'Ich stell mal den Hoflader um.'],
  traegerHilfe: ['Dennis, pack mal an hier. Ich will hier diesen Hitler-Träger rausbringen.'],
  aua: ['AAAH! MEIN FINGER! Verfickte Scheiße!!', 'Aua aua aua ... der ist platt! HITLER!'],
  danke: ['Danke dir. Ich leg mich kurz aufs Sofa ...'],
  verband: ['Der Verband bleibt jetzt dran. Ehrenzeichen.'],
  // F1: Choleriker
  wut: ['Wer hat das hier hingestellt?!', 'So eine Scheiße!', 'Ich dreh gleich durch!', 'Immer ich! Immer ich!', 'Verdammte Kacke, das gibt es doch nicht!'],
  essen: ['Mhm. kleiner schwanz, schnell gelutscht.', 'Nudeln gehen immer.'],
  // E4: Mettenden vom Grill
  mettende: { frage: ['Mettenden! Gib mir zwei!'], gut: ['Läuft! Danke!'], verkohlt: ['Krosser geht nicht, ich nehm sie trotzdem.'], roh: ['Ich ess alles. Auch roh.'], keine: ['Was, schon alle?!'] },
};

// F3: David (Zimmerer, Hund Coco, dreht seine Zigaretten selbst)
export const DAVID = {
  hallo: ['Coco, sitz! sitz. sitz. sitz. coco sitz. siiiitz, COCO SITZ!', 'Na ihr?! Was wird denn hier geschweißt?'],
  halloOhneHund: ['Moin zusammen!', 'Na? Läuft?'],
  gassi: ['So, Coco muss mal. Ich geh kurz Gassi.', 'Coco! Komm, wir gehen raus.'],
  zurueck: ['So, Coco hat ihr Geschäft gemacht.'],
  zange: ['Ah da ist ja die Rohrzange. Die nehm ich mir mal kurz.', 'Wem gehört die Rohrzange? Egal.'],
  zangeZurueck: ['So, hängt wieder.', 'Zurück an ihren Platz. Ordnung muss sein.'],
  tuev: ['Dennis! Der Feuerlöscher ist seit zwei Jahren nicht mehr geprüft! Das Schild ist abgelaufen!', 'TÜV abgelaufen. Na super. Wenn es brennt, sprühen wir mit Hoffnung.'],
  tisch: ['Dennis, kann ich mir am Wochenende ein Tischgestell schweißen? Dauert auch nicht lange.', 'Sag mal Dennis, ist die Werkstatt am Wochenende frei? Ich bräuchte ein Tischgestell.'],
  rauchen: ['Kurze Pause? Ich dreh mir eine.', 'Jonny, rauchen wir eine?'],
  tschuess: ['So, ich muss weiter. Bis dann!'],
  // E4: Mettenden vom Grill
  mettende: { frage: ['Lecker, grillst du? Haste eine für mich?'], gut: ['Top, danke! Coco kriegt das Ende.'], verkohlt: ['Die kann ich nichtmal Coco geben.'], roh: ['Da geht noch was!'], keine: ['Schon weg die hat bestimmt Jonny alle gefressen.'] },
};

// Kumpels mit Spüldienst (Jonas, David, Joel): vorläufige Sätze, bis die Figuren eine eigene Rolle bekommen
export const KUMPEL = {
  hallo: ['Moin! Ich hol mir nur kurz nen Kaffee.', 'Na? Alles klar hier?'],
  quatschen: ['Läuft bei dir? Sieht gut aus.', 'Ich bin nur kurz hier, Kaffee holen.', 'Dennis guckt schon wieder so. Ich sag nix.'],
  spueldienst: ['Ja, ja, ich mach ja schon. Gib her.', 'Oh Mann. Okay, ich nehm die mit in die Küche.'],
  // E4: Mettenden vom Grill
  mettende: { frage: ['Grillst du? Kann ich eine haben?'], gut: ['Danke, ist richtig gut!'], verkohlt: ['Bisschen dunkel, aber geht.'], roh: ['Noch roh. Ich warte lieber.'], keine: ['Alle weg? Schade.'] },
};

// E2b: Joel (bisher Platzhalter) braucht Hilfe mit seiner umgekippten Pritsche
export const JOEL = {
  hallo: ['Jo, der Prakti hat die Pritsche zerlegt, ich brauch mal Hilfe beim abschleppen.'],
  bitte: ['Kannst du mit dem Weidemann kommen? Ich stell mich außen drauf.', 'Den Schlupf nicht vergessen! Der ist in der Werkstatt unten im Regal.'],
  aufsteigen: ['Ich halt mich hier fest. fahr vorsichtig.'],
  fahrt: ['Nicht so schnell! Ich fall hier gleich runter!', 'Uiii, das ist besser als Kirmes.'],
  angekommen: ['Da liegt sie, oh man... Vorsichtig anheben, ja?'],
  ohneSchlupf: ['Hast du keinen Schlupf mitgebracht? na super, dann einmal zurück zur Werkstatt...'],
  schaden: ['Ouh, das wird teuer.', 'Oh nee, nicht der Kühler!'],
  gut: ['Super! Sie steht wieder.'],
  abschleppen: ['Ich setz mich rein und lenk.'],
  abgestellt: ['Geil, besser als der Prakti.'],
  nixPassiert: ['Nix passiert! Alles gut.', 'Geht schon, geht schon. Nur der Ellenbogen.'],
};

// E3: Jonas (bisher Platzhalter) sagt Bescheid, dass das Eisen da ist. Er trägt eine weiße Augenklappe (ohne Brille geflext).
export const JONAS = {
  hallo: ['Moin! Lieferung von Eisen Meyer liegt an der Straße vorne.'],
  bitte: ['Kannst du das holen? Ich seh gerade nicht so gut.', 'Hab ohne Brille geflext. Dennis hat mir schon den Einlauf des Jahres verpasst.'],
  tipp: ['Nimm den Weidemann und häng einen Schlupf vorne an die Gabel. Den neuen aus dem Regal, ne?'],
  nachfrage: ['Und, hast du den Stahl schon geholt?', 'Liegt das Eisen immer noch oben an der Straße?', 'Ich würd ja helfen, aber ich seh nur die Hälfte.'],
  danke: ['Stark, danke dir! Dafür geb ich einen aus im Pub nächsten Donnerstag.'],
  gerissen: ['Ach du Scheiße. War das der alte Schlupf?'],
  auge: ['Frag nicht. Funke ins Auge. Die Brille lag daneben.'],
};

// ---------- Im Spiel ausgeschaltete Sätze (Sheet „Im Game (ja/nein)“ = nein, Liste in imgame.js) ----------
// Die Sätze bleiben oben stehen (Schlüssel und Nummern ändern sich nie). Hier wird nur ihr Text im Spiel geleert (''):
// Positionen in den Listen bleiben gleich (manche Stellen nehmen gezielt [0] oder [1]), gewählt wird ein leerer Satz nie,
// und wo trotzdem einer ankommt, bleibt es still (keine Blase, kein Ton, kein Gebrabbel). alleSaetze() und satzText()
// sehen weiter den vollständigen Stand (Nummerierung der Aufnahmen, Testmenü).
const FIGUREN = { jonny: JONNY, waldo: WALDO, torben: TORBEN, david: DAVID, kumpel: KUMPEL, joel: JOEL, jonas: JONAS };
// vollständiger Stand (vor dem Ausschalten), z. B. für tools/excel_abgleich: { DENNIS, JONNY, WALDO, … }
const ORIGINAL = JSON.parse(JSON.stringify({ DENNIS, ...Object.fromEntries(Object.entries(FIGUREN).map(([k, v]) => [k.toUpperCase(), v])) }));
export function vollerStand() { return ORIGINAL; }
// ID -> [Behälter, Schlüssel] im übergebenen Stand (Dennis ohne Vorsilbe, andere mit „jonny.“ usw.; Zahlen zählen ab 1)
function finde(id, stand) {
  const teile = id.split('.');
  let wert = FIGUREN[teile[0]] ? stand[teile.shift().toUpperCase()] : stand.DENNIS;
  for (let i = 0; i < teile.length; i++) {
    const k = Array.isArray(wert) && /^\d+$/.test(teile[i]) ? Number(teile[i]) - 1 : teile[i];
    if (wert == null || !(k in Object(wert))) return null;
    if (i === teile.length - 1) return typeof wert[k] === 'string' ? [wert, k] : null;
    wert = wert[k];
  }
  return null;
}
// Text zu einer Satz-ID (vollständiger Stand), null wenn es die ID nicht gibt
export function satzText(id) {
  const f = finde(id, ORIGINAL);
  return f ? f[0][f[1]] : null;
}
const AUS_SET = new Set(AUS);
export function istAus(id) { return AUS_SET.has(id); }
const LIVE = { DENNIS, JONNY, WALDO, TORBEN, DAVID, KUMPEL, JOEL, JONAS };
for (const id of AUS) { const f = finde(id, LIVE); if (f) f[0][f[1]] = ''; }
