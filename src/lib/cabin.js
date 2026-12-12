import {hillside} from './hillside.js';
import {landscape} from './landscape.js';
// Dimensions in metres. The geometry is an interpretation of the Kühwies concept.
export function cabin(mode){
 let data=new Float32Array(120000),cursor=0;
 let seed=48;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const shade=(c,k)=>c.map(x=>x*k);
 const wood=[.74,.5,.30], dark=[.16,.16,.145],glass=[.23,.33,.32],cream=[.88,.8,.65],grass=[.45,.52,.24];
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 function tri(a,b,c,col,m=0){
  const [x,y,z]=sub(b,a),[u,v,w]=sub(c,a);
  const n=[y*w-z*v,z*u-x*w,x*v-y*u],len=Math.hypot(...n)||1;
  if(cursor+30>data.length){const grown=new Float32Array(data.length*2);grown.set(data);data=grown}
  for(const p of [a,b,c]){
   for(let j=0;j<3;j++){data[cursor+j]=p[j];data[cursor+j+3]=n[j]/len;data[cursor+j+6]=col[j]}
   data[cursor+9]=m;cursor+=10
  }
 }
 function quad(a,b,c,d,col,m){tri(a,b,c,col,m);tri(a,c,d,col,m)}
 function box(x,y,z,w,h,d,c,m=0,tilt=0,turn=0){
  const a=Math.cos(tilt),b=Math.sin(tilt),s=Math.sin(turn),t=Math.cos(turn);
  const p=Array.from({length:8},(_,i)=>{
   const X=(i&1?.5:-.5)*w,Y=(i&2?.5:-.5)*h,Z=(i&4?.5:-.5)*d,U=X*a-Y*b;
   return [x+t*U+s*Z,y+X*b+Y*a,z-s*U+t*Z]
  });
  for(const f of ['4576','0231','2673','0154','1375','0462'])quad(...[...f].map(i=>p[i]),c,m)
 }
 const tau=2*Math.PI;
 function disk(x,y,z,r,h,c,n=48,m=0){
  const point=(i,a)=>[x+r*Math.cos(i*tau/n),a,z+r*Math.sin(i*tau/n)];
  for(let i=0;i<n;i++){
   const a=point(i,y),b=point(i+1,y);
   tri([x,y,z],b,a,c,m);
   quad(a,b,point(i+1,y-h),point(i,y-h),shade(c,.68))
  }
 }
 if(mode){
  const build=['slope','aerial','forest','center'].includes(mode)?landscape:hillside;
  build({box,tri,quad,wood,dark,glass,cream,grass,shade,rand,disk},mode);
  return data.subarray(0,cursor)
 }
 disk(0,0,0,8.35,.42,[.58,.61,.38],96,3);
 disk(0,-.42,0,8.35,.085,dark,96);
 box(0,.18,0,6.65,.36,5.75,[.34,.32,.28]);
 box(0,1.81,0,7,2.95,6,shade(wood,.63),1);
 for(const side of [-1,1]){
  const z=side*3.01;
  tri([-3.5,3.28,z],[3.5,3.28,z],[0,4.42,z],wood,1);
  // Individual larch boards, overhanging pitched roof, metal fascia and living roof
  for(let i=0;i<56;i++){
   const x=-3.4375+i*.125,h=4.05-Math.abs(x)*.32;
   box(x,.34+h/2,z,.118,h,.055,shade(wood,.87+.23*rand()),1)
  }
  for(let i=0;i<48;i++)box(side*3.515,1.8,-2.9375+i*.125,.05,2.92,.116,shade(wood,.85+.25*rand()),1);
  const angle=-side*Math.atan(.32);
  box(side*2,3.79,.45,4.26,.19,7.88,wood,1,angle);
  box(side*2,3.94,.45,4.26,.145,7.9,dark,0,angle);
  box(side*2,4.05,.45,4.19,.095,7.78,grass,3,angle);
  for(let i=0;i<26;i++)box(side*2,3.687,-3.35+i*.30,4.2,.025,.022,shade(wood,.62),0,angle);
  box(side*3.36,1.78,4.08,.16,2.9,.16,wood,1);
  box(side*3.95,1.56,-2.91,.083,3.05,.083,dark);
  box(side*3.74,2.96,-2.91,.45,.09,.09,dark);
  // Side window bays with reveals
  for(let j=0;j<3;j++){
   const Z=-1.85+1.84*j,H=j===0?.85:1.9,Y=j===0?2.12:1.72;
   box(side*3.56,Y,Z,.12,H+.18,1.48,dark);
   box(side*3.63,Y,Z,.04,H,1.32,glass,2);
   box(side*3.68,Y,Z,.06,H,.055,dark);
   box(side*3.66,Y-H/2-.07,Z,.27,.09,1.55,wood,1)
  }
 }
 box(0,2.98,4.09,7.04,.17,.18,wood,1);
 for(const face of [-1,1]){
  const front=face===1,w=front?6:3.85,h=front?2.44:1.34,y=front?1.64:1.97;
  box(0,y,face*3.06,w+.21,h+.2,.13,dark);
  box(0,y,face*3.14,w,h,.025,glass,2);
  for(let i=0;i<=6;i++)box((i-3)*w/6,y,face*3.18,.065,h+.1,.085,dark);
  box(0,y-h/2-.07,face*3.16,w+.22,.10,.26,wood,1)
 }
 box(-.12,1.45,3.24,.028,.37,.075,cream);
 box(1.94,4.24,-1.7,.32,1.73,.32,dark);
 box(1.94,5.12,-1.7,.45,.07,.45,dark);
 // Raised deck, steps, outdoor furniture
 box(0,.23,4,7.65,.19,2.45,shade(wood,.53));
 for(let i=0;i<18;i++)box(0,.355,2.98+i*.13,7.7,.07,.124,shade(wood,.92+rand()*.16),1);
 for(let i=0;i<2;i++)box(0,.24-i*.13,5.39+i*.32,2.4,.1,.33,wood,1);
 for(const s of [-1,1]){
  for(let i=0;i<13;i++)box(s*3.73,.81,3.1+i*.17,.025,.9,.025,dark);
  box(s*3.73,1.26,4.13,.09,.07,2.15,wood);
  for(let i=0;i<10;i++)box(s*(1.97+i*.19),.81,5.1,.025,.9,.025,dark);
  box(s*2.85,1.26,5.1,1.9,.07,.09,wood);
  const x=-1.95+s*.72;
  box(x,.83,4.13,.56,.11,.52,cream);
  box(x+s*.25,1.08,4.13,.06,.49,.52,wood,1,-s*.13);
  for(let u of [-.2,.2])for(let v of [-.2,.2])box(x+u,.61,4.13+v,.04,.45,.04,dark);
 }
 disk(-1.95,1.13,4.13,.42,.055,cream);disk(-1.95,1.1,4.13,.05,.71,dark);
 for(let i=0;i<4;i++)box(.1*i,.019,6.05+i*.61,1.69,.035,.54,[.72,.69,.59],0,0,.03*i);
 // Faceted alpine evergreens
 function tree(x,z,H){
  disk(x,H*.73,z,.12,H*.73,shade(wood,.5),8);
  for(let i=0;i<7;i++){
   const y=H*(.16+.11*i),r=H*(.24-.025*i);
   const ring=Array.from({length:15},(_,j)=>[x+r*(.7+rand()*.4)*Math.cos(j*tau/15),y+rand()*.18,z+r*(.7+rand()*.4)*Math.sin(j*tau/15)]);
   for(let j=0;j<15;j++)tri(ring[(j+1)%15],ring[j],[x,y+H*.29,z],shade([.22,.34,.21],.78+rand()*.35+i*.036))
  }
 }
 for(const t of [[-5.7,-3.35,5.8],[-4.7,-5,3.9],[-6.45,-1.5,3],[5,-4.5,4.5],[6,-3.6,2.7],[5.95,2.85,3.4],[-5.8,3.9,2.55]])tree(...t);
 for(let i=0;i<5400;i++){
  const x=rand()*16-8,z=rand()*16-8;
  if(x*x+z*z>67||Math.abs(x)<3.86&&z<5.25&&z>-3.1||Math.abs(x)<1.36&&z>5)continue;
  const h=.08+rand()**3*.33;
  for(let j=0;j<3;j++)tri([x-.05,0,z],[x+.05,.005,z+.06],[x+rand()*.25-.08,h,z+rand()*.18-.1],shade(grass,.75+rand()*.65),4)
 }
 for(let i=0;i<3500;i++){
  const x=rand()*7.8-3.9,y=4.10+(2-Math.abs(x))*.32,z=rand()*7.65-3.38;
  tri([x-.05,y-.04,z],[x+.06,y-.04,z+.05],[x+.04,y+.025+rand()*.085,z],shade(grass,.85+rand()*.56),4)
 }
 return data.subarray(0,cursor)
}
