// ===== LEVEL 0 HD GRAPHICS: procedural textures (free, generated at start-up, no downloads) =====
// Every generator returns {w,h,rgba,bump}: rgba = colour image, bump = height map as grey RGBA (for bumpMap). All wrap seamlessly.
const HQT=(()=>{
 const sm=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,sst=(a,b,v)=>sm(cl((v-a)/(b-a),0,1));
 const hs=(x,y,s)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
 const lat=(seed,px,py)=>{const v=new Float32Array(px*py);for(let i=0;i<v.length;i++)v[i]=hs(i%px,(i/px)|0,seed);
  return(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=sm(x-xi),fy=sm(y-yi),x0=((xi%px)+px)%px,y0=((yi%py)+py)%py,x1=(x0+1)%px,y1=(y0+1)%py;
   return mix(mix(v[y0*px+x0],v[y0*px+x1],fx),mix(v[y1*px+x0],v[y1*px+x1],fx),fy)}};
 const fbm=(seed,cx,cy,oct)=>{const n=[];for(let o=0;o<oct;o++)n.push(lat(seed+o*77,cx<<o,cy<<o));
  return(u,v)=>{let s=0,a=.5,t=0;for(let o=0;o<oct;o++){s+=a*n[o](u*(cx<<o),v*(cy<<o));t+=a;a*=.5}return s/t}};
 const img=(w,h)=>({w,h,rgba:new Uint8ClampedArray(w*h*4),bump:new Uint8ClampedArray(w*h*4)});
 const put=(o,i,r,g,b,a,h)=>{const j=i*4;o.rgba[j]=r;o.rgba[j+1]=g;o.rgba[j+2]=b;o.rgba[j+3]=a;const q=cl(h,0,1)*255;o.bump[j]=o.bump[j+1]=o.bump[j+2]=q;o.bump[j+3]=255};
 const hex=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];

 // Wallpaper for one wall cell face (0.6 m wide x 3.2 m tall): stripes, weave, stains (variant 1), ceiling shadow, baseboard.
 function wall(col,variant){const w=256,h=1024,o=img(w,h),b=hex(col),mot=fbm(11+variant,4,8,4),st=fbm(31+variant*5,3,5,5),fine=fbm(5,64,256,2);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w,v=y/h;let t=1,ht=.5;
   const sp=u*6,sf=sp-Math.floor(sp),sI=Math.floor(sp)&1;t*=sI?.962:1.01;ht+=sI?.05:0;if(sf<.025||sf>.975){t*=.94;ht-=.06}
   const wv=Math.sin(x*Math.PI)*Math.sin(y*Math.PI*.5);t*=1+.018*wv+(hs(x,y,3)-.5)*.07;ht+=.05*wv+(hs(x,y,4)-.5)*.1;
   t*=1+(mot(u,v)-.5)*.14;t*=1+(fine(u,v)-.5)*.06;
   t*=.74+.26*sst(0,.09,v);t*=1-.12*sst(.8,.9,v)*(1-sst(.9,.94,v));          // dark under the ceiling, dim above the skirting
   let r=b[0]*t,g=b[1]*t,bl=b[2]*t;
   if(variant){const ed=sst(0,.16,u)*sst(0,.16,1-u),s=sst(.56,.8,st(u,v*.8))*(1-.6*v)*ed;r=mix(r,r*.74,s);g=mix(g,g*.63,s);bl=mix(bl,bl*.42,s);ht-=.08*s;t*=1-.1*s}
   if(v>.9375){const bb=(v-.9375)/.0625,k=.86+.14*hs(x>>1,y>>2,9);r=90*k*(1-.2*bb);g=73*k*(1-.2*bb);bl=34*k*(1-.2*bb);ht=.72-.1*bb;if(v<.9425){r+=40;g+=34;bl+=18}}
   put(o,y*w+x,r,g,bl,255,ht)}
  return o}

 // Carpet, one 2 m x 2 m tile: pile noise, mottling, damp dark patches, flecks.
 function carpet(col){const w=512,o=img(w,w),b=hex(col),mot=fbm(21,6,6,4),dmp=fbm(23,3,3,4),pil=lat(25,256,256),pil2=lat(26,128,512);
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){const u=x/w,v=y/w,f=hs(x,y,1),p=pil(x*.5,y*.5),q=pil2(x*.25,y);
   let t=1+(f-.5)*.20+(p-.5)*.16+(q-.5)*.10+(mot(u,v)-.5)*.16;t*=1-.22*sst(.56,.8,dmp(u,v));
   const fl=hs(x,y,2);if(fl<.004)t*=1.22;else if(fl>.994)t*=.68;
   const m=mot(u,v)-.5;put(o,y*w+x,b[0]*t*(1+.04*m),b[1]*t,b[2]*t*(1-.06*m),255,.45*f+.3*p+.25*q)}
  return o}

 // Acoustic ceiling tile, 2.4 m x 2.4 m = 4x4 tiles of 0.6 m: grooves, perforations, grain, a few stained tiles.
 function ceil(col){const w=512,o=img(w,w),b=hex(col),st=fbm(41,4,4,4);
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){const tx=x>>7,ty=y>>7,lx=x&127,ly=y&127;let t=1+(hs(tx,ty,5)-.5)*.07+(hs(x,y,6)-.5)*.07,ht=.62+(hs(x,y,7)-.5)*.08;
   if(lx<2||ly<2){t*=.5;ht=.15}else if(lx===2||ly===2){t*=1.07;ht=.8}
   else if(lx>5&&ly>5){const gx=lx>>3,gy=ly>>3,cx=(gx<<3)+3+hs(gx+tx*16,gy+ty*16,8)*3,cy=(gy<<3)+3+hs(gx+tx*16,gy+ty*16,9)*3,d=Math.hypot(lx-cx,ly-cy);if(d<1.5&&hs(gx+tx*16,gy+ty*16,10)>.18){t*=.74;ht=.3}}
   const s=hs(tx,ty,12)<.3?sst(.55,.8,st(x/w,y/w)):0;t*=1-.18*s;
   put(o,y*w+x,b[0]*t*(1-.06*s),b[1]*t*(1-.13*s),b[2]*t*(1-.3*s),255,ht)}
  return o}

 // Dark, blotchy overlay for the whole floor / ceiling (breaks up repetition). cut = [x0,z0,x1,z1] in 0..1 left transparent (the pit).
 function grime(seed,amt,cuts){const w=512,o=img(w,w),a=fbm(seed,5,5,5),c=fbm(seed+9,12,12,3);
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){const u=x/w,v=y/w;let al=amt*(.55*sst(.52,.82,a(u,v))+.3*sst(.4,.9,c(u,v)));
   if(cuts&&cuts.some(c=>u>c[0]-.004&&u<c[2]+.004&&v>c[1]-.004&&v<c[3]+.004))al=0;put(o,y*w+x,0,0,0,Math.round(cl(al,0,1)*255),0)}
  return o}

 // ---- Habitable Zone garage: painted concrete wall face (0.6 x 3.2 m), asphalt floor (2 m tile), formwork ceiling slab (2.4 m tile) ----
 function conc(col,variant,rust){const ru=rust||0;const w=256,h=1024,o=img(w,h),b=hex(col),gr=fbm(71+variant,8,32,4),mo=fbm(73,3,8,3),fi=fbm(75,64,256,2),st=fbm(79+variant,3,6,5),cr=[];
  if(variant)for(let y=0;y<h;y++)cr.push(.3+.1*Math.sin(y*.011)+.025*Math.sin(y*.067+1.3)+.006*Math.sin(y*.23));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w,v=y/h;
   let t=1+(gr(u,v)-.5)*.2+(mo(u,v)-.5)*.12+(fi(u,v)-.5)*.08+(hs(x,y,3)-.5)*.07,ht=.5+(gr(u,v)-.5)*.35+(hs(x,y,4)-.5)*.12,r=b[0],g=b[1],bl=b[2];
   if(v>.64){r=140;g=144;bl=148;ht+=.04;if(v<.652){t*=.68;ht=.3}}                              // painted dado band
   t*=.8+.2*sst(0,.07,v);                                                                      // darker under the ceiling
   for(const tv of[.22,.56]){const d=Math.hypot((u-.5)*w,(v-tv)*h);if(d<5){t*=.45+.05*d;ht=.15}else if(d<8)t*=.9}   // formwork tie holes
   if(hs(x,y,6)>.9985){t*=.45;ht=.2}                                                           // bugholes
   const sp=sst(.5,.78,st(u,v*.6))*sst(0,.14,u)*sst(0,.14,1-u)*(variant?1:.35+.65*ru);t*=1-.2*sp;r*=1-(.03+.1*ru)*sp;g*=1-.07*ru*sp;bl*=1-(.06+.3*ru)*sp;ht-=.06*sp;
   if(variant){const d=Math.abs(u-cr[y]);if(d<.005){t*=.5;ht=.1}else if(d<.011)t*=.9;
    const q=Math.abs(u-.5)/.025;if(q<1&&v>.22&&v<.5){const k=sst(1,0,q)*(1-(v-.22)/.28)*.5;r=mix(r,r*.8,k);g=mix(g,g*.62,k);bl=mix(bl,bl*.4,k)}}   // a crack and a rust drip
   put(o,y*w+x,r*t,g*t,bl*t,255,ht)}
  return o}
 function asph(col){const w=512,o=img(w,w),b=hex(col),mo=fbm(81,5,5,4),oil=fbm(83,4,4,5),fi=lat(85,256,256),crk=new Uint8Array(w*w);
  for(let k=0;k<2;k++){let cx=hs(k,1,90)*w,cy=hs(k,2,90)*w,a=hs(k,3,90)*6.28;for(let i=0;i<120;i++){a+=(hs(k,i,91)-.5)*.5;cx+=Math.cos(a)*2.4;cy+=Math.sin(a)*2.4;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)crk[((((cy|0)+dy)%w+w)%w)*w+((((cx|0)+dx)%w+w)%w)]=1}}
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){const u=x/w,v=y/w,f=hs(x,y,1),p=fi(x*.5,y*.5),c=crk[y*w+x];let t=1+(f-.5)*.34+(p-.5)*.2+(mo(u,v)-.5)*.2;
   const g2=hs(x,y,2);if(g2>.985)t*=1.5;else if(g2<.01)t*=.55;const ol=sst(.62,.82,oil(u,v));t*=1-.4*ol;if(c)t*=.62;
   put(o,y*w+x,b[0]*t,b[1]*t,b[2]*t*1.03,255,.4*f+.35*p+.25*(1-ol*.6)-(c?.3:0))}
  return o}
 function cslab(col){const w=512,o=img(w,w),b=hex(col).map(v=>v*1.3),gr=fbm(91,8,8,4),st=fbm(93,4,4,4);
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){const u=x/w,v=y/w,lx=x&255,ly=y&255;let t=1+(gr(u,v)-.5)*.3+(hs(x,y,3)-.5)*.14,ht=.55+(gr(u,v)-.5)*.3;
   if(lx<3||ly<3){t*=.5;ht=.2}else if(lx===3||ly===3){t*=1.15;ht=.75}
   if(hs(x,y,6)>.9975){t*=.5;ht=.2}t*=1-.25*sst(.55,.8,st(u,v));
   put(o,y*w+x,b[0]*t,b[1]*t,b[2]*t*1.04,255,ht)}
  return o}
 const glow=()=>{const w=64,o=img(w,w);for(let y=0;y<w;y++)for(let x=0;x<w;x++){const d=Math.hypot(x-31.5,y-31.5)/32,a=Math.exp(-d*d*4.5)*cl(1.2-d,0,1);put(o,y*w+x,255,255,255,Math.round(a*255),0)}return o};
 const dot=()=>{const w=32,o=img(w,w);for(let y=0;y<w;y++)for(let x=0;x<w;x++){const d=Math.hypot(x-15.5,y-15.5)/16,a=cl(1-d,0,1);put(o,y*w+x,255,250,225,Math.round(a*a*255),0)}return o};
 const ao=()=>{const w=8,h=64,o=img(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=y/(h-1);put(o,y*w+x,0,0,0,Math.round(.62*Math.pow(1-v,2.2)*255),0)}return o};   // row 0 = wall side
 const panel=()=>{const w=128,h=64,o=img(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ex=Math.min(x,w-1-x),ey=Math.min(y,h-1-y),fr=ex<5||ey<4,tube=(Math.abs(y-20)<7||Math.abs(y-44)<7)&&ex>8;
   let k=fr?.5:tube?1:.86;k*=.94+.06*hs(x,y,15);put(o,y*w+x,255*k,255*k,255*k,255,0)}return o};
 return{wall,carpet,ceil,conc,asph,cslab,grime,glow,dot,ao,panel};
})();
if(typeof module!=='undefined')module.exports=HQT;
