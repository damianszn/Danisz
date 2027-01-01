// Rules, AI and texts of Danisz, copied word for word from index.html in the repository.
// Do not edit here: change the game, then copy again.
let difficulty='normal';
let lang=(navigator.language||'en').slice(0,2);
const SUITS = ['♠','♥','♦','♣']; // uniquement pour garantir 4 exemplaires distincts par rang
const RANKS = ['3','4','5','6','7','8','9','10','J','Q','K','A','2'];
const RANK_VALUE = Object.fromEntries(RANKS.map((r,i)=>[r,i]));

const I18N = {
  fr: {
    logStarterYou: "C'est toi qui commences, avec la carte la plus basse.",
    logStarterAI: "C'est l'adversaire qui commence, avec la carte la plus basse.",
    logPlayYou: "Tu poses {countx}{rank}.",
    logPlayAI: "L'adversaire pose {countx}{rank}.",
    logCopy3War: "Le 3 copie l'As, le duel continue.",
    logCopy3Chain: "Le 3 recopie la chaîne : effet du {rank}.",
    logCopy3: "Le 3 copie la valeur du {rank}.",
    logReset: "Reset : n'importe quelle carte peut suivre.",
    logSeven: "7 joué : la prochaine carte doit être 7 ou moins (spéciales exemptées).",
    logBonus8You: "+{extra} tour(s) bonus pour toi (combo de 8) !",
    logBonus8AI: "+{extra} tour(s) bonus pour l'adversaire (combo de 8) !",
    logEight: "8 joué : le prochain tour est sauté.",
    logAceRebound: "L'As rebondit, le duel continue.",
    logWarDeclareYou: "Tu déclares la guerre !",
    logWarDeclareAI: "L'adversaire déclare la guerre !",
    logCutQuad: "Coupe (4 identiques) ! Pile vidée, tu rejoues.",
    logCut10: "10 joué : pile vidée, tu rejoues.",
    logWinYou: "Tu as gagné !",
    logWinAI: "L'adversaire a gagné.",
    logTakePileYou: "Tu ramasses le tas ({count} cartes en main).",
    logTakePileAI: "L'adversaire ramasse le tas ({count} cartes en main).",
    logBonusReplayYou: "Tu rejoues (bonus 8).",
    logBonusReplayAI: "L'adversaire rejoue (bonus 8).",
    logSkipYou: "Ton tour est sauté.",
    logSkipAI: "Le tour de l'adversaire est sauté.",

    mainAI: "ADVERSAIRE : {n}",
    pileCount: "{n} carte(s) en jeu",
    cutCount: "{n} coupées",
    forceConstraint: "CONTRAINTE ≤ 7",
    battle: "BATAILLE {n} : {turn}",
    turnYou: "A TOI DE JOUER",
    turnAI: "TOUR DE L'ADVERSAIRE",
    statusWin: "TU AS GAGNE !",
    statusLose: "L'ADVERSAIRE A GAGNE.",
    statusAITurn: "L'ADVERSAIRE JOUE...",
    statusChooseFaceUp: "CHOISIS UNE CARTE A RECUPERER AVEC LE TAS",
    toastInvalidPlay: "Coup invalide !",
    toastPendingChoice: "Termine d'abord ton choix.",
    toastMustPlay: "Tu dois jouer une carte si tu peux.",
    statusSelected: "{n} CARTE(S) SELECTIONNEE(S)",
    statusChoose: "CHOISIS UNE OU PLUSIEURS CARTES",
    refreshToReplay: "Rafraîchis la page pour rejouer",
    btnPlay: "Jouer",
    btnTake: "Prendre",
    btnCancel: "Annuler",
    btnReplay: "Rejouer",
    btnBackToMode: "Retour",
    victory: "VICTOIRE",
    defeat: "DEFAITE",
    takenLabel: "+{n} carte(s)",
    takenLabelBig: "+{n} carte(s) !",
    menuVsAI: "1v1 offline",
    menuRanked: "1v1 classé",
    rankedLabel: "Elo",
    menuOnline: "1v1 joueur",
    menuFFA: "1v1v1v1",
    comingSoon: "Bientôt",
    shopTitle: "Boutique",
    shopCurrencyLabel: "{n} dan(s)",
    shopGuestMsg: "Connecte-toi pour accéder à la boutique",
    shopSectionBanners: "Bannières",
    shopSectionCards: "Cartes",
    shopSectionBg: "Fonds de jeu",
    shopBuyBtn: "Acheter",
    shopEquipBtn: "Équiper",
    shopEquippedLabel: "Équipée",
    shopUnequipBtn: "Retirer",
    shopComingSoonMsg: "Bientôt disponible.",
    shopNotEnough: "Pas assez de dans.",
    shopCrownCondition: "🥇 requis",
    shopConditionNotMet: "Il te faut au moins 1 médaille d'or.",
    shopAlreadyOwned: "Déjà possédée.",
    shopError: "Une erreur est survenue.",
    shopBannerPreviewName: "Joueur",
    shopSoonBtn: "Bientôt",
    deckNameDeckerBw: "Noir & Blanc",
    deckNameKerenel: "Pixel Classique",
    deckNameDefaultGreen: "Éclat Vert",
    deckNameDefaultGold: "Éclat Doré",
    deckNameCards2Sobre: "Sobre",
    bgNameBlackWhite: "Noir & Blanc",
    toastDansEarned: "+{n} dan(s) 🪙",
    accountPersonalizeBtn: "🎨 Personnalisations",
    personalizeTitle: "Personnalisations",
    personalizeNoBanner: "Aucune",
    personalizeDefaultDeck: "Deck par défaut",
    personalizeDefaultBg: "Fond par défaut",
    turnsSubtitle: "en {n} tours",
    diffTitle: "Choisis la difficulte",
    diffEasy: "Facile",
    diffEasySub: "Main triée, injouables grisées",
    diffNormal: "Normal",
    diffNormalSub: "Main libre, glisse pour trier",
    diffHard: "Difficile",
    diffHardSub: "+ stratégies avancées",
    diffNightmare: "Cauchemar",
    diffNightmareSub: "Impossible de prendre si tu peux jouer",

    accountBtnTitle: "Compte",
    accountMenuLabel: "Profil",
    accountGuestTitle: "Sauvegarder mes scores",
    accountNeedsPseudoLabel: "Choisis un pseudo pour finir",
    accountTabSignup: "Inscription",
    accountTabSignin: "Connexion",
    accountPseudoPlaceholder: "Pseudo (3-20 caractères)",
    accountEmailPlaceholder: "Email",
    accountPasswordPlaceholder: "Mot de passe (6+ caractères)",
    accountPasswordConfirmPlaceholder: "Confirmer le mot de passe",
    accountSignupBtn: "Créer un compte",
    accountSigninBtn: "Se connecter",
    accountSignoutBtn: "Se déconnecter",
    accountDeleteBtn: "Supprimer mon compte",
    confirmDeleteAccount: "Supprimer définitivement ton compte et toutes tes statistiques ? Cette action est irréversible.",
    accountConsentPrefix: "J'accepte la",
    accountConsentLinkText: "politique de confidentialité",
    accountWorking: "Un instant...",
    accountErrorLength: "Le pseudo doit faire entre 3 et 20 caractères.",
    accountErrorPseudoTaken: "Ce pseudo est déjà pris.",
    accountErrorEmailTaken: "Un compte existe déjà avec cet email.",
    accountErrorWeakPassword: "Le mot de passe doit faire au moins 6 caractères.",
    accountErrorPasswordMismatch: "Les mots de passe ne correspondent pas.",
    accountErrorConsentRequired: "Merci d'accepter la politique de confidentialité pour continuer.",
    accountErrorInvalidEmail: "Adresse email invalide.",
    accountErrorInvalidCredentials: "Email ou mot de passe incorrect.",
    accountErrorConfirmEmail: "Vérifie tes mails pour confirmer ton compte, puis connecte-toi.",
    accountErrorUnknown: "Une erreur est survenue, réessaie.",
    accountStats: "{wins} victoire(s) sur {games} partie(s)",
    accountEloLabel: "Elo : {elo}",
    tierNovice: "Novice",
    tierAmateur: "Amateur",
    tierVeteran: "Vétéran",
    tierExpert: "Expert",
    tierMaster: "Maître",
    medalsCountLabel: "🥇 {gold} · 🥈 {silver} · 🥉 {bronze}",
    accountTabProfileView: "Profil",
    accountTabHistory: "Historique",
    historyWin: "Victoire",
    historyLoss: "Défaite",
    historyTours: "{n} tours",
    historyEloAfter: "{elo} elo",
    historyEmpty: "Aucune partie en ligne pour l'instant.",
    accountTopScoresTitle: "Tes meilleurs scores",
    leaderboardTitle: "Classement",
    leaderboardLoading: "Chargement...",
    leaderboardEmpty: "Pas encore de scores enregistrés.",
    leaderboardGuestMsg: "Connecte-toi pour apparaître dans ce classement",
    leaderboardColPseudo: "Joueur",
    leaderboardColWins: "Victoires",
    leaderboardColGames: "Parties",
    leaderboardColTurns: "Tours",
    leaderboardTieJoiner: "et",
    confirmLeaderboardTitle: "Leaderboard",
    confirmRulesTitle: "Regles",
    confirmDealBtn: "Distribuer les cartes",
    diffEasyRules: "🗂️ Main triée automatiquement par rang\n🔒 Cartes injouables grisées\n🤖 IA basique",
    diffNormalRules: "✋ Main libre, glisse pour réordonner\n🤖 IA basique",
    diffHardRules: "✋ Main libre, glisse pour réordonner\n🧠 IA avancée, anticipe mieux",
    diffNightmareRules: "✋ Main libre, glisse pour réordonner\n🧠 IA avancée, anticipe mieux\n🙈 Compteurs masqués (main adverse + pile)\n🚫 \"Prendre\" impossible si tu as un coup jouable",

    betaLabel: "Beta",
    lastUpdateLabel: "Dernière mise à jour :",
    accountHintBubble: "Crée-toi un compte : le jeu en ligne et le compétitif t'y attendent !",
    onlineLobbyTitle: "1v1 en ligne",
    onlineStatsLine: "{online} en ligne · {queue} en file d'attente",
    onlineNeedsAccountMsg: "Crée un profil (bouton Profil, menu précédent) pour jouer en ligne.",
    onlineQueueBtn: "Recherche rapide",
    onlineCreateBtn: "Creer un code",
    onlineJoinBtn: "Rejoindre",
    onlineJoinPlaceholder: "CODE",
    onlineSearching: "Recherche d'un adversaire...",
    onlineWaitingTitle: "En attente d'un adversaire...",
    onlineYourCode: "Ton code :",
    onlineMatchedMsg: "Adversaire trouvé ! La partie en temps réel arrive bientôt.",
    onlineJoinEmpty: "Entre un code.",
    onlineErrorNotFound: "Code introuvable.",
    onlineErrorOwnLobby: "Tu ne peux pas rejoindre ta propre partie.",

    tutorialBtn: "Tutoriel",
    rulesBtn: "Regles de jeu",
    sfxToggleLabel: "Son",
    settingsTitle: "Réglages",
    privacyTitle: "Politique de confidentialité",
    privacyLangNote: "Cette page est disponible en français uniquement pour le moment.",
    quitGameBtn: "Quitter la partie",
    confirmQuitGame: "Quitter la partie en cours ?",
    tutorialSlide1Title: "Rythme de jeu",
    tutorialSlide1Bullets: "Vous jouez chacun votre tour.\nTu poses une ou plusieurs cartes du même rang, de valeur égale ou supérieure à la dernière carte posée.\nTu ne peux pas (ou ne veux pas) jouer ? Tu ramasses tout le tas.\nAprès avoir joué depuis ta main, tu repioches jusqu'à en avoir 3, tant qu'il reste des cartes dans la pioche.",
    tutorialSlide2Title: "Une fois la pioche vide",
    tutorialSlide2Bullets: "Chaque joueur a aussi 3 cartes face visible et 3 cartes face cachée, posées devant lui dès le début de partie.\nMain et pioche vides ? Tu joues directement tes cartes face visible.\nCartes face visible épuisées ? Tu joues tes cartes face cachée à l'aveugle, sans connaître leur valeur.\nCarte face cachée injouable ? Tu ramasses le tas ET cette carte.\nPremier à n'avoir plus aucune carte : victoire !",
    tutorialSlide3Title: "Les cartes",
    tutorialSlide3Intro: "À part les jokers, toutes les cartes se jouent dans l'ordre normal : à valeur égale ou supérieure à la dernière carte posée.",
    tutorialSlide3IntroNote: "Même si elles ont un pouvoir, les 7 et 8 doivent être posés dans cet ordre normal, comme n'importe quelle autre carte.",
    tutorialJokerLabel: "Jokers",
    tutorialSlide4Title: "Les guerres",
    tutorialSlide4Bullets: "Jouer un As déclenche une guerre : l'adversaire ne peut plus répondre qu'avec un joker.\nAs : relance la guerre. 3 : copie l'As, la guerre continue.\n2 : reset, la guerre s'arrête. 10 : coupe la pile, tout s'arrête net.\nAucun joker en main ? Tu ramasses tout le tas, la guerre est terminée.",
    tutorialSlide5Title: "La découpe",
    tutorialSlide5Bullets: "4 cartes de même valeur d'affilée sur la pile : découpe ! La pile est mise de côté, tu rejoues.\nÇa marche aussi avec 3 cartes identiques + un 3 qui copie la dernière pour compléter la suite.\nEt comme vu plus haut : un 10 coupe toujours la pile, peu importe ce qu'il y a dessous.",
    tutorialSlide6Title: "Les 8 et les blocages",
    tutorialSlide6Bullets: "En 1v1, un 8 passe simplement le tour de l'adversaire.\nPlusieurs 8 d'un coup : chaque 8 en plus du premier te donne un tour bonus.\nEn multijoueur (bientôt), les 8 serviront à bloquer plusieurs adversaires à la fois.",
    tutorialBubble2: "Reset : n'importe quelle carte peut suivre, une seule fois.",
    tutorialBubble3: "Copie la carte juste en dessous (ou l'As pendant une guerre).",
    tutorialBubble10: "Vide la pile d'un coup : tu rejoues immédiatement.",
    tutorialBubbleA: "Déclenche (ou relance) une guerre.",
    tutorialBubble7: "La prochaine carte doit valoir 7 ou moins.",
    tutorialBubble8: "Passe le tour adverse. Plusieurs d'un coup = tours bonus."
  },
  nl: {
    logStarterYou: "Jij begint, met de laagste kaart.",
    logStarterAI: "De tegenstander begint, met de laagste kaart.",
    logPlayYou: "Je speelt {countx}{rank}.",
    logPlayAI: "De tegenstander speelt {countx}{rank}.",
    logCopy3War: "De 3 kopieert de Aas, het duel gaat door.",
    logCopy3Chain: "De 3 kopieert de keten opnieuw: effect van de {rank}.",
    logCopy3: "De 3 kopieert de waarde van de {rank}.",
    logReset: "Reset: elke kaart mag volgen.",
    logSeven: "7 gespeeld: volgende kaart moet 7 of lager zijn (specials uitgezonderd).",
    logBonus8You: "+{extra} bonusbeurt(en) voor jou (8-combo)!",
    logBonus8AI: "+{extra} bonusbeurt(en) voor de tegenstander (8-combo)!",
    logEight: "8 gespeeld: volgende beurt wordt overgeslagen.",
    logAceRebound: "De Aas kaatst terug, het duel gaat door.",
    logWarDeclareYou: "Je verklaart de oorlog!",
    logWarDeclareAI: "De tegenstander verklaart de oorlog!",
    logCutQuad: "Snijden (4 gelijk)! Stapel geleegd, speel opnieuw.",
    logCut10: "10 gespeeld: stapel geleegd, speel opnieuw.",
    logWinYou: "Je hebt gewonnen!",
    logWinAI: "De tegenstander heeft gewonnen.",
    logTakePileYou: "Je pakt de stapel op ({count} kaarten op hand).",
    logTakePileAI: "De tegenstander pakt de stapel op ({count} kaarten op hand).",
    logBonusReplayYou: "Je speelt opnieuw (8-bonus).",
    logBonusReplayAI: "De tegenstander speelt opnieuw (8-bonus).",
    logSkipYou: "Jouw beurt wordt overgeslagen.",
    logSkipAI: "De beurt van de tegenstander wordt overgeslagen.",

    mainAI: "TEGENSTANDER: {n}",
    pileCount: "{n} kaart(en) in het spel",
    cutCount: "{n} weggelegd",
    forceConstraint: "LIMIET ≤ 7",
    battle: "GEVECHT {n}: {turn}",
    turnYou: "JOUW BEURT",
    turnAI: "BEURT VAN DE TEGENSTANDER",
    statusWin: "JE HEBT GEWONNEN!",
    statusLose: "DE TEGENSTANDER HEEFT GEWONNEN.",
    statusAITurn: "TEGENSTANDER SPEELT...",
    statusChooseFaceUp: "KIES EEN KAART OM TE HOUDEN BIJ DE STAPEL",
    toastInvalidPlay: "Ongeldige zet!",
    toastPendingChoice: "Maak eerst je keuze af.",
    toastMustPlay: "Je moet een kaart spelen als je kan.",
    statusSelected: "{n} KAART(EN) GESELECTEERD",
    statusChoose: "KIES EEN OF MEER KAARTEN",
    refreshToReplay: "Ververs de pagina om opnieuw te spelen",
    btnPlay: "Spelen",
    btnTake: "Pakken",
    btnCancel: "Annuleren",
    btnReplay: "Opnieuw",
    btnBackToMode: "Terug",
    victory: "OVERWINNING",
    defeat: "NEDERLAAG",
    takenLabel: "+{n} kaart(en)",
    takenLabelBig: "+{n} kaart(en)!",
    menuVsAI: "1v1 offline",
    menuRanked: "1v1 ranked",
    rankedLabel: "Elo",
    menuOnline: "1v1 speler",
    menuFFA: "1v1v1v1",
    comingSoon: "Binnenkort",
    shopTitle: "Winkel",
    shopCurrencyLabel: "{n} dan(s)",
    shopGuestMsg: "Log in om naar de winkel te gaan",
    shopSectionBanners: "Banieren",
    shopSectionCards: "Kaarten",
    shopSectionBg: "Achtergronden",
    shopBuyBtn: "Kopen",
    shopEquipBtn: "Uitrusten",
    shopEquippedLabel: "Uitgerust",
    shopUnequipBtn: "Verwijderen",
    shopComingSoonMsg: "Binnenkort beschikbaar.",
    shopNotEnough: "Niet genoeg dans.",
    shopCrownCondition: "🥇 vereist",
    shopConditionNotMet: "Je hebt minstens 1 gouden medaille nodig.",
    shopAlreadyOwned: "Al in bezit.",
    shopError: "Er is een fout opgetreden.",
    shopBannerPreviewName: "Spelernaam",
    shopSoonBtn: "Binnenkort",
    deckNameDeckerBw: "Zwart & Wit",
    deckNameKerenel: "Klassiek Pixel",
    deckNameDefaultGreen: "Groene Gloed",
    deckNameDefaultGold: "Gouden Gloed",
    deckNameCards2Sobre: "Sober",
    bgNameBlackWhite: "Zwart & Wit",
    toastDansEarned: "+{n} dan(s) 🪙",
    accountPersonalizeBtn: "🎨 Personalisatie",
    personalizeTitle: "Personalisatie",
    personalizeNoBanner: "Geen",
    personalizeDefaultDeck: "Standaarddeck",
    personalizeDefaultBg: "Standaardachtergrond",
    turnsSubtitle: "in {n} beurten",
    diffTitle: "Kies moeilijkheidsgraad",
    diffEasy: "Makkelijk",
    diffEasySub: "Hand gesorteerd, onspeelbare grijs",
    diffNormal: "Normaal",
    diffNormalSub: "Vrije hand, sleep om te sorteren",
    diffHard: "Moeilijk",
    diffHardSub: "+ geavanceerde strategieen",
    diffNightmare: "Nachtmerrie",
    diffNightmareSub: "Kan niet pakken als je kan spelen",

    accountBtnTitle: "Account",
    accountMenuLabel: "Profiel",
    accountGuestTitle: "Sla mijn scores op",
    accountNeedsPseudoLabel: "Kies een bijnaam om af te ronden",
    accountTabSignup: "Registreren",
    accountTabSignin: "Inloggen",
    accountPseudoPlaceholder: "Bijnaam (3-20 tekens)",
    accountEmailPlaceholder: "E-mail",
    accountPasswordPlaceholder: "Wachtwoord (6+ tekens)",
    accountPasswordConfirmPlaceholder: "Wachtwoord bevestigen",
    accountSignupBtn: "Account aanmaken",
    accountSigninBtn: "Inloggen",
    accountSignoutBtn: "Uitloggen",
    accountDeleteBtn: "Account verwijderen",
    confirmDeleteAccount: "Je account en alle statistieken definitief verwijderen? Dit kan niet ongedaan worden gemaakt.",
    accountConsentPrefix: "Ik ga akkoord met het",
    accountConsentLinkText: "privacybeleid",
    accountWorking: "Een moment...",
    accountErrorLength: "De bijnaam moet 3 tot 20 tekens lang zijn.",
    accountErrorPseudoTaken: "Deze bijnaam is al bezet.",
    accountErrorEmailTaken: "Er bestaat al een account met dit e-mailadres.",
    accountErrorWeakPassword: "Het wachtwoord moet minstens 6 tekens lang zijn.",
    accountErrorPasswordMismatch: "De wachtwoorden komen niet overeen.",
    accountErrorConsentRequired: "Accepteer het privacybeleid om door te gaan.",
    accountErrorInvalidEmail: "Ongeldig e-mailadres.",
    accountErrorInvalidCredentials: "E-mail of wachtwoord onjuist.",
    accountErrorConfirmEmail: "Bevestig je account via de e-mail die je hebt ontvangen en log dan in.",
    accountErrorUnknown: "Er is een fout opgetreden, probeer opnieuw.",
    accountStats: "{wins} overwinning(en) op {games} partij(en)",
    accountEloLabel: "Elo: {elo}",
    tierNovice: "Beginner",
    tierAmateur: "Amateur",
    tierVeteran: "Veteraan",
    tierExpert: "Expert",
    tierMaster: "Meester",
    medalsCountLabel: "🥇 {gold} · 🥈 {silver} · 🥉 {bronze}",
    accountTabProfileView: "Profiel",
    accountTabHistory: "Geschiedenis",
    historyWin: "Overwinning",
    historyLoss: "Nederlaag",
    historyTours: "{n} beurten",
    historyEloAfter: "{elo} elo",
    historyEmpty: "Nog geen online partijen.",
    accountTopScoresTitle: "Jouw beste scores",
    leaderboardTitle: "Klassement",
    leaderboardLoading: "Laden...",
    leaderboardEmpty: "Nog geen scores geregistreerd.",
    leaderboardGuestMsg: "Log in om op dit klassement te verschijnen",
    leaderboardColPseudo: "Speler",
    leaderboardColWins: "Overwinningen",
    leaderboardColGames: "Partijen",
    leaderboardColTurns: "Beurten",
    leaderboardTieJoiner: "en",
    confirmLeaderboardTitle: "Leaderboard",
    confirmRulesTitle: "Regels",
    confirmDealBtn: "Kaarten uitdelen",
    diffEasyRules: "🗂️ Hand automatisch gesorteerd op rang\n🔒 Onspeelbare kaarten grijs\n🤖 Basis-AI",
    diffNormalRules: "✋ Vrije handvolgorde, sleep om te herschikken\n🤖 Basis-AI",
    diffHardRules: "✋ Vrije handvolgorde, sleep om te herschikken\n🧠 Geavanceerde AI, denkt vooruit",
    diffNightmareRules: "✋ Vrije handvolgorde, sleep om te herschikken\n🧠 Geavanceerde AI, denkt vooruit\n🙈 Tellers verborgen (hand tegenstander + stapel)\n🚫 \"Pakken\" onmogelijk als je kan spelen",

    betaLabel: "Beta",
    lastUpdateLabel: "Laatste update:",
    accountHintBubble: "Maak een profiel aan: online spelen en de competitieve modus wachten op je!",
    onlineLobbyTitle: "1v1 online",
    onlineStatsLine: "{online} online · {queue} in wachtrij",
    onlineNeedsAccountMsg: "Maak een profiel aan (knop Profiel, vorig menu) om online te spelen.",
    onlineQueueBtn: "Snel zoeken",
    onlineCreateBtn: "Code aanmaken",
    onlineJoinBtn: "Deelnemen",
    onlineJoinPlaceholder: "CODE",
    onlineSearching: "Op zoek naar een tegenstander...",
    onlineWaitingTitle: "Wachten op een tegenstander...",
    onlineYourCode: "Jouw code:",
    onlineMatchedMsg: "Tegenstander gevonden! Live spelen komt binnenkort.",
    onlineJoinEmpty: "Voer een code in.",
    onlineErrorNotFound: "Code niet gevonden.",
    onlineErrorOwnLobby: "Je kan niet deelnemen aan je eigen spel.",

    tutorialBtn: "Tutorial",
    rulesBtn: "Spelregels",
    sfxToggleLabel: "Geluid",
    settingsTitle: "Instellingen",
    privacyTitle: "Privacybeleid",
    privacyLangNote: "Deze pagina is momenteel enkel in het Frans beschikbaar.",
    quitGameBtn: "Spel verlaten",
    confirmQuitGame: "Huidige partij verlaten?",
    tutorialSlide1Title: "Speelritme",
    tutorialSlide1Bullets: "Jullie spelen om de beurt.\nJe legt een of meer kaarten van dezelfde rang, met een waarde gelijk aan of hoger dan de laatst gelegde kaart.\nKun je (of wil je) niet spelen? Dan pak je de hele stapel op.\nNa het spelen vanuit je hand vul je aan tot 3 kaarten, zolang er nog kaarten in de pakstapel zitten.",
    tutorialSlide2Title: "Als de pakstapel leeg is",
    tutorialSlide2Bullets: "Elke speler heeft ook 3 open kaarten en 3 gesloten kaarten, vanaf het begin voor zich neergelegd.\nHand en pakstapel leeg? Dan speel je direct je open kaarten.\nOpen kaarten op? Dan speel je je gesloten kaarten blind, zonder hun waarde te kennen.\nGesloten kaart onspeelbaar? Dan pak je de stapel EN die kaart.\nEerste zonder kaarten meer: gewonnen!",
    tutorialSlide3Title: "De kaarten",
    tutorialSlide3Intro: "Behalve de jokers worden alle kaarten in de normale volgorde gespeeld: met een waarde gelijk aan of hoger dan de laatst gelegde kaart.",
    tutorialSlide3IntroNote: "Ook al hebben ze een kracht, de 7 en 8 moeten in die normale volgorde gelegd worden, zoals elke andere kaart.",
    tutorialJokerLabel: "Jokers",
    tutorialSlide4Title: "De oorlogen",
    tutorialSlide4Bullets: "Een aas spelen start een oorlog: de tegenstander kan dan alleen nog met een joker antwoorden.\nAas: verlengt de oorlog. 3: kopieert de aas, de oorlog gaat door.\n2: reset, de oorlog stopt. 10: veegt de stapel weg, alles stopt meteen.\nGeen joker op zak? Dan pak je de hele stapel op, de oorlog is voorbij.",
    tutorialSlide5Title: "De snit",
    tutorialSlide5Bullets: "4 kaarten met dezelfde waarde achter elkaar op de stapel: snit! De stapel gaat opzij, jij speelt verder.\nWerkt ook met 3 identieke kaarten + een 3 die de laatste kopieert om de reeks compleet te maken.\nEn zoals eerder gezien: een 10 veegt altijd de stapel weg, ongeacht wat eronder ligt.",
    tutorialSlide6Title: "De 8'en en blokkades",
    tutorialSlide6Bullets: "In 1v1 slaat een 8 gewoon de beurt van de tegenstander over.\nMeerdere 8'en tegelijk: elke 8 na de eerste geeft jou een extra beurt.\nIn multiplayer (binnenkort) zullen 8'en dienen om meerdere tegenstanders tegelijk te blokkeren.",
    tutorialBubble2: "Reset: elke kaart mag volgen, eenmalig.",
    tutorialBubble3: "Kopieert de kaart eronder (of de aas tijdens een oorlog).",
    tutorialBubble10: "Veegt de stapel in een keer weg: je speelt meteen verder.",
    tutorialBubbleA: "Start (of verlengt) een oorlog.",
    tutorialBubble7: "De volgende kaart moet 7 of lager zijn.",
    tutorialBubble8: "Slaat de beurt van de tegenstander over. Meerdere tegelijk = extra beurten."
  },
  pl: {
    logStarterYou: "Zaczynasz, z najniższą kartą.",
    logStarterAI: "Przeciwnik zaczyna, z najniższą kartą.",
    logPlayYou: "Grasz {countx}{rank}.",
    logPlayAI: "Przeciwnik gra {countx}{rank}.",
    logCopy3War: "3 kopiuje Asa, pojedynek trwa.",
    logCopy3Chain: "3 kopiuje łańcuch: efekt {rank}.",
    logCopy3: "3 kopiuje wartość {rank}.",
    logReset: "Reset: dowolna karta może być zagrana.",
    logSeven: "Zagrano 7: następna karta musi być 7 lub niższa (specjalne wyjęte).",
    logBonus8You: "+{extra} dodatkowa tura dla ciebie (combo 8)!",
    logBonus8AI: "+{extra} dodatkowa tura dla przeciwnika (combo 8)!",
    logEight: "Zagrano 8: następna tura zostaje pominięta.",
    logAceRebound: "As odbija, pojedynek trwa.",
    logWarDeclareYou: "Wypowiadasz wojnę!",
    logWarDeclareAI: "Przeciwnik wypowiada wojnę!",
    logCutQuad: "Przecięcie (4 takie same)! Stos wyczyszczony, grasz dalej.",
    logCut10: "Zagrano 10: stos wyczyszczony, grasz dalej.",
    logWinYou: "Wygrałeś!",
    logWinAI: "Przeciwnik wygrał.",
    logTakePileYou: "Zabierasz stos ({count} kart na ręce).",
    logTakePileAI: "Przeciwnik zabiera stos ({count} kart na ręce).",
    logBonusReplayYou: "Grasz ponownie (bonus 8).",
    logBonusReplayAI: "Przeciwnik gra ponownie (bonus 8).",
    logSkipYou: "Twoja tura zostaje pominięta.",
    logSkipAI: "Tura przeciwnika zostaje pominięta.",

    mainAI: "PRZECIWNIK: {n}",
    pileCount: "{n} kart w grze",
    cutCount: "{n} odciętych",
    forceConstraint: "LIMIT ≤ 7",
    battle: "WALKA {n}: {turn}",
    turnYou: "TWOJA TURA",
    turnAI: "TURA PRZECIWNIKA",
    statusWin: "WYGRALES!",
    statusLose: "PRZECIWNIK WYGRAL.",
    statusAITurn: "PRZECIWNIK GRA...",
    statusChooseFaceUp: "WYBIERZ KARTE DO ZATRZYMANIA ZE STOSU",
    toastInvalidPlay: "Nieprawidlowy ruch!",
    toastPendingChoice: "Dokoncz najpierw swoj wybor.",
    toastMustPlay: "Musisz zagrac karte, jesli mozesz.",
    statusSelected: "{n} WYBRANYCH KART",
    statusChoose: "WYBIERZ JEDNA LUB WIECEJ KART",
    refreshToReplay: "Odśwież stronę, aby zagrać ponownie",
    btnPlay: "Graj",
    btnTake: "Wez",
    btnCancel: "Anuluj",
    btnReplay: "Zagraj ponownie",
    btnBackToMode: "Wroc",
    victory: "ZWYCIESTWO",
    defeat: "PORAZKA",
    takenLabel: "+{n} kart",
    takenLabelBig: "+{n} kart!",
    menuVsAI: "1v1 offline",
    menuRanked: "1v1 rankingowe",
    rankedLabel: "Elo",
    menuOnline: "1v1 gracz",
    menuFFA: "1v1v1v1",
    comingSoon: "Wkrótce",
    shopTitle: "Sklep",
    shopCurrencyLabel: "{n} dan",
    shopGuestMsg: "Zaloguj się, aby wejść do sklepu",
    shopSectionBanners: "Banery",
    shopSectionCards: "Karty",
    shopSectionBg: "Tła",
    shopBuyBtn: "Kup",
    shopEquipBtn: "Załóż",
    shopEquippedLabel: "Założony",
    shopUnequipBtn: "Zdejmij",
    shopComingSoonMsg: "Wkrótce dostępne.",
    shopNotEnough: "Za mało dan.",
    shopCrownCondition: "🥇 wymagane",
    shopConditionNotMet: "Potrzebujesz co najmniej 1 złotego medalu.",
    shopAlreadyOwned: "Już posiadany.",
    shopError: "Wystąpił błąd.",
    shopBannerPreviewName: "Nazwa gracza",
    shopSoonBtn: "Wkrótce",
    deckNameDeckerBw: "Czarno-białe",
    deckNameKerenel: "Klasyczny Pixel",
    deckNameDefaultGreen: "Zielony Blask",
    deckNameDefaultGold: "Złoty Blask",
    deckNameCards2Sobre: "Skromne",
    bgNameBlackWhite: "Czarno-białe",
    toastDansEarned: "+{n} dan 🪙",
    accountPersonalizeBtn: "🎨 Personalizacje",
    personalizeTitle: "Personalizacje",
    personalizeNoBanner: "Brak",
    personalizeDefaultDeck: "Domyślna talia",
    personalizeDefaultBg: "Domyślne tło",
    turnsSubtitle: "w {n} tur",
    diffTitle: "Wybierz poziom trudnosci",
    diffEasy: "Latwy",
    diffEasySub: "Ręka posortowana, niegrywalne wyszarzone",
    diffNormal: "Normalny",
    diffNormalSub: "Wolna ręka, przeciągnij by sortować",
    diffHard: "Trudny",
    diffHardSub: "+ zaawansowane strategie",
    diffNightmare: "Koszmar",
    diffNightmareSub: "Nie możesz wziąć, jeśli możesz zagrać",

    accountBtnTitle: "Konto",
    accountMenuLabel: "Profil",
    accountGuestTitle: "Zapisz moje wyniki",
    accountNeedsPseudoLabel: "Wybierz pseudonim, aby zakończyć",
    accountTabSignup: "Rejestracja",
    accountTabSignin: "Logowanie",
    accountPseudoPlaceholder: "Pseudonim (3-20 znaków)",
    accountEmailPlaceholder: "Email",
    accountPasswordPlaceholder: "Hasło (min. 6 znaków)",
    accountPasswordConfirmPlaceholder: "Potwierdź hasło",
    accountSignupBtn: "Utwórz konto",
    accountSigninBtn: "Zaloguj się",
    accountSignoutBtn: "Wyloguj się",
    accountDeleteBtn: "Usuń moje konto",
    confirmDeleteAccount: "Trwale usunąć Twoje konto i wszystkie statystyki? Tej czynności nie można cofnąć.",
    accountConsentPrefix: "Akceptuję",
    accountConsentLinkText: "politykę prywatności",
    accountWorking: "Chwileczkę...",
    accountErrorLength: "Pseudonim musi mieć od 3 do 20 znaków.",
    accountErrorPseudoTaken: "Ten pseudonim jest już zajęty.",
    accountErrorEmailTaken: "Konto z tym adresem email już istnieje.",
    accountErrorWeakPassword: "Hasło musi mieć co najmniej 6 znaków.",
    accountErrorPasswordMismatch: "Hasła nie są identyczne.",
    accountErrorConsentRequired: "Zaakceptuj politykę prywatności, aby kontynuować.",
    accountErrorInvalidEmail: "Nieprawidłowy adres email.",
    accountErrorInvalidCredentials: "Nieprawidłowy email lub hasło.",
    accountErrorConfirmEmail: "Sprawdź maila, aby potwierdzić konto, a następnie się zaloguj.",
    accountErrorUnknown: "Wystąpił błąd, spróbuj ponownie.",
    accountStats: "{wins} zwycięstw(o) na {games} gier",
    accountEloLabel: "Elo: {elo}",
    tierNovice: "Nowicjusz",
    tierAmateur: "Amator",
    tierVeteran: "Weteran",
    tierExpert: "Ekspert",
    tierMaster: "Mistrz",
    medalsCountLabel: "🥇 {gold} · 🥈 {silver} · 🥉 {bronze}",
    accountTabProfileView: "Profil",
    accountTabHistory: "Historia",
    historyWin: "Zwycięstwo",
    historyLoss: "Porażka",
    historyTours: "{n} tur",
    historyEloAfter: "{elo} elo",
    historyEmpty: "Brak rozegranych gier online.",
    accountTopScoresTitle: "Twoje najlepsze wyniki",
    leaderboardTitle: "Ranking",
    leaderboardLoading: "Ładowanie...",
    leaderboardEmpty: "Brak zapisanych wyników.",
    leaderboardGuestMsg: "Zaloguj się, aby pojawić się w tym rankingu",
    leaderboardColPseudo: "Gracz",
    leaderboardColWins: "Zwycięstwa",
    leaderboardColGames: "Gry",
    leaderboardColTurns: "Tury",
    leaderboardTieJoiner: "i",
    confirmLeaderboardTitle: "Leaderboard",
    confirmRulesTitle: "Zasady",
    confirmDealBtn: "Rozdaj karty",
    diffEasyRules: "🗂️ Ręka automatycznie posortowana według rangi\n🔒 Niegrywalne karty wyszarzone\n🤖 Podstawowe AI",
    diffNormalRules: "✋ Wolny układ ręki, przeciągnij by zmienić\n🤖 Podstawowe AI",
    diffHardRules: "✋ Wolny układ ręki, przeciągnij by zmienić\n🧠 Zaawansowane AI, planuje z wyprzedzeniem",
    diffNightmareRules: "✋ Wolny układ ręki, przeciągnij by zmienić\n🧠 Zaawansowane AI, planuje z wyprzedzeniem\n🙈 Liczniki ukryte (ręka przeciwnika + stos)\n🚫 Nie można \"Wziąć\", jeśli masz możliwy ruch",

    betaLabel: "Beta",
    lastUpdateLabel: "Ostatnia aktualizacja:",
    accountHintBubble: "Załóż konto: gra przez internet i rywalizacja już na Ciebie czekają!",
    onlineLobbyTitle: "1v1 online",
    onlineStatsLine: "{online} online · {queue} w kolejce",
    onlineNeedsAccountMsg: "Utwórz profil (przycisk Profil, poprzednie menu), aby grać online.",
    onlineQueueBtn: "Szybkie wyszukiwanie",
    onlineCreateBtn: "Utworz kod",
    onlineJoinBtn: "Dołącz",
    onlineJoinPlaceholder: "KOD",
    onlineSearching: "Szukanie przeciwnika...",
    onlineWaitingTitle: "Oczekiwanie na przeciwnika...",
    onlineYourCode: "Twój kod:",
    onlineMatchedMsg: "Znaleziono przeciwnika! Gra na żywo wkrótce dostępna.",
    onlineJoinEmpty: "Wpisz kod.",
    onlineErrorNotFound: "Nie znaleziono kodu.",
    onlineErrorOwnLobby: "Nie możesz dołączyć do własnej gry.",

    tutorialBtn: "Samouczek",
    rulesBtn: "Zasady gry",
    sfxToggleLabel: "Dźwięk",
    settingsTitle: "Ustawienia",
    privacyTitle: "Polityka prywatności",
    privacyLangNote: "Ta strona jest obecnie dostępna tylko w języku francuskim.",
    quitGameBtn: "Opuść grę",
    confirmQuitGame: "Opuścić bieżącą grę?",
    tutorialSlide1Title: "Rytm gry",
    tutorialSlide1Bullets: "Gracie na zmianę.\nWykładasz jedną lub więcej kart tej samej rangi, o wartości równej lub wyższej niż ostatnia wyłożona karta.\nNie możesz (lub nie chcesz) zagrać? Zabierasz cały stos.\nPo zagraniu z ręki dobierasz karty do 3, dopóki w talii są jeszcze karty.",
    tutorialSlide2Title: "Gdy talia się skończy",
    tutorialSlide2Bullets: "Każdy gracz ma też 3 karty odkryte i 3 karty zakryte, wyłożone przed sobą od początku gry.\nRęka i talia puste? Grasz wtedy bezpośrednio swoimi kartami odkrytymi.\nKarty odkryte się skończyły? Grasz swoimi kartami zakrytymi na ślepo, nie znając ich wartości.\nKarta zakryta niegrywalna? Zabierasz stos ORAZ tę kartę.\nPierwszy bez żadnych kart: wygrana!",
    tutorialSlide3Title: "Karty",
    tutorialSlide3Intro: "Oprócz jokerów, wszystkie karty grają się w normalnej kolejności: o wartości równej lub wyższej niż ostatnia wyłożona karta.",
    tutorialSlide3IntroNote: "Mimo że mają moc, 7 i 8 muszą być wyłożone w tej normalnej kolejności, jak każda inna karta.",
    tutorialJokerLabel: "Jokery",
    tutorialSlide4Title: "Wojny",
    tutorialSlide4Bullets: "Zagranie Asa rozpoczyna wojnę: przeciwnik może wtedy odpowiedzieć już tylko jokerem.\nAs: przedłuża wojnę. 3: kopiuje Asa, wojna trwa dalej.\n2: reset, wojna się kończy. 10: przecina stos, wszystko kończy się od razu.\nBrak jokera w ręku? Zabierasz cały stos, wojna dobiegła końca.",
    tutorialSlide5Title: "Przecięcie",
    tutorialSlide5Bullets: "4 karty tej samej wartości pod rząd na stosie: przecięcie! Stos odkłada się na bok, grasz dalej.\nDziała też z 3 identycznymi kartami + 3, która kopiuje ostatnią, aby dopełnić sekwencję.\nI jak już widziano: 10 zawsze przecina stos, niezależnie co pod nim leży.",
    tutorialSlide6Title: "8 i blokady",
    tutorialSlide6Bullets: "W 1v1, 8 po prostu pomija turę przeciwnika.\nKilka 8 naraz: każda 8 ponad pierwszą daje ci dodatkową turę.\nW trybie wieloosobowym (wkrótce) 8 posłużą do blokowania kilku przeciwników naraz.",
    tutorialBubble2: "Reset: dowolna karta może nastąpić, jednorazowo.",
    tutorialBubble3: "Kopiuje kartę tuż pod spodem (lub Asa podczas wojny).",
    tutorialBubble10: "Czyści stos od razu: grasz dalej natychmiast.",
    tutorialBubbleA: "Rozpoczyna (lub przedłuża) wojnę.",
    tutorialBubble7: "Następna karta musi mieć wartość 7 lub niższą.",
    tutorialBubble8: "Pomija turę przeciwnika. Kilka naraz = dodatkowe tury."
  },
  en: {
    logStarterYou: "You go first, with the lowest card.",
    logStarterAI: "The opponent goes first, with the lowest card.",
    logPlayYou: "You play {countx}{rank}.",
    logPlayAI: "The opponent plays {countx}{rank}.",
    logCopy3War: "The 3 copies the Ace, the duel continues.",
    logCopy3Chain: "The 3 re-copies the chain: {rank}'s effect.",
    logCopy3: "The 3 copies the value of the {rank}.",
    logReset: "Reset: any card can follow.",
    logSeven: "7 played: next card must be 7 or lower (specials exempt).",
    logBonus8You: "+{extra} bonus turn(s) for you (8-combo)!",
    logBonus8AI: "+{extra} bonus turn(s) for the opponent (8-combo)!",
    logEight: "8 played: next turn is skipped.",
    logAceRebound: "The Ace bounces back, the duel continues.",
    logWarDeclareYou: "You declare war!",
    logWarDeclareAI: "The opponent declares war!",
    logCutQuad: "Cut (4 of a kind)! Pile cleared, play again.",
    logCut10: "10 played: pile cleared, play again.",
    logWinYou: "You won!",
    logWinAI: "The opponent won.",
    logTakePileYou: "You take the pile ({count} cards in hand).",
    logTakePileAI: "The opponent takes the pile ({count} cards in hand).",
    logBonusReplayYou: "You play again (8-bonus).",
    logBonusReplayAI: "The opponent plays again (8-bonus).",
    logSkipYou: "Your turn is skipped.",
    logSkipAI: "The opponent's turn is skipped.",

    mainAI: "OPPONENT: {n}",
    pileCount: "{n} card(s) in play",
    cutCount: "{n} cut",
    forceConstraint: "LIMIT ≤ 7",
    battle: "BATTLE {n}: {turn}",
    turnYou: "YOUR TURN",
    turnAI: "OPPONENT'S TURN",
    statusWin: "YOU WON!",
    statusLose: "THE OPPONENT WON.",
    statusAITurn: "OPPONENT IS PLAYING...",
    statusChooseFaceUp: "CHOOSE A CARD TO KEEP WITH THE PILE",
    toastInvalidPlay: "Invalid move!",
    toastPendingChoice: "Finish your choice first.",
    toastMustPlay: "You must play a card if you can.",
    statusSelected: "{n} CARD(S) SELECTED",
    statusChoose: "CHOOSE ONE OR MORE CARDS",
    refreshToReplay: "Refresh the page to play again",
    btnPlay: "Play",
    btnTake: "Take",
    btnCancel: "Cancel",
    btnReplay: "Replay",
    btnBackToMode: "Back",
    victory: "VICTORY",
    defeat: "DEFEAT",
    takenLabel: "+{n} card(s)",
    takenLabelBig: "+{n} card(s)!",
    menuVsAI: "1v1 offline",
    menuRanked: "1v1 ranked",
    rankedLabel: "Elo",
    menuOnline: "1v1 online",
    menuFFA: "1v1v1v1",
    comingSoon: "Coming soon",
    shopTitle: "Shop",
    shopCurrencyLabel: "{n} dan(s)",
    shopGuestMsg: "Log in to access the shop",
    shopSectionBanners: "Banners",
    shopSectionCards: "Cards",
    shopSectionBg: "Backgrounds",
    shopBuyBtn: "Buy",
    shopEquipBtn: "Equip",
    shopEquippedLabel: "Equipped",
    shopUnequipBtn: "Unequip",
    shopComingSoonMsg: "Coming soon.",
    shopNotEnough: "Not enough dans.",
    shopCrownCondition: "🥇 required",
    shopConditionNotMet: "You need at least 1 gold medal.",
    shopAlreadyOwned: "Already owned.",
    shopError: "Something went wrong.",
    shopBannerPreviewName: "Player name",
    shopSoonBtn: "Soon",
    deckNameDeckerBw: "Black & White",
    deckNameKerenel: "Classic Pixel",
    deckNameDefaultGreen: "Green Shine",
    deckNameDefaultGold: "Golden Shine",
    deckNameCards2Sobre: "Sober",
    bgNameBlackWhite: "Black & White",
    toastDansEarned: "+{n} dan(s) 🪙",
    accountPersonalizeBtn: "🎨 Personalization",
    personalizeTitle: "Personalization",
    personalizeNoBanner: "None",
    personalizeDefaultDeck: "Default deck",
    personalizeDefaultBg: "Default background",
    turnsSubtitle: "in {n} turns",
    diffTitle: "Choose difficulty",
    diffEasy: "Easy",
    diffEasySub: "Sorted hand, unplayable greyed",
    diffNormal: "Normal",
    diffNormalSub: "Free hand, drag to sort",
    diffHard: "Hard",
    diffHardSub: "+ advanced strategies",
    diffNightmare: "Nightmare",
    diffNightmareSub: "Can't take if you can play",

    accountBtnTitle: "Account",
    accountMenuLabel: "Profile",
    accountGuestTitle: "Save my scores",
    accountNeedsPseudoLabel: "Choose a nickname to finish",
    accountTabSignup: "Sign up",
    accountTabSignin: "Log in",
    accountPseudoPlaceholder: "Nickname (3-20 characters)",
    accountEmailPlaceholder: "Email",
    accountPasswordPlaceholder: "Password (6+ characters)",
    accountPasswordConfirmPlaceholder: "Confirm password",
    accountSignupBtn: "Create account",
    accountSigninBtn: "Log in",
    accountSignoutBtn: "Log out",
    accountDeleteBtn: "Delete my account",
    confirmDeleteAccount: "Permanently delete your account and all stats? This can't be undone.",
    accountConsentPrefix: "I agree to the",
    accountConsentLinkText: "privacy policy",
    accountWorking: "One moment...",
    accountErrorLength: "The nickname must be 3 to 20 characters long.",
    accountErrorPseudoTaken: "This nickname is already taken.",
    accountErrorEmailTaken: "An account already exists with this email.",
    accountErrorWeakPassword: "The password must be at least 6 characters long.",
    accountErrorPasswordMismatch: "Passwords don't match.",
    accountErrorConsentRequired: "Please accept the privacy policy to continue.",
    accountErrorInvalidEmail: "Invalid email address.",
    accountErrorInvalidCredentials: "Incorrect email or password.",
    accountErrorConfirmEmail: "Check your email to confirm your account, then log in.",
    accountErrorUnknown: "Something went wrong, try again.",
    accountStats: "{wins} win(s) out of {games} game(s)",
    accountEloLabel: "Elo: {elo}",
    tierNovice: "Novice",
    tierAmateur: "Amateur",
    tierVeteran: "Veteran",
    tierExpert: "Expert",
    tierMaster: "Master",
    medalsCountLabel: "🥇 {gold} · 🥈 {silver} · 🥉 {bronze}",
    accountTabProfileView: "Profile",
    accountTabHistory: "History",
    historyWin: "Win",
    historyLoss: "Loss",
    historyTours: "{n} turns",
    historyEloAfter: "{elo} elo",
    historyEmpty: "No online matches yet.",
    accountTopScoresTitle: "Your top scores",
    leaderboardTitle: "Leaderboard",
    leaderboardLoading: "Loading...",
    leaderboardEmpty: "No scores recorded yet.",
    leaderboardGuestMsg: "Log in to appear on this leaderboard",
    leaderboardColPseudo: "Player",
    leaderboardColWins: "Wins",
    leaderboardColGames: "Games",
    leaderboardColTurns: "Turns",
    leaderboardTieJoiner: "&",
    confirmLeaderboardTitle: "Leaderboard",
    confirmRulesTitle: "Rules",
    confirmDealBtn: "Deal the cards",
    diffEasyRules: "🗂️ Hand auto-sorted by rank\n🔒 Unplayable cards greyed out\n🤖 Basic AI",
    diffNormalRules: "✋ Free hand order, drag to reorder\n🤖 Basic AI",
    diffHardRules: "✋ Free hand order, drag to reorder\n🧠 Advanced AI, plans ahead",
    diffNightmareRules: "✋ Free hand order, drag to reorder\n🧠 Advanced AI, plans ahead\n🙈 Counters hidden (opponent's hand + pile)\n🚫 Can't \"Take\" if you have a playable move",

    betaLabel: "Beta",
    lastUpdateLabel: "Last update:",
    accountHintBubble: "Create an account: online and competitive play await!",
    onlineLobbyTitle: "1v1 online",
    onlineStatsLine: "{online} online · {queue} in queue",
    onlineNeedsAccountMsg: "Create a profile (Profile button, previous menu) to play online.",
    onlineQueueBtn: "Quick search",
    onlineCreateBtn: "Create a code",
    onlineJoinBtn: "Join",
    onlineJoinPlaceholder: "CODE",
    onlineSearching: "Looking for an opponent...",
    onlineWaitingTitle: "Waiting for an opponent...",
    onlineYourCode: "Your code:",
    onlineMatchedMsg: "Opponent found! Live play is coming soon.",
    onlineJoinEmpty: "Enter a code.",
    onlineErrorNotFound: "Code not found.",
    onlineErrorOwnLobby: "You can't join your own game.",

    tutorialBtn: "Tutorial",
    rulesBtn: "Rules",
    sfxToggleLabel: "Sound",
    settingsTitle: "Settings",
    privacyTitle: "Privacy Policy",
    privacyLangNote: "This page is currently only available in French.",
    quitGameBtn: "Quit game",
    confirmQuitGame: "Quit the current game?",
    tutorialSlide1Title: "Turn flow",
    tutorialSlide1Bullets: "You each take turns.\nPlay one or more cards of the same rank, of equal or higher value than the last card played.\nCan't (or don't want to) play? You pick up the whole pile.\nAfter playing from your hand, you draw back up to 3, as long as the deck still has cards.",
    tutorialSlide2Title: "Once the deck runs out",
    tutorialSlide2Bullets: "Each player also has 3 face-up cards and 3 face-down cards, laid out in front of them from the start.\nHand and deck empty? You then play your face-up cards directly.\nFace-up cards used up? You play your face-down cards blind, without knowing their value.\nUnplayable face-down card? You pick up the pile AND that card.\nFirst to have no cards left: victory!",
    tutorialSlide3Title: "The cards",
    tutorialSlide3Intro: "Apart from the jokers, all cards are played in normal order: at equal or higher value than the last card played.",
    tutorialSlide3IntroNote: "Even though they have a power, the 7 and 8 must be played in that normal order, just like any other card.",
    tutorialJokerLabel: "Jokers",
    tutorialSlide4Title: "Wars",
    tutorialSlide4Bullets: "Playing an Ace starts a war: the opponent can then only respond with a joker.\nAce: extends the war. 3: copies the Ace, the war continues.\n2: resets, the war ends. 10: cuts the pile, everything stops immediately.\nNo joker in hand? You pick up the whole pile, the war is over.",
    tutorialSlide5Title: "The cut",
    tutorialSlide5Bullets: "4 cards of the same value in a row on the pile: cut! The pile is set aside, you play again.\nAlso works with 3 identical cards + a 3 that copies the last one to complete the set.\nAnd as seen earlier: a 10 always cuts the pile, no matter what's underneath.",
    tutorialSlide6Title: "8s and blocking",
    tutorialSlide6Bullets: "In 1v1, an 8 simply skips the opponent's turn.\nSeveral 8s at once: each 8 beyond the first gives you a bonus turn.\nIn multiplayer (coming soon), 8s will be used to block several opponents at once.",
    tutorialBubble2: "Reset: any card can follow, just once.",
    tutorialBubble3: "Copies the card right below it (or the Ace during a war).",
    tutorialBubble10: "Clears the pile at once: you play again immediately.",
    tutorialBubbleA: "Starts (or extends) a war.",
    tutorialBubble7: "The next card must be 7 or lower.",
    tutorialBubble8: "Skips the opponent's turn. Several at once = bonus turns."
  }
};
if(!I18N[lang]) lang='en';

function t(key, params){
  const template = (I18N[lang] && I18N[lang][key]) || key;
  if(!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, k) => (params[k]!==undefined ? params[k] : ''));
}

function buildDeck(){
  const deck = [];
  for(const s of SUITS) for(const r of RANKS) deck.push({rank:r, suit:s, id:r+s});
  return deck;
}
// Genere un flottant [0,1) via crypto.getRandomValues plutot que
// Math.random() : verifie statistiquement equitable, mais crypto-random
// enleve tout doute possible (Math.random() n'est PAS garanti
// cryptographiquement uniforme par la specification JS, meme si en
// pratique les moteurs actuels le sont largement).
function secureRandom(){
  if(typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues){
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    return buf[0] / 4294967296; // 2^32
  }
  return Math.random();
}
function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(secureRandom()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}
function sortHand(cards){
  return [...cards].sort((a,b)=>RANK_VALUE[a.rank]-RANK_VALUE[b.rank]);
}
// Ordre d'AFFICHAGE de la main uniquement (le 2 ET le 3 a la fin plutot que
// le 3 en tete comme le veut l'ordre de regles RANK_VALUE) : ne sert que
// pour montrer les cartes au joueur, jamais pour la logique (qui commence,
// choix de l'IA en decouverte...), ou l'ordre de regle (3 = carte la plus
// basse) reste indispensable.
const HAND_DISPLAY_ORDER = ['4','5','6','7','8','9','10','J','Q','K','A','3','2'];
const HAND_DISPLAY_VALUE = Object.fromEntries(HAND_DISPLAY_ORDER.map((r,i)=>[r,i]));
function sortHandDisplay(cards){
  return [...cards].sort((a,b)=>HAND_DISPLAY_VALUE[a.rank]-HAND_DISPLAY_VALUE[b.rank]);
}
function isSpecial(rank){ return ['2','3','10','A'].includes(rank); }

function newPlayerState(){
  return { hand:[], faceUp:[], faceDown:[], zone:'hand' };
}

function createGame(){
  const deck = shuffle(buildDeck());
  const state = {
    deck,
    discardOut: [],
    cutBatches: [], // historique des coupes, pour l'affichage "tas chaotique"
    pile: [],
    player: newPlayerState(),
    ai: newPlayerState(),
    turn: null,
    forceMax: null,
    war: null,
    skipNext: 0,
    resetOpen: false,
    copyEffectiveTop: null,
    bonusTurnsPlayer: null,
    bonusTurns: 0,
    winner: null,
    resultSubmitted: false,
    turnCount: 0,
    log: []
  };

  for(const who of [state.player, state.ai]){
    who.faceDown = state.deck.splice(0,3);
    who.faceUp   = state.deck.splice(0,3);
    who.hand     = state.deck.splice(0,3);
    // Slot fixe (0-2) pour chaque carte face cachee/visible : comme ca,
    // jouer l'une d'elles ne fait pas "glisser" les autres dans sa position,
    // exactement comme sur une vraie table ou seule la carte jouee bouge.
    who.faceDown.forEach((c,i)=>{ c.slot = i; });
    who.faceUp.forEach((c,i)=>{ c.slot = i; });
  }

  // Pour determiner qui commence, les jokers (2, 3, 10, A) ne comptent pas :
  // le 4 est donc la carte la plus basse "utile" pour ce calcul. Repli sur
  // la main complete si jamais elle n'est composee QUE de jokers (rare mais
  // possible sur une main de 3 cartes).
  const lowestNonJoker = (cards)=>{
    const normal = cards.filter(c=>!isSpecial(c.rank));
    const pool = normal.length>0 ? normal : cards;
    return pool.reduce((min,c)=> RANK_VALUE[c.rank]<RANK_VALUE[min.rank] ? c : min);
  };
  const pLow = lowestNonJoker(state.player.hand);
  const aLow = lowestNonJoker(state.ai.hand);
  const starter = RANK_VALUE[pLow.rank] <= RANK_VALUE[aLow.rank] ? 'player' : 'ai';
  state.turn = starter;
  log(state, starter==='player' ? 'logStarterYou' : 'logStarterAI');

  return state;
}

// ---- 1v1 en ligne, cote INVITE : etat placeholder (table vide, aucune
// carte distribuee) utilise le temps que l'hote envoie la vraie
// distribution -- meme forme que createGame() pour que layoutAndDraw()
// puisse s'executer sans plantage avant l'arrivee du premier etat officiel.
function createEmptyOnlineState(){
  return {
    deck: [], discardOut: [], cutBatches: [], pile: [],
    player: newPlayerState(), ai: newPlayerState(),
    turn: null, forceMax: null, war: null, skipNext: 0, resetOpen: false,
    copyEffectiveTop: null, bonusTurnsPlayer: null, bonusTurns: 0,
    winner: null, resultSubmitted: false, turnCount: 0, log: []
  };
}

function log(state, key, params){ state.log.push({key, params:params||{}}); if(state.log.length>60) state.log.shift(); }
function opponentOf(who){ return who==='player' ? 'ai' : 'player'; }

function getActiveZoneCards(pState){
  if(pState.hand.length>0) return {zone:'hand', cards:pState.hand};
  if(pState.faceUp.length>0) return {zone:'faceUp', cards:pState.faceUp};
  if(pState.faceDown.length>0) return {zone:'faceDown', cards:pState.faceDown};
  return {zone:'done', cards:[]};
}

// ---- Cas special : pioche vide ET main ENTIEREMENT du meme rang qu'une ou
// plusieurs cartes face visible deja decouvertes. Ces dernieres restent
// normalement bloquees dans leur propre zone tant que la main n'est pas
// ENTIEREMENT vide (voir getActiveZoneCards ci-dessus), meme quand elles
// partagent exactement le meme rang qu'une carte encore en main -- sans ce
// cas special, il fallait les jouer separement (un coup a la fois, parfois
// sur plusieurs tours) plutot qu'en un seul groupe, comme n'importe quelles
// cartes de meme rang ailleurs dans le jeu.
//
// hand.every(...) et PAS hand.some(...) : `some` etait toujours vrai des
// qu'on cliquait N'IMPORTE QUELLE carte de ce rang (elle est forcement dans
// la main, donc some() est trivialement vrai pour elle-meme) -- ca
// combinait une carte face visible sans rapport des qu'on jouait une simple
// carte normale avec d'autres rangs encore en main (ex: main [Q,10,5], la
// dame decouverte se soulevait juste en jouant SA dame en main, meme avec
// 10 et 5 encore a jouer). `every` exige que la main COMPLETE soit de ce
// rang (main [J] seule, ou [J,J,J], mais pas [Q,10,5]) : la combinaison ne
// se declenche que quand il ne reste vraiment plus rien d'autre a gerer
// separement en main.
function combinableFaceUp(state, pState, rank){
  if(state.deck.length>0 || pState.hand.length===0) return [];
  if(!pState.hand.every(c=>c.rank===rank)) return [];
  return pState.faceUp.filter(c=>c.rank===rank);
}

function pileTop(state){ return state.pile.length ? state.pile[state.pile.length-1] : null; }

function canPlayGroup(state, rank){
  if(state.war) return rank==='A' || rank==='3' || rank==='2' || rank==='10';
  // Sous la contrainte d'un 7, seuls 2 et 3 restent jouables en force.
  // 10 et As sont "au-dessus" de 7 et redeviennent contrables.
  if(state.forceMax !== null){
    if(rank==='2' || rank==='3') return true;
    return RANK_VALUE[rank] <= state.forceMax;
  }
  // Apres un 2, la pile est "ouverte" : n'importe quelle carte passe, une seule fois.
  if(state.resetOpen) return true;
  if(isSpecial(rank)) return true;
  if(state.pile.length===0) return true;
  const topVal = state.copyEffectiveTop !== null ? RANK_VALUE[state.copyEffectiveTop] : RANK_VALUE[pileTop(state).rank];
  const val = RANK_VALUE[rank];
  return val >= topVal;
}

function resolvePlay(state, who, cards){
  const rank = cards[0].rank;
  const count = cards.length;
  const wasWarActive = !!state.war;
  // Ce que le 3 precedent copiait, si le coup d'avant etait lui-meme une copie
  // (necessaire pour faire remonter une chaine de 3 jusqu'a la carte d'origine).
  const prevCopyEffectiveTop = state.copyEffectiveTop;
  state.pile.push(...cards);
  log(state, who==='player' ? 'logPlayYou' : 'logPlayAI', {countx: count>1?count+'x ':'', rank});

  // Si ce coup vide completement la main/face visible/face cachee, la
  // partie est gagnee net : AUCUN effet special ne doit s'activer (pas de
  // guerre declaree, pas de skip du 8, pas de plafond du 7...). Une carte
  // jouee "a l'aveugle" (face cachee) n'est de toute facon pas un choix
  // conscient, ca ne peut pas etre un pari assume ; et meme depuis la main,
  // le but du jeu est de finir ses cartes, pas de continuer une mecanique
  // qui n'a plus de sens une fois la partie terminee.
  const pState = who==='player' ? state.player : state.ai;
  if(pState.hand.length===0 && pState.faceUp.length===0 && pState.faceDown.length===0){
    state.resetOpen = false;
    state.copyEffectiveTop = null;
    return { replay:false };
  }

  // Le reset et la copie ne valent que pour le tout prochain coup : on les
  // referme par defaut, seuls les cases '2' et '3' ci-dessous les rouvrent.
  state.resetOpen = false;
  state.copyEffectiveTop = null;

  // Rang "effectif" de ce coup, pour la comparaison suivante ET pour detecter
  // une coupe : un rang normal vaut son propre rang ; un ou plusieurs 3
  // copient le rang de la carte juste en dessous du groupe (ou remontent la
  // chaine si c'est un autre 3) -- SAUF pendant une guerre, ou le 3 copie
  // toujours l'As (regle "le 3 copie l'As"), meme calcul que pour detecter
  // un carre d'As complete par une copie. La copie de VALEUR marche que
  // le(s) 3 soi(en)t joue(s) seul(s) ou en groupe ; seul l'HERITAGE DE
  // L'EFFET SPECIAL (skip du 8, reset du 2, etc.) reste reserve a une copie
  // isolee (sinon jouer 2x 3 ensemble redeclencherait l'effet deux fois).
  let effectiveRank = rank;
  let copyBelowRank = null;
  if(rank === '3'){
    if(wasWarActive){
      effectiveRank = 'A';
      copyBelowRank = 'A';
    } else {
      const below = state.pile[state.pile.length-1-count];
      if(below){
        let br = below.effectiveRank || below.rank;
        if(br === '3'){
          br = prevCopyEffectiveTop || null;
        }
        if(br){ effectiveRank = br; copyBelowRank = br; }
      }
    }
  }
  cards.forEach(c => { c.effectiveRank = effectiveRank; });

  // Coupe si 4 (ou plus) cartes consecutives en fin de pile partagent le meme
  // rang effectif -- MAIS avec au plus UN SEUL 3 (vraie carte '3', peu
  // importe ce qu'il copie) parmi elles : un 3 peut completer un groupe de
  // vraies cartes de meme rang pour atteindre 4 (QQQ+3, ou etale sur
  // plusieurs tours -- A A 3 A, 4 4 3 4, 7 3 7 7...), mais 2 3 ou plus dans
  // la meme suite ne coupent PAS (QQ33, Q333 par ex.), meme si leur rang
  // effectif enchaine correctement -- regle confirmee explicitement par un
  // joueur reel apres un premier correctif trop permissif (qui laissait
  // n'importe quel nombre de 3 chaines couper des que la longueur totale
  // atteignait 4, y compris plusieurs 3 d'affilee). Cette coupe reste
  // prioritaire sur tout, y compris pendant une guerre : un SEUL 3 qui
  // complete un carre d'As coupe et met fin a la guerre du meme coup.
  let tail = 0, tailThrees = 0;
  for(let i=state.pile.length-1; i>=0; i--){
    if(state.pile[i].effectiveRank !== effectiveRank) break;
    tail++;
    if(state.pile[i].rank === '3') tailThrees++;
  }
  if(tail >= 4 && tailThrees <= 1){ return cutPile(state, who, true); }

  if(rank === '3' && wasWarActive){
    log(state, 'logCopy3War');
    // Le defenseur (celui qui doit repondre) est toujours l'adversaire de
    // qui vient de jouer, peu importe qui etait attaquant/defenseur avant.
    // (L'ancienne formule ne mettait a jour le defenseur que dans un seul
    // des deux cas, ce qui pouvait figer la guerre sur le meme joueur.)
    state.war.defender = opponentOf(who);
    state.war.round = (state.war.round || 1) + 1;
    return { replay:false };
  }

  if(rank === '3'){
    if(!copyBelowRank) return { replay:false };
    if(count === 1){
      if(state.pile[state.pile.length-1-count].rank === '3'){
        log(state, 'logCopy3Chain', {rank: effectiveRank});
      } else {
        log(state, 'logCopy3', {rank: copyBelowRank});
      }
      // Le 3 herite a la fois de la valeur ET de l'effet special de la carte
      // copiee (le skip du 8, le reset du 2, le plafond du 7, la coupe du
      // 10...), mais sans bonus de combo puisque c'est une seule carte.
      state.copyEffectiveTop = effectiveRank;
      return applyRankEffect(state, who, effectiveRank, 1);
    }
    // Plusieurs 3 joues ensemble : la valeur de comparaison suit quand meme
    // (sinon n'importe quelle carte redeviendrait jouable juste apres), et
    // le plafond du 7 aussi (voir juste en dessous) -- mais pas les AUTRES
    // effets speciaux du rang copie (skip+tour bonus du 8, coupe du 10,
    // declaration de guerre de l'As), reserves a une copie ISOLEE pour ne
    // jamais les redeclencher plusieurs fois d'un coup.
    state.copyEffectiveTop = effectiveRank;
    // Le plafond du 7 est un simple etat ("rien au-dessus de 7"), pas un
    // declenchement ponctuel comme les autres effets -- le reappliquer ici
    // ne le "redeclenche" pas plusieurs fois, il reste juste correctement
    // en vigueur. Sans ce cas particulier, applyRankEffect(...'3'...)
    // tombait dans son cas par defaut (forceMax=null) et effacait le
    // plafond en cours : un groupe de 3 copiant un 7 faisait disparaitre sa
    // restriction, rendant n'importe quelle carte (meme un 8) a nouveau
    // jouable juste apres -- bug reporte en jeu reel (pile 7-3-3, un 8 a pu
    // etre pose dessus).
    if(effectiveRank === '7'){
      state.forceMax = RANK_VALUE['7'];
      return { replay:false };
    }
    return applyRankEffect(state, who, rank, count);
  }

  return applyRankEffect(state, who, rank, count);
}

function applyRankEffect(state, who, rank, count){
  switch(rank){
    case '2':
      state.forceMax = null; state.war = null; state.resetOpen = true;
      log(state, 'logReset');
      break;
    case '7':
      state.forceMax = RANK_VALUE['7'];
      log(state, 'logSeven');
      break;
    case '8':
      // En 1v1, un 8 (peu importe le nombre) bloque toujours l'IA une seule fois.
      // Chaque 8 supplementaire donne un tour bonus au lanceur.
      state.skipNext = 1;
      { const extra = count - 1;
        if(extra > 0){
          if(state.bonusTurnsPlayer === who) state.bonusTurns += extra;
          else { state.bonusTurnsPlayer = who; state.bonusTurns = extra; }
          log(state, who==='player' ? 'logBonus8You' : 'logBonus8AI', {extra});
        }
      }
      log(state, 'logEight');
      break;
    case '10':
      return cutPile(state, who, false);
    case 'A':
      // Entrer/continuer dans une guerre a sa propre logique d'alternance
      // stricte : on efface tout skip ou tour bonus en attente d'un combo de
      // 8 pour que ca n'interfere pas avec le passage de tour attaquant/defenseur.
      state.skipNext = 0;
      if(state.bonusTurnsPlayer === who){ state.bonusTurnsPlayer = null; state.bonusTurns = 0; }
      if(state.war){
        state.war.defender = opponentOf(who);
        state.war.round = (state.war.round || 1) + 1;
        log(state, 'logAceRebound');
      } else {
        state.war = { attacker: who, defender: opponentOf(who), round: 1 };
        log(state, who==='player' ? 'logWarDeclareYou' : 'logWarDeclareAI');
      }
      break;
    default:
      state.forceMax = null;
      break;
  }
  return { replay:false };
}

function cutPile(state, who, fromQuad){
  // Angle aleatoire fige au moment de la coupe (pas recalcule a chaque
  // rendu), pour un empilement chaotique qui grandit au fil de la partie.
  // Etale volontairement peu (+/-14 plutot que +/-25) : a plat (90 deg) une
  // carte tournee deborde nettement moins que proche de l'horizontale, et
  // cette pile est juste au-dessus des 3 cartes face visible/cachee du
  // joueur -- un angle trop extreme finissait par les recouvrir.
  const angle = Math.round(90 + (Math.random()*28 - 14));
  state.cutBatches.push({ count: state.pile.length, angle });
  state.discardOut.push(...state.pile);
  state.pile = [];
  state.forceMax = null; state.war = null;
  log(state, fromQuad ? 'logCutQuad' : 'logCut10');
  return { replay:true, by:who };
}

function drawUpTo3(state, who){
  const pState = who==='player' ? state.player : state.ai;
  while(pState.hand.length < 3 && state.deck.length>0) pState.hand.push(state.deck.pop());
}

function checkWin(state, who){
  const pState = who==='player' ? state.player : state.ai;
  if(pState.hand.length===0 && pState.faceUp.length===0 && pState.faceDown.length===0){
    state.winner = who;
    // Nettoie tout etat "en cours" (guerre, contrainte du 7) qui n'a plus
    // lieu d'etre une fois la partie terminee : sinon la bannière
    // "BATAILLE X" reste affichee PAR DESSUS l'ecran de victoire, ce qui
    // donne l'impression que la partie continue/qu'on a perdu alors qu'on
    // vient de gagner.
    state.war = null;
    state.forceMax = null;
    log(state, who==='player' ? 'logWinYou' : 'logWinAI');
    return true;
  }
  return false;
}

function takePile(state, who, extraCard){
  const pState = who==='player' ? state.player : state.ai;
  pState.hand.push(...state.pile);
  if(extraCard) pState.hand.push(extraCard);
  state.pile = [];
  state.forceMax = null; state.war = null;
  log(state, who==='player' ? 'logTakePileYou' : 'logTakePileAI', {count: pState.hand.length});
}

function playGroup(state, who, chosenCards){
  if(state.winner) return {ok:false, message:"Partie terminee."};
  if(state.turn !== who) return {ok:false, message:"Pas ton tour."};

  const pState = who==='player' ? state.player : state.ai;
  const zoneInfo = getActiveZoneCards(pState);
  const fromZone = zoneInfo.zone;
  const rank = chosenCards[0].rank;
  const sameRank = chosenCards.every(c=>c.rank===rank);
  if(!sameRank) return {ok:false, message:"Les cartes doivent avoir le meme rang."};

  if(!canPlayGroup(state, rank)) return {ok:false, message:"Cette carte n'est pas jouable actuellement."};

  // Pool combine main+face visible (voir combinableFaceUp) : la zone
  // "active" habituelle (zoneInfo.cards) reste la source normale, etendue
  // uniquement dans le cas special pioche-vide/derniere-carte. On verifie
  // sur ce pool combine, mais chaque carte est retiree de SA zone reelle
  // (main ou face visible), jamais d'une seule zone supposee commune.
  const combinable = combinableFaceUp(state, pState, rank);
  const pool = combinable.length>0 ? [...zoneInfo.cards, ...combinable] : zoneInfo.cards;
  for(const c of chosenCards){
    if(!pool.some(cc=>cc.id===c.id)) return {ok:false, message:"Carte introuvable dans ta zone active."};
  }
  for(const c of chosenCards){
    let idx = pState.hand.findIndex(cc=>cc.id===c.id);
    if(idx!==-1){ pState.hand.splice(idx,1); continue; }
    idx = pState.faceUp.findIndex(cc=>cc.id===c.id);
    if(idx!==-1){ pState.faceUp.splice(idx,1); }
  }

  const result = resolvePlay(state, who, chosenCards);
  state.turnCount++;
  if(checkWin(state, who)) return {ok:true, ended:true, fromZone, cards:chosenCards};
  if(zoneInfo.zone==='hand' || fromZone==='hand') drawUpTo3(state, who);

  if(result.replay) return {ok:true, replay:true, fromZone, cards:chosenCards};

  advanceTurn(state, who);
  return {ok:true, fromZone, cards:chosenCards};
}

function forceTakePile(state, who, extraFaceUpCard){
  // Prendre le tas annule tout combo de 8 en cours (bonus ET skip en attente) :
  // le tour repasse normalement a l'adversaire, sans rebond.
  if(state.bonusTurnsPlayer === who){ state.bonusTurnsPlayer = null; state.bonusTurns = 0; }
  state.skipNext = 0;
  // Regle "phase decouverte" : si on ramasse le tas pendant qu'on joue ses
  // cartes face visible (plus de main ni de pioche), on peut recuperer en
  // plus l'une de ses cartes face visible dans sa main. Ca evite d'etre
  // bloque indefiniment avec les 3 memes cartes previsibles.
  if(extraFaceUpCard){
    const pState = who==='player' ? state.player : state.ai;
    const idx = pState.faceUp.findIndex(c=>c.id===extraFaceUpCard.id);
    if(idx!==-1) pState.faceUp.splice(idx,1);
  }
  const takenCount = state.pile.length + (extraFaceUpCard?1:0);
  takePile(state, who, extraFaceUpCard);
  state.turnCount++;
  advanceTurn(state, who);
  return {ok:true, tookPile:true, takenCount, faceUpCardTaken: extraFaceUpCard || null};
}

function tryFaceDownCard(state, who, card){
  const pState = who==='player' ? state.player : state.ai;
  const idx = pState.faceDown.findIndex(c=>c.id===card.id);
  if(idx===-1) return {ok:false};
  const playable = canPlayGroup(state, card.rank);
  pState.faceDown.splice(idx,1);
  if(playable){
    const result = resolvePlay(state, who, [card]);
    state.turnCount++;
    if(checkWin(state, who)) return {ok:true, ended:true, fromZone:'faceDown', card};
    if(result.replay) return {ok:true, replay:true, fromZone:'faceDown', card};
    advanceTurn(state, who);
    return {ok:true, fromZone:'faceDown', card};
  } else {
    if(state.bonusTurnsPlayer === who){ state.bonusTurnsPlayer = null; state.bonusTurns = 0; }
    state.skipNext = 0;
    const takenCount = state.pile.length + 1;
    takePile(state, who, card);
    state.turnCount++;
    advanceTurn(state, who);
    return {ok:true, failed:true, tookPile:true, takenCount, fromZone:'faceDown', card};
  }
}

function advanceTurn(state, who){
  // Une guerre en cours a sa propre alternance stricte attaquant/defenseur :
  // elle prend le pas sur tout skip ou tour bonus en attente d'un combo de 8
  // (filet de securite, en plus du nettoyage fait au moment de jouer l'As).
  if(state.war){
    state.turn = opponentOf(who);
    return;
  }
  // Tours bonus en cours (combo de 8) : le lanceur rejoue directement.
  if(state.bonusTurnsPlayer === who && state.bonusTurns > 0){
    state.bonusTurns--;
    log(state, who==='player' ? 'logBonusReplayYou' : 'logBonusReplayAI');
    if(state.bonusTurns === 0) state.bonusTurnsPlayer = null;
    state.turn = who;
    return;
  }
  let next = opponentOf(who);
  if(state.skipNext > 0){
    log(state, next==='player' ? 'logSkipYou' : 'logSkipAI');
    state.skipNext = 0;
    next = who; // l'adversaire est saute -> la main revient au lanceur du 8
  }
  state.turn = next;
}

// ---- Strategies avancees de l'IA (mode Difficile, et donc aussi Cauchemar
// qui les cumule). JAMAIS appelee en Facile/Normal -- voir le branchement
// explicite dans aiTakeTurn ci-dessous, qui garde la logique de base
// (lignes 737-745 originales) totalement intacte pour ces deux modes.
//
// Regles, telles qu'expliquees :
// 1. Ne jamais jouer plusieurs jokers (2/3/10/As) d'un coup, meme si l'IA en
//    a plusieurs du meme rang : les poser un par un use l'adversaire et fait
//    durer une guerre plus longtemps, plutot que de gacher 3 As en un coup.
// 2. Economiser les jokers (et ENCORE PLUS les 10) tant que possible : le
//    but est d'en garder pour la phase "cartes decouvertes", ou un joker
//    (et surtout un 10, qui vide la pile) permet de sortir une carte gratos.
// 3. Traiter le 7 comme un joker a part : anti-joker puissant, excellent
//    bloquant de fin de partie, donc pas gaspille non plus en jeu courant.
// 4. Cruaute de fin de partie, basee sur la PHASE ACTUELLE DE L'ADVERSAIRE
//    (info publique, pas de triche : on sait toujours dans quelle zone
//    l'adversaire pioche, seule l'identite d'une carte face cachee reste
//    secrete) :
//    - Adversaire en phase "decouverte" (face visible, cartes connues de
//      tous) : le forcer a bruler ses meilleures cartes decouvertes en
//      jouant un 7 (contrainte) ou en l'attaquant (As, guerre) des que
//      possible.
//    - Adversaire en phase "cartes cachees" (tirage a l'aveugle) : jouer un
//      7 si possible (grosses chances qu'un tirage aleatoire ne puisse pas
//      suivre), sinon attaquer (As), sinon jouer de facon a laisser la carte
//      de plus haute valeur possible sur la pile (hors jokers, qui ne
//      bloquent jamais rien puisqu'ils passent toujours).
function aiChooseAdvancedPlay(state, byRank, playableRanks){
  const JOKERS = ['2','3','A']; // le 10 est gere a part (encore plus economise)
  const isJokerish = (r) => r==='10' || r==='7' || JOKERS.includes(r);
  // Rang 1 seule carte pour tout ce qui est "joker-like" (jamais groupe),
  // sinon le groupe complet (jusqu'a 4) comme la logique de base.
  const safeCount = (r) => isJokerish(r) ? 1 : Math.min(byRank[r].length, 4);

  // Valeur EFFECTIVE si ce rang est joue, pour choisir quoi laisser sur la
  // pile : un 2/10/As ne bloque jamais rien (toujours jouable, donc pas de
  // "valeur" a proprement parler). Un 3, lui, COPIE la carte juste en
  // dessous : s'il y a deja une carte de haute valeur sur la pile, jouer un
  // 3 dessus PRESERVE cette valeur au lieu de la remplacer par un simple 3 --
  // il reste donc pertinent dans ce cas precis, contrairement aux autres
  // jokers.
  const effectiveValueIfPlayed = (r) => {
    if(r==='3'){
      const top = pileTop(state);
      if(top){
        const belowEffective = top.effectiveRank || top.rank;
        if(belowEffective !== '3') return RANK_VALUE[belowEffective];
      }
      return -1;
    }
    if(r==='2' || r==='10' || r==='A') return -1;
    return RANK_VALUE[r];
  };

  const opponentZone = getActiveZoneCards(state.player).zone;

  if(opponentZone==='faceDown'){
    if(playableRanks.includes('7')) return { rank:'7', count:1 };
    if(playableRanks.includes('A')) return { rank:'A', count:1 };
    // Sinon : laisser la carte de plus haute valeur EFFECTIVE possible sur
    // la pile (le 3 compte s'il copie une valeur haute deja presente).
    const scored = playableRanks.map(r=>({ r, val: effectiveValueIfPlayed(r) }));
    const withValue = scored.filter(s=>s.val>=0);
    const pool = withValue.length>0 ? withValue : scored;
    let best = pool[0];
    for(const s of pool){ if(s.val > best.val) best = s; }
    return { rank:best.r, count: safeCount(best.r) };
  }

  if(opponentZone==='faceUp'){
    if(playableRanks.includes('7')) return { rank:'7', count:1 };
    if(playableRanks.includes('A')) return { rank:'A', count:1 };
    // Sinon, retombe sur la strategie generale ci-dessous.
  }

  // Strategie generale (hors cruaute ciblee) : cartes normales d'abord, puis
  // le 7 (traite comme un joker), puis les jokers 2/3/As, puis le 10 en tout
  // dernier recours (le plus economise de tous).
  const tier = (r) => {
    if(r==='10') return 3;
    if(JOKERS.includes(r)) return 2;
    if(r==='7') return 1;
    return 0;
  };
  const sorted = [...playableRanks].sort((a,b)=>{
    const ta = tier(a), tb = tier(b);
    if(ta!==tb) return ta-tb;
    return RANK_VALUE[a]-RANK_VALUE[b];
  });
  const chosen = sorted[0];
  return { rank: chosen, count: safeCount(chosen) };
}

function aiTakeTurn(state){
  if(state.winner || state.turn!=='ai') return null;
  const zoneInfo = getActiveZoneCards(state.ai);

  // ATTENTION : ceci est le comportement de BASE de l'IA, utilise tel quel
  // en mode Facile et Normal. Les "strategies avancees" du mode Difficile
  // (et donc aussi Cauchemar, qui les cumule) doivent etre ajoutees comme
  // un branchement explicite ici (ex: if(difficulty==='hard' ||
  // difficulty==='nightmare'){ ... logique avancee ... } else { ... logique
  // de base inchangee ... }), jamais en modifiant directement la logique
  // ci-dessous : Facile/Normal doivent rester strictement sur ce
  // comportement de base, peu importe ce qui est ajoute pour les modes
  // superieurs.
  if(zoneInfo.zone==='faceDown'){
    const card = zoneInfo.cards[Math.floor(secureRandom()*zoneInfo.cards.length)];
    return tryFaceDownCard(state, 'ai', card);
  }
  if(zoneInfo.zone==='done'){ return null; }

  const byRank = {};
  for(const c of zoneInfo.cards){ (byRank[c.rank]=byRank[c.rank]||[]).push(c); }
  const playableRanks = Object.keys(byRank).filter(r=>canPlayGroup(state, r));

  if(playableRanks.length===0){
    if(zoneInfo.zone==='faceUp' && state.ai.faceUp.length>0){
      // Recupere la carte face visible la plus basse -- mais EN EXCLUANT les
      // jokers (2/3/10/A, voir isSpecial()), meme raison que lowestNonJoker()
      // dans createGame() pour determiner qui commence la partie : sortHand()
      // seul aurait toujours choisi un 3 en premier (valeur la plus basse de
      // tout le jeu, RANK_VALUE la place avant meme le 4), gaspillant une
      // carte wildcard precieuse comme si c'etait juste "la moins dangereuse
      // a garder" -- l'IA cedait ainsi un avantage que le joueur n'a jamais
      // (repli sur le pool complet si les 3 faces visibles sont TOUTES des
      // jokers, rare mais possible).
      const normalFaceUp = state.ai.faceUp.filter(c=>!isSpecial(c.rank));
      const pool = normalFaceUp.length>0 ? normalFaceUp : state.ai.faceUp;
      const chosen = sortHand(pool)[0];
      return forceTakePile(state, 'ai', chosen);
    }
    return forceTakePile(state, 'ai');
  }

  let chosenRank, play;
  if(difficulty==='hard' || difficulty==='nightmare'){
    const choice = aiChooseAdvancedPlay(state, byRank, playableRanks);
    chosenRank = choice.rank;
    play = byRank[chosenRank].slice(0, choice.count);
  } else {
    playableRanks.sort((a,b)=>{
      const aSpec = isSpecial(a) ? 1 : 0, bSpec = isSpecial(b) ? 1 : 0;
      if(aSpec!==bSpec) return aSpec-bSpec;
      return RANK_VALUE[a]-RANK_VALUE[b];
    });
    chosenRank = playableRanks[0];
    const group = byRank[chosenRank];
    play = group.slice(0, Math.min(group.length,4));
  }
  return playGroup(state, 'ai', play);
}
