// Browser renderer for the geometry exported from lily_bouquet.py
const VS=`#version 300 es
layout(location=0)in vec3 o;layout(location=1)in vec3 z;layout(location=2)in vec3 n;layout(location=3)in vec4 k;
uniform mat3 R;uniform vec3 T,from;uniform vec2 V;uniform float S,F,bloom,grow,side,flap,L[27];
out vec3 col;flat out float tok,ch,len;
void main(){
 vec3 p=mix(z,o,bloom)/4000.,q=n/32000.;
 if(side!=0.){p=vec3(p.x*cos(flap)*side,abs(p.x)*sin(flap),p.z);q=vec3(-side*sin(flap),cos(flap),0.);}
 vec3 w=R*p+T,N=normalize(R*q);
 float h=fract(sin(float(gl_VertexID)*12.9898)*43758.5);
 float arrive=.22+clamp(clamp((p.y+5.2)/7.,0.,1.)*.8+(h-.5)*.06,0.,1.)*.76;
 float a=clamp(1.+(grow-arrive)/.22,0.,1.);
 bool hide=a<=0.||(a<1.&&h>.2);
 w=mix(from,w,smoothstep(0.,1.,a))+vec3(sin(h*40.),.6,0.)*sin(3.1416*a)*.5;
 vec3 view=normalize(vec3(0,0,17)-w);if(dot(N,view)<0.)N=-N;
 vec3 key=normalize(vec3(-.5,.68,.54)),rl=normalize(vec3(.8,.35,.1));
 int m=int(k.w);
 float shine[9]=float[](0.,.13,.25,.04,.12,.1,.38,.3,.2),amb[9]=float[](0.,.5,.54,.46,.38,.6,.58,.66,.62);
 float light=amb[m]+(1.1-amb[m])*max((dot(N,key)+.35)/1.35,0.)+.3*max(dot(N,rl),0.)*pow(1.-abs(dot(N,view)),2.);
 float mir=max(dot(N,normalize(key+view)),0.);
 vec3 c=k.rgb/255.*light;
 if(m==1||m==8)c*=1.+clamp(1.05-light,0.,.5)*2.*(vec3(236,128,184)/255.-1.);
 c+=shine[m]*pow(mir,24.);c=min(c*1.22,1.);
 if(m==8)c=mix(c,vec3(1),smoothstep(.9,.985,mir));
 float lum=dot(c,vec3(.3,.59,.11))*255.;
 col=mix(vec3(.59,.89,1.),c,smoothstep(0.,1.,a));
 int t=m*3+int(lum>52.)+int(lum>118.);tok=float(t);len=L[t];
 float s=F/(17.-w.z);
 vec2 g=floor((V*.5+vec2(s*w.x,-s*(w.y+1.05)))/S);
 ch=mod(g.x+5.*g.y,len);
 vec2 px=(g+.5)*S;
 gl_Position=hide?vec4(2,2,2,1):vec4(px.x/V.x*2.-1.,1.-px.y/V.y*2.,-w.z/12.,1);
 gl_PointSize=S;
}`;
const FS=`#version 300 es
precision highp float;in vec3 col;flat in float tok,ch,len;uniform sampler2D A;out vec4 f;
void main(){float ink=texture(A,(vec2(ch,tok)+gl_PointCoord)/vec2(16,27)).r;f=vec4(col*(.56+.44*ink),1);}`;
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const path=s=>{const p=Math.PI*2*s/11;return[2.3*Math.sin(p),2.15+.28*Math.sin(2*p+.6)+.1*Math.sin(5*p),1.9*Math.cos(p)]};

export async function startLily(cv){
 const gl=cv.getContext('webgl2');if(!gl)throw Error('WebGL 2 unavailable');
 const get=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u+' missing: run build.py');return r};
 const meta=await(await get('lily.json')).json(),buf=await(await get('lily.bin')).arrayBuffer();
 const prog=gl.createProgram();
 for(const[type,src]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s)}
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);
 [[3,0],[3,6],[3,12],[4,18]].forEach(([n,off],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.SHORT,false,26,off)});
 const a=document.createElement('canvas');a.width=16*32;a.height=27*32;const x=a.getContext('2d');
 x.fillStyle='#000';x.fillRect(0,0,a.width,a.height);x.fillStyle='#fff';x.font='bold 32px monospace';x.textAlign='center';x.textBaseline='middle';
 meta.t.forEach((t,row)=>[...t].forEach((c,i)=>x.fillText(c,i*32+16,row*32+16)));
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,a);
 gl.generateMipmap(gl.TEXTURE_2D);
 const U=n=>gl.getUniformLocation(prog,n);
 gl.uniform1fv(U('L'),meta.t.map(t=>t.length));
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let yaw=Math.PI/6,tilt=Math.PI/6,vel=0,drag=null,raf=0,last=0,time=0,alive=true;
 cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];vel=0;cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{if(!drag)return;const dx=(e.clientX-drag[0])*.008;yaw+=dx;vel=Math.max(-3,Math.min(3,dx*40));
  tilt=Math.max(.15,Math.min(.95,tilt+(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY]};
 cv.onpointerup=cv.onpointercancel=()=>drag=null;
 cv.onkeydown=e=>{if(e.key==='ArrowLeft')vel=-1.5;if(e.key==='ArrowRight')vel=1.5};
 const resize=()=>{const d=Math.min(devicePixelRatio,1.75);cv.width=cv.clientWidth*d;cv.height=cv.clientHeight*d;gl.viewport(0,0,cv.width,cv.height)};
 addEventListener('resize',resize);resize();
 gl.enable(gl.DEPTH_TEST);gl.clearColor(.02,.02,.02,1);
 function frame(now){
  const dt=Math.min((now-(last||now))/1000,.05);last=now;time+=dt;
  if(!drag){yaw+=vel*dt;vel+=((calm?0:.35)-vel)*Math.min(1,dt*2)}
  const c=Math.cos(yaw),s=Math.sin(yaw),C=Math.cos(tilt),S=Math.sin(tilt);
  const view=v=>[v[0],C*v[1]-S*v[2],S*v[1]+C*v[2]];
  const grow=calm?1.3:time/4,bloom=Math.max(0,Math.min(1,(grow-.52)/.6));
  const here=path(time),p1=path(time+.04),p0=path(time-.04);
  const ahead=norm([p1[0]-p0[0],(p1[1]-p0[1])*.6,p1[2]-p0[2]]),sd=norm(cross([-.15,1,.75],ahead)),up=cross(ahead,sd);
  const beat=Math.sin(30*Math.PI*2*time/11);
  const W=Math.min(cv.width,cv.height*.66);
  gl.uniform2f(U('V'),cv.width,cv.height);gl.uniform1f(U('F'),W*17/6.7);gl.uniform1f(U('S'),Math.max(4,W/120));
  gl.uniform1f(U('bloom'),bloom*(1-.025*(1+Math.sin(time*1.14))));
  gl.uniform3fv(U('from'),view(here));gl.uniform1f(U('flap'),(24+40*beat)*Math.PI/180);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const fly=[...view(sd),...view(up),...view(ahead)],[n0,n1,n2]=meta.n;
  const draw=(R,T,side,g,start,count)=>{gl.uniformMatrix3fv(U('R'),false,R);gl.uniform3fv(U('T'),T);gl.uniform1f(U('side'),side);gl.uniform1f(U('grow'),g);gl.drawArrays(gl.POINTS,start,count)};
  draw([c,S*s,-C*s, 0,C,S, s,-S*c,C*c],[0,0,0],0,grow,0,n0);
  const T=view([here[0],here[1]-.05*beat,here[2]]);
  draw(fly,T,1,2,n0,n1);draw(fly,T,-1,2,n0,n1);draw(fly,T,0,2,n0+n1,n2);
  raf=requestAnimationFrame(frame)}
 const vis=()=>{cancelAnimationFrame(raf);last=0;if(alive&&!document.hidden)raf=requestAnimationFrame(frame)};
 document.addEventListener('visibilitychange',vis);vis();
 return()=>{alive=false;cancelAnimationFrame(raf)};
}
