// A very quiet tune for each place, made on the spot like the other sounds. What plays it can be clicked for another: three on the bench, two in the tavern and the bar.
const Music=(()=>{
const KEY='danisz_music_off',SIDE='danisz_speaker',LOUD=.5,read=k=>{try{return localStorage.getItem(k)}catch(e){return null}},write=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const SIDES={bench:3,tavern:2,bar:2},keyOf=n=>n==='bench'?SIDE:SIDE+'_'+n,side={};for(const n in SIDES){const v=+read(keyOf(n));side[n]=v>0&&v<SIDES[n]?v:0}
let off=read(KEY)==='1',place='bench',ctx=null,bus=null,noise=null,tune=null,step=0,at=0,woken=false;
const rnd=(a,b=0)=>{const n=Math.sin(a*12.9898+b*78.233)*43758.5453;return n-Math.floor(n)},hz=m=>440*Math.pow(2,(m-69)/12);
// one note: attack a, length d
function note(m,t,d,type,peak,a=.012,bend=0){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(hz(m),t);if(bend)o.frequency.exponentialRampToValueAtTime(hz(m+bend),t+d*.6);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(d,a+.03));o.connect(g).connect(bus);o.start(t);o.stop(t+d+.05)}
function hiss(t,d,peak,f){const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;b.type='bandpass';b.frequency.value=f;b.Q.value=.8;g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(g).connect(bus);s.start(t,rnd(t)*.5,d+.02)}
const kick=(t,p=.11)=>note(38,t,.22,'sine',p,.004,-14);
// each tune: seconds per step, steps in a round, how bright it may sound, and what happens on a step
const TUNES={
  // the bench, side one: slow lo-fi beat
  bench0:{beat:60/76/4,steps:64,bright:1500,play(i,t,n){const b=i>>4,c=[[50,57,60,64,65],[46,58,62,65,69],[53,57,60,64,67],[45,55,60,64,67]][b],s=i%16,late=s%2?.022:0;t+=late;
    if(s===0||s===7)kick(t);if(s===10&&b%2)kick(t,.08);if(s===4||s===12)hiss(t,.13,.05,1700);if(s%2===0)hiss(t,.035,.016,6500);
    if(s===0||s===10)note(c[0]-12,t,.7,'sine',.1);if(s===0||s===6)c.slice(1).forEach((m,j)=>note(m,t+j*.014,s?.7:1.5,'triangle',.028));
    if([3,8,11,14].includes(s)&&rnd(i,n%4)>.5)note([74,72,69,77,76][Math.floor(rnd(i,n%4+9)*5)],t,.5,'sine',.03)}},
  // the bench, side two: lazy dub, chords off the beat
  bench1:{beat:60/70/4,steps:64,bright:1900,play(i,t,n){const b=i>>4,s=i%16,c=[[45,57,60,64],[45,57,60,64],[50,57,62,65],[52,56,59,64]][b];
    if(s===8){kick(t,.12);hiss(t,.09,.045,2200)}if(s%4===2)hiss(t,.03,.014,7000);
    if(s===4||s===12)for(const[d,v]of[[0,.03],[.33,.014],[.66,.007]])c.slice(1).forEach(m=>note(m+12,t+d,.11,'square',v*.45,.004));
    const line=[0,-1,-1,0,-1,-1,7,-1,-1,-1,0,-1,3,-1,5,-1][s];if(line>=0)note(c[0]-12+(b===3&&line===3?4:line),t,.34,'sine',.13);
    if(b===3&&s===14||b===1&&s===10&&n%2)for(let k=0;k<4;k++)note(81-k%2*5,t+k*.28,.22,'triangle',.022/(k+1))}},
  // the bench, side three: a small bossa nova, a soft guitar over two bars of clave
  bench2:{beat:60/126/2,steps:64,bright:2200,play(i,t,n){const b=i>>3,s=i%8,w=i%16,c=[[50,60,64,65,69],[50,60,64,65,69],[43,59,64,65,69],[43,59,62,65,69],[48,59,62,64,67],[48,59,62,64,69],[45,55,61,64,70],[45,55,61,64,67]][b],gt=(m,d,v)=>{note(m,t,d,'triangle',v,.004);note(m+12,t,d*.3,'sine',v*.25,.003)};
    if(s===0||s===4)note(s?c[0]+(c[0]>46?-5:7)-(c[0]>46?0:12):c[0]-12,t,.42,'sine',.1);if(s===3||s===7)note(c[0]-12,t,.13,'sine',.045);
    if([0,3,6,10,13].includes(w))c.slice(1).forEach((m,j)=>{note(m,t+j*.007,w===0||w===10?.6:.26,'triangle',.024,.004)});
    hiss(t,.03,s%2?.007:.012,6800);if([0,3,6,10,12].includes(w))hiss(t,.022,.02,2600);
    const mel=[[76,0,0,74,0,0,72,0],[0,0,69,0,72,0,0,74],[76,0,0,0,0,74,0,71],[0,0,0,0,0,0,0,0],[74,0,0,71,0,0,67,0],[0,0,69,0,71,0,0,0],[73,0,0,0,70,0,0,69],[0,0,0,0,0,0,67,69]][b][s];
    if(mel&&!(n%2&&b>3))gt(mel+(n%4===2&&b<4?-12:0),.75,.034)}},
  // the tavern: a lute in the corner, in three
  tavern0:{beat:60/92/2,steps:48,bright:2400,play(i,t,n){const b=Math.floor(i/6),s=i%6,r=[50,50,48,48,53,48,45,50][b],third=[3,3,4,4,4,4,3,3][b],pluck=(m,t,v,d=.9)=>{note(m,t,d,'triangle',v,.004);note(m+12,t,d*.35,'sawtooth',v*.1,.003)};
    if(s===0)pluck(r-12+(r<48?12:0),t,.07,1.4);if(s%2===0&&s)[7,12+third].forEach((o,j)=>pluck(r+o,t+j*.02,.026,.6));
    const A=[[74,0,77,0,76,74],[69,0,0,0,72,74],[76,0,72,0,67,0],[72,0,0,74,72,0],[77,0,76,0,74,72],[76,0,72,0,0,67],[69,0,72,0,73,76],[74,0,0,0,0,0]],m=A[b][s];
    if(m&&!(n%3===2&&b%2))pluck(m-(n%2&&b>3?12:0),t,.042);if(s===0&&b%4===0)note(38,t,4.6,'triangle',.02,.6)}},
  // the bar: brushes, a walking bass, a few notes on the vibraphone
  bar0:{beat:60/104/3,steps:48,bright:2100,play(i,t,n){const b=Math.floor(i/12),s=i%12,q=s/3,c=[[50,53,57,60],[43,53,59,64],[48,52,55,59],[45,55,61,64]][b];
    if(s%3===0)hiss(t,.16,.018,5200);if(s===5||s===11)hiss(t,.07,.016,5600);if(s===3||s===9)hiss(t,.05,.022,7500);
    if(s%3===0){const next=[43,48,45,50][b],walk=[c[0],c[0]+[3,4,4,4][b],c[0]+7,next+(rnd(b,n)>.5?1:-1)][q];note(walk>=50?walk-12:walk,t,.42,'triangle',.095,.01)}
    if((s===0||s===5)&&(b+n)%2===0)c.slice(1).forEach(m=>note(m+12,t,s?.3:1.1,'sine',.018));
    if(s%3!==1&&rnd(i,n%5+20)>.74){const m=c[1+Math.floor(rnd(i,n%5+40)*3)]+24;note(m,t,1.2,'sine',.034,.006);note(m+24,t,.25,'sine',.006,.004)}}},
  // the tavern, second tune: a slow round dance on a drone, a flute over a hand drum
  tavern1:{beat:60/84/3,steps:48,bright:2300,play(i,t,n){const b=Math.floor(i/6),s=i%6,flute=(m,d,v)=>{note(m,t,d,'sine',v,.04);note(m+12,t,d*.7,'sine',v*.18,.05)};
    if(i%24===0){note(45,t,60/84*8.2,'triangle',.03,.5);note(52,t,60/84*8.2,'triangle',.018,.6)}
    if(s===0)kick(t,.08);if(s===3||s===5)hiss(t,.06,.018,900);if(s===2&&b%2)hiss(t,.04,.01,1400);
    const A=[[69,0,71,72,0,76],[74,0,72,71,0,67],[69,0,71,72,0,74],[76,0,0,76,0,0],[79,0,76,74,0,72],[74,0,76,72,0,69],[67,0,69,71,0,67],[69,0,0,0,0,0]],m=A[b][s];if(m&&n%3!==2)flute(m,s===0||s===3?.5:.26,.032);
    if(n%3===2&&(s===0||s===3)){const c=[[57,64],[55,62],[57,64],[52,59],[60,67],[57,64],[55,62],[57,64]][b];c.forEach((m,j)=>{note(m,t+j*.05,.8,'triangle',.032,.004);note(m+12,t+.1+j*.05,.5,'triangle',.018,.004)})}}},
  // the bar, second tune: a late slow blues on an electric piano
  bar1:{beat:60/66/3,steps:96,bright:1700,play(i,t,n){const b=Math.floor(i/12),s=i%12,c=[[41,51,57,60],[46,56,62,65],[41,51,57,60],[41,51,57,63],[46,56,62,65],[41,51,57,60],[48,58,64,67],[41,51,57,60]][b];
    if(s===0||s===6)kick(t,.08);if(s===3||s===9)hiss(t,.14,.022,2100);if(s%3===0||s%3===2)hiss(t,.04,.01,6800);
    if(s===0||s===5||s===6||s===11)note(c[0]-(s===11?1:0),t,s===0||s===6?.6:.2,'triangle',.085,.01);
    if(s===0||s===8)c.slice(1).forEach((m,j)=>{const d=s?.5:1.9;note(m,t+j*.012,d,'sine',.03,.008);note(m+12,t+j*.012,d*.4,'triangle',.006,.006)});
    if(s%3!==1&&rnd(i,n%4+60)>.66){const m=[65,68,70,71,72,75,77][Math.floor(rnd(i,n%4+80)*7)];note(m,t,.7,'sine',.034,.008);note(m+12,t,.2,'triangle',.005,.005)}}}
};
const name=()=>place+side[place],on=()=>!off&&!(typeof sfxMuted!=='undefined'&&sfxMuted)&&!document.hidden;
function open(c){ctx=c;noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
// Every tune has its own way out, so that it can fade while the next one starts.
function begin(n){const f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='lowpass';f.frequency.value=TUNES[n].bright;g.gain.setValueAtTime(.0001,ctx.currentTime);g.gain.linearRampToValueAtTime(LOUD,ctx.currentTime+1.2);f.connect(g).connect(ctx.destination);tune={n,g,f,round:0};bus=f;step=0;at=ctx.currentTime+.15}
function stop(){if(!tune)return;const{g,f}=tune,t=ctx.currentTime;tune=null;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(Math.max(.0001,g.gain.value),t);g.gain.linearRampToValueAtTime(.0001,t+.5);setTimeout(()=>{g.disconnect();f.disconnect()},900)}
function run(ahead=.7){const T=TUNES[tune.n];if(at<ctx.currentTime-.2)at=ctx.currentTime+.1;while(at<ctx.currentTime+ahead){T.play(step,at,tune.round);at+=T.beat;if(++step>=T.steps){step=0;tune.round++}}}
function beat(){
  if(!woken)return;if(!on()){stop();return}
  try{const c=getAudioCtx();if(!c||c.state!=='running')return;if(!ctx)open(c);if(tune&&tune.n!==name())stop();if(!tune)begin(name());run()}catch(e){console.warn('[Danisz] music',e);off=true}
}
setInterval(beat,250);document.addEventListener('visibilitychange',beat);
for(const e of['pointerup','keydown'])addEventListener(e,()=>{woken=true;beat()}); // browsers allow sound only after a click
return{get off(){return off},setOff(v){off=v;write(KEY,v?'1':'0');beat()},get side(){return side[place]},sideOf:n=>side[n],get playing(){return on()&&woken},flip(){side[place]=(side[place]+1)%SIDES[place];write(keyOf(place),String(side[place]));beat()},set place(n){place=n;beat()},
  // for the tests: a whole round of a tune without loudspeakers
  async sample(n,secs){const old=[ctx,bus,noise,tune,step,at],o=new OfflineAudioContext(1,44100*secs,44100);open(o);begin(n);run(secs);[ctx,bus,noise,tune,step,at]=old;return(await o.startRendering()).getChannelData(0)},tunes:Object.keys(TUNES)};
})();
