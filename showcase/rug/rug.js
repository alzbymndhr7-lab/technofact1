'use strict';
const cv=document.getElementById('c'),gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true});
const NX=60,NY=40,N=NX*NY,SUB=6;
const p=new Float32Array(N*3),q=new Float32Array(N*3),w=new Float32Array(N).fill(1);
let S=14,VW=innerWidth,VH=innerHeight,size=new URLSearchParams(location.search).get('size')||'m';
let awake=true,calm=0,idle=0,grab=null,mx=0,my=0;
const id=(i,j)=>j*NX+i;
// springs: a,b,rest multiplier,stiffness
const A=[],B=[],L=[],K=[];
const link=(a,b,l,k)=>{A.push(a);B.push(b);L.push(l);K.push(k);};
for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){
  if(i+1<NX)link(id(i,j),id(i+1,j),1,1);if(j+1<NY)link(id(i,j),id(i,j+1),1,1);
  if(i+1<NX&&j+1<NY){link(id(i,j),id(i+1,j+1),Math.SQRT2,.35);link(id(i+1,j),id(i,j+1),Math.SQRT2,.35);}
  if(i+2<NX)link(id(i,j),id(i+2,j),2,.12);if(j+2<NY)link(id(i,j),id(i,j+2),2,.12);}
const a_=Int32Array.from(A),b_=Int32Array.from(B),l_=Float32Array.from(L),k_=Float32Array.from(K),M=a_.length;

function spacing(){const f={s:.42,m:.58,l:.76}[size]||.58;return Math.min(VH*f*1.5,VW*.8)/(NX-1);}
function lay(wrinkled){
  S=spacing();const cx=VW*.5,cy=VH*.5,r=wrinkled?-.07:0,c=Math.cos(r),s=Math.sin(r);
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=id(i,j)*3;let x=(i-(NX-1)/2)*S,y=(j-(NY-1)/2)*S,z=0;
    if(wrinkled){const u=i/NX,v=j/NY;x*=.965;y*=.975;z=6+6*Math.sin(u*11+v*4)+5*Math.sin(v*9-u*5);}
    p[k]=q[k]=cx+x*c-y*s;p[k+1]=q[k+1]=cy+x*s+y*c;p[k+2]=q[k+2]=z;}
  wake();}
function wake(){calm=0;idle=0;if(!awake){awake=true;requestAnimationFrame(frame);}}

const HS=8192,head=new Int32Array(HS),next=new Int32Array(N);
function selfCollide(){
  const r=S*.82,r2=r*r,ic=1/r;head.fill(-1);
  const h=(x,y)=>((x*73856093)^(y*19349663))&(HS-1);
  for(let i=0;i<N;i++){const c=h(Math.floor(p[i*3]*ic),Math.floor(p[i*3+1]*ic));next[i]=head[c];head[c]=i;}
  for(let i=0;i<N;i++){const I=i*3,cx=Math.floor(p[I]*ic),cy=Math.floor(p[I+1]*ic),ix=i%NX,iy=(i/NX)|0;
    for(let gx=-1;gx<2;gx++)for(let gy=-1;gy<2;gy++)for(let j=head[h(cx+gx,cy+gy)];j>=0;j=next[j]){
      if(j<=i)continue;if(Math.abs(j%NX-ix)<2&&Math.abs(((j/NX)|0)-iy)<2)continue;
      const J=j*3;let dx=p[I]-p[J],dy=p[I+1]-p[J+1],dz=p[I+2]-p[J+2];const d2=dx*dx+dy*dy+dz*dz;
      if(d2>=r2||d2<1e-6)continue;const sw=w[i]+w[j];if(!sw)continue;
      const d=Math.sqrt(d2),f=(r-d)/d/sw*.6;dx*=f;dy*=f;dz*=f;
      p[I]+=dx*w[i];p[I+1]+=dy*w[i];p[I+2]+=dz*w[i];p[J]-=dx*w[j];p[J+1]-=dy*w[j];p[J+2]-=dz*w[j];
      // friction between layers
      const vx=(p[I]-q[I]-p[J]+q[J])*.18,vy=(p[I+1]-q[I+1]-p[J+1]+q[J+1])*.18;
      if(w[i]){p[I]-=vx;p[I+1]-=vy;}if(w[j]){p[J]+=vx;p[J+1]+=vy;}
    }}
}
function step(){
  const dt=1/60/SUB,g=-3200*dt*dt,cap=S*.45;let top=0;
  if(grab){const lim=S*.35;for(const n of grab.n){const k=n.i*3;let dx=mx+n.x-p[k],dy=my+n.y-p[k+1];const d=Math.hypot(dx,dy),f=d>lim?lim/d:1;
      q[k]=p[k];q[k+1]=p[k+1];q[k+2]=p[k+2];p[k]+=dx*f;p[k+1]+=dy*f;p[k+2]+=(grab.z-p[k+2])*.04;}}
  for(let i=0;i<N;i++){if(!w[i])continue;const k=i*3;
    let x=(p[k]-q[k])*.985,y=(p[k+1]-q[k+1])*.985,z=(p[k+2]-q[k+2])*.97+g;
    const v=Math.hypot(x,y,z);if(v>cap){const f=cap/v;x*=f;y*=f;z*=f;}
    q[k]=p[k];q[k+1]=p[k+1];q[k+2]=p[k+2];p[k]+=x;p[k+1]+=y;p[k+2]+=z;}
  for(let it=0;it<3;it++)for(let m=0;m<M;m++){
    const i=a_[m],j=b_[m],sw=w[i]+w[j];if(!sw)continue;const I=i*3,J=j*3,dx=p[J]-p[I],dy=p[J+1]-p[I+1],dz=p[J+2]-p[I+2];
    const d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,f=(d-l_[m]*S)/d/sw*k_[m];
    p[I]+=dx*f*w[i];p[I+1]+=dy*f*w[i];p[I+2]+=dz*f*w[i];p[J]-=dx*f*w[j];p[J+1]-=dy*f*w[j];p[J+2]-=dz*f*w[j];}
  for(let i=0;i<N;i++){const k=i*3;if(p[k+2]<=0){p[k+2]=0;
      if(w[i]){const dx=p[k]-q[k],dy=p[k+1]-q[k+1],d=Math.hypot(dx,dy),mu=.055;if(d<mu){p[k]=q[k];p[k+1]=q[k+1];}else{const f=mu/d;p[k]-=dx*f;p[k+1]-=dy*f;}}}
    const v=Math.abs(p[k]-q[k])+Math.abs(p[k+1]-q[k+1])+Math.abs(p[k+2]-q[k+2]);if(v>top)top=v;}
  return top;
}
function tick(){let t=0;for(let s=0;s<SUB;s++){t=step();if(s%2)selfCollide();}
  if(grab)return;idle++;calm=t<.06?calm+1:0;}

// ---- picking
const RX=NX*2-1,RY=NY*2-1,RN=RX*RY,pos=new Float32Array(RN*3),nor=new Float32Array(RN*3);
function pick(x,y){let best=-1e9,hit=-1;
  for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){const a=id(i,j),t=[a,a+1,a+NX,a+1,a+NX+1,a+NX];
    for(let k=0;k<6;k+=3){const A=t[k]*3,B=t[k+1]*3,C=t[k+2]*3,x1=p[B]-p[A],y1=p[B+1]-p[A+1],x2=p[C]-p[A],y2=p[C+1]-p[A+1],D=x1*y2-x2*y1;
      if(Math.abs(D)<1e-4)continue;const u=((x-p[A])*y2-x2*(y-p[A+1]))/D,v=(x1*(y-p[A+1])-(x-p[A])*y1)/D;
      if(u<0||v<0||u+v>1)continue;const z=p[A+2]+u*(p[B+2]-p[A+2])+v*(p[C+2]-p[A+2]);
      if(z>best){best=z;hit=u>.5?t[k+1]:v>.5?t[k+2]:t[k];}}}
  return hit;}
addEventListener('pointerdown',e=>{if(e.button)return;const h=pick(e.clientX,e.clientY);if(h<0)return;
  mx=e.clientX;my=e.clientY;const hi=h%NX,hj=(h/NX)|0,n=[];
  for(let j=hj-1;j<=hj+1;j++)for(let i=hi-1;i<=hi+1;i++)if(i>=0&&j>=0&&i<NX&&j<NY){const m=id(i,j);w[m]=0;n.push({i:m,x:p[m*3]-mx,y:p[m*3+1]-my});}
  grab={n,z:Math.min(p[h*3+2]+S*3.5,S*9)};try{cv.setPointerCapture(e.pointerId);}catch{}cv.style.cursor='grabbing';wake();});
addEventListener('pointermove',e=>{if(grab){mx=e.clientX;my=e.clientY;}});
function drop(){if(!grab)return;for(const n of grab.n){w[n.i]=1;for(let c=0;c<3;c++)q[n.i*3+c]=p[n.i*3+c];}grab=null;cv.style.cursor='grab';wake();}
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);addEventListener('blur',drop);
addEventListener('contextmenu',e=>{e.preventDefault();if(window.desk&&pick(e.clientX,e.clientY)>=0)desk.menu();});
if(window.desk){desk.on('cursor',([x,y])=>desk.hit(!!grab||pick(x,y)>=0));
  desk.on('flat',()=>lay(false));desk.on('size',s=>{size=s;lay(true);});}

// ---- drawing
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp sampler2D;'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o;};
const prog=(v,f)=>{const o=gl.createProgram();gl.attachShader(o,sh(gl.VERTEX_SHADER,v));gl.attachShader(o,sh(gl.FRAGMENT_SHADER,f));
  ['P','Nn','T'].forEach((n,i)=>gl.bindAttribLocation(o,i,n));gl.linkProgram(o);const u={};
  for(let i=0;i<gl.getProgramParameter(o,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(o,i).name;u[n]=gl.getUniformLocation(o,n);}return{o,u};};
const ZM='300.';
// light falls from the upper left: height shifts the shadow down-right
const LIT=`const vec2 LD=vec2(.42,.62);uniform sampler2D D;uniform vec2 V;
float occ(vec2 xy,float z,float rad,float bias){vec2 c=xy+z*LD;float s=0.;float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)*6.283;
 for(int i=0;i<20;i++){float r=sqrt((float(i)+.5)/20.)*rad,t=float(i)*2.39996+a;vec2 u=(c+r*vec2(cos(t),sin(t)))/V;float h=(1.-texture(D,vec2(u.x,1.-u.y)).r)*${ZM};s+=smoothstep(bias,bias+5.,h-z);}return s/20.;}`;
const pShadow=prog(`in vec3 P;uniform vec2 V;void main(){vec2 c=P.xy+(P.z+5.)*vec2(.42,.62);gl_Position=vec4(c.x/V.x*2.-1.,1.-c.y/V.y*2.,1.-2.*(P.z+5.)/${ZM},1);}`,`out vec4 o;void main(){o=vec4(1);}`);
const pFloor=prog(`in vec3 P;void main(){vec2 c=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(c*2.-1.,.9999,1);}`,
 LIT+`uniform float R;out vec4 o;void main(){vec2 xy=vec2(gl_FragCoord.x,V.y*R-gl_FragCoord.y)/R;float a=occ(xy,0.,9.,0.)*.34+occ(xy,0.,26.,0.)*.16;o=vec4(vec3(.02,.012,.01)*a,a);}`);
const pRug=prog(`in vec3 P;in vec3 Nn;in vec2 T;uniform vec2 V;out vec3 n,w;out vec2 t;void main(){n=Nn;w=P;t=T;gl_Position=vec4(P.x/V.x*2.-1.,1.-P.y/V.y*2.,1.-2.*(P.z+5.)/${ZM},1);}`,
 LIT+`in vec3 n,w;in vec2 t;uniform sampler2D M;out vec4 o;void main(){vec3 N=n/max(length(n),1e-6);bool back=N.z<0.;if(back)N=-N;
 vec3 c=texture(M,t).rgb;c*=c;
 if(back){float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l),.45)*.6+vec3(.10,.07,.045);c*=.88+.12*sin(t.y*1500.);}
 vec3 Ld=normalize(vec3(-.42,-.62,1.));float df=max(dot(N,Ld),0.)/Ld.z;float sd=occ(w.xy,w.z+5.,7.,3.5);
 float slope=clamp(1.-N.z,0.,1.);c*=.30+.72*pow(df,1.5)*(1.-.62*sd);c*=1.-.25*slope;c+=vec3(.05,.03,.025)*pow(slope,1.5)*df;
 o=vec4(sqrt(clamp(c*1.06,0.,1.)),1);}`);
const buf=(d,t,u)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,u);return b;};
const vao=gl.createVertexArray();gl.bindVertexArray(vao);
const bP=buf(pos,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
const bN=buf(nor,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);
const uv=new Float32Array(RN*2),ix=[];
for(let j=0;j<RY;j++)for(let i=0;i<RX;i++){uv[(j*RX+i)*2]=i/(RX-1);uv[(j*RX+i)*2+1]=j/(RY-1);if(i<RX-1&&j<RY-1){const a=j*RX+i;ix.push(a,a+1,a+RX,a+1,a+RX+1,a+RX);}}
buf(uv,gl.ARRAY_BUFFER,gl.STATIC_DRAW);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.FLOAT,false,0,0);
buf(new Uint16Array(ix),gl.ELEMENT_ARRAY_BUFFER,gl.STATIC_DRAW);
const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,drawRug());gl.generateMipmap(gl.TEXTURE_2D);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);
const SM=1536,dep=gl.createTexture(),fb=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,dep);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);
for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,dep,0);gl.drawBuffers([gl.NONE]);

function mesh(){ // smooth 2x subdivision of the cloth
  const at=(i,j,c)=>p[(Math.min(NY-1,Math.max(0,j))*NX+Math.min(NX-1,Math.max(0,i)))*3+c];
  for(let j=0;j<NY;j++)for(let i=0;i<RX;i++){const o=(j*2*RX+i)*3,h=i>>1;for(let c=0;c<3;c++)
    pos[o+c]=i&1?((h&&h+2<NX)?(9*(at(h,j,c)+at(h+1,j,c))-at(h-1,j,c)-at(h+2,j,c))/16:(at(h,j,c)+at(h+1,j,c))/2):at(h,j,c);}
  for(let j=1;j<RY;j+=2)for(let i=0;i<RX;i++){const r=RX*3,o=j*r+i*3,far=j>1&&j<RY-2;for(let c=0;c<3;c++)
    pos[o+c]=far?(9*(pos[o-r+c]+pos[o+r+c])-pos[o-3*r+c]-pos[o+3*r+c])/16:(pos[o-r+c]+pos[o+r+c])/2;}
  for(let j=0;j<RY;j++)for(let i=0;i<RX;i++){const o=(j*RX+i)*3,l=i?o-3:o,r=i<RX-1?o+3:o,u=j?o-RX*3:o,d=j<RY-1?o+RX*3:o;
    const ax=pos[r]-pos[l],ay=pos[r+1]-pos[l+1],az=pos[r+2]-pos[l+2],bx=pos[d]-pos[u],by=pos[d+1]-pos[u+1],bz=pos[d+2]-pos[u+2];
    nor[o]=ay*bz-az*by;nor[o+1]=az*bx-ax*bz;nor[o+2]=ax*by-ay*bx;}
}
function draw(){
  mesh();gl.bindBuffer(gl.ARRAY_BUFFER,bP);gl.bufferSubData(gl.ARRAY_BUFFER,0,pos);gl.bindBuffer(gl.ARRAY_BUFFER,bN);gl.bufferSubData(gl.ARRAY_BUFFER,0,nor);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);
  gl.useProgram(pShadow.o);gl.uniform2f(pShadow.u.V,VW,VH);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.bindTexture(gl.TEXTURE_2D,dep);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.useProgram(pFloor.o);gl.uniform1i(pFloor.u.D,0);gl.uniform2f(pFloor.u.V,VW,VH);gl.uniform1f(pFloor.u.R,cv.height/VH);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.useProgram(pRug.o);gl.uniform1i(pRug.u.D,0);gl.uniform1i(pRug.u.M,1);gl.uniform2f(pRug.u.V,VW,VH);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);
}
function store(){try{localStorage.rug=JSON.stringify({size,VW,VH,p:Array.from(p,v=>+v.toFixed(1))});}catch{}}
let lt=0,acc=0;
function frame(t){
  acc+=Math.min(50,t-lt);lt=t;let n=0;while(acc>=16.6&&n<2){tick();acc-=16.6;n++;}if(n===2)acc=0;
  draw();
  if(!grab&&(calm>25||idle>420)){awake=false;q.set(p);store();return;}
  requestAnimationFrame(frame);
}
function resize(){VW=innerWidth;VH=innerHeight;const d=devicePixelRatio||1;cv.width=Math.round(VW*d);cv.height=Math.round(VH*d);}
addEventListener('resize',()=>{const same=VW===innerWidth&&VH===innerHeight;resize();if(!same)lay(true);else draw();});
cv.addEventListener('webglcontextlost',()=>setTimeout(()=>location.reload(),500));
cv.style.cursor='grab';resize();
try{const o=JSON.parse(localStorage.rug);if(o.size===size&&o.VW===VW&&o.VH===VH&&o.p.length===N*3&&o.p.every(Number.isFinite)){S=spacing();p.set(o.p);q.set(p);}else lay(true);}catch{lay(true);}
requestAnimationFrame(t=>{lt=t;frame(t);});
