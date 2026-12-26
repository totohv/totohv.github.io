/* Viajes: el avión cruza el mapa del mundo y aterriza en la ciudad real, en 3D (calles, agua, edificios y relieve verdaderos).
   LUG: nombre -> lon, lat, archivo en m/, y la cámara: centro que mira, distancia (m), rumbo (grados), inclinación (grados sobre el piso) */
const LUG={
  'Nueva York':{p:[-74,40.71],m:'ny',f:[-74.0035,40.7095],d:2150,a:293,i:27,q:'taxi'},
  'Londres':{p:[-.08,51.507],m:'londres',f:[-.0835,51.5075],d:1900,a:262,i:32},
  'Ámsterdam':{p:[4.89,52.37],m:'amsterdam',f:[4.8925,52.3715],d:1700,a:205,i:42},
  'Bariloche':{p:[-71.31,-41.13],m:'bariloche',f:[-71.43,-41.09],d:17000,a:250,i:24},
  'Salta':{p:[-65.41,-24.79],m:'salta',f:[-65.4,-24.788],d:7800,a:78,i:21},
  'Buenos Aires':{p:[-58.38,-34.6],m:'bsas',f:[-58.3816,-34.6037],d:900,a:25,i:27,v:2.4},
  'La Plata':{p:[-57.95,-34.92],m:'laplata',f:[-57.9552,-34.9222],d:1050,a:215,i:30,v:3.2}};
const CIU3={},CARGAC={};
function CIU(n,j){CIU3[n]=j}
function traer(n){return CARGAC[n]||=new Promise((ok,no)=>{const s=document.createElement('script');s.src=`m/${n}.js`;s.onload=()=>{s.remove();ok(CIU3[n])};s.onerror=()=>{delete CARGAC[n];no()};document.head.append(s)})}

/* ---------- la ciudad en 3D ---------- */
const FONDO=[.812,.878,.918];
const C3=(()=>{let gl,cv,U,Uc,listas={},P,Pc,bufC;
  const V=`#version 300 es
  layout(location=0) in vec4 p;layout(location=1) in vec4 c;uniform mat4 M;uniform float e,g;uniform vec3 f;out vec4 k;out vec3 w;
  void main(){float z=p.w;if(c.a<.7){float r=clamp(g*2.2-length(p.xy*e-f.xy)*f.z,0.,1.);r=1.-pow(1.-r,3.);z*=r;}w=vec3(p.xy*e,z*e);k=c;gl_Position=M*vec4(w,1.);}`;
  const F=`#version 300 es
  precision highp float;in vec4 k;in vec3 w;out vec4 o;uniform vec3 f,n;uniform float s;uniform vec2 R;
  void main(){vec3 c=k.rgb;if(s>0.){o=vec4(.06,.13,.2,s*(1.-smoothstep(.45,.9,length(w.xy-f.xy)*f.z)));return;}
   if(k.a<.4){float v=w.z/3.6,d=fwidth(v);c*=1.-.2*smoothstep(.3,.5,abs(fract(v)-.5))*(1.-smoothstep(.2,.7,d));c*=mix(.8,1.,clamp(w.z/28.,0.,1.));}
   vec2 q=abs(w.xy)/R;float b=max(smoothstep(.6,1.,length(w.xy-f.xy)*f.z),smoothstep(.88,.99,max(q.x,q.y)));o=vec4(mix(c,n,b),1);}`;
  const VC=`#version 300 es
  layout(location=0) in vec4 p;uniform mat4 M;uniform float h;out float k;void main(){gl_Position=M*vec4(p.xyz,1.);k=p.w;gl_PointSize=clamp(h/gl_Position.w,1.5,9.);}`;
  const FC=`#version 300 es
  precision mediump float;in float k;out vec4 o;void main(){o=vec4(k>1.5?vec3(1.,.74,.05):k>.5?vec3(.97):vec3(.72,.14,.1),1);}`;
  function empezar(){cv=document.createElement('canvas');gl=cv.getContext('webgl2',{antialias:true,alpha:false,stencil:true,powerPreference:'high-performance'});if(!gl)return false;
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;listas={}});
    const pr=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);return p};
    P=pr(V,F);Pc=pr(VC,FC);U={};for(const n of['M','e','g','f','n','s','R'])U[n]=gl.getUniformLocation(P,n);Uc={M:gl.getUniformLocation(Pc,'M'),h:gl.getUniformLocation(Pc,'h')};bufC=gl.createBuffer();return true}
  const puntos=a=>{const o=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push(x,y)}return o};
  class Malla{ // vértices: x,y,(libre),z en enteros de 16 bits y color
    constructor(e){this.e=e;this.cap=1<<16;this.n=0;this.a=new ArrayBuffer(this.cap*12);this.i=new Int16Array(this.a);this.b=new Uint8Array(this.a)}
    v(x,y,z,c,k){if(this.n===this.cap){this.cap*=2;const a=new ArrayBuffer(this.cap*12);new Uint8Array(a).set(this.b);this.a=a;this.i=new Int16Array(a);this.b=new Uint8Array(a)}
      const j=this.n*6,q=this.n*12+8,e=this.e;this.i[j]=x/e;this.i[j+1]=y/e;this.i[j+3]=z/e;this.b[q]=c[0];this.b[q+1]=c[1];this.b[q+2]=c[2];this.b[q+3]=k;this.n++}
    sube(){const o={n:this.n,va:gl.createVertexArray(),e:this.e};gl.bindVertexArray(o.va);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(this.a,0,this.n*12),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.SHORT,false,12,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,true,12,8);gl.bindVertexArray(null);this.a=this.i=this.b=null;return o}}
  const LZ=[-.55,-.62],por=(c,k)=>c.map(v=>Math.min(255,v*k)),AGUA=[112,164,190],TIERRA=[226,224,214],VERDE=[158,186,132],CALLE=[250,249,245];
  async function construir(n){
    const J=await traer(n);if(!J||!gl)return;const respiro=()=>new Promise(r=>setTimeout(r)),R=Math.max(...J.r),e=R/31000,suelo=new Malla(e),casas=new Malla(e),som=new Malla(e),monte=!!J.t;
    // relieve
    let alto=()=>0;
    if(monte){const N=J.t[0],H=new Float32Array(N*N);let p=0;J.z.forEach((d,i)=>{p+=d;H[i]=p*4});
      alto=(x,y)=>{const u=cl((x/J.r[0]+1)/2*(N-1),0,N-1.001),v=cl((1-y/J.r[1])/2*(N-1),0,N-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*N+i;return(H[k]*(1-a)+H[k+1]*a)*(1-b)+(H[k+N]*(1-a)+H[k+N+1]*a)*b};
      const dx=2*J.r[0]/(N-1),dy=2*J.r[1]/(N-1),X=i=>-J.r[0]+i*dx,Y=j=>J.r[1]-j*dy,h=(i,j)=>H[cl(j,0,N-1)*N+cl(i,0,N-1)],nieve=n==='bariloche'?1050:2900;
      const col=(i,j)=>{const a=(h(i+1,j)-h(i-1,j))/2/dx,b=(h(i,j-1)-h(i,j+1))/2/dy,m=Math.hypot(a,b,1),l=cl(.92+.75*((a*.62+b*.45+.6)/m-.6),.42,1.22),z=h(i,j),r=az(i*7+j*13)*140;
        const c=n==='bariloche'?(z+r>nieve?[246,248,250]:z+r>nieve-260?[176,166,148]:[118,148,104]):(z+r>nieve?[205,190,170]:z+r>420?[132,150,104]:[206,198,170]);return por(c,l)};
      const C=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++)C.push(col(i,j));
      for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++)for(const[a,b]of[[0,0],[0,1],[1,0],[1,0],[0,1],[1,1]])suelo.v(X(i+a),Y(j+b),h(i+a,j+b),C[(j+b)*N+i+a],255)}
    else for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])suelo.v(a*J.r[0],b*J.r[1],0,TIERRA,255);
    const poli=(A,z,c,M=suelo,k=255)=>{const P=[],h=[];A.forEach((r,i)=>{if(i)h.push(P.length/2);for(const q of puntos(r))P.push(q)});for(const i of earcut(P,h))M.v(P[2*i],P[2*i+1],typeof z==='function'?z(P[2*i],P[2*i+1]):z,c,k)};
    for(const w of J.w){let z=0;if(monte){const q=puntos(w[0]),v=[];for(let i=0;i<q.length;i+=2)v.push(alto(q[i],q[i+1]));v.sort((a,b)=>a-b);z=v[v.length>>2]+14}poli(w,z,AGUA)}
    for(const p of J.p)poli(p,0,VERDE);await respiro();
    // calles
    const an=monte?2.3:1,autos=[];
    const tira=(w,p,zz,c)=>{const L=[];let l=0;for(let i=0;i<p.length;i+=2){const a=Math.max(0,i-2),b=Math.min(p.length-2,i+2);let dx=p[b]-p[a],dy=p[b+1]-p[a+1];const m=Math.hypot(dx,dy)||1;L.push([p[i]-dy/m*w/2,p[i+1]+dx/m*w/2,p[i]+dy/m*w/2,p[i+1]-dx/m*w/2]);if(i)l+=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1])}
      for(let i=0;i<L.length-1;i++){const[a,b,q,r]=L[i],[s,t,u,v]=L[i+1],z0=zz?zz[i]:monte?alto(p[2*i],p[2*i+1])+22:0,z1=zz?zz[i+1]:monte?alto(p[2*i+2],p[2*i+3])+22:0;suelo.v(a,b,z0,c,255);suelo.v(q,r,z0,c,255);suelo.v(s,t,z1,c,255);suelo.v(s,t,z1,c,255);suelo.v(q,r,z0,c,255);suelo.v(u,v,z1,c,255)}return l};
    J.v.sort((a,b)=>a[0]-b[0]);let k=0;
    for(const[w,d]of J.v){const p=puntos(d),l=tira(w*an,p,0,w<6?[238,236,228]:CALLE);if(w>=(monte?13:9)&&l>90)autos.push({p,l,w:w*an});if(++k%2500===0)await respiro()}
    const piso=suelo.n;
    for(const[w,d,z]of J.u){const p=puntos(d),l=tira(w*1.1,p,z.map(v=>v+(monte?20:0)),[196,186,172]);
      for(let i=0;i<p.length-2;i+=2){const a=[p[i],p[i+1],z[i/2]],b=[p[i+2],p[i+3],z[i/2+1]];for(const[q,t]of[[a,0],[a,3],[b,0],[b,0],[a,3],[b,3]])casas.v(q[0],q[1],Math.max(0,q[2]-t),[120,112,104],255)}
      if(l>60)autos.push({p,l,w,z})}
    await respiro();
    // edificios: paredes, techo y sombra en el piso
    const B=J.b.slice(0,movil()?5200:9000);k=0;
    for(const b of B){const h=b[0],p=puntos(b.slice(1)),N=p.length,z0=monte?alto(p[0],p[1]):0,al=monte?h*3+12:h;let ar=0;for(let i=0;i<N;i+=2){const j=(i+2)%N;ar+=p[i]*p[j+1]-p[j]*p[i+1]}const s=ar>0?1:-1,az0=az(p[0]*.13+p[1]*.7),tono=por([236+az0*14,228+az0*12,212+az0*16],h>110?.93:1);
      const T=h>110?[214,226,234]:tono;
      for(let i=0;i<N;i+=2){const j=(i+2)%N,x=p[i],y=p[i+1],u=p[j],v=p[j+1],m=Math.hypot(u-x,v-y)||1,nx=(v-y)/m*s,ny=-(u-x)/m*s,l=.7+.3*(nx*LZ[0]+ny*LZ[1]),c=por(T,l);
        const q=monte?255:60;casas.v(x,y,z0,c,q);casas.v(u,v,z0,c,q);casas.v(x,y,z0+al,c,q);casas.v(x,y,z0+al,c,q);casas.v(u,v,z0,c,q);casas.v(u,v,z0+al,c,q);
        if(!monte){const a=h*.62,o=h*.55;for(const[X,Y]of[[x,y],[u,v],[x+a,y+o],[x+a,y+o],[u,v],[u+a,v+o]])som.v(X,Y,0,c,255)}}
      const t=earcut(p),ct=por(tono,1.06);for(const i of t){casas.v(p[2*i],p[2*i+1],z0+al,ct,monte?255:120);if(!monte)som.v(p[2*i]+h*.62,p[2*i+1]+h*.55,0,ct,255)}
      if(++k%900===0)await respiro()}
    for(const[x,y,r,z,h]of J.a||[])for(let i=0;i<8;i++){const a=i*TAU/8,b=a+TAU/8,c=por([232,214,196],.75+.25*(Math.cos(a+.4)*LZ[0]+Math.sin(a+.4)*LZ[1]));for(const[q,w,s]of[[a,0,r],[b,0,r],[a,1,0]])casas.v(x+Math.cos(q)*s,y+Math.sin(q)*s,z+w*h,c,120)}
    if(!gl)return;autos.sort((a,b)=>b.l*b.w-a.l*a.w);const tot=autos.reduce((s,a)=>s+a.l,0),coches=[];if(!monte)for(let i=0;i<(movil()?260:420);i++){let q=az(i+3)*tot,a;for(a of autos)if((q-=a.l)<0)break;coches.push({a,s:az(i+77)*a.l,v:9+az(i+9)*9,d:az(i+5)>.5?1:-1})}
    listas[n]={suelo:suelo.sube(),casas:casas.sube(),som:monte?null:som.sube(),piso,J,monte,coches,alto,lados:J.r};delete CIU3[n];J.b=J.v=J.p=J.w=J.z=null;
  }
  const por4=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o};
  const armando={};
  return{
    pedir(n){if(!gl&&!cv&&!empezar())return;if(!gl||listas[n]||armando[n])return;armando[n]=1;construir(n).catch(()=>{}).finally(()=>delete armando[n])},
    lista:n=>!!listas[n],
    pintar(n,L,w,h,t,edad,cae,gir){ // edad: segundos desde que llegó; cae: 0 arriba, 1 en su lugar
      const q=listas[n];if(!gl||!q)return null;const d=Math.min(movil()?2:1.5,devicePixelRatio||1),W=Math.round(w*d),H=Math.round(h*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
      const kx=111320*Math.cos(q.J.c[1]*Math.PI/180),fx=(L.f[0]-q.J.c[0])*kx,fy=(L.f[1]-q.J.c[1])*110950,ch=w<h*1.1,e=suave(cae),D=L.d*(ch?1.12:1)*(1+(1-e)*2.6),I=((L.i+(ch?6:0))*e+88*(1-e))*Math.PI/180,A=(L.a*e+(L.a>180?360:0)*(1-e)+Math.sin(t*.11)*16*e+gir)*Math.PI/180;
      const fz=q.monte?q.alto(fx,fy):0,dir=[Math.sin(A)*Math.cos(I),Math.cos(A)*Math.cos(I),-Math.sin(I)],ojo=[fx-dir[0]*D,fy-dir[1]*D,fz-dir[2]*D];
      const r=[Math.cos(A),-Math.sin(A),0],u=[r[1]*dir[2]-r[2]*dir[1],r[2]*dir[0]-r[0]*dir[2],r[0]*dir[1]-r[1]*dir[0]],p=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
      const vis=new Float32Array([r[0],u[0],-dir[0],0,r[1],u[1],-dir[1],0,r[2],u[2],-dir[2],0,-p(r,ojo),-p(u,ojo),p(dir,ojo),1]),fo=1/Math.tan(.33),nr=D*.08,fr=D*9,pr=new Float32Array([fo*H/W,0,0,0,0,fo,0,0,0,L.sub??.12,(fr+nr)/(nr-fr),-1,0,0,2*fr*nr/(nr-fr),0]);if(W<H)pr[0]=fo*1.15*H/W*.8,pr[5]=fo*.92;
      const M=por4(pr,vis),alc=1/(L.d*(q.monte?.82:L.v||1.9));
      gl.viewport(0,0,W,H);gl.clearColor(...FONDO,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.useProgram(P);gl.uniformMatrix4fv(U.M,false,M);gl.uniform1f(U.e,q.suelo.e);gl.uniform1f(U.g,cl(edad/2.6,0,1.5));gl.uniform3f(U.f,fx,fy,alc);gl.uniform3f(U.n,...FONDO);gl.uniform2f(U.R,...q.lados);gl.uniform1f(U.s,0);gl.disable(gl.BLEND);gl.disable(gl.STENCIL_TEST);
      gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(q.suelo.va);if(q.monte){gl.enable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLES,0,q.suelo.n)}else{gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLES,0,q.piso)}
      if(q.som){const a=.26*cl((edad-1.4)/1.2,0,1);if(a>0){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.uniform1f(U.s,a);gl.bindVertexArray(q.som.va);gl.drawArrays(gl.TRIANGLES,0,q.som.n);gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.uniform1f(U.s,0)}}
      gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(q.casas.va);gl.drawArrays(gl.TRIANGLES,0,q.casas.n);
      if(!q.monte){gl.bindVertexArray(q.suelo.va);gl.drawArrays(gl.TRIANGLES,q.piso,q.suelo.n-q.piso);
        if(edad>1.5){const o=new Float32Array(q.coches.length*4);q.coches.forEach((c,i)=>{const a=c.a,P=a.p,s0=((c.s+c.d*c.v*t)%a.l+a.l)%a.l;let s=s0,j=0,l=0;for(;j<P.length-4;j+=2){l=Math.hypot(P[j+2]-P[j],P[j+3]-P[j+1]);if(s<=l)break;s-=l}l=l||1;const f=Math.min(1,s/l),x=P[j+2]-P[j],y=P[j+3]-P[j+1];if(Math.hypot(P[j]-fx,P[j+1]-fy)*alc>.62)return;const m=Math.hypot(x,y)||1,k=a.w*.22*c.d;o.set([P[j]+x*f+y/m*k,P[j+1]+y*f-x/m*k,(a.z?a.z[j/2]*(1-f)+a.z[j/2+1]*f:0)+2,L.q==='taxi'?(i%5<3?2:i%2):i%4?1:0],i*4)});
          gl.useProgram(Pc);gl.uniformMatrix4fv(Uc.M,false,M);gl.uniform1f(Uc.h,H*6.5*fo/2);gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,bufC);gl.bufferData(gl.ARRAY_BUFFER,o,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.disableVertexAttribArray(1);gl.drawArrays(gl.POINTS,0,q.coches.length)}}
      gl.bindVertexArray(null);return cv}
  }})();

/* ---------- el viaje ---------- */
let front=null;
function frontP(){if(front)return front;front=new Path2D();for(const r of FRONT){let a=0,b=0;for(let i=0;i<r.length;i+=2){a+=r[i];b+=r[i+1];i?front.lineTo(a/200,b/200):front.moveTo(a/200,b/200)}}return front}
const via={lista:[],n:[],i:0,vuelo:null,t0:0,fotos:{},cajas:[],
  empezar(t){const ps=[]; // una parte del viaje puede tener varias paradas: las fotos con lugar (l) se agrupan por ciudad
    T0.partes.forEach((p,k)=>{if(LUG[p.titulo])ps.push({p,k});else{const g={};for(const f of p.fotos)if(LUG[f.l]&&!f.vid)(g[f.l]||=[]).push(f);for(const l in g)ps.push({p:{titulo:l,fotos:g[l]},k,de:p.titulo})}});this.lista=ps.map(q=>q.p.titulo);this.partes=ps;this.i=0;this.vuelo=null;this.pide=null;this.t0=t;this.giro=0;this.rap=null;C3.pedir(LUG[this.lista[0]].m)},
  tiene(k){if(this.reset||!this.partes){this.reset=false;this.marca=-1;this.empezar(0)}return this.partes.some(q=>q.k===k)},
  ir(k,fin){const j=this.partes.findIndex(q=>q.k===k);if(j<0||(this.partes[this.i].k===k&&!this.vuelo)){fin?.();return}this.pide={j,fin}},
  copias(i){const n=this.lista[i];if(this.fotos[n])return this.fotos[n];const o=this.fotos[n]=[];(async()=>{const fs=this.partes[i].p.fotos;for(const f of fs.slice(0,4)){try{const c=await revelar(f.f),e=340*Math.min(2,devicePixelRatio||1)/Math.max(c.width,c.height),m=document.createElement('canvas');m.width=c.width*e;m.height=c.height*e;const k=m.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(c,0,0,m.width,m.height);c.width=0;o.push(m)}catch{}}})();return o}};
function avion(x,L){ // visto de arriba, mirando a la derecha
  x.beginPath();x.moveTo(L*.5,0);x.bezierCurveTo(L*.47,-L*.045,L*.38,-L*.05,L*.3,-L*.05);x.lineTo(L*.12,-L*.05);x.lineTo(-L*.14,-L*.47);x.lineTo(-L*.21,-L*.47);x.lineTo(-L*.08,-L*.05);x.lineTo(-L*.33,-L*.035);x.lineTo(-L*.45,-L*.17);x.lineTo(-L*.5,-L*.17);x.lineTo(-L*.44,0);
  x.lineTo(-L*.5,L*.17);x.lineTo(-L*.45,L*.17);x.lineTo(-L*.33,L*.035);x.lineTo(-L*.08,L*.05);x.lineTo(-L*.21,L*.47);x.lineTo(-L*.14,L*.47);x.lineTo(L*.12,L*.05);x.lineTo(L*.3,L*.05);x.bezierCurveTo(L*.38,L*.05,L*.47,L*.045,L*.5,0);x.closePath();
}
const QUEDA=9,LETRA='"Sofia Sans Semi Condensed","Arial Narrow",sans-serif';
function mundo(x,w,h,P,s,cy,V,u,rumbo,destino){
  const X=l=>w/2+(l-P[0])*s,Y=m=>cy-(m-P[1])*s,ch=w<700;
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#a9c9da');g.addColorStop(1,'#bdd6e3');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=1;x.beginPath();const pa=s>60?1:s>12?5:15;for(let l=Math.floor((P[0]-w/2/s)/pa)*pa;X(l)<w;l+=pa){x.moveTo(X(l),0);x.lineTo(X(l),h)}for(let m=Math.floor((P[1]-(h-cy)/s)/pa)*pa;Y(m)>0;m+=pa){x.moveTo(0,Y(m));x.lineTo(w,Y(m))}x.stroke();
  x.save();x.translate(w/2,cy);x.scale(s,-s);x.translate(-P[0],-P[1]);const M=mapaP();x.lineJoin='round';
  for(const[l,a]of[[22,.14],[13,.18],[6,.25]]){x.lineWidth=l/s;x.strokeStyle=`rgba(255,255,255,${a})`;x.stroke(M)} // orilla clara, como en las cartas
  x.save();x.translate(3/s,-4/s);x.fillStyle='rgba(16,32,43,.2)';x.fill(M,'evenodd');x.restore();x.fillStyle='#f3eee0';x.fill(M,'evenodd');
  x.lineWidth=1/s;x.strokeStyle='rgba(120,104,78,.5)';x.stroke(frontP());x.lineWidth=1.2/s;x.strokeStyle='#3d5a6c';x.stroke(M);x.restore();
  if(V){const k=suave(u)*80,n=Math.floor(k);x.lineCap='round';x.setLineDash([2,9]);x.lineWidth=2.4;x.strokeStyle='rgba(208,58,32,.5)';x.beginPath();for(const p of V.r.pts)x.lineTo(X(p[0]),Y(p[1]));x.stroke();x.setLineDash([]);x.strokeStyle='#d03a20';x.lineWidth=2.8;x.beginPath();for(let i=0;i<=n;i++)x.lineTo(X(V.r.pts[i][0]),Y(V.r.pts[i][1]));x.lineTo(w/2,cy);x.stroke()}
  x.textBaseline='middle';x.lineJoin='round';
  for(const k of via.lista){const c=LUG[k].p,px=X(c[0]),py=Y(merc(c[1])),aca=k===destino,fs=(ch?16:19)*(aca?1.35:1);if(px<-90||px>w+90||py<-20||py>h+20)continue;x.fillStyle='#d03a20';x.beginPath();x.arc(px,py,aca?7:4.5,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(px,py,aca?2.8:1.6,0,TAU);x.fill();
    if(s>7||aca){const iz=k==='Bariloche'||k==='Londres'||px>w-150;x.font=`700 ${fs}px ${LETRA}`;x.textAlign=iz?'right':'left';const dy=k==='La Plata'?fs*.55:k==='Buenos Aires'?-fs*.45:0;x.strokeStyle='#f3eee0';x.lineWidth=5;x.strokeText(k,px+(iz?-13:13),py+dy);x.fillStyle='#10202b';x.fillText(k,px+(iz?-13:13),py+dy)}}
}
function elAvion(x,X,Y,L,rumbo,alto){
  x.save();x.translate(X+8+30*alto,Y+10+38*alto);x.rotate(rumbo);x.globalAlpha=.2;x.fillStyle='#10202b';avion(x,L*.92);x.fill();x.restore();
  x.save();x.translate(X,Y);x.rotate(rumbo);avion(x,L);x.fillStyle='#fff';x.fill();x.strokeStyle='#10202b';x.lineWidth=1.6;x.stroke();x.fillStyle='#d03a20';x.beginPath();x.moveTo(-L*.33,-L*.035);x.lineTo(-L*.45,-L*.17);x.lineTo(-L*.5,-L*.17);x.lineTo(-L*.44,0);x.lineTo(-L*.5,L*.17);x.lineTo(-L*.45,L*.17);x.lineTo(-L*.33,L*.035);x.fill();x.fillStyle='#10202b';x.beginPath();x.ellipse(L*.415,0,L*.018,L*.028,0,0,TAU);x.fill();for(const l of[-1,1])x.fillRect(-L*.01,l*L*.19-L*.018,L*.1,L*.036);x.restore();
}
function nubes(x,w,h,t,a,n=7){if(a<=.01)return;for(let i=0;i<n;i++){const q=((az(i+3)*1.7-t*(.05+.03*(i%4)))%1.7+1.7)%1.7-.35,R=Math.max(w*.22,170),g=x.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,`rgba(255,255,255,${.9*a})`);g.addColorStop(.5,`rgba(255,255,255,${.45*a})`);g.addColorStop(1,'rgba(255,255,255,0)');x.save();x.translate(q*w,h*(.05+.95*az(i+31)));x.scale(1.6,.62);x.fillStyle=g;x.fillRect(-R,-R,2*R,2*R);x.restore()}}
function llegada(x,w,h,ed,i){ // nombre del lugar y tus fotos apoyadas sobre el mapa
  const ch=w<700,n=via.lista[i],q=via.partes[i].p,a=suave((ed-.7)/.7),fs=ch?34:58,fo=via.copias(i),mx=ch?20:32;via.cajas=[];
  const cant=Math.min(fo.length,ch?3:w>1100?4:3),lado=ch?Math.min(128,(w-mx*2)/3.1):Math.min(210,h*.36);let X=w-mx,base=h-(ch?18:30);
  for(let k=0;k<cant;k++){const m=fo[k],e=lado/Math.max(m.width,m.height)*(m.width>m.height?1.12:1),W=m.width*e,H=m.height*e,p=1-Math.pow(1-cl((ed-1.5-k*.22)/.6,0,1),3);X-=W;if(ch&&X<mx-8)break;if(p>0){const b=ch?4:6,y=base-H-b+(1-p)*-40,g=(az(k+i*7+2)-.5)*.09*(1+2*(1-p)),enc=raton.on&&Math.abs(raton.x*w-X-W/2)<W/2&&Math.abs(raton.y*h-y-H/2)<H/2;x.save();x.globalAlpha=p;x.translate(X+W/2,y+H/2-(enc?6:0));x.rotate(g);x.shadowColor='rgba(8,20,30,.45)';x.shadowBlur=18;x.shadowOffsetY=8;x.fillStyle='#fff';x.fillRect(-W/2-b,-H/2-b,W+2*b,H+2*b);x.shadowColor='transparent';x.imageSmoothingQuality='high';x.drawImage(m,-W/2,-H/2,W,H);x.restore();via.cajas.push([X-b,y-b,W+2*b,H+2*b])}X-=ch?14:24}
  const alto=ch?base-lado-(ch?34:0):h-34;x.save();x.globalAlpha=a;x.textAlign='left';x.textBaseline='alphabetic';x.lineJoin='round';x.strokeStyle='rgba(236,242,245,.9)';x.fillStyle='#10202b';const y=alto+(1-a)*14;
  x.font=`700 ${fs}px ${LETRA}`;x.lineWidth=ch?7:10;x.strokeText(n,mx,y-(ch?20:28));x.fillText(n,mx,y-(ch?20:28));x.font=`600 ${ch?16:20}px ${LETRA}`;x.lineWidth=6;const s=`${via.partes[i].de?via.partes[i].de+'  ·  ':''}${q.fotos.length} ${q.fotos.length===1?'foto':'fotos'}`;x.strokeText(s,mx+1,y);x.fillText(s,mx+1,y);x.restore();
}
function marcar(i){if(via.marca===i)return;via.marca=i;document.querySelectorAll('.saltos a').forEach(a=>a.classList.toggle('aca',+a.dataset.parte===via.partes[i]?.k))}
D.viajes=Object.assign(function(x,w,h,t){
  if(via.reset||!via.partes){via.reset=false;via.marca=-1;via.empezar(t)}
  const nom=via.lista,ch=w<700;if(!nom.length)return;
  if(via.pide&&(!via.vuelo||via.vuelo.u>.35&&via.vuelo.b!==via.pide.j)){const p=via.pide,de=via.vuelo?via.vuelo.b:via.i;via.pide=null;via.vuelo=de===p.j?null:{a:de,b:p.j,t0:t,dur:3.6,fin:p.fin}}
  else if(!via.vuelo&&nom.length>1&&t-via.t0>QUEDA&&!quieto)via.vuelo={a:via.i,b:(via.i+1)%nom.length,t0:t,dur:6};
  const V=via.vuelo;if(V&&!V.r){V.r=ruta(LUG[nom[V.a]].p,LUG[nom[V.b]].p);C3.pedir(LUG[nom[V.b]].m);via.copias(V.b)}
  if(raton.on&&!V)via.giro+=((raton.x-.5)*50-via.giro)*.04;else via.giro*=.97;
  if(!V){const L=LUG[nom[via.i]],ed=t-via.t0;marcar(via.i);
    const c=C3.pintar(L.m,L,w,h,t,ed,cl(ed/2.4+.12,0,1),via.giro);
    if(c){x.drawImage(c,0,0,w,h);nubes(x,w,h,t,1-suave(ed/1.5))}
    else{mundo(x,w,h,[L.p[0],merc(L.p[1])],ch?26:44,h*.42,null,0,0,nom[via.i]);if(!quieto||!C3.sinGL)via.t0=Math.max(via.t0,t-.3)}
    if(c&&via.t0){llegada(x,w,h,ed,via.i)}
    return}
  via.cajas=[];const u=V.u=cl((t-V.t0)/V.dur,0,1),va=.13;
  if(u<va&&C3.lista(LUG[nom[V.a]].m)){const L=LUG[nom[V.a]],q=u/va,c=C3.pintar(L.m,L,w,h,t,99,1-q*.75,via.giro*(1-q));if(c)x.drawImage(c,0,0,w,h);nubes(x,w,h,t,suave(q)*1.0);x.fillStyle=`rgba(255,255,255,${.85*suave((q-.45)/.55)})`;x.fillRect(0,0,w,h);return}
  marcar(V.b);const v=cl((u-va)/(1-va),0,1),e=suave(v),k=e*80,i=Math.min(79,Math.floor(k)),f=k-i,A=V.r.pts[i],B=V.r.pts[i+1],P=[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f],rumbo=Math.atan2(-(B[1]-A[1]),B[0]-A[0]);
  const z1=ch?110:190,z0=Math.min(z1,w/Math.max(9,V.r.grados*1.2)),s=Math.exp(Math.log(z1)+(Math.log(z0)-Math.log(z1))*Math.pow(Math.sin(Math.PI*e),.55)),cy=h*.5;
  mundo(x,w,h,P,s,cy,V,v,rumbo,nom[V.b]);const le=Math.sin(Math.PI*v);nubes(x,w,h,t,.3*le,5);
  elAvion(x,w/2,cy,(ch?70:104)*(.6+.4*Math.min(1,Math.min(v,1-v)*6)),rumbo,le);
  const bl=Math.max(1-v/.12,(v-.88)/.12);if(bl>0){nubes(x,w,h,t,bl);x.fillStyle=`rgba(255,255,255,${.85*suave(bl)})`;x.fillRect(0,0,w,h)}
  if(u>=1){via.i=V.b;via.vuelo=null;via.t0=t;V.fin?.()}
},{toca(X,Y){const c=$('#dibujo'),w=c.clientWidth,h=c.clientHeight,k=via.cajas.findIndex(b=>X*w>b[0]&&X*w<b[0]+b[2]&&Y*h>b[1]&&Y*h<b[1]+b[3]);if(k<0)return;const p=via.partes[via.i].k,x=$('#p'+p),y0=scrollY;setTimeout(()=>{if(Math.abs(scrollY-y0)<6&&x.isConnected)bajarA(p)},260)}});
