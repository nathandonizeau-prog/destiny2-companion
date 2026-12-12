// Builds Path of Exile 2 (version 1.0, ligue Conquerors of Wraeclast).
// Résumés en français des guides Maxroll mis à jour pour la 1.0, relus le 12 décembre 2026. Noms de gemmes, passifs et objets en anglais, comme dans le jeu.
// Statut : "ok" = guide déclaré à jour 1.0 ; "wip" = l'auteur indique que le guide est encore en cours de mise à jour 1.0.
const MX = "https://maxroll.gg";
const POE2_BUILDS = [
  {
    id: "shield-wall-warbringer", cls: "Warrior", asc: "Warbringer", name: "Shield Wall Warbringer", tier: "S", status: "ok",
    author: "cArn_", updated: "11 décembre 2026", url: MX + "/poe2/build-guides/shield-wall-warbringer-build-guide",
    role: "Mêlée, armure, cris de guerre",
    pitch: "Shield Wall pose d'énormes fissures sur tout l'écran, et chaque autre compétence du build les fait exploser. Très solide contre les dégâts élémentaires, et aucun unique n'est obligatoire.",
    loop: [
      "Ouverture sur un boss : Infernal Cry, puis Shield Wall, Fortifying Cry, Shield Wall.",
      "Ensuite, alterne Shield Wall et un cri (Fortifying Cry ou Infernal Cry) pour faire exploser les fissures. Quand Infernal Cry n'a plus de charges d'exertion, remplace un Fortifying Cry par lui.",
      "Quand l'armure du boss est entièrement brisée, lance Sunder : il augmente encore les dégâts subis et fait aussi exploser les fissures.",
      "Pose War Banner dès que tu as assez de Glory. Leap Slam et Shield Charge servent à bouger et font eux aussi exploser les fissures."
    ],
    skills: ["Shield Wall + Ahn's Citadel + Kaom's Madness (fissures ramifiées)", "Fortifying Cry (Guard, explose les fissures)", "Infernal Cry (renforce les attaques, génère de la Rage)", "Sunder (après l'armure brisée)", "Leap Slam, Shield Charge (mobilité)", "War Banner + Daresso's Passion (boss)"],
    asc_order: ["Answered Call, seulement en attendant Fortifying Cry", "Warcaller's Bellow : plus de temps de recharge sur les cris, qui font aussi exploser les cadavres", "Anvil's Weight : tous tes dégâts brisent l'armure", "Imploding Impacts : l'armure brisée passe sous 0", "Jade Heritage : réduction des dégâts physiques et une compétence de Guard"],
    defense: "Armure, avec le modificateur Armour applies to Elemental Damage sur l'équipement. Résistances à 75 % et le plus de vie possible.",
    gear: ["Bouclier avec le plus d'armure possible", "Torse vie + armure en priorité", "Gants avec vitesse d'attaque, bijoux avec Skill Speed (modificateur désacralisé)", "Unique qui fait passer un cap : Thrillsteel"],
    tips: ["Les cris se lancent sur le 2e set d'armes : alloue les passifs propres à ce set (lignes vertes dans l'arbre du guide)."],
    pros: ["Équipement facile à trouver", "Bons dégâts avec peu de moyens", "Explosions de cadavres"],
    cons: ["Animations lentes au début", "Monte moins haut en toute fin de partie"]
  },
  {
    id: "minion-army-spirit-walker", cls: "Huntress", asc: "Spirit Walker", name: "Minion Army Spirit Walker", tier: "S", status: "wip",
    author: "Helm Breaker", updated: "12 décembre 2026", url: MX + "/poe2/build-guides/minion-army-spirit-walker-build-guide",
    role: "Invocateur, compagnon unique",
    pitch: "Après la première ascendance, tu passes en armée de minions, puis tu apprivoises un compagnon unique, le singe Mighty Silverfist, qui fait l'essentiel des dégâts. Peu de touches à presser.",
    loop: [
      "Acte 1 et début de l'acte 2 : arbalète (Makeshift Crossbow, ramassée ou achetée à Renly, à Clearfell) avec Explosive Grenade, Flash Grenade et Gas Grenade. Pose War Banner avant un boss.",
      "Garde toutes les gemmes de soutien non taillées de niveau 1 et 2 que tu trouves : elles serviront au passage en minions.",
      "Vers le niveau 22, après la première Trial of the Sekhemas : prends Wild Protector et refais l'arbre pour les minions (prévois environ 5 000 or).",
      "Deuxième ascendance (acte 3) : The Natural Order, puis apprivoise Mighty Silverfist.",
      "Troisième ascendance : The Catha's Balance, et procure-toi un Tyranny's Grip runeforgé dès que possible."
    ],
    skills: ["Leveling : Explosive / Flash / Gas Grenade, Crossbow Shot, War Banner", "Wild Protector puis le compagnon Mighty Silverfist", "Soutiens cités : Minion Splash I, Last Gasp, Pain Offering, Freezing Mark, Lightning Attunement"],
    asc_order: ["Wild Protector", "The Natural Order", "The Catha's Balance"],
    defense: "Bouclier d'énergie et évasion, Loyalty et Captivating Companionship pour réduire les dégâts subis, Ghost Dance pour la récupération. Plus tard Chaos Inoculation et Convalescence.",
    gear: ["Casque, sceptre et amulette avec +niveau des compétences de minions", "Uniques : Enfolding Dawn (campagne), Soul Mantle (niveau 36), Tyranny's Grip runeforgé (fin)"],
    tips: ["L'auteur précise que le guide et l'arbre sont encore une version « 1.0 preview » basée sur les notes de patch."],
    pros: ["Très gros dégâts", "Peu de touches", "Très solide avec Chaos Inoculation"],
    cons: ["Leveling sans minions aux actes 1 et 2", "Il faut apprivoiser un compagnon précis"]
  },
  {
    id: "permafrost-bolt-witchhunter", cls: "Mercenary", asc: "Witchhunter", name: "Permafrost Bolt Witchhunter", tier: "S", status: "ok",
    author: "aer0", updated: "11 décembre 2026", url: MX + "/poe2/build-guides/permafrost-bolt-witchhunter-build-guide",
    role: "Arbalète, froid, bouclier Sorcery Ward",
    pitch: "Tu gèles les groupes avec Permafrost Bolts, puis Fragmentation Rounds fait exploser les ennemis gelés en chaîne. Mêmes compétences du niveau 1 à 100, sans refaire l'arbre.",
    loop: [
      "Nettoyage : Permafrost Bolts gèle ou tue le groupe, puis Fragmentation Rounds achève les ennemis gelés (un seul gelé suffit grâce au perçage).",
      "Boss : pose Explosive Grenade avant qu'il apparaisse, puis Freezing Mark, puis Permafrost Bolts jusqu'au gel.",
      "Boss gelé : Fragmentation Rounds, jusqu'à 3 fois sur un unique.",
      "Juste après un gel, le boss résiste mieux aux altérations : lance quelques Explosive Grenade, puis recommence à geler."
    ],
    skills: ["Permafrost Bolts + Close Combat II", "Fragmentation Rounds", "Explosive Grenade", "Freezing Mark", "Herald of Ash (première gemme d'esprit)", "Herald of Ice + Shard Scavenger (via le changement d'arme)", "Wind Dancer", "Arjun's Medal en fin de partie"],
    asc_order: ["Pitiless Killer (Culling Strike)", "Judge, Jury, and Executioner : le premier coup retire 5 à 30 % de la vie", "Obsessive Rituals : bouclier Sorcery Ward basé sur armure + évasion", "Ceremonial Ablution : le bouclier protège aussi du physique et du chaos"],
    defense: "Évasion, Deflect et le bouclier Sorcery Ward (5 000 points maximum : au-delà de 16 667 armure + évasion cumulées, investis plutôt dans Deflect).",
    gear: ["Arbalète avec dégâts plats et vitesse d'attaque", "Résistances au maximum puis le plus d'évasion possible", "Uniques utiles : Sine Aequo, Hyrri's Ire"],
    tips: ["Verrouille l'arme sur les deux sets (clic droit sur l'indicateur Weapon Set I). Mets Permafrost Bolts sur le set I, Fragmentation Rounds et Explosive Grenade sur le set II, et Crossbow Shot I et II sur deux touches : tu enchaînes sans recharger.", "Shard Scavenger recharge l'arbalète et rend une utilisation de grenade après chaque Fragmentation Rounds."],
    pros: ["Campagne très facile", "Énorme bouclier défensif", "Pas de refonte de l'arbre"],
    cons: ["Le style arbalète ne plaît pas à tout le monde", "Mal placé, tu peux te faire submerger"]
  },
  {
    id: "falling-thunder-martial-artist", cls: "Monk", asc: "Martial Artist", name: "Falling Thunder Martial Artist", tier: "A", status: "ok",
    author: "Milkybk_", updated: "11 décembre 2026", url: MX + "/poe2/build-guides/falling-thunder-martial-artist-build-guide",
    role: "Bâton, charges de puissance, critique",
    pitch: "Tu accumules des charges de puissance et tu les dépenses avec Falling Thunder pour des coups énormes. En fin de partie, Martial Master transforme chaque attaque en points de combo, convertis en charges à la demande.",
    loop: [
      "Début de carte : Whirling Assault (pour les combos), Tempest Bell, Whirling Assault (charges), puis active Charged Staff.",
      "Reste de la carte : garde Charged Staff actif et alterne Whirling Assault (combos vers charges) et Falling Thunder.",
      "Boss : monte à 6 charges de puissance avec Whirling Assault, lance Falling Thunder, recommence.",
      "Contre un boss pinnacle seul, retire Nova Projectiles I et les soutiens utilitaires de Falling Thunder (échange de gemmes simple)."
    ],
    skills: ["Falling Thunder", "Whirling Assault + Culmination II + Ailith's Chimes (charges à la demande)", "Charged Staff", "Tempest Bell", "Herald of Ice (il faut assez de froid pour geler)"],
    asc_order: ["Martial Master : toutes les attaques donnent des points de combo", "Martial Adept : recharge le bouclier d'énergie en dépensant des combos, immunité aux malédictions", "Runic Meridians : 5 runes en plus (Craiceann's Rune of Warding, Rune of Culmination, Farrul's Rune of the Chase…)"],
    defense: "Chaos Inoculation avec bouclier d'énergie, évasion et Deflection. Abasement et Shimmering Mirage pour ne pas rester étourdi ou gelé.",
    gear: ["Obligatoires : Ailith's Chimes et Garukhan's Resolve (pour le setup critique)", "Bâton (quarterstaff) à gros dégâts physiques avec chance de critique", "Froid en plus : Heart of the Well, Fists of Stone, anneaux de froid", "Bottes 35 % de vitesse, gemmes niveau 20 qualité 20 en 6 liens"],
    tips: ["Charges de puissance pendant la progression : Wing Blast + Killing Palm (acte 1), Siphoning Strike + Devour (acte 2), Reaper's Invocation + Profane Ritual (début des cartes), puis Ailith's Chimes + Martial Master."],
    pros: ["Monte très haut", "Explosions du Herald", "Gros dégâts sur les boss"],
    cons: ["Mêlée", "Acte 1 difficile", "Style basé sur les combos"]
  },
  {
    id: "poisonburst-arrow-pathfinder", cls: "Ranger", asc: "Pathfinder", name: "Poisonburst Arrow Pathfinder", tier: "A", status: "ok",
    author: "Crouching_Tuna", updated: "11 décembre 2026", url: MX + "/poe2/build-guides/poisonburst-arrow-pathfinder",
    pob: MX + "/poe2/pob/v92eh06t",
    role: "Arc, poison, nettoyage rapide",
    pitch: "Le poison se propage et fait exploser les monstres. Overwhelming Toxicity double la limite de poisons, et le sprint sans étourdissement lourd en fait le build le plus rapide du jeu selon l'auteur.",
    loop: [
      "Acte 1 : Lightning Rod puis Lightning Arrow, Frost Bomb pour l'Exposure, Stormcaller Arrow avec Herald of Thunder.",
      "Après la première Trial of the Sekhemas : Overwhelming Toxicity, refonte de l'arbre, Gas Arrow + Scattershot, et Toxic Growth pour faire éclater les pustules dans le nuage.",
      "Avec un meilleur équipement : Poisonburst Arrow pour nettoyer, avec Herald of Plague et Bursting Plague qui propagent le poison aux magiques et aux rares.",
      "Boss : Vine Arrow avant le combat, Despair à l'apparition, Gas Arrow à maintenir, Toxic Growth en boucle."
    ],
    skills: ["Poisonburst Arrow", "Gas Arrow + Scattershot", "Toxic Growth", "Vine Arrow", "Despair", "Withering Presence", "Herald of Plague + Bursting Plague"],
    asc_order: ["Overwhelming Toxicity : limite de poisons doublée", "Acidic Concoction : remplace Gas Arrow pour faire éclater les pustules", "Relentless Pursuit : immunité aux ralentissements", "Running Assault : moins de pénalité en bougeant, pas d'étourdissement lourd en sprint"],
    defense: "Évasion au début, puis hybride bouclier d'énergie / évasion avec Subterfuge Mask et un casque à très gros bouclier.",
    gear: ["Arc à gros dégâts physiques (l'élémentaire ne compte que si tu portes Plaguefinger)", "Mana : un joyau saphir avec Recover 2% of Mana on Kill, et du mana par ennemi tué sur l'arc ou le carquois", "Uniques : Plaguefinger, Slivertongue, Voltaxic Rift ; plus tard Megalomaniac, Heart of the Well, From Nothing, Cadiro's Gambit, Ryslatha's Coil, Darkness Enthroned"],
    tips: ["Code de recherche marchand donné par le guide : \"ts: S|\\d+% i.+mov|d Ph|ds .+Da|ll P|k Sp\" (châsses, vitesse, dégâts physiques, +niveau des projectiles, vitesse d'attaque)."],
    pros: ["Excellent pour Ritual, Breach, Expedition, Abyss", "Le plus rapide en déplacement"],
    cons: ["Boss difficiles au début"]
  },
  {
    id: "disciple-of-varashta-minion", cls: "Sorceress", asc: "Disciple of Varashta", name: "Disciple of Varashta Minion", tier: "A", status: "wip",
    author: "Helm Breaker", updated: "12 décembre 2026", url: MX + "/poe2/build-guides/disciple-of-varashta-minion-build-guide",
    role: "Djinns, minions, malédictions",
    pitch: "Djinns, minions, sorts et malédictions de la campagne à la fin. Kelari et Ruzhan, les djinns de l'ascendance, font l'essentiel des dégâts sur ordre.",
    loop: [
      "Campagne : Volcano invoque des Raging Spirits, les Skeletal Arsonists bombardent, Unearth relève des cadavres, Elemental Weakness et Frost Bomb affaiblissent.",
      "Nettoyage avec les djinns : Kelari's Deception (gros dégâts physiques de zone, +50 % si relancé à la suite), Kelari en Brutality, Ruzhan's Gambit, Volcano.",
      "Boss : Ruzhan's Gambit et Pain Offering avant, Kelari en Brutality deux fois, Kelari's Deception trois fois de suite, puis chaque compétence dès qu'elle est prête.",
      "Fin de l'acte 3 (Utzaal) : Bind Spectre sur le Vaal Guard qui lance des grenades. Actes 5 et 6 : au moins un Skeletal Cleric."
    ],
    skills: ["Kelari, the Tainted Sands / Kelari's Deception", "Ruzhan, the Blazing Sword / Ruzhan's Gambit", "Volcano + Raging Spirits", "Skeletal Arsonist, Unearth, Bind Spectre", "Pain Offering, Elemental Weakness, Frost Bomb", "Skeletal Cleric, Skeletal Storm Mage"],
    asc_order: ["Kelari, the Tainted Sands (1re ascendance)", "Barya of Ruzhan (ensuite, remplace Frost Bomb pour l'Exposure)"],
    defense: "Bouclier d'énergie, recharge et blocage, The Fourth Teaching et Sacred Rituals. Wolf Pack avec Loyalty réduit de 10 % les dégâts des coups.",
    gear: ["+niveau des compétences de minions sur sceptre, casque et amulette", "Esprit en plus sur le torse ou l'amulette", "Uniques : Enfolding Dawn (le mieux une fois runeforgé), Bones of Ullr, Soul Mantle (36), Waveshaper (51)"],
    tips: ["Volcano a un bug de temps d'incantation connu de GGG : en attendant le correctif, prends Flame Wall (sans le monter au-delà du niveau 5).", "Le spectre de début de cartes (Chaos Zealots) pourrait être remplacé par Death Knight Elite selon l'équilibrage 1.0."],
    pros: ["Très solide", "Très gros dégâts"],
    cons: ["Beaucoup de touches", "Lisibilité à l'écran"]
  },
  {
    id: "minion-army-infernalist", cls: "Witch", asc: "Infernalist", name: "Minion Army Infernalist", tier: "A", status: "wip",
    author: "Helm Breaker", updated: "12 décembre 2026", url: MX + "/poe2/build-guides/minion-army-infernalist-build-guide",
    role: "Armée de minions",
    pitch: "Une armée de minions, de sorts et de malédictions, de la campagne à la fin de partie. Peu cher à équiper au début.",
    loop: [
      "Acte 1 : Volcano et Contagion d'abord, Skeletal Arsonist (2), Frost Bomb pour l'Exposure, Unearth sur les cadavres.",
      "Après The King in the Mists : Raging Spirits, invoqués en lançant Volcano. Garde-en 10 en permanence pendant un boss.",
      "Acte 2 : Minion Splash I, Ravenous Swarm. Une gemme d'esprit de niveau supérieur se trouve dans la quête Golden Tomb (The Lost City).",
      "Niveau 35 : Bonestorm dans le Demon Magus. Fin de l'acte 3 (Utzaal) : spectres Vaal Guard qui lancent des grenades. Actes 5 et 6 : 1 ou 2 Skeletal Clerics."
    ],
    skills: ["Volcano + Raging Spirits (Last Gasp, Rapid Attacks I)", "Skeletal Arsonist ou spectres Vaal Guard", "Unearth, Frost Bomb, Elemental Weakness, Pain Offering", "Demon Magus + Bonestorm", "Skeletal Cleric"],
    asc_order: [],
    defense: "Bouclier d'énergie, recharge et blocage. Passifs de campagne : Emboldening Lead, Open Mind (mana), Growing Swarm, Restless Dead, Crystalline Flesh, Profane Commander, Relentless Fallen.",
    gear: ["+niveau des compétences de minions sur sceptre, casque et amulette", "Esprit en plus sur le torse ou l'amulette", "Uniques : Enfolding Dawn (runeforgé), Bones of Ullr, Soul Mantle (36)"],
    tips: ["Même bug de Volcano que pour la Disciple : Flame Wall (niveau 5 maximum) en attendant.", "Les spectres Vaal Guard couvrent l'écran de feu : si c'est trop lourd pour tes yeux ou ton PC, garde les Skeletal Arsonists."],
    pros: ["Gros dégâts", "Peu cher au début"],
    cons: ["Lisibilité à l'écran", "Déconseillé en hardcore", "Beaucoup de touches au début"]
  }
];

// Liste « League Starter Build Tier List » de Maxroll (Crouching_Tuna, mise à jour le 12 décembre 2026).
const POE2_TIER = [
  ["S", "Minion Army Spirit Walker", "Huntress", "minion-army-spirit-walker-build-guide"],
  ["S", "Shield Wall Warbringer", "Warrior", "shield-wall-warbringer-build-guide"],
  ["S", "Permafrost Bolt Witchhunter", "Mercenary", "permafrost-bolt-witchhunter-build-guide"],
  ["A", "Disciple of Varashta Minion", "Sorceress", "disciple-of-varashta-minion-build-guide"],
  ["A", "Lightning Spear Amazon", "Huntress", "lightning-spear-amazon"],
  ["A", "Thorns Ritualist", "Huntress", "thorns-ritualist"],
  ["A", "Whirling Assault Martial Artist", "Monk", "whirling-assault-martial-artist-build-guide"],
  ["A", "Poisonburst Arrow Acolyte of Chayula", "Monk", "poisonburst-arrow-acolyte-of-chayula-build-guide"],
  ["A", "Poisonburst Arrow Pathfinder", "Ranger", "poisonburst-arrow-pathfinder"],
  ["A", "Minion Army Acolyte of Chayula", "Monk", "minion-army-acolyte-of-chayula-build-guide"],
  ["A", "Falling Thunder Martial Artist", "Monk", "falling-thunder-martial-artist-build-guide"],
  ["A", "Essence Drain Lich", "Witch", "essence-drain-lich-build-guide"],
  ["A", "Entangle Oracle", "Druid", "entangle-oracle-build-guide"],
  ["A", "Ice Shot Deadeye", "Ranger", "ice-shot-deadeye-build-guide"],
  ["A", "Minion Army Lich", "Witch", "minion-army-lich-build-guide"],
  ["A", "Oil Barrage Martial Artist", "Monk", "oil-barrage-martial-artist-build-guide"],
  ["A", "Minion Army Infernalist", "Witch", "minion-army-infernalist-build-guide"],
  ["B", "Hollow Focus Storm Wave Martial Artist", "Monk", "hollow-focus-storm-wave-martial-artist-build-guide"],
  ["B", "Glacial Lance Deadeye", "Ranger", "glacial-lance-deadeye"],
  ["B", "Lightning Minion Acolyte of Chayula", "Monk", "lightning-minion-acolyte-of-chayula-build-guide"],
  ["B", "Disciple of Varashta Plant", "Sorceress", "disciple-of-varashta-plant-build-guide"],
  ["B", "Ice Shot Amazon", "Huntress", "ice-shot-amazon-build-guide"],
  ["B", "Lightning Arrow Deadeye", "Ranger", "lightning-arrow-deadeye"],
  ["B", "Minion Army Shaman", "Druid", "minion-army-shaman-build-guide"],
  ["B", "Walking Calamity Shaman", "Druid", "walking-calamity-shaman-build-guide"],
  ["B", "Arc Stormweaver", "Sorceress", "arc-stormweaver-build-guide"],
  ["B", "Stormblast Bolts Tactician", "Mercenary", "stormblast-bolts-tactician"],
  ["C", "Lightning Minion Shaman", "Druid", "lightning-minion-shaman-build-guide"],
  ["C", "Frostbolt Cast On Crit Comet Oracle", "Druid", "frostbolt-cast-on-crit-comet-oracle"],
  ["C", "Ice Nova Snap Stormweaver", "Sorceress", "cold-snap-frostbolt-stormweaver-leveling-guide"],
  ["C", "Lightning Minion Lich", "Witch", "storm-mage-lich-build-guide"],
  ["C", "Boneshatter Titan", "Warrior", "boneshatter-titan-leveling-guide"],
  ["C", "Lunar Assault Werewolf Oracle", "Druid", "lunar-assault-werewolf-oracle-build-guide"],
  ["D", "Ice Strike Invoker", "Monk", "tempest-flurry-invoker-leveling-guide"],
  ["D", "Bleed Rake Amazon", "Huntress", "bleed-rake-amazon-build-guide"]
];
