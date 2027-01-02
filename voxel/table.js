// The voxel table. It shows the state that the rules keep, and never decides a rule itself.
// It uses the game's own rules, texts and sounds from the page, and DaniszOnline for matches between two people.
const Table=(()=>{
const $=id=>document.getElementById(id);
// Animations play on every computer, also where Windows has "Animation effects" off. The switch in the settings stops them.
let still=false;try{still=localStorage.getItem('danisz_voxel_still')==='1'}catch(e){}
document.body.classList.toggle('still',still);
const hud=document.createElement('div');hud.id='hud';hud.hidden=true;
hud.innerHTML=`<div id="top"><div><p id="status" role="status"></p><p id="log"></p><p id="flag" hidden></p></div><span id="turns"></span></div>
<span class="told" id="nDeck" hidden></span><span class="told" id="nPile" hidden></span><span class="told" id="nCut" hidden></span><span class="n" id="nAi" hidden></span><span class="n" id="nClock" role="timer" hidden></span>
<div id="keys"><button id="take" class="vx blue" type="button" hidden></button><button id="play" class="vx main" type="button" hidden></button></div>
<section id="end" hidden><h1 id="endWord" data-vt="win"></h1><p id="endTurns" data-vt="ice"></p><div><button id="again" class="vx main" type="button"></button><button id="leave" class="vx blue" type="button"></button></div></section>
<div id="toast" role="alert" hidden></div>`;
document.body.appendChild(hud);
let R;
try{R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){const n=document.createElement('div');n.id='no3d';
n.innerHTML=/^fr/.test(navigator.language)?'<p>Ce navigateur ne peut pas lancer la 3D. Essaie un autre navigateur, ou mets celui-ci à jour.</p>':'<p>This browser could not start 3D. Try another browser, or update this one.</p>';document.body.appendChild(n);throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setClearColor(0x1b1f3a);R.autoClear=false;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.BasicShadowMap;R.shadowMap.autoUpdate=false;
// The size the table is really shown at. Phone browsers can report a wrong window size while they open.
let VW=innerWidth,VH=innerHeight;
const el=R.domElement;el.setAttribute('role','application');
el.setAttribute('aria-label','Card table. Left and right arrows choose a card, Enter selects it, P plays, T takes the pile.');
$('game-container').appendChild(el);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(30,1,50,5000);
const A=new THREE.AmbientLight(0xffffff,.64);S.add(A);
const L=new THREE.DirectionalLight(0xffffff,.48);L.position.set(-200,520,260);L.castShadow=true;
// Without a graphics card, or with it switched off in the browser, the processor draws everything: start light.
const gl=R.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info'),weak=!!info&&/swiftshader|llvmpipe|basic render|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
L.shadow.mapSize.setScalar(weak?1024:2048);Object.assign(L.shadow.camera,{left:-560,right:560,top:430,bottom:-400,near:50,far:1300});L.shadow.bias=-.002;L.shadow.normalBias=2.2;S.add(L);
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
const boardLook=new THREE.MeshLambertMaterial({vertexColors:true}),unseen=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
let P=false,HX=292,DX=188,SX=100,board=null;
const HZ=204,U=4,felt=['#2e4928','#2b4526','#314d2b','#2e4928'],wood=['#663931','#70413a','#5d332c'];
function setTable(portrait){
  P=portrait;HX=P?172:292;DX=P?108:188;SX=P?76:80;
  const NX=HX/U,NZ=HZ/U,slots=[[0,Z.mid,11,15],[DX,Z.mid,11,15],[-DX,Z.mid,11,15]];
  for(const i of[-1,0,1])slots.push([i*SX,Z.ai,8,11],[i*SX,Z.me,8,11]);
  const line=(i,j)=>slots.some(([sx,sz,a,b])=>{const x=Math.abs(i-sx/U),z=Math.abs(j-sz/U);return(x===a&&z<=b)||(z===b&&x<=a)});
  const look=(i,j)=>{
    const rx=Math.abs(i)>NX-3,rim=rx||Math.abs(j)>NZ-3,edge=Math.abs(i)===NX||Math.abs(j)===NZ;
    if(rim)return[edge?30:33,wood[Math.floor(rnd(rx?i:Math.floor(i/7),rx?Math.floor(j/7):j)*3)]];
    if(line(i,j))return[24.6,'#d9a066'];
    const r=rnd(i,j);return[24-Math.floor(r*3)*.25,felt[Math.floor(r*4)]];
  };
  // Only the sides that can be seen are built, in one piece: the blocks look the same and cost a fraction.
  const pos=[],nor=[],col=[],idx=[],W=2*NX+1,cells=new Map(),at=(i,j)=>{const n=(i+NX)+(j+NZ)*W;if(!cells.has(n))cells.set(n,look(i,j));return cells.get(n)};
  const quad=(v,n)=>{const q=pos.length/3;pos.push(...v);for(let a=0;a<4;a++){nor.push(...n);col.push(k.r,k.g,k.b)}idx.push(q,q+1,q+2,q,q+2,q+3)};
  for(let j=-NZ;j<=NZ;j++)for(let i=-NX;i<=NX;i++){
    const[h,c]=at(i,j),y=h-24,x0=i*U-U/2,x1=x0+U,z0=j*U-U/2,z1=z0+U;k.set(c);
    quad([x0,y,z1, x1,y,z1, x1,y,z0, x0,y,z0],[0,1,0]);
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){
      const out=Math.abs(i+a)>NX||Math.abs(j+b)>NZ,l=out?-24:at(i+a,j+b)[0]-24;if(l>=y)continue;
      if(a>0)quad([x1,l,z1, x1,l,z0, x1,y,z0, x1,y,z1],[1,0,0]);else if(a<0)quad([x0,l,z0, x0,l,z1, x0,y,z1, x0,y,z0],[-1,0,0]);
      else if(b>0)quad([x0,l,z1, x1,l,z1, x1,y,z1, x0,y,z1],[0,0,1]);else quad([x1,l,z0, x0,l,z0, x0,y,z0, x1,y,z0],[0,0,-1]);
    }
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);
  if(board){S.remove(board);board.geometry.dispose()}
  board=new THREE.Mesh(g,boardLook);board.receiveShadow=true;
  // four plain bars cast the shadow of the wooden edge
  const b=3*U,X=HX+U/2,Y=HZ+U/2;for(const[x,z,w,d]of[[X-b/2,0,b,2*Y],[b/2-X,0,b,2*Y],[0,Y-b/2,2*X,b],[0,b/2-Y,2*X,b]]){const m=new THREE.Mesh(box,unseen);m.position.set(x,-8,z);m.scale.set(w,32,d);m.castShadow=true;board.add(m)}
  S.add(board);
}

/* ---------- The cards: pixels become voxels, with the ink standing above the paper ---------- */
const PAPER=.9,INK=2.4,SLAB=.7,tones=new Map(),tone=c=>{if(!tones.has(c))tones.set(c,new THREE.Color(c));return tones.get(c)};
// Unpacks a drawing made by tools/build.py. Ink stands higher than the paper.
function pixels([paper,pal,runs]){
  const c=new Int32Array(8800).fill(-1),ink=new Uint8Array(8800);let i=0;
  for(const m of runs.matchAll(/([^0-9])([0-9]*)/g)){const n=+(m[2]||1);if(m[1]!=='.'){const v=pal[m[1].charCodeAt(0)-65];c.fill(v>>1,i,i+n);ink.fill(v&1,i,i+n)}i+=n}
  return{c,ink,paper};
}
// Neighbouring voxels of one height and colour share a face, so 52 cards stay light enough for a phone.
function faceGeo({c:C0,ink,paper}){
  const pos=[],nor=[],col=[],idx=[],at=(x,y)=>x<0||y<0||x>79||y>109||C0[y*80+x]<0?-1:C0[y*80+x]*2+ink[y*80+x],hi=c=>c<0?0:c&1?INK:PAPER;
  const quad=(a,b,c,d,n,co)=>{const i=pos.length/3;pos.push(...a,...b,...c,...d);for(let q=0;q<4;q++){nor.push(...n);col.push(co.r,co.g,co.b)}idx.push(i,i+1,i+2,i,i+2,i+3)};
  const X=x=>x-40,Y=y=>55-y,paint=c=>tone(c>>1),used=new Uint8Array(8800);
  for(let y=0;y<110;y++)for(let x=0;x<80;x++){
    const c=at(x,y);if(c<0||used[y*80+x])continue;
    let w=1,h=1;while(x+w<80&&at(x+w,y)===c&&!used[y*80+x+w])w++;
    grow:while(y+h<110){for(let q=0;q<w;q++)if(at(x+q,y+h)!==c||used[(y+h)*80+x+q])break grow;h++}
    for(let a=0;a<h;a++)for(let b=0;b<w;b++)used[(y+a)*80+x+b]=1;
    const z=hi(c);quad([X(x),Y(y+h),z],[X(x+w),Y(y+h),z],[X(x+w),Y(y),z],[X(x),Y(y),z],[0,0,1],paint(c));
  }
  // side walls wherever a voxel stands higher than its neighbour
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])for(let a=0;a<(dx?80:110);a++){
    let run=null;const n=dx?110:80;
    for(let b=0;b<=n;b++){
      const x=dx?a:b,y=dx?b:a,c=b<n?at(x,y):-1,z1=hi(c),z0=b<n?hi(at(x+dx,y+dy)):0,on=z1>z0;
      if(run&&(!on||run.c!==c||run.z0!==z0)){
        const{s,c:rc,z0:lo,z1:up}=run,co=paint(rc);
        if(dx){const px=X(a+(dx>0?1:0)),t=Y(s),u=Y(b);dx>0?quad([px,u,lo],[px,t,lo],[px,t,up],[px,u,up],[1,0,0],co):quad([px,t,lo],[px,u,lo],[px,u,up],[px,t,up],[-1,0,0],co)}
        else{const py=Y(a+(dy>0?1:0)),l=X(s),r=X(b);dy>0?quad([l,py,lo],[r,py,lo],[r,py,up],[l,py,up],[0,-1,0],co):quad([r,py,lo],[l,py,lo],[l,py,up],[r,py,up],[0,1,0],co)}
        run=null;
      }
      if(on&&!run)run={s:b,c,z0,z1};
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  g.setIndex(idx);g.userData.paper=paper??0xcbdbfc;return g;
}
// The default deck is part of the page. A deck from the shop is one file; if it does not arrive in time, the default one is used.
let faces=null,deckNow;const sets=new Map(),pack=(d,key)=>{const geo={};for(const k in d)geo[k]=faceGeo(pixels(d[k]));
  const out={back:geo.back};for(const r of RANKS)for(const s of SUITS)out[r+s]=geo[key(r,s)];return out};
async function loadDeck(id){
  if(id&&!getCardDeck(id))id=null;if(faces&&deckNow===id)return;
  if(id&&!sets.has(id))try{
    const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),5000),f=await fetch(`voxel/decks/${id}.json?v=${DECK_MARK[id]||''}`,{signal:stop.signal});
    if(!f.ok)throw new Error(f.status);const d=await f.json();clearTimeout(timer);sets.set(id,pack(d,(r,s)=>r+SUIT_LETTER[s]));
  }catch(e){console.warn('[Danisz] deck not loaded',id,e);id=null}
  if(!id&&!sets.has(id))sets.set(id,pack(DEFAULT_DECK,r=>r));
  faces=sets.get(id);deckNow=id;slab.forEach((m,i)=>m.color.set(faces['5'+SUITS[0]].userData.paper).multiplyScalar(i?.87:1));
}
const lit=new THREE.MeshLambertMaterial({vertexColors:true}),dim=new THREE.MeshLambertMaterial({vertexColors:true,color:0x8088a0});
const slab=[0xcbdbfc,0xb4c6ee].map(c=>new THREE.MeshLambertMaterial({color:c}));
const cards=new Map();
function makeCard(c,i){
  const g=new THREE.Group(),front=new THREE.Mesh(faces[c.rank+c.suit],lit),back=new THREE.Mesh(faces.back,lit),body=new THREE.Mesh(box,slab[i%2]);
  back.rotation.y=Math.PI;body.scale.set(76,106,SLAB);body.castShadow=true;front.receiveShadow=back.receiveShadow=body.receiveShadow=true;
  g.add(front,back,body);S.add(g);
  const u={id:c.id,g,front,back,body,tint:slab[i%2],s:1,to:null,mv:null,full:true};body.userData.u=u;cards.set(c.id,u);return u;
}
// A buried card is drawn as a plain slab; only cards you can see get their voxels. The thin slab stays behind them and closes the hairline gaps between voxels.
function detail(u,full){u.full=full;u.front.visible=u.back.visible=full;u.body.scale.set(full?76:80,full?106:109,full?SLAB:2.1)}

// The side of a card that faces away is not drawn: that is half of the work for the cards.
const nz=new V3(),eye=new V3();
function cull(){for(const u of cards.values())if(u.full){const f=nz.set(0,0,1).applyQuaternion(u.g.quaternion).dot(eye.copy(C.position).sub(u.g.position).normalize());u.front.visible=f>-.12;u.back.visible=f<.12}}

/* ---------- Poses ---------- */
const qx=new Q4(),qy=new Q4(),qz=new Q4(),AX=new V3(1,0,0),AY=new V3(0,1,0),AZ=new V3(0,0,1);
const turn=(x,z,flip)=>new Q4().copy(qx.setFromAxisAngle(AX,x)).multiply(qz.setFromAxisAngle(AZ,z)).multiply(qy.setFromAxisAngle(AY,flip?Math.PI:0));
const lie=(x,y,z,a,up,full=true,s=1)=>({p:new V3(x,y+2.6*s,z),q:turn(-Math.PI/2,a,!up),s,full});
const PITCH=2.2;let tilt=1;
// The card that the 3s on top of the pile copy, or null.
function copied(pile){
  const t=pile[pile.length-1];if(!t||t.rank!=='3'||!t.effectiveRank||t.effectiveRank==='3')return null;
  let i=pile.length-1;while(i>=0&&pile[i].rank==='3')i--;return pile[i]&&pile[i].rank===t.effectiveRank?pile[i]:null;
}
const mode=()=>role?'normal':learn?'easy':difficulty; // a match between two people has no difficulty
// How far apart the other player holds their cards. On an upright phone the hands stay close, so there is room for things beside them.
const foeGap=n=>n>1?Math.min(40,(P?108:HX*1.25)/(n-1)):0;
function poses(v){
  const m=new Map(),put=(c,p)=>m.set(c.id,p);
  v.deck.forEach((c,i)=>put(c,lie(DX+(rnd(i,3)-.5)*2.4,i*PITCH,Z.mid+(rnd(i,7)-.5)*2.4,0,false,i>v.deck.length-2)));
  // pile: the last three cards fan out, so you can see what a 3 would copy
  const n=v.pile.length,src=copied(v.pile),at=src?v.pile.indexOf(src):n;v.pile.forEach((c,i)=>{const d=n-1-i,a=i>at?d*.07:d===0?0:d===1?.27:d===2?.52:.52+(rnd(i,5)-.5)*.16,px=40,pz=55;
    // the card a 3 copies stays out on the left, so its number can be read
    if(c===src)return put(c,lie(P?-20:-46,i*PITCH,Z.mid-4,0,true));
    put(c,lie(px-Math.cos(a)*px-Math.sin(a)*pz*.55,i*PITCH,Z.mid+Math.sin(a)*px*.35,a,true,d<5))});
  let j=0;const batches=[];v.cutBatches.forEach(b=>{for(let q=0;q<b.count;q++)batches.push([b.angle,q===0,b.count-1-2*q])});
  v.discardOut.forEach((c,i)=>{const[a0,last,swap]=batches[i]||[90,true,0],a=P?90+(a0-90)*.12:a0;put(c,lie(-DX+(rnd(i,11)-.5)*6,(i+swap)*PITCH*.8,Z.mid+(rnd(i,13)-.5)*6,(a-90)*Math.PI/180,false,last||i===v.discardOut.length-1))});
  for(const[w,z]of[['player',Z.me],['ai',Z.ai]]){
    const st=v[w],show=v.winner&&v.winner!==w;
    st.faceDown.forEach(c=>{const covered=st.faceUp.some(f=>f.slot===c.slot);put(c,lie((c.slot-1)*SX-(covered?4:0),0,z-(covered?3:0),0,show&&!covered,true,LAID))});
    st.faceUp.forEach(c=>{const sel=w==='player'&&isSel(c);put(c,lie((c.slot-1)*SX+3,PITCH*LAID+(sel?16:0),z+3-(sel?6:0),0,true,true,LAID))});
  }
  const rest=playing&&!v.winner&&gameState.turn==='ai'?(P?-7:-14):0; // the hand sinks a little while the other one plays
  const mine=mode()==='easy'?sortHandDisplay(v.player.hand):v.player.hand;hand=mine;
  const per=P?11:20,N=mine.length,rows=Math.max(1,Math.ceil(N/per)),max=2*HX-(P?124:150),up=new V3(0,Math.cos(tilt),-Math.sin(tilt)),out=new V3(0,Math.sin(tilt),Math.cos(tilt));
  mine.forEach((c,i)=>{const r=Math.floor(i/per),len=Math.min(per,N-r*per),q=i-r*per,sp=Math.min(P?84:88,len>1?max/(len-1):0);
    // cards overlap towards the right, and a further row stands just behind the one before it, high enough to stay clear of the table
    const lift=rest+(isSel(c)?20:0)+(cur===i&&keys?8:0),back=(rows-1-r),e=out.clone().multiplyScalar(q*2.5-back*31+(rows-1)*6).addScaledVector(up,lift+back*42);
    put(c,{p:new V3((q-(len-1)/2)*sp+e.x,46+e.y,262+e.z),q:turn(-tilt,0,false),s:1,full:true})});
  const an=v.ai.hand.length,as=foeGap(an),az=Math.max(1.75,Math.min(3.6,36/an));
  v.ai.hand.forEach((c,i)=>put(c,{p:new V3((i-(an-1)/2)*as,38,-232+i*az),q:turn(-.6,(an>1?(i/(an-1)-.5):0)*-.22,true),s:.72,full:true}));
  return m;
}

/* ---------- Movement ---------- */
let now=0,dirty=true;const timers=[],fx=[];
const wait=ms=>new Promise(r=>timers.push({at:now+ms,r}));
function go(u,to,opt={}){
  const t=u.to;if(t&&!opt.drop&&!opt.force&&t.p.distanceTo(to.p)<.05&&Math.abs(t.q.dot(to.q))>.99999&&t.s===to.s){if(t.full!==to.full&&!u.mv)detail(u,to.full);u.to=to;return 0}
  u.to=to;detail(u,true);
  const p=u.g.position.clone(),dist=p.distanceTo(to.p),flip=Math.abs(u.g.quaternion.dot(to.q))<.75,high=!opt.drop&&(flip||dist>110),out=!opt.drop||Math.abs(u.g.quaternion.dot(turn(-tilt,0,false)))<.999?0:p.z>200&&p.y<90?1:2,dur=opt.dur||(opt.drop?(out?860:720):Math.min(560,(high?260:200)+dist*.9));
  u.mv={p,q:u.g.quaternion.clone(),s:u.g.scale.x,t0:now+(opt.delay||0),dur,drop:!!opt.drop,out,high,path:opt.path,arc:opt.arc??(flip?Math.max(44,Math.min(56,dist*.2)):Math.min(46,dist*.16)),hit:opt.hit};
  return(opt.delay||0)+dur;
}
// The put-down from the test card: wind up, hang flat over the slot, drop, bounce.
function dropY(a,b,q){const top=Math.max(a,b)+34,hang=b+58;
  if(q<.34)return a+(top-a)*smooth(q/.34);
  if(q<.54)return top+(hang-top)*smooth((q-.34)/.2);
  if(q<.78){const v=(q-.54)/.24;return hang-(hang-b)*v*v}
  const v=(q-.78)/.22;return b+6*4*v*(1-v)*(1-v*.5)}
function move(u){
  const m=u.mv;let q=clamp((now-m.t0)/m.dur);if(now<m.t0)return;
  // played from the hand: it first slides up out of its row, in its own plane, so it cuts through no neighbour (dropped after a drag: towards you, off the others)
  if(m.out){if(!m.p0)m.p0=m.p.clone();m.p.copy(m.p0).addScaledVector(m.out>1?spun.set(0,Math.sin(tilt),Math.cos(tilt)):spun.set(0,Math.cos(tilt),-Math.sin(tilt)),(m.out>1?62:95)*smooth(q/.34));q=clamp((q-.17)/.83)}
  if(m.path){m.path(q,u.g);if(q>=1){u.mv=null;detail(u,u.to.full)}return}
  const e=m.drop?smooth(q/.56):m.high?smooth((q-.14)/.74):smooth(q),y=u.to.p.y;
  u.g.position.lerpVectors(m.p,u.to.p,e);
  u.g.position.y=m.drop?dropY(m.p.y,y,q):m.high?(v=>v+(y-v)*smooth((q-.66)/.34))(m.p.y+(Math.max(m.p.y,y)+m.arc-m.p.y)*smooth(q/.3)):u.g.position.y+m.arc*4*e*(1-e);
  u.g.quaternion.copy(m.q).slerp(u.to.q,m.drop?smooth((q-.05)/.45):m.high?smooth((q-.2)/.52):e);u.g.scale.setScalar(m.s+(u.to.s-m.s)*e);
  if(m.hit&&q>=.78){m.hit();m.hit=null}
  if(q>=1){u.mv=null;u.g.position.copy(u.to.p);u.g.quaternion.copy(u.to.q);detail(u,u.to.full)}
}
// Cards that lie on each other move as one block, or they would cut through each other. Returns a path for each card.
const spin=new Q4(),spun=new V3(),near2=(p,x,w=70)=>Math.abs(p.x-x)<w&&Math.abs(p.z-Z.mid)<48;
function block(list,ends,arc){ // turns a pile over sideways, from where it lies to `ends`
  const ys=list.map(u=>u.g.position.y),c0=(Math.min(...ys)+Math.max(...ys))/2,ye=ends.map(e=>e.p.y),c1=(Math.min(...ye)+Math.max(...ye))/2,x1=ends.reduce((a,e)=>a+e.p.x,0)/ends.length,flat=turn(-Math.PI/2,0,false);
  return list.map((u,i)=>{const p0=u.g.position.clone(),q0=u.g.quaternion.clone(),off=ys[i]-c0,end=c1-ye[i],to=ends[i],rest=new Q4().setFromAxisAngle(AZ,Math.PI).invert().multiply(to.q).multiply(flat.clone().invert()),yaw=new Q4();
    return(q,g)=>{const a=smooth(q/.24),e=smooth((q-.2)/.8);if(e<=0){g.position.lerpVectors(p0,spun.set(0,p0.y,Z.mid),a);g.quaternion.copy(q0).slerp(flat,a);return}
      spin.setFromAxisAngle(AZ,Math.PI*e);spun.set(0,off+(end-off)*e,0).applyQuaternion(spin);
      g.position.set(x1*e+spun.x+(to.p.x-x1)*e,c0+(c1-c0)*e+arc*4*e*(1-e)+spun.y,Z.mid+(to.p.z-Z.mid)*e);g.quaternion.copy(spin).multiply(yaw.identity().slerp(rest,e)).multiply(flat);g.scale.setScalar(1)}});
}
// A pile taken into a hand: it tips over as one block in front of that hand, then the cards slide to their places side by side.
function scoop(list,ends){
  const n=list.length,c0=new V3(),c1=new V3();list.forEach((u,i)=>{c0.add(u.g.position);c1.add(ends[i].p)});c0.divideScalar(n);c1.divideScalar(n);c1.y+=26;c1.z*=.9;
  const whole=ends[n>>1].q.clone().multiply(lie(0,0,0,0,true).q.invert()),none=new Q4();
  return list.map((u,i)=>{const p0=u.g.position.clone(),q0=u.g.quaternion.clone(),s0=u.g.scale.x,off=p0.clone().sub(c0),mid=new V3(),q1=new Q4();
    return(q,g)=>{const a=smooth(q/.6),b=smooth((q-.55)/.45);spin.copy(none).slerp(whole,smooth((q-.12)/.46));mid.copy(off).applyQuaternion(spin).add(spun.lerpVectors(c0,c1,a));mid.y+=50*4*a*(1-a);
      q1.copy(spin).multiply(q0);g.position.copy(mid).lerp(ends[i].p,b);g.quaternion.copy(q1).slerp(ends[i].q,b);g.scale.setScalar(s0+(ends[i].s-s0)*b)}});
}
// Brings every card back into one deck: first all of them turn face down, then each flies on a level of its own.
let gathering=0;
async function gather(id){gathering++;try{return await collect(id)}finally{gathering--}}
async function collect(id){
  const L=[...cards.values()],end=(u,p,q)=>({p,q,s:u.g.scale.x,full:true}),start=(u,to,path,dur)=>go(u,to,{path,dur,force:true}),up=u=>nz.set(0,0,1).applyQuaternion(u.g.quaternion).y;
  for(const u of L){u.mv=null}
  const swing=(list,pivot,angle,lift)=>{for(const u of list){const p0=u.g.position.clone().sub(pivot),q0=u.g.quaternion.clone(),at=(e,g)=>{spin.setFromAxisAngle(AX,angle*e);g.position.copy(p0).applyQuaternion(spin).add(pivot);g.position.y+=lift*e;g.quaternion.copy(spin).multiply(q0)},g={position:new V3(),quaternion:new Q4()};at(1,g);start(u,end(u,g.position,g.quaternion),(q,t)=>at(smooth(q),t),340)}};
  const mine=L.filter(u=>u.g.position.z>200),foe=L.filter(u=>u.g.position.z<-205),pile=L.filter(u=>near2(u.g.position,0)&&up(u)>0).sort((a,b)=>a.g.position.y-b.g.position.y),rest=L.filter(u=>up(u)>0&&!mine.includes(u)&&!foe.includes(u)&&!pile.includes(u));
  const tiltNow=u=>{const n=nz.set(0,0,1).applyQuaternion(u.g.quaternion);return Math.atan2(n.z,n.y)}; // from up (0) towards the viewer
  if(mine.length)swing(mine,new V3(0,60,262),Math.PI-tiltNow(mine[0]),60);
  if(foe.length){const a=tiltNow(foe[0]);swing(foe,new V3(0,38,-232),a<0?-Math.PI-a:Math.PI-a,40)}
  if(pile.length){const top=pile.length-1,ends=pile.map((u,i)=>{const e=lie(0,0,Z.mid,0,false);e.p.y=pile[top-i].g.position.y;return e});block(pile,ends,70).forEach((f,i)=>start(pile[i],ends[i],f,340))}
  for(const u of rest)go(u,end(u,u.g.position.clone(),u.g.quaternion.clone().multiply(turn(0,0,true))),{force:true,dur:320,arc:46});
  if(mine.length||foe.length||pile.length||rest.length){await wait(350);if(id!==run)return null}
  L.sort((a,b)=>a.g.position.y-b.g.position.y);
  L.forEach((u,i)=>{const to=stack(i),p0=u.g.position.clone(),q0=u.g.quaternion.clone(),s0=u.g.scale.x,y=Math.max(30,L[0].g.position.y)+i*3.4;
    start(u,to,(q,g)=>{const e=smooth((q-.22)/.52);g.position.lerpVectors(p0,to.p,e);g.position.y=(v=>v+(to.p.y-v)*smooth((q-.68)/.32))(p0.y+(y-p0.y)*smooth(q/.34));g.quaternion.copy(q0).slerp(to.q,e);g.scale.setScalar(s0+(1-s0)*smooth(q/.34))},600)});
  await wait(620);return id===run?L:null;
}
let sounded=false,puffAt=0;const puffs=[];for(let i=0;i<30;i++){const a=i/30*Math.PI*2+rnd(i,1)*.15;puffs.push({x:Math.max(-40,Math.min(40,Math.cos(a)*60)),z:Math.max(-55,Math.min(55,Math.sin(a)*78)),vx:Math.cos(a)*(30+rnd(i,2)*50),vz:Math.sin(a)*(30+rnd(i,3)*50),vy:50+rnd(i,4)*60,s:1.8+rnd(i,5)*2,c:i%4?'#4b7a41':'#d9a066'})}
const puff=build(puffs.map(v=>({x:0,y:0,z:0,w:1,h:1,d:1,c:v.c})),true);puff.frustumCulled=false;puff.visible=false;S.add(puff);
function thud(){if(!sounded){sounded=true;sfxCardPlace()}if(still)return;const t0=puffAt=now;fx.push(()=>{if(puffAt!==t0)return false;shade=true;const t=(now-t0)/1000;puff.visible=t<.6;
  if(puff.visible){puffs.forEach((v,i)=>{const e=v.s*(1-t/.6);o.position.set(v.x+v.vx*t,Math.max(1,1+v.vy*t-150*t*t),Z.mid+v.z+v.vz*t);o.scale.set(e,e,e);o.updateMatrix();puff.setMatrixAt(i,o.matrix)});puff.instanceMatrix.needsUpdate=true}return t<.6})}
const blade=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:0xffffff}));blade.visible=false;blade.rotation.y=.5;S.add(blade);
function slice(y,war=0){places.cheer(war?3:1);if(still)return wait(200);const t0=now,big=war?1.35:1;if(war)burst(14+war*5,HEAT[heat(war)],90+war*14,y);
  fx.push(()=>{const q=(now-t0)/260;blade.visible=q<1;const w=150*big*Math.sin(Math.PI*clamp(q));blade.scale.set(w,2.5*big,5*big);blade.position.set((q-.5)*170,y+14-q*12,Z.mid+(.5-q)*90);return q<1});return wait(280)}

/* ---------- Effects of the special cards: loose blocks around the pile ---------- */
// Every block has a path: f(q) gives x, y, z and its three sizes for q from 0 to 1.
const MAXB=420,bits=new THREE.InstancedMesh(box,new THREE.MeshBasicMaterial(),MAXB),loose=[];bits.setColorAt(0,k.set('#fff'));bits.count=0;bits.frustumCulled=false;S.add(bits);
function bit(c,dur,delay,f){if(loose.length<MAXB)loose.push({c,dur,t0:now+delay,f});if(loose.length===1)fx.push(flow)}
function flow(){
  let n=0;for(let i=loose.length-1;i>=0;i--){const b=loose[i],q=(now-b.t0)/b.dur;if(q>=1){loose.splice(i,1);continue}if(q<0)continue;
    const[x,y,z,a,h,d]=b.f(q);if(a<=.05||h<=.05)continue;o.position.set(x,y,z);o.scale.set(a,h,d);o.updateMatrix();bits.setMatrixAt(n,o.matrix);bits.setColorAt(n,k.set(b.c));n++}
  bits.count=n;bits.instanceMatrix.needsUpdate=true;bits.instanceColor.needsUpdate=true;return loose.length>0;
}
o.rotation.set(0,0,0);
// A point on the outline of a card that has grown by g on every side, u from 0 to 1.
function rim(u,g){const w=42+g,h=57+g,l=4*(w+h);let a=(u%1)*l;if(a<2*w)return[a-w,-h];a-=2*w;if(a<2*h)return[w,a-h];a-=2*h;if(a<2*w)return[w-a,h];return[-w,h-(a-2*w)]}
function wave(c,{from=2,to=70,n=40,high=8,dur=560,delay=0,size=10}){for(let i=0;i<n;i++)bit(c,dur,delay,q=>{const e=1-(1-q)*(1-q),[x,z]=rim(i/n,from+(to-from)*e),h=high*Math.sin(Math.PI*q)*(.7+.3*rnd(i,n));const a=size*(1-q*.35);return[x,h/2,Z.mid+z,a,h,a]})}
function burst(n,colors,up,y=0){for(let i=0;i<n;i++){const[x,z]=rim(Math.random(),0),a=Math.random(),v=.5+Math.random()*.9,dx=x*v*1.2,dz=z*v*.9,s=4+a*6,T=.62+a*.25;
  bit(colors[i%colors.length],T*1000,0,q=>{const t=q*T,e=s*(1-q*q);return[x+dx*t*1.6,Math.max(e/2,y+4+up*(.7+a*.6)*t-190*t*t),Z.mid+z+dz*t*1.6,e,e,e]})}}
let shakeAt=-1e9,shakeFor=1,shakeBy=0;
function shake(by,ms){shakeAt=now;shakeBy=by;shakeFor=ms;fx.push(()=>{look();return now<shakeAt+shakeFor+40})}
// A battle gets hotter with every round: tan, orange, red, then almost white. From round 4 on only the amount still grows.
const HEAT=[['#d9a066','#8f563b'],['#e8863c','#d9a066'],['#d95763','#e8863c'],['#fff1c9','#d95763','#e8863c']],heat=n=>Math.min(HEAT.length,Math.max(1,n))-1;
function battle(n){
  places.cheer(n);
  const r=Math.min(n,7),c=HEAT[heat(n)];
  for(let w=0;w<Math.min(3,1+Math.floor(r/2));w++)wave(c[w%c.length],{to:52+r*9,n:36+r*3,high:14+r*4,size:9+r*.9,dur:480+r*30,delay:w*120});
  burst(8+r*7,c,85+r*13,gameState.pile.length*PITCH*.4);shake(1.2+r*.9,200+r*35);
  try{sfxTone(92+r*9,.22+r*.03,'sawtooth',0,.07+r*.008);sfxTone(184+r*34,.1,'square',.03,.05)}catch(e){}
}
// Small flames stand around the pile for as long as the battle lasts, one step higher each round.
const flames=new THREE.InstancedMesh(box,new THREE.MeshBasicMaterial(),40);flames.setColorAt(0,k.set('#fff'));flames.count=0;flames.frustumCulled=false;flames.visible=false;S.add(flames);
let warNow=0,warShown=0,flameAt=0;
function burn(){
  if(!warShown&&!warNow)return;if(now-flameAt<80)return;flameAt=now;dirty=true;
  warShown+=Math.sign(warNow-warShown)*Math.min(Math.abs(warNow-warShown),warNow?.5:Math.max(.34,warShown*.2));
  const r=Math.min(warShown,7),n=Math.min(40,Math.round(r?10+r*4:0)),c=HEAT[heat(Math.ceil(warShown))],beat=still?0:Math.floor(now/80);
  for(let i=0;i<n;i++){const[x,z]=rim((i+.5)/n,11),h=Math.max(1.5,(8+r*3.4)*Math.min(1,r)*(.45+.55*rnd(i,beat%97)));o.position.set(x,h/2,Z.mid+z);o.scale.set(7,h,7);o.updateMatrix();flames.setMatrixAt(i,o.matrix);flames.setColorAt(i,k.set(c[Math.floor(rnd(i,beat%53+7)*c.length)]))}
  flames.count=n;flames.visible=n>0;flames.instanceMatrix.needsUpdate=true;flames.instanceColor.needsUpdate=true;
}
// The 7 and the cards it bows only move the real cards. A nudged card always ends where it was; a real move takes over at once.
function nudge(u,dur,delay,f){const t0=now+delay;fx.push(()=>{if(u.mv||!u.to)return false;if(now<t0)return true;const q=(now-t0)/dur;shade=true;u.g.position.copy(u.to.p);if(q>=1)return false;const[x,y,z]=f(q);u.g.position.x+=x;u.g.position.y+=y;u.g.position.z+=z;return true})}
// 3: the card it copies stays out under it, in a soft light, with its number on gold, until the pile changes.
const glowMap=(()=>{const w=28,h=34,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=Math.max(0,Math.abs(x-13.5)*5-36),dy=Math.max(0,Math.abs(y-16.5)*5-51),a=clamp(1-Math.hypot(dx,dy)/32);g.fillStyle=`rgba(255,214,110,${(Math.round(a*a*6)/6*.85).toFixed(2)})`;g.fillRect(x,y,1,1)}
  const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t})();
const halo=new THREE.Mesh(new THREE.PlaneGeometry(140,170),new THREE.MeshBasicMaterial({map:glowMap,transparent:true,depthWrite:false,opacity:0}));
const tab=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0xffc94d,transparent:true,depthWrite:false,opacity:0}));
halo.visible=tab.visible=false;S.add(halo,tab);
let glowId=null,glowWant=null,glowAt=0,glow=0,glowT=0;
function glowOn(c,delay){glowWant=c?c.id:null;glowAt=now+delay}
function shine(){
  const dt=Math.min(100,now-glowT);glowT=now;if(!playing&&!showing)glowWant=null;
  if(glowId===null&&glowWant===null)return;
  const on=glowWant!==null&&now>=glowAt;if(glow<=0){if(!on){if(glowId!==null){glowId=null;halo.visible=tab.visible=false;dirty=true}return}glowId=glowWant}
  const u=cards.get(glowId),to=on&&glowId===glowWant&&u?1:0;if(glow===to&&!(u&&u.mv))return;
  glow=still||!u?to:to?Math.min(1,glow+dt/380):Math.max(0,glow-dt/180);dirty=true;if(!u){halo.visible=tab.visible=false;return}
  const e=smooth(glow),[x,y,w,h]=deckNow==='kerenelpixel'?[1,3,12,23]:[1,14,13,19];
  halo.visible=tab.visible=glow>0;halo.material.opacity=e;tab.material.opacity=e*.9;
  halo.quaternion.copy(u.g.quaternion);halo.position.set(0,0,-1.9).applyQuaternion(u.g.quaternion).add(u.g.position);halo.scale.setScalar(.86+.14*e);
  tab.quaternion.copy(u.g.quaternion);tab.position.set(x+w/2-40,55-y-h/2,(PAPER+INK)/2).applyQuaternion(u.g.quaternion).add(u.g.position);tab.scale.set(w,h,1);
}
// 7: the cards that are now too high bow for a moment in the hand of the one who has to answer.
// The card itself shrinks in the same movement, with a small high sound, so you see that it is the one doing it.
// The other player's hand bows as a whole, so it never tells which cards are in it.
const BOW=q=>smooth(q/.22)*(1-smooth((q-.66)/.34));
function shrink(u){const t0=now,m=u.mv;fx.push(()=>{if(u.mv&&u.mv!==m)return false;const q=(now-t0)/900;shade=true;u.g.scale.setScalar(u.to.s*(q<1?1-.34*BOW(q):1));return q<1})}
function bow(who,cs){
  for(const c of cs)shrink(cards.get(c.id));
  try{sfxTone(988,.07,'triangle',.03,.05);sfxTone(1319,.1,'triangle',.1,.045)}catch(e){}
  const w=who==='player'?'ai':'player',zone=getActiveZoneCards(gameState[w]);if(zone.zone==='faceDown')return;
  const hidden=zone.zone==='hand'&&w==='ai',list=(zone.zone==='hand'&&w==='player'?hand:zone.cards).filter(c=>hidden||!canPlayGroup(gameState,c.rank));
  const d=w==='player'?1:-1;
  list.forEach((c,i)=>nudge(cards.get(c.id),900,i*28,q=>{const e=BOW(q);return zone.zone==='hand'?[0,(hidden?-11:-34*Math.cos(tilt))*e,hidden?0:34*Math.sin(tilt)*e]:[0,0,13*d*e]}));
}
// 2: the light goes out around it, a slow swell passes through every card on the table, and the light returns.
const bright=new THREE.MeshBasicMaterial({vertexColors:true});let hush=0,hushAt=0;
function silence(cs){
  const t0=hushAt=now,own=new Set(cs.map(c=>c.id)),under=new Set(gameState.pile.map(c=>c.id)),dur=1250;
  fx.push(()=>{const q=(now-t0)/dur,on=hushAt===t0&&q<1;if(hushAt===t0)hush=on?.82*smooth(q/.16)*(1-smooth((q-.55)/.45)):0;look();
    for(const id of own){const u=cards.get(id);if(u)u.front.material=on?bright:lit}return on});
  for(const u of cards.values())if(!under.has(u.id)&&u.to&&!u.mv){const d=Math.hypot(u.to.p.x,u.to.p.z-Z.mid);nudge(u,620,120+d*1.7,q=>[0,15*Math.sin(Math.PI*q)**2,0])}
  try{sfxTone(98,.9,'sine',0,.1);sfxTone(147,.7,'sine',.12,.05)}catch(e){}
}
// 8: a brick wall goes up, row by row, in front of the player who is skipped, then sinks away.
const BRICK=['#a14a38','#b4573f','#8f3f33','#a9503a'];
function wall(z,rows){
  const W=23,H=14,N=8,life=1650;
  for(let r=0;r<rows;r++)for(let i=0;i<N+r%2;i++){
    const odd=r%2,half=odd&&(i===0||i===N),w=half?W/2:W,x=(i-(N-1)/2)*W-(odd?W/2:0)+(half?(i?-W/4:W/4):0),delay=r*85+i*16,c=BRICK[Math.floor(rnd(i+3,r+5)*4)],out=(rows-1-r)*35;
    const at=(dy,h,d,g)=>q=>{const t=q*(life-delay),f=clamp(t/110),e=smooth((t-(life-delay-330+out*.6))/220);return[x,(r*H+dy+(1-f*f)*34)*(1-e)-e*6,z,(w-g)*(1-e*.15),h*(1-e*.6),d]};
    bit(c,life-delay,delay,at(H/2,H-1.6,11,1.6));bit('#d08a6c',life-delay,delay,at(H-1,1,11.4,2.4)); // a lighter top edge
  }
  for(let r=0;r<rows;r++)try{sfxTone(150+r*22,.05,'square',r*.085+.1,.045)}catch(e){}
}
// What a card does on landing. `who` played it, `war` is the round of the battle it is part of.
function strike(who,cs,war){
  if(still)return;const rank=cs[0].rank,acts=cs[0].effectiveRank||rank;let later=0;
  if(rank==='3'&&(acts!=='3'||war)){const c=gameState.pile.slice(0,-cs.length).reverse().find(c=>c.rank===acts);if(c)later=420}
  const id=run,then=f=>later?wait(later).then(()=>{if(id===run)f()}):f();
  if(war)then(()=>battle(war));
  else if(acts==='2')then(()=>silence(cs));
  else if(acts==='7')then(()=>bow(who,cs));
  else if(acts==='8')then(()=>wall(who==='player'?-70:62,Math.min(6,3+cs.length)));
}

/* ---------- One minute for a turn, in ranked matches and in Nightmare ---------- */
const TURN=30000,timed=()=>playing&&(role?!!net&&net.ranked:difficulty==='nightmare');
const glassG=new THREE.Group(),turnG=new THREE.Group(),BULB=[22,22,19,14,8],STEP=5.2;glassG.visible=false;turnG.add(glassG);S.add(turnG);
const sand=new THREE.InstancedMesh(box,new THREE.MeshBasicMaterial(),12),pane=new THREE.MeshLambertMaterial({color:0xcbdbfc,transparent:true,opacity:.26,depthWrite:false});
{const w=[];for(const y of[-1,1])w.push({x:0,y:y*31,z:0,w:34,h:6,d:34,c:'#8f563b'},{x:0,y:y*27.4,z:0,w:28,h:1.6,d:28,c:'#d9a066'});for(const x of[-14,14])for(const z of[-14,14])w.push({x,y:0,z,w:3,h:56,d:3,c:'#70413a'});glassG.add(build(w,true),sand);
  for(const d of[-1,1])BULB.forEach((b,i)=>{const m=new THREE.Mesh(box,pane);m.scale.set(b+2,STEP,b+2);m.position.y=d*(26.6-(i+.5)*STEP);glassG.add(m)});
  sand.frustumCulled=false;sand.setColorAt(0,k.set('#fff'))}
const VOL=BULB.reduce((a,b)=>a+b*b,0);
let clock=null,placed=false,sandAt=-1,lastTick=0,glassZ=0,glassFrom=0,flipT=-1e9;
// Sand left in the top, from 1 to 0. The top empties from above, the bottom fills from below.
function pour(f,run){
  const c=f<1/6?'#d95763':'#f0c060';let n=0;const put=(y,w,h)=>{if(h<.05)return;o.position.set(0,y,0);o.scale.set(w,h,w);o.updateMatrix();sand.setMatrixAt(n,o.matrix);sand.setColorAt(n++,k.set(c))};
  let v=f*VOL;for(let i=4;i>=0;i--){const a=BULB[i]*BULB[i],h=clamp(v/a)*STEP;put(26.6-(i+1)*STEP+h/2,BULB[i]-1,h);v-=a}
  v=(1-f)*VOL;let top=-26.6;BULB.forEach((b,i)=>{const h=clamp(v/(b*b))*STEP;put(-26.6+i*STEP+h/2,b-1,h);if(h>0)top=-26.6+i*STEP+h;v-=b*b});
  if(run&&f>0)put((top+1)/2,1.8,1-top);
  sand.count=n;sand.instanceMatrix.needsUpdate=sand.instanceColor.needsUpdate=true;dirty=true;
}
function startClock(){
  clock=null;if(!timed()||gameState.winner||!gameState.turn)return;const who=gameState.turn;if(!role&&who==='ai')return;
  // The host also watches over a guest who has gone away, a few seconds later so a last-second move still counts.
  clock={who,end:now+TURN,fire:now+TURN+(who==='ai'?4000:0)};lastTick=10;sandAt=-1;
  glassZ=Z[who==='player'?'me':'ai']-10;glassFrom=placed?turnG.position.z:glassZ;flipT=now;placed=true; // until the first turn it has no place on the table, so it stays hidden
}
// The time is up: the lowest normal card that fits is played, or the pile is taken.
function forced(who){
  const p=gameState[who],z=getActiveZoneCards(p);if(z.zone==='done')return null;
  if(z.zone==='faceDown')return{kind:'faceDown',cardId:z.cards[0].id};
  const c=z.cards.filter(c=>canPlayGroup(gameState,c.rank)).sort((a,b)=>isSpecial(a.rank)-isSpecial(b.rank)||RANK_VALUE[a.rank]-RANK_VALUE[b.rank])[0];
  if(c)return{kind:'play',cardIds:[c.id]};
  return z.zone==='faceUp'?{kind:'takeFaceUp',cardId:z.cards[0].id}:{kind:'take'};
}
function timeUp(){
  const who=clock.who;if(busy||sending||(who==='ai'&&role!=='host'))return;const m=forced(who);if(!m)return;clock.fire=now+6000;
  if(who==='ai'){act('ai',()=>resolve(gameState,m));return}
  if(drag){drag=null}selected=[];groupId=null;choosing=false;toast('timeUp');
  const all=[...gameState.player.hand,...gameState.player.faceUp,...gameState.player.faceDown],c=all.find(c=>c.id===(m.cardId||(m.cardIds||[])[0]));
  if(role==='guest')return offer(m,m.kind==='play'?[c]:undefined);
  act('player',()=>m.kind==='play'?playGroup(gameState,'player',[c]):m.kind==='faceDown'?tryFaceDownCard(gameState,'player',c):forceTakePile(gameState,'player',m.kind==='takeFaceUp'?c:undefined));
}
function runClock(){
  const on=placed&&timed()&&!gameState.winner&&!!gameState.turn;if(glassG.visible!==on){glassG.visible=on;dirty=shade=true}
  const e=$('nClock');if(!on||!clock){if(!e.hidden){e.hidden=true;dirty=true}if(!on)clock=null;return}
  const left=Math.max(0,clock.end-now),sec=Math.ceil(left/1000),x=-(HX-(P?13:36)),q=clamp((now-flipT)/620);
  if(turnG.userData.q!==q||turnG.position.x!==x){turnG.userData.q=q;turnG.position.set(x,(P?30:38)+(still?0:Math.sin(Math.PI*q)*26),glassFrom+(glassZ-glassFrom)*(still?1:smooth(q)));glassG.rotation.z=still?0:Math.PI*(1-smooth(q));turnG.scale.setScalar(P?.7:1.1);turnG.rotation.x=-tilt*.85; // it leans back, so you see it from the front
    dirty=shade=true}
  const f=left/TURN,mark=Math.ceil(f*240);if(mark!==sandAt){sandAt=mark;pour(f,left>0)}
  if(e.dataset.s!==sec+''){e.dataset.s=sec;e.textContent=sec;e.classList.toggle('hurry',sec<=10)}
  if(sec>10){if(!e.hidden){e.hidden=true;dirty=true}} // the sand says enough until the last ten seconds
  else if(e.hidden||dirty){e.hidden=false;pin.set(x,0,turnG.position.z+(P?40:54)).project(C);e.style.transform=`translate(${((pin.x+1)/2*VW).toFixed(1)}px,${((1-pin.y)/2*VH).toFixed(1)}px) translate(-50%,-50%)`}
  if(clock.who==='player'&&sec<=10&&sec<lastTick+1&&sec>0){lastTick=sec-1;try{sfxTone(sec<=3?880:660,.05,'square',0,.035)}catch(e){}}
  if(now>=clock.fire)timeUp();
}

/* ---------- Whose turn it is: a strip of light on the wooden edge, on the side of the one who plays ---------- */
const edges={player:[],ai:[]},lightNow={player:0,ai:0};
for(const w of['player','ai'])for(let i=-9;i<=9;i++){const m=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:w==='player'?'#ffd060':'#8f9fe0'}));m.userData.i=Math.abs(i);m.userData.x=i;m.visible=false;S.add(m);edges[w].push(m)}
let turnT=0;
function turnLight(){
  const dt=Math.min(100,now-turnT);turnT=now;
  for(const w of['player','ai']){const to=playing&&!gameState.winner&&gameState.turn===w?1:0,v=lightNow[w];if(v===to&&!(to&&edges[w].hx!==HX))continue;edges[w].hx=HX;
    lightNow[w]=still?to:to?Math.min(1,v+dt/420):Math.max(0,v-dt/220);dirty=true;
    // it spreads from the middle, block by block
    for(const m of edges[w]){const q=clamp(lightNow[w]*1.9-m.userData.i/10);m.visible=q>0;m.position.set(m.userData.x*HX/9.8,9.6,w==='player'?HZ-3:3-HZ);m.scale.set(HX/9.8-3,2.6*q,6*q)}}
}

/* ---------- The tutorial: a real game with a fixed deal, one thing to learn per move ---------- */
// Each step: what you play, then what the other player answers. 'end' jumps to the last cards of a game.
const LESSON=[['5','K'],['take','6'],['99','J'],['K','A'],['2','7'],['5','J'],['3','K'],['10'],['8'],['QQ','Q'],['Q','end'],['9','K'],['blind']];
let learn=0; // the number of the step, from 1; 0 outside the tutorial
const lesson=()=>LESSON[learn-1]||[],wantRank=()=>{const w=lesson()[0]||'';return w==='10'?w:w.length>2?'':w[0]},wanted=c=>learn&&c.rank===wantRank();
function rigged(){
  const g=createGame(),all=shuffle(buildDeck()),get=r=>all.splice(all.findIndex(c=>c.rank===r),1)[0],low=()=>all.splice(all.findIndex(c=>c.rank==='4'||c.rank==='6'||c.rank==='5'),1)[0];
  const row=l=>l.map((r,slot)=>Object.assign(get(r),{slot})),draws='7 A 7 J 2 K 10 Q 3 . 8 . Q Q Q . . .'.split(' ');
  g.player={hand:['5','9','9'].map(get),faceUp:row(['6','9','J']),faceDown:row(['8','10','5'])};g.ai={hand:['K','6','J'].map(get),faceUp:row(['8','4','J']),faceDown:row(['6','5','8'])};
  const top=draws.map(r=>r==='.'?null:get(r)).map(c=>c||low());
  return Object.assign(g,{deck:[...all,...top.reverse()],turn:'player',log:[]});
}
async function lastCards(){ // only the cards for the last two moves stay on the table
  const g=gameState,keep=(a,r)=>{const k=a.find(c=>c.rank===r);g.discardOut.push(...a.filter(c=>c!==k));return k?[k]:[]};
  const k=[...g.ai.hand,...g.deck].find(c=>c.rank==='K'),rest=a=>a.filter(c=>c!==k);
  g.discardOut.push(...rest(g.deck),...g.player.hand,...rest(g.ai.hand));g.deck=[];g.player.hand=[];g.ai.hand=k?[k]:[];
  g.player.faceUp=keep(g.player.faceUp,'9');g.player.faceDown=keep(g.player.faceDown,'10');
  sfxShuffle(8);busy=true;ui();await show(snap(),{gap:14});
}
async function nextLesson(id){
  const[,foe]=lesson();
  if(foe==='end'){await lastCards();if(id!==run)return}
  else if(foe){ui();await wait(700);if(id!==run)return;busy=false;const cs=[gameState.ai.hand.find(c=>c.rank===foe)];learn=-learn;act('ai',()=>playGroup(gameState,'ai',cs));return}
  learn++;busy=false;show(snap());ui();
}

/* ---------- From the rules to the table ---------- */
let role=null,net=null,playing=false,showing=false,sending=0,optimistic=null,queue=[],nextMove=null;
let hand=[],groupId=null,choosing=false,busy=false,cur=0,keys=false,seen=null,run=0;
const has=(a,c)=>a.some(q=>q.id===c.id);
const isSel=c=>selected.some(s=>s.id===c.id);
const snap=()=>({deck:[...gameState.deck],pile:[...gameState.pile],discardOut:[...gameState.discardOut],cutBatches:[...gameState.cutBatches],winner:gameState.winner,war:gameState.war&&!gameState.winner?gameState.war.round||1:0,player:copy(gameState.player),ai:copy(gameState.ai)});
const copy=p=>({hand:[...p.hand],faceUp:[...p.faceUp],faceDown:[...p.faceDown]});
function show(v,opt={}){
  const apart=opt.drop&&opt.drop.length>1&&cards.get(opt.drop[0]).g.position.z<-200?210:180; // cards played together follow each other, far enough apart to turn over
  seen=v;const m=poses(v),src=copied(v.pile);let end=0,i=0;glowOn(src,opt.drop&&src?600+opt.drop.length*apart-apart:0);
  const was=id=>cards.get(id).g.position,swept=v.discardOut.map(c=>c.id).filter(id=>near2(was(id),0,58)).sort((a,b)=>was(a).y-was(b).y);
  if(swept.length){const L=swept.map(id=>cards.get(id)),ends=swept.map(id=>m.get(id));block(L,ends,90).forEach((path,i)=>{end=Math.max(end,go(L[i],ends[i],{path,dur:560,force:true}))})}
  const taken=[...m.keys()].filter(id=>near2(was(id),0,58)&&Math.abs(m.get(id).p.z)>200).sort((a,b)=>was(a).y-was(b).y);
  if(taken.length>1){const L=taken.map(id=>cards.get(id)),ends=taken.map(id=>m.get(id));scoop(L,ends).forEach((path,i)=>{end=Math.max(end,go(L[i],ends[i],{path,dur:760,force:true}))})}else taken.length=0;
  const key=id=>near2(was(id),0,58)&&!near2(m.get(id).p,0,58)?900-was(id).y:m.get(id).p.y,keys0=new Map([...m.keys()].map(id=>[id,key(id)]));
  const order=[...m.keys()].filter(id=>{const a=cards.get(id).to,b=m.get(id);return!taken.includes(id)&&!swept.includes(id)&&(!a||a.p.distanceTo(b.p)>30)}).sort((a,b)=>keys0.get(a)-keys0.get(b));
  const rank=new Map(order.map((id,n)=>[id,n])),gap=opt.gap??Math.min(70,500/Math.max(1,order.length));
  for(const[id,p]of m){if(swept.includes(id)||taken.includes(id))continue;const u=cards.get(id),n=opt.drop?opt.drop.indexOf(id):-1;
    // the hand closes up in one movement, so its cards keep their order
    if(n<0&&u.to&&u.to.p.z>200&&p.p.z>200&&!u.mv&&u.g.position.y<110){end=Math.max(end,go(u,p,{arc:0,dur:280,delay:opt.drop?(opt.drop.length-1)*apart+220:0}));continue}
    end=Math.max(end,n>=0?go(u,p,{drop:true,delay:n*apart,hit:n===opt.drop.length-1?()=>{thud();if(opt.hit)opt.hit()}:null}):go(u,p,{delay:src&&src.id===id&&opt.drop?470+opt.drop.length*apart:rank.has(id)?rank.get(id)*gap:0,arc:opt.arc}))}
  paint();return wait(end+20);
}
function paint(){ // greyed cards in Easy, as in the game
  const on=myTurn()&&getActiveZoneCards(gameState.player).zone==='hand';
  for(const c of gameState.player.hand)cards.get(c.id).front.material=mode()==='easy'&&on&&(learn?!wanted(c):!canPlayGroup(gameState,c.rank))?dim:lit;
  for(const z of[gameState.pile,gameState.discardOut,gameState.ai.hand,gameState.player.faceUp])for(const c of z)cards.get(c.id).front.material=lit;
  dirty=true;
}
const myTurn=()=>playing&&gameState.turn==='player'&&!gameState.winner&&!busy&&!sending&&game.input.enabled;
let note='',noteUntil=0,toastAt=0;
function showToast(msg,opt={}){const e=$('toast'),at=toastAt=now+(opt.duration||1600);e.textContent=msg;e.className=opt.borderColor===0x5fdc7a?'good':'';e.hidden=false;wait(at-now).then(()=>{if(toastAt===at)e.hidden=true})}
const toast=key=>showToast(t(key));
function ui(){
  if(!playing)return;
  const zone=getActiveZoneCards(gameState.player),pile=gameState.pile.length,empty=!gameState.turn,set=(id,show,txt)=>{$(id).hidden=!show;if(txt!==undefined)$(id).textContent=txt};
  $('status').textContent=empty?t('onlineWaitingTitle'):gameState.winner?t(gameState.winner==='player'?'statusWin':'statusLose'):gameState.turn==='ai'?t('statusAITurn'):choosing?t('statusChooseFaceUp'):t('turnYou');
  const tip=selected.length&&I18N[lang]['tutorialBubble'+selected[0].rank],lines=now<noteUntil?[[note]]:tip?[[selected[0].rank+': '+t('tutorialBubble'+selected[0].rank)]]
    :gameState.log.slice(-2).map(l=>[t(l.key,l.params),/^logBonus(8|Replay)/.test(l.key)]);
  $('log').replaceChildren(...lines.map(([x,hot])=>{const e=document.createElement('span');e.textContent=x;if(hot)e.className='hot';return e}));
  hud.classList.toggle('learn',!!learn);hud.classList.toggle('net',!!(role&&net&&net.name));if(learn&&now>=noteUntil)$('log').textContent=learn>0&&myTurn()?t('learnSteps')[learn-1]||'':'';
  set('turns',!empty,learn?`${Math.abs(learn)}/${LESSON.length}`:gameState.turnCount);
  const war=gameState.war&&!gameState.winner;$('flag').className=war?'war':'';
  set('flag',!gameState.winner&&(war||gameState.forceMax!==null),war?t('battle',{n:gameState.war.round||1,turn:VH<=480?'':t(gameState.turn==='player'?'turnYou':'turnAI')}).replace(/[\s:]+$/,''):t('forceConstraint'));
  const mine=myTurn(),stuck=!choosing&&pile>0&&((zone.zone==='hand'||zone.zone==='faceUp')&&!zone.cards.some(c=>canPlayGroup(gameState,c.rank)));
  const wasPlay=document.activeElement===$('play')||document.activeElement===$('take');
  set('play',mine&&!gameState.winner&&!choosing&&zone.zone!=='faceDown',t('btnPlay'));$('play').disabled=!mine||!selected.length;
  const canTake=(!learn||lesson()[0]==='take')&&(pile>0||choosing)&&(mode()!=='nightmare'||stuck||choosing);
  set('take',mine&&!gameState.winner,t(choosing?'btnCancel':'btnTake'));$('take').disabled=!mine||!canTake;$('take').classList.toggle('pulse',mine&&stuck);
  if(wasPlay&&document.activeElement===document.body)el.focus();
  const over=!!gameState.winner&&!busy;hud.classList.toggle('over',over);set('end',over);$('endWord').dataset.vt=gameState.winner==='player'?'win':'lose';$('endWord').textContent=t(gameState.winner==='player'?'victory':'defeat');$('endTurns').textContent=learn?t('learnDone'):gameState.left?t('foeLeft'):t('turnsSubtitle',{n:gameState.turnCount});
  $('again').style.display=gameState.left?'none':'';$('again').textContent=t(learn?'menuVsAI':'btnReplay');$('leave').textContent=t('btnBackToMode');
  gloom(over?.62:0);Blocks.stir();counts();
}
const pin=new V3();
// The card counts are part of the felt: under the deck and the cut cards, and to the right of the pile.
const TOLD={fr:['tas','main'],nl:['stapel','hand'],pl:['stos','ręka'],en:['pile','hand']};
let painted='',counted=null;
function paintCounts(deck,pile,cut,foe){
  const key=[deck,pile,cut,foe,P,lang].join();if(key===painted)return;painted=key;const list=[],u=P?3:4;
  const put=(lines,x,z,u)=>Blocks.runs(lines,(a,b,w)=>list.push({x:x+(a+w/2)*u,y:0,z:z-(b+.5)*u,w:w*u,h:1.4,d:u,c:'#f0c65c'}));
  if(deck)put([String(deck)],P?135:DX,P?80:76,u);
  if(foe){put([String(foe)],P?-138:-148,P?Z.ai:Z.ai-8,u);if(!P)put([Blocks.plain(TOLD[lang]?TOLD[lang][1]:'hand')],-148,Z.ai+17,2)}
  if(pile){const x=P?54:(pile>9?78:72);put(P?[...String(pile)]:[String(pile)],x,P?Z.mid-36:Z.mid-6,u);if(!P)put([Blocks.plain(TOLD[lang]?TOLD[lang][0]:'pile')],lang==='nl'?84:78,Z.mid+19,2)}
  if(cut){put([String(cut)],P?-135:-DX,P?80:76,u);if(!P)put([Blocks.plain(t('cutCount',{n:''}))],-DX,99,2)}
  if(counted){S.remove(counted);counted.material.dispose();counted.dispose();counted=null}
  if(list.length){counted=build(list);S.add(counted)}
  for(const[id,n,x]of[['nDeck',deck,deck],['nPile',pile,pile],['nCut',cut,t('cutCount',{n:cut})]]){$(id).hidden=!n;$(id).textContent=x}
  dirty=true;
}
function counts(){
  if(!playing)return;const v=seen||gameState,hide=mode()==='nightmare',n=(id,val,x,y,z,side='-50%')=>{const e=$(id);e.hidden=val===null||!!gameState.winner||!gameState.turn;if(e.hidden)return;e.textContent=val;pin.set(x,y,z).project(C);
    e.style.transform=`translate(${((pin.x+1)/2*VW).toFixed(1)}px,${((1-pin.y)/2*VH).toFixed(1)}px) translate(${side},-50%)`};
  const on=!gameState.winner&&gameState.turn;paintCounts(on?v.deck.length:0,on&&!hide?v.pile.length:0,on?v.discardOut.length:0,on&&!hide&&!(role&&net.name)?v.ai.hand.length:0);
  const who=role&&net.name;let name=null,left=v.ai.hand.length&&!hide?v.ai.hand.length:0;
  if(who){const b=getBanner(net.banner);name=who+(left?` (${left})`:'');const e=$('nAi'),c=net.ranked&&net.elo!=null?eloTier(net.elo).color:'#fff';
    e.style.color=c;Wares.wear(e,net.banner,undefined,true);e.style.webkitTextStroke=b&&isColorTooClose(c,b.color)?'.5px '+darkenColor(b.color):''}
  else{Wares.wear($('nAi'),null);$('nAi').removeAttribute('style')}
  // beside the other player's hand, never on their cards
  if(P)n('nAi',name,0,96,-HZ-58);else n('nAi',name,-Math.max(208,Math.min(40,left>1?HX*1.25/(left-1):0)*(left-1)/2+150)+66,2,-HZ-34,'-100%');
}
// A picture of a small scene with a see-through background, for the banners.
function photo(scene,cam,w,h){
  const ss=2,t=new THREE.WebGLRenderTarget(w*ss,h*ss),a=new Uint8Array(w*h*ss*ss*4),c=document.createElement('canvas'),d=document.createElement('canvas'),old=R.getClearColor(new THREE.Color()),alpha=R.getClearAlpha();
  R.setRenderTarget(t);R.setClearColor(0,0);R.clear();R.render(scene,cam);R.readRenderTargetPixels(t,0,0,w*ss,h*ss,a);R.setRenderTarget(null);R.setClearColor(old,alpha);t.dispose();
  c.width=w*ss;c.height=h*ss;const g=c.getContext('2d'),im=g.createImageData(w*ss,h*ss),row=w*ss*4;for(let y=0;y<h*ss;y++)im.data.set(a.subarray(y*row,(y+1)*row),(h*ss-1-y)*row);g.putImageData(im,0,0);
  d.width=w;d.height=h;const q=d.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,w,h);return d;
}
// The queen of spades and the back of a deck, to show it in the shop. Nothing when the file does not arrive: the flat picture stays.
const samples=new Map();
function sample(id){
  if(!samples.has(id)){const n=samples.size;samples.set(id,(async()=>{try{
    let d=DEFAULT_DECK,q='Q';if(id){const f=await fetch(`voxel/decks/${id}.json?v=${DECK_MARK[id]||''}`);if(!f.ok)throw new Error(f.status);d=await f.json();q='Q'+SUIT_LETTER[SUITS.find(s=>SUIT_LETTER[s]==='S')]}
    return{front:faceGeo(pixels(d[q])),back:faceGeo(pixels(d.back)),n}}catch(e){console.warn('[Danisz] deck not shown',id,e);samples.delete(id);return null}})())}
  return samples.get(id);
}
// Shows one resolved move. `landed` holds cards that already flew to the pile before the other side confirmed them.
// The other player's fist on the table, after taking more than ten cards. Only their arms are ever seen, so nothing moves when you take a pile.
function pound(){try{sfxTone(74,.28,'sine',0,.3);sfxTone(140,.09,'triangle',0,.16)}catch(e){}if(!still)shake(7,300)}
async function animate(who,res,before,id,landed){
  clock=null;
  selected=[];groupId=null;choosing=false;$('play').disabled=$('take').disabled=true;sounded=false;
  if(res.tookPile){
    if(res.fromZone==='faceDown'&&res.card){ // turn the blind card over and leave time to read it
      const z=who==='player'?Z.me:Z.ai;go(cards.get(res.card.id),lie((res.card.slot-1)*SX,40,z,0,true),{force:true});
      await wait(1100);if(id!==run)return}
    warNow=0;sfxShuffle(res.takenCount);if(who==='ai')places.gesture('take',now);await show(snap(),{arc:60});if(id!==run)return;
    if(who==='ai'&&res.takenCount>10){places.gesture('fist',now,pound);await wait(still?0:430)}
  }else{
    const cs=res.cards||[res.card],ids=cs.map(c=>c.id);lay(before,cs);if(who==='ai')places.gesture('play',now);
    const was=before.war,war=gameState.war&&!gameState.winner?gameState.war.round||1:0,hit=()=>{if(!res.replay&&!res.ended)strike(who,cs,war);if(!res.replay)warNow=war};
    if(landed)hit();else await show(before,{drop:ids,gap:0,hit});if(id!==run)return;
    if(res.replay){await wait(still?250:120);sfxShuffle(cs.length);await slice(before.pile.length*PITCH,was);warNow=0;if(id!==run)return;await show(snap(),{arc:90,gap:28})}
    else await show(snap());
  }
}
function lay(v,cs){const out=a=>a.filter(c=>!has(cs,c));for(const w of['player','ai'])for(const z of['hand','faceUp','faceDown'])v[w][z]=out(v[w][z]);v.pile=[...out(v.pile),...cs];v.winner=null}
async function act(who,fn){
  const id=run;busy=true;const before=snap(),top=pileTop(gameState),pile=[...gameState.pile],res=fn();
  if(!res||!res.ok){busy=false;return false}
  save(); // before anything is shown, so a reload cannot take a move back
  for(const b of[$('play'),$('take')]){if(document.activeElement===b)el.focus();b.hidden=true}Blocks.stir(); // the buttons are there only on your turn
  if(role==='host')send({who,res,pileTopBefore:top,pileSnapshotBefore:pile});
  await animate(who,res,before,id);if(id===run)settle(id);
  return true;
}
// After every move: show the result, then take whatever arrived meanwhile, or let the computer play.
function settle(id){
  busy=false;startClock();cur=Math.min(cur,Math.max(0,hand.length-1));show(snap());warNow=seen.war;
  if(learn&&!gameState.winner){if(learn<0){learn=-learn+1;show(snap());ui()}else nextLesson(id);return}
  if(gameState.winner&&learn){if(!gameState.resultSubmitted){gameState.resultSubmitted=true;sfxVictory()}}
  else if(gameState.winner)maybeReportMatchResult(api,role,net&&net.lobbyId,net&&net.ranked);
  ui();
  if(role==='guest'){if(queue.length)apply(queue.shift());return}
  if(role==='host'){const m=nextMove;nextMove=null;if(m)remote(m);return}
  if(gameState.turn==='ai'&&!gameState.winner)wait(500).then(()=>{if(id===run)act('ai',()=>aiTakeTurn(gameState))});
}

/* ---------- Two people: the host keeps the rules, the guest sends moves and shows what comes back ---------- */
// Keeps the match for a reload. A ranked match only keeps who has to answer for it: leaving it is a loss.
function save(){
  if(learn||!playing||gameState.left)return;if(!role)return Resume.saveAi(difficulty,gameState);
  if(!net||!gameState.mid)return;const w=gameState.winner;
  Resume.saveOnline({lobbyId:net.lobbyId,mid:gameState.mid,role,ranked:net.ranked,tours:gameState.turnCount,won:w?w==='player':null,match:net.match,state:role==='host'&&!net.ranked?gameState:null});
}
// Signs of life between two players. Time in which this page itself slept does not count against the other one.
let pulseAt=0,pulses=0;
setInterval(()=>{
  const t0=performance.now(),d=Math.min(1500,t0-pulseAt);pulseAt=t0;if(!role||!net||!playing)return;const g=net;
  if(pulses++%5===0){if(DaniszOnline.sendAlive)DaniszOnline.sendAlive();if(!gameState.winner)Resume.touch()}
  if(gameState.winner||!(gameState.mid||g.mid)||!(g.heard||g.back)||navigator.onLine===false)return;
  const was=g.quiet;g.quiet+=d;if(was<Resume.warn&&g.quiet>=Resume.warn)toast('foeQuiet');
  if(g.quiet>=Resume.out)claim();
},1000);
const heard=g=>{if(net!==g)return false;g.quiet=0;return true};
// The other player is gone. The server has the last word: if they declared it first, this side lost.
async function claim(){
  const g=net;if(!g||g.claiming||gameState.winner)return;g.claiming=true;
  const r=await Resume.finish({lobbyId:g.lobbyId,mid:gameState.mid||g.mid,role,won:true,tours:gameState.turnCount||g.tours||0,forfeit:true});
  g.claiming=false;if(net!==g||gameState.winner)return;
  if(r.error&&r.error!=='missing'){g.quiet=Resume.out-10000;return}
  const won=r.error?true:r.iWon;run++;clock=null;queue=[];nextMove=null;busy=false;sending=0;optimistic=null;selected=[];choosing=false;drag=null;
  gameState.winner=won?'player':'ai';gameState.left=gameState.resultSubmitted=true;if(won)sfxVictory();else sfxDefeat();show(snap());ui();
}
function send(ctx){DaniszOnline.sendState(Object.assign({newState:gameState,who:null,res:null,pileTopBefore:null,pileSnapshotBefore:null},ctx))}
// The game's own networkResolveMove refuses a last hand card played together with a face-up card of the same rank,
// although the rules allow it, and the guest then cannot go on. Look the cards up in both places.
function resolve(g,m){
  if(m.kind!=='play'||g.winner||g.turn!=='ai'||!Array.isArray(m.cardIds)||!m.cardIds.length)return m.kind==='play'?null:networkResolveMove(g,m);
  const all=[...getActiveZoneCards(g.ai).cards,...g.ai.faceUp],cs=m.cardIds.map(id=>all.find(c=>c.id===id));
  return cs.every(Boolean)?playGroup(g,'ai',cs):null; // playGroup still checks that these cards may be played
}
function remote(m){ // host: a move from the guest
  if(m.kind==='rematchRequest'){if(gameState.winner)restart();return}
  if(gameState.winner)return;if(busy){nextMove=m;return}if(gameState.turn!=='ai')return;
  act('ai',()=>resolve(gameState,m)).then(ok=>{if(!ok)send(null)}); // refused: send the real state, so the guest gets the card back
}
async function offer(m,cs){ // guest: send a move, and let the card fly at once instead of waiting for the answer
  const id=run,mark=sending=now+1;DaniszOnline.sendMove(m);selected=[];groupId=null;choosing=false;
  wait(4000).then(()=>{if(id!==run||sending!==mark)return;sending=0;optimistic=null;if(!busy){show(snap());ui()}});
  if(!cs){ui();return}
  optimistic=cs.map(c=>c.id).join();busy=true;sounded=false;const v=snap();lay(v,cs);ui();
  await show(v,{drop:cs.map(c=>c.id),gap:0});if(id!==run)return;busy=false;
  if(queue.length)apply(queue.shift());
}
async function apply(p){ // guest: the official state
  if(busy){queue.push(p);return}
  const id=run,before=snap(),order=new Map(gameState.player.hand.map((c,i)=>[c.id,i])),landed=optimistic,over=!!gameState.winner;
  sending=0;optimistic=null;gameState=swapStatePerspective(p.newState);
  if(!net.started||!p.res){
    const fresh=!net.started||over;net.started=true;save();if(fresh)return deal(id);
    show(snap());ui();if(queue.length)apply(queue.shift());return;
  }
  save();
  const at=c=>order.has(c.id)?order.get(c.id):999;gameState.player.hand=gameState.player.hand.map((c,i)=>[c,i]).sort((a,b)=>at(a[0])-at(b[0])||a[1]-b[1]).map(q=>q[0]);
  busy=true;const r=p.res,ids=(r.cards||(r.card?[r.card]:[])).map(c=>c.id).join();
  await animate(swapWho(p.who),r,before,id,!r.tookPile&&landed===ids);if(id===run)settle(id);
}

/* ---------- Playing, with the same clicks as the game ---------- */
function pick(c){
  if(!myTurn())return;
  const zone=getActiveZoneCards(gameState.player);
  if(learn&&zone.zone!=='faceDown'){if(wanted(c)&&has(zone.cards,c))selected=isSel(c)?[]:zone.cards.filter(wanted);else if(has(zone.cards,c))toast('learnNo');groupId=null;show(snap());ui();return}
  if(gameState.player.faceDown.some(f=>f.id===c.id)){if(zone.zone==='faceDown')role==='guest'?offer({kind:'faceDown',cardId:c.id}):act('player',()=>tryFaceDownCard(gameState,'player',c));return}
  if(choosing){if(gameState.player.faceUp.some(f=>f.id===c.id)){choosing=false;role==='guest'?offer({kind:'takeFaceUp',cardId:c.id}):act('player',()=>forceTakePile(gameState,'player',c))}return}
  const extra=combinableFaceUp(gameState,gameState.player,c.rank);
  if(![...zone.cards,...extra].some(x=>x.id===c.id))return;
  if(mode()==='easy'&&zone.zone==='hand'&&!isSel(c)&&!canPlayGroup(gameState,c.rank))return;
  if(isSpecial(c.rank)){
    if(isSel(c))selected=selected.filter(x=>x.id!==c.id);else{if(selected.length&&selected[0].rank!==c.rank)selected=[];selected.push(c)}groupId=null;
  }else if(groupId===c.id&&isSel(c)){if(selected.length>1)selected=[c];else{selected=[];groupId=null}}
  else{selected=[...zone.cards,...extra].filter(x=>x.rank===c.rank);groupId=c.id}
  show(snap());ui();
}
function play(){
  if(!myTurn()||!selected.length)return;
  if(learn){const all=getActiveZoneCards(gameState.player).cards.filter(wanted);if(!all.some(isSel)){selected=[];show(snap());toast('learnNo');ui();return}selected=all}
  if(choosing)return toast('toastPendingChoice');
  const cs=[...selected].sort((a,b)=>hand.indexOf(b)-hand.indexOf(a)),no=()=>{selected=[];groupId=null;show(snap());toast('toastInvalidPlay');ui()};
  if(role==='guest'){if(!cs.every(c=>c.rank===cs[0].rank)||!canPlayGroup(gameState,cs[0].rank))return no();offer({kind:'play',cardIds:cs.map(c=>c.id)},cs);return}
  act('player',()=>playGroup(gameState,'player',cs)).then(ok=>{if(!ok)no()});
}
function take(){
  if(!myTurn())return;
  if(choosing){choosing=false;ui();return}
  if(!gameState.pile.length||learn&&lesson()[0]!=='take')return;
  const zone=getActiveZoneCards(gameState.player);
  if(mode()==='nightmare'&&(zone.zone==='hand'||zone.zone==='faceUp')&&zone.cards.some(c=>canPlayGroup(gameState,c.rank)))return toast('toastMustPlay');
  if(zone.zone==='faceUp'){choosing=true;selected=[];show(snap());ui();return}
  role==='guest'?offer({kind:'take'}):act('player',()=>forceTakePile(gameState,'player'));
}
$('play').onclick=()=>{sfxClick();play()};$('take').onclick=()=>{sfxClick();take()};
const ray=new THREE.Raycaster(),pt=new THREE.Vector2();
function aim(e){pt.set(e.clientX/VW*2-1,1-e.clientY/VH*2);ray.setFromCamera(pt,C)}
function under(e){aim(e);const list=[...gameState.player.hand,...gameState.player.faceUp,...gameState.player.faceDown,...gameState.pile.slice(-1)].map(c=>cards.get(c.id).body);
  const h=ray.intersectObjects(list)[0];if(!h)return null;const id=h.object.userData.u.id;return[...gameState.player.hand,...gameState.player.faceUp,...gameState.player.faceDown,...gameState.pile].find(c=>c.id===id)}
/* ---------- A bell on the table, to ring when the other one takes their time ---------- */
// Yours is always there. Online the other player has one too, and each hears the other's.
// Each place has its own: a bicycle bell on the bench, a bronze hand bell in the tavern, a brass counter bell in the bar.
const bells=(()=>{
  const round=(w,r,y,h,c)=>{const u=3,n=Math.round(r/u);for(let j=-n;j<n;j++){const a=Math.round(Math.sqrt(Math.max(0,r*r-((j+.5)*u)**2))/u)*u;if(a>0)w.push({x:0,y:y+h/2,z:(j+.5)*u,w:a*2,h,d:u,c})}},
    tower=(w,y,list)=>list.reduce((y,[r,h,c])=>(round(w,r,y,h,c),y+h),y);
  const KINDS={
    bar(){const w=[];tower(w,0,[[27,5,'#2b211d'],[24,2,'#70413a'],[20,4,'#8f6a2a'],[19,4,'#b98530'],[17,4,'#cf9838'],[14,3,'#e0ac48'],[9,3,'#eec062']]);return[w,[{x:0,y:28,z:0,w:5,h:6,d:5,c:'#5d4a26'},{x:0,y:33,z:0,w:13,h:4,d:13,c:'#2b211d'},{x:0,y:35.5,z:0,w:9,h:2,d:9,c:'#fff3d8'}]]},
    bench(){const w=[{x:0,y:3,z:0,w:18,h:6,d:46,c:'#23262f'},{x:0,y:6.6,z:18,w:8,h:2,d:8,c:'#9aa0ab'},{x:0,y:6.6,z:-18,w:8,h:2,d:8,c:'#9aa0ab'}];tower(w,6,[[10,3,'#23262f'],[24,3,'#5d6472'],[24,4,'#7f8796'],[22,4,'#969fae'],[18,3,'#b2bac7'],[12,3,'#d3dae4'],[4,2,'#7d8594']]);
      return[w,[{x:-17,y:10,z:20,w:20,h:5,d:8,c:'#3b404d'},{x:-29,y:10.5,z:22,w:10,h:8,d:13,c:'#c0392f'}]]},
    tavern(){const w=[];tower(w,3,[[25,3,'#6b4a1e'],[24,4,'#8d6428'],[20,5,'#a87a34'],[18,7,'#b98a40'],[16,6,'#c4974c'],[11,3,'#a87a34'],[6,3,'#6b4a1e'],[6,5,'#3a241b'],[7,10,'#4f3324'],[6,7,'#3a241b'],[8,4,'#4f3324']]);return[w,[{x:0,y:2,z:0,w:9,h:4,d:9,c:'#3a2c1c'}]]}};
  return[1,-1].map(d=>{const g=new THREE.Group(),kinds={};for(const n in KINDS){const[w,k]=KINDS[n](),q=new THREE.Group(),knob=new THREE.Group();knob.add(build(k,true));q.add(build(w,true),knob);q.visible=false;g.add(q);kinds[n]={q,knob}}
    g.visible=false;S.add(g);return{g,kinds,kind:null,d,at:-1e9,box:new THREE.Box3()}});
})();
const BELL={bar:{f:2093,len:.5,parts:[[2.76,.16,.35],[5.4,.05,.2]],tall:36},bench:{f:2637,len:.3,parts:[[1.5,.22,.5],[2.9,.08,.25]],twice:95,tall:30},tavern:{f:1046,len:1.1,parts:[[2.4,.5,.45],[3.9,.2,.25],[.5,.9,.3]],tall:57}};
let rungAt=-1e9;
function ding(b){
  b.at=now;const B=BELL[placeShown()],f=B.f*(b.d>0?1:.84),v=b.d>0?.075:.06,hit=(k=1)=>{try{sfxTone(f*k,B.len,'sine',0,v);for(const[m,l,q]of B.parts)sfxTone(f*k*m,l,'sine',0,v*q)}catch(e){}};
  hit();if(B.twice)wait(B.twice).then(()=>hit(1.06));
}
// However fast someone clicks, only a few rings a second travel to the other player.
function ringMine(){ding(bells[0]);if(role&&net&&now-rungAt>180){rungAt=now;DaniszOnline.sendBell()}}
function ringTheirs(){if(playing&&now-bells[1].at>120)ding(bells[1])}
function runBells(){
  for(const b of bells){const on=playing&&(b.d>0||!!role),x=HX-(P?25:46),z=b.d>0?(P?118:150):(P?-146:-152),s=P?.72:1,kind=placeShown(),swing=kind==='tavern';
    if(b.kind!==kind){b.kind=kind;for(const n in b.kinds)b.kinds[n].q.visible=n===kind;dirty=shade=true;b.x=null}
    if(b.g.visible!==on){b.g.visible=on;dirty=shade=true}if(!on)continue;
    const q=(now-b.at)/420,move=q<1;if(!move&&!b.moving&&b.x===x)continue;
    const a=move?1-q:0;b.moving=move;b.x=x;b.g.position.set(x,1+(still?0:a*a*Math.abs(Math.sin(q*9))*(swing?14:b.d>0?5:12)),z);b.g.rotation.z=still?0:Math.sin(q*26)*(swing?.3:.13)*a*a;const knob=b.kinds[kind].knob;b.g.scale.setScalar(s);if(kind==='bar')knob.position.y=move&&q<.25?-3.5:0;else if(kind==='bench')knob.rotation.y=move&&q<.5?-.5*Math.sin(q*2*Math.PI):0;else knob.position.x=move?Math.sin(q*26+1)*6*a:0;
    b.box.min.set(x-27*s,0,z-27*s);b.box.max.set(x+27*s,BELL[kind].tall*s,z+27*s);dirty=shade=true}
}
const onBell=e=>{if(!playing)return false;aim(e);return ray.ray.intersectsBox(bells[0].box)};
let drag=null;const plane=new THREE.Plane(),spot=new V3();
const onSpeaker=e=>{const b=places.speaker;if(!b)return false;aim(e);return ray.ray.intersectsBox(b)};
el.onpointerdown=e=>{if(drag)return;if(playing&&!under(e)&&onBell(e)){ringMine();return}if(!(playing&&under(e))&&onSpeaker(e)){sfxClick();Music.flip();dirty=true;return}if(!playing)return;keys=false;const c=under(e);drag={id:e.pointerId,c,x:e.clientX,y:e.clientY,on:false};el.setPointerCapture(e.pointerId)};
el.onpointermove=e=>{
  if(!drag){if(e.pointerType==='mouse'&&playing){const c=under(e);el.style.cursor=c&&!busy||!c&&(onBell(e)||onSpeaker(e))?'pointer':''}else if(!drag&&e.pointerType==='mouse')el.style.cursor=onSpeaker(e)?'pointer':'';return}
  if(e.pointerId!==drag.id||!drag.c)return;
  if(!drag.on){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9||busy||choosing||gameState.winner)return;
    const inHand=has(gameState.player.hand,drag.c),up=myTurn()&&getActiveZoneCards(gameState.player).zone==='faceUp'&&has(gameState.player.faceUp,drag.c);if(!inHand&&!up)return;
    drag.on=true;drag.cs=isSel(drag.c)?[...selected].sort((a,b)=>hand.indexOf(a)-hand.indexOf(b)):[drag.c];
    plane.setFromNormalAndCoplanarPoint(C.getWorldDirection(new V3()).negate(),new V3(0,70,150));}
  aim(e);if(!ray.ray.intersectPlane(plane,spot))return;
  drag.cs.forEach((c,i)=>{const u=cards.get(c.id);u.mv=null;u.to={p:spot.clone().add(new V3(i*26-(drag.cs.length-1)*13,i*5*Math.sin(tilt),i*5*Math.cos(tilt))),q:turn(-tilt,0,false),s:1,full:true};detail(u,true);u.g.position.copy(u.to.p);u.g.quaternion.copy(u.to.q)});dirty=true;
};
el.onpointerup=e=>{
  if(!playing){drag=null;return}if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.c)return;
  if(!d.on){if(has(gameState.pile,d.c))play();else pick(d.c);return}
  if(busy){show(snap());return}
  aim(e);plane.set(AY,-20);const hit=ray.ray.intersectPlane(plane,spot);
  if(hit&&myTurn()&&Math.hypot(spot.x,spot.z-Z.mid)<105){selected=d.cs;play();return}
  if(mode()!=='easy'&&has(gameState.player.hand,d.c)){ // dropped elsewhere: reorder the hand
    plane.setFromNormalAndCoplanarPoint(C.getWorldDirection(new V3()).negate(),new V3(0,46,262));ray.ray.intersectPlane(plane,spot);
    const ids=new Set(d.cs.map(c=>c.id)),moved=gameState.player.hand.filter(c=>ids.has(c.id)),rest=gameState.player.hand.filter(c=>!ids.has(c.id));
    const N=gameState.player.hand.length,per=P?11:20,len=Math.min(per,N),sp=Math.min(P?84:88,len>1?(2*HX-(P?124:150))/(len-1):1);
    rest.splice(Math.max(0,Math.min(rest.length,Math.round(spot.x/sp+(len-1)/2))),0,...moved);gameState.player.hand=rest}
  show(snap());
};
el.onpointercancel=()=>{const d=drag;drag=null;if(d&&d.on&&playing)show(snap())};
el.onkeydown=e=>{
  if(!playing||!game.input.enabled)return;const z=getActiveZoneCards(gameState.player),list=choosing||z.zone!=='hand'?[...z.cards].sort((a,b)=>a.slot-b.slot):hand,K=e.key.toLowerCase();
  if(K==='arrowleft'||K==='arrowright'){keys=true;cur=(cur+(K==='arrowleft'?-1:1)+list.length)%Math.max(1,list.length);if(z.zone==='hand')show(snap());const c=list[cur];if(c){note=z.zone==='faceDown'?String(cur+1):c.rank;noteUntil=now+1500;ui()}}
  else if(K==='enter'||K===' '){if(list[cur])pick(list[cur])}else if(K==='p')play();else if(K==='b'){if(!e.repeat)ringMine()}else if(K==='t')take();else return;
  e.preventDefault();
};

/* ---------- Camera: whatever the window, the whole table and both hands fit ---------- */
let tx=0,tz=0,fit={d:1200,ph:1,tz:0},near=0,nearTo=0,shade=true;
// 0 is the slow view behind the menus, 1 is the view for playing.
let gloomNow=0,gloomTo=0;function gloom(v){if(v!==gloomTo){gloomTo=v;dirty=true}}
// Where the table stands: the bench in the park, or a place from the shop. Everyone sees their own.
// An address that ends in #bench, #tavern or #bar shows that place, whatever you own, to look at it.
const places=Places.make(S);let placeName='bench',looking=null;
const fromHash=()=>{const h=location.hash.slice(1);looking=Places.names.includes(h)?h:null;setPlace(placeName)};
const placeShown=()=>looking||placeName;
function setPlace(n){placeName=Places.names.includes(n)?n:'bench';Music.place=looking||placeName;if(board){const back=places.set(looking||placeName,{P,HX,HZ});if(back)R.setClearColor(back);dirty=shade=true}}
addEventListener('hashchange',fromHash);
function look(){
  const e=smooth(near),sway=still?.3:Math.sin(now/5200)*.38,a=sway*(1-e),p=fit.ph*e+.66*(1-e),d=fit.d*(e+(P?.82:.72)*(1-e));
  const lamp=(1-gloomNow)*(1-hush);A.intensity=(.3+.34*e)*lamp;L.intensity=(.2+.28*e)*lamp; // the table is dimmer behind the menus
  const z=fit.tz*e;C.position.set(Math.sin(a)*Math.cos(p)*d,Math.sin(p)*d,z+Math.cos(a)*Math.cos(p)*d);C.lookAt(0,0,z);
  const left=1-(now-shakeAt)/shakeFor;if(left>0&&!still){const a=shakeBy*left*left;C.position.x+=Math.sin(now*.11)*a;C.position.y+=Math.sin(now*.083+1)*a*.7;C.position.z+=Math.sin(now*.097+2)*a*.6}
  // the view starts as far from the camera as it can: some phones measure depth coarsely, and the layers of a card would flicker
  const n=Math.max(50,C.position.length()*.42);if(Math.abs(n-C.near)>2){C.near=n;C.updateProjectionMatrix()}
  C.updateMatrixWorld(true);
}
// Height kept free above the table on an upright phone: a lesson needs more, and so does the other player's name plate.
let roomy=92;
function size(){
  const b=$('game-container').getBoundingClientRect(),w=VW=Math.round(b.width)||innerWidth,h=VH=Math.round(b.height)||innerHeight,portrait=w/h<.85;if(!board||portrait!==P)setTable(portrait);setPlace(placeName);
  R.setSize(w,h,false);C.aspect=w/h;
  const low=h<=480,ph=P?1.12:.98,sa=n=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sa'+n))||0,top=(low?14:P?roomy:64)+sa('t'),bot=(low?8:84)+sa('b'),side=low?150:10;tilt=ph*.93;
  const pts=[];for(const x of[-1,1])pts.push([x*HX,8,-HZ],[x*HX,-20,HZ],[x*HX*.8,90,-240],[x*(HX-22),0,300],[x*(HX-22),60,300]);
  let d=1200;tx=0;tz=0;const v=new V3();C.updateProjectionMatrix();
  for(let i=0;i<40;i++){
    C.position.set(tx,Math.sin(ph)*d,tz+Math.cos(ph)*d);C.lookAt(tx,0,tz);C.updateMatrixWorld(true);
    let x1=-9,y0=9,y1=-9;for(const p of pts){v.set(...p).project(C);x1=Math.max(x1,Math.abs(v.x));y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}
    const ay1=1-2*top/h,ay0=-1+2*bot/h,ax=1-2*side/w;
    tz+=((ay0+ay1)/2-(y0+y1)/2)*d*Math.tan(Math.PI/12)*.8;
    d*=1+(Math.max(x1/ax,(y1-y0)/(ay1-ay0))-1)*.7;
  }
  places.room(100/Math.max(1e-6,v.set(100,20,-292).project(C).x));
  fit={d,ph,tz};if(playing){if(cards.size&&!gathering)show(snap());ui()}else if(cards.size&&!showing&&!gathering)decorate();look();placeLogo();dirty=shade=true;
}

/* ---------- The name of the game, in blocks ---------- */
const LETTERS={D:'1110 1001 1001 1001 1110',A:'0110 1001 1111 1001 1001',N:'10001 11001 10101 10011 10001',I:'111 010 010 010 111',S:'0111 1000 0110 0001 1110',Z:'1111 0001 0110 1000 1111'};
const LS=new THREE.Scene(),LC=new THREE.PerspectiveCamera(24,1,1,400),letters=[];let logoBox=null,logoAt=0;
LS.add(new THREE.AmbientLight(0xffffff,.66));{const l=new THREE.DirectionalLight(0xffffff,.5);l.position.set(-12,26,40);LS.add(l)}
let logoW=0;for(const ch of'DANISZ'){
  const rows=LETTERS[ch].split(' '),w=rows[0].length,list=[],g=new THREE.Group();
  rows.forEach((row,y)=>[...row].forEach((on,x)=>{if(on==='1'){const q=rnd(x+logoW,y);list.push({x:x-w/2+.5,y:2-y,z:.5,w:1,h:1,d:1.3+q*.5,c:q>.5?'#cbdbfc':'#dbe6ff'},{x:x-w/2+.5,y:2-y,z:-.9,w:1,h:1,d:1.5,c:'#5b6ee1'})}}));
  g.add(build(list));g.userData.x=logoW+w/2;logoW+=w+1;letters.push(g);LS.add(g);
}
logoW--;for(const g of letters)g.position.x=g.userData.x-logoW/2;
function placeLogo(){const e=$('logo');logoBox=e?e.getBoundingClientRect():null;if(!logoBox||!logoBox.height)return;
  LC.aspect=logoBox.width/logoBox.height;LC.position.z=Math.max((logoW+3)/LC.aspect,8.4)/2/Math.tan(Math.PI/15)+2;LC.updateProjectionMatrix();dirty=true}
function drawLogo(){
  const b=logoBox,t=(now-logoAt)/1000;
  letters.forEach((g,i)=>{const q=still?1:clamp((t-i*.09)/.5),w=still?0:t;g.position.y=(1-smooth(q))*7+Math.sin(w*1.7+i*.7)*.18*q;g.rotation.set(Math.sin(w*.9+i)*.05-.1,Math.sin(w*.8+i*.5)*.22,0);g.scale.setScalar(Math.max(.001,smooth(q)))});
  R.clearDepth();R.setViewport(b.left,VH-b.bottom,b.width,b.height);R.render(LS,LC);R.setViewport(0,0,VW,VH);
}

/* ---------- Start ---------- */
const everyCard=g=>[...g.deck,...g.pile,...g.discardOut,...['player','ai'].flatMap(w=>[...g[w].hand,...g[w].faceUp,...g[w].faceDown])];
// New cards start where the old ones lay, so the cards on the menu fly into the deck.
function fill(list){
  const old=new Map(cards);for(const u of old.values())S.remove(u.g);cards.clear();
  list.forEach((c,i)=>{const u=makeCard(c,i),w=old.get(c.id),p=w?{p:w.g.position,q:w.g.quaternion,s:w.g.scale.x}:lie(DX,i*PITCH,Z.mid,0,false);
    u.g.position.copy(p.p);u.g.quaternion.copy(p.q);u.g.scale.setScalar(p.s);u.to={p:p.p.clone(),q:p.q.clone(),s:p.s,full:true}});
}
const stack=(i,x=DX)=>lie(x+(rnd(i,3)-.5)*2.4,i*PITCH,Z.mid+(rnd(i,7)-.5)*2.4,0,false,true);
async function deal(id){
  busy=true;clock=null;warNow=0;selected=[];groupId=null;choosing=false;drag=null;noteUntil=0;$('again').disabled=false;
  const goal=poses(snap()),inDeck=new Set(gameState.deck.map(c=>c.id)),dealt=everyCard(gameState).filter(c=>!inDeck.has(c.id)).sort((a,b)=>goal.get(a.id).p.y-goal.get(b.id).p.y),all=[...gameState.deck,...dealt.reverse()];
  fill(all);sfxShuffle(8);ui();gathering++;let ok;try{ok=await gather(id)}finally{gathering--}if(!ok)return;
  // every card lies face down now, so each can take its real place in the deck unseen
  all.forEach((c,i)=>{const u=cards.get(c.id),p=stack(i);u.mv=null;u.g.position.copy(p.p);u.g.quaternion.copy(p.q);u.g.scale.setScalar(1);u.to={...p,full:i>all.length-3};detail(u,i>all.length-3)});
  const end=0;
  await wait(end+80);if(id!==run)return;await show(snap(),{gap:75});if(id!==run)return;
  if(learn){busy=false;show(snap());ui();return}
  settle(id);
}
function restart(){
  if(role==='guest'){DaniszOnline.sendMove({kind:'rematchRequest'});$('again').disabled=true;wait(4000).then(()=>{$('again').disabled=false});return}
  if(learn)return game.scene.start('difficulty');
  const id=++run;gameState=createGame();nextMove=null;save();if(role==='host')send(null);return deal(id);
}
$('again').onclick=()=>{sfxClick();restart()};$('leave').onclick=()=>{sfxClick();game.scene.start(role||learn?'menu':'confirm')};
async function enter(match,teach,saved){
  const id=++run,me=window.DaniszAccount?DaniszAccount.getState().profile:null,mine=me?me.equipped_card_deck:null;
  role=match?match.role:null;net=match?{lobbyId:match.lobbyId,ranked:!!match.ranked,name:match.opponentPseudo||null,elo:match.opponentElo,banner:match.opponentBanner||null,started:false,match,quiet:0,heard:false,back:!!match.back,mid:match.back||null,tours:match.tours||0}:null;
  sending=0;optimistic=null;queue=[];nextMove=null;selected=[];busy=true;seen=null;hand=[];cur=0;keys=false;
  learn=teach?1:0;{const r=learn?132:role?116:92;if(r!==roomy){roomy=r;if(P)size()}}gameState=role==='guest'?createEmptyOnlineState():learn?rigged():saved||createGame();
  clock=null;placed=false;playing=true;showing=false;if(!learn)Resume.hold();if(role!=='guest')save();hud.hidden=false;nearTo=1;if(still)near=1;el.tabIndex=0;ui();
  // both players see the same deck, chosen as in the game
  await loadDeck(match?(role==='host'?pickShared(match.lobbyId,'deck',mine,match.opponentCardDeck):pickShared(match.lobbyId,'deck',match.opponentCardDeck,mine)):mine);
  if(id!==run)return;
  if(role==='host'){
    // "ready" also comes from a guest who is back after a reload, so the host always answers with the whole table
    const g=net;DaniszOnline.joinGameChannel(net.lobbyId,{onReady:()=>{if(heard(g))send(null)},onMove:m=>{if(heard(g))remote(m)},onBell:()=>{if(heard(g))ringTheirs()},onAlive:()=>{if(heard(g))g.heard=true},onForfeit:p=>left(g,p)}).then(()=>{if(net===g&&g.back)send(null)});
  }else if(role==='guest'){
    busy=false;const g=net;await DaniszOnline.joinGameChannel(net.lobbyId,{onState:p=>{if(heard(g))apply(p)},onBell:()=>{if(heard(g))ringTheirs()},onAlive:()=>{if(heard(g))g.heard=true},onForfeit:p=>left(g,p)});
    while(net===g&&!g.started){DaniszOnline.announceReady();await new Promise(r=>setTimeout(r,1000))}
    return;
  }
  return deal(id);
}
const left=(g,p)=>{if(net===g&&p&&p.mid===gameState.mid)claim()};
// The button in the settings gives the match up: a loss at once in every mode, and the other player hears it.
const canGiveUp=()=>!!(playing&&!learn&&gameState&&!gameState.winner&&(!role||net&&gameState.mid));
// What it costs, in this very match. The Elo follows the server's own sum (finish_online_match).
function quitText(){
  if(!canGiveUp())return t('confirmQuitGame');const A=window.DaniszAccount,acc=A&&A.hasAccount()&&A.getState().profile;
  if(!role)return t(acc?'giveUpAi':'giveUpGuest');if(!net.ranked)return t('giveUpOnline');
  return t('giveUpRanked',{n:Math.max(1,Math.round(24*(1-1/(1+Math.pow(10,((acc?acc.elo:1000)-(net.elo??1000))/400)))))});
}
function quit(){
  if(!canGiveUp())return;
  if(!role){const n=gameState.turnCount;gameState.left=gameState.resultSubmitted=true;Resume.clearAi();
    if(window.DaniszAccount&&DaniszAccount.reportAiForfeit)DaniszAccount.reportAiForfeit(difficulty,n).catch(e=>console.warn('[Danisz] forfeit report failed',e));return}
  DaniszOnline.sendForfeit&&DaniszOnline.sendForfeit(gameState.mid);
  const r={lobbyId:net.lobbyId,mid:gameState.mid,role,ranked:net.ranked,won:false,tours:gameState.turnCount,forfeit:true};Resume.saveOnline(r);Resume.finish(r);
}
// The browser asks before an online match is closed by accident.
addEventListener('beforeunload',e=>{if(playing&&role&&net&&gameState.mid&&!gameState.winner){e.preventDefault();e.returnValue=''}});
// The cards behind the menus: a deck, and a ring of cards that now and then turn over.
const ringed=()=>P?8:12,ring=(i,up)=>{const n=ringed()/2,far=i<n,step=P?76:84,x=((far?i:ringed()-1-i)-(n-1)/2)*step,w=(n-1)/2*step,d=far?-1:1,b=(x/w)**2,bend=P?10:24;
  return lie(x,6,d*(144-bend*b),-d*(2*bend*x/w/w)+(rnd(i,9)-.5)*.06,up,true,P?.78:.8)};
const facing=[];let piled=null; // the cards from the top of the deck down
function decorate(){const L=(piled||=[...cards.values()].reverse()).filter(u=>cards.get(u.id)===u),n=ringed(),m=P?1:3,cut=18;let d=0;
  L.forEach((u,i)=>{if(i<n){facing[i]=facing[i]??i%3!==0;go(u,ring(i,facing[i]),{delay:(d+=45)})}
    else if(i<n+m)go(u,m===1?lie(0,0,Z.mid,0,true):lie((i-n-1)*26,(i-n)*PITCH,Z.mid,(1-i+n)*.25,true),{delay:(d+=45)});
    else if(i<n+m+cut)go(u,stack(i-n-m,-DX),{delay:(d+=24)});
    else go(u,stack(L.length-1-i),{delay:d})});dirty=shade=true}
let flipAt=3000;
async function leave(){
  if(role&&window.DaniszOnline)DaniszOnline.leaveGameChannel();
  Resume.drop();const id=++run;clock=null;playing=showing=false;learn=0;role=null;net=null;queue=[];busy=false;drag=null;selected=[];hud.hidden=true;gloom(0);hush=hushAt=0;warNow=0;$('end').hidden=true;$('toast').hidden=true;nearTo=0;if(still)near=0;el.tabIndex=-1;el.style.cursor='';
  await loadDeck(null);if(id!==run)return;const fresh=!cards.size;if(fresh){fill(shuffle(buildDeck()));piled=null}for(const u of cards.values())u.front.material=lit;
  if(!fresh){const L=await gather(id);if(!L)return;piled=L.reverse()}decorate();
}
let before=0,slow=0,seenFrames=0,sharp=weak?.75:Math.min(devicePixelRatio,2);if(weak)R.setPixelRatio(sharp);
// If frames keep coming late while something moves, draw fewer pixels, a step at a time.
// If even the last step does not help, the phone or browser limits the frames itself, so the picture gets sharp again.
let pacing=!weak,spent=0,first=0;
// Fast screens (120, 144, 165 Hz...) get every second, third or fourth frame, always evenly spaced, so a movement never stutters.
let period=16.7,every=1,frame=0;
function even(raw){if(raw>2&&raw<30)period+=(raw-period)*.06;if(++frame%24===0)every=Math.max(1,Math.floor(17.4/period));return frame%every===0}
// `gap` is the wait for the next frame after one that was drawn. How often the game chooses to draw says nothing: an idle table draws 30 times a second on purpose.
let drew=false,tired=false;
function pace(gap){
  if(gap>120)return; // a pause, not a slow frame
  spent+=gap;seenFrames++;if(gap>Math.max(22,period*1.5))slow++;if(seenFrames<60)return;
  const late=slow>20,mean=spent/seenFrames;seenFrames=slow=spent=0;tired=late;if(!late||!pacing)return;first=first||mean;
  if(sharp>.75)sharp=Math.max(.75,sharp-(sharp>1?.35:.25));else{pacing=false;if(mean<first*.88)return;sharp=Math.min(devicePixelRatio,1.3)} // fewer pixels did help, so keep them
  R.setPixelRatio(sharp);dirty=true;
}
function tick(n){
  const raw=n-before,dt=Math.min(100,raw),mine=even(raw);before=now=n;if(drew){drew=false;pace(raw)}for(let i=timers.length-1;i>=0;i--)if(timers[i].at<=now)timers.splice(i,1)[0].r();
  for(const u of cards.values())if(u.mv){move(u);dirty=shade=true}
  for(let i=fx.length-1;i>=0;i--){dirty=true;if(!fx[i]())fx.splice(i,1)}
  burn();shine();turnLight();runClock();runBells();if(places.tick(n,still,(1-gloomNow)*(1-hush),playing&&seen&&(seen.winner||seen.ai.hand.length||seen.ai.faceUp.length||seen.ai.faceDown.length)?seen.ai.hand.length<1?60:foeGap(seen.ai.hand.length)*(seen.ai.hand.length-1)/2+29:null,tired?45:30,near<1))dirty=shade=true; // smoother hands where the device keeps up

  if(gloomNow!==gloomTo){gloomNow=still||Math.abs(gloomTo-gloomNow)<.02?gloomTo:gloomNow+(gloomTo-gloomNow)*Math.min(1,dt/120);look();dirty=true}
  if(Blocks.more)dirty=true;
  if(near!==nearTo){near=nearTo>near?Math.min(nearTo,near+dt/1100):Math.max(nearTo,near-dt/1100);look();counts();dirty=true}
  else if(!playing&&!showing&&!still&&mine){look();dirty=true;
    if(n>flipAt&&cards.size){flipAt=n+1400;const i=Math.floor(Math.random()*ringed()),u=piled&&piled[i];if(u&&!u.mv){facing[i]=!facing[i];go(u,ring(i,facing[i]),{force:true,dur:700,arc:60})}}}
  if(!playing&&!document.hidden&&Wares.draw(R,n,still))dirty=true;
  if(dirty&&mine&&!document.hidden){if(shade){R.shadowMap.needsUpdate=true;shade=false}drew=true;cull();R.setViewport(0,0,VW,VH);R.clear();R.render(S,C);if(logoBox&&logoBox.height&&!playing)drawLogo();Blocks.draw(R,n,VW,VH,still,playing);dirty=false}
}
fromHash();
requestAnimationFrame(function loop(n){tick(n);requestAnimationFrame(loop)});
setInterval(()=>{if(document.hidden)tick(performance.now())},250); // keep a match between two people going in a background tab
size();
new ResizeObserver(()=>{const b=$('game-container').getBoundingClientRect();if(Math.round(b.width)!==VW||Math.round(b.height)!==VH)game?game.scale.resize():size()}).observe($('game-container'));
// Plays one effect with a real put-down, for the page that shows them all.
async function demo(rank,war=0,who='player'){
  const id=++run;playing=false;showing=true;role=null;hud.hidden=true;nearTo=1;if(still)near=1;if(!faces)await loadDeck(null);if(id!==run)return;
  gameState=createEmptyOnlineState();const all=shuffle(buildDeck());if(!cards.size)fill(all);for(const u of cards.values())u.front.material=lit;
  const take=f=>all.splice(all.findIndex(f),1)[0],card=take(c=>c.rank===rank),low=take(c=>c.rank==='5'),top=war?take(c=>c.rank==='A'):take(c=>c.rank===(rank==='3'?'7':'6')),v=snap();
  card.effectiveRank=rank==='3'?(war?'A':'7'):rank;if(rank==='7'){who='ai';gameState.forceMax=RANK_VALUE['7'];v.player.hand=gameState.player.hand=['4','9','6','J','K'].map(k=>take(c=>c.rank===k))}for(const w of['player','ai'])v[w].faceUp=[0,1,2].map(slot=>Object.assign(all.pop(),{slot}));v.deck=all;v.pile=[low,top];v[who].hand=[card];warNow=Math.max(0,war-1);
  await show(v,{gap:4,arc:20});if(id!==run)return;await wait(250);if(id!==run)return;v[who].hand=[];v.pile=[low,top,card];gameState.pile=v.pile;sounded=false;
  await show(v,{drop:[card.id],gap:0,hit:()=>{if(rank==='10')return;strike(who,[card],war);warNow=war}});if(id!==run)return;
  if(rank==='10'){await wait(120);sfxShuffle(3);await slice(3*PITCH,war);warNow=0;if(id!==run)return;v.discardOut=v.pile;v.pile=[];v.cutBatches=[{angle:80,count:3}];await show(v,{arc:90,gap:28})}
}
function setStill(v){still=v;document.body.classList.toggle('still',v);try{localStorage.setItem('danisz_voxel_still',v?'1':'0')}catch(e){}logoAt=now-9000;look();dirty=true}
const api={enter,leave,quit,get quitText(){return quitText()},get canGiveUp(){return canGiveUp()},get still(){return still},setStill,showToast,refresh(){if(playing){if(cards.size)show(snap());ui()}},resize:size,logo(){const had=logoBox;placeLogo();if(!had)logoAt=now},noLogo(){logoBox=null;dirty=true},
  get busy(){return busy},get war(){return warNow},get sharp(){return sharp},get playing(){return playing},get role(){return role},get hand(){return hand},get net(){return net},cards,pick,play,take,restart,resolve,setPlace,get time(){return now},get place(){return placeName},get clock(){return clock},demo,gloom,photo,sample};
return api;
})();
