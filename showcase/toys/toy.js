'use strict';
// Shared runtime: pointer input, sleeping frame loop, tilt, buttons.
const Toys={list:{},add(n,o){this.list[n]=o;}};
Toys.run=function(name,opt){
  const def=Toys.list[name],off=[],root=document.createElement('div');root.className='toy';document.body.prepend(root);
  let dead=false,raf=0,tm=0,last=0,cap=.05,cb=null,run=false;
  const c={desk:!!opt.desk,bg:opt.bg||null,W:innerWidth,H:innerHeight,dpr:Math.min(devicePixelRatio||1,opt.desk?2:1.75),pad:opt.pad||{top:0,bottom:0},root,tilt:{x:0,y:1,on:false},touch:matchMedia('(pointer:coarse)').matches,
    on(t,e,f,o){t.addEventListener(e,f,o);off.push(()=>t.removeEventListener(e,f,o));},
    canvas(w,h){const k=document.createElement('canvas');if(w===undefined){k.width=Math.round(c.W*c.dpr);k.height=Math.round(c.H*c.dpr);k.style.cssText='position:absolute;inset:0;width:100%;height:100%';}else{k.width=w;k.height=h;}return k;},
    show(k){root.append(k);return k;},
    frame(f){cb=f;c.wake();},
    wake(){if(dead||!cb)return;clearTimeout(tm);if(!run){run=true;last=performance.now();raf=requestAnimationFrame(loop);}},
    button(label,f){opt.button&&opt.button(label,f);},
    used(){opt.used&&opt.used();}};
  function loop(t){run=false;if(dead)return;const dt=Math.min(cap,Math.max(.001,(t-last)/1000));last=t;cap=.05;const r=cb(dt,t/1000);
    if(r===false)return;if(typeof r==='number'){tm=setTimeout(()=>{if(dead||run)return;run=true;cap=.18;raf=requestAnimationFrame(loop);},r);return;}run=true;raf=requestAnimationFrame(loop);}
  const P=new Set();c.pointers=P;
  const pt=(f)=>e=>{f&&f(e.clientX,e.clientY,e);};
  c.pointer=(d,m,u)=>{
    c.on(root,'pointerdown',e=>{if(e.button)return;P.add(e.pointerId);try{root.setPointerCapture(e.pointerId);}catch{}c.used();pt(d)(e);c.wake();});
    c.on(root,'pointermove',e=>{m&&m(e.clientX,e.clientY,P.has(e.pointerId),e);if(P.has(e.pointerId))c.wake();});
    const up=e=>{if(P.delete(e.pointerId)){u&&u(e.clientX,e.clientY,e);c.wake();}};c.on(root,'pointerup',up);c.on(root,'pointercancel',up);};
  if(def.tilt&&!c.desk&&c.touch){
    const O=e=>{if(e.beta==null)return;const a=((screen.orientation&&screen.orientation.angle)||0)*Math.PI/180,x=Math.sin(e.gamma*Math.PI/180),y=Math.sin(e.beta*Math.PI/180);
      c.tilt.x=x*Math.cos(a)+y*Math.sin(a);c.tilt.y=y*Math.cos(a)-x*Math.sin(a);c.tilt.on=true;inst&&inst.tilted&&inst.tilted();};
    const M=e=>{const g=e.acceleration;if(g&&Math.hypot(g.x||0,g.y||0,g.z||0)>17&&inst&&inst.shake)inst.shake();};
    const go=()=>{c.on(window,'deviceorientation',O);c.on(window,'devicemotion',M);};
    const D=window.DeviceOrientationEvent,DM=window.DeviceMotionEvent;
    if(D&&D.requestPermission){let asked=0;c.on(root,'click',()=>{if(asked++)return;Promise.all([D.requestPermission(),DM&&DM.requestPermission?DM.requestPermission():1]).then(r=>{if(r[0]==='granted')go();}).catch(()=>{});});}else go();}
  let inst=null;inst=def.start(c)||{};
  inst.stop=()=>{dead=true;cancelAnimationFrame(raf);clearTimeout(tm);off.forEach(f=>f());inst.end&&inst.end();root.querySelectorAll('canvas').forEach(k=>{const g=k._gl;if(g){const x=g.getExtension('WEBGL_lose_context');x&&x.loseContext();}});root.remove();};
  inst.wake=c.wake;return inst;};
// Full-screen fragment shader helper. fragment code gets p = CSS pixels from the top left.
Toys.shader=function(c,k,code){
  const gl=k._gl=k.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl)throw Error('WebGL2');
  const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp sampler2D;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o;};
  const o=gl.createProgram();gl.attachShader(o,mk(gl.VERTEX_SHADER,'void main(){gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0,1);}'));
  gl.attachShader(o,mk(gl.FRAGMENT_SHADER,`uniform vec2 R;uniform float K;out vec4 o;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.5+noise(p*2.1+7.)*.27+noise(p*4.3+3.)*.15+noise(p*8.7)*.08;}
`+code));gl.linkProgram(o);if(!gl.getProgramParameter(o,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(o));
  gl.useProgram(o);const U={};const u=n=>U[n]||(U[n]=gl.getUniformLocation(o,n));gl.bindVertexArray(gl.createVertexArray());
  gl.uniform2f(u('R'),c.W,c.H);gl.uniform1f(u('K'),k.height/c.H);
  const tex=[];return{gl,u,
    f(n,...v){gl['uniform'+v.length+'f'](u(n),...v);},fv(n,v){gl.uniform1fv(u(n),v);},
    tex(n,src,o2={}){let i=tex.findIndex(t=>t.n===n),t=tex[i];if(!t){i=tex.length;t={n,t:gl.createTexture()};tex.push(t);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t.t);
        for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,o2.mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.uniform1i(u(n),i);}
      gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t.t);
      if(o2.w)gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,o2.w,o2.h,0,gl.RED,gl.FLOAT,src);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);if(o2.mip)gl.generateMipmap(gl.TEXTURE_2D);},
    draw(){gl.viewport(0,0,k.width,k.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);}};};
Toys.PX='vec2 p=vec2(gl_FragCoord.x,R.y*K-gl_FragCoord.y)/K;';
Toys.rand=s=>()=>(s=(s*16807)%2147483647)/2147483647;
