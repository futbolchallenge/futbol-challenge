/* Football Challenge 14.0 — motor de selección de Subasta.
   Datos permitidos: 11footy players.csv + posiciones observadas en match_players.csv;
   Reep entities.csv.gz. No inventa nacionalidades, fotos ni historial de entrenadores. */
(function(global){
 'use strict';
 const POSITION_CODES={
  POR:['G','GK'],
  DFC:['CD','CD-L','CD-R','SW','D'],
  LD:['RB','DR'],
  LI:['LB','DL'],
  CAD:['RB','RM'],
  CAI:['LB','LM'],
  MCD:['DM','DMC','DML','DMR'],
  MC:['CM','CM-L','CM-R','RCM','M'],
  MD:['RM','MR'],
  MI:['LM','ML'],
  MCO:['AM','AMC','AM-L','AM-R'],
  ED:['RF','RCF','AM-R'],
  EI:['LF','AM-L'],
  DC:['CF-L','CF-R','FW','F','RCF']
 };
 const FORMATIONS={
 '4-3-3':['POR','LD','DFC','DFC','LI','MC','MC','MC','ED','DC','EI'],
 '4-4-2':['POR','LD','DFC','DFC','LI','MD','MC','MC','MI','DC','DC'],
 '4-2-3-1':['POR','LD','DFC','DFC','LI','MCD','MCD','ED','MCO','EI','DC'],
 '3-5-2':['POR','DFC','DFC','DFC','MD','MC','MCD','MC','MI','DC','DC'],
 '4-1-4-1':['POR','LD','DFC','DFC','LI','MCD','MD','MC','MC','MI','DC'],
 '3-4-3':['POR','DFC','DFC','DFC','MD','MC','MC','MI','ED','DC','EI'],
 '5-3-2':['POR','CAD','DFC','DFC','DFC','CAI','MC','MC','MC','DC','DC'],
 '5-4-1':['POR','CAD','DFC','DFC','DFC','CAI','MD','MC','MC','MI','DC'],
 '4-4-1-1':['POR','LD','DFC','DFC','LI','MD','MC','MC','MI','MCO','DC'],
 '4-5-1':['POR','LD','DFC','DFC','LI','MD','MC','MC','MC','MI','DC'],
 '3-4-2-1':['POR','DFC','DFC','DFC','MD','MC','MC','MI','MCO','MCO','DC'],
 '4-3-1-2':['POR','LD','DFC','DFC','LI','MC','MC','MC','MCO','DC','DC'],
 '3-4-1-2':['POR','DFC','DFC','DFC','MD','MC','MC','MI','MCO','DC','DC'],
 '4-3-2-1':['POR','LD','DFC','DFC','LI','MC','MC','MC','MCO','MCO','DC'],
 '3-1-4-2':['POR','DFC','DFC','DFC','MCD','MD','MC','MC','MI','DC','DC'],
 '4-1-3-2':['POR','LD','DFC','DFC','LI','MCD','MC','MCO','MC','DC','DC'],
 '4-2-2-2':['POR','LD','DFC','DFC','LI','MCD','MCD','MCO','MCO','DC','DC'],
 '4-2-4':['POR','LD','DFC','DFC','LI','MCD','MC','ED','DC','DC','EI'],
 '5-2-3':['POR','CAD','DFC','DFC','DFC','CAI','MC','MC','ED','DC','EI'],
 '4-6-0':['POR','LD','DFC','DFC','LI','MC','MC','MC','MCO','MCO','MCO']
 };
 const uniq=a=>[...new Set(a)];
 function eligiblePlayers(players,position){
   const codes=new Set(POSITION_CODES[position]||[]);
   return players.filter(p=>{
   // q = posición específica con más minutos reales en las competiciones incluidas.
   // Si el registro trae q, no usar la lista histórica p: incluye posiciones ocasionales.
   if(Object.prototype.hasOwnProperty.call(p,'q'))return !!p.q&&codes.has(p.q);
   return Array.isArray(p.p)&&p.p.some(c=>codes.has(c));
  });
 }
 // Lista blanca de figuras ampliamente reconocibles. Se usa para los candidatos normales;
 // el único candidato sorpresa de cada puesto se toma del resto de la base de datos.
 const KNOWN_NAMES=new Set((`Lionel Messi|Cristiano Ronaldo|Neymar|Kylian Mbappe|Erling Haaland|Mohamed Salah|Kevin De Bruyne|Luka Modric|Sergio Ramos|Virgil van Dijk|Robert Lewandowski|Karim Benzema|Zlatan Ibrahimovic|Ronaldinho|Thierry Henry|Wayne Rooney|David Beckham|Iker Casillas|Gianluigi Buffon|Paolo Maldini|Francesco Totti|Andrea Pirlo|Harry Kane|Jude Bellingham|Pedri|Bukayo Saka|Son Heung-min|Diogo Jota|Antoine Griezmann|Eden Hazard|Didier Drogba|Samuel Eto'o|Steven Gerrard|Frank Lampard|Paul Scholes|Rio Ferdinand|John Terry|Carles Puyol|Marcelo|Dani Alves|Cafu|Roberto Carlos|Rivaldo|Zinedine Zidane|Patrick Vieira|Claude Makelele|Dennis Bergkamp|Robin van Persie|Arjen Robben|Bastian Schweinsteiger|Toni Kroos|Manuel Neuer|Philipp Lahm|Miroslav Klose|Xavi|Andres Iniesta|Gerard Pique|Sergio Busquets|David Villa|Fernando Torres|Cesc Fabregas|Iker Casillas|Xabi Alonso|Raul|Ronaldo|Kaka|Adriano|Carlos Tevez|Juan Roman Riquelme|Angel Di Maria|Sergio Aguero|Gonzalo Higuain|Luis Suarez|Edinson Cavani|Diego Forlan|James Rodriguez|Radamel Falcao|Alexis Sanchez|Arturo Vidal|Claudio Bravo|Edinson Cavani|Kylian Mbappe|Olivier Giroud|Paul Pogba|N'Golo Kante|Antoine Griezmann|Raphael Varane|Hugo Lloris|Franck Ribery|Thomas Muller|Marco Reus|Mats Hummels|Mesut Ozil|Sadio Mane|Pierre-Emerick Aubameyang|Yaya Toure|Vincent Kompany|John Obi Mikel|Michael Essien|Park Ji-sung|Shinji Kagawa|Hidetoshi Nakata|Tim Cahill|Harry Maguire|John Stones|Kyle Walker|Trent Alexander-Arnold|Andrew Robertson|Alisson|Ederson|Thibaut Courtois|Jan Oblak|Marc-Andre ter Stegen|Edwin van der Sar|Petr Cech|David de Gea|Gianluigi Donnarumma|Fabio Cannavaro|Alessandro Nesta|Giorgio Chiellini|Leonardo Bonucci|Andrea Barzagli|Gianluca Zambrotta|Philipp Lahm|Dani Carvajal|Pepe|Raphael Varane|Gerard Moreno|Lautaro Martinez|Paulo Dybala|Federico Chiesa|Nicolo Barella|Marco Verratti|Ciro Immobile|Romelu Lukaku|Eden Hazard|Dries Mertens|Radja Nainggolan|Wesley Sneijder|Arjen Robben|Ruud van Nistelrooy|Patrick Kluivert|Clarence Seedorf|Edgar Davids|Ruud Gullit|Marco van Basten|Dennis Bergkamp|Johan Cruyff|Franz Beckenbauer|Gerd Muller|Lothar Matthaus|Oliver Kahn|Rudi Voller|Jurgen Klinsmann|Michael Ballack|Bastian Schweinsteiger|Miroslav Klose|Mesut Ozil|Ilkay Gundogan|Joshua Kimmich|Antonio Rudiger|Toni Kroos|Manuel Neuer|Thomas Muller|Erling Haaland|Martin Odegaard|Zlatan Ibrahimovic|Henrik Larsson|Gareth Bale|Ryan Giggs|Paul Scholes|Eric Cantona|Roy Keane|Patrick Vieira|Dennis Bergkamp|Alan Shearer|Steven Gerrard|Frank Lampard|John Terry|Ashley Cole|Didier Drogba|Petr Cech|Fernando Torres|Cesc Fabregas|Robin van Persie|Luis Suarez|Sergio Aguero|David Silva|Yaya Toure|Vincent Kompany|Wayne Rooney|Cristiano Ronaldo|Lionel Messi|George Weah|Hristo Stoichkov|Gheorghe Hagi|Diego Maradona|Ferenc Puskas|Bobby Charlton|Paolo Rossi|Eusebio|Luis Figo|Alessandro Del Piero|Gianluca Vialli|Roberto Mancini|George Best|Garrincha|Zico|Romario|Dunga|Bebeto|Carlos Valderrama|Ivan Zamorano|Marcelo Salas|Enzo Francescoli|Diego Simeone|Javier Zanetti|Hernan Crespo|Pablo Aimar|Juan Sebastian Veron|Esteban Cambiasso|Walter Samuel|Javier Mascherano|Carlos Puyol|Fernando Hierro|Fernando Redondo|Michael Laudrup|Brian Laudrup|Peter Schmeichel|Dennis Irwin|Paul Gascoigne|Gary Lineker|David Seaman|Sol Campbell|Jaap Stam|Rafael van der Vaart|Dirk Kuyt|Lukas Podolski|Per Mertesacker|Sami Khedira|Jurgen Kohler|Andreas Brehme|Gennaro Gattuso|Daniele De Rossi|Antonio Di Natale|Filippo Inzaghi|Christian Vieri|Pavel Nedved|Riyad Mahrez|Jay-Jay Okocha|Nwankwo Kanu|Roger Milla|Abedi Pele|Hossam Hassan|Ali Daei|Keisuke Honda|Harry Kewell|Mark Viduka|Paolo Guerrero|Keylor Navas|Hugo Sanchez|Rafael Marquez|Cuauhtemoc Blanco|Javier Hernandez|Andres Guardado|Giovani dos Santos|Ariel Ortega|Rui Costa|João Moutinho|Bruno Fernandes|Raphaël Guerreiro|Serhiy Rebrov|Anatoliy Tymoshchuk|Vinícius Júnior|Phil Foden|Rodrygo|Jamal Musiala|Florian Wirtz|Eduardo Camavinga|Aurélien Tchouaméni|Gavi|Lamine Yamal|Endrick|Alejandro Balde|Cole Palmer|William Saliba|Gabriel Martinelli|Alejandro Garnacho|Enzo Fernández|Moisés Caicedo|Julián Álvarez|Nicolas Jackson|João Neves|Khvicha Kvaratskhelia|Benjamin Sesko|Xavi Simons|Jeremie Frimpong|Josko Gvardiol|Dominik Szoboszlai|Ryan Gravenberch|Malo Gusto|Evan Ferguson|Anthony Gordon|Sandro Tonali|Nuno Mendes|Rayan Cherki|Warren Zaïre-Emery|Bradley Barcola|Désiré Doué|Michael Olise|Sven Botman|Piero Hincapié|Facundo Buonanotte|Thiago Almada|Valentín Barco|Claudio Echeverri|Franco Mastantuono|Andrey Santos|Vitor Roque|Takefusa Kubo|Lee Kang-In|Amad Diallo|Mohammed Kudus|Pape Matar Sarr|Victor Boniface|Nico Williams|Fermín López|Pau Cubarsí|Marc Guiu|Arda Güler|Kenan Yildiz|Samuele Ricci|Nicolò Fagioli|Giorgio Scalvini|Wilfried Gnonto|Giovanni Reyna|Yunus Musah|Ricardo Pepi|Folarin Balogun|Timothy Weah|Alphonso Davies|Jonathan David|Santiago Gimenez|Karim Adeyemi|António Silva|Gonçalo Inácio|Enzo Millot|Johan Bakayoko|Crysencio Summerville|Harvey Elliott|Curtis Jones|Conor Bradley|Jarrad Branthwaite|Kobbie Mainoo|Ethan Nwaneri|Giorgi Mamardashvili|Bart Verbruggen|Lucas Chevalier|Tino Livramento|Rico Lewis|Arnau Martínez|Milos Kerkez|Destiny Udogie|Devyne Rensch|Alisson Becker|Fabien Barthez|Dida|Julio César|Emiliano Martínez|Yassine Bounou|André Onana|Mike Maignan|Nemanja Vidić|Thiago Silva|Jérôme Boateng|Patrice Evra|Diego Godín|Pelé|Roberto Baggio|Wilfried Zaha|Victor Osimhen|Achraf Hakimi|Hakim Ziyech|Mohamed Aboutrika|Oliver Bierhoff|Andriy Shevchenko|Andriy Yarmolenko|Henrikh Mkhitaryan|Aaron Ramsey|Michael Owen|Peter Crouch|Deco|Ricardo Carvalho|Pauleta|Nani|Bernardo Silva|Rúben Dias|Rafael Leão|Gabriel Batistuta|Javier Saviola|Claudio Caniggia|Iván Córdoba|Juan Cuadrado|David Ospina|Gary Medel|Enner Valencia|Antonio Valencia|Carlos Vela|Paulo Wanchope|Dwight Yorke|Shaka Hislop|Clint Dempsey|Landon Donovan|Tim Howard|Christian Pulisic|Claudio Reyna|Brad Friedel|Brian McBride|Kolo Touré|Asamoah Gyan|Seydou Keita|Frédéric Kanouté|El-Hadji Diouf|Blaise Matuidi|David Trezeguet|Eric Abidal|Laurent Blanc|Marcel Desailly|Lilian Thuram|Youri Djorkaeff|Robert Pires|Sylvain Wiltord|Ousmane Dembélé|Kingsley Coman|Declan Rice|Marcus Rashford|Raheem Sterling|Jack Grealish|Mason Mount|Kai Havertz|Leroy Sané|Serge Gnabry|Niclas Füllkrug|Federico Valverde|Raphinha|Alexis Mac Allister|João Félix|João Cancelo|Alexander Isak|Viktor Gyökeres|Cody Gakpo|Luis Díaz|Darwin Núñez|Alexandre Lacazette|Memphis Depay|Frenkie de Jong|Matthijs de Ligt|Denzel Dumfries|Santi Cazorla|Juan Mata|Raul Gonzalez|Joaquín|Isco|Sergio Canales|Mikel Arteta|Diego Costa|Mario Mandzukic|Ivan Rakitić|Ivan Perisic|Mario Götze|Timo Werner|Freddie Ljungberg|Tomas Rosicky|Marek Hamsik|Edin Dzeko|Miralem Pjanic|Dusan Vlahovic|Aleksandar Mitrovic|Hakan Çalhanoglu|Arda Turan|Hakan Sukur|Shinji Okazaki|Ali Karimi|Mehdi Mahdavikia|Sardar Azmoun|Mehdi Taremi|Ademola Lookman|Thomas Partey|André Ayew|Kalidou Koulibaly|Édouard Mendy|Emmanuel Adebayor|Benni McCarthy|Lucas Moura|Robinho|Alexandre Pato|Hulk|Óscar|Willian|Fernandinho|Casemiro|Fabinho|David Luiz|Maicon|Lucio|Juan|Jorginho|Marquinhos|Gabriel Jesus|Richarlison|Antony|Estêvão|Falcao|Claudio Pizarro|Jefferson Farfán|Juan Arango|Salomón Rondón|Diego Lugano|Alvaro Recoba|Sebastián Abreu|David Raya|Unai Simón|Wojciech Szczesny|Samir Handanovic|Joe Hart|Pepe Reina|Víctor Valdés|Rui Patricio|Bernd Leno|Kasper Schmeichel|Jordan Pickford|Nick Pope|Aaron Ramsdale|Jens Lehmann|Tim Krul|Heurelho Gomes|Diego López|René Adler|Roman Weidenfeller|Marcos|Vítor Baía|Oscar Córdoba|Roberto Abbondanzieri|Bacary Sagna|Gervinho|Salomon Kalou|Didier Zokora|Sulley Muntari|Stephen Appiah|Obafemi Martins|Emmanuel Emenike|Victor Moses|Ahmed Musa|Taribo West|Sunday Oliseh|Lucas Radebe|Quinton Fortune|Steven Pienaar|Pierre Webó|Rigobert Song|Geremi|Lauren|Patrick Mboma|Mahamadou Diarra|Mohamed Sissoko|Habib Beye|Demba Ba|Papiss Cissé|Moussa Sow|Islam Slimani|Marouane Chamakh|Medhi Benatia|Sofyan Amrabat|Noussair Mazraoui|Youssef En-Nesyri|Mohamed Zidan|Mohamed Elneny|Ahmed Hegazi|Essam El-Hadary|Aliou Cisse|Idrissa Gueye|Wilfried Bony|Alex Iwobi|Emre Belözoglu|Hamit Altintop|Nuri Sahin|Volkan Demirel|Burak Yilmaz|Cenk Tosun|Shinji Ono|Takumi Minamino|Maya Yoshida|Ki Sung-Yueng|Brett Emerton|Mark Schwarzer|Lucas Neill|Robbie Kruse|Mile Jedinak|Russell Latapy|Carlos Edwards|Bryan Ruiz|Joel Campbell|Michael Bradley|DaMarcus Beasley|Jozy Altidore|Weston McKennie|Tyler Adams|David Pizarro|Jorge Valdivia|Matías Fernández|Eduardo Vargas|Josef Martínez|Ramon Morales|Luis Hernandez|Claudio Suarez|Pavel Pardo|Gerardo Torrado|Héctor Herrera|Raúl Jiménez|Hirving Lozano|Edson Álvarez|Mario Yepes|Jackson Martínez|Teófilo Gutiérrez|Juan Pablo Angel|Agustin Delgado|Ivan Kaviedes|Jefferson Montero|Felipe Caicedo|Nolberto Solano|Juan Manuel Vargas|Fernando Muslera|Ronald Araújo|Claudio Lopez|Ezequiel Lavezzi|Maxi Rodríguez|Éver Banega|Pablo Zabaleta|Martín Demichelis|Roberto Ayala|Gabriel Heinze|Fernando Gago|Juninho Paulista|Zé Roberto|Gilberto Silva|Kléberson|Mancini|Luis Fabiano|Fred|Ramires|Douglas Costa|Éder Militão|Gabriel Magalhães|Ricardo Quaresma|Bruno Alves|Paulo Ferreira|Bosingwa|Maniche|Costinha|Vitinha|Gonçalo Ramos|Diogo Costa|Fernando Couto|Oleksandr Zinchenko|Mark Hughes|Craig Bellamy|John Hartson|Robbie Keane|Damien Duff|Richard Dunne|Shay Given|Denis Irwin|David Ginola|Ludovic Giuly|Frank Leboeuf|Bixente Lizarazu|Nicolas Anelka|Djibril Cissé|Florent Malouda|Samir Nasri|Yohan Cabaye|Gregory Coupet|Mark van Bommel|Giovanni van Bronckhorst|Ronald de Boer|Frank de Boer|Phillip Cocu|Georginio Wijnaldum|Jari Litmanen|Sami Hyypiä|Teemu Pukki|Anders Svensson|Olof Mellberg|Kim Källström|Emil Forsberg|Christian Eriksen|Daniel Agger|Jon Dahl Tomasson|Ebbe Sand|Thomas Gravesen|John Arne Riise|Ole Gunnar Solskjaer|Tore Andre Flo|John Carew|Brede Hangeland|Davor Suker|Zvonimir Boban|Dejan Lovren|Darijo Srna|Vedran Corluka|Mateo Kovacic|Marcelo Brozovic|Dusan Tadic|Dejan Stankovic|Sinisa Mihajlovic|Savo Milosevic|Julian Brandt|Kevin Kuranyi|Stefan Effenberg|Mehmet Scholl|Carsten Jancker|Oliver Neuville|Andreas Moller|Paolo Di Canio|Fabio Grosso|Antonio Cassano|Luca Toni|Marco Materazzi|Angelo Peruzzi|Christian Panucci|Demetrio Albertini|Giuseppe Signori|Enrico Chiesa|Stefano Fiore|Claudio Marchisio|Mario Balotelli|Lorenzo Insigne|Lorenzo Pellegrini|Alessandro Bastoni|Federico Dimarco|Jan Koller|Milan Baros|Marek Jankulovski|Tomas Ujfalusi|Martin Skrtel|Jakub Blaszczykowski|Lukasz Piszczek|Grzegorz Krychowiak|Dimitar Berbatov|Gheorghe Popescu|Adrian Mutu|Cristian Chivu|Pavel Pogrebnyak|Roman Pavlyuchenko|Dmitri Alenichev|Valeri Karpin|Igor Akinfeev|Andrey Arshavin|Shota Arveladze|Kakha Kaladze|Temuri Ketsbaia|Gutí|Pedro Rodríguez|Jordi Alba|Koke|David Albelda|Gaizka Mendieta|Joseba Etxeberría|Fernando Llorente|Jesús Navas|Aritz Aduriz|Mikel Oyarzabal|Rodri|Luka Jovic|Sergej Milinkovic-Savic|Nemanja Matic|Branislav Ivanovic|Aleksandar Kolarov|Stevan Jovetic|Goran Pandev|Juninho|Giovanni|Jardel|Mario Jardel|Luisão|Roque Junior|Djalminha|Marcio Amoroso|Denilson|Sávio|Ricardinho|Emerson|Cicinho|Júlio Baptista|Felipe Melo|Jô|Grafite|Hernanes|Lucas Leiva|Miranda|Alex Sandro|Danilo|Filipe Luís|Cris|Aldair|Rai|Leonardo|Carlos Alberto|Ademir|Vava|Claudio Taffarel|Ricardo Rocha|Edmilson|Gilberto|Martinelli|Bruno Guimarães|Lucas Paquetá|Ganso|Paulinho|Renato Augusto|Jadson|Alex Teixeira|Taison|Luiz Adriano|Dentinho|Vágner Love|Diego Souza|Luan|Éverton Ribeiro|Dudú|Weverton|Emerson Royal|Bremer|Murillo|João Gomes|Douglas Luiz|Matheus Cunha|Evanilson|Galeno|Naldo|Rafinha|Thiago Motta|Thiago Alcantara|Bojan Krkic|Jonathan dos Santos|Carlos Salcido|Ricardo Osorio|Omar Bravo|Héctor Moreno|Javier Aquino|Oribe Peralta|Guillermo Ochoa|Míchel Salgado|Joan Capdevila|Marcos Senna|Álvaro Negredo|José Antonio Reyes|Saúl Ñíguez|Dani Parejo|Pedro|Mikel Merino|Dani Olmo|Ferran Torres|Álvaro Morata|Pau Torres|Aymeric Laporte|César Azpilicueta|Marcos Llorente|Yéremy Pino|Bryan Zaragoza|Álex Baena|Martín Zubimendi|Robin Le Normand|Joselu|Borja Iglesias|Adama Traoré|Ansu Fati|Iago Aspas|Eduardo Da Silva|Niko Kovac|Robert Kovac|Alen Boksic|Igor Tudor|Stefan Savic|Milos Krasic|Filip Kostic|Nemanja Gudelj|Nikola Milenkovic|Sasa Lukic|Andrija Zivkovic|Vedad Ibisevic|Zvjezdan Misimovic|Hasan Salihamidzic|Sead Kolasinac|Rade Krunic|Haris Medunjanin|Miroslav Stoch|Róbert Vittek|Vladimir Smicer|Karel Poborsky|Patrik Berger|Zdenek Grygera|Tomas Galasek|Radoslav Zabavnik|Piotr Zielinski|Arkadiusz Milik|Kamil Glik|Euzebiusz Smolarek|Jerzy Dudek|Maciej Zurawski|Artur Boruc|Lukasz Fabianski|Kamil Grosicki|Krzysztof Piatek|Jan Bednarek|Matty Cash|Roy Makaay|Pierre Van Hooijdonk|Jimmy Floyd Hasselbaink|Micky van de Ven|Nathan Aké|Stefan de Vrij|Daley Blind|Donyell Malen|Steven Bergwijn|Noa Lang|Teun Koopmeiners|Tijjani Reijnders|Donny van de Beek|Justin Kluivert|Brian Brobbey|Wout Weghorst|Luuk de Jong|Klaas-Jan Huntelaar|Hugo Almeida|Hélder Postiga|Raul Meireles|Danny|Miguel Veloso|João Pereira|André Gomes|William Carvalho|Joao Mario|Renato Sanches|Gonçalo Guedes|André Silva|Francisco Conceição|Pedro Neto|Rúben Neves|Fabio Vieira|Ricardo Horta|Otávio|Eduardo|Ricardo Pereira|César Peixoto|Tuncay Sanli|Gökhan Inler|Sergen Yalcin|Yuto Nagatomo|Atsuto Uchida|Yuya Osako|Daichi Kamada|Kaoru Mitoma|Wataru Endo|Hwang Hee-Chan|Kim Min-Jae|Javad Nekounam|Aaron Mooy|Mathew Leckie|Atiba Hutchinson|Dwayne De Rosario|Mario Gómez|Cacau|Kevin Trapp|Pascal Gross|Robert Andrich|Maximilian Beier|Deniz Undav|Benjamin Henrichs|Robin Gosens|Simon Kjaer|Jesper Gronkjaer|Martin Jorgensen|Joshua King|Stefan Johansen|Gylfi Sigurdsson|Eidur Gudjohnsen|Viktor Tsygankov|Ruslan Malinovskyi|Alessandro Costacurta|Gianluca Pagliuca|Christian Abbiati|Francesco Toldo|Massimo Oddo|Simone Perrotta|Mauro Camoranesi|Vincenzo Iaquinta|Alberto Gilardino|Fabrizio Miccoli|Giuseppe Rossi|Stefano Okaka|Antonio Nocerino|Riccardo Montolivo|Gianfranco Zola|Marco Simone|Dino Baggio|Angelo Di Livio|Stefan Reuter|Ulf Kirsten|Fredi Bobic|Jens Jeremies|Dietmar Hamann|Torsten Frings|Arne Friedrich|Marcell Jansen|Heiko Westermann|Simon Rolfes|Thomas Hitzlsperger|Piotr Trochowski|Marko Marin|André Schürrle|Shkodran Mustafi|Benedikt Höwedes|Sven Bender|Lars Bender|Kevin Grosskreutz|Julian Draxler|Oliver Baumann|Tim Wiese|Mario Basler|Jorg Heinrich|Christian Ziege|Markus Babbel|Bernd Schneider|Michael Tarnat|Miroslav Karhan|Jan Durica|Marek Mintal|Stanislav Varga|Tomasz Frankowski|Ireneusz Jelen|Ebi Smolarek|Radoslaw Matusiak|Dariusz Dudka|Tomasz Kuszczak|Dan Petrescu|Dorinel Munteanu|Florin Raducioiu|Martin Petrov|Valeri Bojinov|Darko Kovacevic|Mateja Kezman|Nikola Zigic|Mario Stanic|Ivica Olic|Nikola Kalinic|Danijel Subasic|Stipe Pletikosa|Nikica Jelavic|Mladen Petric|Dario Simic|Robert Jarni|Mikael Forssell|Teemu Tainio|Jonatan Johansson|Shefki Kuqi|Aki Riihilahti|Antti Niemi|Andreas Isaksson|Johan Elmander|Marcus Allback|Tobias Linderoth|Christian Wilhelmsson|Ari Skúlason|Ragnar Sigurdsson|Nicklas Bendtner|Dennis Rommedahl|William Kvist|Christian Poulsen|Soren Larsen|Morten Wieghorst|Rene Henriksen|Thomas Sorensen|Sander Westerveld|Michael Reiziger|Boudewijn Zenden|Marc Overmars|Youri Mulder|Gaston Taument|Aron Winter|Sócrates|Jairzinho|Rivelino|Tostão|Juninho Pernambucano|Franco Baresi|Ciro Ferrara|Robert Prosinečki|Predrag Mijatović|Uwe Seeler|Karl-Heinz Rummenigge|Matthias Sammer|Bernd Hölzenbein|Jean-Pierre Papin|Just Fontaine|Christopher Nkunku|Randal Kolo Muani|Samuel Kuffour|Rashidi Yekini|Cha Bum-kun|Shunsuke Nakamura|Jorge Campos|René Higuita|Faustino Asprilla|Freddy Rincón|José Paolo Guerrero|Omar Sívori|Mario Kempes|Daniel Passarella|José María Giménez|Rogério Ceni|Marcelo Vieira|Andrei Kanchelskis|Aleksandr Mostovoi|Henrik Mkhitaryan|Burak Yılmaz|Sergen Yalçın|Tuncay Şanlı|Milan Jovanović|Ederson Moraes|Ricardo Oliveira|Mário Rui|Paulo Sousa|Fábio Coentrão|Nuno Gomes|Fabrizio Ravanelli|Gianluca Scamacca|Moise Kean|Daniele Adani|Yuri Zhirkov|Alexander Kerzhakov|Dmitri Sychev|Vladimir Beschastnykh|Levan Kobiashvili|Andranik Teymourian|Rómulo Otero|Pierre-Emile Højbjerg|Michael Carrick|Owen Hargreaves|Joe Cole|Jermain Defoe|Emile Heskey|Ledley King|Gary Neville|Phil Neville|Nicky Butt|Teddy Sheringham|Robbie Fowler|Jamie Carragher|Gareth Barry|Darren Bent|Jermaine Jenas|Paul Ince|Steve McManaman|David James|Nigel Martyn|David Batty|Alan Smith|Lee Bowyer|Jonathan Woodgate|Michael Bridges|Diego Tristán|Iván Helguera|Javi Martínez|Sergio García|Luis García|Albert Luque|Diego Capel|José María Gutiérrez|Álvaro Arbeloa|Sergio Asenjo|Andoni Iraola|Julen Guerrero|Fran González|Manuel Pablo|Juanito|Pablo Ibáñez|Carlos Marchena|Gaizka Toquero|Pedro Munitis|Dani Güiza|Javi Venta|Pablo Hernández|Marco Di Vaio|Massimo Maccarone|Marco Borriello|Simone Inzaghi|Alessandro Matri|Stefano Mauri|Antonio Candreva|Alessandro Diamanti|Fabio Quagliarella|Cristiano Lucarelli|Marco Amelia|Sebastian Giovinco|Stephan El Shaarawy|Andrea Ranocchia|Andrea Dossena|Marco Parolo|Andrea Poli|Emanuele Giaccherini|Andrea Belotti|Federico Bernardeschi|Domenico Berardi|Andrea Conti|Mattia De Sciglio|Alessio Romagnoli|Riccardo Orsolini|Davide Frattesi|Giacomo Raspadori|Marcelinho|Aílton|Jorge Bermúdez|Iván Ramiro Córdoba|Gerardo Bedoya|Carlos Bacca|Luis Muriel|Duván Zapata|Juan Fernando Quintero|Camilo Zúñiga|Pablo Armero|Cristian Zapata|Yerry Mina|Davinson Sánchez|Faryd Mondragón|Christian Benítez|Édison Méndez|Ulises de la Cruz|André Carrillo|Yoshimar Yotún|José Velásquez|Tomás Rincón|Eddie Johnson|Freddy Adu|Carlos Bocanegra|Oguchi Onyewu|Michael Orozco|Ali Benarbia|Youssef Safri|Hossam Ghaly|Mido|Ahmed Hassan|Papa Bouba Diop|Henri Camara|Sofiane Feghouli|Yacine Brahimi|Nabil Bentaleb|Rachid Ghezzal|Antar Yahia|Seydou Doumbia|John Mensah|Anthony Annan|Kwadwo Asamoah|Joseph Yobo|Peter Odemwingie|Yakubu Aiyegbeni|Lee Chung-yong|Chris Wood|Winston Reid|Ryan Nelsen|Rory Fallon|Thomas Hassler|Ned Zelic|Erik Mykland|Paul Agostino|Michael Mifsud|Nenad Bjelica|Tomasz Klos|Jorgen Pettersson|Jens Nowotny|Boris Zivkovic|Diego Placente|Carsten Ramelow|Yildiray Basturk|Christoph Metzelder|Lars Ricken|Tony Sanneh|Jacek Krzynowek|Jorg Stiel|Paulo Sergio|Giovane Elber|Alexander Zickler|Roque Santa Cruz|Tomislav Piplica|Laurentius Reghecampf|Andreas Herzog|Anthony Yeboah|Sebastian Kehl|Ivan Klasnic|Timo Hildebrand|Krassimir Balakov|Zvonimir Soldo|Frank Rost|Mladen Krstajic|Alexander Hleb|Gabor Kiraly|Josip Simunic|Sebastian Deisler|Pal Dardai|Victor Skripnik|Tim Borowski|Joshua Kennedy|Willy Sagnol|Ciriaco Sforza|Marc Wilmots|Olaf Thon|Sergej Barbarez|Juan Pablo Sorín|Fabricio Coloccini|Diego Milito|Lisandro López|Ezequiel Garay|Nicolás Burdisso|Santiago Solari|Fernando Cavenaghi|Javier Pastore|Lucas Biglia|Érik Lamela|Alejandro Gómez|Gonzalo Montiel|Marcos Acuña|Nicolás Otamendi|Lisandro Martínez|Cristian Romero|Nahuel Molina|Leandro Paredes|Giovani Lo Celso|Exequiel Palacios|Ángel Correa|Joaquín Correa|Mauro Icardi|Lucas Ocampos|Elano|Bernard|Gabriel Barbosa|Christophe Dugarry|Emmanuel Petit|William Gallas|Philippe Mexès|Steve Mandanda|Samuel Umtiti|Presnel Kimpembe|Jules Koundé|Dayot Upamecano|Ibrahima Konaté|Theo Hernandez|Lucas Hernandez|Benjamin Pavard|Ashley Young|Theo Walcott|Glen Johnson|Micah Richards|Joleon Lescott|Jack Wilshere|Jordan Henderson|James Milner|Adam Lallana|Dele Alli|Reece James|Dejan Kulusevski|Martin Ødegaard|Sander Berge|Ander Herrera|Mark Fish|Bongani Khumalo|Teko Modise|Max Eberl|Marek Heinz|Thomas Linke|Frank Baumann|Fabian Ernst|Dieter Eilts|Tomasz Hajto|Andrzej Juskowiak|Krisztian Lisztes|Jorg Albertz|Erik Meijer|Stig Tofting|Paul Stalteri|Roda Antar|Carlos Junior|Paulo Rink|Radoslaw Kaluzny|Piotr Reiss|Tamas Hajnal|Andreas Hinkel|Miroslav Stevic|Dusan Petkovic|Nico-Jan Hoogma|Tomislav Maric|Ioan Viorel Ganea|Sean Dundee|Marco Bode|Harald Cerny|Nils-Eric Johansson|Marcin Mieciel|Igor Demo|Arie Van Lent|Peter Van Houdt|Pablo Thiam|Thorsten Fink|Vasile Miriuta|Marko Topic|Marcel Maltritz|Martin Pieckenhagen|Vidar Riseth|Jurica Vranjes|Thomas Brdaric|Marco Rehmer|Ivica Banovic|Maik Franz|Dimitrios Grammozis|Guy Demel|Sascha Rosler|Heiko Herrlich|Milan Fukal|Rudi Vata|Marko Babic|Marcelino Paraiba|Andrew Sinkala|Rade Bogdanovic|Hans Sarpei|Gonzalo Rodríguez|Les Ferdinand|Jan Vertonghen|Goran Sukalo|Michel|Chris Sutton|Ian Harte|Kevin Kilbane|Gary Speed|Salem Al-Dawsari|Sunil Chhetri|Bhaichung Bhutia|Salvador Cabañas|Carlos Gamarra|Óscar Cardozo|Lucas Barrios|Stern John|Wes Morgan|Ricardo Fuller|Aron Gunnarsson|Birkir Bjarnason|Alfred Finnbogason|Jan Polak`).split('|').map(x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()));
 const normName=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 function makeCategories(players,coaches){
  // Evitar categorías aleatorias basadas en clubes de segunda/tercera línea
  // que resultan desconocidos. Agrupamos únicamente clubes de reconocimiento global.
  const famousFragments=[
   'real madrid','barcelona','manchester city','manchester united','liverpool','arsenal','chelsea','tottenham',
   'bayern','borussia dortmund','juventus','inter','internazionale','milan','paris saint-germain','atletico madrid',
   'ajax','benfica','porto','sporting cp','celtic','rangers','galatasaray','fenerbahce','olympiacos',
   'boca juniors','river plate','flamengo','palmeiras','santos'
  ];
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const cats=[{id:'all',label:'Todos los futbolistas',test:()=>true}];
  const famous=players.filter(p=>famousFragments.some(fragment=>norm(p.t).includes(norm(fragment))));
  if(famous.length)cats.push({id:'famous-clubs',label:'Clubes gigantes: Madrid, Barça, City, United, Liverpool…',test:p=>famousFragments.some(fragment=>norm(p.t).includes(norm(fragment)))});
  const decades=uniq(players.map(p=>p.b&&/^\d{4}/.test(p.b)?Math.floor(Number(p.b.slice(0,4))/10)*10:null).filter(Boolean)).sort((a,b)=>b-a);
  decades.forEach(decade=>cats.push({id:'birth:'+decade,label:`Nacidos entre ${decade} y ${decade+9}`,test:p=>p.b&&Math.floor(Number(p.b.slice(0,4))/10)*10===decade}));
  const coachCountries=uniq(coaches.map(c=>c.country).filter(Boolean)).sort();
  return {players:cats,coachCountries};
 }
 function eligibleForCategory(players,position,category){
   const pool=eligiblePlayers(players,position);
   return category?.test?pool.filter(category.test):pool;
 }
 function chooseOptions(players,position,participantCount,category,random=Math.random){
   const pool=eligibleForCategory(players,position,category);
   if(pool.length<participantCount+1)throw new Error(`No hay ${participantCount+1} candidatos verificados para ${position} en la categoría seleccionada.`);
   const shuffled=pool.slice();
   for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
   const chosen=shuffled.slice(0,participantCount+1);
   const trollIndex=Math.floor(random()*chosen.length);
   return chosen.map((p,i)=>({player:p,isSurprise:i===trollIndex}));
 }
 function shuffleCopy(items,random=Math.random){
   const out=items.slice();
   for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
   return out;
 }
 function allocateFromPools(slots,basePools,category,needed,random=Math.random){
   const pools=slots.map((position,index)=>({index,position,pool:category?.test?basePools.get(position).filter(category.test):basePools.get(position)}));
   // Las posiciones con menos candidatos se reservan primero. Así los puestos
   // repetidos (por ejemplo, tres MC en 4-3-3) no agotan el mismo grupo.
   pools.sort((a,b)=>a.pool.length-b.pool.length || a.index-b.index);
   const used=new Set(),allocated=new Array(slots.length);
   for(const entry of pools){
     const available=entry.pool.filter(p=>!used.has(String(p.id)));
     if(available.length<needed)return null;
     const known=available.filter(p=>KNOWN_NAMES.has(normName(p.n||p.name)));
     const surprisePool=available.filter(p=>!KNOWN_NAMES.has(normName(p.n||p.name)));
     let chosen, surpriseId=null;
     if(known.length>=needed-1&&surprisePool.length){
       const regular=shuffleCopy(known,random).slice(0,needed-1);
       const surprise=shuffleCopy(surprisePool,random)[0];
       chosen=[...regular,surprise];surpriseId=String(surprise.id);
       chosen=shuffleCopy(chosen,random);
     }else{
       chosen=shuffleCopy(available,random).slice(0,needed);
       // Mantener un único candidato sorpresa, incluso cuando el filtro es escaso.
       const surprise=chosen.find(p=>!KNOWN_NAMES.has(normName(p.n||p.name)))||chosen[chosen.length-1];
       surpriseId=surprise?String(surprise.id):null;
     }
     chosen.forEach(p=>used.add(String(p.id)));
     allocated[entry.index]={position:entry.position,chosen,surpriseId};
   }
   return allocated;
 }
 function allocateUniquePools(players,slots,category,needed,random=Math.random){
   const basePools=new Map();
   for(const position of new Set(slots))basePools.set(position,eligiblePlayers(players,position));
   return allocateFromPools(slots,basePools,category,needed,random);
 }
 function viableCategories(players,coaches,formation,participantCount){
   const slots=FORMATIONS[formation];if(!slots)throw new Error('Formación no reconocida.');
   const needed=participantCount+1;
   const all=makeCategories(players,coaches).players;
   const basePools=new Map();
   for(const position of new Set(slots))basePools.set(position,eligiblePlayers(players,position));
   return all.filter(category=>allocateFromPools(slots,basePools,category,needed,()=>0)!==null);
 }
 function createMatchPlan(players,formation,participantCount,category,random=Math.random){
   const slots=FORMATIONS[formation];if(!slots)throw new Error('Formación no reconocida.');
   const needed=participantCount+1;
   const allocated=allocateUniquePools(players,slots,category,needed,random);
   if(!allocated){
     // Da un diagnóstico concreto de la posición repetida o más escasa.
     const counts=slots.map(position=>({position,count:eligibleForCategory(players,position,category).length}));
     const scarce=counts.sort((a,b)=>a.count-b.count)[0];
     throw new Error(`La categoría «${category?.label||'seleccionada'}» no permite reunir ${needed} candidatos únicos por puesto. El puesto más limitado es ${scarce.position} (${scarce.count} disponibles).`);
   }
   const plan=allocated.map((entry,index)=>{
     return {slot:index+1,position:entry.position,options:entry.chosen.map(player=>({player,isSurprise:String(player.id)===entry.surpriseId}))};
   });
   return {formation,participantCount,slots:plan};
 }
 const api={POSITION_CODES,FORMATIONS,KNOWN_NAMES,eligiblePlayers,makeCategories,eligibleForCategory,chooseOptions,viableCategories,createMatchPlan};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 global.FC13AuctionDataEngine=api;
})(typeof window!=='undefined'?window:globalThis);
