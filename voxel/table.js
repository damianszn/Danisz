// The voxel table. It shows the state that rules.js keeps, and never decides a rule itself.
{
const $=id=>document.getElementById(id),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.lang=lang;
let R;
try{R=new THREE.WebGLRenderer({antialias:true})}catch(e){$('wait').textContent='This browser could not start 3D, so the table cannot be shown.';throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setClearColor(0x1b1f3a);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const el=R.domElement;el.tabIndex=0;el.setAttribute('role','application');
el.setAttribute('aria-label','Card table. Left and right arrows choose a card, Enter selects it, P plays, T takes the pile.');
document.body.appendChild(el);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(30,1,50,5000);
S.add(new THREE.AmbientLight(0xffffff,.64));
const L=new THREE.DirectionalLight(0xffffff,.48);L.position.set(-200,520,260);L.castShadow=true;
L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-340,right:340,top:330,bottom:-330,near:50,far:1100});L.shadow.bias=-.002;S.add(L);
const V3=THREE.Vector3,Q4=THREE.Quaternion,box=new THREE.BoxGeometry(1,1,1),o=new THREE.Object3D(),k=new THREE.Color();
const rnd=(a,b=0)=>{const n=Math.sin(a*12.9898+b*78.233)*43758.5453;return n-Math.floor(n)};
const clamp=v=>Math.min(1,Math.max(0,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)};

/* ---------- The table ---------- */
function build(list,cast){
  const m=new THREE.InstancedMesh(box,new THREE.MeshLambertMaterial(),list.length);
  list.forEach((v,i)=>{o.position.set(v.x,v.y,v.z);o.scale.set(v.w,v.h,v.d);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,k.set(v.c))});
  m.castShadow=!!cast;m.receiveShadow=true;return m;
}
// The cards laid out in front of each player are smaller, so they never read as part of the hand.
const Z={ai:-124,mid:-4,me:112},LAID=.7;
let P=false,HX=292,DX=188,SX=100,board=null;
const HZ=204,U=4,felt=['#2e4928','#2b4526','#314d2b','#2e4928'],wood=['#663931','#70413a','#5d332c'];
function setTable(portrait){
  P=portrait;HX=P?172:292;DX=P?100:188;SX=P?76:80;
  const T=[],NX=HX/U,NZ=HZ/U,slots=[[0,Z.mid,11,15],[DX,Z.mid,11,15],[-DX,Z.mid,11,15]];
  for(const i of[-1,0,1])slots.push([i*SX,Z.ai,8,11],[i*SX,Z.me,8,11]);
  const line=(i,j)=>slots.some(([sx,sz,a,b])=>{const x=Math.abs(i-sx/U),z=Math.abs(j-sz/U);return(x===a&&z<=b)||(z===b&&x<=a)});
  for(let i=-NX;i<=NX;i++)for(let j=-NZ;j<=NZ;j++){
    const rx=Math.abs(i)>NX-3,rim=rx||Math.abs(j)>NZ-3,edge=Math.abs(i)===NX||Math.abs(j)===NZ;let h,c;
    if(rim){h=edge?30:33;c=wood[Math.floor(rnd(rx?i:Math.floor(i/7),rx?Math.floor(j/7):j)*3)]}
    else if(line(i,j)){h=24.6;c='#d9a066'}
    else{const r=rnd(i,j);h=24-Math.floor(r*3)*.25;c=felt[Math.floor(r*4)]}
    T.push({x:i*U,y:h/2-24,z:j*U,w:U,h,d:U,c});
  }
  if(board){S.remove(board);board.material.dispose();board.dispose()}
  board=build(T,true);S.add(board);
}

/* ---------- The cards: pixels become voxels, with the ink standing above the paper ---------- */
const PAPER=.9,INK=2.4,blue=new THREE.Color(0x5b6ee1),light=new THREE.Color(0xcbdbfc);
// Neighbouring voxels of one height and colour share a face, so 52 cards stay light enough for a phone.
function faceGeo(rows,inkChar){
  const pos=[],nor=[],col=[],idx=[],at=(x,y)=>x<0||y<0||x>79||y>109?'0':rows[y][x],hi=c=>c==='0'?0:c===inkChar?INK:PAPER;
  const quad=(a,b,c,d,n,co)=>{const i=pos.length/3;pos.push(...a,...b,...c,...d);for(let q=0;q<4;q++){nor.push(...n);col.push(co.r,co.g,co.b)}idx.push(i,i+1,i+2,i,i+2,i+3)};
  const X=x=>x-40,Y=y=>55-y,tone=c=>c==='2'?blue:light,used=new Uint8Array(8800);
  for(let y=0;y<110;y++)for(let x=0;x<80;x++){
    const c=at(x,y);if(c==='0'||used[y*80+x])continue;
    let w=1,h=1;while(x+w<80&&at(x+w,y)===c&&!used[y*80+x+w])w++;
    grow:while(y+h<110){for(let q=0;q<w;q++)if(at(x+q,y+h)!==c||used[(y+h)*80+x+q])break grow;h++}
    for(let a=0;a<h;a++)for(let b=0;b<w;b++)used[(y+a)*80+x+b]=1;
    const z=hi(c);quad([X(x),Y(y+h),z],[X(x+w),Y(y+h),z],[X(x+w),Y(y),z],[X(x),Y(y),z],[0,0,1],tone(c));
  }
  // side walls wherever a voxel stands higher than its neighbour
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])for(let a=0;a<(dx?80:110);a++){
    let run=null;const n=dx?110:80;
    for(let b=0;b<=n;b++){
      const x=dx?a:b,y=dx?b:a,c=b<n?at(x,y):'0',z1=hi(c),z0=b<n?hi(at(x+dx,y+dy)):0,on=z1>z0;
      if(run&&(!on||run.c!==c||run.z0!==z0)){
        const{s,c:rc,z0:lo,z1:up}=run,co=tone(rc);
        if(dx){const px=X(a+(dx>0?1:0)),t=Y(s),u=Y(b);dx>0?quad([px,u,lo],[px,t,lo],[px,t,up],[px,u,up],[1,0,0],co):quad([px,t,lo],[px,u,lo],[px,u,up],[px,t,up],[-1,0,0],co)}
        else{const py=Y(a+(dy>0?1:0)),l=X(s),r=X(b);dy>0?quad([l,py,lo],[r,py,lo],[r,py,up],[l,py,up],[0,-1,0],co):quad([r,py,lo],[l,py,lo],[l,py,up],[r,py,up],[0,1,0],co)}
        run=null;
      }
      if(on&&!run)run={s:b,c,z0,z1};
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  g.setIndex(idx);return g;
}
const geos={},geo=r=>geos[r]||(geos[r]=faceGeo(FACES[r],r==='back'?'1':'2'));
const lit=new THREE.MeshLambertMaterial({vertexColors:true}),dim=new THREE.MeshLambertMaterial({vertexColors:true,color:0x8088a0});
const ghost=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),slab=[0xcbdbfc,0xb4c6ee].map(c=>new THREE.MeshLambertMaterial({color:c}));
const cards=new Map();
function makeCard(c,i){
  const g=new THREE.Group(),front=new THREE.Mesh(geo(c.rank),lit),back=new THREE.Mesh(geo('back'),lit),body=new THREE.Mesh(box,ghost);
  back.rotation.y=Math.PI;body.scale.set(78,108,1.7);body.castShadow=true;front.receiveShadow=back.receiveShadow=body.receiveShadow=true;
  g.add(front,back,body);S.add(g);
  const u={id:c.id,g,front,back,body,tint:slab[i%2],s:1,to:null,mv:null,full:true};body.userData.u=u;cards.set(c.id,u);return u;
}
// A buried card is drawn as a plain slab; only cards you can see get their voxels.
function detail(u,full){u.full=full;u.front.visible=u.back.visible=full;u.body.material=full?ghost:u.tint;u.body.scale.set(full?78:80,full?108:109,full?1.7:2.1)}

/* ---------- Poses ---------- */
const qx=new Q4(),qy=new Q4(),qz=new Q4(),AX=new V3(1,0,0),AY=new V3(0,1,0),AZ=new V3(0,0,1);
const turn=(x,z,flip)=>new Q4().copy(qx.setFromAxisAngle(AX,x)).multiply(qz.setFromAxisAngle(AZ,z)).multiply(qy.setFromAxisAngle(AY,flip?Math.PI:0));
const lie=(x,y,z,a,up,full=true,s=1)=>({p:new V3(x,y+2.6*s,z),q:turn(-Math.PI/2,a,!up),s,full});
const PITCH=2.2;let tilt=1;
function poses(v){
  const m=new Map(),put=(c,p)=>m.set(c.id,p);
  v.deck.forEach((c,i)=>put(c,lie(DX+(rnd(i,3)-.5)*2.4,i*PITCH,Z.mid+(rnd(i,7)-.5)*2.4,0,false,i>v.deck.length-2)));
  // pile: the last three cards fan out, so you can see what a 3 would copy
  const n=v.pile.length;v.pile.forEach((c,i)=>{const d=n-1-i,a=d===0?0:d===1?.27:d===2?.52:.52+(rnd(i,5)-.5)*.16,px=40,pz=55;
    put(c,lie(px-Math.cos(a)*px-Math.sin(a)*pz*.55,i*PITCH,Z.mid+Math.sin(a)*px*.35,a,true,d<5))});
  let j=0;const batches=[];v.cutBatches.forEach(b=>{for(let q=0;q<b.count;q++)batches.push([b.angle,q===b.count-1])});
  v.discardOut.forEach((c,i)=>{const[a,last]=batches[i]||[90,true];put(c,lie(-DX+(rnd(i,11)-.5)*6,i*PITCH*.8,Z.mid+(rnd(i,13)-.5)*6,(a-90)*Math.PI/180,false,last||i===v.discardOut.length-1))});
  for(const[w,z]of[['player',Z.me],['ai',Z.ai]]){
    const st=v[w],show=v.winner&&v.winner!==w;
    st.faceDown.forEach(c=>{const covered=st.faceUp.some(f=>f.slot===c.slot);put(c,lie((c.slot-1)*SX-(covered?4:0),0,z-(covered?3:0),0,show&&!covered,true,LAID))});
    st.faceUp.forEach(c=>{const sel=w==='player'&&isSel(c);put(c,lie((c.slot-1)*SX+3,PITCH*LAID+(sel?16:0),z+3-(sel?6:0),0,true,true,LAID))});
  }
  const mine=difficulty==='easy'?sortHandDisplay(v.player.hand):v.player.hand;hand=mine;
  const per=P?11:20,N=mine.length,rows=Math.max(1,Math.ceil(N/per)),max=2*HX-(P?124:150),up=new V3(0,Math.cos(tilt),-Math.sin(tilt)),out=new V3(0,Math.sin(tilt),Math.cos(tilt));
  mine.forEach((c,i)=>{const r=Math.floor(i/per),len=Math.min(per,N-r*per),q=i-r*per,sp=Math.min(P?84:88,len>1?max/(len-1):0);
    // cards overlap towards the right, and a second row stands behind the first
    const lift=(isSel(c)?20:0)+(cur===i&&keys?8:0),back=(rows-1-r),e=out.clone().multiplyScalar(q*2.5-back*56).addScaledVector(up,lift+back*40);
    put(c,{p:new V3((q-(len-1)/2)*sp+e.x,46+e.y,262+e.z),q:turn(-tilt,0,false),s:1,full:true})});
  const an=v.ai.hand.length,as=Math.min(40,an>1?(HX*1.25)/(an-1):0);
  v.ai.hand.forEach((c,i)=>put(c,{p:new V3((i-(an-1)/2)*as,38,-232+i*2.5*.7),q:turn(-.6,(an>1?(i/(an-1)-.5):0)*-.22,true),s:.72,full:true}));
  return m;
}

/* ---------- Movement ---------- */
let now=0,dirty=true;const timers=[],fx=[];
const wait=ms=>new Promise(r=>timers.push({at:now+ms,r}));
function go(u,to,opt={}){
  const t=u.to;if(t&&!opt.drop&&!opt.force&&t.p.distanceTo(to.p)<.05&&Math.abs(t.q.dot(to.q))>.99999&&t.s===to.s){if(t.full!==to.full&&!u.mv)detail(u,to.full);u.to=to;return 0}
  u.to=to;detail(u,true);
  const p=u.g.position.clone(),dist=p.distanceTo(to.p),dur=opt.dur||(opt.drop?720:Math.min(520,200+dist*.9));
  u.mv={p,q:u.g.quaternion.clone(),s:u.g.scale.x,t0:now+(opt.delay||0),dur,drop:!!opt.drop,arc:opt.arc??Math.min(46,dist*.16),hit:opt.hit};
  return(opt.delay||0)+dur;
}
// The put-down from the test card: wind up, hang flat over the slot, drop, bounce.
function dropY(a,b,q){const top=Math.max(a,b)+34,hang=b+58;
  if(q<.34)return a+(top-a)*smooth(q/.34);
  if(q<.54)return top+(hang-top)*smooth((q-.34)/.2);
  if(q<.78){const v=(q-.54)/.24;return hang-(hang-b)*v*v}
  const v=(q-.78)/.22;return b+6*4*v*(1-v)*(1-v*.5)}
function move(u){
  const m=u.mv,q=clamp((now-m.t0)/m.dur);if(now<m.t0)return;
  const e=m.drop?smooth(q/.56):smooth(q);
  u.g.position.lerpVectors(m.p,u.to.p,e);
  u.g.position.y=m.drop?dropY(m.p.y,u.to.p.y,q):u.g.position.y+m.arc*4*e*(1-e);
  u.g.quaternion.copy(m.q).slerp(u.to.q,m.drop?smooth((q-.05)/.45):e);u.g.scale.setScalar(m.s+(u.to.s-m.s)*e);
  if(m.hit&&q>=.78){m.hit();m.hit=null}
  if(q>=1){u.mv=null;u.g.position.copy(u.to.p);u.g.quaternion.copy(u.to.q);detail(u,u.to.full)}
}
const puffs=[];for(let i=0;i<30;i++){const a=i/30*Math.PI*2+rnd(i,1)*.15;puffs.push({x:Math.max(-40,Math.min(40,Math.cos(a)*60)),z:Math.max(-55,Math.min(55,Math.sin(a)*78)),vx:Math.cos(a)*(30+rnd(i,2)*50),vz:Math.sin(a)*(30+rnd(i,3)*50),vy:50+rnd(i,4)*60,s:1.8+rnd(i,5)*2,c:i%4?'#4b7a41':'#d9a066'})}
const puff=build(puffs.map(v=>({x:0,y:0,z:0,w:1,h:1,d:1,c:v.c})),true);puff.frustumCulled=false;puff.visible=false;S.add(puff);
function thud(){if(still)return;const t0=now;fx.length=0;fx.push(()=>{const t=(now-t0)/1000;puff.visible=t<.6;
  if(puff.visible){puffs.forEach((v,i)=>{const e=v.s*(1-t/.6);o.position.set(v.x+v.vx*t,Math.max(1,1+v.vy*t-150*t*t),Z.mid+v.z+v.vz*t);o.scale.set(e,e,e);o.updateMatrix();puff.setMatrixAt(i,o.matrix)});puff.instanceMatrix.needsUpdate=true}return t<.6})}
const blade=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:0xffffff}));blade.visible=false;blade.rotation.y=.5;S.add(blade);
function slice(y){if(still)return wait(200);const t0=now;fx.push(()=>{const q=(now-t0)/260;blade.visible=q<1;const w=150*Math.sin(Math.PI*clamp(q));blade.scale.set(w,2.5,5);blade.position.set((q-.5)*170,y+14-q*12,Z.mid+(.5-q)*90);return q<1});return wait(280)}

/* ---------- From the rules to the table ---------- */
let gs,hand=[],selected=[],groupId=null,choosing=false,busy=false,cur=0,keys=false,seen=null,run=0;
const isSel=c=>selected.some(s=>s.id===c.id);
const snap=()=>({deck:[...gs.deck],pile:[...gs.pile],discardOut:[...gs.discardOut],cutBatches:[...gs.cutBatches],winner:gs.winner,player:copy(gs.player),ai:copy(gs.ai)});
const copy=p=>({hand:[...p.hand],faceUp:[...p.faceUp],faceDown:[...p.faceDown]});
function show(v,opt={}){
  seen=v;const m=poses(v);let end=0,i=0;
  const order=[...m.keys()].filter(id=>{const a=cards.get(id).to,b=m.get(id);return!a||a.p.distanceTo(b.p)>30}).sort((a,b)=>m.get(a).p.y-m.get(b).p.y);
  const rank=new Map(order.map((id,n)=>[id,n])),gap=opt.gap??Math.min(70,500/Math.max(1,order.length));
  for(const[id,p]of m){const u=cards.get(id),n=opt.drop?opt.drop.indexOf(id):-1;
    end=Math.max(end,n>=0?go(u,p,{drop:true,delay:n*130,hit:n===opt.drop.length-1?thud:null}):go(u,p,{delay:rank.has(id)?rank.get(id)*gap:0,arc:opt.arc}))}
  paint();return wait(end+20);
}
function paint(){ // greyed cards in Easy, as in the game
  const on=myTurn()&&getActiveZoneCards(gs.player).zone==='hand';
  for(const c of gs.player.hand)cards.get(c.id).front.material=difficulty==='easy'&&on&&!canPlayGroup(gs,c.rank)?dim:lit;
  for(const z of[gs.pile,gs.discardOut,gs.ai.hand,gs.player.faceUp])for(const c of z)cards.get(c.id).front.material=lit;
  dirty=true;
}
const myTurn=()=>gs&&gs.turn==='player'&&!gs.winner&&!busy;
let note='',noteUntil=0;
function toast(key){note=t(key);noteUntil=now+2200;ui();wait(2250).then(ui)}
function ui(){
  const zone=getActiveZoneCards(gs.player),pile=gs.pile.length,set=(id,show,txt)=>{$(id).hidden=!show;if(txt!==undefined)$(id).textContent=txt};
  $('status').textContent=gs.winner?t(gs.winner==='player'?'statusWin':'statusLose'):gs.turn==='ai'?t('statusAITurn'):choosing?t('statusChooseFaceUp'):t('turnYou');
  const tip=selected.length&&I18N[lang]['tutorialBubble'+selected[0].rank],l=gs.log[gs.log.length-1];
  $('log').textContent=now<noteUntil?note:tip?selected[0].rank+': '+t('tutorialBubble'+selected[0].rank):l?t(l.key,l.params):'';
  const war=gs.war&&!gs.winner;$('flag').className=war?'war':'';
  set('flag',!gs.winner&&(war||gs.forceMax!==null),war?t('battle',{n:gs.war.round||1,turn:t(gs.turn==='player'?'turnYou':'turnAI')}):t('forceConstraint'));
  const mine=myTurn(),stuck=!choosing&&pile>0&&((zone.zone==='hand'||zone.zone==='faceUp')&&!zone.cards.some(c=>canPlayGroup(gs,c.rank)));
  const wasPlay=document.activeElement===$('play')||document.activeElement===$('take');
  set('play',!gs.winner&&!choosing&&zone.zone!=='faceDown',t('btnPlay'));$('play').disabled=!mine||!selected.length;
  const canTake=(pile>0||choosing)&&(difficulty!=='nightmare'||stuck||choosing);
  set('take',!gs.winner,t(choosing?'btnCancel':'btnTake'));$('take').disabled=!mine||!canTake;$('take').classList.toggle('pulse',mine&&stuck);
  if(wasPlay&&document.activeElement===document.body)el.focus();
  set('end',!!gs.winner&&!busy);$('endWord').textContent=t(gs.winner==='player'?'victory':'defeat');$('endTurns').textContent=t('turnsSubtitle',{n:gs.turnCount});$('again').textContent=t('btnReplay');
  counts();
}
const pin=new V3();
function counts(){
  const v=seen||gs,hide=difficulty==='nightmare',n=(id,val,x,y,z)=>{const e=$(id);e.hidden=val===null||!!gs.winner;if(e.hidden)return;e.textContent=val;pin.set(x,y,z).project(C);
    e.style.transform=`translate(${((pin.x+1)/2*innerWidth).toFixed(1)}px,${((1-pin.y)/2*innerHeight).toFixed(1)}px) translate(-50%,-50%)`};
  n('nDeck',v.deck.length||null,DX,v.deck.length*PITCH+4,Z.mid+62);n('nPile',hide||!v.pile.length?null:v.pile.length,0,v.pile.length*PITCH+4,Z.mid+62);
  n('nCut',v.discardOut.length?t('cutCount',{n:v.discardOut.length}):null,-DX,v.discardOut.length*PITCH*.8+4,Z.mid+62);
  n('nAi',hide||!v.ai.hand.length?null:v.ai.hand.length,0,34,-HZ+2);
}
async function act(who,fn){
  const id=run;busy=true;const before=snap(),res=fn();
  if(!res||!res.ok){busy=false;return false}
  selected=[];groupId=null;choosing=false;$('play').disabled=$('take').disabled=true;
  if(res.tookPile){
    if(res.fromZone==='faceDown'&&res.card){ // turn the blind card over and leave time to read it
      const z=who==='player'?Z.me:Z.ai;go(cards.get(res.card.id),lie((res.card.slot-1)*SX,40,z,0,true),{force:true});
      await wait(1100);if(id!==run)return true}
    await show(snap(),{arc:60});
  }else{
    const cs=res.cards||[res.card],ids=cs.map(c=>c.id),out=a=>a.filter(c=>!ids.includes(c.id));
    for(const w of['player','ai'])for(const z of['hand','faceUp','faceDown'])before[w][z]=out(before[w][z]);
    before.pile.push(...cs);before.winner=null;
    await show(before,{drop:ids,gap:0});if(id!==run)return true;
    if(res.replay){await wait(still?250:120);await slice(before.pile.length*PITCH);if(id!==run)return true;await show(snap(),{arc:90,gap:28})}
    else await show(snap());
  }
  if(id!==run)return true;
  busy=false;cur=Math.min(cur,Math.max(0,hand.length-1));show(snap());ui();
  if(gs.turn==='ai'&&!gs.winner)wait(500).then(()=>{if(id===run)act('ai',()=>aiTakeTurn(gs))});
  return true;
}

/* ---------- Playing, with the same clicks as the game ---------- */
function pick(c){
  if(!myTurn())return;
  const zone=getActiveZoneCards(gs.player);
  if(gs.player.faceDown.some(f=>f.id===c.id)){if(zone.zone==='faceDown')act('player',()=>tryFaceDownCard(gs,'player',c));return}
  if(choosing){if(gs.player.faceUp.some(f=>f.id===c.id)){choosing=false;act('player',()=>forceTakePile(gs,'player',c))}return}
  const extra=combinableFaceUp(gs,gs.player,c.rank);
  if(![...zone.cards,...extra].some(x=>x.id===c.id))return;
  if(difficulty==='easy'&&zone.zone==='hand'&&!isSel(c)&&!canPlayGroup(gs,c.rank))return;
  if(isSpecial(c.rank)){
    if(isSel(c))selected=selected.filter(x=>x.id!==c.id);else{if(selected.length&&selected[0].rank!==c.rank)selected=[];selected.push(c)}groupId=null;
  }else if(groupId===c.id&&isSel(c)){if(selected.length>1)selected=[c];else{selected=[];groupId=null}}
  else{selected=[...zone.cards,...extra].filter(x=>x.rank===c.rank);groupId=c.id}
  show(snap());ui();
}
function play(){
  if(!myTurn()||!selected.length)return;
  if(choosing)return toast('toastPendingChoice');
  const cs=[...selected];act('player',()=>playGroup(gs,'player',cs)).then(ok=>{if(!ok){selected=[];groupId=null;show(snap());toast('toastInvalidPlay')}});
}
function take(){
  if(!myTurn())return;
  if(choosing){choosing=false;ui();return}
  if(!gs.pile.length)return;
  const zone=getActiveZoneCards(gs.player);
  if(difficulty==='nightmare'&&(zone.zone==='hand'||zone.zone==='faceUp')&&zone.cards.some(c=>canPlayGroup(gs,c.rank)))return toast('toastMustPlay');
  if(zone.zone==='faceUp'){choosing=true;selected=[];show(snap());ui();return}
  act('player',()=>forceTakePile(gs,'player'));
}
$('play').onclick=play;$('take').onclick=take;
const ray=new THREE.Raycaster(),pt=new THREE.Vector2();
function aim(e){pt.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(pt,C)}
function under(e){aim(e);const list=[...gs.player.hand,...gs.player.faceUp,...gs.player.faceDown,...gs.pile.slice(-1)].map(c=>cards.get(c.id).body);
  const h=ray.intersectObjects(list)[0];if(!h)return null;const id=h.object.userData.u.id;return[...gs.player.hand,...gs.player.faceUp,...gs.player.faceDown,...gs.pile].find(c=>c.id===id)}
let drag=null;const plane=new THREE.Plane(),spot=new V3();
el.onpointerdown=e=>{if(!gs||drag)return;keys=false;const c=under(e);drag={id:e.pointerId,c,x:e.clientX,y:e.clientY,on:false};el.setPointerCapture(e.pointerId)};
el.onpointermove=e=>{
  if(!drag){if(e.pointerType==='mouse'&&gs){const c=under(e);el.style.cursor=c&&!busy?'pointer':''}return}
  if(e.pointerId!==drag.id||!drag.c)return;
  if(!drag.on){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9||busy||choosing||gs.winner)return;
    const inHand=gs.player.hand.includes(drag.c),up=myTurn()&&getActiveZoneCards(gs.player).zone==='faceUp'&&gs.player.faceUp.includes(drag.c);if(!inHand&&!up)return;
    drag.on=true;drag.cs=isSel(drag.c)?[...selected]:[drag.c];
    plane.setFromNormalAndCoplanarPoint(C.getWorldDirection(new V3()).negate(),new V3(0,70,150));}
  aim(e);if(!ray.ray.intersectPlane(plane,spot))return;
  drag.cs.forEach((c,i)=>{const u=cards.get(c.id);u.mv=null;u.to={p:spot.clone().add(new V3(i*22-(drag.cs.length-1)*11,i*3,0)),q:turn(-tilt,0,false),s:1,full:true};detail(u,true);u.g.position.copy(u.to.p);u.g.quaternion.copy(u.to.q)});dirty=true;
};
el.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.c)return;
  if(!d.on){if(gs.pile.includes(d.c))play();else pick(d.c);return}
  if(busy){show(snap());return}
  aim(e);plane.set(AY,-20);const hit=ray.ray.intersectPlane(plane,spot);
  if(hit&&myTurn()&&Math.hypot(spot.x,spot.z-Z.mid)<105){selected=d.cs;play();return}
  if(difficulty!=='easy'&&gs.player.hand.includes(d.c)){ // dropped elsewhere: reorder the hand
    plane.setFromNormalAndCoplanarPoint(C.getWorldDirection(new V3()).negate(),new V3(0,46,262));ray.ray.intersectPlane(plane,spot);
    const ids=new Set(d.cs.map(c=>c.id)),moved=gs.player.hand.filter(c=>ids.has(c.id)),rest=gs.player.hand.filter(c=>!ids.has(c.id));
    const N=gs.player.hand.length,per=P?11:20,len=Math.min(per,N),sp=Math.min(P?84:88,len>1?(2*HX-(P?124:150))/(len-1):1);
    rest.splice(Math.max(0,Math.min(rest.length,Math.round(spot.x/sp+(len-1)/2))),0,...moved);gs.player.hand=rest}
  show(snap());
};
el.onpointercancel=()=>{const d=drag;drag=null;if(d&&d.on)show(snap())};
el.onkeydown=e=>{
  if(!gs)return;const z=getActiveZoneCards(gs.player),list=choosing||z.zone!=='hand'?[...z.cards].sort((a,b)=>a.slot-b.slot):hand,K=e.key.toLowerCase();
  if(K==='arrowleft'||K==='arrowright'){keys=true;cur=(cur+(K==='arrowleft'?-1:1)+list.length)%Math.max(1,list.length);if(z.zone==='hand')show(snap());const c=list[cur];if(c){note=z.zone==='faceDown'?String(cur+1):c.rank;noteUntil=now+1500;ui()}}
  else if(K==='enter'||K===' '){if(list[cur])pick(list[cur])}else if(K==='p')play();else if(K==='t')take();else return;
  e.preventDefault();
};

/* ---------- Camera: whatever the window, the whole table and both hands fit ---------- */
function size(){
  const w=innerWidth,h=innerHeight,portrait=w/h<.85;if(!board||portrait!==P)setTable(portrait);
  R.setSize(w,h);C.aspect=w/h;
  const low=h<=480,ph=P?1.12:.98,top=low?14:P?104:64,bot=low?8:78,side=low?150:10;tilt=ph*.93;
  const pts=[];for(const x of[-1,1])pts.push([x*HX,8,-HZ],[x*HX,-20,HZ],[x*HX*.8,90,-240],[x*(HX-22),0,300],[x*(HX-22),60,300]);
  let d=1200,tx=0,tz=0;const v=new V3();C.updateProjectionMatrix();
  for(let i=0;i<40;i++){
    C.position.set(tx,Math.sin(ph)*d,tz+Math.cos(ph)*d);C.lookAt(tx,0,tz);C.updateMatrixWorld(true);
    let x1=-9,y0=9,y1=-9;for(const p of pts){v.set(...p).project(C);x1=Math.max(x1,Math.abs(v.x));y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}
    const ay1=1-2*top/h,ay0=-1+2*bot/h,ax=1-2*side/w;
    tz+=((ay0+ay1)/2-(y0+y1)/2)*d*Math.tan(Math.PI/12)*.8;
    d*=1+(Math.max(x1/ax,(y1-y0)/(ay1-ay0))-1)*.7;
  }
  if(gs){show(snap());ui()}dirty=true;
}
addEventListener('resize',size);

/* ---------- Start ---------- */
for(const[v,key]of[['easy','diffEasy'],['normal','diffNormal'],['hard','diffHard'],['nightmare','diffNightmare']]){const q=document.createElement('option');q.value=v;q.textContent=t(key);$('level').appendChild(q)}
try{const d=localStorage.getItem('danisz-voxel-level');if(['easy','normal','hard','nightmare'].includes(d))difficulty=d}catch(e){}
async function start(saved){
  const id=++run;busy=true;selected=[];groupId=null;choosing=false;drag=null;noteUntil=0;
  gs=saved||createGame();for(const u of cards.values())S.remove(u.g);cards.clear();
  const all=[...gs.deck,...gs.pile,...gs.discardOut,...gs.player.hand,...gs.player.faceUp,...gs.player.faceDown,...gs.ai.hand,...gs.ai.faceUp,...gs.ai.faceDown];
  all.forEach((c,i)=>{const u=makeCard(c,i),p=lie(DX,i*PITCH,Z.mid,0,false);u.to=p;u.g.position.copy(p.p);u.g.quaternion.copy(p.q)});
  ui();await show(snap(),{gap:saved?0:75});if(id!==run)return;
  busy=false;show(snap());ui();if(gs.turn==='ai'&&!gs.winner){await wait(600);if(id===run)act('ai',()=>aiTakeTurn(gs))}
}
$('again').onclick=()=>start();
$('level').onchange=e=>{difficulty=e.target.value;try{localStorage.setItem('danisz-voxel-level',difficulty)}catch(x){}start()};
requestAnimationFrame(function loop(n){
  now=n;for(let i=timers.length-1;i>=0;i--)if(timers[i].at<=now)timers.splice(i,1)[0].r();
  for(const u of cards.values())if(u.mv){move(u);dirty=true}
  for(let i=fx.length-1;i>=0;i--){dirty=true;if(!fx[i]())fx.splice(i,1)}
  if(dirty&&gs){R.render(S,C);dirty=false}
  requestAnimationFrame(loop);
});
size();
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({gs,difficulty}));
const boot=d=>{if(d&&d.difficulty)difficulty=d.difficulty;$('level').value=difficulty;$('wait').hidden=true;start(d&&d.gs)};
hot?.ready?hot.ready(boot):boot(hot?.data);
window.daniszTable={get gs(){return gs},get busy(){return busy},get hand(){return hand},cards,pick,play,take,start};
}
