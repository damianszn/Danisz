/* =========================================================
   Comptes + high scores (Supabase) — voir supabase/schema.sql
   pour le schema/RLS/RPC correspondants cote serveur.

   Script classique (pas de <script type="module">) pour rester dans le
   meme style que le reste du projet (tout en portee globale, pas de build
   step) : le seul usage d'ES modules est l'import() dynamique du client
   Supabase depuis un CDN, ce qui marche aussi bien dans un script classique
   qu'un module.

   Expose window.DaniszAccount, utilise par le script du jeu (index.html)
   pour : creer un compte (email+mdp+pseudo) ou se reconnecter, remonter le
   resultat d'une partie offline vs IA, et lire le classement. Ne bloque
   jamais le mode offline : tant qu'aucun compte n'est cree, tout ici est un
   no-op silencieux.

   La persistance de session (pas de reconnexion a chaque refresh/session)
   est geree par supabase-js lui-meme par defaut (session + refresh token
   stockes dans localStorage, rafraichis automatiquement) : aucun code
   supplementaire necessaire ici pour ca.
   ========================================================= */
(function(){
  const SUPABASE_URL = 'https://ksvebremcgolmnsgrxla.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_9YCQz5Tklc6fFEVy-fF2fg_aVQHxqb0';

  let supabase = null;
  let ready = false;
  const state = { session: null, profile: null };
  const listeners = [];

  function notify(){
    listeners.forEach(fn=>{ try{ fn(state); }catch(e){ console.error(e); } });
  }

  async function loadProfile(){
    if(!state.session){ state.profile = null; return null; }
    const { data, error } = await supabase
      .from('profiles').select('*').eq('id', state.session.user.id).maybeSingle();
    if(error){ console.warn('[DaniszAccount] profile load failed', error); return null; }
    state.profile = data;
    return data;
  }

  async function init(){
    if(supabase) return;
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data } = await supabase.auth.getSession();
    state.session = data.session;
    if(state.session) await loadProfile();
    ready = true;
    notify();
    supabase.auth.onAuthStateChange(async (_event, session)=>{
      state.session = session;
      await loadProfile();
      notify();
    });
  }

  // { ok:true } ou { error: 'length'|'emailTaken'|'weakPassword'|'invalidEmail'|
  //                          'confirmEmail'|'pseudoTaken'|'unknown' }
  async function signUp(pseudo, email, password){
    pseudo = (pseudo || '').trim();
    if(pseudo.length < 3 || pseudo.length > 20) return { error: 'length' };
    await init();
    const { data, error } = await supabase.auth.signUp({ email, password });
    if(error){
      if(error.code === 'weak_password') return { error: 'weakPassword' };
      if(error.code === 'user_already_exists' || error.code === 'email_exists') return { error: 'emailTaken' };
      if(error.code === 'validation_failed' || error.code === 'email_address_invalid') return { error: 'invalidEmail' };
      console.warn('[DaniszAccount] sign-up failed', error);
      return { error: 'unknown' };
    }
    // Supabase renvoie un succes "vide" (identities:[]) pour une adresse deja
    // enregistree quand la confirmation email est activee, pour ne pas
    // reveler quels emails existent deja -- on le traduit quand meme en
    // erreur lisible plutot que de laisser croire qu'un compte a ete cree.
    if(data.user && Array.isArray(data.user.identities) && data.user.identities.length===0){
      return { error: 'emailTaken' };
    }
    if(!data.session){
      // Confirmation email activee cote dashboard : pas de session tant que
      // le lien du mail n'est pas clique, donc pas encore de auth.uid()
      // pour creer la ligne profiles. Le pseudo sera demande de nouveau a la
      // premiere connexion confirmee.
      return { error: 'confirmEmail' };
    }
    state.session = data.session;
    const { error: profileError } = await supabase.from('profiles').insert({ id: state.session.user.id, pseudo });
    if(profileError){
      if(profileError.code === '23505') return { error: 'pseudoTaken' };
      console.warn('[DaniszAccount] profile creation failed', profileError);
      return { error: 'unknown' };
    }
    await loadProfile();
    notify();
    return { ok: true };
  }

  // { ok:true } ou { error: 'invalidCredentials'|'unknown' }
  async function signIn(email, password){
    await init();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if(error){
      if(error.code === 'invalid_credentials') return { error: 'invalidCredentials' };
      console.warn('[DaniszAccount] sign-in failed', error);
      return { error: 'unknown' };
    }
    state.session = data.session;
    // Compte cree avant l'ajout du pseudo, ou profil jamais finalise apres
    // une confirmation email : redemande un pseudo plutot que de rester
    // bloque en "connecte" sans profil exploitable.
    const profile = await loadProfile();
    notify();
    if(!profile) return { error: 'needsPseudo' };
    return { ok: true };
  }

  // Utilise apres signIn() si needsPseudo, ou pour finir une inscription
  // apres confirmation email : pas besoin de mdp, la session est deja active.
  async function setPseudo(pseudo){
    pseudo = (pseudo || '').trim();
    if(pseudo.length < 3 || pseudo.length > 20) return { error: 'length' };
    if(!state.session) return { error: 'unknown' };
    const { error } = await supabase.from('profiles').insert({ id: state.session.user.id, pseudo });
    if(error){
      if(error.code === '23505') return { error: 'pseudoTaken' };
      console.warn('[DaniszAccount] profile creation failed', error);
      return { error: 'unknown' };
    }
    await loadProfile();
    notify();
    return { ok: true };
  }

  async function signOut(){
    if(!supabase) return;
    await supabase.auth.signOut();
    state.session = null;
    state.profile = null;
    notify();
  }

  // Suppression definitive du compte (droit a l'effacement RGPD) : appelle
  // une fonction serveur qui supprime la ligne auth.users -- profiles/
  // matches/lobbies suivent automatiquement via leurs FK "on delete cascade"
  // (voir delete_user() dans supabase/schema.sql), un seul point d'entree
  // suffit. { ok:true } ou { error: 'unknown' }.
  async function deleteAccount(){
    if(!supabase || !state.session) return { error: 'unknown' };
    const { error } = await supabase.rpc('delete_user');
    if(error){ console.warn('[DaniszAccount] delete account failed', error); return { error: 'unknown' }; }
    state.session = null;
    state.profile = null;
    notify();
    return { ok: true };
  }

  // No-op silencieux si aucun profil (mode invite) : le mode offline ne doit
  // jamais dependre de ca pour fonctionner.
  async function reportAiMatch(mode, won, turns){
    if(!supabase || !state.session || !state.profile) return;
    const { error } = await supabase.rpc('record_ai_match', { p_mode: mode, p_won: won, p_turns: turns });
    if(error){ console.warn('[DaniszAccount] report match failed', error); return; }
    state.profile.parties_jouees += 1;
    if(won) state.profile.victoires += 1;
    // 3 dans pour une victoire (offline), 1 pour une defaite -- DOIT rester
    // en phase avec le meme bareme cote serveur (record_ai_match dans
    // supabase/schema.sql, seul habilite a vraiment crediter le compte) et
    // avec dansEarned() dans index.html (meme calcul, pour le toast affiche
    // avant meme que cette reponse serveur revienne).
    state.profile.currency = (state.profile.currency || 0) + (won ? 3 : 1);
    notify();
  }

  // Abandon d'une partie offline : une defaite, sans dan (record_ai_forfeit dans
  // supabase/schema.sql). Tant que ce code n'est pas en base, la defaite est
  // enregistree comme une defaite normale.
  async function reportAiForfeit(mode, turns){
    if(!supabase || !state.session || !state.profile) return;
    const { error } = await supabase.rpc('record_ai_forfeit', { p_mode: mode, p_turns: turns });
    if(error && error.code === 'PGRST202') return reportAiMatch(mode, false, turns);
    if(error){ console.warn('[DaniszAccount] report forfeit failed', error); return; }
    state.profile.parties_jouees += 1;
    notify();
  }

  // Recharge le profil (elo notamment) depuis le serveur -- utilise apres
  // report_online_match() pour que l'elo affiche reflete immediatement le
  // changement, sans attendre le prochain evenement onAuthStateChange.
  async function refreshProfile(){
    await loadProfile();
    notify();
  }

  // Achete une banniere (voir BANNER_CATALOG dans index.html pour les
  // emojis/couleurs cote affichage -- le prix, lui, est verifie cote
  // serveur, jamais fourni par le client, voir purchase_banner() dans
  // schema.sql). { ok:true, currency, ownedBanners } ou { error }.
  async function purchaseBanner(bannerId){
    if(!state.session) return { error: 'notLoggedIn' };
    await init();
    const { data, error } = await supabase.rpc('purchase_banner', { p_banner_id: bannerId });
    if(error){
      const key = error.message === 'already_owned' ? 'alreadyOwned'
        : error.message === 'not_enough_currency' ? 'notEnoughCurrency'
        : error.message === 'condition_not_met' ? 'conditionNotMet'
        : 'unknown';
      return { error: key };
    }
    const row = data[0];
    state.profile.currency = row.new_currency;
    state.profile.owned_banners = row.owned_banners;
    notify();
    return { ok: true, currency: row.new_currency, ownedBanners: row.owned_banners };
  }

  // Equipe (ou retire, bannerId=null) une banniere deja possedee.
  async function equipBanner(bannerId){
    if(!state.session) return { error: 'notLoggedIn' };
    await init();
    const { error } = await supabase.rpc('equip_banner', { p_banner_id: bannerId });
    if(error) return { error: 'unknown' };
    state.profile.equipped_banner = bannerId;
    notify();
    return { ok: true };
  }

  // Meme principe que purchaseBanner/equipBanner ci-dessus, pour les jeux de
  // cartes (voir CARD_DECK_CATALOG dans index.html + purchase_card_deck/
  // equip_card_deck dans schema.sql -- prix toujours verifie cote serveur).
  async function purchaseCardDeck(deckId){
    if(!state.session) return { error: 'notLoggedIn' };
    await init();
    const { data, error } = await supabase.rpc('purchase_card_deck', { p_deck_id: deckId });
    if(error){
      const key = error.message === 'already_owned' ? 'alreadyOwned'
        : error.message === 'not_enough_currency' ? 'notEnoughCurrency'
        : 'unknown';
      return { error: key };
    }
    const row = data[0];
    state.profile.currency = row.new_currency;
    state.profile.owned_card_decks = row.owned_card_decks;
    notify();
    return { ok: true, currency: row.new_currency, ownedCardDecks: row.owned_card_decks };
  }

  async function equipCardDeck(deckId){
    if(!state.session) return { error: 'notLoggedIn' };
    await init();
    const { error } = await supabase.rpc('equip_card_deck', { p_deck_id: deckId });
    if(error) return { error: 'unknown' };
    state.profile.equipped_card_deck = deckId;
    notify();
    return { ok: true };
  }

  // Meme principe que purchaseBanner/equipBanner ci-dessus, pour les lieux
  // autour de la table (voir BACKGROUND_CATALOG dans index.html +
  // purchase_background/equip_background dans schema.sql -- prix toujours verifie cote serveur).
  async function purchaseBackground(backgroundId){
    if(!state.session) return { error: 'notLoggedIn' };
    await init();
    const { data, error } = await supabase.rpc('purchase_background', { p_background_id: backgroundId });
    if(error){
      const key = error.message === 'already_owned' ? 'alreadyOwned'
        : error.message === 'not_enough_currency' ? 'notEnoughCurrency'
        : 'unknown';
      return { error: key };
    }
    const row = data[0];
    state.profile.currency = row.new_currency;
    state.profile.owned_backgrounds = row.owned_backgrounds;
    notify();
    return { ok: true, currency: row.new_currency, ownedBackgrounds: row.owned_backgrounds };
  }

  async function equipBackground(backgroundId){
    if(!state.session) return { error: 'notLoggedIn' };
    await init();
    const { error } = await supabase.rpc('equip_background', { p_background_id: backgroundId });
    if(error) return { error: 'unknown' };
    state.profile.equipped_background = backgroundId;
    notify();
    return { ok: true };
  }

  // Debut des classements par tours. Remis a zero par Damian le 2027-01-02 :
  // avant, KK3K coupait la pile et certains scores en profitaient. Les parties
  // d'avant restent en base, elles ne comptent juste plus. Meme date que dans
  // ranked_turns_leaderboard() et player_has_gold_medal() : changer les trois.
  const SEASON_START = '2027-01-02T02:05:00Z';

  // Meilleurs scores (nombre de tours minimum, parties gagnees uniquement)
  // du joueur CONNECTE, un par difficulte -- affiche dans son panneau
  // "Your top scores". Une seule requete (toutes ses victoires), reduite
  // cote client plutot que 4 requetes separees (une par difficulte) : le
  // volume par joueur reste largement gerable pour un jeu solo/amis.
  async function fetchMyTopScores(){
    if(!state.session) return {};
    await init();
    const { data, error } = await supabase
      .from('matches')
      .select('mode, tours')
      .eq('joueur1', state.session.user.id)
      .eq('joueur1_gagne', true)
      .gte('created_at', SEASON_START);
    if(error){ console.warn('[DaniszAccount] top scores fetch failed', error); return {}; }
    const best = {};
    for(const row of data){
      if(best[row.mode]===undefined || row.tours < best[row.mode]) best[row.mode] = row.tours;
    }
    return best;
  }

  // Classement par nombre de tours pour un mode/difficulte precis (parties
  // gagnees uniquement) : ecran de confirmation avant de lancer une partie.
  // profiles(pseudo) tire parti de la FK matches.joueur1 -> profiles.id,
  // que PostgREST embarque automatiquement -- pas besoin d'une 2e requete.
  // Un seul (le meilleur) score par joueur : sinon un joueur tres actif
  // peut a lui seul occuper tout le top 10, ce qui decourage plutot
  // qu'autre chose quiconque decouvre le mode. On recupere un pool plus
  // large que necessaire (200) puisque dedupliquer reduit le compte, puis
  // on ne garde que la premiere occurrence de chaque joueur -- comme le tri
  // est par tours croissant, la premiere occurrence EST son meilleur score.
  async function fetchModeLeaderboard(mode, limit){
    await init();
    const max = limit || 10;
    const { data, error } = await supabase
      .from('matches')
      .select('joueur1, tours, profiles(pseudo)')
      .eq('mode', mode)
      .eq('joueur1_gagne', true)
      .gte('created_at', SEASON_START)
      .order('tours', { ascending: true })
      .limit(200);
    if(error){ console.warn('[DaniszAccount] mode leaderboard fetch failed', error); return []; }
    const seen = new Set();
    const rows = [];
    for(const row of data){
      if(seen.has(row.joueur1)) continue;
      seen.add(row.joueur1);
      rows.push({ pseudo: row.profiles ? row.profiles.pseudo : '?', tours: row.tours });
      // Pas de coupe a `max` ici : une egalite pile a la limite doit encore
      // pouvoir etre detectee plus bas pour etendre le groupe ex-aequo.
      // Marge large (max+20) pour ne jamais couper un gros peloton ex-aequo
      // avant meme d'avoir pu le voir, sans pour autant re-parcourir les
      // 200 lignes brutes a chaque fois.
      if(rows.length >= max+20) break;
    }
    // Classement "dense" (1223, pas 1224) : deux scores identiques
    // partagent le meme rang, mais le rang suivant est juste +1, jamais
    // saute. Deux ex-aequo en 1er (or) laissent bien l'argent et le bronze
    // disponibles pour les deux scores suivants -- un classement "1224"
    // classique (qui saute le rang 2 dans ce cas) ferait perdre l'argent au
    // 2e groupe simplement parce que le 1er comptait deux personnes, ce qui
    // n'est pas ce qu'on veut pour l'attribution des medailles.
    rows.forEach((row, i) => {
      row.rank = (i>0 && row.tours===rows[i-1].tours) ? rows[i-1].rank : (i>0 ? rows[i-1].rank+1 : 1);
    });
    // Coupe a `max` lignes affichees, mais jamais au milieu d'une egalite :
    // si le rang au niveau de la limite se prolonge au-dela, on inclut tout
    // le groupe ex-aequo plutot que d'en exclure arbitrairement une partie
    // (sinon deux joueurs a egalite pourraient se voir attribuer des
    // medailles differentes selon un simple hasard d'ordre de requete).
    let cutoff = Math.min(max, rows.length);
    while(cutoff < rows.length && rows[cutoff].rank === rows[cutoff-1].rank) cutoff++;
    return rows.slice(0, cutoff);
  }

  // Le "low score" d'un mode, pour rire : la victoire la plus laborieuse (le
  // plus de tours). A egalite, le premier a l'avoir fait garde la place.
  async function fetchLowScore(mode){
    await init();
    const { data, error } = await supabase
      .from('matches')
      .select('tours, profiles(pseudo)')
      .eq('mode', mode)
      .eq('joueur1_gagne', true)
      .gte('created_at', SEASON_START)
      .order('tours', { ascending: false })
      .order('created_at', { ascending: true })
      .limit(1);
    if(error){ console.warn('[DaniszAccount] low score fetch failed', error); return null; }
    const row = data && data[0];
    return row ? { pseudo: row.profiles ? row.profiles.pseudo : '?', tours: row.tours } : null;
  }

  // Classement du 1v1 classe, par Elo. Tout le monde commence a 1000 : un
  // joueur a 1000 pile n'a (sauf hasard) jamais joue en classe, donc on ne
  // l'affiche pas. Meme classement "dense" que fetchModeLeaderboard.
  async function fetchRankedLeaderboard(limit){
    await init();
    const { data, error } = await supabase
      .from('profiles')
      .select('pseudo, elo, equipped_banner')
      .neq('elo', 1000)
      .order('elo', { ascending: false })
      .order('pseudo', { ascending: true })
      .limit(limit || 10);
    if(error){ console.warn('[DaniszAccount] ranked leaderboard fetch failed', error); return []; }
    const rows = [];
    for(const row of data){
      const last = rows[rows.length-1];
      rows.push({ pseudo: row.pseudo, elo: row.elo, banner: row.equipped_banner, rank: !last ? 1 : (last.elo === row.elo ? last.rank : last.rank+1) });
    }
    return rows;
  }

  // Classement par tours du 1v1 classe : { rows, low }, memes regles que les
  // classements par difficulte. null tant que la fonction SQL
  // ranked_turns_leaderboard (schema_online.sql) n'est pas installee.
  async function fetchRankedTurns(limit){
    await init();
    const { data, error } = await supabase.rpc('ranked_turns_leaderboard');
    if(error){ console.warn('[DaniszAccount] ranked turns fetch failed', error); return null; }
    const rows = [];
    let low = null;
    for(const row of data || []){
      const last = rows[rows.length-1];
      const rank = !last ? 1 : (last.tours === row.best ? last.rank : last.rank+1);
      if(!low || row.worst > low.tours) low = { pseudo: row.pseudo, tours: row.worst };
      if(rows.length < (limit || 10) || rank === last.rank) rows.push({ pseudo: row.pseudo, tours: row.best, rank });
    }
    return { rows, low };
  }

  // Medailles du joueur CONNECTE sur les 4 classements par difficulte
  // (podium = top 3, un classement par mode) -- affiche dans son panneau
  // "Tes meilleurs scores". Reutilise fetchModeLeaderboard(mode, 3) tel
  // quel (deja deduplique un score par joueur) plutot que d'ecrire une
  // requete dediee : identification par PSEUDO (unique en base, voir
  // profiles.pseudo unique dans schema.sql) puisque fetchModeLeaderboard
  // ne renvoie pas d'id joueur.
  async function fetchMyMedals(){
    if(!state.session || !state.profile) return { gold: 0, silver: 0, bronze: 0, byMode: {} };
    const modes = ['easy', 'normal', 'hard', 'nightmare'];
    const lists = await Promise.all(modes.map(m => fetchModeLeaderboard(m, 3)));
    const byMode = {};
    let gold = 0, silver = 0, bronze = 0;
    modes.forEach((mode, i) => {
      const row = lists[i].find(row => row.pseudo === state.profile.pseudo);
      const rank = row ? row.rank : null;
      if(rank === 1){ byMode[mode] = 'gold'; gold++; }
      else if(rank === 2){ byMode[mode] = 'silver'; silver++; }
      else if(rank === 3){ byMode[mode] = 'bronze'; bronze++; }
    });
    return { gold, silver, bronze, byMode };
  }

  // Historique des 5 dernieres parties 1v1 en ligne du joueur CONNECTE :
  // adversaire, tours, resultat, elo apres la partie, delta d'elo gagne/
  // perdu -- affiche dans l'onglet "Historique" du panneau profil. winner
  // et loser sont deux FK distinctes vers profiles ; PostgREST a besoin du
  // nom exact de la contrainte pour savoir laquelle utiliser a chaque
  // embedding (nommage par defaut Postgres : <table>_<colonne>_fkey, voir
  // schema_online.sql -- aucun nom explicite donne aux contraintes, donc
  // c'est ce nommage automatique qui s'applique).
  async function fetchMyOnlineHistory(){
    if(!state.session) return [];
    await init();
    const myId = state.session.user.id;
    const { data, error } = await supabase
      .from('online_matches')
      .select('winner, loser, winner_elo_after, loser_elo_after, winner_elo_before, loser_elo_before, tours, created_at, ranked, winner_profile:profiles!online_matches_winner_fkey(pseudo), loser_profile:profiles!online_matches_loser_fkey(pseudo)')
      .or(`winner.eq.${myId},loser.eq.${myId}`)
      .order('created_at', { ascending: false })
      .limit(5);
    if(error){ console.warn('[DaniszAccount] online history fetch failed', error); return []; }
    return data.map(row => {
      const won = row.winner === myId;
      const opponentPseudo = won
        ? (row.loser_profile ? row.loser_profile.pseudo : '?')
        : (row.winner_profile ? row.winner_profile.pseudo : '?');
      const myEloAfter = won ? row.winner_elo_after : row.loser_elo_after;
      const eloDelta = won
        ? (row.winner_elo_after - row.winner_elo_before)
        : (row.loser_elo_after - row.loser_elo_before);
      return { opponentPseudo, tours: row.tours, won, myEloAfter, eloDelta, ranked: row.ranked, createdAt: row.created_at };
    });
  }

  function hasAccount(){ return !!(state.session && state.profile); }
  function getState(){ return state; }
  function onChange(fn){ listeners.push(fn); if(ready) fn(state); }

  // Expose le client Supabase deja initialise (session/auth partagee) a
  // d'autres modules (js/online.js) : create un 2e client independant
  // desynchroniserait l'etat d'auth entre les deux (localStorage partage
  // mais etat memoire separe).
  async function getClient(){ await init(); return supabase; }

  window.DaniszAccount = { signUp, signIn, signOut, deleteAccount, setPseudo, reportAiMatch, reportAiForfeit, refreshProfile, purchaseBanner, equipBanner, purchaseCardDeck, equipCardDeck, purchaseBackground, equipBackground, fetchMyTopScores, fetchRankedLeaderboard, fetchRankedTurns, fetchLowScore, fetchModeLeaderboard, fetchMyOnlineHistory, fetchMyMedals, hasAccount, getState, onChange, getClient };
  init().catch(e=>console.error('[DaniszAccount] init failed', e));
})();
