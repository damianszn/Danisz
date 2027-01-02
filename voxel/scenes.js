// The screens around the table. They follow the live game's screens, and use its texts, accounts and online play.
{
// The old title font had no accents, so some French and Polish texts were written without them. The block letters have them.
Object.assign(I18N.fr,{turnYou:'À TOI DE JOUER',statusWin:'TU AS GAGNÉ !',statusLose:"L'ADVERSAIRE A GAGNÉ.",statusChooseFaceUp:'CHOISIS UNE CARTE À RÉCUPÉRER AVEC LE TAS',defeat:'DÉFAITE',diffTitle:'Choisis la difficulté',confirmRulesTitle:'Règles',onlineCreateBtn:'Créer un code',rulesBtn:'Règles du jeu'});
Object.assign(I18N.pl,{statusWin:'WYGRAŁEŚ!',statusLose:'PRZECIWNIK WYGRAŁ.',statusChooseFaceUp:'WYBIERZ KARTĘ DO ZATRZYMANIA ZE STOSU',btnTake:'Weź',btnBackToMode:'Wróć',victory:'ZWYCIĘSTWO',defeat:'PORAŻKA',diffTitle:'Wybierz poziom trudności',diffEasy:'Łatwy',onlineCreateBtn:'Utwórz kod'});
const screen=document.createElement('main');screen.id='screen';document.body.appendChild(screen);
const acc=()=>window.DaniszAccount,prof=()=>acc()?acc().getState().profile:null,clickers=new Map();
// Builds the screen from text. It is only replaced when something changed, so a press is never lost to a redraw.
let shown='';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
function btn(id,label,fn,o={}){clickers.set(id,fn);return`<button type="button" class="vx ${o.cls||''}" data-go="${id}" ${o.off?'disabled':''} ${o.aria?`aria-label="${esc(o.aria)}"`:''}>${esc(label)}${o.sub?`<small>${esc(o.sub)}</small>`:''}</button>`}
const back=fn=>btn('back','←',fn,{cls:'back blue',aria:t('btnBackToMode')});
function put(html,shade){
  document.documentElement.lang=lang;screen.className='';Table.gloom(shade?.45:0);if(html===shown)return;shown=html;
  const f=document.activeElement?.dataset?.go;screen.innerHTML=html;if(f)screen.querySelector(`[data-go="${f}"]`)?.focus();Blocks.stir();dock();setTimeout(dock);
}
// A phone shows one part of a screen at a time, behind tabs, so that nothing has to scroll. All parts share one place: the panel never changes size.
const small=matchMedia('(max-width:600px),(max-height:480px)'),phone=()=>small.matches,at={};
function parts(key,list,buttons,cls=''){
  const cur=list.some(p=>p[0]===at[key])?at[key]:list[0][0];
  return`<div class="ph ${cls}"><div class="tabs" role="tablist">${list.map(([id,label])=>{clickers.set('tab-'+id,()=>{at[key]=id;game.scene.again()});return`<button type="button" role="tab" class="tab" data-go="tab-${id}" aria-selected="${id===cur}">${esc(label)}</button>`}).join('')}</div>
    <section class="block panes">${list.map(([id,,html])=>`<div class="pane${id===cur?'':' off'}">${html}</div>`).join('')}</section><div class="acts">${buttons}</div></div>`;
}
// The code field is a page element of its own, so that typing survives a redraw. On the ranked screen it lies over its place in the panel.
function dock(){
  const p=document.getElementById('online-join-panel'),s=screen.querySelector('.slot'),off=!!(s&&s.closest('.off'));p.classList.toggle('docked',!!s);p.classList.toggle('away',off);if(!s){p.style.cssText='';return}
  const r=s.getBoundingClientRect();p.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px`;
}
addEventListener('resize',()=>requestAnimationFrame(dock));screen.addEventListener('scroll',dock,true);document.fonts&&document.fonts.ready.then(dock);
screen.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b||b.disabled)return;const fn=clickers.get(b.dataset.go);if(fn){sfxClick();fn()}});

const LABEL={easy:'diffEasy',normal:'diffNormal',hard:'diffHard',nightmare:'diffNightmare'},S={};
S.menu={
  create(){this.render()},
  render(){
    const go=(k,d)=>()=>game.scene.start(k,d),open=Resume.pending(),on=k=>open===k?{sub:t('resumeSub'),cls:'main'}:{};
    put(`<div id="logo" role="heading" aria-level="1" aria-label="Danisz"></div><div class="grid six${phone()?' few':''}">
      ${btn('ai',t('menuVsAI'),go('difficulty'),on('ai'))}${btn('ranked',t('menuRanked'),go('online-lobby',{ranked:true}))}
      ${btn('online',t('menuOnline'),go('online-lobby',{ranked:false}),on('online'))}${phone()?'':btn('ffa',t('menuFFA'),null,{off:true,sub:t('comingSoon')})}
      ${btn('rules',t('rulesBtn'),go('rules'),{cls:'blue'})}${btn('tuto',t('tutorialBtn'),go('main',{learn:true}),{cls:'blue'})}</div>
      <div class="foot"><button type="button" data-go="priv">Hugin Corp™</button><span>${esc(t('lastUpdateLabel'))} ${LAST_UPDATE}</span></div>`);
    clickers.set('priv',()=>window.__openPrivacyPolicy&&window.__openPrivacyPolicy());
    Table.logo();const r=document.getElementById('logo').getBoundingClientRect();
    if(window.__setAccountHintAvail)window.__setAccountHintAvail(r.right,screen.clientWidth);if(window.__setShopBubblePos)window.__setShopBubblePos(r.left,screen.clientWidth);
  }
};
// The rules on one page, in as few words as possible. The tutorial shows the rest on the table.
S.rules={
  create(){this.render()},
  render(){
    const img=r=>`<img src="voxel/cards/${RANK_TO_FILE[r]}" alt="${r}">`,same=(l,ok)=>`<span>${[...l].map(img).join('')}<b class="${ok?'':'no'}">${ok?'✓':'✗'}</b></span>`;
    const play=`<p class="goal">${esc(t('rulesGoal'))}</p><ul>${t('rulesPlay').split('\n').map(l=>`<li>${esc(l)}</li>`).join('')}</ul><div class="same">${same('KKK3',1)}${same('KK3K',0)}</div><p>${esc(t('rulesCut'))}</p>`,
      powers=`<div class="powers">${['2','3','10','A','7','8'].map(r=>`<div>${img(r)}<span>${esc(t('tutorialBubble'+r))}</span></div>`).join('')}</div><small>${esc(t('rulesJokers'))}</small>`;
    if(phone())return put(back(()=>game.scene.start('menu'))+`<h1 data-vt="ice">${esc(t('rulesBtn'))}</h1>`+parts('rules',[['play',t('btnPlay'),play],['powers',t('rulesPowers'),powers]],'','rules'),true);
    put(back(()=>game.scene.start('menu'))+`<h1 data-vt="ice">${esc(t('rulesBtn'))}</h1><div class="setup rules"><section class="block"><p class="goal">${esc(t('rulesGoal'))}</p>
      <ul>${t('rulesPlay').split('\n').map(l=>`<li>${esc(l)}</li>`).join('')}</ul><div class="same">${same('KKK3',1)}${same('KK3K',0)}</div><p>${esc(t('rulesCut'))}</p></section>
      <div class="side"><section class="block"><h2>${esc(t('rulesPowers'))}</h2><div class="powers">${['2','3','10','A','7','8'].map(r=>`<div>${img(r)}<span>${esc(t('tutorialBubble'+r))}</span></div>`).join('')}</div><small>${esc(t('rulesJokers'))}</small></section>
      ${btn('tuto',t('tutorialBtn'),()=>game.scene.start('main',{learn:true}),{cls:'main'})}</div></div>`,true)}
};
S.difficulty={
  create(){this.render()},
  render(){put(back(()=>game.scene.start('menu'))+`<h1 data-vt="ice">${esc(t('diffTitle'))}</h1><div class="grid">${Object.entries(LABEL).map(([k,l])=>btn(k,t(l),()=>{difficulty=k;game.scene.start('confirm')},{sub:t(l+'Sub')})).join('')}</div>`)}
};
// Players by their quickest win, in turns; the slowest win of all closes the list.
function turns(rows,slow){
    const me=prof();
    const low=slow&&slow.tours>rows[0].tours?slow:null; // the longest win of all, just for fun
    const groups=[];for(const r of rows){const l=groups[groups.length-1];if(l&&l.rank===r.rank)l.names.push(r.pseudo);else groups.push({rank:r.rank,tours:r.tours,names:[r.pseudo]})}
    if(phone())groups.splice(0,groups.length,...groups.filter((g,i)=>i<5||me&&g.names.includes(me.pseudo)));
    return`<div class="scroll"><table class="ranks"><tr><th></th><th>${esc(t('leaderboardColPseudo'))}</th><th>${esc(t('leaderboardColTurns'))}</th></tr>${groups.map(g=>`<tr${me&&g.names.includes(me.pseudo)?' class="me"':''}><td>${['🥇','🥈','🥉'][g.rank-1]||esc(g.rank)}</td><td>${esc(g.names.join(` ${t('leaderboardTieJoiner')} `))}</td><td>${esc(g.tours)}</td></tr>`).join('')}${low?`<tr class="low"><td>🐌</td><td><small>${esc(t('leaderboardLow'))}</small>${esc(low.pseudo)}</td><td>${esc(low.tours)}</td></tr>`:''}</table></div>`;
}
S.confirm={
  create(){
    this.rows=acc()?null:[];this.low=null;this.render();const d=difficulty;
    if(acc())acc().fetchModeLeaderboard(d,10).catch(()=>[]).then(rows=>{if(d!==difficulty||!this.scene.isActive())return;this.rows=rows||[];this.render()});
    if(acc()&&acc().fetchLowScore)acc().fetchLowScore(d).catch(()=>null).then(low=>{if(d!==difficulty||!this.scene.isActive())return;this.low=low;this.render()});
  },
  board(){
    if(!this.rows)return`<p>${esc(t('leaderboardLoading'))}</p>`;if(!this.rows.length)return`<p>${esc(t('leaderboardEmpty'))}</p>`;
    return turns(this.rows,this.low)
      +(acc()&&acc().hasAccount()?'':`<p style="margin-top:12px;text-align:center;color:#aebbe6">${esc(t('leaderboardGuestMsg'))}</p>`);
  },
  render(){
    const rules=`<ul>${t(LABEL[difficulty]+'Rules').split('\n').map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`,deal=btn('deal',t('confirmDealBtn'),()=>game.scene.start('main'),{cls:'main'});
    if(phone())return put(back(()=>game.scene.start('difficulty'))+`<h1 data-vt="ice">${esc(t(LABEL[difficulty]))}</h1>`+parts('confirm',[['rules',t('confirmRulesTitle'),rules],['board',t('confirmLeaderboardTitle'),this.board()]],deal),true);
    put(back(()=>game.scene.start('difficulty'))+`<h1 data-vt="ice">${esc(t(LABEL[difficulty]))}</h1><div class="setup"><section class="block"><h2>🏆 ${esc(t('confirmLeaderboardTitle'))}</h2>${this.board()}</section>
    <div class="side"><section class="block"><h2>${esc(t('confirmRulesTitle'))}</h2>${rules}</section>${deal}</div></div>`,true)}
};
S['online-lobby']={
  create(data){
    Object.assign(this,{ranked:!!(data&&data.ranked),mode:'choice',error:'',lobbyId:null,code:null,online:null,waiting:null,rows:null,turns:undefined});
    if(this.ranked&&acc()&&acc().fetchRankedLeaderboard)acc().fetchRankedLeaderboard(10).catch(()=>[]).then(rows=>{if(!this.scene.isActive())return;this.rows=rows||[];this.render()});
    if(this.ranked&&acc()&&acc().fetchRankedTurns)acc().fetchRankedTurns(10).catch(()=>null).then(d=>{if(!this.scene.isActive())return;this.turns=d;this.render()});else this.turns=null;
    window.__onlineLobbyModeChange&&window.__onlineLobbyModeChange(acc()&&acc().hasAccount()?'choice':null);
    if(window.DaniszOnline){
      DaniszOnline.joinPresence(n=>{this.online=n;if(this.scene.isActive())this.render()});
      const ask=()=>DaniszOnline.getQueueCount(this.ranked).then(n=>{if(!this.scene.isActive())return;this.waiting=n;this.render()});
      ask();this.timer=setInterval(ask,3000);
    }
    this.render();
  },
  shutdown(){clearInterval(this.timer);if(window.DaniszOnline){DaniszOnline.stopWatching();DaniszOnline.leavePresence()}window.__onlineLobbyModeChange&&window.__onlineLobbyModeChange(null)},
  setMode(m){this.mode=m;window.__onlineLobbyModeChange&&window.__onlineLobbyModeChange(m);this.render()},
  matched(role){
    this.setMode('matched');const info=DaniszOnline.getOpponentInfo(this.lobbyId).catch(()=>null);
    this.time.delayedCall(900,async()=>{
      const o=await info,me=prof();if(!this.scene.isActive()||this.mode!=='matched')return;
      window.__vsIntroData={lobbyId:this.lobbyId,role,ranked:this.ranked,me:me?{pseudo:me.pseudo,elo:me.elo,banner:me.equipped_banner,cardDeck:me.equipped_card_deck}:null,
        opponent:o?{pseudo:o.pseudo,elo:o.elo,banner:o.equippedBanner,cardDeck:o.equippedCardDeck}:null};
      game.scene.start('vs-intro');
    });
  },
  watch(id){DaniszOnline.watchLobby(id,row=>{if(row.status==='active'&&this.scene.isActive()&&this.mode!=='matched')this.matched('host')})},
  open(call,then){
    if(!window.DaniszOnline)return;this.error='';this.setMode('searching');
    call().then(r=>{if(!this.scene.isActive())return;if(r.error){this.error=t('accountErrorUnknown');this.setMode('choice');return}this.lobbyId=r.lobbyId;then(r)});
  },
  queue(){this.open(()=>DaniszOnline.joinRandomQueue(this.ranked),r=>r.matched?this.matched('guest'):this.watch(r.lobbyId))},
  invite(){this.open(()=>DaniszOnline.createInviteLobby(this.ranked),r=>{this.code=r.code;this.setMode('waiting-invite');this.watch(r.lobbyId)})},
  stop(){if(window.DaniszOnline){DaniszOnline.leaveQueue();DaniszOnline.stopWatching()}},
  cancel(){this.stop();this.error='';this.setMode('choice')},
  joinInvite(code,errorEl){ // called by the code panel of the game
    if(!window.DaniszOnline)return;
    DaniszOnline.joinInviteLobby(code).then(r=>{if(!this.scene.isActive())return;
      if(r.error){if(errorEl)errorEl.textContent=t(r.error==='notFound'?'onlineErrorNotFound':r.error==='ownLobby'?'onlineErrorOwnLobby':'accountErrorUnknown');return}
      if(errorEl)errorEl.textContent='';this.lobbyId=r.lobbyId;this.ranked=r.ranked;this.matched('guest')});
  },
  board(){
    if(!this.ranked)return'';const me=prof(),rows=this.turns?this.turns.rows:this.turns===null?this.rows:null; // without the server's list of turns: the ranking by Elo
    const body=`${this.turns&&rows&&rows.length?turns(rows,this.turns.low):!rows?`<p>${esc(t('leaderboardLoading'))}</p>`:!rows.length?`<p>${esc(t('leaderboardEmpty'))}</p>`
      :`<div class="scroll"><table class="ranks"><tr><th></th><th>${esc(t('leaderboardColPseudo'))}</th><th>Elo</th></tr>${(phone()?rows.slice(0,5):rows).map(r=>{const e=eloTier(r.elo);return`<tr${me&&me.pseudo===r.pseudo?' class="me"':''}><td>${['🥇','🥈','🥉'][r.rank-1]||esc(r.rank)}</td><td>${esc(r.pseudo)}</td><td style="color:${e.color}">${e.emoji} ${esc(r.elo)}</td></tr>`}).join('')}</table></div>`}`;
    return phone()?body:`<section class="block"><h2>🏆 ${esc(t('confirmLeaderboardTitle'))}</h2>${body}</section>`},
  // the three best by Elo, each on a step with their name on their own banner
  podium(){const L=this.rows||[];return`<div class="podium">${[1,0,2].map(i=>{const p=L[i],e=p&&eloTier(p.elo);return`<div class="p${i+1}">${p?`<span data-wear="${esc(p.banner||'')}">${esc(p.pseudo)}</span>`:'<span>?</span>'}<b>${['🥇','🥈','🥉'][p?Math.min(p.rank,3)-1:i]}<small${p?` style="color:${e.color}"`:''}>${p?esc(p.elo):'-'}</small></b></div>`}).join('')}</div>`},
  render(){
    const top=back(()=>{this.stop();game.scene.start('menu')})+`<h1 data-vt="ice">${esc(t(this.ranked?'menuRanked':'onlineLobbyTitle'))}</h1>`;
    if(!(acc()&&acc().hasAccount()))return put(top+`<div class="block"><p>${esc(t('onlineNeedsAccountMsg'))}</p></div>`+(phone()?'':this.board()));
    let info='',body='';const me=prof();
    if(this.mode!=='matched'){
      if(this.online!==null&&this.waiting!==null)info+=`<p>${esc(t('onlineStatsLine',{online:this.online,queue:this.waiting}))}</p>`;
      if(this.ranked&&me){const e=eloTier(me.elo);info+=`<p style="color:${e.color}">${e.emoji} ${esc(t(e.key))} · ${esc(t('accountEloLabel',{elo:me.elo}))}</p>`}
    }
    const cancel=()=>btn('cancel',t('btnCancel'),()=>this.cancel(),{cls:'blue'});
    const fit=()=>{for(const e of screen.querySelectorAll('.podium [data-wear]')){Wares.wear(e,e.dataset.wear,undefined,true);const r=document.createRange();r.selectNodeContents(e);for(let n=22;n>10&&(e.style.fontSize=n+'px',r.getBoundingClientRect().width>e.clientWidth-5);n--);}};
    const live=this.online!==null&&this.waiting!==null?`<p class="live">${esc(t('onlineStatsLine',{online:this.online,queue:this.waiting}))}</p>`:'',err=this.error?`<p class="err">${esc(this.error)}</p>`:'';
    if(this.mode==='choice'&&phone()&&(me||!this.ranked)){
      const mine=me&&eloTier(me.elo),go=btn('queue',t('onlineQueueBtn'),()=>this.queue(),{cls:'main'})+btn('invite',t('onlineCreateBtn'),()=>this.invite());
      const play=`${this.ranked?`<div class="mine"><span>${mine.emoji} ${esc(t(mine.key))}</span><b style="color:${mine.color}">${esc(me.elo)}</b></div>`:''}${live}<div class="slot"></div>${err}`;
      if(!this.ranked)return put(top+`<div class="ph"><section class="block">${play}</section><div class="acts">${go}</div></div>`,true);
      put(top+parts('ranked',[['play',t('btnPlay'),play],['turns',t('leaderboardColTurns'),this.board()],['elo','Elo',this.podium()]],go),true);return fit()}
    if(this.mode==='choice'&&this.ranked&&me){ // laid out like the screen before a match against the AI
      const mine=eloTier(me.elo);
      put(top+`<div class="setup arena">${this.board()}<div class="side"><section class="block rank"><h2>${mine.emoji} ${esc(t(mine.key))}<b style="color:${mine.color}">${esc(me.elo)}</b></h2>
        ${this.podium()}
        ${this.online!==null&&this.waiting!==null?`<p class="live">${esc(t('onlineStatsLine',{online:this.online,queue:this.waiting}))}</p>`:''}<div class="slot"></div>${this.error?`<p class="err">${esc(this.error)}</p>`:''}</section>
        <div class="pair">${btn('invite',t('onlineCreateBtn'),()=>this.invite())}${btn('queue',t('onlineQueueBtn'),()=>this.queue(),{cls:'main'})}</div></div></div>`,true);fit();return}
    if(this.mode==='choice')body=`<div class="lobby">${btn('queue',t('onlineQueueBtn'),()=>this.queue(),{cls:'main'})}${btn('invite',t('onlineCreateBtn'),()=>this.invite())}</div>${this.error?`<p class="err">${esc(this.error)}</p>`:''}<div class="room"></div>`;
    else if(this.mode==='searching')body=`<p>${esc(t('onlineSearching'))}</p>${cancel()}`;
    else if(this.mode==='waiting-invite')body=`<div class="block" style="text-align:center"><p>${esc(t('onlineWaitingTitle'))}</p><p>${esc(t('onlineYourCode'))}</p><p class="code">${esc(this.code)}</p></div>${cancel()}`;
    else body=`<h1 data-vt="ice">${esc(t('onlineMatchedMsg'))}</h1>`;
    put(top+(phone()&&this.mode==='waiting-invite'?'':info)+body);
  }
};
S['vs-intro']={
  create(){this.d=window.__vsIntroData||{};window.__vsIntroData=null;this.render();
    this.time.delayedCall(1500,()=>{const d=this.d,o=d.opponent,m=d.me;
      window.__onlineMatch={lobbyId:d.lobbyId,role:d.role,ranked:d.ranked,opponentPseudo:o?o.pseudo:null,opponentElo:o&&o.elo!=null?o.elo:null,opponentBanner:o?o.banner:null,myBanner:m?m.banner:null,opponentCardDeck:o?o.cardDeck:null,myCardDeck:m?m.cardDeck:null};
      game.scene.start('main')})},
  side(p){
    const e=p&&p.elo!=null?eloTier(p.elo):null,b=p?getBanner(p.banner):null,c=e?e.color:'#fff',n=(p&&p.pseudo)||'???';
    return`<div class="who"><span data-wear="${b?b.id:''}" style="color:${c};${b&&isColorTooClose(c,b.color)?`-webkit-text-stroke:1px ${darkenColor(b.color)}`:''}">${esc(n)}</span>${e?`<i style="color:${c}">${e.emoji} ${esc(t(e.key))}</i>`:''}</div>`},
  render(){put(`<div class="versus">${this.side(this.d.me)}<b>VS</b>${this.side(this.d.opponent)}</div>`,true);for(const e of screen.querySelectorAll('[data-wear]'))Wares.wear(e,e.dataset.wear)}
};
S.main={
  create(d){put('');screen.hidden=true;const m=window.__onlineMatch;window.__onlineMatch=null;Table.enter(m||null,!m&&!!(d&&d.learn),d&&d.saved)},
  shutdown(){screen.hidden=false;Table.leave()},
  render(){Table.refresh()}
};

// A match that was left: go on with it, or hear how it ended.
S.resume={
  create(){this.text=t('resumeWait');this.done=false;this.render();this.work(turn)},
  say(key){this.text=t(key);this.done=true;this.render()},
  async work(at){
    const here=()=>turn===at;await Resume.account(Resume.anyOnline()?8000:4000);if(!here())return;
    const other=await Resume.elsewhere();if(!here())return;if(other&&Resume.pending())return this.say('otherTab');
    const r=Resume.online(),a=Resume.ai();
    if(r){
      if(r.ranked||r.won!=null){ // over, or given up by leaving
        const x=await Resume.finish({...r,won:!!r.won,forfeit:r.won==null||r.forfeit});
        if(r.won==null&&!x.error&&DaniszOnline.sendForfeit)DaniszOnline.joinGameChannel(r.lobbyId,{}).then(()=>DaniszOnline.sendForfeit(r.mid)).then(()=>{if(game.scene.isActive('resume')||game.scene.isActive('menu'))DaniszOnline.leaveGameChannel()}).catch(()=>{});
        if(!here())return;if(r.won==null&&!x.error)return this.say(x.iWon?'leftWon':'leftLost');return game.scene.start('menu');
      }
      const x=DaniszOnline.matchResult?await DaniszOnline.matchResult(r.mid).catch(()=>null):null;if(!here())return;
      if(x){Resume.clearOnline(r.mid);return this.say(x.iWon?'leftWon':'leftLost')}
      if(Date.now()-r.at<Resume.keep&&(r.role==='guest'||r.state)){window.__onlineMatch={...r.match,back:r.mid,tours:r.tours};return game.scene.start('main',{saved:r.state})}
      Resume.clearOnline(r.mid);
    }
    if(a){difficulty=a.difficulty;return game.scene.start('main',{saved:a.state})}
    game.scene.start('menu');
  },
  render(){put(`<div class="block" style="text-align:center"><p>${esc(this.text)}</p></div>${this.done?btn('ok',t('btnBackToMode'),()=>game.scene.start('menu'),{cls:'main'}):''}`)}
};

// Every effect on demand, to judge them without waiting for the right cards: open the page with #effects at the end.
S.effects={
  create(){screen.classList.add('low');this.render();Table.demo('A',1)},
  shutdown(){Table.leave()},
  render(){
    const war=n=>t('battle',{n,turn:''}).replace(/[\s:]+$/,''),fx=(id,label,...a)=>btn('fx'+id,label,()=>Table.demo(...a),{cls:id[0]==='w'?'main':'blue'});
    put(back(()=>{history.replaceState(null,'',location.pathname+location.search);game.scene.start('menu')})+`<div class="effects"><div>${[1,2,3,4,6].map(n=>fx('w'+n,war(n),n%2?'A':'3',n)).join('')}</div><div>${fx('2','2','2')}${fx('3','3','3')}${fx('7','7','7')}${fx('8','8','8')}${fx('10','10','10')}</div></div>`);screen.classList.add('low');
  }
};

/* The small part of Phaser's interface that the game's own panels talk to. */
let now=null,turn=0;
for(const[key,s]of Object.entries(S)){
  s.scene={isActive:()=>now===key,start:(k,d)=>game.scene.start(k,d)};
  s.time={delayedCall:(ms,fn)=>{const at=turn;setTimeout(()=>{if(at===turn)fn()},ms)}};
}
game={
  input:{enabled:true},
  scale:{resize(){Table.resize();if(now&&now!=='main')S[now].render()}},
  scene:{again(){if(now)S[now].render()},
    isActive:k=>now===k,getScene:k=>S[k],
    start(k,d){if((k==='difficulty'||k==='confirm'||k==='online-lobby'||k==='main'&&!window.__onlineMatch&&!(d&&(d.learn||d.saved)))&&Resume.pending())k='resume'; // first finish what is open
      const old=now;now=k;turn++;if(old&&S[old].shutdown)S[old].shutdown();shown='';if(k!=='menu')Table.noLogo();Blocks.fresh();
      if(window.__onSceneChange)window.__onSceneChange(k);S[k].create(d);screen.scrollTop=0;document.documentElement.lang=lang}
  }
};
// The panels are set up further down the page, so the first screen waits for them.
// A switch for the animations, next to the one for sound.
const MOTION={fr:'Animations',en:'Animations',nl:'Animaties',pl:'Animacje'};
function motionSwitch(){
  const b=document.createElement('button'),show=()=>{b.innerHTML=`<span class="sfx-icon">${Table.still?'⏸':'▶'}</span><span>${MOTION[lang]||MOTION.en}</span>`;b.setAttribute('aria-pressed',String(!Table.still))};
  b.id='motion-toggle-btn';b.type='button';document.getElementById('sfx-toggle-btn').after(b);b.onclick=()=>{Table.setStill(!Table.still);show()};
  const was=window.__applyLang;window.__applyLang=l=>{was(l);show()};show();
}
// And one for the music of the place.
const TUNE={fr:'Musique',en:'Music',nl:'Muziek',pl:'Muzyka'};
function musicSwitch(){
  const b=document.createElement('button'),show=()=>{b.innerHTML=`<span class="sfx-icon">${Music.off?'🔇':'♪'}</span><span>${TUNE[lang]||TUNE.en}</span>`;b.setAttribute('aria-pressed',String(!Music.off))};
  b.id='music-toggle-btn';b.type='button';document.getElementById('sfx-toggle-btn').after(b);b.onclick=()=>{Music.setOff(!Music.off);show()};
  const was=window.__applyLang;window.__applyLang=l=>{was(l);show()};show();
}
// The shop and the wardrobe on a phone: one shelf at a time.
function shelves(pre){
  const body=document.getElementById(pre+'-body'),keys=['banner','deck','bg'],heads=['banners','cards','bg'].map(k=>document.getElementById(`${pre}-section-${k}`)),bar=document.createElement('div');bar.className='tabs';body.before(bar);
  const all=[...body.children],groups=heads.map((h,i)=>{const a=all.indexOf(h),b=i<2?all.indexOf(heads[i+1]):all.length;return all.slice(a,b)});
  const show=n=>{groups.forEach((g,i)=>{g.forEach(e=>e.classList.toggle('off-tab',i!==n));bar.children[i].setAttribute('aria-selected',String(i===n))});body.parentElement.scrollTop=0};
  heads.forEach((h,i)=>{const b=document.createElement('button');b.type='button';b.className='tab';b.onclick=()=>{sfxClick();show(i)};bar.append(b);const name=()=>b.textContent=h.textContent;new MutationObserver(name).observe(h,{childList:true,characterData:true,subtree:true});name()});show(0);
}
addEventListener('DOMContentLoaded',()=>{shelves('shop');shelves('personalize');if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)document.body.classList.add('nofs');motionSwitch();musicSwitch();const all=location.hash==='#effects';if(!all)Table.leave();game.scene.start(all?'effects':Resume.anyOnline()||Resume.ai()?'resume':'menu');if(document.fonts)document.fonts.ready.then(()=>game.scale.resize())});
}
