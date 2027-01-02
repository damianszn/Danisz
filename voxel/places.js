// The places the table can stand in. Each one is a bigger table top with things on it, a floor, and some life.
// Places.make(name, size) builds it; the life runs in `life(t, put, haze, lamp)`, in big unhurried steps.
const Places=(()=>{
const T=-24,box=new THREE.BoxGeometry(1,1,1),o=new THREE.Object3D(),k=new THREE.Color();
const rnd=(a,b=0)=>{const n=Math.sin(a*12.9898+b*78.233)*43758.5453;return n-Math.floor(n)},clamp=v=>Math.min(1,Math.max(0,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const pick=(a,...s)=>a[Math.floor(rnd(...s)*a.length)];
/* ---------- Building blocks: a list of [x, y, z, width, height, depth, colour], y is the underside ---------- */
function solid(list,cast=true){
  const pos=[],nor=[],col=[],idx=[],P=box.attributes.position.array,N=box.attributes.normal.array,I=box.index.array;
  // each box is a hair bigger than asked, by its own amount: two faces in exactly the same spot would flicker
  for(const[n,[x,y,z,w0,h0,d0,c]]of list.entries()){const e=.03+(n*.7549%1)*.15,w=w0+e,h=h0+e*.5,d=d0+e,b=pos.length/3;k.set(c);for(let i=0;i<24;i++){pos.push(x+P[i*3]*w,y+h/2+P[i*3+1]*h,z+P[i*3+2]*d);nor.push(N[i*3],N[i*3+1],N[i*3+2]);col.push(k.r,k.g,k.b)}for(const i of I)idx.push(b+i)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));m.castShadow=cast;m.receiveShadow=true;return m;
}
// A round slab made of rows, like a circle drawn in pixels. With `inner` it is a ring.
function disc(x,y,z,r,h,c,{inner=0,u=6,rz=r}={}){
  const out=[],n=Math.round(rz/u);for(let j=-n;j<n;j++){const q=(j+.5)*u/rz,w=Math.round(r*Math.sqrt(Math.max(0,1-q*q))/u)*u,cz=z+(j+.5)*u;if(w<=0)continue;
    const p=(j+.5)*u/(inner*rz/r||1),v=inner&&Math.abs(p)<1?Math.round(inner*Math.sqrt(1-p*p)/u)*u:0;
    if(v>0&&v<w)out.push([x-(w+v)/2,y,cz,w-v,h,u,c],[x+(w+v)/2,y,cz,w-v,h,u,c]);else if(!v)out.push([x,y,cz,w*2,h,u,c])}
  return out;
}
// A round thing with stripes: slices on top of each other, [height, colour, extra radius]. Never two faces in the same spot, because those flicker.
const stack=(x,y,z,r,list,opt)=>list.flatMap(([h,c,more=0])=>{const d=disc(x,y,z,r+more,h,c,opt);y+=h;return d});
const shadow=(x,z,r,c,rz=r)=>disc(x+r*.28,T+.1,z-r*.2,r*1.06,.5,c,{rz:rz*1.06});
// A flat surface painted pixel by pixel.
function sheet(w,d,u,paint){
  const c=document.createElement('canvas'),W=c.width=Math.round(w/u),H=c.height=Math.round(d/u),g=c.getContext('2d'),im=g.createImageData(W,H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,c=paint(x,y,W,H);if(!c)continue;k.set(c);im.data[i]=k.r*255;im.data[i+1]=k.g*255;im.data[i+2]=k.b*255;im.data[i+3]=255}
  g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshLambertMaterial({map:t,alphaTest:.5}));m.rotation.x=-Math.PI/2;m.receiveShadow=true;return m;
}
const planks=(tones,gap,wide,long,grain=.16)=>(x,y)=>{const r=Math.floor(y/wide),s=Math.floor(rnd(r,3)*long),b=Math.floor((x+s)/long);if(y%wide===0||(x+s)%long===0)return gap;
  const c=pick(tones,r,b+5);return rnd(Math.floor(x/(4+r%3*3))+b*7,y)<grain?'#'+new THREE.Color(c).multiplyScalar(.9).getHexString():c};
const spotMap=(()=>{const n=24,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=clamp(1-Math.hypot(x-11.5,y-11.5)/12),v=Math.round(Math.round(a*a*8)/8*255);g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,1,1)}
  const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t})();
// Light that falls on the table top, without the cost of a real lamp.
function spot(x,z,r,c,rz=r){const m=new THREE.Mesh(new THREE.PlaneGeometry(r*2,rz*2),new THREE.MeshBasicMaterial({map:spotMap,color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,T+1.2,z);return m}

/* ---------- The people around the table: seen from above, mostly sleeves and hands ---------- */
// An arm lies along x: the fingers point to -x, the sleeve runs out to +x. Every finger can move.
function arm({skin,sleeve,cuff,glove,len=190,ring,watch,nails,bracer,stripes}){
  const g=new THREE.Group(),h=glove||skin,dk='#'+new THREE.Color(h).multiplyScalar(.84).getHexString(),sd='#'+new THREE.Color(sleeve).multiplyScalar(.8).getHexString(),s=[[0,2,0,38,15,42,h],[4,17,0,28,2,34,h],[24,3,0,14,13,32,h],[-4,3,-25,26,11,10,dk],[-20,3,-29,16,10,9,dk]];
  if(cuff)s.push([33,1,0,10,20,44,cuff]);s.push([len/2+34,0,0,len,26,48,sleeve],[len/2+34,26,0,len,4,34,sleeve],[len/2+34,4,24.5,len,8,1.5,sd]);for(let x=62;x<len;x+=34)s.push([x,1,0,5,28.6,49.5,sd]);
  if(stripes)for(const z of[-9,0,9])s.push([len/2+42,30,z,len-16,1,4,stripes]);
  if(watch)s.push([27,2.6,0,9,17,35,'#d8b14a'],[27,16,0,14,3.4,17,'#f2ead2'],[27,19.4,0,2,.7,9,'#1c1820']);
  if(bracer)s.push([78,-.5,0,62,31,52,bracer],[54,-1,0,5,33,54,'#9aa0ab'],[102,-1,0,5,33,54,'#9aa0ab']);
  g.add(solid(s));g.fingers=[-15.5,-5,5.5,16].map((z,i)=>{const L=[25,30,28,20][i],f=new THREE.Group(),q=[[-L/2,-5,0,L,10,9,h],[-L*.52,5,0,3,.8,8,dk]];if(nails)q.push([-L+3,4.4,0,7,1.6,7,nails]);if(ring===i)q.push([-8,-5.4,0,5,11,10,'#e2b64c']);f.add(solid(q));f.position.set(-18,10,z);g.add(f);return f});
  return g;
}
let seated=[]; // the joints of everyone who sits here, put right after every move
// Someone who sits at a side of the table. `side` is 1 for the right and -1 for the left.
function sitter(side,E,z,{coat,skin,hair,hat,legs='#23212b',wide=150,astride,shoes='#17141c',...look}){
  const g=new THREE.Group(),cd='#'+new THREE.Color(coat).multiplyScalar(.8).getHexString(),a=arm({skin,sleeve:coat,len:118,...look}),b=arm({skin,sleeve:coat,len:118,...look}),chest=new THREE.Group();a.name=b.name='arm';chest.name='chest';
  chest.add(solid([[150,-200,0,120,300,206,coat],[150,100,0,96,26,178,coat],...[-1,1].map(d=>[150,38,d*118,78,58,44,coat]),[150,126,0,60,12,80,cd],[88,-200,0,6,300,24,look.shirt||cd],...(astride?[[146,-4,0,104,40,astride*1.7,legs],...[-1,1].flatMap(d=>[[140,-250,d*(astride-10),66,290,58,legs],[126,-286,d*(astride-6),104,38,54,shoes],[126,-286,d*(astride-6),108,10,58,'#f0eee8']])]:[[60,-210,-62,190,74,78,legs],[60,-210,62,190,74,78,legs]]),[148,138,0,62,26,56,skin],[150,164,0,86,70,84,skin],[158,186,0,92,58,92,hair],[112,222,0,26,20,88,hair],[106,188,-18,2,9,8,'#1c1820'],[106,188,18,2,9,8,'#1c1820'],...(hat?[[146,228,0,150,7,146,hat],[150,235,0,88,34,86,hat],[150,240,0,91,9,89,cd]]:[])]));
  const rest=[[-62,0,-wide/2,.16],[-62,0,wide/2,-.16]];[a,b].forEach((m,i)=>{m.userData.rest=rest[i];m.position.set(...rest[i].slice(0,3));m.rotation.y=rest[i][3]});a.scale.z=-1; // thumbs point at each other
  // the upper arm runs from the elbow to the shoulder, wherever the hand goes
  const uppers=[a,b].map((m,i)=>{const d=i?1:-1,e=solid([[0,-16.6,0,42,33,53.6,coat]]),u=solid([[.5,-21,0,1,42,45,coat]]);e.position.set(146,12,0);m.add(e);u.name='upper';g.add(u);return{m,u,at:new THREE.Vector3(150,64,d*119)}}),X1=new THREE.Vector3(1,0,0),e=new THREE.Vector3(),w=new THREE.Vector3();
  seated.push(()=>{for(const{m,u,at}of uppers){m.updateMatrix();e.set(146,12,0).applyMatrix4(m.matrix);w.copy(at).add(chest.position).sub(e);u.position.copy(e);u.scale.x=w.length();u.quaternion.setFromUnitVectors(X1,w.normalize())}});

  g.add(chest,a,b);g.position.set(side*E,T,z);g.scale.x=side;
  // moves: 0 to 1 how far an arm is lifted towards its owner
  // the hand comes up in front of the mouth and the elbow swings out beside the body, so nothing passes through the chest
  const lift=(m,q)=>{const r=m.userData.rest,d=Math.sign(r[2]);m.position.set(r[0]+(50-r[0])*q,r[1]+(118-r[1])*q,r[2]+(34*d-r[2])*q);m.rotation.z=-.6*q;m.rotation.y=r[3]+(-d*1.5-r[3])*Math.min(1,q*1.2)};
  // a spot in the hand, for what it holds
  const grip=(m,x,y,z)=>{m.updateWorldMatrix(true,false);return m.localToWorld(new THREE.Vector3(x,y,z))};
  const curl=(m,q)=>m.fingers.forEach(f=>{f.rotation.z=q*1.25;f.position.y=10+q*3});
  return{g,a,b,chest,lift,curl,grip,
    // a resting hand never lies quite still: now and then it shifts to another spot
    rest(m,t,seed){const n=Math.floor(t/6.3+seed),e=smooth(((t/6.3+seed)%1)*6.3/.8),at=i=>[rnd(i,seed*9)*16-6,rnd(i,seed*9+1)*12-6,rnd(i,seed*9+2)*.22-.11],A=at(n-1),B=at(n);
      lift(m,0);m.position.x+=A[0]+(B[0]-A[0])*e;m.position.z+=A[1]+(B[1]-A[1])*e;m.rotation.y+=A[2]+(B[2]-A[2])*e;m.position.y+=Math.sin(Math.PI*e)*9+Math.sin(t*1.2+seed*5)*.8},
    // breathing, a slow sway, and `lean` towards the table
    sway(t,lean=0){const f=side*3+z;chest.position.set(Math.sin(t*.41+f)*6-lean*26,Math.sin(t*1.25+f)*3,Math.sin(t*.29+f*2)*6)},
    drum(m,t,on=1){m.fingers.forEach((f,i)=>{const q=(t*1.5+(3-i)*.13)%1;f.rotation.z=on*(q<.22?-.42*Math.sin(q/.22*Math.PI):0)})}};
}
// Someone who stands or walks: from above you see shoulders, and legs further down.
function stander(floor,{coat,legs,shoes='#17141c',hair='#2a2026',skin='#c98d68',hat}){
  const g=new THREE.Group();g.name='stander';const L=[-1,1].map(d=>{const m=solid([[0,-150,0,44,150,46,legs],[-8,-166,0,62,18,44,shoes]]);m.position.set(0,166,d*27);g.add(m);return m}),up=new THREE.Group(),cd='#'+new THREE.Color(coat).multiplyScalar(.8).getHexString();
  up.add(solid([[0,150,0,84,176,118,coat],[0,326,0,66,10,96,coat],[0,160,-70,42,150,26,cd],[0,160,70,42,150,26,cd],[-4,146,-70,26,18,22,skin],[-4,146,70,26,18,22,skin],[0,336,0,56,54,56,skin],[6,352,0,60,46,62,hair],[0,390,0,58,8,58,hair],...(hat?[[0,394,0,104,6,104,hat],[0,400,0,60,24,60,hat]]:[])]));g.add(up);g.position.y=floor;
  g.step=(t,on)=>{L.forEach((m,i)=>{m.rotation.z=on?Math.sin(t*6+i*Math.PI)*.5:0});up.position.y=on?Math.abs(Math.sin(t*6))*5:Math.sin(t*1.3+g.position.x)*1.5};return g;
}
// A cigarette held between the first two fingers. `tip` is where it burns.
function smoke(m,lift){
  const c=solid([[-20,-3,0,46,6,6,'#f4efe4'],[9,-3,0,14,6,6,'#d9954f']]),tip=new THREE.Object3D(),v=new THREE.Vector3();tip.position.x=-43;c.add(tip);m.fingers[0].position.z=-19.5;m.fingers[1].position.z=-4;m.fingers[2].position.z=6.5;m.add(c);
  // `d` brings it to the lips: it stays between the same fingers and only turns there, and the hand itself goes the last bit of the way
  const X1=new THREE.Vector3(1,0,0),Z1=new THREE.Vector3(0,0,1),q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),way=new THREE.Vector3(.99,-.12,0),held=new THREE.Vector3(-38,11,-11.8),near=new THREE.Vector3(104,151,0).addScaledVector(way,-15);
  lift(m,1);m.updateMatrix();near.sub(held.clone().applyMatrix4(m.matrix));q1.setFromUnitVectors(X1,way.transformDirection(m.matrix.clone().invert()));lift(m,0);
  return(tap,d=0)=>{m.fingers.forEach((f,i)=>f.rotation.z=i<2?.12:.75+i*.08);c.position.copy(held);q0.setFromAxisAngle(Z1,-.55+tap*.85);
    if(d){q0.slerp(q1,d);m.position.addScaledVector(near,d)}c.quaternion.copy(q0);
    m.updateWorldMatrix(true,true);return tip.getWorldPosition(v)};
}
// The other player's body, behind the cards: chest, shoulders, collar and head. They sit close to the table, so it is mostly the chest you see.
function torso({sleeve,skin='#b98160',shirt,hair='#241a18',open}){
  const c=m=>'#'+new THREE.Color(sleeve).multiplyScalar(m).getHexString(),sh=shirt||c(.62);
  return solid([[0,-300,0,300,330,120,c(.92)],[0,30,-4,262,16,104,c(.92)],[0,46,-10,190,12,84,c(.86)],...[-1,1].flatMap(d=>[[d*164,-30,0,46,72,96,sleeve],[d*164,42,-2,38,8,80,c(.94)]]),
    [0,-300,60.5,open?64:10,330,2,sh],[0,30,48.5,open?56:10,16,2,sh],...(open?[-1,1].map(d=>[d*38,-300,61,13,346,4,c(.72)]):[[0,-300,62,3,330,2,c(.45)]]),[0,58,-12,104,16,76,c(.74)],[0,58,-12,62,44,54,skin],[0,98,-10,88,84,84,skin],[0,150,-18,96,44,92,hair],[0,112,-56,94,60,12,hair]]);
}
/* ---------- Further away: seen only behind the menus, when the camera leans over ---------- */
// The floor goes on in coarser squares, and something closes the view at the back.
function yonder(g,y,tones,u,list){const out=new THREE.Group();out.name='yonder';const f=sheet(8400,5200,u,(a,b)=>pick(tones,a,b+900));f.position.set(0,y-7,-500);f.receiveShadow=false;const m=solid(list,false);m.receiveShadow=false;out.add(f,m);g.add(out)}
// What plays the music in a place. It can be clicked, and it stands at an angle; `on` draws something that moves on it.
function player(g,{x,z,s=1,a=0,w,d,h},list){
  const o=new THREE.Group(),hear=new THREE.Box3(),at=[x,z],c=Math.cos(a),n=Math.sin(a);o.add(solid(list));o.rotation.y=a;o.scale.setScalar(s);g.add(o);
  const set=x=>{at[0]=x;o.position.set(x,T,z);const q=(w/2*c+d/2*Math.abs(n))*s,r=(d/2*c+w/2*Math.abs(n))*s;hear.min.set(x-q,T,z-r);hear.max.set(x+q,T+h*s,z+r)};set(x);
  return{o,hear,set,on:(put,x,y,z2,w,h,d,col)=>put(at[0]+(x*c+z2*n)*s,T+y*s,at[1]+(z2*c-x*n)*s,w*s,h*s,d*s,col,a)};
}
// On an upright phone things stand between the other player's sleeve and the edge of the view: `r` is how wide the thing is from its middle.
const beside=(half,r)=>Math.max(150+r,Math.min(162+r,half-r*.75));
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).flat();
// How far someone is through a gesture that comes back every `every` seconds: up, hold, down.
const gesture=(t,every,at,up,hold,down=up)=>{const c=(t+every)%every-at;return c<0?0:smooth(c/up)*(1-smooth((c-up-hold)/down))};
// Walks past behind the table now and then. Returns where the walker is.
function pass(w,t,every,at,secs,far,z){const c=(t%every)-at,q=c/secs,dir=Math.floor(t/every)%2?-1:1;w.visible=q>0&&q<1;if(w.visible){w.position.x=dir*(q*2-1)*far;w.position.z=z;w.rotation.y=dir>0?Math.PI:0;w.step(t,true)}return w.visible}

/* ---------- The tavern: candlelight, a tankard, coins, a blade in the wood ---------- */
function tavern({P,HX}){
  const g=new THREE.Group(),E=P?HX+70:HX+190,M=HX+62,far=P?-364:-312,top=sheet(E*2,360-far,4,planks(['#4f3324','#4a2f20','#553826','#44291c'],'#24150f',17,90));top.position.set(0,T,(360+far)/2);
  const floor=sheet(3600,2600,16,(x,y)=>{const r=Math.floor(y/5),i=Math.floor((x+r%2*4)/8);return y%5===0||(x+r%2*4)%8===0?'#16131a':pick(['#2c2831','#312c37','#27232c'],i,r)});floor.position.set(0,-430,0);g.add(floor,top);
  // barrels, more tables with a candle, and a timbered wall
  yonder(g,-430,['#2a2630','#2e2934','#26222b'],60,[[0,-430,-1560,8400,1100,40,'#2b2220'],[0,-430,-1530,8400,150,24,'#3a261a'],...many(22,i=>[[(i-10.5)*380,-430,-1524,54,1100,40,'#46301f']]),
    ...many(9,i=>{const x=(i-4)*520+rnd(i,90)*160,z=-1400+rnd(i,91)*60;return i===4?[]:[...disc(x,-430,z,88,150,'#5c3d27',{u:22}),...[-396,-320].flatMap(y=>disc(x,y,z,88,16,'#7c8089',{u:22}).map(b=>[b[0],b[1],b[2],b[3]+10,b[4],b[5]+8,b[6]])),...disc(x,-280,z,76,4,'#6f4b30',{u:22})]}),
    ...[[-1250,-900],[-560,-1120],[640,-1060],[1380,-820],[-1700,-300],[1750,-200]].flatMap(([x,z])=>[[x,-240,z,330,24,220,'#4f3324'],[x,-430,z,60,190,60,'#3a2519'],[x,-216,z+74,330,1.5,4,'#3a2519'],[x-20,-216,z,26,40,26,'#e6d7b0'],[x-20,-176,z,12,20,12,'#ffb347'],[x+80,-216,z+30,44,46,44,'#5c3d27'],[x-230,-430,z,90,110,90,'#3f2a1c'],[x+230,-430,z,90,110,90,'#3f2a1c']])]);
  const dark='#25160f',s=[[0,T-26,far,E*2,26,4,'#2f1c13']],cs=P?.66:1,cz=P?-300:-232,wax=[],holder=new THREE.Group();let cx=P?-190:-M-32;
  const candle=(x,z,r,h)=>wax.push(...disc(x,T+5,z,r+7,3,'#b9a984'),...disc(x,T+8,z,r,h-8,'#e6d7b0'),...disc(x,T+h,z,r-4,1,'#f7c873'),[x-r+1,T+h*.35,z+r-3,5,h*.5,5,'#f2e4bf'],[x+r-5,T+h*.55,z+r-5,5,h*.35,5,'#f2e4bf'],[x,T+h,z,3,7,3,'#2a1c16']);
  wax.push(...shadow(0,0,46,dark),...disc(0,T,0,44,4,'#6c6257'),...disc(0,T+4,0,38,1,'#514941'));candle(-12,6,15,62);candle(20,-8,12,38);holder.add(solid(wax));holder.scale.setScalar(cs);holder.position.set(cx,0,cz);g.add(holder);
  // a music box: a pinned brass drum that turns, and a lid lined with cloth
  const chime=player(g,{x:P?190:M+34,z:P?-296:-214,s:P?.52:1,a:P?-.34:-.3,w:104,d:60,h:62},[[6,.1,-5,106,.5,62,dark],[0,0,0,100,5,58,'#2f1c13'],[0,5,26,100,23,6,'#5c3a24'],[0,5,-26,100,23,6,'#5c3a24'],[-47,5,0,6,23,46,'#4f3324'],[47,5,0,6,23,46,'#4f3324'],[0,5,0,88,3,46,'#1d120d'],[0,28,-30,100,34,5,'#5c3a24'],[0,28,-27.2,86,28,1,'#2f1c13'],[-44,8,29.5,8,16,1.5,'#b98a3c'],[44,8,29.5,8,16,1.5,'#b98a3c'],[0,12,29.5,14,10,1.5,'#b98a3c'],[0,20,18,76,2.5,9,'#c3c8d1'],[-41,8,-3,5,18,8,'#8a6a34'],[41,8,-3,5,18,8,'#8a6a34']]),
    drum=new THREE.Group(),crank=new THREE.Group(),PINS=many(26,i=>{const a=Math.floor(rnd(i,61)*8)*Math.PI/4;return[[(i-12.5)*2.8,Math.sin(a)*10-1,Math.cos(a)*10,2,2,2,'#f6dc94']]});
  drum.add(solid([[0,-10,0,76,20,9,'#c4974c'],[0,-4.5,0,76,9,20,'#c4974c'],[0,-8,0,75,16,16,'#a87a34'],...PINS]));drum.position.set(0,19,-4);crank.add(solid([[3,-2,0,8,4,4,'#9aa0ab'],[8,-3,0,3,20,5,'#9aa0ab'],[14,13,0,12,6,6,'#3a241b']]));crank.position.set(50,18,-4);chime.o.add(drum,crank);
  const lamp=[spot(cx,cz,P?170:250,'#7a3f14'),spot(cx,cz,P?70:90,'#8a5a20')],hearth=spot(-HX*.6,-330,560,'#5a2408',300);g.add(...lamp,hearth);
  const tank=new THREE.Group();tank.add(solid([...stack(0,0,0,33,[[12,'#5c3d27'],[7,'#8c919c',3],[35,'#5c3d27'],[7,'#8c919c',3],[13,'#5c3d27']]),...disc(0,74,0,28,4,'#e9dcb8'),[-12,78,-6,13,4,11,'#f6ecd0'],[9,78,8,15,4,13,'#f6ecd0']]));if(!P)g.add(tank);
  let L=null,R=null,coin=null;const back=[stander(-430,{coat:'#33281f',legs:'#211b1a',hat:'#1f1917'}),stander(-430,{coat:'#3c1f22',legs:'#1d1a20',hair:'#5a3a22'})],walk=stander(-430,{coat:'#26302d',legs:'#1c1b1f',hat:'#1a201e'});
  back[0].position.set(-E-40,-430,-765);back[1].position.set(E*.55,-430,-770);for(const b of back)b.rotation.y=Math.PI/2;g.add(...back,walk);
  if(!P){
    L=sitter(-1,E,34,{coat:'#27352f',skin:'#b97f5c',hair:'#2a1d18',hat:'#1c2622',bracer:'#4a3122',shirt:'#6b5a44',wide:210});
    R=sitter(1,E,24,{coat:'#3b2026',skin:'#8a5a3e',hair:'#16120f',glove:'#2a2126',cuff:'#8c919c',wide:220,ring:1});g.add(L.g,R.g);
    for(const[i,a,b]of[[0,-M-4,14],[1,-M+16,38],[2,-M-28,40],[3,-M+2,60],[4,-M-26,2]])for(let n=0;n<=(i===0?4:i%2);n++)s.push(...disc(a+n%2,T+n*4,b,12,3.4,(i+n)%2?'#d9a23c':'#b98228',{u:4}));
    const die=(x,z,n)=>{s.push([x,T,z,20,20,20,'#d9cdb4']);const q=[[0,0],[-6,-6],[6,6],[-6,6],[6,-6]];for(const[a,b]of n===3?q.slice(0,3):n===5?q:q.slice(1))s.push([x+a,T+20,z+b,4,.6,4,'#3a2317'])};die(-M+12,92,5);die(-M-20,84,3);
    // a dagger driven into the table, and a letter with a broken seal
    const dx=M+44,dz=222;s.push([dx+12,T+.1,dz-6,44,.5,16,dark],[dx,T,dz,5,44,15,'#aab2bf'],[dx+2.6,T,dz,1,44,5,'#dfe5ee'],[dx,T+44,dz,13,7,46,'#8a6a34'],[dx,T+51,dz,11,34,11,'#3a241b'],[dx,T+85,dz,15,10,15,'#b98a3c']);
    s.push([M+14,T,10,64,1,84,'#cdbb92'],[M+14,T+1,-12,46,.5,3,'#5d4a35'],[M+14,T+1,-2,40,.5,3,'#5d4a35'],[M+14,T+1,8,46,.5,3,'#5d4a35'],[M+14,T+1,18,28,.5,3,'#5d4a35'],...disc(M+28,T+1,38,9,3,'#8e2a2a',{u:3}));
    coin=solid(disc(0,-1.5,0,10,3,'#f0c04c',{u:4}));g.add(coin);
  }
  g.add(solid(s));
  return{g,speaker:chime.hear,room:P&&(half=>{cx=-beside(half,30);holder.position.x=lamp[0].position.x=lamp[1].position.x=cx;chime.set(beside(half,31))}),back:'#120f15',foe:{sleeve:'#1f2230',shirt:'#6b5a44',open:true,hair:'#1a1413',glove:'#3a2c26',cuff:'#8a6a34'},life(t,put,haze,lamp01,hit){
    const f=.82+.1*Math.sin(t*9)+.08*Math.sin(t*23.7)*Math.sin(t*3.1);lamp[0].material.opacity=lamp01*f;lamp[1].material.opacity=lamp01*(f*.9);hearth.material.opacity=lamp01*(.75+.14*Math.sin(t*2.3)+.11*Math.sin(t*5.9));
    const turnBy=Music.playing?t*1.1:0;drum.rotation.x=crank.rotation.x=turnBy;for(let i=0;i<5;i++)chime.on(put,-32+i*16,45,-26.2,12,20-(i%2)*6,1.2,[['#8e2a2a','#c9a24a'],['#28566b','#c3c8d1']][Music.sideOf('tavern')][i%2]);
    for(const[x,z,h,s]of[[cx-12*cs,cz+6*cs,62*cs,cs],[cx+20*cs,cz-8*cs,38*cs,.8*cs]]){const w=Math.sin(t*6+x)*2,e=1+.25*Math.sin(t*13+z);put(x,T+h+7,z,11*s,10*s,11*s,'#f08a2c');put(x+w*.5,T+h+15*s,z,8*s,9*s*e,8*s,'#ffc64a');put(x+w,T+h+23*s*e,z,4*s,7*s*e,4*s,'#fff2b8')}
    for(let i=0;i<7;i++){const p=t*.11+rnd(i),q=p%1,x=-E*.75+rnd(i,Math.floor(p))*E*.9;put(x+Math.sin(t*1.3+i)*16,T+10+q*150,-330+rnd(i,4)*150,4*(1-q),4*(1-q),4*(1-q),i%2?'#ff9a3c':'#ffcf6b')}
    for(const b of back)b.step(t,false);pass(walk,t,41,14,9,E+520,-622);
    if(!L)return;
    // left: lifts the tankard, tips it towards his mouth, sets it down with a thud, and drums while waiting
    const d=gesture(t,23,9,1,2.3,.8),tip=gesture(t,23,9.7,.7,1.1,.6),c9=t%23-13.1,thud=c9>0&&c9<.35?Math.sin(c9/.35*Math.PI)*5:0;
    L.lift(L.a,d);L.curl(L.a,.62);L.a.position.y+=14*(1-d)+thud;L.a.rotation.z-=tip*.12;{const v=L.grip(L.a,-30,0,0);tank.position.set(v.x+tip*8,v.y-14+tip*8,v.z)}tank.rotation.z=tip*.7;
    L.rest(L.b,t,.3);L.curl(L.b,hit);L.b.position.y+=hit*30*Math.abs(Math.sin(t*13));if(hit<.05)L.drum(L.b,t,(t%11)<5?1:0);L.sway(t,-tip*.5+hit*.6);
    // right: tosses a coin twice from an open palm, claps it on the table, looks, and picks it up again
    const u=t%11,h=R.a,flat=smooth((u-5.1)/.45)*(1-smooth((u-9.5)/.6)),aside=smooth((u-7)/.5)*(1-smooth((u-8.8)/.5)),bump=(v,a,b)=>v>a&&v<b?Math.sin((v-a)/(b-a)*Math.PI):0;
    const v=u<4.8?u%2.4:9,q=clamp((v-.45)/1),air=v<9&&q>0&&q<1;R.lift(h,0);
    h.position.y+=(1-flat)*36+Math.sin(Math.PI*flat)*26-bump(v,0,.34)*12+bump(v,.26,.85)*30-bump(v,1.38,1.75)*13+aside*8;h.position.x+=aside*54;h.position.z-=aside*14;h.rotation.x=Math.PI*(1-flat);h.rotation.z=bump(v,.2,.7)*-.28;
    R.curl(h,air?.12:flat>.5?.06:.3);coin.position.set(E-62-10,flat>.5?T+2:T+h.position.y+4+(air?4*104*q*(1-q):0),24-110+(1-flat)*2);coin.rotation.x=air?q*Math.PI*10:0;
    R.rest(R.b,t,.7);R.curl(R.b,hit);R.b.position.y+=hit*30*Math.abs(Math.sin(t*13+1));R.sway(t,aside*.7+hit*.6);
  }};
}

/* ---------- The bar: neon, smoke, whisky, chips, and people who have seen it all ---------- */
function bar({P,HX}){
  const g=new THREE.Group(),E=P?HX+70:HX+190,M=HX+62,far=P?-364:-312,top=sheet(E*2,360-far,4,planks(['#2b2130','#281e2b','#2e2433'],'#19121c',34,300,.1));top.position.set(0,T,(360+far)/2);
  const floor=sheet(3600,2600,20,(x,y)=>(Math.floor(x/7)+Math.floor(y/7))%2?'#221c33':'#15121f');floor.position.set(0,-430,0);g.add(floor,top);
  // the counter with its stools and lit bottles, booths, and low tables
  yonder(g,-430,['#1c1729','#191425','#1f1a2d'],70,[[0,-430,-1560,8400,1100,40,'#191426'],[0,-430,-1330,2500,210,130,'#2a1a2c'],[0,-220,-1330,2540,14,150,'#4b3550'],[0,-250,-1263,2500,8,4,'#e0468f'],
    ...[0,1].flatMap(k=>[[0,-60+k*170,-1510,2400,14,70,'#3a2b44'],[0,-46+k*170,-1536,2400,6,8,k?'#3fb6c9':'#e0468f'],...many(44,i=>rnd(i,k+92)>.16?[[(i-21.5)*54,-46+k*170,-1504,24,60+rnd(i,k+93)*44,24,pick(['#3f8f72','#c58a2c','#8a3550','#9fb4c9','#5b6ee1'],i,k+94)]]:[])]),
    ...many(9,i=>[...disc((i-4)*270,-290,-1180,52,16,'#8a2742',{u:13}),[(i-4)*270,-430,-1180,18,140,18,'#8b93a8']]),
    ...[-1,1].flatMap(d=>many(3,i=>[[d*(1720+i*130),-430,-1100+i*420,300,150,340,'#571c34'],[d*(1850+i*130),-430,-1100+i*420,70,300,334,'#6b2341']])),
    ...[[-1050,-960],[1080,-940]].flatMap(([x,z])=>[...disc(x,-260,z,130,14,'#2f2538',{u:26}),[x,-430,z,26,170,26,'#8b93a8'],[x,-246,z,22,30,22,'#ffb36b']])]);
  const dark='#150f18',s=[[0,T-20,far,E*2,20,4,'#8b93a8']];
  const pink=spot(-HX*.9,-250,P?260:430,'#7a1450',P?190:280),blue=spot(HX*1.05,-190,P?250:420,'#0c4a74',P?190:300),low=spot(HX*1.1,230,330,'#3a1660');g.add(pink,blue,low);
  const as=P?.66:1,az=P?-300:10,tray0=new THREE.Group(),ash=[];let ax=P?-190:-M-6;{const ax=0,az=0;ash.push(...shadow(ax,az,48,dark),...disc(ax,T,az,46,5,'#39424f'),...disc(ax,T+5,az,46,13,'#566273',{inner:34}),...disc(ax,T+5,az,33,2,'#4a4650'),[ax-10,T+7,az+8,16,3,10,'#8d8890'],[ax+12,T+7,az-10,12,3,12,'#6f6a75'],
    [ax+2,T+7,az+14,22,7,7,'#efe9dc'],[ax+16,T+7,az+14,8,7,7,'#d08a4a'],[ax-14,T+7,az-8,7,7,18,'#efe9dc'],[ax-14,T+7,az-20,7,7,8,'#d08a4a']);if(P)ash.push([ax+36,T+18,az-6,48,7,7,'#f4efe4'],[ax+8,T+18,az-6,8,6,6,'#7d7780'])}tray0.add(solid(ash));tray0.scale.setScalar(as);tray0.position.set(ax,0,az);g.add(tray0);
  // an old valve radio with a lit dial
  const radio=player(g,{x:P?190:M+34,z:P?-296:-214,s:P?.52:1,a:P?-.34:-.3,w:112,d:50,h:72},[[6,.1,-5,112,.5,52,dark],[0,0,0,106,4,46,'#1d1214'],[0,4,0,110,56,44,'#4a2024'],[0,60,0,102,5,40,'#5d2a2c'],[0,65,0,90,4,32,'#6b3232'],[-22,12,22.4,56,44,1.2,'#2a1719'],...many(6,i=>[[-45+i*9.2,12,23.2,3,44,1,'#b98a3c']]),[32,36,22.4,36,20,1.4,'#d8b14a'],[22,14,23,11,11,5,'#e9dcb8'],[42,14,23,11,11,5,'#e9dcb8'],[22,18,26,3,6,1,'#4a2024'],[42,18,26,3,6,1,'#4a2024'],[0,7,22.4,104,2,1.2,'#d8b14a']]);
  const glass=new THREE.Group();glass.add(solid([...disc(0,0,0,31,7,'#93a7b5'),...disc(0,7,0,29,24,'#b8691c'),...disc(0,31,0,32,24,'#a9bcc8',{inner:26}),[-4,27,2,26,13,26,'#dfeaf0'],[-4,40,2,20,1,20,'#f6fbff']]));if(!P)g.add(glass);
  const back=[stander(-430,{coat:'#191a24',legs:'#14141c',hair:'#171217'}),stander(-430,{coat:'#4a1630',legs:'#17141c',hair:'#1f1618',skin:'#8a5a3e'})],walk=stander(-430,{coat:'#e4e0e6',legs:'#15141a',hair:'#1b1719'}),tray=solid([...disc(-70,300,0,58,5,'#9aa3b5',{u:8}),[-84,305,-14,20,46,20,'#7a2338'],[-56,305,16,20,34,20,'#c58a2c']]);walk.add(tray);
  back[0].position.set(-E*.62,-430,-770);back[1].position.set(E+30,-430,-765);for(const b of back)b.rotation.y=Math.PI/2;g.add(...back,walk);
  let L=null,R=null,cig=null,chips=[],screen=null,screenLight=null;
  if(!P){
    L=sitter(-1,E,22,{coat:'#1c1e2b',skin:'#c08a67',hair:'#3a3236',cuff:'#ebe8ee',watch:true,shirt:'#ebe8ee',wide:220});
    R=sitter(1,E,30,{coat:'#571c34',skin:'#a87352',hair:'#17110f',nails:'#c2263f',ring:2,cuff:'#d8b14a',wide:216,shirt:'#1a1016'});g.add(L.g,R.g);
    cig=smoke(L.a,L.lift);
    // chips: fixed stacks, and one that plays in her fingers
    const col=['#b5283c','#e6e0e8','#22304f','#2c6b57'];for(const[i,a,b,n]of[[0,M-2,6,6],[1,M+26,30,9],[2,M-4,46,3],[3,M+24,-14,4]])for(let q=0;q<n;q++)s.push(...disc(a+rnd(i,q)*2,T+q*5,b+rnd(q,i)*2,15,4.4,q%3===2?'#e6e0e8':col[i],{u:5}));
    for(let q=0;q<6;q++){const m=solid(disc(0,0,0,15,4.4,q%2?'#e6e0e8':'#b5283c',{u:5}));g.add(m);chips.push(m)}
    s.push(...disc(-M+14,T+.1,-60,32,.4,'#3a2d3d',{inner:28,u:3}),[-M-20,T+.1,-222,78,.5,48,dark],[-M-26,T,-216,64,14,40,'#1f2a33'],[-M-26,T+14,-216,40,.8,22,'#c8a24a'],[-M+20,T,-206,20,9,34,'#b9c0cc']);
    const fx=-M-24,fz=236;s.push([fx+6,T+.1,fz-5,62,.5,108,dark],[fx,T,fz,58,7,104,'#2b2f3e']);screen=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:'#0d0f18'}));screen.scale.set(50,1,94);screen.position.set(fx,T+7.3,fz);screenLight=spot(fx,fz,120,'#2a4a8a');g.add(screen,screenLight);
  }
  g.add(solid(s));
  return{g,speaker:radio.hear,room:P&&(half=>{ax=-beside(half,31);tray0.position.x=ax;radio.set(beside(half,32))}),back:'#0c0a13',foe:{sleeve:'#20222c',shirt:'#d9d6de',open:true,hair:'#2a2224',skin:'#b98160',cuff:'#d9d6de'},life(t,put,haze,lamp01,hit){
    const q=t%17,cut=q>15.4&&q<16.3&&Math.floor(t*14)%3===0?.25:1;pink.material.opacity=lamp01*cut*(.85+.12*Math.sin(t*.8));blue.material.opacity=lamp01*(.85+.13*Math.sin(t*.6+2));low.material.opacity=lamp01*.8;
    {const k=Music.sideOf('bar'),on=Music.playing,w=on?.9+.1*Math.sin(t*7):.55;radio.on(put,32,46,23.4,31,15,1.2,'#'+new THREE.Color(['#ffb84d','#5fd6c4'][k]).multiplyScalar(w).getHexString());radio.on(put,24+k*15+(on?Math.sin(t*.9)*1.5:0),46,24.3,2,15,1,'#8e1f2a')}
    const hot=.5+.5*Math.sin(t*1.1);let sx=ax+12*as,sy=T+22*as,sz=az-6*as,thick=1;
    for(const b of back)b.step(t,false);pass(walk,t,37,11,9,E+520,-622);
    if(L){
      // left: takes a drag, and taps the ash off
      const d=gesture(t,21,7,1.2,1.5),tap=gesture(t,21,15,.5,1.2);L.lift(L.a,d);const r=L.a;r.rotation.y+=tap*.3;r.position.y+=16*(1-d)+tap*16+(tap>.9?Math.abs(Math.sin(t*9))*4:0);r.position.z+=tap*56;r.position.x-=tap*6;{const v=cig(tap,d);sx=v.x;sy=v.y;sz=v.z}thick=d>.5?.3:1;
      if(tap>.9)for(let i=0;i<3;i++){const e=(t*2+i*.3)%1;put(sx+i*3-4,sy-e*14,sz,3,3,3,'#b9b4c0')}
      L.rest(L.b,t,.4);L.curl(L.b,hit);L.b.position.y+=hit*30*Math.abs(Math.sin(t*13));if(hit<.05)L.drum(L.b,t,(t%13)<4?1:0);L.sway(t,tap*.5+hit*.6);
      // right: riffles chips, and lifts the glass from time to time
      const w=gesture(t,29,18,1,2.1,.9),sip=gesture(t,29,18.7,.6,1,.6);R.lift(R.a,w);R.curl(R.a,.55);R.a.position.y+=12*(1-w);R.a.rotation.z-=sip*.1;{const v=R.grip(R.a,-42,0,0);glass.position.set(v.x-sip*6,v.y-12+sip*8,v.z)}glass.rotation.z=-sip*.7;R.sway(t,-sip*.5+hit*.6);
      // the other hand cuts a stack of chips: the top half goes beside it, then the rest goes on top
      const n=Math.floor(t/3.6),c=t%3.6,A=n%2?17:-17,a=smooth((c-.35)/.65),e=smooth((c-1.9)/.65),h=R.b,go=(v,from,to)=>[A-2*A*v,from+(to-from)*v+Math.sin(Math.PI*v)*24];
      const up=go(a,15,0),rest=go(e,0,15),back=smooth((c-1.2)/.5),[hz,hy]=c<1.2?up:c<1.75?[-A+2*A*back,Math.sin(Math.PI*back)*16]:rest;
      R.lift(h,0);h.position.z+=hz;h.position.y+=hy+13;R.curl(h,.5);chips.forEach((m,i)=>{const[z,y]=(i>2)===(n%2===0)?up:rest;m.position.set(E-62-40,T+y+(i%3)*5,138+z)});
      if((t%21)>9.6&&(t%21)<11.8){const e=clamp((t%21-9.6)/2.2);for(let i=0;i<5;i++)haze(-E+10+e*(60+i*26),T+96+i*7+e*16,14+Math.sin(i*2.1+t)*(8+e*22),9+i*3+e*9,7+i*2,9+i*3+e*9,'#cfd3e6',.3*(1-e))}
    }
    put(sx,sy,sz,6,7,7,hot>.5?'#ff7a3a':'#d8452a');
    for(let i=0;i<9;i++){const q=(t*.13+i/9)%1,w=Math.sin(t*.7+q*7)*(4+q*26);haze(sx+w,sy+6+q*150,sz-2-q*14,5+q*17,9+q*9,5+q*17,'#cfd3e6',.32*thick*(1-q)*Math.min(1,q*9))}
    if(screen){const n=t%31,on=n>9&&n<13;screen.material.color.set(on?'#25355f':'#0d0f18').multiplyScalar(lamp01);screenLight.material.opacity=on?lamp01*.8:0;const x=-M-24;if(on){put(x,T+8.3,220,38,.8,14,'#eef1ff');put(x-10,T+8.9,217,12,.6,3,'#5b6ee1');put(x+2,T+8.9,223,26,.6,3,'#9aa4cc')}}
  }};
}

/* ---------- The park, and the place everyone has: a plain bench, late in the afternoon ---------- */
// Letters painted on a surface, three blocks wide and five high.
const ABC={D:'110101101101110',N:'111101101101101',Z:'111001010100111',1:'110011110100011',2:'101110011101010',3:'011110101011110'}; // 1 to 3 are made up
const word=(txt,x,y,z,u,c)=>[...txt].flatMap((l,n)=>[...ABC[l]].flatMap((b,i)=>b==='1'?[[x+(n*4+i%3)*u,y,z+Math.floor(i/3)*u,u,.5,u,c]]:[]));
// A Dogue de Bordeaux: wide chest, heavy head, short muzzle, wrinkles. It looks to -x.
function mastiff(floor){
  const g=new THREE.Group();g.name='dog';const F='#9c5229',D='#7d3f20',M='#4f281a',W='#d9b48e',legs=[[-62,-28],[-62,28],[66,-25],[66,25]].map(([x,z])=>{const m=solid([[0,-74,0,30,74,26,F],[-6,-84,0,40,12,30,D]]);m.position.set(x,84,z);g.add(m);return m});
  g.add(solid([[0,72,0,170,62,78,F],[-52,64,0,76,80,92,F],[-92,70,0,10,50,40,W],[0,134,0,150,5,50,D],[72,76,0,36,56,70,F],[-72,138,0,46,18,66,F],[-84,112,0,16,34,88,'#22202a'],[-84,112,45,10,10,3,'#c9ccd6']]));
  const head=new THREE.Group();head.add(solid([[0,-20,0,74,64,84,F],[-46,-22,0,36,42,62,M],[-62,-8,0,8,16,26,'#17100f'],[-50,-34,-24,30,18,16,M],[-50,-34,24,30,18,16,M],[-8,44,0,50,5,56,D],[-25.5,42,-12,22,5,5,M],[-25.5,42,12,22,5,5,M],[-34.6,38,0,6,7,44,D],[6,10,-47,30,36,10,M],[6,10,47,30,36,10,M],[-38,20,-27,3,8,10,'#17100f'],[-38,20,27,3,8,10,'#17100f'],[-39.5,23,-25,2,4,4,'#d9a23c'],[-39.5,23,25,2,4,4,'#d9a23c']]));head.position.set(-118,136,0);
  const tail=solid([[34,-6,0,70,13,13,F],[72,-8,0,22,10,10,D]]);tail.position.set(84,122,0);g.add(head,tail);g.position.y=floor;
  g.step=(t,on)=>{legs.forEach((m,i)=>m.rotation.z=on?Math.sin(t*5.2+(i===0||i===3?0:Math.PI))*.42:0);head.position.y=136+(on?Math.sin(t*10.4)*3:Math.sin(t*7)*1.5);head.rotation.z=on?.06*Math.sin(t*5.2):0;tail.rotation.y=Math.sin(t*6)*.35;tail.rotation.z=-.5};g.head=head;g.rotation.order='YXZ';g.scale.setScalar(1.25);
  // stands up against a table: 0 on four legs, 1 with the front paws on the edge. The hind feet stay at (x, z), and it faces +z.
  g.rear=(q,x,z)=>{const a=.87*q,e=1.25*(66*Math.cos(a));g.rotation.z=-a;g.position.set(x,floor+1.25*66*Math.sin(a)+q*26,z+e);[0,1].forEach(i=>{legs[i].rotation.z=-1.38*q;legs[i].position.z=(i?1:-1)*(28+24*q)});legs[2].rotation.z=legs[3].rotation.z=a*.8;head.rotation.z=a-.5*q;head.position.x=-118+22*q};
  return g;
}
const BARS=[['#d95763','#e0a93e'],['#3fb6c9','#8a63e0'],['#7ec850','#f2efe2']]; // the speaker's lights, one pair for each tune
// Letters cut into the wood with a knife: every stroke is a groove, deepest in the middle, with one side in the light.
const CUTS=[[[0,-.04,0,1.04],[-.12,0,.5,0],[.5,0,.88,.3],[.88,.3,.88,.7],[.88,.7,.5,1],[.5,1,-.12,1]],[[.9,.16,.45,0],[.45,0,.04,.24],[.04,.24,.86,.72],[.86,.72,.45,1],[.45,1,-.02,.84]],[[-.04,0,.9,0],[.86,-.02,.02,1.02],[0,1,.96,1]]];
function carved(x,y,x0,y0,h){
  const w=h*.72,gap=h*.34;if(x<x0-8||y<y0-6||x>x0+3*w+2*gap+10||y>y0+h+14)return null;let best=1,nx=0,ny=0;
  const cut=(a,b,c,d,t)=>{const u=c-a,v=d-b,q=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v)),ox=x-a-u*q,oy=y-b-v*q,e=Math.hypot(ox,oy)/(t*(.55+.45*Math.sin(Math.PI*clamp(q*.9+.05))));if(e<best){best=e;nx=ox;ny=oy}};
  CUTS.forEach((L,i)=>{const X=x0+i*(w+gap);L.forEach(([a,b,c,d])=>cut(X+a*w,y0+b*h,X+c*w,y0+d*h,h*.115))});cut(x0-5,y0+h+9,x0+3*w+2*gap+7,y0+h+6,h*.06);
  if(best>=1)return null;if(best<.3)return'#1d120a';const lit=(nx*.6-ny*.8)/(Math.hypot(nx,ny)||1);return lit>.25?(best>.78?'#c49a68':'#94693f'):lit<-.25?'#2f1e12':'#553820';
}
function bench({P,HX}){
  const g=new THREE.Group(),E=P?HX+56:HX+190,M=HX+62,FL=-310,B=P?-336:-266,F=P?420:318,W=P?E+60:E+24,D=F-B,slat=D/5/4;
  // fine wood: every plank has its own tone, grain that runs along it, and a few knots the grain bends around
  const tag=P?null:[(M-22+W)/2,(232-B)/2,21],row=D/5/2,tone=(c,m)=>'#'+new THREE.Color(c).multiplyScalar(m).getHexString(),WOOD=['#7b5d41','#836547','#74573c'].map(c=>[.72,.84,.93,1,1.07].map(m=>tone(c,m)));
  // each plank ends a little further in or out, chipped at its corners; the painted wood runs right up to that edge
  const OUT=30,rows=Math.floor((D/5-8)/6),ends=(r,d,i)=>{const edge=Math.min(i,rows-1-i),chip=edge<1?7:edge<2?3:0,q=rnd(r*40+i,d+71);return Math.max(5,8+rnd(r,d+70)*16-chip-(q>.86?5:q>.6?2:0))+3};
  const top=sheet((W+OUT)*2,D,2,(x,y)=>{x-=OUT/2;const over=(x<0?-x:x-W)*2;let rim=false;if(over>-4){const r=Math.min(4,Math.floor(y/row)),i=Math.floor((y*2-r*D/5-6)/6),e=i<0||i>=rows?0:ends(r,x<0?-1:1,i);if(over>=e)return null;rim=over>=e-3}
    if(rim&&y%row>=3)return rnd(x,y)<.5?'#8d6f4c':'#9c7c55';const cut=tag&&carved(x,y,...tag);if(cut)return cut;const r=Math.floor(y/row),b=y-r*row;if(b<3)return b<2?'#15130f':'#211d17';const w=WOOD[Math.floor(rnd(r,2)*3)];if(b<5)return b<4?'#a8865c':'#977650';if(b>row-3)return'#553f2b';
    let v=b+Math.sin(x*.013+r*2.1)*3+Math.sin(x*.041+r*5)*1.2;for(let i=0;i<3;i++){const dx=(x-rnd(r,i+50)*W)/2.4,dy=b-row*(.25+.5*rnd(r,i+60)),d=Math.hypot(dx,dy);if(d<3.2)return d<1.8?'#2f2117':'#4a3423';if(d<8)return w[Math.floor(d)%2?1:3];if(d<26)v+=Math.sign(dy||1)*(26-d)*-.22}
    const l=Math.floor(v/1.5),q=rnd(l+r*97,Math.floor((x+rnd(l,r)*90)/(34+r*5))),f=rnd(x,y+r);return w[q<.1?0:q<.28?1:q<.5?2:q>.9?4:f<.05?2:3]});top.position.set(0,T,(F+B)/2);
  const ground=sheet(3200,2400,10,(x,y)=>{const f=rnd(x,y),edge=72+Math.sin(x*.05)*4+Math.sin(x*.21)*2;if(y>edge)return f>.985?pick(['#a8642c','#b98a34','#8a4a26'],x,y):f>.94?'#a39580':pick(['#8c7f69','#857862','#938670'],x,y);if(f>.985)return pick(['#a8642c','#b98a34','#8a4a26'],x,y);const m=rnd(Math.floor(x/5),Math.floor(y/5))*.5+f*.5;return m<.3?'#3b4a2a':m<.62?'#435230':'#4c5a35'});ground.position.set(0,FL,0);g.add(ground,top);
  // bushes, trees, a lamp post and another bench, with a hedge at the back
  {const GREEN=['#33451f','#3b4f25','#2d3d1c','#47592b'],AUTUMN=['#8a4a26','#a8642c','#7a5a24','#9c5a2a'],clump=(x,y,z,w,tones,i)=>many(7,k=>{const a=rnd(i,k+100)*6.3,q=k?w*.42:0,e=w*(k?.62+rnd(i,k+110)*.2:1);return[[x+Math.cos(a)*q,y+(k?rnd(i,k+120)*w*.35:0),z+Math.sin(a)*q,e,e*.72,e,pick(tones,i,k+130)]]});
   yonder(g,FL,['#415030','#46552f','#3d4b2c','#4a5834'],40,[...many(30,i=>[[(i-14.5)*280,FL,-1540+rnd(i,95)*50,284,230+rnd(i,96)*90,150,GREEN[i%4]],[(i-14.5)*280+60,FL+190,-1520,150,90+rnd(i,97)*70,130,GREEN[(i+2)%4]]]),
     ...[[-1500,-1150],[-900,-1330],[820,-1290],[1560,-1060],[-2050,-500],[2120,-420]].flatMap(([x,z],i)=>[[x,FL,z,74,330,74,'#4a3524'],[x+30,FL,z+24,40,26,40,'#3f2d1e'],...clump(x,FL+290,z,300,i%2?AUTUMN:GREEN,i)]),
     ...[[-1380,-700],[-431,-1171],[333,-1123],[1360,-720],[1800,-760],[-1760,-820]].flatMap(([x,z],i)=>clump(x,FL,z,130,GREEN,i+20)),
     ...[[-60,-1260]].flatMap(([x,z])=>[[x,FL+70,z,360,14,90,'#7b5d41'],[x,FL+120,z-48,360,60,14,'#74573c'],[x-140,FL,z,20,70,80,'#33343a'],[x+140,FL,z,20,70,80,'#33343a']]),
     [480,FL,-1000,26,470,26,'#23262f'],[480,FL,-1000,60,18,60,'#23262f'],[480,FL+470,-1000,64,54,64,'#f0d48a'],[480,FL+524,-1000,84,14,84,'#23262f']])}
  const dark='#48362a',s=[[0,T-20,B,W*2,20,4,'#5a432f']];
  // the wood below that edge, and the long side that shows its grain
  for(let r=0;r<5;r++)for(const d of[-1,1]){const w=WOOD[Math.floor(rnd(r,2)*3)];for(let i=0;i<rows;i++){const e=ends(r,d,i),q=rnd(r*40+i,d+71);s.push([d*(W+e/2-.5),T-20,B+r*D/5+6+(i+.5)*6,e-1,19,6,w[q<.2?1:q<.45?2:3]])}}
  s.push([0,T-20,F,W*2,4,3,'#3f2e20']);for(let x=-W,i=0;x<W;i++){const l=Math.min(W-x,14+Math.floor(rnd(i,80)*12)*4),q=rnd(i,81);
    s.push([x+l/2,T-16,F,l,6,4,['#5d452f','#664c34','#6f543a'][Math.floor(q*3)]],[x+l/2,T-10,F,l,6,4.6,['#6f543a','#785b3f','#664c34'][Math.floor(rnd(i,82)*3)]]);if(q<.93)s.push([x+l/2,T-4,F,l,3.4,5.4,['#94744f','#a07f58','#8a6b48'][Math.floor(rnd(i,83)*3)]]);x+=l}
  for(const d of[-1,1]){const x=d*(W-90);s.push([x,FL,(F+B)/2,54,T-22-FL,D-120,'#77756f'],[x,T-24,(F+B)/2,62,4,D-90,'#33343a']);if(!P)for(const[i,c]of[[0,'#7b5d41'],[1,'#6f523a'],[2,'#826346']])s.push([d*(E+112+i*44),T-236,30,40,16,430,c]);if(!P)for(const z of[-130,190])s.push([d*(E+156),FL,z,120,T-236-FL,34,'#77756f'])}
  if(!P)for(const x of[-W+26,W-26])for(let i=0;i<5;i++)s.push(...disc(x,T,B+(i+.5)*D/5,5,1.5,'#8f9299',{u:3}));
  // a bag of crisps, torn open; on a phone the speaker takes its place
  if(!P){const bag=[];bag.push([6,.1,-5,86,.5,116,dark],[0,0,0,78,9,104,'#b3261f'],[0,9,2,68,8,88,'#c8322a'],[0,17,4,50,4,64,'#d23c32'],[0,0,-57,82,5,12,'#d9dce4'],[0,4,-48,64,11,14,'#201a18'],[-33.5,0,50,10,7,8,'#8f1d18'],[26,0,52,22,7,6,'#8f1d18'],[0,21,26,50,1,18,'#f0c65c'],...word('123',-18.5,21.2,-15,3.7,'#fff3d8'));
  for(const[a,b,c]of[[-14,-70,0],[10,-76,1],[28,-64,0],[-34,-84,1],[2,-58,1],[-52,-30,0],[-50,24,1]])bag.push([a,2,b,c?17:12,2.5,c?12:16,'#e5b04a'],[a,4.4,b,c?9:6,1,c?6:9,'#f3cd78']);
  const pack=solid(bag);pack.position.set(-M-4,T,6);g.add(pack);}
  // the can that serves as an ashtray
  let ax=P?172:E-146;const az=P?-286:-26,tin=new THREE.Group(),can=(x,z,h)=>[...shadow(x,z,24,dark),...disc(x,T,z,20,4,'#9aa0ab',{u:4}),...stack(x,T+4,z,24,[[h*.36,'#21583f'],[h*.3,'#e9e4d4'],[h*.34,'#21583f']],{u:4}),...disc(x,T+4+h,z,22,3,'#c3c8d1',{u:4}),...disc(x,T+7+h,z,20,1.5,'#9aa0ab',{u:4,inner:16})];
  tin.add(solid([...can(0,0,56),[-3,T+67,3,16,.8,12,'#17151a'],[-9,T+67,-6,12,1,8,'#a29da6'],[8,T+67.4,8,7,1,7,'#8d8890'],[7,T+64,-4,6,15,6,'#d08a4a'],[7,T+79,-4,6,4,6,'#efe9dc'],[34,T,20,6,2,5,'#a29da6'],[26,T,32,5,1.5,4,'#8d8890'],[40,T,40,20,6,6,'#efe9dc'],[54,T,40,9,6,6,'#d08a4a']]));tin.position.set(ax,0,az);g.add(tin);
  const LEAF=['#a8642c','#8a4a26','#b98a34','#6a5a2c'];for(let i=0;i<(P?5:13);i++){const x=(rnd(i,11)*2-1)*(W-20),z=B+12+rnd(i,12)*(D-30);if(Math.abs(x)<HX+14&&z>-222)continue;s.push([x,T,z,16,1.5,10,LEAF[i%4]],[x+4,T,z,8,2,18,LEAF[i%4]],[x-12,T,z,8,1.5,2,'#4a2f1c'])}
  const sun=[0,1,2,3,4].map(i=>{const m=spot((rnd(i,20)*2-1)*E,-240+i*120,120+rnd(i,21)*80,'#54360f',80+rnd(i,22)*40);m.position.y=T+1.4;g.add(m);return m});
  const phone=(w,d)=>{const q=new THREE.Group(),face=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:'#0d0f18'}));face.scale.set(w-7,1,d-9);face.position.y=6.6;q.add(solid([[0,0,0,w,6.4,d,'#2b2f3a'],[w/2-8,6.4,-d/2+3,5,.6,2,'#11131a']]),face);q.face=face;g.add(q);return q};
  const idle=phone(50,98),glow=spot(0,0,110,'#2a4a8a');g.add(glow);idle.position.set(P?24:M+42,T,P?-312:76);idle.rotation.y=Math.PI/2;glow.position.set(idle.position.x,T+1.2,idle.position.z);
  const back=[stander(FL,{coat:'#26324a',legs:'#1d1c22',hair:'#1b1615',skin:'#8a5a3e'}),stander(FL,{coat:'#4a3a2b',legs:'#22242d',hair:'#4a3326',hat:'#2b2622'})],run=stander(FL,{coat:'#8a2f2a',legs:'#1d1e24',hair:'#3a241a'}),dog=mastiff(FL);
  [[-E-150,-725],[E+120,-735]].forEach(([x,z],i)=>{back[i].position.set(x,FL,z);back[i].rotation.y=Math.PI/2});g.add(...back,run,dog);
  // a soft pool of shade under everyone who stands or walks on the grass; anything with a hard edge looks like a broken shadow
  const casts=[...back,run,dog],cast=casts.map(b=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(b===dog?330:300,b===dog?170:210),new THREE.MeshBasicMaterial({color:'#12160c',alphaMap:spotMap,transparent:true,opacity:.7,depthWrite:false}));m.rotation.x=-Math.PI/2;g.add(m);return m});
  let L=null,R=null,cig=null,mine=null,crisp=null;
  // a small speaker, set down at an angle near the far edge; on a phone it slides along with the width of the view (room)
  const amp=player(g,{x:P?-190:M+20,z:P?-292:-222,s:P?.72:1,a:P?.42:-.36,w:112,d:44,h:48},[[6,.1,-5,104,.5,46,dark],[0,0,0,98,40,40,'#23262f'],[0,40,0,84,4,28,'#2f333e'],[-51,5,0,5,30,30,'#3b404d'],[51,5,0,5,30,30,'#3b404d'],[-14,44,0,7,1,2,'#c9ccd6'],[14,44,0,7,1,2,'#c9ccd6'],[14,44,0,2,1.2,7,'#c9ccd6']]);
  if(!P){
    L=sitter(-1,E,26,{coat:'#5c606b',skin:'#c3906e',hair:'#4a3326',cuff:'#4a4e58',legs:'#2a3346',shoes:'#d9d6ce',wide:222});
    R=sitter(1,E,30,{coat:'#1d1f27',skin:'#8a5a3e',hair:'#17110f',cuff:'#14151b',legs:'#1d1f27',shoes:'#b9bcc6',stripes:'#e6e6ea',wide:216});g.add(L.g,R.g);
    mine=phone(52,100);mine.rotation.order='YXZ';cig=smoke(R.a,R.lift);crisp=solid([[0,0,0,16,3,13,'#e5b04a'],[0,3,0,9,1,7,'#f3cd78']]);g.add(crisp);
    // a lighter, keys
    s.push([-M+2,T,-92,12,8,30,'#d9a23c'],[-M+2,T,-110,12,8,7,'#b9bcc6'],...disc(-M-34,T,-226,13,2.5,'#c3c8d1',{inner:9,u:3}),[-M-22,T+.5,-212,8,2.5,26,'#d8b14a'],[-M-42.6,T+.5,-208,8,2.5,26,'#b9bcc6']);
  }
  const bird=new THREE.Group(),trunk=solid([[0,8,0,42,24,24,'#565b68'],[-8.4,10,0,26,20,25,'#4a5a5c'],[28,16,0,24,7,14,'#3a3d48'],[4,20,-13,28,11,2,'#6d7280'],[4,20,13,28,11,2,'#6d7280'],[10,20,-14.2,5,11,.8,'#2b2d36'],[10,20,14.2,5,11,.8,'#2b2d36'],[-4,0,-5,3,8,3,'#8a4a42'],[-4,0,5,3,8,3,'#8a4a42'],[-7,0,-5,9,1.5,5,'#8a4a42'],[-7,0,5,9,1.5,5,'#8a4a42']]),beak=new THREE.Group(),wings=new THREE.Group();
  beak.add(solid([[2,-8,0,12,14,14,'#3f5a55'],[0,4,0,17,15,15,'#4b505c'],[-12,8,0,9,4,4,'#22202a'],[-3,11,-8,4,4,1,'#c8642c'],[-3,11,8,4,4,1,'#c8642c']]));beak.position.set(-20,28,0);
  const wl=solid([[0,0,-19,26,3,38,'#6d7280']]),wr=solid([[0,0,19,26,3,38,'#6d7280']]);wl.position.set(2,30,-10);wr.position.set(2,30,10);wings.add(wl,wr);bird.add(trunk,beak,wings);bird.scale.setScalar(P?.95:1.15);g.add(bird);
  const far0=[-M+2,-222],near0=[-M-22,238], // on a phone held sideways the messages cover the far corner, so the pigeon stays at the near one
    blob=solid(disc(0,0,0,24,.5,dark),false);g.add(blob,solid(s));
  return{g,speaker:amp.hear,room:P&&(half=>{amp.set(-beside(half,42));ax=beside(half,20);tin.position.x=ax}),back:'#2c3520',foe:{sleeve:'#2f4a3c',hair:'#33231b',skin:'#c08a67',cuff:'#263c31'},life(t,put,haze,lamp01,hit){
    sun.forEach((m,i)=>{m.material.opacity=lamp01*(.7+.3*Math.sin(t*.5+i*1.7));m.position.x=(rnd(i,20)*2-1)*E+Math.sin(t*.35+i)*22});
    for(const b of back)b.step(t,false);
    // the dog strolls by on its own, well behind the other player. It stops beside them to look, or every other time puts its paws on the table
    const far=E+620,stop=P?0:462,c0=t%40-5,tour=Math.floor(t/40),dir=tour%2?-1:1,paws=!P&&tour%2===0,stay=P?0:paws?3.1:4,go1=(far+dir*stop)/95,c1=c0-go1,hold=c1>0&&c1<stay,way=c=>c<go1?dir*(-far+c*95):c<go1+stay?stop:stop+dir*(c-go1-stay)*95;
    const lane=x=>P?-572:-430-166*(1-smooth((Math.abs(x)-335)/130));dog.visible=c0>0&&c0<go1+stay+(far-dir*stop)/95;
    if(dog.visible){const x=way(c0),z=lane(x);let y=Math.atan2(lane(x+dir)-z,-dir);if(y<-Math.PI/2)y+=Math.PI*2;dog.rear(0,x,0);dog.step(t,!hold);dog.head.rotation.y=0;
      const turn=paws&&hold?smooth(c1/.55)*(1-smooth((c1-2.55)/.55)):0,up=paws&&hold?smooth((c1-.5)/.45)*(1-smooth((c1-2.1)/.45)):0;dog.rotation.y=y+(Math.PI/2-y)*turn;
      if(up>0)dog.rear(up,x,-560+232*up*up);else dog.position.set(x,FL,z+(-478-z)*turn);
      if(up>.9)dog.head.rotation.y=Math.sin((c1-1)*5)*.3;else if(hold&&!paws)dog.head.rotation.y=dir*smooth(Math.min(c1,stay-c1)/.6)*1.1}
    pass(run,t*1+20,61,9,6,E+560,-875);if(run.visible)run.step(t*1.9,true);
    casts.forEach((b,i)=>{cast[i].visible=b.visible;cast[i].material.opacity=.7*lamp01;cast[i].position.set(b.position.x+12,FL+1.5+i*.3,b.position.z-10)});
    const c=t%38,away=smooth((c-29)/1.6)*(1-smooth((c-35)/1.8)),n=Math.floor(c/1.7),q=(c/1.7)%1,home=innerHeight<480?near0:far0,at=i=>[home[0]+(rnd(i,31)-.5)*56,home[1]+(rnd(i,32)-.5)*(P?16:44)],A=at(n),B=at(n+1),e=smooth(q/.3),walkB=away>0?0:Math.sin(Math.PI*clamp(q/.3)*3);
    const x=A[0]+(B[0]-A[0])*e,z=A[1]+(B[1]-A[1])*e;bird.position.set(x-away*(P?-330:330),T+away*260,z-away*260);bird.visible=!P&&away<.98; // on a phone there is no room for it beside the other player's cards
    bird.rotation.y=away>0?(P?Math.PI*.85:-.67)+(c>34?Math.PI:0):Math.atan2(B[1]-A[1],-(B[0]-A[0]));
    const fly=away>0&&away<1;wings.visible=fly;if(fly){const a=Math.sin(t*30)*.9;wl.rotation.x=a;wr.rotation.x=-a}
    const peck=away===0&&q>.45&&q<.9&&n%3!==0?Math.abs(Math.sin((q-.45)*Math.PI*4.4)):0;beak.position.set(-20-peck*6-Math.abs(walkB)*5,28-peck*20,0);beak.rotation.z=peck*.9;blob.position.set(x+7,T+.2,z-5);blob.visible=!P&&away<.06;
    const gust=1+2.2*gesture(t,27,19,1,2);for(let i=0;i<8;i++){const p=t*.085+rnd(i,40),q=p%1,r=Math.floor(p),x=(rnd(i,r+41)*2-1)*(E+90);put(x+Math.sin(t*1.4+i)*26*gust,260-q*(284+(Math.abs(x)<E?0:400)),-330+rnd(i,r+47)*190+q*40,15,2,10,LEAF[(i+r)%4],t*1.1*gust+i,Math.sin(t*1.7+i)*.7)}
    const n2=t%26,lit=n2>12&&n2<16.5;idle.face.material.color.set(lit?'#25355f':'#0d0f18').multiplyScalar(lamp01);glow.material.opacity=lit?lamp01*.8:0;
    if(lit){const a=idle.rotation.y,at2=(x,z,w,d,c,y=8)=>put(idle.position.x+x*Math.cos(a)+z*Math.sin(a),T+y,idle.position.z-x*Math.sin(a)+z*Math.cos(a),w,1,d,c,a);at2(0,-18,36,14,'#eef1ff');at2(-10,-18,10,8,'#4cae6a',9.4)}
    {const beat=Math.pow(1-(t*2)%1,2);for(let i=0;i<7;i++){const h=8+20*Math.abs(Math.sin(t*(3+i*.7)+i))*(.4+.6*beat)*(Music.playing?1:.25);amp.on(put,-30+i*10,6+h/2,20.6,6,h,1.5,BARS[Music.sideOf('bench')][i%2])}amp.on(put,0,20,20.4,90,1.5,1,BARS[Music.sideOf('bench')][0]);amp.on(put,-38,44.4,0,6,1.4,6,BARS[Music.sideOf('bench')][1])}
    let sx=ax+7,sy=T+86,sz=az-4,thick=.55;
    if(L){
      // left: scrolls with the thumb, and reaches for the crisps
      L.lift(L.a,0);L.curl(L.a,.3);L.a.position.y+=34+Math.sin(t*.7)*2;L.a.rotation.x=2.85;const hx=-E-L.a.position.x,hz=26+L.a.position.z,sw=(t*.62)%1,feed=(Math.floor(t*.62)+smooth(sw/.3))*34;
      L.a.rotation.y=0;mine.position.set(hx+34,T+L.a.position.y+24,hz);mine.rotation.set(.34,-Math.PI/2,0);mine.updateMatrixWorld(true);mine.face.material.color.set('#dfe5f5').multiplyScalar(.35+.65*lamp01);
      const on=(x,y,z,w,h,d,c)=>{const v=mine.localToWorld(new THREE.Vector3(x,y,z));put(v.x,v.y,v.z,w,h,d,c,mine.quaternion)};
      for(let i=0;i<4;i++){const y=((i*34-feed)%136+136)%136-68;if(Math.abs(y)>32)continue;on(0,7.5,y,36,1,18,pick(['#5b6ee1','#d95763','#4cae6a','#e0a93e','#7a5bd0'],i,Math.floor((i*34-feed)/136)))}
      {const z=16-20*(sw<.3?sw/.3:1-smooth((sw-.3)/.5));on(-17,12,z,22,8,11,'#c3906e');on(-31,7,z+5,12,12,12,'#b17f5f')}
      const e=t%19,go=smooth((e-4)/.9)*(1-smooth((e-5.6)/.7)),eat=smooth((e-5.6)/.9)*(1-smooth((e-8)/1)),r=L.b;L.lift(r,eat);const q=1-eat;r.rotation.y-=go*.5*q;r.position.z=r.position.z*(1-go*.62)-go*58;r.position.x-=go*22;r.position.y+=go*26*q+hit*30*Math.abs(Math.sin(t*13));L.curl(r,Math.max(hit,eat*.5,go*.35));if(!go&&!eat&&hit<.05)L.drum(r,t,e>11?1:0);
      crisp.visible=e>5.3&&e<7.6;crisp.position.copy(L.grip(r,-46,3,0));
      // right: smokes, taps the ash into the can, nods to the music
      const d=gesture(t,22,8,1.2,1.5),tap=gesture(t,22,15,.6,1.3),h=R.a;R.lift(h,d);h.rotation.y+=tap*.3;h.position.y+=16*(1-d)+tap*60+(tap>.9?Math.abs(Math.sin(t*9))*4:0);h.position.z+=tap*30;h.position.x-=tap*4;{const v=cig(tap,d);sx=v.x;sy=v.y;sz=v.z}thick=d>.5?.3:1;
      if(tap>.9)for(let i=0;i<3;i++){const e=(t*2+i*.3)%1;put(sx-i*3+3,sy-e*10,sz,3,3,3,'#b9b4c0')}
      if((t%22)>10.6&&(t%22)<12.8){const e=clamp((t%22-10.6)/2.2);for(let i=0;i<5;i++)haze(E-10-e*(60+i*26),T+96+i*7+e*16,24+Math.sin(i*2.1+t)*(8+e*22),9+i*3+e*9,7+i*2,9+i*3+e*9,'#d9d6d0',.3*(1-e))}
      R.rest(R.b,t,.6);R.curl(R.b,hit);R.b.position.y+=hit*30*Math.abs(Math.sin(t*13+1));if(hit<.05)R.drum(R.b,t*1.33,1);
      L.sway(t,go*.8*(1-eat)+hit*.6);R.sway(t,tap*.5+hit*.6);const beat=Math.pow(1-(t*2)%1,2);R.chest.position.y+=beat*3;
    }
    put(sx,sy,sz,6,7,7,Math.sin(t*1.1)>0?'#ff7a3a':'#d8452a');
    for(let i=0;i<9;i++){const q=(t*.13+i/9)%1,w=Math.sin(t*.7+q*7)*(4+q*26);haze(sx+w,sy+6+q*150,sz-2-q*14,5+q*17,9+q*9,5+q*17,'#d9d6d0',.3*thick*(1-q)*Math.min(1,q*9))}
  }};
}

const all={bench,tavern,bar};
const HX0=size=>size.HX+150; // the light's shadows reach no further
// Behind the other player everyone keeps to a lane: first the player, then whoever walks by (or the dog), then those who stand, and the runner at the back.
// One place at a time. `tick` draws its life about 15 times a second and says whether anything changed.
function make(S){
  const sparks=new THREE.InstancedMesh(box,new THREE.MeshBasicMaterial(),64),fogs=[];sparks.setColorAt(0,k.set('#fff'));sparks.frustumCulled=false;
  for(let i=0;i<14;i++){const m=new THREE.Mesh(box,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));m.visible=false;fogs.push(m);S.add(m)}S.add(sparks);
  let place=null,yon=null,name=null,last=-1e9,shape='',foe=null,body=null,wide=false,held=90,cheer=-1e9,loud=0,act=null;
  return{names:Object.keys(all),get name(){return name},get speaker(){return place&&place.speaker||null},
    room(half){if(place&&place.room){place.room(half);last=-1e9}},
    set(n,size){const key=n+size.P;if(key===shape)return false;shape=key;name=n;sparks.count=0;if(place){S.remove(place.g);place.g.traverse(m=>{if(m.geometry&&m.geometry!==box)m.geometry.dispose();if(m.material){if(m.material.map&&m.material.map!==spotMap)m.material.map.dispose();m.material.dispose()}})}seated=[];place=all[n](size);S.add(place.g);last=-1e9;
      // the other player: two hands that hold the cards, as far apart as the cards need
      foe=[1,-1].map(d=>{const g=new THREE.Group(),a=arm({len:230,skin:'#b98160',...place.foe});a.fingers.forEach(f=>f.rotation.z=.5);a.rotation.set(0,size.P?1.42:1.12,0);g.add(a);g.name='foe';g.scale.set(d*.86,.86,.86);place.g.add(g);return g});wide=!size.P;body=torso(place.foe);body.name='torso';body.scale.setScalar(size.P?.84:1);place.g.add(body);yon=place.g.getObjectByName('yonder')||null;
      // looking up shadows is the dearest part of a pixel, so only what lies on the table does it
      place.g.traverse(m=>{if(!m.isMesh||!m.receiveShadow)return;const b=new THREE.Box3().setFromObject(m);if(b.min.y<T-60&&b.max.y<T-40||b.min.x>HX0(size)||b.max.x<-HX0(size)||b.max.z<-300)m.receiveShadow=false});return place.back},
    // The other player's own hands, whatever they hold: 'play' reaches for the pile, 'take' gathers it with both hands, 'fist' hits the table. `hit` runs when the fist lands.
    gesture(kind,now,hit){act={kind,t0:now,hit}},
    cheer(n){cheer=last;loud=Math.min(1,.45+n*.14)},
    tick(now,still,lamp,half,gap=62,far=true){
      if(yon&&yon.visible!==far){yon.visible=far;last=-1e9}
      if(!place||(still?last===lamp:now-last<(act?15:gap)))return false;last=still?lamp:now;let n=0,f=0;
      // how far the gesture is: `go` forward, `up` off the table, `grip` of the fingers, for each hand
      const mv=[{go:0,up:0,grip:0},{go:0,up:0,grip:0}];let lean=0;
      if(act){const q=(now-act.t0)/{play:640,take:820,fist:900}[act.kind],bell=v=>{v=clamp(v);return Math.sin(Math.PI*v)**2};
        if(still||q>=1||half===null){if(act.hit&&(q>=1||still))act.hit();act=null}
        else if(act.kind==='fist'){const rise=smooth(q/.34),fall=smooth((q-.36)/.1),back=smooth((q-.66)/.34);mv[1]={go:34*smooth(q/.4)*(1-back),up:76*rise*(1-fall)+(q>.46&&q<.6?Math.sin((q-.46)/.14*Math.PI)*5:0),grip:smooth(q/.25)*(1-back)};lean=rise*(1-back);if(q>.45&&act.hit){act.hit();act.hit=null}}
        else{const w=bell(q);lean=w*.7;for(const i of act.kind==='take'?[0,1]:[1])mv[i]={go:w*(act.kind==='take'?30:40),up:bell(q*1.15)*20,grip:act.kind==='take'?.4*smooth((q-.3)/.3)*(1-smooth((q-.75)/.25)):-.45*w}}}
      foe.forEach((g,i)=>{g.visible=half!==null;if(half===null)return;if(!i)held+=(half-held)*(still?1:.3);const out=held+36+Math.max(0,69-held)*.8;const m=mv[i];g.position.set((i?-1:1)*out,8+m.up+(still?0:Math.sin(now/900+i)*1.5),-226+m.go);g.children[0].rotation.z=-m.up*.004;g.children[0].fingers.forEach(f=>f.rotation.z=.5+m.grip*.85);
        g.children[0].rotation.y=Math.acos(Math.max(-.75,Math.min(.75,((wide?168:140)-out)/198)))}); // each sleeve runs to its shoulder
      body.visible=half!==null;body.position.set(still?0:Math.sin(now/2600)*3,still?0:Math.sin(now/1100)*1.6,(wide?-452:-440)+lean*26);
      const hit=still?0:loud*(1-smooth((now-cheer-900)/700));
      place.life(still?3:now/1000,(x,y,z,w,h,d,c,ry=0,rx=0)=>{if(n>=64)return;o.position.set(x,y,z);if(ry.isQuaternion)o.quaternion.copy(ry);else o.rotation.set(rx,ry,0);o.scale.set(w,h,d);o.updateMatrix();sparks.setMatrixAt(n,o.matrix);sparks.setColorAt(n++,k.set(c).multiplyScalar(.25+.75*lamp))},
        (x,y,z,w,h,d,c,a)=>{const m=fogs[f++];if(!m)return;m.visible=true;m.position.set(x,y,z);m.scale.set(w,h,d);m.material.color.set(c);m.material.opacity=a*lamp},lamp,hit<.02?0:hit);for(const f of seated)f();
      for(;f<fogs.length;f++)fogs[f].visible=false;sparks.count=n;sparks.instanceMatrix.needsUpdate=sparks.instanceColor.needsUpdate=true;return true;
    }};
}
return{make,names:Object.keys(all)};
})();
