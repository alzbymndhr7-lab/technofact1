'use strict';
Toys.add('curtain',{title:'ستارة',tip:'اسحب أي طرف من الستارة لتفتحها أو تغلقها.',start(c){
  const {W,H}=c,V=c.canvas(),M=18,half=W/2+6,min=c.desk?-70:Math.max(26,W*.055),FOLD=Math.max(5,Math.round(W/150)),top=c.pad.top;
  if(!c.desk){const k=c.show(c.canvas()),g=k.getContext('2d');g.scale(c.dpr,c.dpr);const fy=H*.76;
    g.fillStyle='#1a1216';g.fillRect(0,0,W,H);g.fillStyle='#241a1f';for(let x=0;x<W;x+=64)g.fillRect(x,0,2,fy);
    g.fillStyle='#6b4327';g.fillRect(0,fy,W,H-fy);g.strokeStyle='#4a2c18';g.lineWidth=2;for(let i=-14;i<=14;i++){g.beginPath();g.moveTo(W/2+i*W*.045,fy);g.lineTo(W/2+i*W*.13,H);g.stroke();}
    const cx=W/2,rx=Math.min(W*.3,250),ry=rx*.2,ly=fy+(H-fy)*.3;g.globalCompositeOperation='screen';let q=g.createLinearGradient(0,0,0,ly);q.addColorStop(0,'#fff0c81a');q.addColorStop(1,'#fff0c84d');g.fillStyle=q;g.beginPath();g.moveTo(cx-24,-10);g.lineTo(cx+24,-10);g.lineTo(cx+rx,ly);g.lineTo(cx-rx,ly);g.fill();
    g.fillStyle='#ffe6b066';g.beginPath();g.ellipse(cx,ly,rx,ry,0,0,7);g.fill();g.globalCompositeOperation='source-over';
    if(window.Cat){g.save();g.translate(cx+4,ly+6);const s=Math.min(2.1,W/300);g.scale(s,s);g.fillStyle='#0006';g.beginPath();g.ellipse(0,0,46,6,0,0,7);g.fill();Cat.draw(g,Object.assign({},Cat.pose.sit),{look:[.1,0],t:0,coat:'black'});g.restore();}}
  c.show(V);
  const S=Toys.shader(c,V,`uniform float L[${M}],E[${M}];uniform float folds,half0,t,val,vt,sw,desk;
float at(float a[${M}],float v){float f=clamp(v,0.,.9999)*${M-1}.;int i=int(f);float k=f-float(i);k=k*k*(3.-2.*k)*.5+k*.5;return mix(a[i],a[i+1],k);}
const vec3 GOLD=vec3(.82,.60,.24);
vec4 panel(float x,float y,float l){ // x from the outer edge, l = leading edge
 float v=y/R.y;float ws=max(l+70.,1.),u=(x+70.)/ws;if(x>l)return vec4(0.,0.,0.,smoothstep(46.,0.,x-l)*.42);
 float full=half0+70.,cp=1.-ws/full;float ph=u*folds*6.2832+.55*sin(v*3.1+u*9.)+.35*sin(v*7.+u*23.)*(.3+v)+sw*sin(v*4.-t*3.);
 float s=sin(ph)+.28*sin(ph*2.+1.3+u*7.),d=cos(ph)+.56*cos(ph*2.+1.3+u*7.);float amp=mix(.62,1.9,cp);
 vec3 n=normalize(vec3(-d*amp,.05*sin(ph+v*9.),1.));vec3 Lt=normalize(vec3(-.35,-.45,.85));
 float df=max(dot(n,Lt),0.),occ=smoothstep(-1.25,.7,s);float rim=pow(1.-n.z,1.6);
 float nap=.93+.07*noise(vec2(x*.9,y*.16))+.05*(hash(floor(gl_FragCoord.xy))-.5);
 vec3 c=vec3(.50,.035,.06)*(.16+.95*df)*mix(.34,1.,occ)*nap+vec3(.62,.14,.13)*rim*occ*.42;
 c*=1.-.32*v*v;float hem=R.y-5.+s*3.5+desk*11.;float fr=44.;
 float ld=l-x;if(ld<15.){float r=1.-abs(ld-7.5)/7.5;c=GOLD*(.35+.75*sqrt(max(r,0.)))*(.72+.28*step(.5,fract((y+ld*1.2)/9.)));}
 if(y>hem)return vec4(0);
 if(y>hem-fr){float th=.55+.45*abs(sin(ph*7.));float k=(y-hem+fr)/fr;c=GOLD*mix(.35,1.,occ)*th*(.55+.6*df);if(k<.2)c=GOLD*mix(.4,1.1,occ)*(.75+.25*sin(k*60.));}
 return vec4(c,1);}
void main(){${Toys.PX}float y=p.y;float v=y/R.y;
 vec4 a=panel(p.x,y,at(L,v)),b=panel(R.x-p.x,y,at(E,v));
 vec4 q=b.a>=1.?b:vec4(b.rgb*b.a,b.a);if(a.a>=1.)q=vec4(a.rgb*(b.a<1.?1.:1.),1);else q=vec4(q.rgb*(1.-a.a),q.a+(1.-q.a)*a.a);
 float vy=y-vt+val*170.;float sc=max(3.,floor(R.x/210.+.5)),fx=fract(p.x/R.x*sc)*2.-1.,hh=66.+44.*(1.-fx*fx);
 if(vy<hh+14.&&vy>-400.){float k=clamp(vy/hh,0.,1.);if(vy<hh){float w=sin(k*15.*(1.+.15*fx*fx)-fx*fx*4.);vec3 c=vec3(.44,.03,.055)*(.5+.42*w*k+.35*(1.-fx*fx))*(.95+.05*hash(floor(gl_FragCoord.xy)));
   if(vy>hh-13.)c=GOLD*(.55+.45*abs(sin(p.x*.9)));if(vy<11.)c=GOLD*(.5+.5*sin(clamp(vy/11.,0.,1.)*3.14));q=vec4(c,1);}
  else{float sa=.4*(1.-(vy-hh)/14.);q=vec4(q.rgb*(1.-sa),q.a+(1.-q.a)*sa);}}
 o=q;}`);
  S.f('folds',FOLD);S.f('half0',half);S.f('desk',c.desk?1:0);S.f('vt',top);
  const mk=x=>({x:new Float32Array(M).fill(x),v:new Float32Array(M),hv:0,go:null,g:null});
  const A=[mk(half),mk(half)],open=()=>A[0].x[0]<half*.5&&A[1].x[0]<half*.5;
  let calm=0,told='';
  const toggle=o=>{const to=(o===undefined?!open():o)?min:half;A.forEach(a=>{a.go=to;a.g=null;});calm=0;c.wake();};
  const lead=(a,y)=>{const f=Math.max(0,Math.min(.9999,y/H))*(M-1),i=f|0;return a.x[i]+(a.x[i+1]-a.x[i])*(f-i);};
  const loc=(k,x)=>k?W-x:x,G=new Map();
  const find=(x,y)=>{for(const k of [0,1]){const l=lead(A[k],y);if(loc(k,x)<=l+(c.desk?0:34))return k;}return -1;};
  c.pointer((x,y,e)=>{const k=find(x,y);if(k<0)return;const a=A[k],q=loc(k,x),i=Math.max(1,Math.min(M-1,Math.round(y/H*(M-1))));a.go=null;const u=Math.max(.35,Math.min(1,(q+70)/(lead(a,y)+70)));a.g={i,u,q,t:performance.now()};a.last=q;G.set(e.pointerId,k);calm=0;},
    (x,y,d,e)=>{const k=G.get(e.pointerId);if(k===undefined||!A[k].g)return;const q=loc(k,x);A[k].g.q=q;calm=0;},
    (x,y,e)=>{const k=G.get(e.pointerId);G.delete(e.pointerId);if(k===undefined)return;const a=A[k];a.g=null;if(Math.abs(a.hv)>260)a.go=a.hv>0?half:min;else if(c.desk){a.go=a.x[0]<half*.45?min:a.x[0]>half*.85?half:null;}});
  c.on(c.root,'dblclick',()=>toggle());
  c.button('افتح / أغلق',()=>toggle());if(!c.desk)setTimeout(()=>{if(!G.size)A.forEach(a=>{a.go=half*(W>700?.78:.5);});c.wake();},700);
  let sw=0;
  c.frame((dt,t)=>{let e=0;const n=4,s=dt/n;for(const a of A)for(let q=0;q<n;q++){
      const x=a.x,v=a.v;let f=0;if(a.go!==null){f=(a.go-x[0])*15-a.hv*5.6;if(Math.abs(a.go-x[0])<.4&&Math.abs(a.hv)<3){x[0]=a.go;a.hv=0;a.go=null;f=0;}}
      else{const p=(x[1]-x[0])*(a.g?620:14);f=Math.abs(p)>90?p-Math.sign(p)*90-a.hv*13:-a.hv*9;}
      a.hv+=f*s;x[0]+=a.hv*s;if(x[0]>half){x[0]=half;a.hv=0;}if(x[0]<min){x[0]=min;a.hv=0;}
      for(let i=1;i<M;i++){const up=x[i-1]-x[i],dn=i<M-1?x[i+1]-x[i]:0;v[i]+=((up*(i<3?820:560)+dn*430)-v[i]*(2.1+i*.05))*s;}
      if(a.g){const T=(a.g.q+70)/a.g.u-70,i=a.g.i;v[i]=(Math.min(half+30,Math.max(min-40,T))-x[i])*16;}
      for(let i=1;i<M;i++){x[i]+=v[i]*s;if(x[i]>half+22){x[i]=half+22;v[i]*=-.2;}e=Math.max(e,Math.abs(v[i]));}}
    sw+=(Math.min(.5,e*.0011)-sw)*Math.min(1,dt*3);const cl=(A[0].x[0]+A[1].x[0]-2*min)/(2*(half-min));
    S.fv('L',A[0].x);S.fv('E',A[1].x);S.f('t',t%1000);S.f('sw',sw);S.f('val',c.desk?Math.max(0,1-cl*3):0);S.draw();
    const st=cl>.06?'closed':cl<.01&&e<12?'open':told;if(st!==told){told=st;window.desk&&desk.state(st);}
    calm=e<1.2&&sw<.01&&A.every(a=>a.go===null&&!a.g)?calm+1:0;if(calm>10)return false;});
  if(c.desk){A.forEach(a=>{a.x.fill(min);a.go=half;});}
  return{hit(x,y){return find(x,y)>=0||(c.desk&&A[0].x[0]>half*.4&&y<110);},cmd(k){toggle(k==='open'?true:k==='close'?false:undefined);},_A:A};
}});
