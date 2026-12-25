// De site in het Nederlands. English on the left, Dutch on the right. Everything not in here stays English.
(() => {
const D = {
// top
'MERRY CHRISTMAS 2026': 'VROLIJK KERSTFEEST 2026',
'From Remco. It is a card, but you can throw a ball at it.': 'Van Remco. Het is een kerstkaart, maar je kunt er een bal tegenaan gooien.',
'DRAG THE SNOW: BUILD A SNOWMAN, THEN BOWL IT OVER': 'SLEEP DE SNEEUW: MAAK EEN SNEEUWPOP EN KEGEL HEM OM',
'WARNING: THERE IS A CHAIR ON THE LANE. WE KNOW.': 'LET OP: ER STAAT EEN STOEL OP DE BAAN. WETEN WE.',
'THROW THE BALL': 'GOOI DE BAL',
'It is today. You may now open the chair.': 'Het is vandaag. Je mag de stoel nu uitpakken.',
'Last game of the year. No pressure.': 'Laatste potje van het jaar. Geen druk.',
'Yes, still up. So is your tree.': 'Ja, hij hangt er nog. Jouw boom staat er ook nog.',
'WARNING: THERE ARE NOW TWO CHAIRS.': 'LET OP: HET ZIJN NU TWEE STOELEN.',
'WARNING: STOP PRESSING THE WARNING.': 'LET OP: NIET OP DE WAARSCHUWING DRUKKEN.',
'WARNING: KEVIN HAS SEEN THIS.': 'LET OP: KEVIN HEEFT DIT GEZIEN.',
'WARNING: THIS SIGN IS ALSO IN THE WAY.': 'LET OP: DIT BORD STAAT OOK IN DE WEG.',
'Bowling with real physics. Santa is standing, we used his chair.': 'Bowlen met echte natuurkunde. De Kerstman staat, wij hebben zijn stoel.',
'Bowling with real physics. And a chair in the way.': 'Bowlen met echte natuurkunde. En een stoel in de weg.',
'WATCH THE TRAILER': 'BEKIJK DE TRAILER',
'PRESS THE BAUBLE': 'DRUK OP DE KERSTBAL', 'PRESS THE BALL': 'DRUK OP DE BAL',
'UNWRAP AND PLAY': 'PAK UIT EN SPEEL', 'PLAY FREE': 'GRATIS SPELEN',
'CHRISTMAS': 'KERST', 'NORMAL-ISH': 'BEST NORMAAL',
'THERE IS MORE': 'MEER',
// three ways
'Three ways to ruin Christmas dinner': 'Drie manieren om het kerstdiner te verpesten',
'Three ways to lose your dignity': 'Drie manieren om jezelf voor schut te zetten',
'Beat 8 rivals. One of them is Grandma, and she has been practising.': 'Versla 8 rivalen. Een ervan is oma, en die heeft geoefend.',
'Beat 8 rivals, one after another. Kevin is the easy one. Kevin knows.': 'Versla 8 rivalen, een voor een. Kevin is de makkelijke. Kevin weet dat.',
'PLAY THIS': 'DIT SPELEN',
'43 tiny disasters, three stars each. Batteries not included.': '43 kleine rampen, drie sterren per stuk. Exclusief batterijen.',
'43 tiny disasters, three stars each. One involves a bathtub.': '43 kleine rampen, drie sterren per stuk. Eentje met een badkuip.',
'2 Players': '2 spelers',
'Settle who does the dishes. Both get the same amount of trouble.': 'Beslis wie de afwas doet. Jullie krijgen allebei evenveel ellende.',
'One screen, taking turns, and one friendship at risk.': 'Eén scherm, om de beurt, en één vriendschap op het spel.',
// new
'Fresh out of the oven': 'Vers uit de oven', 'New, and slippery': 'Nieuw, en glad',
'WHAT IS NEW, IN ONE MINUTE AND A BIT': 'WAT IS ER NIEUW, IN IETS MEER DAN ÉÉN MINUUT',
'PRESS THIS BAUBLE TOO': 'DRUK OOK OP DEZE KERSTBAL', 'PRESS THIS BALL TOO': 'DRUK OOK OP DEZE BAL',
'In this episode': 'In deze aflevering',
'Oil on the lane': 'Olie op de baan', 'A machine with no friends': 'Een machine zonder vrienden', 'An arrow that says nothing': 'Een pijl die niks zegt', 'A bag, with a handle': 'Een tas, met een hengsel', 'Pins that learn': 'Pins die leren',
'A duck, exactly there': 'Een eend, precies daar', 'New insides for your ball': 'Nieuw binnenwerk voor je bal',
'Pranks for people you like': 'Streken voor mensen die je mag', 'Kevin, on a leaderboard': 'Kevin, op een ranglijst',
'There is real oil on this lane': 'Er ligt echte olie op deze baan',
'Real bowling lanes are oiled. True story, ask anybody in ugly shoes. On oil your ball slides. On dry wood it grips and curves.': 'Echte bowlingbanen worden geolied. Echt waar, vraag het iemand met lelijke schoenen. Op olie glijdt je bal. Op droog hout krijgt hij grip en draait hij weg.',
'Every ball takes some oil with it and leaves a': 'Elke bal neemt olie mee en laat een', 'pale streak': 'bleke streep',
'. Throw the same shot again and it curves more. And more. And more. By ball five you are hitting the neighbours.': ' achter. Gooi je weer hetzelfde, dan draait hij verder weg. En verder. En verder. Bij bal vijf raak je de buren.',
'That oil has to go somewhere. Your ball shoves it aside, so keep throwing from right to left and it all': 'Die olie moet ergens heen. Je bal duwt hem opzij. Gooi je steeds van rechts naar links, dan',
'piles up on the left': 'hoopt alles zich links op',
'. Throw from the other side to shove it back.': '. Gooi vanaf de andere kant om het terug te duwen.',
'The arrow shows your throw on a fresh lane and keeps quiet about the rest. Reading the lane is your job. Not in the mood? Turn on': 'De pijl laat je worp zien op een verse baan en zwijgt over de rest. De baan lezen is jouw werk. Geen zin in? Zet', 'HINT': 'HINT', 'under DISPLAY and it tells you everything.': 'aan onder DISPLAY, dan vertelt hij alles.',
'The arrow also counts the worn oil. We will not tell': 'De pijl rekent de versleten olie mee. Wij zeggen niks',
'Too dry? Buy a can of': 'Te droog? Koop een blik', 'lane oil': 'baanolie',
'in the shop, 12 empties, also halfway a match. A small machine comes and makes the lane like new. For your rival too, sorry. Once a game. It does not say hello.': 'in de winkel, voor 12 lege blikjes, ook halverwege een potje. Er komt een machientje dat de baan weer als nieuw maakt. Ook voor je rivaal, sorry. Eén keer per potje. Het zegt geen gedag.',
'OIL: SLIDES': 'OLIE: GLIJDT', 'DRY: CURVES': 'DROOG: DRAAIT', 'DOTS: 1ST BALL': 'STIPPELS: BAL 1', 'RED: SAME THROW, LATER': 'ROOD: ZELFDE WORP, LATER',
'BLUE: THE OIL WENT HERE, IT SLIDES': 'BLAUW: HIER LIGT DE OLIE, GLAD', 'PALE: NO OIL LEFT, IT CURVES': 'BLEEK: OLIE WEG, HIJ DRAAIT',
'STRAIGHT: BRAKES A BIT, NO CURVE': 'RECHT: REMT IETS, DRAAIT NIET', 'CURVE: ONLY FEELS IT WHILE CROSSING': 'CURVE: ALLEEN BIJ HET OVERSTEKEN',
'The oil moves. Same shot, dry line, and a puddle right next to it.': 'De olie beweegt. Zelfde worp, droge lijn, en een plas er pal naast.',
'Crossing an old streak. Dry wood brakes a straight ball. It does not steer it.': 'Een oude streep oversteken. Droog hout remt een rechte bal. Sturen doet het niet.',
// places
'Five places to hide from the family': 'Vijf plekken om je voor de familie te verstoppen', 'Five places to miss a pin': 'Vijf plekken om een pin te missen',
'The street': 'De straat', 'Parking: no.': 'Parkeren: nee.', 'BOWL HERE': 'HIER BOWLEN',
'Ice rink': 'IJsbaan', 'Your ball has other plans.': 'Je bal heeft andere plannen.',
'Rooftop': 'Dakterras', 'Mind the wind. And the edge.': 'Let op de wind. En de rand.',
'Aisle 7': 'Gangpad 7', 'Clean-up requested.': 'Wil iemand even dweilen.',
'The moon': 'De maan', 'Gravity sold separately.': 'Zwaartekracht apart verkrijgbaar.',
// reasons
'For under the tree': 'Voor onder de boom', 'Reasons to keep going': 'Redenen om door te gaan',
'Leaderboard': 'Ranglijst',
'All time, this week and today. No account, just a nickname. Beat Kevin before dinner.': 'Ooit, deze week en vandaag. Geen account, alleen een bijnaam. Versla Kevin voor het eten.',
'All time, this week and today. No account, just a nickname. Kevin is on it. Low.': 'Ooit, deze week en vandaag. Geen account, alleen een bijnaam. Kevin staat erop. Onderaan.',
'SEE WHO WINS': 'WIE STAAT ER BOVENAAN',
'The shop': 'De winkel',
'22 balls, 10 trails, hats for the pins and cards to go. You pay in empty cans, like Santa.': '22 ballen, 10 sporen, hoedjes voor de pins en kaarten voor onderweg. Je betaalt met lege blikjes, net als de Kerstman.',
'22 balls, 10 trails, hats for the pins and cards to go. You pay in empty cans and you get a receipt. Classy.': '22 ballen, 10 sporen, hoedjes voor de pins en kaarten voor onderweg. Je betaalt met lege blikjes en je krijgt een bonnetje. Chic.',
'GO SHOPPING': 'GA WINKELEN',
'Your bag': 'Je tas',
'Everything you own is in here. Tap it, use it, also halfway a match. With 2 players you each get a bag. No sharing.': 'Alles wat van jou is zit hierin. Tik erop en je gebruikt het, ook halverwege een potje. Met 2 spelers krijgt ieder een eigen tas. Delen mag niet.',
'Everything you own is in here. Tap it, use it, also halfway a match. It has a handle.': 'Alles wat van jou is zit hierin. Tik erop en je gebruikt het, ook halverwege een potje. Er zit een hengsel aan.',
'OPEN THE BAG': 'OPEN DE TAS',
// numbers
'Also in the box': 'Ook in de doos', 'Also included, sorry': 'Zit er ook bij, sorry',
'Some help you. The rest you give to somebody else.': 'Sommige helpen je. De rest geef je aan een ander.',
'Balls in the shop': 'Ballen in de winkel', 'Plus insides that change how it rolls, and pranks for your rival.': 'Plus binnenwerk waardoor hij anders rolt, en streken voor je rivaal.',
'Side quests': 'Klusjes', 'Three at a time. At least one involves a cat.': 'Drie tegelijk. In minstens één zit een kat.',
'Rivals': 'Rivalen', 'They get better, they pick the lane, and they own the leaderboard. Until you put your score on it.': 'Ze worden steeds beter, ze kiezen de baan en ze staan boven je op de ranglijst. Tot jij je score erop zet.',
'Things in the way': 'Dingen in de weg', 'Furniture, weather, ducks. We stopped counting, they did not.': 'Meubels, weer, eenden. Wij zijn gestopt met tellen, zij niet.',
'Chairs you may keep': 'Stoelen die je mag houden', 'Please put it back when you are done.': 'Graag terugzetten als je klaar bent.',
// how to
'How to throw': 'Zo gooi je', 'With a mouse': 'Met een muis', 'On a phone': 'Op een telefoon', 'Too much?': 'Te veel?',
'1. Move': '1. Plek', 'Drag the ball left or right': 'Sleep de bal naar links of rechts', '2. Curve': '2. Curve', 'Hold the right button and slide': 'Houd de rechterknop vast en schuif',
'3. Aim': '3. Richten', 'Point at the lane': 'Wijs op de baan', '4. Throw': '4. Gooien', 'Hold the left button, let go': 'Houd de linkerknop vast, laat los',
'Drag the ball sideways': 'Sleep de bal opzij', 'Set the curve bar': 'Zet de curvebalk goed', '3. Throw': '3. Gooien', 'Swipe up the lane, towards your target': 'Veeg omhoog over de baan, richting je doel',
'Or': 'Of', 'Hold the power bar and let go': 'Houd de krachtbalk vast en laat los',
'Off means plain bowling. Coward.': 'Uit is gewoon bowlen. Lafaard.', 'Quality': 'Kwaliteit', 'Lower it if your phone sweats': 'Zet hem lager als je telefoon zweet',
'Real reflections, for bored graphics cards': 'Echte weerspiegelingen, voor videokaarten die zich vervelen', 'Xmas': 'Kerst', 'Also works in July': 'Werkt ook in juli',
// take home
'Take it home': 'Neem het mee naar huis',
'Install the game as an app. It gets its own icon, fills the whole screen and also works without internet: in the train, on a plane, at a boring party.': 'Installeer het spel als app. Het krijgt een eigen icoon, vult je hele scherm en werkt ook zonder internet: in de trein, in het vliegtuig, op een saai feestje.',
'INSTALL THE GAME': 'INSTALLEER HET SPEL', 'INSTALLED': 'GEÏNSTALLEERD',
'Rather have files? The Windows exe, an offline version for Mac and Linux, both trailers and the manual are on': 'Liever bestanden? De exe voor Windows, een offline versie voor Mac en Linux, beide trailers en de handleiding staan op',
'Look for the chair on the ball. It is yours now.': 'Zoek de stoel op de bal. Hij is nu van jou.', 'No hard feelings. The chair is a bit sad.': 'Geeft niks. De stoel is wel een beetje verdrietig.',
'On iPhone and iPad: open this page in Safari, tap Share, then "Add to Home Screen".': 'Op iPhone en iPad: open deze pagina in Safari, tik op Deel en dan op "Zet op beginscherm".',
'Open the browser menu (three dots) and choose "Install app" or "Add to Home screen".': 'Open het menu van je browser (drie puntjes) en kies "App installeren" of "Toevoegen aan startscherm".',
'Firefox cannot install web apps on most computers. Chrome or Edge can. It is not personal.': 'Firefox kan op de meeste computers geen webapps installeren. Chrome en Edge wel. Het is niet persoonlijk.',
'In Safari on a Mac: choose File, then "Add to Dock".': 'In Safari op een Mac: kies Archief en dan "Voeg toe aan Dock".',
'Look for the install icon at the end of the address bar, or "Install" in the browser menu. No icon? Then you may already have it.': 'Zoek het installatie-icoon rechts in de adresbalk, of "Installeren" in het menu van je browser. Geen icoon? Dan heb je hem misschien al.',
// the chair
'This is the chair': 'Dit is de stoel', 'Please do not touch the chair.': 'Niet aan de stoel komen, alsjeblieft.',
'You touched the chair.': 'Je kwam aan de stoel.', 'Again? It was standing there so nicely.': 'Alweer? Hij stond er net zo netjes.', 'The chair has called its lawyer.': 'De stoel heeft zijn advocaat gebeld.',
'That is a chair, not a pin.': 'Dat is een stoel, geen pin.', 'Santa was about to sit on that.': 'De Kerstman wilde daar net gaan zitten.', 'It is lying down now. It needed that.': 'Hij ligt nu even. Dat had hij nodig.',
'Thank you. Now leave it.': 'Dank je. En nu afblijven.', 'Back where it belongs: in the way.': 'Terug waar hij hoort: in de weg.', 'Very responsible. Suspiciously responsible.': 'Heel netjes. Verdacht netjes.',
'The chair forgives you. For now.': 'De stoel vergeeft je. Voorlopig.', 'You are better at this than Kevin.': 'Jij bent hier beter in dan Kevin.',
'BOWL THIS WEBSITE': 'KEGEL DEZE WEBSITE OM', 'GUTTER. TRY AGAIN': 'GOOT. NOG EENS', 'SPARE THE WEBSITE': 'SPAAR DE WEBSITE', 'AGAIN, BUT HARDER': 'NOG EENS, MAAR HARDER', 'STRIKE. PROBABLY': 'STRIKE. WAARSCHIJNLIJK',
'STOP WISHING ME A MERRY CHRISTMAS': 'STOP MET MIJ EEN VROLIJK KERSTFEEST WENSEN', 'STILL CHRISTMAS': 'NOG STEEDS KERST',
'NO, REALLY, STOP': 'NEE, ECHT, STOP', 'I SAID STOP': 'IK ZEI STOP', 'WHO MADE THIS': 'WIE HEEFT DIT GEMAAKT', 'STOP IT, REMCO': 'HOU OP, REMCO', 'OK, ONE MORE': 'OKÉ, NOG EENTJE',
'FINE, I WILL PLAY': 'GOED DAN, IK SPEEL WEL', 'PLAY': 'SPEEL',
// the bottom
'Gutter Funk, a game by Remco Consten. Runs in your browser, happiest on a computer with a graphics card. No pins were asked.': 'Gutter Funk, een spel van Remco Consten. Draait in je browser, het liefst op een computer met een videokaart. De pins is niks gevraagd.',
'Code by Claude Opus 5.6, which has never held a bowling ball. It shows.': 'Code van Claude Opus 5.6, dat nog nooit een bowlingbal heeft vastgehouden. Dat zie je.',
'Manual': 'Handleiding', 'Releases': 'Versies', 'Something broken?': 'Iets stuk?', 'HEY.': 'HÉ.',
// loose talk
'WHO DID THAT?': 'WIE DEED DAT?', 'YOU TURNED OFF CHRISTMAS.': 'JE HEBT KERST UITGEZET.', 'NICE TRY.': 'LEUK GEPROBEERD.',
'IT IS NOT A BUTTON.': 'HET IS GEEN KNOP.', 'NOW LOOK.': 'KIJK NOU.', 'PUT IT BACK.': 'ZET TERUG.', 'IMAGINE A LOT OF CHAIRS.': 'STEL JE HEEL VEEL STOELEN VOOR.', 'YOU ASKED FOR IT.': 'JE VROEG EROM.',
// the duck
'QUACK.': 'KWAK.', 'I LIVE HERE.': 'IK WOON HIER.', 'NOT A PIN.': 'GEEN PIN.', 'BREAD?': 'BROOD?', 'QUACK, BUT LOUDER.': 'KWAK, MAAR HARDER.', 'KEVIN OWES ME MONEY.': 'KEVIN IS MIJ GELD SCHULDIG.',
'I WAS WALKING HERE.': 'IK LIEP HIER.', 'WHO TURNED OFF THE LIGHT?': 'WIE DEED HET LICHT UIT?', 'NOT A PIN. WE DISCUSSED THIS.': 'GEEN PIN. HIER HEBBEN WE HET OVER GEHAD.', 'IT IS NICE DOWN THERE.': 'HET IS BEST GEZELLIG DAAR BENEDEN.', 'I AM TELLING KEVIN.': 'IK ZEG HET TEGEN KEVIN.',
'BRRR.': 'BRRR.', 'I AM A SNOW DUCK NOW.': 'IK BEN NU EEN SNEEUWEEND.', 'COLD. VERY COLD.': 'KOUD. HEEL KOUD.', 'THIS IS NOT WATERPROOF.': 'DIT IS NIET WATERDICHT.',
'HA. HELMET.': 'HA. HELM.', 'I BOUGHT A HELMET.': 'IK HEB EEN HELM GEKOCHT.',
'FITS PERFECTLY.': 'ZIT ALS GEGOTEN.', 'RECYCLING. FINALLY.': 'STATIEGELD. EINDELIJK.', 'IS IT MY BIRTHDAY?': 'BEN IK JARIG?', 'I AM THE TRAFFIC NOW.': 'IK BEN NU HET VERKEER.', 'STICKY.': 'PLAKT.', 'THIS IS A HELMET, RIGHT?': 'DIT IS TOCH EEN HELM?',
'FINALLY. A CHAIR.': 'EINDELIJK. EEN STOEL.', 'THIS IS MY SONG.': 'DIT IS MIJN NUMMER.', 'I AM NOT A PIN.': 'IK BEN GEEN PIN.', 'OW. SPARE ME.': 'AU. SPAAR ME.', 'DAD?': 'PAPA?', 'YOU ARE VERY QUIET.': 'WAT BEN JIJ STIL.',
'PUT ME DOWN.': 'ZET ME NEER.', 'I HAVE A WALK TO FINISH.': 'IK WAS AAN HET WANDELEN.', 'NOT THE FACE.': 'NIET HET GEZICHT.', 'I AM CALLING KEVIN.': 'IK BEL KEVIN.', 'HEAVY, RIGHT?': 'ZWAAR, HÈ?',
'SEE? I CAN FLY.': 'ZIE JE? IK KAN VLIEGEN.', 'NEVER AGAIN.': 'NOOIT MEER.', 'THAT WAS ON PURPOSE.': 'DAT WAS EXPRES.', 'TEN OUT OF TEN LANDING.': 'LANDING: EEN TIEN.', 'THE DIET STARTS TOMORROW.': 'MORGEN BEGIN IK MET LIJNEN.',
// snow
'RUDE.': 'ONBELEEFD.', 'I HAD PLANS.': 'IK HAD PLANNEN.', 'TELL MY CARROT I LOVE IT.': 'ZEG MIJN WORTEL DAT IK VAN HEM HOU.', 'KEVIN SENT YOU, RIGHT?': 'KEVIN STUURDE JE, HÈ?', 'OK. SPRING IS EARLY.': 'OKÉ. VROEGE LENTE.',
'HELLO. ANY CHAIRS HERE?': 'HALLO. ZIJN HIER STOELEN?', 'I CANNOT FEEL MY LEGS.': 'IK VOEL MIJN BENEN NIET.', 'IS THIS THE BOWLING?': 'IS DIT DE BOWLINGBAAN?', 'NICE HAT. WAIT, MINE?': 'LEUKE HOED. WACHT, VAN MIJ?', 'DO NOT TURN ON THE HEATING.': 'LAAT DE VERWARMING UIT.', 'I AM ALREADY BETTER THAN KEVIN.': 'IK BEN NU AL BETER DAN KEVIN.',
'THAT IS A TOWER.': 'DAT IS EEN TOREN.', 'TOO MUCH CHRISTMAS DINNER.': 'TE VEEL GOURMET.', 'MY HEAD IS TOO BIG.': 'MIJN HOOFD IS TE GROOT.', 'NEEDS A HAT.': 'ER MOET EEN HOED OP.', 'HALF A MAN. KEEP GOING.': 'EEN HALVE MAN. GA DOOR.', 'ALMOST SOMEBODY.': 'BIJNA IEMAND.',
'YOU MADE ME. NOW WHAT?': 'JE HEBT ME GEMAAKT. EN NU?', 'TEN OF US. WE WANT CHAIRS.': 'WE ZIJN MET Z\'N TIENEN. WE WILLEN STOELEN.',
'GUTTER.': 'GOOT.', 'MISSED EVERYTHING. WELL DONE.': 'ALLES GEMIST. KNAP HOOR.', 'THE BALL WALKED HOME.': 'DE BAL IS NAAR HUIS GELOPEN.', 'STRIKE.': 'STRIKE.', 'SPARE ME.': 'SPAAR ME.',
'TOO BIG.': 'TE GROOT.', 'AVALANCHE.': 'LAWINE.', 'IT GOT AWAY FROM YOU.': 'DIE BEN JE KWIJT.', 'GREEDY.': 'HEBBERD.', 'SNOW HAS LIMITS.': 'SNEEUW HEEFT GRENZEN.', 'YOUR TURN. DRAG THE SNOW': 'JOUW BEURT. SLEEP DE SNEEUW',
// loose junk
'STRIKE. TELL KEVIN.': 'STRIKE. VERTEL HET KEVIN.', 'STRIKE. ON A WEBSITE.': 'STRIKE. OP EEN WEBSITE.', 'SPARE.': 'SPARE.', 'FINALLY.': 'EINDELIJK.', 'THE PINS ARE FINE, THANKS.': 'MET DE PINS GAAT HET PRIMA, DANK JE.',
'KEVIN GETS 3.': 'KEVIN GOOIT ER 3.', 'THEY ARE LAUGHING.': 'ZE LACHEN JE UIT.', 'SO CLOSE. NOT REALLY.': 'SCHEELDE NIKS. NOU JA, VEEL.',
'MELON DOWN.': 'MELOEN NEER.', 'THAT WAS LUNCH.': 'DAT WAS DE LUNCH.', 'SPLAT.': 'PLETS.', 'ROLL ME': 'ROL MIJ',
// tab and labels
'Merry Christmas 2026 from Remco': 'Vrolijk kerstfeest 2026 van Remco', 'The chair misses you': 'De stoel mist je',
'Play the trailer': 'Speel de trailer af', 'Play the video about what is new': 'Speel de video af over wat er nieuw is', 'Christmas mode': 'Kerststand', 'The Christmas trailer': 'De kersttrailer', 'The original trailer': 'De gewone trailer', 'What is new in the game': 'Wat er nieuw is in het spel',
'The chair. Press to knock it over or put it back.': 'De stoel. Druk om hem om te gooien of terug te zetten.', 'A duck. Press to talk to it.': 'Een eend. Druk om met hem te praten.',
'Presents flying out of a strike in Turf War': 'Cadeaus vliegen rond bij een strike in Turf War', 'Pins flying during a Turf War match': 'Pins vliegen rond tijdens een potje Turf War', 'A Dares challenge in the snow': 'Een Dares-opdracht in de sneeuw', 'A ball that just flew through a hoop in Dares': 'Een bal die net door een hoepel vloog in Dares', 'The two player results board': 'De uitslag van een potje met twee spelers',
'The street lane, dressed for Christmas': 'De straatbaan in kerstsfeer', 'The street lane': 'De straatbaan', 'The ice rink lane, dressed for Christmas': 'De ijsbaan in kerstsfeer', 'The ice rink lane': 'De ijsbaan', 'The rooftop lane, dressed for Christmas': 'De baan op het dak in kerstsfeer', 'The rooftop lane': 'De baan op het dak', 'The supermarket lane, dressed for Christmas': 'De supermarktbaan in kerstsfeer', 'The supermarket lane': 'De supermarktbaan', 'The moon base lane, dressed for Christmas': 'De baan op de maan in kerstsfeer', 'The moon base lane': 'De baan op de maan',
'The leaderboard with Kevin near the bottom': 'De ranglijst met Kevin bijna onderaan', 'The shop, full of silly balls': 'De winkel, vol rare ballen', 'Your bag: a purple suitcase with balls, insides, trails and pins with hats': 'Je tas: een paarse koffer met ballen, binnenwerk, sporen en pins met hoedjes', 'The app icon: a chair standing on a bowling ball': 'Het app-icoon: een stoel op een bowlingbal',
'A lane from above. The first ball curves a little and leaves a pale streak in the oil. The second ball, thrown the same way, curves more.': 'Een baan van boven. De eerste bal draait een beetje en laat een bleke streep achter in de olie. De tweede bal, precies zo gegooid, draait meer.',
'A lane from above. The ball rolls from right to left and pushes the oil to the left, where it piles up as a blue puddle. The line itself is dry and pale.': 'Een baan van boven. De bal rolt van rechts naar links en duwt de olie naar links, waar een blauwe plas ontstaat. De lijn zelf is droog en bleek.',
'A lane from above with an old pale streak. A straight ball crosses it, slows down a little and stays straight. A ball with a curve crosses it and still curves, a bit less because of the oil beside the streak.': 'Een baan van boven met een oude bleke streep. Een rechte bal steekt over, remt een beetje en blijft recht. Een bal met curve steekt over en draait nog steeds, iets minder door de olie naast de streep.',
};
// sentences with a number or two halves
const P = [[/^Chairs put back so far: 0\. Typical\.$/, () => 'Stoelen teruggezet: 0. Typisch.'], [/^Chairs put back so far: (\d+)$/, m => `Stoelen teruggezet: ${m[1]}`], [/^MERRY CHRISTMAS #(\d+)$/, m => `VROLIJK KERSTFEEST NR. ${m[1]}`],
  [/^(\d+) LEFT\. (.+)$/, m => `NOG ${m[1]} OVER. ${D[m[2]] || m[2]}`], [/^(.+) Put it back\.$/, m => D[m[1]] && D[m[1]] + ' Zet hem terug.']];
const root = document.documentElement, was = new WeakMap(), LABEL = ['aria-label', 'alt'];
let nl = /[?&]lang=nl\b/.test(location.search); if (!/[?&]lang=/.test(location.search)) try { nl = localStorage.getItem('gf-lang') === 'nl'; } catch { /* storage blocked */ }
const find = k => { if (k in D) return D[k]; for (const [r, f] of P) { const m = r.exec(k), t = m && f(m); if (t) return t; } return null; };
window.tr = s => { if (!nl) return s; const k = s.trim(), t = find(k); return t ? s.replace(k, () => t) : s; };
const text = n => { const o = n.data, w = was.get(n); if (w && w[1] === o) { if (!nl) { was.delete(n); n.data = w[0]; } return; } if (!nl) return; const t = window.tr(o); if (t !== o) { was.set(n, [o, t]); n.data = t; } };
const label = e => { for (const a of LABEL) { const v = e.getAttribute(a); if (!v) continue; const w = was.get(e) || {}; if (w[a] && w[a][1] === v) { if (!nl) e.setAttribute(a, w[a][0]); } else if (nl) { const t = window.tr(v); if (t !== v) { w[a] = [v, t]; was.set(e, w); e.setAttribute(a, t); } } } };
const walk = n => { if (n.nodeType === 3) return /^(SCRIPT|STYLE)$/.test(n.parentNode?.nodeName) || text(n); if (n.nodeType !== 1) return; label(n); for (const c of n.childNodes) walk(c); };
new MutationObserver(l => { if (nl) for (const m of l) { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'attributes') label(m.target); else walk(m.target); } }).observe(root, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: LABEL });
let title = ''; window.setTitle = t => { title = t; document.title = window.tr(t); };
const show = () => { root.lang = nl ? 'nl' : 'en'; const b = document.getElementById('lang'); if (b) b.firstElementChild.setAttribute('aria-checked', nl); }; show();
document.addEventListener('DOMContentLoaded', () => { show(); document.querySelector('#lang button').onclick = () => { nl = !nl; try { localStorage.setItem('gf-lang', nl ? 'nl' : 'en'); } catch { /* storage blocked */ } if (/[?&]lang=/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash); walk(document.body); if (title) window.setTitle(title); show(); }; });
window.LANG_CHECK = { D, find };
})();
