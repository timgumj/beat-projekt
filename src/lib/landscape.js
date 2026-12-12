// Architectural site models. Each assembly is defined in its own local frame.
export function landscape({tri,quad,box,disk,rand:R,shade},site){
 const tau=Math.PI*2,C=Math.cos,S=Math.sin,abs=Math.abs;
 const town=site==='aerial',hill=site==='slope',garden=site==='center';
 const oak=[.79,.565,.355],bark=[.34,.235,.145],iron=[.205,.204,.175],ivory=[.91,.893,.815],path=[.78,.74,.645],grass=[.528,.594,.297],roof=[.54,.59,.268],green=[.32,.447,.175],glass=[.28,.35,.32];
 const rx=town?9.8:9,rz=town?7.3:hill?5.8:6.5;
 const height=(x,z)=>hill?x*.105-z*.148+.07*S(x+z):town?-.08*z+.05*C(x):garden?0:Math.min(.04,Math.max(0,abs(x)-3)*.07)-.036*z;
 const foot=hill?-2.05:town?-.93:-.48;
 const inside=(x,z)=>abs(x/rx)**5+abs(z/rz)**5<.95;
 const at=(x,z,h=0)=>[x,height(x,z)+h,z];
 const rim=(i,r)=>{
  let a=i*tau/120,k=r/((abs(C(a))**5+abs(S(a))**5)**.2);
  return at(rx*C(a)*k,rz*S(a)*k)
 };
 for(let i=0;i<120;i++){
  for(let j=0;j<24;j++)quad(rim(i,j/24),rim(i+1,j/24),rim(i+1,(j+1)/24),rim(i,(j+1)/24),grass,3);
  const a=rim(i,1),b=rim(i+1,1),d=[a[0],foot,a[2]],e=[b[0],foot,b[2]];
  quad(a,b,e,d,[.485,.398,.276]);quad(d,e,[e[0],foot-.115,e[2]],[d[0],foot-.115,d[2]],iron)
 }
 const roads=[],lots=[];
 function trail(points,w){
  let [x,z]=points[0];
  for(const [X,Z] of points.slice(1)){
   const n=Math.ceil(Math.hypot(X-x,Z-z)*5);
   for(let i=0;i<=n;i++){
    const u=x+(X-x)*i/n,v=z+(Z-z)*i/n;
    roads.push([u,v,w]);const r=w/2;
    const p=j=>at(u+r*C(j*tau/12),v+r*S(j*tau/12),.027);
    for(let j=0;j<12;j++)tri(at(u,v,.027),p(j),p(j+1),path,5)
   }
   x=X;z=Z
  }
 }
 function stem(a,b,r,col){
  const [x,y,z]=a,[X,Y,Z]=b;
  for(let j=0;j<6;j++){
   const pt=(i,x,y,z,r)=>[x+r*C(i*tau/6),y,z+r*S(i*tau/6)];
   quad(pt(j,x,y,z,r),pt(j+1,x,y,z,r),pt(j+1,X,Y,Z,r*.5),pt(j,X,Y,Z,r*.5),col)
  }
 }
 function tuft(x,y,z,r,h,col,n=7){
  const ring=(i,f,d)=>[x+r*d*C(i*tau/n),y+f*h,z+r*d*S(i*tau/n)];
  let a=[],b=[];
  for(let i=0;i<n;i++){a.push(ring(i,-.45+R()*.38,.7+.39*R()));b.push(ring(i,.18+R()*.36,.67+.35*R()))}
  for(let i=0;i<n;i++){
   let k=(i+1)%n;
   tri(a[i],a[k],[x,y-h*.86,z],shade(col,.73),6);
   quad(a[i],b[i],b[k],a[k],shade(col,.84+.28*R()),6);
   tri(b[i],b[k],[x,y+h,z],shade(col,1+R()*.2),6)
  }
 }
 function tree(x,z,h,fir=false){
  const y=height(x,z),col=shade(fir?[.174,.31,.171]:green,.82+R()*.44);
  stem([x,y-.08,z],[x,y+h*.91,z],.024*h,bark);
  if(fir){
   for(let i=0;i<8;i++){
    const r=h*(.198-i*.018),Y=y+h*(.15+.095*i);
    let last;
    for(let j=0;j<=16;j++){
     let a=tau*j/16+i,rj=r*(j%2?.63:1);
     let p=[x+rj*C(a),Y+(j%2?.035:0)*h,z+rj*S(a)];
     if(last)tri(last,p,[x,Y+.244*h,z],shade(col,.77+R()*.42+i*.04),6);last=p
    }
   }
  }else for(let i=0;i<13;i++){
   const a=i*2.4,r=h*(.22-.013*i),X=x+r*C(a),Z=z+r*S(a),Y=y+h*(.51+i*.033);
   stem([x,Y-.26*h,z],[X,Y,Z],h*.011,bark);
   tuft(X,Y,Z,h*.154,h*.167,shade(col,.85+R()*.37));
   for(let j=0;j<45;j++){
    const u=R()*tau,d=R()*.165*h,v=R()*2-1;
    const A=X+C(u)*d,B=Y+v*Math.sqrt((.17*h)**2-d*d),D=Z+S(u)*d;
    tri([A-.018*h,B,D],[A+.02*h,B,D+.02*h],[A,B+.044*h,D-.024*h],shade(col,.8+R()*.74),4)
   }
  }
 }
 function frame(x,z,k,turn=0){
  const y=height(x,z),s=S(turn),c=C(turn);
  const P=([u,v,w])=>[x+k*(u*c+w*s),y+k*v,z+k*(w*c-u*s)];
  const B=(u,v,w,l,h,d,col,m=0,tilt=0,t=0)=>box(...P([u,v,w]),k*l,k*h,k*d,col,m,tilt,t+turn);
  const Q=(a,b,c,d,col,m)=>quad(P(a),P(b),P(c),P(d),col,m);
  const T=(a,b,c,col,m)=>tri(P(a),P(b),P(c),col,m);
  const D=(u,v,w,r,h,col)=>disk(...P([u,v,w]),r*k,h*k,col,20);
  function bar(a,b,v,h,d,col,m=0){
   const [u,w]=a,[U,W]=b;
   B((u+U)/2,v,(w+W)/2,Math.hypot(U-u,W-w),h,d,col,m,0,-Math.atan2(W-w,U-u))
  }
  function window(a,b,base,H,n=2){
   bar(a,b,base+H/2,H,.052,glass,2);
   for(let i=0;i<=n;i++){
    const u=a[0]+(b[0]-a[0])*i/n,w=a[1]+(b[1]-a[1])*i/n;
    B(u,base+H/2,w,.054,H,.064,bark)
   }
   for(let v of [base,base+H])bar(a,b,v,.05,.083,iron)
  }
  function rail(a,b,n){
   bar(a,b,.99,.035,.04,bark);
   for(let i=0;i<=n;i++)B(a[0]+(b[0]-a[0])*i/n,.66,a[1]+(b[1]-a[1])*i/n,.016,.65,.016,iron)
  }
  return {B,Q,T,D,bar,window,rail}
 }
 function chalet(x,z,k,a,cut=false){
  const {B,Q,T,D,bar,window,rail}=frame(x,z,k,a);
  lots.push([x,z,k*2.55]);
  const w=cut?1.32:1.75,front=cut?2:1.52;
  B(0,.01,0,3.41,.63,2.97,shade(bark,.85));
  B(0,1.15,-.16,3.5,1.7,3.34,oak,1);
  for(let side of [-1,1]){
   const u=1.75*side;
   if(cut){
    bar([u,1.51],[w*side,2],1.16,1.72,.1,oak,1);
    window([u+side*.01,1.57],[w*side,2.07],.42,1.44,1);
    T([u,2,1.51],[w*side,2.01,2],[0,2.36,2],oak,1)
   }
   for(let v of [1.525,-1.84])T([-1.75,1.99,v],[1.75,1.99,v],[0,2.43,v],oak,1);
   for(let [dy,h,col,m] of [[0,.09,oak,1],[.07,.06,iron,0],[.134,.08,roof,3]])B(side*.98,2.22+dy,.08,2.03,h,4.36,col,m,-side*.237);
   window([u+side*.04,-1.46],[u+side*.04,-.82],.95,.74,1);
   window([u+side*.04,.35],[u+side*.04,1.13],.89,.83,2);
   if(!town){
    B(u+side*.037,1.1,-.22,.066,1.55,.59,bark);
    B(u+side*.08,1.08,-.22,.06,1.46,.51,oak,1);
    for(let j=0;j<17;j++)B(u, .36+j*.099,-.16,.014,.009,3.34,shade(oak,.62));
   }
  }
  B(0,1.17,front-.05,2*w,1.73,.11,oak,1);
  window([-.89*w,front+.037],[.89*w,front+.037],.405,1.51,4);
  window([-.86,-1.88],[.86,-1.88],.86,.86,3);
  B(-.89,2.46,-.75,.16,.79,.155,iron);B(-.89,2.86,-.75,.21,.045,.2,iron);
  B(0,.26,2.08,3.52,.155,1.25,bark);
  for(let i=0;i<(town?1:12);i++)B(0,.344,town?2.08:1.515+i*.103,3.52,.037,town?1.25:.098,shade(oak,.94+.15*R()),1);
  for(let s of [-1,1]){
   B(s*1.52,-.003,2.54,.119,.62,.12,bark);
   if(!town)rail([s*1.73,1.54],[s*1.73,2.66],8)
  }
  if(!town){
   rail([-1.73,2.66],[1.73,2.66],22);
   D(0,.79,2.35,.265,.045,oak);D(0,.765,2.35,.034,.42,iron);
   for(let s of [-1,1]){
    B(s*.47,.58,2.34,.28,.05,.27,oak);B(s*.6,.72,2.34,.035,.29,.27,oak);
    for(let d of [-.08,.08])B(s*.47,.46,2.34+d,.054,.23,.043,bark)
   }
  }
 }
 function pod(x,z,k,a){
  const {B,Q,T,D,window}=frame(x,z,k,a);
  lots.push([x,z,k*2]);
  for(let j=0;j<32;j++){
   const pt=(i,v,r)=>[(C(i*tau/32)>=0?1.31:-1.31)+r*C(i*tau/32),v,r*S(i*tau/32)];
   for(let [v,h,r,col] of [[-.31,.57,.79,bark],[.26,1.52,.84,oak],[1.78,.09,.925,iron]]){
    Q(pt(j,v,r),pt(j+1,v,r),pt(j+1,v+h,r),pt(j,v+h,r),col,col===oak?1:0);
    if(v===1.78)T([0,2,0],pt(j,1.87,r),pt(j+1,1.87,r),[.43,.44,.416])
   }
   if(!town)for(let l=0;l<14;l++)Q(pt(j,.31+.105*l,.843),pt(j+1,.31+.105*l,.843),pt(j+1,.323+.105*l,.843),pt(j,.323+.105*l,.843),shade(oak,.73))
  }
  window([-.93,.874],[.93,.874],.29,1.39,3);
  B(0,.174,1.19,3.15,.2,.86,oak,1);B(-.82,1.99,.1,.097,.56,.11,iron);
  for(let s of [-1,1]){
   for(let r of [.261,.202])for(let i=0;i<20;i++){
    const p=j=>[s*(r>.21?2.158:2.17),1.16+r*C(j*tau/20),r*S(j*tau/20)];
    T([p(i)[0],1.16,0],p(i),p(i+1),r>.21?iron:glass,r>.21?0:2)
   }
  }
 }
 if(hill){
  pod(-5.4,2.4,.91,.16);pod(-1.3,-1.2,.82,-.67);pod(-4.6,-2.72,.64,-.42);
  chalet(2.21,-3.04,.78,-.18);chalet(6.34,-2.24,.85,-.22);
  trail([[-8,4.2],[-4,3.9],[-2,1.3],[1,.44],[4,.56],[8.8,.12]],.52);
  tree(-3.59,.67,4.88);tree(1.34,-.93,2.21);tree(7.84,1.56,2.7);
  for(let j=0;j<26;j++)tree(-7.3+14.6*j/25,-4.65-R()*.62,1.6+R()*2.57,true)
 }else if(town){
  trail([[-5.7,-6.5],[-5.9,-2],[-4.7,1.8],[-1.93,4.73],[-.65,5.08],[.47,4.88],[1.74,3.6],[2.25,-1],[2.9,-7]],.53);
  for(let j=0;j<5;j++){
   chalet(-.3,3.12-j*2.12,.404,-.1,true);
   chalet(-2.39,2.13-j*2,.397,-.44,true);
   chalet(3.21+.18*j,3.32-j*2.18,.39,-.36);
   if(j>0){chalet(-4.24,2.04-j*2.04,.39,-.31,true);chalet(5.5,3.19-j*2.13,.37,-.29)}
  }
  chalet(4.5,5.49,.47,-.25,true);
  for(let i=0;i<7;i++)pod(-7.25+i%2*2,4.93-Math.floor(i/2)*1.62,.39,i%2?-.83:.23);
  for(let i=0;i<47;i++)tree(-8.81+R()*2.02,-5.7+R()*5.92,1+R()*1.42,i%4!==0);
  for(let [u,v] of [[7,1],[6.9,-3],[2.3,5.9],[-2.8,5.5],[-4.7,-3.13],[-8.26,2.6]])tree(u,v,1.4+R()*.78);
  for(let i=0;i<4;i++){const {B}=frame(7.64,-5+i*1.63,1);B(0,.28,0,1.54,.65,1.12,[.64,.63,.57])}
 }else if(!garden){
  chalet(0,0,1.56,0,true);
  for(let [u,v,h] of [[-6.1,1,3.6],[-7,-1,3.7],[-4.5,-4,4],[4.4,-3.47,3.25],[6.8,-3.15,3.53],[7.3,1.6,2.82]])tree(u,v,h);
  trail([[0,4.32],[.36,4.95],[2.8,5.48],[6.26,5.73]],.63);
  trail([[2.7,-.32],[3.54,-.32],[4.25,1.64],[3.1,5.52]],.57)
 }else{
  const {B,Q,window}=frame(0,-1.15,1);
  B(0,.77,0,8.48,1.54,5.36,ivory);
  B(0,2.29,0,8.85,1.53,5.72,oak,1);
  B(0,3.1,0,9.34,.16,6.21,ivory);
  B(0,3.18,0,9.4,.055,6.25,iron);
  lots.push([0,-1,4.8]);
  for(let s of [-1,1]){
   Q([-4.67,3.2,s*3.1],[4.67,3.2,s*3.1],[3.38,4.39,s*1.87],[-3.38,4.39,s*1.87],roof,3);
   Q([s*4.67,3.2,-3.1],[s*4.67,3.2,3.1],[s*3.38,4.39,1.87],[s*3.38,4.39,-1.87],roof,3);
   for(let i=-2;i<=2;i++){
    const x=i*1.69;
    window([x-.61,s*2.91],[x+.61,s*2.91],2.08,.704,3);
    window([x-.59,s*2.735],[x+.59,s*2.735],.065,1.29,2);
   }
   for(let i=-1;i<=1;i++){
    const z=i*1.79;
    window([s*4.47,z-.67],[s*4.47,z+.67],2.08,.704,3);
    window([s*4.3,z-.61],[s*4.3,z+.61],.07,1.29,2);
    B(i*2.18,3.82,s*2.06,1.14,.91,.98,oak,1);
    window([i*2.18-.48,s*2.59],[i*2.18+.48,s*2.59],3.72,.57,2);
    B(i*2.18,4.31,s*2.12,1.44,.09,1.28,ivory)
   }
   for(let i of [-1,1]){
    B(s*3.76,3.81,i*.94,.98,.92,1.13,oak,1);
    window([s*4.28,i*.94-.46],[s*4.28,i*.94+.46],3.72,.54,2);
    B(s*3.76,4.31,i*.94,1.27,.09,1.39,ivory)
   }
   for(let j=0;j<18;j++){
    B(0,1.58+j*.08,s*2.862,8.84,.008,.01,shade(oak,.68));
    B(s*4.427,1.58+j*.08,0,.01,.008,5.71,shade(oak,.68))
   }
   tree(s*6.23,-2.53,5.1);tree(s*7.36,.62,3.52);
   trail([[0,3.54],[s*2.28,4.53],[s*4.65,4.84],[s*6.47,3.38],[s*7,1.75]],.68)
  }
  B(0,4.38,0,6.79,.04,3.75,roof,3);
  for(let i=0;i<670;i++){
   let x=R()*9.22-4.61,z=R()*6.1-3.05,y=3.19+Math.min(1.2,4.66-abs(x),3.1-abs(z)*1.01);
   tuft(x,y,z-1.15,.06+R()*.15,.1,shade(roof,.64+R()*.58),4)
  }
  trail([[0,1.48],[0,3.54],[-.7,4.72],[-.75,6.01]],.97);
  for(let s of [-1,1])for(let i=0;i<33;i++){
   let x=s*(1.12+R()*4.44),z=2.6+R()*1.07;
   tuft(x,.28,z,.48,.42,green);
   for(let j=0;j<9;j++)tuft(x+R()*.54-.27,.5+R()*.22,z+R()*.44-.22,.061,.064,shade([.76,.064,.057],.67+R()*.6),4)
  }
 }
 for(let i=0;i<9200;i++){
  const x=(R()-.5)*rx*2,z=(R()-.5)*rz*2;
  if(!inside(x,z)||lots.some(([u,v,r])=>(u-x)**2+(v-z)**2<r*r)||roads.some(([u,v,w])=>(u-x)**2+(v-z)**2<w*w*.29))continue;
  const y=height(x,z),h=(.058+R()**3*.25)*(town?.37:1);
  const col=shade(grass,.63+.61*R());
  for(let j=0;j<3;j++)tri([x-.035,y-.02,z],[x+.037,y-.02,z+.05],[x+R()*.18-.05,y+h,z+R()*.12],col,4);
  if(h>.218&&R()<.52)tri([x,y+h,z],[x+.065,y+h+.053,z],[x+.054,y+h,z+.067],R()<.6?ivory:[.97,.78,.26],4);
  if(i<65)tuft(x,y,z,.16+R()*.29,.16+R()*.29,shade(green,.79+R()*.4))
 }
}
