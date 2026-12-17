// ╔══════════════════════════════════════════════════════════════╗
// ║         VINT-QUIZ.JS — Quiz Animés Multijoueur              ║
// ║         Auteur : Vint & Claude  |  Ghost / Baileys        ║
// ╠══════════════════════════════════════════════════════════════╣
// ║  COMMANDES :                                                 ║
// ║   .vquiz        → Ouvre le lobby (45s pour rejoindre)       ║
// ║   jn            → Rejoindre le lobby en cours               ║
// ║   A / B / C / D → Répondre à la question                    ║
// ║   .vquiz stop   → Arrêter + afficher classement final       ║
// ╚══════════════════════════════════════════════════════════════╝

// ─── CONFIG ──────────────────────────────────────────────────────
const CFG = {
  LOBBY_WAIT      : 45,   // secondes d'attente lobby
  QUESTION_TIME   : 15,   // secondes par question
  TOTAL_QUESTIONS : 50,   // questions par partie
  PAUSE_BETWEEN   : 4000, // ms entre deux questions
};

// ─── BASE DE QUESTIONS (200) ─────────────────────────────────────
const ALL_QUESTIONS = [

  // ════════════════════════════════
  //  ONE PIECE  (25 questions)
  // ════════════════════════════════
  {
    q: "Quel fruit du démon a mangé Monkey D. Luffy ?",
    options: ["Gomu Gomu no Mi", "Mera Mera no Mi", "Yami Yami no Mi", "Gura Gura no Mi"],
    answer: "A"
  },
  {
    q: "Comment s'appelle le médecin de l'équipage du Chapeau de Paille ?",
    options: ["Usopp", "Chopper", "Robin", "Franky"],
    answer: "B"
  },
  {
    q: "Quel est le nom de l'épée noire de Zoro ?",
    options: ["Sandai Kitetsu", "Wado Ichimonji", "Shusui", "Enma"],
    answer: "C"
  },
  {
    q: "Comment s'appelle le navire actuel de l'équipage de Luffy ?",
    options: ["Going Merry", "Moby Dick", "Thousand Sunny", "Oro Jackson"],
    answer: "C"
  },
  {
    q: "Qui est le père de Monkey D. Luffy ?",
    options: ["Shanks", "Garp", "Dragon", "Whitebeard"],
    answer: "C"
  },
  {
    q: "Quel est le fruit du démon de Portgas D. Ace ?",
    options: ["Magu Magu no Mi", "Mera Mera no Mi", "Pika Pika no Mi", "Gomu Gomu no Mi"],
    answer: "B"
  },
  {
    q: "Comment s'appelle le grand-père de Luffy ?",
    options: ["Monkey D. Dragon", "Whitebeard", "Garp", "Rayleigh"],
    answer: "C"
  },
  {
    q: "Quel est le rêve de Roronoa Zoro ?",
    options: ["Trouver le One Piece", "Devenir le meilleur cuisinier", "Être le meilleur épéiste du monde", "Tracer la carte du monde"],
    answer: "C"
  },
  {
    q: "Comment s'appelle l'archiviste de l'équipage du Chapeau de Paille ?",
    options: ["Nami", "Robin", "Vivi", "Hancock"],
    answer: "B"
  },
  {
    q: "Quel est le fruit du démon de Blackbeard ?",
    options: ["Gura Gura no Mi", "Magu Magu no Mi", "Yami Yami no Mi", "Ope Ope no Mi"],
    answer: "C"
  },
  {
    q: "Comment s'appelle le premier bateau de Luffy ?",
    options: ["Thousand Sunny", "Oro Jackson", "Moby Dick", "Going Merry"],
    answer: "D"
  },
  {
    q: "Qui a donné son chapeau de paille à Luffy ?",
    options: ["Roger", "Garp", "Shanks", "Rayleigh"],
    answer: "C"
  },
  {
    q: "Comment s'appelle le musicien squelette de l'équipage ?",
    options: ["Franky", "Brook", "Jinbe", "Usopp"],
    answer: "B"
  },
  {
    q: "Quel est le vrai nom du fruit de Luffy révélé tard dans la série ?",
    options: ["Gomu Gomu no Mi", "Hito Hito no Mi Modèle Nika", "Mizu Mizu no Mi", "Kaze Kaze no Mi"],
    answer: "B"
  },
  {
    q: "Comment s'appelle le style de combat à trois épées de Zoro ?",
    options: ["Ittoryu", "Nitoryu", "Santoryu", "Yontoryu"],
    answer: "C"
  },
  {
    q: "Quel est le nom de la Yonko aux cheveux blancs ?",
    options: ["Kaido", "Barbe Noire", "Shanks", "Barbe Blanche"],
    answer: "D"
  },
  {
    q: "Comment s'appelle le cuisinier de l'équipage du Chapeau de Paille ?",
    options: ["Sanji", "Zoro", "Usopp", "Franky"],
    answer: "A"
  },
  {
    q: "Dans One Piece, qu'est-ce que le Ponéglyphe rouge indique ?",
    options: ["L'emplacement d'un trésor", "L'emplacement du One Piece / île de Laugh Tale", "L'histoire du monde vide", "La localisation d'un fruit du démon"],
    answer: "B"
  },
  {
    q: "Comment s'appelle la technique ultime de Luffy en Gear 5 ?",
    options: ["Gomu Gomu no Giant", "Bajrang Gun", "King Kong Gun", "Red Roc"],
    answer: "B"
  },
  {
    q: "Quel est le vrai nom de Doflamingo ?",
    options: ["Donquixote Rosinante", "Donquixote Doflamingo", "Trebol", "Sugar"],
    answer: "B"
  },
  {
    q: "Comment s'appelle le fruit du démon de l'amiral Akainu ?",
    options: ["Pika Pika no Mi", "Hie Hie no Mi", "Magu Magu no Mi", "Mori Mori no Mi"],
    answer: "C"
  },
  {
    q: "Quel est le nom de l'île où se trouve le One Piece ?",
    options: ["Marineford", "Laugh Tale", "Raftel", "Elbaf"],
    answer: "B"
  },
  {
    q: "Comment s'appelle la technique de Haki qui prédit les coups adverses ?",
    options: ["Haki des Rois", "Haki de l'Armement", "Haki de l'Observation", "Haki Suprême"],
    answer: "C"
  },
  {
    q: "Quel personnage a le surnom 'Faucon des Mers' ?",
    options: ["Luffy", "Mihawk", "Shanks", "Dracule Mihawk"],
    answer: "D"
  },
  {
    q: "Comment s'appelle le rival d'épée numéro 1 mondial affronté par Zoro ?",
    options: ["Vista", "Mihawk", "Shanks", "Fujitora"],
    answer: "B"
  },

  // ════════════════════════════════
  //  DR. STONE  (15 questions)
  // ════════════════════════════════
  {
    q: "Dans Dr. Stone, comment s'appelle la solution qui ressuscite les humains pétrifiés ?",
    options: ["Nital", "Éthanol", "Acide sulfurique", "Acide nitrique"],
    answer: "A"
  },
  {
    q: "Dans Dr. Stone, comment s'appelle le royaume scientifique de Senku ?",
    options: ["Empire de la Force", "Kingdom of Science", "Stone World", "New Civilization"],
    answer: "B"
  },
  {
    q: "Dans Dr. Stone, comment s'appelle l'ami extrêmement fort de Senku ?",
    options: ["Chrome", "Gen", "Taiju", "Kohaku"],
    answer: "C"
  },
  {
    q: "Dans Dr. Stone, quel ennemi fonde l'Empire de la Force ?",
    options: ["Hyoga", "Ibara", "Tsukasa", "Mozu"],
    answer: "C"
  },
  {
    q: "Dans Dr. Stone, quel est le premier antibiotique créé par Senku ?",
    options: ["Pénicilline", "Sulfa drug", "Aspirine", "Quinine"],
    answer: "B"
  },
  {
    q: "Dans Dr. Stone, quel matériau Senku utilise-t-il pour faire ses premières lumières électriques ?",
    options: ["Cuivre", "Fer", "Charbon de bois", "Magnésium"],
    answer: "C"
  },
  {
    q: "Dans Dr. Stone, comment s'appelle la fille guerrière qui aide Senku dès le début ?",
    options: ["Suika", "Ruri", "Kohaku", "Minami"],
    answer: "C"
  },
  {
    q: "Dans Dr. Stone, quel est le numéro atomique préféré de Senku ?",
    options: ["10 billions", "10 milliards", "Un milliard", "100 millions"],
    answer: "B"
  },
  {
    q: "Dans Dr. Stone, comment s'appelle le village primitif découvert par Senku ?",
    options: ["Taiju Village", "Kohaku Village", "Ishigami Village", "Chrome Village"],
    answer: "C"
  },
  {
    q: "Dans Dr. Stone, quel objet Senku fabrique-t-il pour communiquer à distance ?",
    options: ["Télévision", "Radio", "Téléphone", "Radar"],
    answer: "B"
  },
  {
    q: "Dans Dr. Stone, comment s'appelle l'expert en mensonges et manipulation ?",
    options: ["Magma", "Gen Asagiri", "Ryusui", "Senku"],
    answer: "B"
  },
  {
    q: "Dans Dr. Stone, quel véhicule Senku construit-il pour traverser l'océan ?",
    options: ["Sous-marin", "Avion", "Bateau à vapeur", "Radeau"],
    answer: "C"
  },
  {
    q: "Dans Dr. Stone, comment s'appelle l'arc où ils vont à l'étranger ?",
    options: ["New America City Arc", "South Sea Arc", "Stone Wars Arc", "Moon Mission Arc"],
    answer: "A"
  },
  {
    q: "Dans Dr. Stone, qui a déclenché la pétrification de l'humanité ?",
    options: ["Senku", "Tsukasa", "Xeno", "Whyman"],
    answer: "D"
  },
  {
    q: "Dans Dr. Stone, comment s'appelle le pilote de l'avion récupéré ?",
    options: ["Gen", "Chrome", "Ryusui", "Stanley"],
    answer: "C"
  },

  // ════════════════════════════════
  //  CLASSROOM OF THE ELITE  (12 questions)
  // ════════════════════════════════
  {
    q: "Dans Classroom of the Elite, quel est le nom de famille de Kiyotaka ?",
    options: ["Horikita", "Kushida", "Ichinose", "Ayanokoji"],
    answer: "D"
  },
  {
    q: "Dans COTE, dans quelle classe se trouve Kiyotaka au départ ?",
    options: ["Classe A", "Classe B", "Classe C", "Classe D"],
    answer: "D"
  },
  {
    q: "Dans COTE, combien de classes y a-t-il à Koudo Ikusei ?",
    options: ["3", "4", "5", "6"],
    answer: "B"
  },
  {
    q: "Dans COTE, comment s'appelle la camarade principale de Kiyotaka ?",
    options: ["Kushida", "Ichinose", "Horikita Suzune", "Sakayanagi"],
    answer: "C"
  },
  {
    q: "Dans COTE, comment s'appelle le président du conseil étudiant ?",
    options: ["Kiyotaka", "Manabu Horikita", "Ryuen", "Nagumo"],
    answer: "B"
  },
  {
    q: "Dans COTE, quel est le surnom de l'installation qui a formé Kiyotaka ?",
    options: ["The Room", "The White Room", "The Lab", "Classroom Zero"],
    answer: "B"
  },
  {
    q: "Dans COTE, comment s'appelle le chef de la Classe C, cruel et manipulateur ?",
    options: ["Koenji", "Yamauchi", "Ryuen Kakeru", "Mashima"],
    answer: "C"
  },
  {
    q: "Dans COTE, comment s'appelle la chef de la Classe A ?",
    options: ["Ichinose", "Sakayanagi Arisu", "Kushida", "Chabashira"],
    answer: "B"
  },
  {
    q: "Dans COTE, comment s'appelle la professeure de la Classe D ?",
    options: ["Hoshinomiya", "Mashima", "Chabashira Sae", "Sakagami"],
    answer: "C"
  },
  {
    q: "Dans COTE, quel est le vrai objectif de l'école Koudo Ikusei ?",
    options: ["Former des élites sportifs", "Former les futurs piliers de la société japonaise", "Former des soldats", "Former des scientifiques"],
    answer: "B"
  },
  {
    q: "Dans COTE, comment s'appelle le camarade de Kiyotaka qui cache un lourd secret sur son passé ?",
    options: ["Hirata", "Kushida Kikyou", "Yamauchi", "Sudou"],
    answer: "B"
  },
  {
    q: "Dans COTE saison 2, comment s'appelle l'épreuve sur l'île déserte ?",
    options: ["Survival Test", "Island Test", "Uninhabited Island Test", "Wilderness Arc"],
    answer: "C"
  },

  // ════════════════════════════════
  //  NARUTO / SHIPPUDEN  (20 questions)
  // ════════════════════════════════
  {
    q: "Dans Naruto, quel est le nom du démon à neuf queues scellé en Naruto ?",
    options: ["Shukaku", "Matatabi", "Isobu", "Kurama"],
    answer: "D"
  },
  {
    q: "Dans Naruto, comment s'appelle le sensei de l'équipe 7 ?",
    options: ["Jiraya", "Tsunade", "Kakashi", "Asuma"],
    answer: "C"
  },
  {
    q: "Dans Naruto, qui est le père de Naruto ?",
    options: ["Jiraya", "Hiruzen", "Minato", "Obito"],
    answer: "C"
  },
  {
    q: "Dans Naruto, comment s'appelle la technique signature de Naruto ?",
    options: ["Chidori", "Rasengan", "Amaterasu", "Tsukuyomi"],
    answer: "B"
  },
  {
    q: "Dans Naruto, comment s'appelle l'organisation criminelle en robes noires ?",
    options: ["Anbu", "Akatsuki", "Kara", "Otogakure"],
    answer: "B"
  },
  {
    q: "Dans Naruto, quel est le nom du clan de Sasuke ?",
    options: ["Senju", "Uzumaki", "Uchiha", "Hyuga"],
    answer: "C"
  },
  {
    q: "Dans Naruto, comment s'appelle la technique de Kakashi qui perce tout ?",
    options: ["Rasengan", "Chidori", "Amaterasu", "Kamui"],
    answer: "B"
  },
  {
    q: "Dans Naruto, comment s'appelle le maître légendaire de Naruto ?",
    options: ["Orochimaru", "Tsunade", "Jiraya", "Hiruzen"],
    answer: "C"
  },
  {
    q: "Dans Naruto, quel dojutsu permet à Sasuke de copier les jutsus ?",
    options: ["Byakugan", "Rinnegan", "Sharingan", "Tenseigan"],
    answer: "C"
  },
  {
    q: "Dans Naruto, comment s'appelle le vrai antagoniste final de Shippuden ?",
    options: ["Obito", "Madara", "Kaguya", "Pain"],
    answer: "C"
  },
  {
    q: "Dans Naruto, comment s'appelle la technique de Pain qui attire tout ?",
    options: ["Shinra Tensei", "Chibaku Tensei", "Bansho Ten'in", "Almighty Push"],
    answer: "B"
  },
  {
    q: "Dans Naruto, comment s'appelle la femme Sannin qui soigne ?",
    options: ["Kushina", "Konan", "Tsunade", "Sakura"],
    answer: "C"
  },
  {
    q: "Dans Naruto, comment s'appelle le village du sable ?",
    options: ["Konohagakure", "Sunagakure", "Kumogakure", "Kirigakure"],
    answer: "B"
  },
  {
    q: "Dans Naruto, comment s'appelle le Kazekage aux cheveux roux ami de Naruto ?",
    options: ["Kankuro", "Temari", "Gaara", "Baki"],
    answer: "C"
  },
  {
    q: "Dans Naruto, comment s'appelle l'œil qui permet à Nagato de tout contrôler ?",
    options: ["Sharingan éternel", "Byakugan", "Rinnegan", "Mangekyou"],
    answer: "C"
  },
  {
    q: "Dans Boruto, comment s'appelle le fils de Naruto ?",
    options: ["Himawari", "Konohamaru", "Boruto", "Kawaki"],
    answer: "C"
  },
  {
    q: "Dans Naruto, quel est le surnom de Kakashi ?",
    options: ["L'éclair de Konoha", "Le Ninja Copiste", "Le Sage des Six Chemins", "L'œil Sharingan"],
    answer: "B"
  },
  {
    q: "Dans Naruto, comment s'appelle la coéquipière de l'équipe 7 ?",
    options: ["Hinata", "Ino", "Sakura", "Tenten"],
    answer: "C"
  },
  {
    q: "Dans Naruto, qui a tué le clan Uchiha en une nuit ?",
    options: ["Madara", "Itachi", "Obito", "Danzo"],
    answer: "B"
  },
  {
    q: "Dans Naruto, comment s'appelle la forme ultime de Naruto avec le chakra de tous les Bijuu ?",
    options: ["Mode Sage", "Mode Ermite", "Mode Chakra des Six Chemins", "Kyubi Mode"],
    answer: "C"
  },

  // ════════════════════════════════
  //  ATTACK ON TITAN  (15 questions)
  // ════════════════════════════════
  {
    q: "Dans Attack on Titan, de quel titan Eren hérite-t-il en premier ?",
    options: ["Titan Cuirassé", "Titan Bestial", "Titan Colossal", "Titan Attaquant"],
    answer: "D"
  },
  {
    q: "Dans AoT, comment s'appelle le capitaine du Bataillon d'Exploration ?",
    options: ["Erwin", "Hange", "Levi", "Mike"],
    answer: "C"
  },
  {
    q: "Dans AoT, comment s'appelle la meilleure soldate de sa génération ?",
    options: ["Historia", "Ymir", "Annie", "Mikasa"],
    answer: "D"
  },
  {
    q: "Dans AoT, qui possède le Titan Cuirassé au début ?",
    options: ["Reiner", "Bertholdt", "Zeke", "Porco"],
    answer: "A"
  },
  {
    q: "Dans AoT, comment s'appelle l'ami d'enfance d'Eren ?",
    options: ["Jean", "Connie", "Armin", "Marco"],
    answer: "C"
  },
  {
    q: "Dans AoT, comment s'appelle le mur le plus extérieur ?",
    options: ["Mur Rose", "Mur Sina", "Mur Maria", "Mur Titan"],
    answer: "C"
  },
  {
    q: "Dans AoT, comment s'appelle le pays ennemi d'où viennent les guerriers ?",
    options: ["Liberio", "Marley", "Hizuru", "Paradis"],
    answer: "B"
  },
  {
    q: "Dans AoT, comment s'appelle le Titan Bestial et qui le possède ?",
    options: ["Reiner", "Zeke Jäger", "Porco", "Pieck"],
    answer: "B"
  },
  {
    q: "Dans AoT, comment s'appelle le pouvoir qui permet de toucher les titans et les contrôler ?",
    options: ["Titan Fondateur", "Titan Colossal", "Titan Attaquant", "Titan Mâchoire"],
    answer: "A"
  },
  {
    q: "Dans AoT, comment s'appelle l'opération finale d'Eren pour détruire le monde extérieur ?",
    options: ["L'Assaut Final", "Le Grondement de la Terre", "La Marche des Titans", "L'Extermination"],
    answer: "B"
  },
  {
    q: "Dans AoT, comment s'appelle la femme qui dirige le Bataillon d'Exploration après Erwin ?",
    options: ["Petra", "Mikasa", "Hange Zoë", "Historia"],
    answer: "C"
  },
  {
    q: "Dans AoT, comment se nomme le peuple vivant sur l'île de Paradis ?",
    options: ["Marleyens", "Eldiens", "Titans", "Ackermans"],
    answer: "B"
  },
  {
    q: "Dans AoT, comment s'appelle le titan de Bertholdt ?",
    options: ["Titan Bestial", "Titan Cuirassé", "Titan Colossal", "Titan Mâchoire"],
    answer: "C"
  },
  {
    q: "Dans AoT, quel est le vrai nom de Ymir Fritz ?",
    options: ["La Première Humaine", "La Mère de Tous les Titans", "La Fondatrice Originale", "L'Ancêtre des Eldiens"],
    answer: "B"
  },
  {
    q: "Dans AoT saison 4, comment s'appelle le jeune guerrier de Marley ami d'Eren ?",
    options: ["Gabi", "Falco", "Colt", "Udo"],
    answer: "B"
  },

  // ════════════════════════════════
  //  MY HERO ACADEMIA  (15 questions)
  // ════════════════════════════════
  {
    q: "Dans My Hero Academia, comment s'appelle l'Alter de Deku ?",
    options: ["All For One", "One For All", "Full Cowl", "Blackwhip"],
    answer: "B"
  },
  {
    q: "Dans MHA, comment s'appelle le plus grand héros du monde ?",
    options: ["Endeavor", "Hawks", "All Might", "Best Jeanist"],
    answer: "C"
  },
  {
    q: "Dans MHA, quel est l'Alter de Shoto Todoroki ?",
    options: ["Électricité", "Télékinésie", "Mi-chaud mi-froid", "Durcissement"],
    answer: "C"
  },
  {
    q: "Dans MHA, comment s'appelle le camarade de Deku avec l'Alter Explosion ?",
    options: ["Todoroki", "Kirishima", "Iida", "Bakugo"],
    answer: "D"
  },
  {
    q: "Dans MHA, comment s'appelle le grand villain qui vole les Alters ?",
    options: ["Shigaraki", "Dabi", "Toga", "All For One"],
    answer: "D"
  },
  {
    q: "Dans MHA, comment s'appelle la classe de Deku ?",
    options: ["Classe 1-B", "Classe 2-A", "Classe 1-A", "Classe 3-A"],
    answer: "C"
  },
  {
    q: "Dans MHA, quel est l'Alter de Kirishima ?",
    options: ["Durcissement", "Explosion", "Zéro Gravité", "Moteur"],
    answer: "A"
  },
  {
    q: "Dans MHA, comment s'appelle l'héritier de All For One au sein de la Ligue des Vilains ?",
    options: ["Dabi", "Toga", "Tomura Shigaraki", "Twice"],
    answer: "C"
  },
  {
    q: "Dans MHA, comment s'appelle le héros numéro 2 après la retraite de All Might ?",
    options: ["Hawks", "Best Jeanist", "Endeavor", "Mirko"],
    answer: "C"
  },
  {
    q: "Dans MHA, quel est l'Alter de Ochaco Uraraka ?",
    options: ["Téléportation", "Zéro Gravité", "Élasticité", "Lévitation"],
    answer: "B"
  },
  {
    q: "Dans MHA, comment s'appelle l'école de héros que fréquente Deku ?",
    options: ["Hero School", "Shiketsu High", "Yuuei / UA High School", "Ketsubutsu Academy"],
    answer: "C"
  },
  {
    q: "Dans MHA, qui est le vrai père biologique de Dabi ?",
    options: ["All For One", "All Might", "Endeavor", "Hawks"],
    answer: "C"
  },
  {
    q: "Dans MHA, comment s'appelle l'Alter de Mineta ?",
    options: ["Billes Collantes", "Tentacules", "Expansion", "Duplication"],
    answer: "A"
  },
  {
    q: "Dans MHA, comment s'appelle la première utilisatrice de One For All ?",
    options: ["Nana Shimura", "Lady Nagant", "Star and Stripe", "Cathleen Bate"],
    answer: "A"
  },
  {
    q: "Dans MHA, quel est le vrai nom de Dabi ?",
    options: ["Fuyumi Todoroki", "Toya Todoroki", "Natsuo Todoroki", "Enji Todoroki"],
    answer: "B"
  },

  // ════════════════════════════════
  //  HUNTER X HUNTER  (12 questions)
  // ════════════════════════════════
  {
    q: "Dans Hunter x Hunter, quel est le type de Nen de Killua ?",
    options: ["Émission", "Spécialisation", "Transmutation", "Conjuration"],
    answer: "C"
  },
  {
    q: "Dans HxH, comment s'appelle le père de Gon ?",
    options: ["Killua", "Leorio", "Ging", "Netero"],
    answer: "C"
  },
  {
    q: "Dans HxH, comment s'appelle l'antagoniste principal des Fourmis Chimères ?",
    options: ["Neferpitou", "Shaiapouf", "Meruem", "Youpi"],
    answer: "C"
  },
  {
    q: "Dans HxH, comment s'appelle la troupe des brigands dirigée par Chrollo ?",
    options: ["Zoldyck Family", "Genei Ryodan", "Chimera Ants", "Hunters Association"],
    answer: "B"
  },
  {
    q: "Dans HxH, quel est le type de Nen de Gon ?",
    options: ["Transmutation", "Conjuration", "Émission", "Amplification"],
    answer: "D"
  },
  {
    q: "Dans HxH, comment s'appelle la technique de Killua qui électrocute les ennemis ?",
    options: ["Godspeed", "Thunderbolt", "Godspeed / Kanmuru", "Lightning Speed"],
    answer: "C"
  },
  {
    q: "Dans HxH, comment s'appelle l'examen pour devenir Hunter au début ?",
    options: ["Tournoi Hunter", "Examen Hunter", "Sélection Hunter", "Hunter Test"],
    answer: "B"
  },
  {
    q: "Dans HxH, comment s'appelle la grande araignée numéro 1 de la Genei Ryodan ?",
    options: ["Hisoka", "Illumi", "Chrollo Lucilfer", "Phinks"],
    answer: "C"
  },
  {
    q: "Dans HxH, quel type de Nen utilise Hisoka ?",
    options: ["Amplification", "Transmutation", "Conjuration", "Spécialisation"],
    answer: "B"
  },
  {
    q: "Dans HxH, comment s'appelle la technique de Gon à 100% de son potentiel ?",
    options: ["Full Potential", "Gon's Transformation", "Adult Gon", "Jajanken Max"],
    answer: "C"
  },
  {
    q: "Dans HxH, comment s'appelle l'île de jeu vidéo qui contient un trésor inestimable ?",
    options: ["Greed Island", "Game Island", "Hunter Island", "Killua Island"],
    answer: "A"
  },
  {
    q: "Dans HxH, comment s'appelle la famille d'assassins dont fait partie Killua ?",
    options: ["Freecss", "Nostrade", "Zoldyck", "Lucilfer"],
    answer: "C"
  },

  // ════════════════════════════════
  //  DRAGON BALL  (12 questions)
  // ════════════════════════════════
  {
    q: "Dans Dragon Ball Z, comment s'appelle le fils de Goku ?",
    options: ["Trunks", "Goten", "Gohan", "Pan"],
    answer: "C"
  },
  {
    q: "Dans DBZ, comment s'appelle la fusion entre Goku et Vegeta avec les potaras ?",
    options: ["Gogeta", "Vegito", "Gotenks", "Kefla"],
    answer: "B"
  },
  {
    q: "Dans DBZ, comment s'appelle la technique de téléportation de Goku ?",
    options: ["Shunkan Ido (Instant Transmission)", "Kaio-ken", "Fusion", "Kai Kai"],
    answer: "A"
  },
  {
    q: "Dans Dragon Ball Super, comment s'appelle la forme ultime de Goku ?",
    options: ["Super Saiyan Blue", "Super Saiyan God", "Ultra Instinct", "Super Saiyan 4"],
    answer: "C"
  },
  {
    q: "Dans DBZ, comment s'appelle le prince Saiyan rival de Goku ?",
    options: ["Raditz", "Nappa", "Vegeta", "Turles"],
    answer: "C"
  },
  {
    q: "Dans DBZ, comment s'appelle l'antagoniste de la saga Cell ?",
    options: ["Freezer", "Cell", "Buu", "Broly"],
    answer: "B"
  },
  {
    q: "Dans DBZ, comment s'appelle la technique de Gohan qui libère sa pleine puissance ?",
    options: ["Super Saiyan 2", "Mystic Gohan", "Full Power", "Potential Unlocked"],
    answer: "B"
  },
  {
    q: "Dans Dragon Ball Super, comment s'appelle le dieu de la destruction de l'univers 7 ?",
    options: ["Whis", "Zeno", "Beerus", "Grand Priest"],
    answer: "C"
  },
  {
    q: "Dans DBZ, quel est le nom de la planète natale des Saiyans ?",
    options: ["Namek", "Planeta Végéta", "Végéta", "Saiyan Planet"],
    answer: "C"
  },
  {
    q: "Dans Dragon Ball, comment s'appelle l'objet qui exauce les vœux ?",
    options: ["Dragon Stone", "Dragon Balls", "Étoiles du Dragon", "Dragon Sphères"],
    answer: "B"
  },
  {
    q: "Dans DBZ, comment s'appelle la fusion par danse entre Goku et Vegeta ?",
    options: ["Vegito", "Gogeta", "Gotenks", "Broly Fusion"],
    answer: "B"
  },
  {
    q: "Dans Dragon Ball Super, comment s'appelle le Saiyan légendaire revisite ?",
    options: ["Turles", "Raditz", "Broly", "Cumber"],
    answer: "C"
  },

  // ════════════════════════════════
  //  FULLMETAL ALCHEMIST  (10 questions)
  // ════════════════════════════════
  {
    q: "Dans FMA Brotherhood, quel est le principe fondamental de l'alchimie ?",
    options: ["Loi de conservation", "Échange équivalent", "Transmutation parfaite", "Règle des métaux"],
    answer: "B"
  },
  {
    q: "Dans FMA, comment s'appelle le frère d'Edward Elric ?",
    options: ["Roy", "Hughes", "Alphonse", "Ling"],
    answer: "C"
  },
  {
    q: "Dans FMA Brotherhood, comment s'appelle le grand antagoniste ?",
    options: ["Scar", "Envy", "Père (Father)", "Pride"],
    answer: "C"
  },
  {
    q: "Dans FMA, quel officier militaire utilise la flamme comme alchimie ?",
    options: ["Armstrong", "Mustang", "Hawkeye", "Grumman"],
    answer: "B"
  },
  {
    q: "Dans FMA, qu'ont perdu les frères Elric lors de leur transmutation ratée ?",
    options: ["Leurs pouvoirs", "Leurs parents", "Leurs corps (bras, jambe, corps entier)", "Leur mémoire"],
    answer: "C"
  },
  {
    q: "Dans FMA, comment s'appelle le petit péché mignon d'Envy ?",
    options: ["Lust", "Greed", "Gluttony", "Wrath"],
    answer: "C"
  },
  {
    q: "Dans FMA, comment s'appelle la Pierre Philosophale dans la série ?",
    options: ["Philosopher's Stone", "Red Stone", "Blood Stone", "Soul Stone"],
    answer: "A"
  },
  {
    q: "Dans FMA, comment s'appelle la femme colonel qui surveille Mustang ?",
    options: ["Olivier Armstrong", "Riza Hawkeye", "Maria Ross", "Izumi Curtis"],
    answer: "B"
  },
  {
    q: "Dans FMA, comment s'appelle le maître alchimiste d'Edward et Alphonse ?",
    options: ["Van Hohenheim", "Sig Curtis", "Izumi Curtis", "Dr. Marcoh"],
    answer: "C"
  },
  {
    q: "Dans FMA, qu'est-ce que la Porte de la Vérité représente ?",
    options: ["L'entrée du paradis", "La source de tout savoir alchimique", "Le royaume des morts", "La Terre Promise"],
    answer: "B"
  },

  // ════════════════════════════════
  //  DEATH NOTE  (10 questions)
  // ════════════════════════════════
  {
    q: "Dans Death Note, quel est le vrai nom de Kira ?",
    options: ["Near", "Mello", "L", "Light Yagami"],
    answer: "D"
  },
  {
    q: "Dans Death Note, comment s'appelle le shinigami de Light ?",
    options: ["Rem", "Gelus", "Ryuk", "Sidoh"],
    answer: "C"
  },
  {
    q: "Dans Death Note, comment s'appelle le détective qui poursuit Kira ?",
    options: ["Near", "Mello", "Watari", "L"],
    answer: "D"
  },
  {
    q: "Dans Death Note, comment s'appelle le successeur de L ?",
    options: ["Mello", "Near", "Matt", "Roger"],
    answer: "B"
  },
  {
    q: "Dans Death Note, quel est le vrai nom de L ?",
    options: ["Mihael Keehl", "Nate River", "L Lawliet", "Roger Ruvie"],
    answer: "C"
  },
  {
    q: "Dans Death Note, quel est le règle principale du carnet de la mort ?",
    options: ["Tuer par magie", "La personne dont le nom est écrit mourra", "Contrôler les humains", "Voler les âmes"],
    answer: "B"
  },
  {
    q: "Dans Death Note, comment s'appelle la chaîne TV que Light utilise pour ses plans ?",
    options: ["NHK", "Sakura TV", "Kira TV", "Japan TV"],
    answer: "B"
  },
  {
    q: "Dans Death Note, comment s'appelle la seconde Kira ?",
    options: ["Misa Amane", "Takada", "Naomi Misora", "Sayu Yagami"],
    answer: "A"
  },
  {
    q: "Dans Death Note, comment s'appelle le shinigami amoureux de Misa ?",
    options: ["Ryuk", "Sidoh", "Gelus", "Rem"],
    answer: "D"
  },
  {
    q: "Dans Death Note, où Light cache-t-il le Death Note au départ ?",
    options: ["Dans un coffre-fort secret sous son bureau", "Dans sa chambre sous le matelas", "Dans la bibliothèque de l'école", "Dans un casier"],
    answer: "A"
  },

  // ════════════════════════════════
  //  DEMON SLAYER  (12 questions)
  // ════════════════════════════════
  {
    q: "Dans Demon Slayer, quelle est la première respiration de Tanjiro ?",
    options: ["Respiration du Feu", "Respiration du Vent", "Respiration de l'Eau", "Respiration du Tonnerre"],
    answer: "C"
  },
  {
    q: "Dans Demon Slayer, comment s'appelle le chef suprême des démons ?",
    options: ["Doma", "Akaza", "Kokushibo", "Muzan Kibutsuji"],
    answer: "D"
  },
  {
    q: "Dans Demon Slayer, comment s'appelle la sœur de Tanjiro devenue démon ?",
    options: ["Kanao", "Aoi", "Nezuko", "Shinobu"],
    answer: "C"
  },
  {
    q: "Dans Demon Slayer, comment s'appelle le Pilier de la Flamme de l'arc Mugen Train ?",
    options: ["Gyomei", "Sanemi", "Obanai", "Rengoku"],
    answer: "D"
  },
  {
    q: "Dans Demon Slayer, comment s'appelle la respiration finale de Tanjiro liée au soleil ?",
    options: ["Respiration de la Lune", "Respiration du Soleil / Hinokami Kagura", "Respiration des Fleurs", "Respiration de la Brume"],
    answer: "B"
  },
  {
    q: "Dans Demon Slayer, comment s'appelle le Pilier de l'Eau ?",
    options: ["Giyu Tomioka", "Sanemi Shinazugawa", "Tengen Uzui", "Muichiro Tokito"],
    answer: "A"
  },
  {
    q: "Dans Demon Slayer, comment s'appelle le démon de rang supérieur 3 qui a tué Rengoku ?",
    options: ["Doma", "Kokushibo", "Akaza", "Gyutaro"],
    answer: "C"
  },
  {
    q: "Dans Demon Slayer, comment s'appelle le Pilier du Son ?",
    options: ["Gyomei", "Tengen Uzui", "Obanai", "Muichiro"],
    answer: "B"
  },
  {
    q: "Dans Demon Slayer, comment s'appelle la technique de respiration de Zenitsu ?",
    options: ["Respiration du Feu", "Respiration du Tonnerre", "Respiration de la Foudre", "Respiration de l'Éclair"],
    answer: "B"
  },
  {
    q: "Dans Demon Slayer, comment s'appelle la compagne de Tanjiro dans sa formation ?",
    options: ["Mitsuri", "Aoi", "Kanao Tsuyuri", "Shinobu"],
    answer: "C"
  },
  {
    q: "Dans Demon Slayer, quel est le vrai nom de l'ancêtre de Kokushibo ?",
    options: ["Yoriichi Tsugikuni", "Michikatsu Tsugikuni", "Suyako", "Sumire"],
    answer: "B"
  },
  {
    q: "Dans Demon Slayer, comment s'appelle l'arc où ils combattent dans le train ?",
    options: ["Arc Village des Forgerons", "Arc Mugen Train", "Arc Quartier de Plaisirs", "Arc Château Infini"],
    answer: "B"
  },

  // ════════════════════════════════
  //  BLEACH  (10 questions)
  // ════════════════════════════════
  {
    q: "Dans Bleach, quel est le nom du zanpakuto de Ichigo Kurosaki ?",
    options: ["Senbonzakura", "Zabimaru", "Zangetsu", "Hyorinmaru"],
    answer: "C"
  },
  {
    q: "Dans Bleach, comment s'appelle la technique de libération totale du zanpakuto ?",
    options: ["Shikai", "Bankai", "Resurreccion", "Vollständig"],
    answer: "B"
  },
  {
    q: "Dans Bleach, comment s'appelle le grand antagoniste de la Soul Society arc ?",
    options: ["Gin Ichimaru", "Sosuke Aizen", "Yhwach", "Grimmjow"],
    answer: "B"
  },
  {
    q: "Dans Bleach, comment s'appelle le guide d'âmes qui donne ses pouvoirs à Ichigo ?",
    options: ["Orihime", "Yoruichi", "Rukia", "Rangiku"],
    answer: "C"
  },
  {
    q: "Dans Bleach, comment s'appelle le monde des âmes ?",
    options: ["Hueco Mundo", "Soul Society", "Seireitei", "Rukongai"],
    answer: "B"
  },
  {
    q: "Dans Bleach, comment s'appelle la forme ultime des Arrancars ?",
    options: ["Bankai", "Vollständig", "Resurreccion", "Shunko"],
    answer: "C"
  },
  {
    q: "Dans Bleach, comment s'appelle le 13ème capitaine ami d'Ichigo ?",
    options: ["Byakuya Kuchiki", "Shunsui Kyoraku", "Jushiro Ukitake", "Mayuri Kurotsuchi"],
    answer: "C"
  },
  {
    q: "Dans Bleach TYBW, comment s'appelle le roi des Quincys ?",
    options: ["Uryu Ishida", "Yhwach", "Jugram Haschwalth", "Lille Barro"],
    answer: "B"
  },
  {
    q: "Dans Bleach, comment s'appelle le Bankai de Byakuya Kuchiki ?",
    options: ["Senbonzakura Kageyoshi", "Daiguren Hyorinmaru", "Kamishini no Yari", "Konjiki Ashisogi Jizo"],
    answer: "A"
  },
  {
    q: "Dans Bleach, comment s'appelle l'arc final de la série animée ?",
    options: ["Arc Hueco Mundo", "Arc Soul Society", "The Thousand-Year Blood War", "Arc Fullbring"],
    answer: "C"
  },

  // ════════════════════════════════
  //  JUJUTSU KAISEN  (10 questions)
  // ════════════════════════════════
  {
    q: "Dans Jujutsu Kaisen, comment s'appelle l'expansion territoriale de Gojo Satoru ?",
    options: ["Malevolent Shrine", "Iron Mountain Coffin", "Infinite Void", "Horizon of the Captivating Skandha"],
    answer: "C"
  },
  {
    q: "Dans Jujutsu Kaisen, quel fléau est scellé en Yuji Itadori ?",
    options: ["Mahito", "Jogo", "Choso", "Ryomen Sukuna"],
    answer: "D"
  },
  {
    q: "Dans Jujutsu Kaisen, comment s'appelle la technique secrète de Gojo ?",
    options: ["Hollow Purple", "Blue Infinity", "Red Reversal", "Unlimited Void"],
    answer: "A"
  },
  {
    q: "Dans Jujutsu Kaisen, comment s'appelle l'école de sorciers que fréquente Yuji ?",
    options: ["Kyoto Jujutsu High", "Tokyo Metropolitan Jujutsu Technical High", "Jujutsu Academy", "Sorcerer School"],
    answer: "B"
  },
  {
    q: "Dans Jujutsu Kaisen, comment s'appelle la technique innée de Megumi Fushiguro ?",
    options: ["Malediction Innée", "Ten Shadows Technique", "Six Eyes", "Divergent Fist"],
    answer: "B"
  },
  {
    q: "Dans JJK, comment s'appelle l'antagoniste qui utilise la technique de la poupée ?",
    options: ["Mahito", "Suguru Geto", "Kenjaku", "Hanami"],
    answer: "C"
  },
  {
    q: "Dans JJK, comment s'appelle l'expansion de Sukuna ?",
    options: ["Infinite Void", "Malevolent Shrine", "Coffin of the Iron Mountain", "Domain of Fists"],
    answer: "B"
  },
  {
    q: "Dans JJK, comment s'appelle la technique de Nobara Kugisaki ?",
    options: ["Straw Doll Technique", "Shadow Technique", "Hairpin Technique", "Nail Art"],
    answer: "A"
  },
  {
    q: "Dans JJK, quel grade de fléau est Sukuna considéré ?",
    options: ["Grade 1", "Grade Spécial 2", "Grade Spécial 1", "Hors-Grade"],
    answer: "C"
  },
  {
    q: "Dans JJK, comment s'appelle le fils de Toji Fushiguro ?",
    options: ["Yuji", "Megumi Fushiguro", "Aoi Todo", "Noritoshi Kamo"],
    answer: "B"
  },

  // ════════════════════════════════
  //  DIVERS ANIMÉS  (12 questions)
  // ════════════════════════════════
  {
    q: "Dans Code Geass, comment s'appelle le pouvoir de Lelouch ?",
    options: ["Alchemy", "Geass", "Sharingan", "Code"],
    answer: "B"
  },
  {
    q: "Dans Steins;Gate, quel appareil Okabe transforme en machine à voyager dans le temps ?",
    options: ["Imprimante", "Micro-ondes", "Téléviseur", "Réfrigérateur"],
    answer: "B"
  },
  {
    q: "Dans That Time I Got Reincarnated as a Slime, comment s'appelle le slime protagoniste ?",
    options: ["Gobta", "Benimaru", "Rimuru", "Veldora"],
    answer: "C"
  },
  {
    q: "Dans Overlord, comment s'appelle le protagoniste squelette ?",
    options: ["Demiurge", "Sebas", "Cocytus", "Ainz Ooal Gown"],
    answer: "D"
  },
  {
    q: "Dans Black Clover, comment s'appelle la magie spéciale d'Asta ?",
    options: ["Magie Noire", "Magie du Temps", "Anti-Magie", "Magie des Ténèbres"],
    answer: "C"
  },
  {
    q: "Dans Fairy Tail, comment s'appelle le dragon père de Natsu ?",
    options: ["Grandeeney", "Metalicana", "Weisslogia", "Igneel"],
    answer: "D"
  },
  {
    q: "Dans Sword Art Online, comment s'appelle l'antagoniste du premier arc ?",
    options: ["Sugou", "Heathcliff / Kayaba Akihiko", "Death Gun", "Gabriel"],
    answer: "B"
  },
  {
    q: "Dans Vinland Saga, comment s'appelle le guerrier légendaire père de Thorfinn ?",
    options: ["Askeladd", "Bjorn", "Thors", "Floki"],
    answer: "C"
  },
  {
    q: "Dans No Game No Life, quel est le nom du duo frère-sœur imbattable ?",
    options: ["Alpha et Beta", "Sora et Shiro (Blank)", "Kirito et Asuna", "Rim et Ram"],
    answer: "B"
  },
  {
    q: "Dans Evangelion, comment s'appelle le mécha piloté par Shinji ?",
    options: ["Gundam RX-78", "EVA Unit-00", "EVA Unit-01", "Gurren Lagann"],
    answer: "C"
  },
  {
    q: "Dans Re:Zero, comment s'appelle la capacité de Subaru à revenir dans le temps ?",
    options: ["Time Leap", "Reset World", "Return by Death", "Chrono Break"],
    answer: "C"
  },
  {
    q: "Dans Tokyo Revengers, comment s'appelle le chef fondateur de Toman ?",
    options: ["Draken", "Chifuyu", "Mikey (Manjiro Sano)", "Kazutora"],
    answer: "C"
  },
];

// ─── STOCKAGE EN MÉMOIRE ─────────────────────────────────────────
const rooms = {};

// ─── UTILITAIRES ─────────────────────────────────────────────────
function getJid(msg) {
  return msg.key?.participant || msg.key?.remoteJid || "inconnu";
}

function getName(msg) {
  const push = msg.pushName || "";
  const jid  = getJid(msg);
  return push.trim() || ("@" + jid.split("@")[0]);
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getText(msg) {
  return (
    msg.message?.conversation ||
    msg.message?.extendedTextMessage?.text ||
    msg.message?.imageMessage?.caption ||
    msg.message?.videoMessage?.caption ||
    ""
  ).trim();
}

// ─── CONSTRUCTION DES MESSAGES ───────────────────────────────────
function msgQuestion(room) {
  const q      = room.questionPool[room.currentQIndex];
  const num    = room.currentQIndex + 1;
  const total  = room.questionPool.length;
  const opts   = q.options.map((o, i) => `   *${"ABCD"[i]}:* ${o}`).join("\n");
  return (
    `╔══════════════════════════╗\n` +
    `║  🎌 VINT-QUIZ  •  Q${String(num).padStart(2,"0")}/${total}  ║\n` +
    `╚══════════════════════════╝\n\n` +
    `❓ *${q.q}*\n\n` +
    `${opts}\n\n` +
    `⏳ *${CFG.QUESTION_TIME} secondes* — Tape *A*, *B*, *C* ou *D*`
  );
}

function msgStats(room, reveal = false) {
  const q      = room.questionPool[room.currentQIndex];
  const letters= ["A","B","C","D"];
  const sorted = Object.entries(room.players).sort((a,b) => b[1].score - a[1].score);
  const medals = ["🥇","🥈","🥉"];

  let out = "";
  if (reveal) {
    out += `✅ *Réponse : ${q.answer} — ${q.options[letters.indexOf(q.answer)]}*\n\n`;
  }
  out += `📊 *Classement après Q${room.currentQIndex + 1} :*\n`;
  sorted.forEach(([, p], i) => {
    out += `${medals[i] || `  ${i+1}.`} *${p.name}* — ${p.score} pt${p.score!==1?"s":""}\n`;
  });
  return out;
}

function msgFinal(room) {
  const sorted = Object.entries(room.players).sort((a,b) => b[1].score - a[1].score);
  const medals = ["🥇","🥈","🥉"];
  let out =
    `╔══════════════════════════╗\n` +
    `║   🏁  QUIZ TERMINÉ !    ║\n` +
    `╚══════════════════════════╝\n\n` +
    `🏆 *Classement Final*\n` +
    `──────────────────────────\n`;
  sorted.forEach(([, p], i) => {
    out += `${medals[i] || `  ${i+1}.`} *${p.name}* — ${p.score} pt${p.score!==1?"s":""}\n`;
  });
  if (sorted.length && sorted[0][1].score > 0) {
    out += `\n🎉 Bravo *${sorted[0][1].name}* pour ta victoire ! 🏆`;
  }
  out += `\n\nTape *.vquiz* pour une nouvelle partie !`;
  return out;
}

// ─── LOGIQUE DE JEU ──────────────────────────────────────────────
async function nextQuestion(sock, chatId) {
  const room = rooms[chatId];
  if (!room) return;

  room.currentQIndex++;
  room.currentAnswers = {};
  for (const jid in room.players) room.players[jid].answered = false;

  if (room.currentQIndex >= room.questionPool.length) {
    const fin = msgFinal(room);
    clearTimeout(room.questionTimer);
    delete rooms[chatId];
    return sock.sendMessage(chatId, { text: fin });
  }

  await sock.sendMessage(chatId, { text: msgQuestion(room) });

  room.questionTimer = setTimeout(async () => {
    if (!rooms[chatId]) return;
    const q = room.questionPool[room.currentQIndex];
    for (const jid in room.currentAnswers) {
      if (room.currentAnswers[jid] === q.answer) room.players[jid].score++;
    }
    await sock.sendMessage(chatId, { text: msgStats(room, true) });
    setTimeout(() => nextQuestion(sock, chatId), CFG.PAUSE_BETWEEN);
  }, CFG.QUESTION_TIME * 1000);
}

// ─── TRAITEMENT DE TOUS LES MESSAGES (jn + A/B/C/D) ─────────────
async function handleIncoming(sock, msg) {
  const chatId = msg.key?.remoteJid;
  const room   = rooms[chatId];
  if (!room) return;

  const auteur = getJid(msg);
  const name   = getName(msg);
  const raw    = getText(msg);
  const text   = raw.toLowerCase();
  const upper  = raw.toUpperCase();

  // ── LOBBY : rejoindre ─────────────────────────────────────────
  if (room.state === "lobby" && text === "jn") {
    if (room.players[auteur]) {
      return sock.sendMessage(chatId, { text: `⚠️ *${name}*, tu es déjà dans le lobby !` });
    }
    room.players[auteur] = { name, score: 0, answered: false };
    const nb = Object.keys(room.players).length;
    return sock.sendMessage(chatId, {
      text: `✅ *${name}* a rejoint le lobby ! (${nb} joueur${nb>1?"s":""} en attente)`
    });
  }

  // ── JEU : répondre A / B / C / D ─────────────────────────────
  if (room.state === "playing" && ["A","B","C","D"].includes(upper) && raw.length === 1) {
    if (!room.players[auteur]) return; // spectateur
    if (room.players[auteur].answered) return; // déjà répondu

    room.players[auteur].answered = true;
    room.currentAnswers[auteur]   = upper;

    const q       = room.questionPool[room.currentQIndex];
    const correct = upper === q.answer;
    await sock.sendMessage(chatId, {
      text: `${correct ? "✅" : "❌"} *${name}* a répondu *${upper}*`
    });

    // Si tout le monde a répondu → on passe direct
    const nbTotal    = Object.keys(room.players).length;
    const nbAnswered = Object.values(room.players).filter(p => p.answered).length;
    if (nbAnswered >= nbTotal) {
      clearTimeout(room.questionTimer);
      for (const jid in room.currentAnswers) {
        if (room.currentAnswers[jid] === q.answer) room.players[jid].score++;
      }
      await sock.sendMessage(chatId, { text: msgStats(room, true) });
      setTimeout(() => nextQuestion(sock, chatId), CFG.PAUSE_BETWEEN);
    }
  }
}

// ─── EXPORT Ghost ──────────────────────────────────────────────
export default {
  command     : "vquiz",
  category    : "fun",
  description : "Quiz Animés multijoueur • lobby 45s • A/B/C/D • scores • classement",
  usage       : ".vquiz | .vquiz stop",
  fromMe      : false,
  isGroup     : false, // fonctionne aussi bien en groupe qu'en privé

  // ── Handler appelé quand quelqu'un tape .quiz ─────────────────
  async handler(sock, msg, args, { prefix } = {}) {
    const chatId = msg.key.remoteJid;
    const auteur = getJid(msg);
    const name   = getName(msg);
    const input  = (args || []).join(" ").toLowerCase().trim();
    const room   = rooms[chatId];

    // ── .quiz stop ──────────────────────────────────────────────
    if (input === "stop") {
      if (!room) return sock.sendMessage(chatId, { text: "⚠️ Aucun quiz en cours." });
      clearTimeout(room.lobbyTimer);
      clearTimeout(room.questionTimer);
      const fin = room.state === "playing" ? msgFinal(room) : "🚫 *Lobby annulé.* Aucune partie lancée.";
      delete rooms[chatId];
      return sock.sendMessage(chatId, { text: fin });
    }

    // ── Quiz déjà en cours ──────────────────────────────────────
    if (room) {
      return sock.sendMessage(chatId, {
        text: `⚠️ Un quiz est déjà en cours dans ce chat !\nTape *.vquiz stop* pour l'arrêter.`
      });
    }

    // ── Ouvrir le lobby ─────────────────────────────────────────
    rooms[chatId] = {
      state          : "lobby",
      players        : { [auteur]: { name, score: 0, answered: false } },
      lobbyTimer     : null,
      questionTimer  : null,
      questionPool   : [],
      currentQIndex  : -1,
      currentAnswers : {}
    };

    await sock.sendMessage(chatId, {
      text:
        `╔══════════════════════════╗\n` +
        `║   🎌  VINT-QUIZ LOBBY   ║\n` +
        `╚══════════════════════════╝\n\n` +
        `Quiz lancé par *${name}* !\n\n` +
        `👥 Tape *jn* pour rejoindre\n` +
        `⏳ Démarrage dans *${CFG.LOBBY_WAIT} secondes*\n` +
        `❌ *.vquiz stop* pour annuler\n\n` +
        `📋 *${CFG.TOTAL_QUESTIONS} questions* • ⏱️ *${CFG.QUESTION_TIME}s* par question`
    });

    // Timer lobby
    rooms[chatId].lobbyTimer = setTimeout(async () => {
      const r = rooms[chatId];
      if (!r || r.state !== "lobby") return;

      const nb = Object.keys(r.players).length;
      r.state        = "playing";
      r.questionPool = shuffle(ALL_QUESTIONS).slice(0, CFG.TOTAL_QUESTIONS);
      r.currentQIndex = -1;

      const playerList = Object.values(r.players).map(p => `• ${p.name}`).join("\n");
      await sock.sendMessage(chatId, {
        text:
          `✅ *Lobby fermé !*\n\n` +
          `👥 *${nb} joueur${nb>1?"s":""}* :\n${playerList}\n\n` +
          `🚀 La partie commence dans *3 secondes*...`
      });

      setTimeout(() => nextQuestion(sock, chatId), 3000);
    }, CFG.LOBBY_WAIT * 1000);
  },

  // ── Listener global : capte jn et les lettres A/B/C/D ─────────
  // Ghost appelle "before" sur chaque message avant le handler
  async before(sock, msg) {
    await handleIncoming(sock, msg);
    return false; // false = on ne bloque pas les autres plugins
  }
};
