// Buttons and titles as real blocks. Every .vx button and every [data-vt] title stays a normal element of the page,
// so clicks, focus and screen readers keep working. Its text is see-through, and the same letters are drawn here in 3D at the same place.
const Blocks=(()=>{
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(18,1,10,6000),box=new THREE.BoxGeometry(1,1,1),o=new THREE.Object3D(),k=new THREE.Color(),seen=new Map();
S.add(new THREE.AmbientLight(0xffffff,.62));{const l=new THREE.DirectionalLight(0xffffff,.44);l.position.set(-.35,.55,1);S.add(l)}
const rnd=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
// Card face, card back, wood, and switched off.
const LOOK={
  ice:{face:'#cbdbfc',fleck:['#dce7ff','#bdcef6'],ink:'#37439b',line:'#5b6ee1',back:'#5b6ee1'},
  blue:{face:'#5b6ee1',fleck:['#6779ea','#5063d5'],ink:'#ffffff',line:'#8d9bf0',back:'#37439b'},
  main:{face:'#d9a066',fleck:['#e4b077','#cd9259'],ink:'#45220f',line:'#8f563b',back:'#8f563b'},
  off:{face:'#333a68',fleck:['#3a4274','#2e345f'],ink:'#98a3d3',line:'#454e86',back:'#232849'}};
const WORD={ice:['#dbe6ff','#cbdbfc','#5b6ee1'],win:['#f0c48e','#d9a066','#8f563b'],lose:['#e8737e','#d95763','#8e2f3c']};
const glyph=new Map();
function letter(c){if(!glyph.has(c)){const g=GLYPHS[c];if(!g)return glyph.set(c,null),null;const[top,rows]=g.split(':'),r=rows.split(' ');glyph.set(c,{top:+top-4,r,w:r[0].length})}return glyph.get(c)}
const plain=s=>s.replace(/\p{Extended_Pictographic}\uFE0F?/gu,'').replace(/\s+/g,' ').trim().toUpperCase();
const wide=s=>{let w=0;for(const c of s){const g=letter(c);w+=c===' '?3:g?g.w+1:0}return Math.max(0,w-1)};
function wrap(text,max){const out=[];let line='';for(const word of text.split(' ')){const n=line?line+' '+word:word;if(line&&wide(n)>max){out.push(line);line=word}else line=n}out.push(line);return out}
// Runs of lit pixels in a text, centred on 0,0. A letter is 5 pixels high and a line 11.
function runs(lines,add){lines.forEach((s,n)=>{let x=-wide(s)/2;const y=((lines.length-1)/2-n)*11+2.5;
  for(const c of s){if(c===' '){x+=3;continue}const g=letter(c);if(!g)continue;
    g.r.forEach((row,j)=>{for(const m of row.matchAll(/1+/g))add(x+m.index,y-g.top-j-1,m[0].length)});x+=g.w+1}})}
function mesh(list){const m=new THREE.InstancedMesh(box,new THREE.MeshLambertMaterial(),list.length);
  list.forEach(([x,y,z,w,h,d,c],i)=>{o.position.set(x+w/2,y+h/2,z+d/2);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,k.set(c))});m.frustumCulled=false;return m}
function button(W,H,look,text,max,mid){
  const L=LOOK[look],s=4,list=[],X=-W/2,Y=-H/2,bar=(z,d,c)=>list.push([X+s,Y,z,W-2*s,H,d,c],[X,Y+s,z,s,H-2*s,d,c],[X+W-s,Y+s,z,s,H-2*s,d,c]);
  bar(-10,10,L.face);bar(-30,20,L.back);
  for(let i=0;i<W*H/1100;i++){const a=8,x=X+a+Math.floor(rnd(i,W)*(W-3*a)/a)*a,y=Y+a+Math.floor(rnd(i,H+7)*(H-3*a)/a)*a;list.push([x,y,-1,a,a,1.7+rnd(i,3)*.8,L.fleck[i%2]])}
  const q=7,t=2;if(H>=40&&W>=70)list.push([X+q+t,Y+q,-1,W-2*q-2*t,t,3.4,L.line],[X+q+t,Y+H-q-t,-1,W-2*q-2*t,t,3.4,L.line],[X+q,Y+q+t,-1,t,H-2*q-2*t,3.4,L.line],[X+W-q-t,Y+q+t,-1,t,H-2*q-2*t,3.4,L.line]);
  let p=max,lines=[text];const room=W-30;while(p>2&&wide(text)*p>room)p--;if(wide(text)*p>room)lines=wrap(text,room/p);
  runs(lines,(x,y,w)=>list.push([x*p,y*p+mid,-1,w*p,p,1+p*2,L.ink]));return mesh(list);
}
function title(W,p,look,text){const[a,b,c]=WORD[look]||WORD.ice,list=[];
  runs(wrap(text,W/p),(x,y,w)=>{for(let i=0;i<w;i++){const r=rnd(x+i,y);list.push([(x+i)*p,y*p,0,p,p,p*(.8+r*.5),r>.5?a:b])}list.push([x*p,y*p,-p*2,w*p,p,p*2,c])});return mesh(list)}
let mx=-1e5,my=-1e5,down=null,more=true,hover=matchMedia('(hover:hover)').matches;
const stir=()=>{more=true};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX;my=e.clientY;stir()}},{passive:true});
addEventListener('pointerdown',e=>{down=e.target.closest&&e.target.closest('.vx');stir()},true);for(const n of['pointerup','pointercancel','blur'])addEventListener(n,()=>{down=null;stir()},true);
for(const n of['focusin','focusout','scroll'])addEventListener(n,stir,{capture:true,passive:true});
function drop(u){if(u.m){u.g.remove(u.m);u.m.material.dispose();u.m.dispose&&u.m.dispose();u.m=null}}
// Draws what is on the page now. Says whether something is still moving.
function draw(R,now,VW,VH,still,calm){
  const els=document.querySelectorAll('.vx,[data-vt]');more=false;if(!els.length&&!seen.size)return;
  C.aspect=VW/VH;C.position.z=VH/2/Math.tan(Math.PI/20);C.updateProjectionMatrix();
  let i=0;const live=new Set(),base=document.getElementById('game-container').getBoundingClientRect();
  for(const el of els){
    const b=el.getBoundingClientRect();if(!b.width||!b.height)continue;
    const word=el.dataset.vt,id=el.dataset.go||el.id||'t'+i,small=word?null:el.querySelector('small'),font=Math.max(2,Math.round(parseFloat(getComputedStyle(el).fontSize)/8));
    const text=plain(small?el.firstChild.textContent:el.textContent),W=Math.round(b.width),H=Math.round(b.height)-(word!==undefined?0:8),look=word!==undefined?word:el.disabled?'off':el.classList.contains('pulse')?'ice':el.classList.contains('main')?'main':el.classList.contains('blue')?'blue':'ice';
    const key=[W,H,look,text,font].join('|');let u=seen.get(id);live.add(id);
    if(!u){u={g:new THREE.Group(),at:now+Math.min(i,9)*45,v:0,rx:0,ry:0};S.add(u.g);seen.set(id,u)}
    if(u.key!==key){drop(u);u.key=key;const mid=small?H/2-(small.getBoundingClientRect().top-b.top+6)/2:0;u.m=text||word===undefined?(word!==undefined?title(W,font,word,text):button(W,H,look,text,font,mid)):null;if(u.m)u.g.add(u.m)}
    const cx=b.left-base.left+b.width/2,cy=b.top-base.top+b.height/2,on=word===undefined&&!el.disabled,over=on&&hover&&el.matches(':hover'),want=on&&down===el?-1.3:over||on&&el.matches(':focus-visible')?1:0;
    const tx=over?clamp((my-b.top)/b.height)-.5:0,ty=over?clamp((mx-b.left)/b.width)-.5:0,e=still?1:.3;
    u.v+=(want-u.v)*e;u.rx+=(tx-u.rx)*e;u.ry+=(ty-u.ry)*e;if(Math.abs(want-u.v)+Math.abs(tx-u.rx)+Math.abs(ty-u.ry)>.01)more=true;
    const q=still?1:clamp((now-u.at)/360),s=smooth(q),t=still||calm?0:now/1000;if(q<1)more=true;
    const beat=el.classList.contains('pulse')&&!still?Math.abs(Math.sin(now/260))*.9:0;if(beat)more=true;
    u.g.position.set(cx-VW/2,VH/2-cy+(word!==undefined?0:4)-(1-s)*70,(u.v+beat)*12-(1-s)*200);
    u.g.rotation.set((word!==undefined?-.16:-.3)+(1-s)*-1.1+u.rx*.16,u.ry*Math.min(.5,60/W)+(word!==undefined?Math.sin(t*.8+i)*.05:Math.sin(t*.9+i*1.3)*3/W)-(cx/VW-.5)*.16,0);
    u.g.visible=q>0&&b.bottom>0&&b.top<VH;i++;
  }
  for(const[id,u]of seen)if(!live.has(id)){drop(u);S.remove(u.g);seen.delete(id)}
  if(i){R.clearDepth();R.render(S,C)}
}
return{draw,stir,runs,plain,get more(){return more},fresh(){for(const u of seen.values()){drop(u);S.remove(u.g)}seen.clear();stir()}};
})();

/* ---------- Small pictures in pixels ---------- */
const ICON={gear:'...##... .#.##.#. ..####.. ####.### ###..### ..####.. .#.##.#. ...##...',full:'###..### #......# #......# ........ ........ #......# #......# ###..###',
  cart:'##...... .####### .#.#.#.# .####### .#.#.#.# .######. ........ .##..##.',man:'..####.. ..####.. ..####.. ...##... .######. ######## ######## ########',close:'##....## ###..### .######. ..####.. ..####.. .######. ###..### ##....##'};
const pixelIcon=(n,s)=>{let p='';ICON[n].split(' ').forEach((r,y)=>{for(const m of r.matchAll(/#+/g))p+=`M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`});return`<svg viewBox="0 0 8 8" width="${s}" height="${s}" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="${p}"/></svg>`};
// Emoji are drawn very small and then enlarged without smoothing, so they turn into blocks as well.
const PICTO=/\p{Extended_Pictographic}\uFE0F?/gu;
function pixelEmoji(node){
  const s=node.nodeValue,host=node.parentElement;if(!host||s.search(PICTO)<0||host.closest('.vx,.px,script,style,textarea,option,[data-vt]'))return;
  const out=document.createDocumentFragment();let at=0;
  for(const m of s.matchAll(PICTO)){if(/[™©®]/.test(m[0]))continue;
    out.append(s.slice(at,m.index));at=m.index+m[0].length;
    const c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=14;c.className='px';c.setAttribute('role','img');c.setAttribute('aria-label',m[0]);
    g.font='11px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#cbdbfc';g.fillText(m[0],7,8);out.append(c)}
  if(at){out.append(s.slice(at));node.replaceWith(out)}
}
function pixelAll(root){if(root.nodeType===3)return pixelEmoji(root);if(root.nodeType!==1)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),l=[];while(w.nextNode())l.push(w.currentNode);l.forEach(pixelEmoji)}
addEventListener('DOMContentLoaded',()=>{
  const set=(id,n,s)=>{const e=document.getElementById(id);if(e)e.innerHTML=pixelIcon(n,s)};set('settings-btn','gear',24);set('fullscreen-btn','full',24);set('shop-bubble','cart',32);
  for(const n of['tutorial','privacy','shop','personalize'])set(n+'-close-btn','close',16);
  const man=document.getElementById('account-icon');if(man){const t=document.createElement('i');t.innerHTML=pixelIcon('man',16);const v=t.firstChild;v.id='account-icon';man.replaceWith(v)}
  // In the shop, a button for something you already own gets the look of a card face.
  const own=n=>{if(n.nodeType===1)for(const e of n.querySelectorAll('.shop-banner-btn'))if(e.textContent===t('shopEquipBtn'))e.dataset.look='own'};
  pixelAll(document.body);new MutationObserver(l=>{for(const m of l)m.addedNodes.forEach(n=>{own(n);pixelAll(n)})}).observe(document.body,{childList:true,subtree:true});
});
