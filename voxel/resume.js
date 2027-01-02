// A match that was left in the middle. Against the computer it goes on where it stopped; a casual online match too,
// if you are back in time; leaving a ranked match is a loss. Nothing here matters to the tutorial.
const Resume=(()=>{
  const AI='danisz_match_ai',NET='danisz_match_online';
  const read=k=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&v.v===1?v:null}catch(e){return null}};
  const write=(k,v)=>{try{v?localStorage.setItem(k,JSON.stringify({v:1,at:Date.now(),...v})):localStorage.removeItem(k)}catch(e){}};
  const me=()=>{const p=window.DaniszAccount&&DaniszAccount.getState().profile;return p?p.id:null};
  const good=g=>!!(g&&Array.isArray(g.deck)&&Array.isArray(g.pile)&&g.player&&g.ai&&g.turn&&everyCardOf(g)>=52);
  const everyCardOf=g=>g.deck.length+g.pile.length+(g.discardOut||[]).length+['player','ai'].reduce((n,w)=>n+g[w].hand.length+g[w].faceUp.length+g[w].faceDown.length,0);
  let release=null;
  const R={
    // How long the other player may stay silent: first a word about it, then the match is over.
    warn:12000,out:75000,keep:600000,
    ai(){const r=read(AI);if(r&&!good(r.state)){write(AI,null);return null}return r},
    saveAi(difficulty,state){write(AI,{difficulty,state})},clearAi(){write(AI,null)},
    // Only the account that played the match has to answer for it.
    online(){const r=read(NET);return r&&r.mid&&r.uid&&r.uid===me()?r:null},
    anyOnline(){return!!read(NET)},
    saveOnline(r){write(NET,{...r,uid:me()})},
    clearOnline(mid){const r=read(NET);if(r&&(!mid||r.mid===mid))write(NET,null)},
    touch(){const r=read(NET);if(r)write(NET,{...r,at:Date.now()})},
    pending(){return R.online()?'online':R.ai()?'ai':null},
    // The account arrives a moment after the page.
    account(ms){return new Promise(ok=>{setTimeout(ok,ms);if(window.DaniszAccount&&DaniszAccount.onChange)DaniszAccount.onChange(()=>ok());else ok()})},
    // While a match is on the table this tab holds a lock, so a second tab does not take the match for an abandoned one.
    hold(){if(release||!navigator.locks)return;release=()=>{};navigator.locks.request('danisz-match',{ifAvailable:true},l=>l&&release?new Promise(r=>{release=r}):null).catch(()=>{})},
    drop(){if(release)release();release=null},
    async elsewhere(){if(!navigator.locks||release)return false;
      for(let i=0;i<5;i++){const q=await navigator.locks.query().catch(()=>null);if(!q||!q.held.some(l=>l.name==='danisz-match'))return false;await new Promise(r=>setTimeout(r,300))}return true},
    // Tells the server how a match ended. Both players may do so: the first one counts, the other gets the same answer.
    async finish(r){
      let x={error:'missing'};
      if(r.mid&&DaniszOnline.finishMatch)x=await DaniszOnline.finishMatch(r.lobbyId,r.mid,r.won,r.tours,!!r.forfeit).catch(()=>({error:'unknown'}));
      if(x.error==='missing'&&r.role==='host'&&!r.forfeit)await DaniszOnline.reportMatchResult(r.lobbyId,r.won,r.tours).catch(e=>console.warn('[Danisz] online match report failed',e));
      if(x.error&&x.error!=='missing')return x; // no connection: the record stays and is sent next time
      R.clearOnline(r.mid);if(window.DaniszAccount)DaniszAccount.refreshProfile();return x;
    }
  };
  return R;
})();
