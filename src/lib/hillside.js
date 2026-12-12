// Interpretive massing and room layout from the Warth preliminary drawings.
// X runs west to east, positive Z faces downslope to the south.
export function hillside({box,tri,quad,wood,dark,glass,cream,grass,shade,rand,disk},mode){
 const split=mode==='split'||mode==='drawing',full=mode==='full',part=!full&&!split&&mode!=='assembled';
 const stone=[.70,.69,.64],wall=[.95,.93,.87],edge=[.25,.25,.23],slab=[.86,.84,.78];
 const levels=part?[+mode]:[0,1,2];
 const H=1.38;
 function beam(x,z,X,Z,y,h,w,c,m=0){
  box((x+X)/2,y,(z+Z)/2,Math.hypot(X-x,Z-z),h,w,c,m,0,-Math.atan2(Z-z,X-x))
 }
 function panel(x,z,X,Z,y,width=.09,c=wall){
  beam(x,z,X,Z,y+H/2,H,width,c,1);
  beam(x,z,X,Z,y+H+.01,.025,width+.01,edge)
 }
 function opening(x,z,w,y,h=1.02,angle=0,arch=false){
  const piece=(offset,Y,W,height,d,c,depth=0,m=0)=>box(x+offset*Math.cos(angle)+depth*Math.sin(angle),Y,z-offset*Math.sin(angle)+depth*Math.cos(angle),W,height,d,c,m,0,angle);
  piece(0,y+h/2,w,h,.066,edge);
  piece(0,y+h/2,w-.085,h-.09,.074,glass,0,2);
  piece(0,y+h/2,.035,h,.09,dark);
  piece(0,y,w+.1,.045,.15,cream);
  if(arch){
   for(let j=0;j<20;j++){
    const pt=(i,r)=>[x+r*Math.cos(i*Math.PI/20)*Math.cos(angle)+.04*Math.sin(angle),y+h+.33*Math.sin(i*Math.PI/20),z+.04*Math.cos(angle)-r*Math.cos(i*Math.PI/20)*Math.sin(angle)];
    tri(pt(0,0),pt(j,w/2),pt(j+1,w/2),glass,2);
    const a=pt(j,w/2),b=pt(j+1,w/2);
    box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])+.015,.045,.07,edge,0,Math.atan2(b[1]-a[1],(b[0]-a[0])/Math.cos(angle)),angle)
   }
   piece(0,y+h+.15,.035,.32,.07,edge,.05)
  }
 }
 function stairs(x,y,z){for(let j=0;j<10;j++)box(x+j*.15,y+.055+j*.078,z,.15,.095,.59,wood,1)}
 if(full){
  // Stepped contour plinth, access at the bottom of the site
  box(0,-.55,0,14.4,.28,11.8,dark);
  for(let j=0;j<40;j++){
   const h=.29+Math.min(3.05,j*.092);
   for(let side of [-1,1])box(side*6.13,h/2-.42,5.75-j*.295,2.04,h,.295,stone);
   const inner=j<10?.35:j<29?1.88:3.34;
   box(0,inner/2-.42,5.75-j*.295,10.2,inner,.295,stone);
   for(let k of [-1,1])box(k*6.18,h-.4,5.75-j*.295,1.94,.04,.295,grass,3);
  }
  box(-4.88,.18,4.52,3.98,.61,2.77,stone);
  for(let j=0;j<16;j++)box(-1.95,.45+j*.074,5.49-j*.2,1.15,.1,.215,slab);
  for(let [x,z,r] of [[6,-3,1.2],[-6.3,-4,.84],[6.3,1,.65],[4.9,4.8,.69],[6,4,.85]]){
   const y=.1+(5.75-z)*.30;
   disk(x,y+1.5*r,z,.063,1.67*r,wood,9);
   for(let j=0;j<5;j++)disk(x,y+(1.3+j*.24)*r,z,(.74-.085*j)*r,.39*r,shade(grass,.75+.08*j),12)
  }
 }
 for(const floor of levels){
  const y=part?.15:floor*(mode==='drawing'?4.15:split?2.75:1.55);
  const c=floor===0?stone:wood;
  box(0,y-.09,-.24,10.15,.18,6.18,slab);
  box(0,y-.012,-.24,9.94,.04,5.93,cream,1);
  panel(-5,-3.25,5,-3.25,y,.15,c);
  for(const s of [-1,1]){
   panel(s*5,-3.25,s*5,floor===2?.65:2.75,y,.15,c);
   if(floor!==0){
    for(let z of (floor===2?[-2.15,-.32]:[-2.15,-.32,1.62]))opening(s*5.09,z,1.24,y+.22,.95,s*Math.PI/2);
    for(let j=0;j<5;j++)opening(-4+j*2,-3.345,1.04,y+.57,.55,Math.PI)
   }
  }
  if(floor===0){
   panel(-5,2.75,5,2.75,y,.15,c);
   panel(-2,-3.25,-2,2.75,y);
   panel(-5,-1.9,-2,-1.9,y);
   panel(-4,-3.25,-4,-1.9,y);
   // Angled entrance and studio wing
   const wing=[[-5,-.35],[-6.12,3.1],[-6.65,4.82],[-3.46,5.81],[-2.92,4.08],[-2.48,2.75]];
   for(let i=1;i<wing.length;i++){
    const [x,z]=wing[i-1],[X,Z]=wing[i];
    panel(x,z,X,Z,y,.14,stone);
    tri([-3.8,y+.035,2.55],[x,y+.035,z],[X,y+.035,Z],cream);
    if(!part)tri([-3.8,y+1.43,2.55],[x,y+1.43,z],[X,y+1.43,Z],grass,3)
   }
   panel(-6.12,3.1,-3.9,3.8,y);
   opening(-5.09,5.405,2.8,y+.13,1.1,-.30);
   opening(-.24,2.85,2.4,y+.13,1.1);
   stairs(-4.65,y,-1.1)
  }
  if(floor===1){
   panel(-5,2.75,5,2.75,y,.14,c);
   for(let x of [-4,-2,0,2,4])opening(x,2.84,1.59,y+.12,1.09);
   for(let [x,z,X,Z] of [[0,-3.25,0,-1.2],[0,-.6,0,2.75],[-5,.54,-3,.54],[-2.34,.54,1,.54],[1.7,.54,5,.54],[-3.23,-3.25,-3.23,-1.92],[-5,-1.92,-4.05,-1.92],[-2.16,-3.25,-2.16,-1.36],[-1.42,-1.36,0,-1.36],[0,-1.58,2,-1.58],[2.65,-1.58,5,-1.58],[2.58,-3.25,2.58,-1.58],[1.48,-1.58,1.48,-.4]])panel(x,z,X,Z,y);
   stairs(-4.8,y,-.04);
   for(let x of [-3.6,1.1]){
    box(x,y+.19,1.61,1.32,.37,1.72,wood);
    box(x,y+.39,1.61,1.31,.1,1.7,wall);
    box(x,y+.49,1.03,1.06,.12,.43,cream)
   }
   disk(3.29,y+.32,-.54,.74,.3,[.61,.78,.79],24)
  }
  if(floor===2){
   box(0,y-.115,2.3,10.64,.2,3.57,stone);
   for(let i=0;i<24;i++)box(0,y+.004,.56+.149*i,10.64,.023,.144,shade(wood,.91+rand()*.16),1);
   for(let [a,b,X,Z] of [[-5,.65,-2.28,.65],[-2.28,.65,-1.23,1.82],[-1.23,1.82,1.23,1.82],[1.23,1.82,2.28,.65],[2.28,.65,5,.65]])panel(a,b,X,Z,y,.13,c);
   for(let x of [-3.68,3.68])opening(x,.746,1.98,y+.13,1.08);
   opening(0,1.91,2.13,y+.1,.94,0,true);
   for(let s of [-1,1])opening(s*1.84,1.32,1.36,y+.1,.91,s*.84,true);
   panel(-2.4,-3.25,-2.4,-1.64,y);panel(-2.4,-.79,-2.4,.65,y);
   panel(-5,-2.02,-3.81,-2.02,y);panel(-3.1,-2.02,-2.4,-2.02,y);
   panel(2.39,-3.25,2.39,-1.91,y);panel(2.39,-.95,2.39,.65,y);
   stairs(-4.55,y,-.03);
   box(3.63,y+.27,-2.79,2.27,.54,.67,wall);box(4.55,y+.27,-1.2,.54,.54,2.6,wall);
   box(-.19,y+.28,.5,1.53,.1,.72,wood);
   for(let x of [-.8,.4])for(let z of [.22,.77])box(x,y+.14,z,.07,.29,.07,dark);
   for(let j=0;j<51;j++)box(-5.27+j*.21,y+.27,4,.025,.54,.025,edge);
   box(0,y+.54,4,10.62,.054,.06,wood);
   for(let side of [-1,1]){
    box(side*5.26,y+.54,2.3,.05,.06,3.45,wood);
    for(let z=.8;z<4;z+=.32)box(side*5.26,y+.27,z,.025,.54,.025,edge);
   }
  }
 }
 if(mode==='drawing'){
  for(const x of [-5,5])for(const z of [-3.23,.65])for(let f=0;f<3;f++){
   for(let j=0;j<10;j++)box(x,f*4.15+1.57+j*.25,z,.023,.12,.023,edge,2)
  }
 }
 if(!part){
  const y=mode==='drawing'?12.4:split?8.23:4.53;
  // Asymmetric planted roof with two pitches
  for(let side of [-1,1]){
   const x=side*5;
   if(!split||mode==="drawing")tri([x,y,-3.4],[x,y+1.54,.19],[x,y,2.28],wood,1);
   const length=side===1?2.46:3.98,angle=Math.atan2(1.59,length);
   for(let [dy,th,color,m] of [[0,.18,dark,0],[.12,.09,grass,3]]){
    box(0,y+.78+dy,.19+side*length/2,Math.hypot(length,1.59),th,11.12,color,m,-side*angle,-Math.PI/2)
   }
  }
  box(0,y+1.69,.19,11.17,.085,.12,dark);
  box(-2.52,y+1.36,-.72,.35,1.34,.39,stone)
 }
}
