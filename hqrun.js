// ===== LEVEL 0 HD GRAPHICS: runtime. Levels with hq:1 get HD textures + bump maps, grime, contact shadows, light glow, dust,
// flashlight shadows and film grain. Everything is guarded: if anything throws, the level keeps its old look.
// HQ.q = quality 2 high / 1 medium / 0 low; it drops by itself when the frame rate is poor. Press G to cycle it by hand.
let WM,FLM,CLM,LM,LP=[];
const HQ={q:(/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent||'')||innerWidth*devicePixelRatio>2600)?1:2,dead:0,th:null,ths:{},gm:{},lc:[1,.95,.7],gl:null,du:null,ft:16,n:0,gn:0};
function hqCv(o,bump){const c=document.createElement('canvas');c.width=o.w;c.height=o.h;const x=c.getContext('2d'),d=x.createImageData(o.w,o.h);d.data.set(bump?o.bump:o.rgba);x.putImageData(d,0,0);return c}
function hqT(o,bump,rep,an){const t=new T.CanvasTexture(hqCv(o,bump));t.wrapS=t.wrapT=rep?T.RepeatWrapping:T.ClampToEdgeWrapping;if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=an||1;return t}
function hqBuild(c){const sty=c.hq===2?2:1,key=sty+'|'+c.wl+c.fl+c.cl+(c.rust||0);if(HQ.ths[key])return HQ.ths[key];const an=Math.min(8,rd.capabilities.getMaxAnisotropy()||1),
 A=sty===1?[HQT.wall(c.wl,0),HQT.wall(c.wl,1),HQT.carpet(c.fl),HQT.ceil(c.cl)]:[HQT.conc(c.wl,0,c.rust),HQT.conc(c.wl,1,c.rust),HQT.asph(c.fl),HQT.cslab(c.cl)],R=[1,1];
 return HQ.ths[key]={w:[hqT(A[0],0,R,an),hqT(A[1],0,R,an)],wb:[hqT(A[0],1,R,an),hqT(A[1],1,R,an)],cp:hqT(A[2],0,R,an),cpb:hqT(A[2],1,R,an),ce:hqT(A[3],0,R,an),ceb:hqT(A[3],1,R,an),
  glow:hqT(HQT.glow()),dot:hqT(HQT.dot()),ao:hqT(HQT.ao()),panel:hqT(HQT.panel())}}
function hqApply(c){if(HQ.dead)return;try{
 const th=HQ.th=hqBuild(c),W=N*S,Ph=Math.PI/2,pt=c.pit,hf=[].concat(HOL||[]).map(h=>[h.x0/W,h.z0/W,h.x1/W,h.z1/W]),hc=[].concat(HOC||[]).map(h=>[h.x0/W,h.z0/W,h.x1/W,h.z1/W]);
 if(pt)hf.push([pt.xs[0]/W,pt.zs[0]/W,pt.xs[6]/W,pt.zs[6]/W]);
 const lc=new T.Color(c.li);HQ.lc=[lc.r,lc.g,lc.b];
 rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;fls.shadow.mapSize.set(1024,1024);fls.shadow.camera.near=.1;fls.shadow.camera.far=24;fls.shadow.bias=-.0006;fls.shadow.normalBias=.02;
 // walls: two wallpaper variants (clean / water-stained), per-cell brightness jitter, bump-mapped, they cast flashlight shadows
 const grp=[[],[]];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(G[y][x]===1)grp[((Math.imul(x,73856093)^Math.imul(y,19349663))>>>7)%5===0?1:0].push([x,y]);
 const M4=new T.Matrix4(),col=new T.Color(),wmesh=grp.map((cs,v)=>{const m=new T.InstancedMesh(new T.BoxGeometry(S,H,S),new T.MeshPhongMaterial({specular:0x111108,shininess:6,map:th.w[v],bumpMap:th.wb[v],bumpScale:1.1}),Math.max(1,cs.length));
  cs.forEach(([x,y],j)=>{M4.setPosition((x+.5)*S,H/2,(y+.5)*S);m.setMatrixAt(j,M4);const k=.9+.14*(((x*127+y*311)%97)/97);col.setRGB(k,k*.995,k*.96);m.setColorAt(j,col)});
  m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;wld.add(m);return m});
 if(WM)wld.remove(WM);
 // floor carpet and ceiling tiles
 [...th.w,...th.wb].forEach(t=>t.repeat.set(S/.6,1));   // a wall face is S wide; the tile is for 0.6 m
 const fs=FLM.geometry.type==='ShapeGeometry',cs=CLM.geometry.type==='ShapeGeometry',fr=fs?[.5,.5]:[W/2,W/2],cr=cs?[1/2.4,1/2.4]:[W/2.4,W/2.4];
 th.cp.repeat.set(fr[0],fr[1]);th.cpb.repeat.set(fr[0],fr[1]);th.ce.repeat.set(cr[0],cr[1]);th.ceb.repeat.set(cr[0],cr[1]);
 FLM.material=new T.MeshPhongMaterial({map:th.cp,bumpMap:th.cpb,bumpScale:.9,specular:0x0d0d0a,shininess:5});FLM.receiveShadow=true;
 CLM.material=new T.MeshPhongMaterial({map:th.ce,bumpMap:th.ceb,bumpScale:.8,specular:0,shininess:0});
 // grime overlays (floor / ceiling), black with soft alpha, offset a hair so they never z-fight
 const ov=(tex,y,r)=>{const m=new T.Mesh(new T.PlaneGeometry(W,W),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.rotation.x=r;m.position.set(W/2,y,W/2);m.renderOrder=1;wld.add(m);return m};
 const gk=HQ.gm[lv]||(HQ.gm[lv]=[hqT(HQT.grime(51,c.hq===2?.62:.55,hf)),hqT(HQT.grime(61,.42,hc))]),grime=[ov(gk[0],.012,-Ph),ov(gk[1],H-.012,Ph)];
 // contact shadows: a soft dark strip on the floor along the foot of every wall
 const q=[];for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){if(G[y][x]===1)continue;{const u=(x+.5)*S/W,v=(y+.5)*S/W,m=.3/W;if(hf.some(h=>u>h[0]-m&&u<h[2]+m&&v>h[1]-m&&v<h[3]+m))continue}for(const[a,b,r]of[[0,-1,0],[0,1,Math.PI],[1,0,-Ph],[-1,0,Ph]])if(G[y+b][x+a]===1)q.push([x,y,a,b,r])}
 const ao=new T.InstancedMesh(new T.PlaneGeometry(S,.26),new T.MeshBasicMaterial({map:th.ao,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),Math.max(1,q.length)),Rx=new T.Matrix4().makeRotationX(-Ph),Ry=new T.Matrix4(),Mq=new T.Matrix4();
 q.forEach(([x,y,a,b,r],j)=>{Ry.makeRotationY(r);Mq.multiplyMatrices(Ry,Rx);Mq.setPosition((x+.5)*S+a*(S/2-.13),.008,(y+.5)*S+b*(S/2-.13));ao.setMatrixAt(j,Mq)});ao.instanceMatrix.needsUpdate=true;ao.frustumCulled=false;ao.renderOrder=2;wld.add(ao);
 // ceiling light panels get a frame and tubes; glow halos (one Points object, repositioned each frame to the nearest lights)
 flM.map=th.panel;flM.needsUpdate=true;
 const MG=36,gp=new Float32Array(MG*3),gc=new Float32Array(MG*3),gg=new T.BufferGeometry();gg.setAttribute('position',new T.BufferAttribute(gp,3));gg.setAttribute('color',new T.BufferAttribute(gc,3));gg.setDrawRange(0,0);
 const gm=new T.Points(gg,new T.PointsMaterial({size:1.9,map:th.glow,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,sizeAttenuation:true}));gm.frustumCulled=false;wld.add(gm);
 // dust motes drifting around the player
 const ND=130,dp=new Float32Array(ND*3),dof=new Float32Array(ND*3),dv=new Float32Array(ND*3),dg=new T.BufferGeometry();
 for(let i=0;i<ND;i++){dof[i*3]=(Math.random()-.5)*8;dof[i*3+1]=Math.random()*3-1.4;dof[i*3+2]=(Math.random()-.5)*8;dv[i*3]=(Math.random()-.5)*.12;dv[i*3+1]=(Math.random()-.5)*.05;dv[i*3+2]=(Math.random()-.5)*.12}
 dg.setAttribute('position',new T.BufferAttribute(dp,3));const dm=new T.Points(dg,new T.PointsMaterial({size:.04,map:th.dot,color:0xfff2c8,transparent:true,opacity:.4,depthWrite:false,blending:T.AdditiveBlending,fog:false,sizeAttenuation:true}));dm.frustumCulled=false;wld.add(dm);
 if(!HQ.gr){const g=document.createElement('canvas');g.width=160;g.height=90;g.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:overlay;opacity:.17;image-rendering:pixelated;display:none';$('v').after(g);HQ.gr=g;HQ.grx=g.getContext('2d');HQ.grd=HQ.grx.createImageData(160,90)}
 HQ.gl={gm,gg,gp,gc,MG};HQ.du={dm,dg,dp,dof,dv,ND};HQ.ex=[grime[0],grime[1],ao];hqQ();
 }catch(e){HQ.dead=1;console.warn('HD graphics off:',e)}}
function hqQ(){const q=HQ.q;if(HQ.ex)HQ.ex.forEach(m=>m.visible=q>=1);if(HQ.gl)HQ.gl.gm.visible=q>=1;if(HQ.du)HQ.du.dm.visible=q>=1;rd.setPixelRatio(q===0?1:Math.min(devicePixelRatio,1.5))}
function hqTick(dt){if(HQ.dead)return;const c=L[lv],on=!!(c&&c.hq&&HQ.gl&&HQ.th);const sh=on&&HQ.q>=2;if(fls.castShadow!==sh)fls.castShadow=sh;
 if(HQ.gr){const g=on&&HQ.q>=2;if(HQ.gr.style.display!==(g?'block':'none'))HQ.gr.style.display=g?'block':'none'}
 if(!on)return;
 if(c.sr&&HQ.pvw!==wld){HQ.pvw=wld;try{hqStairPrev(c)}catch(e){console.warn('stair preview off:',e)}}
 for(const s of STR)if(s.pv){const t=(P.x-s.x0)*s.dx+(P.z-s.z0)*s.dz;s.pv.visible=t>-6}
 HQ.ft+=(Math.min(dt*1000,100)-HQ.ft)*.04;if(++HQ.n>240&&HQ.ft>26&&HQ.q>0){HQ.q--;HQ.n=0;HQ.ft=16;hqQ()}   // too slow: step quality down
 const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z;
 if(HQ.q>=1){const{gg,gp,gc,MG}=HQ.gl,near=[],fk=.34*Math.min(1,flM.color.r),F=c.fd||.035;
  for(let i=0;i<LP.length;i++){const x=(LP[i][0]+.5)*S-cx,z=(LP[i][1]+.5)*S-cz,d=x*x+z*z;if(d<1000)near.push([d,x+cx,z+cz])}
  near.sort((a,b)=>a[0]-b[0]);const n=Math.min(MG,near.length);
  for(let i=0;i<n;i++){const[d,x,z]=near[i],f=fk*Math.exp(-F*F*d);gp[i*3]=x;gp[i*3+1]=H-.14;gp[i*3+2]=z;gc[i*3]=f*HQ.lc[0];gc[i*3+1]=f*HQ.lc[1];gc[i*3+2]=f*HQ.lc[2]}
  gg.setDrawRange(0,n);gg.attributes.position.needsUpdate=true;gg.attributes.color.needsUpdate=true;
  const{dg,dp,dof,dv,ND,dm}=HQ.du;dm.material.opacity=.3+(fon?.25:0);
  for(let i=0;i<ND;i++){for(let a=0;a<3;a+=2){let v=dof[i*3+a]+dv[i*3+a]*dt;if(v>4)v-=8;else if(v<-4)v+=8;dof[i*3+a]=v}let y=dof[i*3+1]+dv[i*3+1]*dt;if(y>1.7)y-=3.1;else if(y<-1.4)y+=3.1;dof[i*3+1]=y;dp[i*3]=cx+dof[i*3];dp[i*3+1]=cy+y;dp[i*3+2]=cz+dof[i*3+2]}
  dg.attributes.position.needsUpdate=true}
 if(HQ.q>=2&&HQ.gr&&(HQ.gn+=dt)>.08){HQ.gn=0;const d=HQ.grd.data;for(let i=0;i<d.length;i+=4){d[i]=d[i+1]=d[i+2]=Math.random()*255;d[i+3]=255}HQ.grx.putImageData(HQ.grd,0,0)}}

// ----- SEAMLESS STAIRS: the floor you are walking towards is drawn in place (shifted onto this staircase and raised/lowered one storey), so when the
// real swap happens nothing you can see changes. Built once per Floor 3 level, shown only while you are near a flight. -----
function stRect(z){const ex=z.sx+z.dx*(z.n-1),ey=z.sy+z.dy*(z.n-1),p=[[z.sx+z.lx*z.lo,z.sy+z.ly*z.lo],[z.sx+z.lx*z.hi,z.sy+z.ly*z.hi],[ex+z.lx*z.lo,ey+z.ly*z.lo],[ex+z.lx*z.hi,ey+z.ly*z.hi]];
 return{x0:Math.min(...p.map(a=>a[0]))*S,x1:(Math.max(...p.map(a=>a[0]))+1)*S,z0:Math.min(...p.map(a=>a[1]))*S,z1:(Math.max(...p.map(a=>a[1]))+1)*S}}
function hqStairPrev(c){const th=HQ.th;if(!th)return;
 STR.forEach(s=>{const dl=lv+s.q[0],cB=L[dl];if(!cB||!cB.sr||!s.z)return;const zp=stzInfo(dl,s.q[1]);if(!zp)return;
  const a=stCe(s.z,s.z.n-1),b=stCe(zp,0),W=N*S,Ph=Math.PI/2,up=s.sgn>0,g=new T.Group();g.position.set((a[0]-b[0])*S,s.sgn*H,(a[1]-b[1])*S);
  const gB=gen(cB);if(cB.carve)cB.carve.forEach(r=>{for(let y=r[1];y<=r[3];y++)for(let x=r[0];x<=r[2];x++)if(gB[y]&&gB[y][x]!==undefined)gB[y][x]=r[4]});
  const grp=[[],[]];for(let y=0;y<gB.length;y++)for(let x=0;x<gB.length;x++)if(gB[y][x]===1)grp[((Math.imul(x,73856093)^Math.imul(y,19349663))>>>7)%5===0?1:0].push([x,y]);
  const M4=new T.Matrix4(),col=new T.Color();
  grp.forEach((cs,v)=>{const m=new T.InstancedMesh(new T.BoxGeometry(S,H,S),new T.MeshPhongMaterial({specular:0x111108,shininess:6,map:th.w[v],bumpMap:th.wb[v],bumpScale:1.1}),Math.max(1,cs.length));
   cs.forEach(([x,y],j)=>{M4.setPosition((x+.5)*S,H/2,(y+.5)*S);m.setMatrixAt(j,M4);const k=.9+.14*(((x*127+y*311)%97)/97);col.setRGB(k,k*.995,k*.96);m.setColorAt(j,col)});
   m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.frustumCulled=false;g.add(m)});
  const tex=(t,rx,ry)=>{const q=t.clone();q.repeat.set(rx,ry);q.needsUpdate=true;return q},hole=up?stRect(zp):null,
   fm=new T.Mesh(hole?holeFloor(W,[hole],-1):new T.PlaneGeometry(W,W),new T.MeshPhongMaterial({map:tex(th.cp,hole?.5:W/2,hole?.5:W/2),bumpMap:tex(th.cpb,hole?.5:W/2,hole?.5:W/2),bumpScale:.9,specular:0x0d0d0a,shininess:5}));
  fm.rotation.x=-Ph;if(!hole)fm.position.set(W/2,0,W/2);g.add(fm);
  if(up){const cm=new T.Mesh(new T.PlaneGeometry(W,W),new T.MeshPhongMaterial({map:tex(th.ce,W/2.4,W/2.4),bumpMap:tex(th.ceb,W/2.4,W/2.4),bumpScale:.8}));cm.rotation.x=Ph;cm.position.set(W/2,H,W/2);g.add(cm)}
  g.visible=false;wld.add(g);s.pv=g})}
