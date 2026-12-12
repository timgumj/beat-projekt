import {cabin} from './cabin.js';
const vertex=`#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in float kind;
out vec3 p,n,c,lightPos;
out vec3 weights;
layout(location=4) in vec3 stroke;
flat out vec3 ink;
uniform bool ortho;
uniform float span;
flat out float m;
uniform vec3 eye,right,up,forward;
uniform float aspect;
uniform bool shadow;
void main(){
 ink=stroke;
 weights=vec3(gl_VertexID%3==0,gl_VertexID%3==1,gl_VertexID%3==2);
 p=point;n=normal;c=color;m=kind;
 vec3 sun=normalize(vec3(5,9,4)), r=normalize(vec3(4,0,-5));
 lightPos=vec3(dot(point,r),dot(point,cross(sun,r)),-dot(point,sun))/13.;
 vec3 q=point-eye;
 float z=dot(q,forward);
 gl_Position=shadow?vec4(lightPos,1.):vec4(2.35*dot(q,right)/aspect,2.35*dot(q,up),1.002*z-.2,z);
 if(ortho&&!shadow)gl_Position=vec4(2.35*dot(q,right)/(aspect*span),2.35*dot(q,up)/span,(z-span)/36.,1.);
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 p,n,c,lightPos;
in vec3 weights;
flat in vec3 ink;
flat in float m;
uniform sampler2D depth;
uniform int pen;
uniform vec3 eye;
uniform bool shadow;
out vec4 outColor;
float hash(vec2 v){return fract(sin(dot(mod(v,150.),vec2(12.9898,78.233)))*43758.5453);}
void main(){
 if(shadow){outColor=vec4(1);return;}
 if(pen==1){
  vec3 b=weights/max(fwidth(weights),vec3(.00001))+10.*(1.-ink);
  float line=smoothstep(.03,1.03,min(b.x,min(b.y,b.z)));
  vec3 paper=m==2.?vec3(.67,.79,.78):vec3(.999,.992,.962);
  vec3 fill=paper*(.86+.14*abs(dot(n,normalize(vec3(.35,.91,.23)))));
  outColor=vec4(mix(vec3(.125,.17,.164),fill,line),1.);
  return;
 }
 vec3 N=gl_FrontFacing?n:-n;
 vec3 L=normalize(vec3(5,9,4));
 vec3 q=lightPos*.5+.5;
 float occ=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  float d=texture(depth,q.xy+vec2(float(i),float(j))/2048.).r;
  occ+=step(d+.0012,q.z)/9.;
 }
 float bright=.64+.43*max(dot(N,L),0.)+.12*N.y;
 vec3 base=c;
 if(m==1.){
  float u=abs(n.x)>.8?p.z:p.x;
  if(abs(n.y)>.7)u=p.z;
  base*=.98+.046*sin(290.*u+sin(p.y*3.+u*4.))+.065*hash(floor(vec2(u*160.,p.y*4.)));
 }
 if(m==2.){
  vec3 v=reflect(normalize(p-eye),N);
  float horizon=smoothstep(-.69,.06,v.y+.07*sin(v.x*17.)+.035*cos(v.z*35.));
  base=mix(vec3(.21,.26,.23),vec3(.62,.75,.78),horizon);
  base+=vec3(.28,.164,.066)*(.5+.5*sin(p.x*7.+p.z*6.))*(1.-smoothstep(.3,3.,p.y));
  bright=.95;
  occ*=.4;
 }
 if(m==3.)base*=.94+.14*hash(floor(p.xz*36.));
 if(m==4.)bright=.94+.15*abs(N.y);
 if(m==5.)base*=.93+.13*hash(floor(p.xz*16.));
 if(m==6.)base*=.87+.22*hash(floor((p.xz+p.y)*63.));

 float ao=1.-.24*exp(-abs(p.y)*3.)*(1.-smoothstep(3.2,4.4,max(abs(p.x),abs(p.z))));
 outColor=vec4(base*bright*ao*(1.-.37*occ),1.);
}`;
export function scene(canvas,mode){
 const g=canvas.getContext('webgl2',{alpha:true,antialias:true});
 if(!g)throw Error('WebGL 2');
 const prog=g.createProgram();
 for(const [type,src] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]]){
  const s=g.createShader(type);g.shaderSource(s,src);g.compileShader(s);
  if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));
  g.attachShader(prog,s);g.deleteShader(s)
 }
 g.linkProgram(prog);if(!g.getProgramParameter(prog,g.LINK_STATUS))throw Error(g.getProgramInfoLog(prog));
 g.useProgram(prog);
 const loc=Object.fromEntries(['shadow','eye','aspect','right','up','forward'].map(k=>[k,g.getUniformLocation(prog,k)]));
 const buffer=g.createBuffer(),data=cabin(mode),count=data.length/10;
 const pen=g.getUniformLocation(prog,'pen'),drawing=mode==='drawing'||mode==='assembled';
 g.uniform1i(pen,drawing?1:0);
 const span=g.getUniformLocation(prog,'span');
 g.uniform1i(g.getUniformLocation(prog,'ortho'),drawing?1:0);
 let lines;
 if(drawing){
  const edges=new Map(),key=i=>data.subarray(i,i+3).join(',');
  const strokes=new Float32Array(count*3).fill(1);
  function erase(i,j){for(let v=0;v<3;v++)strokes[i/10*3+v*3+j]=0}
  for(let i=0;i<data.length;i+=30)for(let j=0;j<3;j++){
   const a=i+((j+1)%3)*10,b=i+((j+2)%3)*10,u=key(a),v=key(b),id=u<v?u+'|'+v:v+'|'+u;
   const prev=edges.get(id);
   if(!prev)edges.set(id,{i,j});
   else if(Math.abs(data[i+3]*data[prev.i+3]+data[i+4]*data[prev.i+4]+data[i+5]*data[prev.i+5])>.998){
    erase(i,j);erase(prev.i,prev.j)
   }
  }
  lines=g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER,lines);g.bufferData(g.ARRAY_BUFFER,strokes,g.STATIC_DRAW);
  g.enableVertexAttribArray(4);g.vertexAttribPointer(4,3,g.FLOAT,false,12,0)
 }
 g.bindBuffer(g.ARRAY_BUFFER,buffer);g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW);
 for(let i=0;i<4;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,i===3?1:3,g.FLOAT,false,40,i*12)}
 g.enable(g.DEPTH_TEST);
 const map=g.createTexture(),fb=g.createFramebuffer();
 g.bindTexture(g.TEXTURE_2D,map);
 g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,2048,2048,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);
 for(const key of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,key,g.NEAREST);
 g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,map,0);
 g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);
 g.bindTexture(g.TEXTURE_2D,null);g.uniform1i(loc.shadow,1);
 g.viewport(0,0,2048,2048);g.clear(g.DEPTH_BUFFER_BIT);g.drawArrays(g.TRIANGLES,0,count);
 g.bindFramebuffer(g.FRAMEBUFFER,null);g.bindTexture(g.TEXTURE_2D,map);g.uniform1i(loc.shadow,0);
 const center=({slope:1.14,forest:1.72,center:2.07,aerial:.55,assembled:3.05,drawing:7.15,split:4.68,full:2.56})[mode]??(mode?1:1.52);
 // Conservative bounds of local groups keep the camera fit independent of foliage density.
 const bounds=[];
 for(let i=0;i<data.length;i+=900){
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(let j=i;j<Math.min(i+900,data.length);j+=10)for(let k=0;k<3;k++){
   lo[k]=Math.min(lo[k],data[j+k]);hi[k]=Math.max(hi[k],data[j+k])
  }
  if(hi[0]-lo[0]>4||hi[2]-lo[2]>4){
   for(let j=i;j<Math.min(i+900,data.length);j+=10)bounds.push(data[j],data[j+1]-center,data[j+2])
  }else for(let j=0;j<8;j++)bounds.push(j&1?hi[0]:lo[0],(j&2?hi[1]:lo[1])-center,j&4?hi[2]:lo[2])
 }
 function fit(angle,elev){
  const sa=Math.sin(angle),ca=Math.cos(angle),se=Math.sin(elev),ce=Math.cos(elev);
  const xScale=2.35*canvas.clientHeight/Math.max(1,canvas.clientWidth)/.91;
  let d=0;
  for(let i=0;i<bounds.length;i+=3){
   const x=bounds[i],y=bounds[i+1],z=bounds[i+2],radial=x*sa+z*ca;
   const near=drawing?0:radial*ce+y*se;
   d=Math.max(d,near+Math.max(Math.abs(x*ca-z*sa)*xScale,Math.abs(y*ce-radial*se)*2.65));
  }
  return d
 }
 return {fit,
 draw(angle,elev,distance){
  const ratio=Math.min(1.7,window.devicePixelRatio),w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);
  if(!w||!h)return;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const a=Math.sin(angle),b=Math.cos(angle),u=Math.sin(elev),v=Math.cos(elev);
  g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  g.uniform3f(loc.eye,a*v*distance,center+u*distance,b*v*distance);
  g.uniform3f(loc.right,b,0,-a);g.uniform3f(loc.up,-u*a,v,-u*b);g.uniform3f(loc.forward,-v*a,-u,-v*b);
  g.uniform1f(span,distance);
  g.uniform1f(loc.aspect,w/h);g.drawArrays(g.TRIANGLES,0,count);

 },
 dispose(){if(lines)g.deleteBuffer(lines);g.deleteBuffer(buffer);g.deleteFramebuffer(fb);g.deleteTexture(map);g.deleteProgram(prog)}
 }
}
