// Level test bench. Runs the game's own <script> headlessly (rendering is stubbed) and plays levels through the real engine.
//   node leveltest.js        load every level; check generation, reachability of items and exits
//   node leveltest.js 0      ...plus a scripted playthrough of Level 0 (pieces, ladder, key, door, pit, vent, exit,
//                            the Hub round trip, the fall into Part 2) and a random-play soak test
const fs=require('fs'),vm=require('vm');
const src=(m=>m[m.length-1][1])([...fs.readFileSync(process.env.GAME||'index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)]);
function P(){const store=Object.create(null),t=function(){};
 return new Proxy(t,{get(_,k){if(k===Symbol.toPrimitive)return h=>h==='string'?'':0;if(k==='then')return undefined;if(k in store)return store[k];if(k==='length')return 0;if(k===Symbol.iterator)return function*(){};return store[k]=P()},
  set(_,k,v){store[k]=v;return true},apply(){return P()},construct(){return P()},has(){return true},
  ownKeys(){return Reflect.ownKeys(store)},getOwnPropertyDescriptor(_,k){return k in store?{value:store[k],writable:true,enumerable:true,configurable:true}:undefined}})}
const els={},el=id=>els[id]||(els[id]=Object.assign(P(),{value:'',style:P()}));
const document={createElement:()=>{const e=P();e.getContext=()=>P();e.style=P();return e},getElementById:el,body:P(),addEventListener(){},querySelector:()=>P(),exitPointerLock(){},pointerLockElement:null};
const sb={document,THREE:P(),console,Math,Date,performance:{now:()=>Date.now()},navigator:{},location:{search:'',hash:''},innerWidth:800,innerHeight:600,devicePixelRatio:1,
 requestAnimationFrame(){},addEventListener(){},setTimeout:()=>0,clearTimeout(){},speechSynthesis:P(),SpeechSynthesisUtterance:function(){},isSecureContext:true,
 RTCPeerConnection:function(){},MediaStream:function(){},Audio:function(){},Int16Array,Float32Array,Uint8Array,Int8Array,Uint16Array,Map,Set,Promise,JSON,Number,String,Array,Object,Symbol,Reflect,Proxy,RegExp,Error};
sb.window=sb.self=sb;const ctx=vm.createContext(sb);vm.runInContext(src,ctx,{filename:'game.js'});
const ev=s=>vm.runInContext(s,ctx);
let fails=0;const log=(ok,m)=>{if(!ok)fails++;console.log((ok?'PASS ':'FAIL ')+m)};
const step=(n,dt=.016)=>{for(let i=0;i<n;i++)ev(`upd(${dt})`)},press=()=>{ev('eP=1');step(1)};
const at=(x,z,yaw)=>ev(`P.x=${x};P.z=${z};${yaw!==undefined?'yaw='+yaw+';':''}hid=0`),G=(x,y)=>ev(`G[${y}][${x}]`);
const prop=re=>ev(`(()=>{const p=props.find(p=>${re}.test(p.t()));return p?[p.x,p.z]:null})()`);

// ---- every level loads, and every item and the exit can be reached (doors count as passable) ----
for(let i=0;i<ev('L.length');i++){
 try{ev(`load(${i})`);
  const r=ev(`(()=>{const wk=(x,y)=>G[y]&&[0,5,7].includes(G[y][x]),s=[[Math.floor(P.x/S),Math.floor(P.z/S)]],seen=new Set([s[0].join()]);
   for(let q=0;q<s.length;q++){const[x,y]=s[q];for(const[a,b]of D){const X=x+a,Y=y+b;if(wk(X,Y)&&!seen.has(X+','+Y)){seen.add(X+','+Y);s.push([X,Y])}}}
   const reach=(x,z)=>{const cx=Math.floor(x/S),cz=Math.floor(z/S);return seen.has(cx+','+cz)||D.some(([a,b])=>seen.has((cx+a)+','+(cz+b)))};
   return{t:L[lv].t,items:items.every(i=>reach(i.x,i.z)),exit:ex.x<-999||reach(ex.x,ex.z)}})()`);
  log(r.items&&r.exit,'level '+i+' loads, items and exit reachable — '+r.t);
 }catch(e){log(false,'level '+i+' failed to load: '+String(e&&e.stack||e).split('\n')[0])}}

if(process.argv[2]==='0'){
 console.log('\n--- Level 0 playthrough ---');
 ev("load(0);st='play'");
 ev('items.map(i=>[i.x,i.z])').forEach(([x,z])=>{at(x,z);press()});
 log(ev('got')===4,'collected all 4 ladder pieces');
 let p=prop(/ladder/);at(...p);press();log(/climb the ladder/.test(ev("props.find(p=>/ladder/.test(p.t())).t()")),'ladder repaired');
 press();log(Math.abs(ev('P.x')+40)<.1,'climbed into the shaft');
 ev('k.KeyW=1');step(120);ev('k.KeyW=0');log(ev('P.z')<-41,'can walk inside the shaft');
 p=prop(/key/);at(p[0],p[1]+.3);press();log(!prop(/take the key/),'took the key');
 p=prop(/climb down/);at(...p);press();log(ev('P.x')>0,'back in the lobby');
 let d=ev('(()=>{const d=DRS[0];return[d.cx,d.cz]})()');at(d[0]+.9,d[1]);press();step(30);log(G(88,76)===0,'wooden door opens with the key');
 const route=[[51.8,46.3],[48.1,46.3],[48.1,62.4],[22.5,62.4]];at(route[0][0],route[0][1],Math.PI/2);
 let fell=0,wi=1;ev('k.KeyW=1');
 for(let f=0;f<6000&&wi<route.length&&!fell;f++){const[px,pz]=ev('[P.x,P.z]'),[tx,tz]=route[wi];if(Math.hypot(tx-px,tz-pz)<.12){wi++;continue}
  ev(`yaw=Math.atan2(${px-tx},${pz-tz})`);const b=ev('pb.b');ev(`k.KeyQ=${b>.05?1:0};k.KeyE=${b<-.05?1:0}`);ev('upd(.016)');if(ev('lv')!==0)fell=1}
 ev('k.KeyW=0;k.KeyQ=0;k.KeyE=0');log(!fell&&wi>=route.length,'crossed the pit with Q/E balancing');
 p=prop(/vent/);at(p[0]+1.2,p[1],Math.PI/2);press();step(30);log(G(15,104)===0,'vent hatch opens');
 ev('k.KeyW=1');let cr=0;for(let f=0;f<900;f++){ev('upd(.016)');if(ev('crawl'))cr=1;if(ev('P.x')<3.4)break}ev('k.KeyW=0');
 log(cr===1&&ev('P.x')<3.6,'crawled through the vent to the end');
 press();log(ev('lv')===2,'exit leads on to '+ev('L[lv].t'));
 ev("load(0);st='play'");at(40.6,52.3,0);ev('upd(.016)');log(ev('lv')===1,'stepping off the beams drops you to '+ev('L[lv].t'));
 // progress survives a trip through the Hub door
 ev("load(0);st='play'");ev('items.map(i=>[i.x,i.z])').forEach(([x,z])=>{at(x,z);press()});
 at(...prop(/ladder/));press();press();p=prop(/key/);at(p[0],p[1]+.3);press();at(...prop(/climb down/));press();
 d=ev('(()=>{const d=DRS[0];return[d.cx,d.cz]})()');at(d[0]+.9,d[1]);press();step(30);
 at(...prop(/blue door/));press();log(ev('L[lv].t')==='The Hub','entered the Hub with everything done');
 at(...prop(/go through door 0/));press();
 log(ev('lv')===0&&ev('got')===4&&ev('items.every(i=>i.got)'),'back in Level 0 with all 4 pieces kept');
 log(/climb the ladder/.test(ev("props.find(p=>/ladder/.test(p.t())).t()"))&&G(88,76)===0,'ladder still repaired, wooden door still open');
 at(...prop(/climb the ladder/));press();log(!prop(/take the key/),'key still in your pocket');
 ev('load(0)');log(ev('got')===0&&G(88,76)===7,'dying and restarting still resets the level');
 // random play, looking for crashes
 let seed=7;const r=()=>(seed=seed*16807%2147483647)/2147483647;let frames=0,err=null;
 for(let t=0;t<40&&!err;t++){ev("load(0);st='play'");const o=ev(`OP[${Math.floor(r()*ev('OP.length'))}]`);ev(`P.x=${(o[0]+.5)*.6};P.z=${(o[1]+.5)*.6};yaw=${r()*6.28}`);
  for(let f=0;f<400;f++){for(const k of['KeyW','KeyS','KeyA','KeyD','ShiftLeft','KeyC','KeyQ'])ev(`k.${k}=${r()<(k==='KeyW'?.8:.12)?1:0}`);
   if(r()<.03)ev('eP=1');if(r()<.02)ev('flt()');if(r()<.03)ev(`yaw+=${(r()-.5)*2}`);
   try{ev('upd(.016)');frames++}catch(e){err=e;break}if(ev('st')!=='play'||ev('lv')!==0)break}}
 log(!err,'random play: '+frames+' frames without a crash'+(err?' — '+err:''));

 // ---- Level 0 HD graphics pack (built-in checks; the GPU itself can't be tested headlessly) ----
 console.log('\n--- Level 0 graphics pack ---');
 ev("load(0);st='play'");
 log(ev('HQ.dead')===0&&!!ev('HQ.th')&&!!ev('HQ.gl')&&!!ev('HQ.du'),'HD pack built (textures, glow, dust)');
 ev('HQ.gl.gg.setDrawRange=(a,b)=>{HQ.cnt=b}');ev('cam.position.x=(LP[10][0]+.5)*S+3;cam.position.z=(LP[10][1]+.5)*S;cam.position.y=1.6');
 for(let i=0;i<5;i++)ev('loop('+(1000+i*16)+')');
 log(ev('HQ.cnt')>0&&ev('HQ.cnt')<=36,'glow halos follow the nearest lights ('+ev('HQ.cnt')+')');
 log(ev('Array.from(HQ.du.dp).every(Number.isFinite)'),'dust motes stay finite');
 ev('HQ.q=2;HQ.n=0;HQ.ft=16');for(let i=0;i<1600;i++)ev('hqTick(.05)');log(ev('HQ.q')===0,'slow frame rate steps quality down to low');
 ev('HQ.q=2;HQ.n=0;HQ.ft=16');for(let i=0;i<1600;i++)ev('hqTick(.012)');log(ev('HQ.q')===2,'fast frame rate keeps quality high');
 ev("st='play'");const q0=ev('HQ.q');ev("onkeydown({code:'KeyG',preventDefault(){}})");log(ev('HQ.q')===(q0+2)%3,'G key cycles quality');
 ev('HQ.q=2;hqTick(.016)');log(ev('fls.castShadow')===true,'flashlight shadows on in Level 0 (high quality)');ev('load(10)');ev('hqTick(.016)');log(ev('fls.castShadow')===false,'flashlight shadows off in levels without the pack ('+ev('L[10].t')+')');
 log(ev('L.filter(l=>l.hq).length')===9,'the pack is on for Levels 0, 2, 3 and the six Habitable Zone floors only');
}
if(process.argv[2]==='1'){
 console.log('\n--- Level 1 (Habitable Zone) graphics pack and crash test ---');
 const hz=ev("L.map((l,i)=>l.hq===2?i:-1).filter(i=>i>=0)");log(hz.length===8,'the six Habitable Zone floors, Level 2 and Level 3 have the garage-style pack');
 let seed=11;const r=()=>(seed=seed*16807%2147483647)/2147483647;
 for(const i of hz){ev(`load(${i});st='play'`);const ok=ev('HQ.dead')===0&&!!ev('HQ.gl')&&!!ev('HQ.du')&&!!ev('HQ.th');let err=null,fr=0;
  for(let t=0;t<12&&!err;t++){ev(`load(${i});st='play'`);const o=ev(`OP[${Math.floor(r()*ev('OP.length'))}]`);ev(`P.x=${(o[0]+.5)*.6};P.z=${(o[1]+.5)*.6};yaw=${r()*6.28}`);
   for(let f=0;f<300;f++){for(const k of['KeyW','KeyS','KeyA','KeyD','ShiftLeft','KeyC'])ev(`k.${k}=${r()<(k==='KeyW'?.8:.12)?1:0}`);if(r()<.03)ev('eP=1');if(r()<.02)ev('flt()');if(r()<.03)ev(`yaw+=${(r()-.5)*2}`);
    try{ev('loop('+(1000+fr*16)+')');fr++}catch(e){err=e;break}if(ev('st')!=='play')break}}
  log(ok&&!err,'floor index '+i+': pack built, '+fr+' frames of random play'+(err?' — '+err:''))}

 console.log('\n--- Floor 3 stairs: seamless swap ---');
 for(const i of[4,5,6]){ev(`load(${i});st='play';hid=0`);for(let f=0;f<3;f++)ev('loop('+(1000+f*16)+')');
  log(ev('STR.length')>0&&ev('STR.every(s=>!!s.pv)'),'floor index '+i+': the floor you walk towards is drawn in place for all '+ev('STR.length')+' staircase(s)');
  for(let k=0,ns=(ev(`load(${i})`),ev('STR.length'));k<ns;k++)for(const lf of[0,-.7,.7]){ev(`load(${i});st='play';hid=0`);const s=ev(`STR[${k}]`),t=s.len+s.step*2+.05,px=s.x0+s.dx*t+s.lx*lf*s.hw,pz=s.z0+s.dz*t+s.lz*lf*s.hw;
   ev(`P.x=${px};P.z=${pz};RY=${s.sgn*s.n*s.dh};stairTick(.016)`);const y0=ev('yaw'),trig=!!ev('STGO');ev('stairGo()');
   const cell=ev('G[Math.floor(P.z/S)]&&G[Math.floor(P.z/S)][Math.floor(P.x/S)]');
   log(trig&&cell===0&&Math.abs(ev('yaw')-y0)<.05&&ev('RY')===0,'  stair '+k+' side '+lf+': swap triggers, lands on open floor, no turn or height jump')}}
}
if(process.argv[2]==='ph'){
 console.log('\n--- Placeholder levels and Hub doors ---');
 const hn=ev('L[HUB].hn');log(hn.every(n=>ev(`L.findIndex(l=>l.hid===${n})`)>=0),'every Hub door ('+hn.join(', ')+') has a level behind it');
 const ph=ev("L.map((l,i)=>/placeholder/.test(l.t)?i:-1).filter(i=>i>=0)");log(ph.length===6,'six placeholder levels, doors '+ph.map(i=>ev(`L[${i}].hid`)).join(', '));
 let seed=5;const r=()=>(seed=seed*16807%2147483647)/2147483647;
 for(const i of ph){const id=ev(`L[${i}].hid`),nm=ev(`L[${i}].t`).replace(' (placeholder)','');
  ev(`load(${i});st='play'`);let p=prop(/blue door/);log(!!p,nm+': has a blue Hub door');
  if(p){at(...p);press();log(ev('L[lv].t')==='The Hub','  blue door leads to the Hub');
   const d=prop(new RegExp('go through door '+id+'\\b'));log(!!d,'  Hub door '+id+' is now open');if(d){at(...d);press();log(ev('lv')===i,'  and it brings you back here')}}
  ev(`load(${i});st='play'`);at(ev('ex.x'),ev('ex.z'));press();
  const last=i===ev('HUB')-1;log(last?ev('st')==='won':ev('lv')===i+1,'  exit '+(last?'ends the game (last level)':'leads on to '+ev('L[lv].t')));
  let err=null,fr=0;for(let t=0;t<4&&!err;t++){ev(`load(${i});st='play'`);const o=ev(`OP[${Math.floor(r()*ev('OP.length'))}]`);ev(`P.x=${(o[0]+.5)*3};P.z=${(o[1]+.5)*3};yaw=${r()*6.28}`);
   for(let f=0;f<300;f++){for(const k of['KeyW','KeyA','KeyD','ShiftLeft','KeyC'])ev(`k.${k}=${r()<(k==='KeyW'?.8:.15)?1:0}`);if(r()<.03)ev('eP=1');if(r()<.03)ev(`yaw+=${(r()-.5)*2}`);
    try{ev('loop('+(1000+fr*16)+')');fr++}catch(e){err=e;break}if(ev('st')!=='play')break}}
  log(!err,'  '+fr+' frames of random play without a crash')}
}
if(process.argv[2]==='3'){
 console.log('\n--- Level 3 (Electrical Station) playthrough ---');
const idx=ev("L.findIndex(l=>l.sp==='elec')");ev(`load(${idx});st='play'`);
log(idx===9&&ev('L[lv].t').includes('Electrical'),'new Level 3 is in slot '+idx);
log(ev('mons.length')===4&&ev("mons.every(m=>m.tp==='hound')"),'four Hounds spawned');
// confinement: with doors closed, no Hound can path to the player
log(ev("mons.every(m=>{const f=fld(G,Math.floor(P.x/S),Math.floor(P.z/S));return f[Math.floor(m.z/S)*N+Math.floor(m.x/S)]<0})"),'closed doors and crawlspaces keep every Hound away from the entrance hall');
// reachability of every breaker (doors and crawlspaces passable to players)
const reach=ev(`(()=>{const wk=(x,y)=>G[y]&&[0,5,7].includes(G[y][x]),s=[[Math.floor(P.x/S),Math.floor(P.z/S)]],seen=new Set([s[0].join()]);for(let q=0;q<s.length;q++){const[x,y]=s[q];for(const[a,b]of D){const X=x+a,Y=y+b;if(wk(X,Y)&&!seen.has(X+','+Y)){seen.add(X+','+Y);s.push([X,Y])}}}
 const br=props.filter(p=>/breaker/.test(p.t()));return[br.length,br.every(p=>seen.has(Math.floor(p.x/S)+','+Math.floor(p.z/S))),seen.has(Math.floor(ex.x/S)+','+Math.floor(ex.z/S))]})()`);
log(reach[0]===9&&reach[1]&&reach[2],'9 breakers ('+reach[0]+') and the gate are reachable from the start');
// gate locked before the breakers
at(ev('ex.x'),ev('ex.z'));press();log(ev('lv')===idx,'gate stays shut with 0/9');
// throw all nine
const pos=ev("props.filter(p=>/breaker/.test(p.t())).map(p=>[p.x,p.z])");
pos.forEach(([x,z],k)=>{at(x,z);press();if(k===2)log(ev('L[lv].xm').includes('3/9'),'after three breakers: '+ev('L[lv].xm'))});
log(ev('L[lv].xl')===0&&ev("props.filter(p=>/breaker/.test(p.t())).length")===0,'all nine thrown, gate unlocked');
ev(`load(${idx});st='play'`);log(ev('L[lv].xl')===1&&ev("props.filter(p=>/breaker/.test(p.t())).length")===9,'restarting the level resets the breakers');
// door: opens with E, then closes
const d=ev('(()=>{const d=DRS[0];return[d.cx,d.cz]})()');at(d[0]+2,d[1]);press();step(40);log(ev('G[23][10]')===0,'West door opens');press();step(40);log(ev('G[23][10]')===7,'and closes again');
// crawlspace and puddle
at(31.5,82.5);step(1);log(ev('crawl')===1,'crouch forced in the crawlspace');
ev('stam=1');at((3.5)*3,(20.5)*3);step(1);log(ev('stam')<.7,'live puddle zaps you (stamina '+ev('stam').toFixed(2)+')');
log(ev('mons.some(m=>m.s===1)'),'the zap alerts a Hound');
// finish: all breakers then walk out the gate
ev(`load(${idx});st='play'`);ev("props.filter(p=>/breaker/.test(p.t())).forEach(p=>p.a())");at(ev('ex.x'),ev('ex.z'));press();log(ev('lv')===idx+1,'gate leads on to '+ev('L[lv].t'));
// random play
let seed=3;const r=()=>(seed=seed*16807%2147483647)/2147483647;let err=null,fr=0,moved=0;
for(let t=0;t<14&&!err;t++){ev(`load(${idx});st='play'`);const o=ev(`OP[${Math.floor(r()*ev('OP.length'))}]`);ev(`P.x=${(o[0]+.5)*3};P.z=${(o[1]+.5)*3};yaw=${r()*6.28}`);const h0=ev('mons.map(m=>[m.x,m.z])');
 for(let f=0;f<300;f++){for(const k of['KeyW','KeyA','KeyD','ShiftLeft','KeyC'])ev(`k.${k}=${r()<(k==='KeyW'?.8:.15)?1:0}`);if(r()<.05)ev('eP=1');if(r()<.02)ev('flt()');if(r()<.04)ev(`yaw+=${(r()-.5)*2}`);
  try{ev('loop('+(1000+fr*16)+')');fr++}catch(e){err=e;break}if(ev('st')!=='play')break}
 moved+=ev('mons.map(m=>[m.x,m.z])').filter((p,i)=>Math.hypot(p[0]-h0[i][0],p[1]-h0[i][1])>1).length}
log(!err,'random play: '+fr+' frames without a crash'+(err?' — '+err.stack.split('\n')[0]:''));
log(moved>10,'Hounds patrol (moved in '+moved+' of the trials, not frozen)');
log(ev('HQ.dead')===0,'HD graphics built');
}
console.log(fails?('\n'+fails+' FAILED'):'\nALL PASSED');process.exit(fails?1:0);
