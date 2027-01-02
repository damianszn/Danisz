// What the shop sells, in real voxels. A banner is a plate of blocks with its emblem in relief at both ends and the name in between;
// it is the same one in the shop, in the profile, on the versus screen and in a match. A deck is one of its cards, turning.
const Wares=(()=>{
// Emblems: 12 blocks wide. Every letter has a colour and a height.
const ART={
plain:[{g:['#d9a94a',2],l:['#f6d98a',2.8],d:['#8a6224',1.2]},'............ .....gg..... ....glgg.... ...glgggg... ..glgggggg.. .glgggggggg. .ggggggggdd. .ggdggggdgd. ..d..gg..d.. .....gg..... ....gggg.... ...dddddd...'],
flame:[{r:['#8e2416',1.4],o:['#ffa02e',2.4],y:['#ffd95a',3.2],w:['#fff6c9',4]},'.....r...... .....rr..... ....rror.... ...rroor.r.. ...roooorr.. ..rrooyoor.. .rroyyyoorr. .rooywyyoor. .rooywwyoor. .rroywwyorr. ..rroyyorr.. ...rrrrrr...'],
skull:[{b:['#ece7d8',3],s:['#b3ad9d',2.2],k:['#0c0d14',.5]},'..bbbbbbbb.. .bbbbbbbbbb. .bbbbbbbbbb. .bbbbbbbbbb. .bkkkbbkkkb. .bkkkbbkkkb. .bkkbbbbkkb. .bbbbkkbbbb. ..bbbbbbbb.. ..bsbssbsb.. ..bkbkkbkb.. ..bsbssbsb..'],
snake:[{g:['#a4ec80',3],d:['#5fbf62',2.2],k:['#10231a',3.6],r:['#e5484d',1.6]},'....ggggg... ...gkggggg.. r..gggggggd. .rrgggggggd. r.....ggggd. ....gggggd.. ..gggggdd... .ggggdd..... .gggd....gg. .gggggggggg. ..ggggggggd. ...ddddddd..'],
shark:[{s:['#46596d',3],l:['#5d7389',2.4],w:['#f2f6fa',2.6],k:['#0c0d14',3.6],r:['#b23a48',1]},'............ .....ss..... ....sss...l. ...ssss..ll. .sssssssll.. sskssssssll. sssssssssll. wwrssssss.ll .rrwwwwl...l .wwwwww..... ...sl....... ...s........'],
sun:[{y:['#fff0a6',1.8],Y:['#ffe05a',3.2],k:['#7a430f',1.6]},'.....yy..... .y...yy...y. ..y......y.. ....YYYY.... ...YYYYYY... yy.YkYYkY.yy yy.YYYYYY.yy ...YkYYkY... ....YkkY.... ..y......y.. .y...yy...y. .....yy.....'],
crown:[{o:['#96601a',1.6],g:['#fff1a1',3],r:['#e5484d',4],b:['#4f7df0',4]},'............ .....rr..... .r...oo...r. .o..oggo..o. .oo.oggo.oo. .ogooggoogo. .oggggggggo. .oggggggggo. .ogrgbbgrgo. .oggggggggo. .oooooooooo. ............'],
diamond:[{d:['#1f5f9f',1.4],w:['#ffffff',3.6],l:['#c3f0ff',3],m:['#7fd0f7',2.4]},'............ ..dddddddd.. .dwwllllmmd. dwwllllllmmd dddddddddddd .dwwllllmmd. ..dwllllmd.. ...dwllmd... ....dwmd.... .....dd..... ............ ............']};
// For players without a banner: a walnut plate with a brass rim and a spade at both ends.
const PLAIN={id:'plain',color:'#33201a'};
const CAP=17,MID=16,TALL=16,LOW=3,PX=8,box=new THREE.BoxGeometry(1,1,1),k=new THREE.Color(),o=new THREE.Object3D();
const rnd=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},mix=(c,to,a)=>'#'+k.set(c).lerp(new THREE.Color(to),a).getHexString();
const light=S=>{S.add(new THREE.AmbientLight(0xffffff,.64));const l=new THREE.DirectionalLight(0xffffff,.44);l.position.set(-.35,.55,1);S.add(l);return S};
function plate(b){
  const W=CAP*2+MID,X=-W/2,Y=-TALL/2,list=[],plain=b===PLAIN,face=plain?b.color:mix(b.color,'#1b1f3a',.14),edge=mix(b.color,'#0b0d1c',.5),rim=plain?'#d9a94a':b.color==='#1a1a1a'?'#4a4d60':mix(b.color,'#ffffff',.34),bar=(z,d,c)=>list.push([X+1,Y,z,W-2,TALL,d,c],[X,Y+1,z,W,TALL-2,d,c]);
  bar(-3,3,face);bar(-10,7,edge);
  for(let x=0;x<W;x++)for(let y=1;y<TALL-1;y++)if(rnd(x+3,y+b.id.length)>.95)list.push([X+x,Y+y,0,1,1,.25,rnd(y,x)>.5?mix(face,'#ffffff',.14):mix(face,'#000000',.14)]);
  list.push([X+1,Y+TALL-1,-.4,W-2,1,1,rim],[X+1,Y,-.4,W-2,1,1,rim],[X,Y+1,-.4,1,TALL-2,1,rim],[X+W-1,Y+1,-.4,1,TALL-2,1,rim]);
  if(plain){ // grain in the wood, a thin inner line, and brass corners
    for(let y=2;y<TALL-2;y++)for(let x=2;x<W-2;){const l=4+Math.floor(rnd(x,y+9)*9);if(rnd(x+5,y)>.6)list.push([X+x,Y+y,0,Math.min(l,W-2-x),1,.2,mix(face,rnd(y,x)>.5?'#8a5a3a':'#0c0606',.3)]);x+=l}
    for(const y of[2,TALL-3])list.push([X+3,Y+y,0,W-6,.5,.5,'#8a6224']);
    for(const x of[0,W-3])for(const y of[0,TALL-3])list.push([X+x+(x?0:1)-(x?1:0),Y+y+(y?-1:1),-.2,3,3,1.6,'#f0c868'])}
  const[pal,rows]=ART[b.id]||[{},''];rows.split(' ').forEach((row,j)=>[...row].forEach((c,i)=>{if(!pal[c])return;const[col,h]=pal[c];
    for(const x of[2+i,W-3-i])list.push([X+x,Y+TALL-3-j,0,1,1,h,mix(col,rnd(i,j)>.5?'#ffffff':'#000000',.06)])}));
  const m=new THREE.InstancedMesh(box,new THREE.MeshLambertMaterial(),list.length);
  list.forEach(([x,y,z,w,h,d,c],i)=>{o.position.set(x+w/2,y+h/2,z+d/2);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,k.set(c))});m.frustumCulled=false;return m;
}
// One picture per banner, made when it is first needed. Its two ends keep their shape and the middle repeats, so it fits any name.
const pictures=new Map();
function picture(b){
  if(!pictures.has(b.id)){
    const S=light(new THREE.Scene()),W=CAP*2+MID,H=TALL+LOW,C=new THREE.OrthographicCamera(-W/2,W/2,H/2,-H/2,1,100),m=plate(b);m.rotation.x=-.3;m.position.y=LOW/2-.4;C.position.z=50;S.add(m);
    pictures.set(b.id,Table.photo(S,C,W*PX,H*PX).toDataURL());m.material.dispose();m.dispose&&m.dispose();
  }
  return pictures.get(b.id);
}
// Puts a name on a banner, or takes the banner away when there is none.
function wear(e,id,text,always){
  const b=getBanner(id)||(always?PLAIN:null);if(text!==undefined&&e.textContent!==text)e.textContent=text;if((e.dataset.ware||'')===(b?b.id:''))return;
  if(!b){delete e.dataset.ware;e.style.borderImage='';return}
  let pic;try{pic=picture(b)}catch(x){console.warn('[Danisz] banner not drawn',x);e.style.background=bannerBg(b.color);return}
  e.dataset.ware=b.id;e.style.setProperty('--edge',mix(b.color,'#05060f',.72));e.style.background='none';e.style.padding='';e.style.borderRadius='';e.style.borderImage=`url(${pic}) 0 ${CAP*PX} fill / 1 / 0 round`;
}
/* ---------- Decks ---------- */
const S=light(new THREE.Scene()),C=new THREE.PerspectiveCamera(24,.8,10,2000),lit=new THREE.MeshLambertMaterial({vertexColors:true}),g=new THREE.Group(),front=new THREE.Mesh(box,lit),back=new THREE.Mesh(box,lit),body=new THREE.Mesh(box,new THREE.MeshLambertMaterial());
back.rotation.y=Math.PI;body.scale.set(76,106,1.6);g.add(front,back,body);S.add(g);C.position.z=330;S.background=new THREE.Color('#1f2549');
const shown=new Set();
function deck(host,id){
  const c=document.createElement('canvas');c.className='ware3d';c.setAttribute('aria-hidden','true');c.hidden=true;host.classList.add('deck');host.append(c);
  Table.sample(id).then(f=>{if(!f||!c.isConnected)return;c.faces=f;c.hidden=false;const i=host.querySelector('img');if(i){i.classList.add('sr');i.style.cssText=''}shown.add(c)});
}
// Draws the cards that are on the screen now, one after the other, in a corner of the game's own canvas, and copies each one out.
function draw(R,now,still){
  let any=false;
  for(const c of shown){
    if(!c.isConnected){shown.delete(c);continue}
    const r=c.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight||still&&c.drawn)continue;
    const p=R.getPixelRatio(),w=Math.round(r.width),h=Math.round(r.height),t=(now/1000+c.faces.n*.7)%9,e=t<7?0:(x=>x*x*(3-2*x))((t-7)/2); // sways, then turns once
    const cw=Math.floor(w*p),ch=Math.floor(h*p);if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch}
    front.geometry=c.faces.front;back.geometry=c.faces.back;body.material.color.set(c.faces.front.userData.paper);
    g.rotation.set(still?-.12:-.12+Math.sin(now/1700)*.06,still?.45:Math.sin(t/7*Math.PI*2)*.5*(t<7?1:0)+e*Math.PI*2,0);
    S.background.set(getComputedStyle(c.closest('.shop-banner-card')).backgroundColor);C.aspect=w/h;C.updateProjectionMatrix();R.setViewport(0,0,w,h);R.setScissor(0,0,w,h);R.setScissorTest(true);R.clear();R.render(S,C);R.setScissorTest(false);
    const d=R.domElement;c.getContext('2d').drawImage(d,0,d.height-c.height,c.width,c.height,0,0,c.width,c.height);c.drawn=any=true;
  }
  return any;
}
// A picture that cannot be drawn must never keep the shop or a match from opening.
const safe=f=>(...a)=>{try{return f(...a)}catch(e){console.warn('[Danisz] shop picture not drawn',e);return false}};
return{wear:safe(wear),deck:safe(deck),draw:safe(draw)};
})();
