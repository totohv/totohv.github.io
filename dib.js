/* Dibujos de portada, segunda versión */
const merc=l=>Math.log(Math.tan(Math.PI/4+l*Math.PI/360))*180/Math.PI, suave=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
let tierra=null;
function mapaP(){if(tierra)return tierra;tierra=new Path2D();for(const r of MAPA){let a=0,b=0;for(let i=0;i<r.length;i+=2){a+=r[i];b+=r[i+1];i?tierra.lineTo(a/200,b/200):tierra.moveTo(a/200,b/200)}tierra.closePath()}return tierra}
function ruta(a,b){ // círculo máximo, como vuelan los aviones
  const R=Math.PI/180,v=([o,l])=>[Math.cos(l*R)*Math.cos(o*R),Math.cos(l*R)*Math.sin(o*R),Math.sin(l*R)],p=v(a),q=v(b),w=Math.acos(cl(p[0]*q[0]+p[1]*q[1]+p[2]*q[2],-1,1))||1e-6;
  const pts=[];for(let i=0;i<=80;i++){const u=i/80,s=Math.sin((1-u)*w)/Math.sin(w),t=Math.sin(u*w)/Math.sin(w),k=p.map((c,j)=>c*s+q[j]*t);pts.push([Math.atan2(k[1],k[0])/R,merc(Math.asin(k[2])/R)])}
  return{pts,grados:w/R};
}

/* Retrato: una sesión en vivo. Cada flash trae otra toma real de la misma sesión */
let ses=null;
D.retrato=Object.assign(function(c,t){
  const[x,w,h]=lienzo(c),n=Math.max(1,Math.round(w/(h*.8)));
  if(!ses||ses.c!==c){ses={c,im:[],q:[],sig:0,pr:.5,fr:[]};const s=ses,fs=T0.partes.flatMap(p=>p.fotos).filter(f=>f.h>f.w&&!f.vid);(async()=>{for(const f of fs){if(ses!==s)return;try{const o=await revelar(f.f),m=document.createElement('canvas'),e=Math.min(1,h*1.5*Math.min(2,devicePixelRatio||1)/o.height);m.width=o.width*e;m.height=o.height*e;const k=m.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(o,0,0,m.width,m.height);s.im.push(m)}catch{}}})()}
  const S=ses,nueva=k=>{const en=S.fr.map(f=>f?.i);for(let j=0;j<S.im.length;j++){S.sig=(S.sig+1)%S.im.length;if(!en.includes(S.sig))break}S.fr[k]={i:S.sig,t}};
  if(S.im.length&&(t>S.pr||S.todos)){if(S.todos){for(let k=0;k<n;k++)nueva(k);S.todos=false;S.pr=t+2.2}else{S.k=((S.k??-1)+1)%n;nueva(S.k);S.pr=t+(S.fr.filter(Boolean).length<n?.35:n>1?1.05:1.7)}}
  x.fillStyle='#161514';x.fillRect(0,0,w,h);let br=0;
  for(let k=0;k<n;k++){const f=S.fr[k];if(!f||!S.im[f.i])continue;const im=S.im[f.i],W=w/n,e=Math.max(W/im.width,h/im.height)*(1.02+.02*Math.sin(t*.3+k)),X=k*W,ed=t-f.t;x.save();x.beginPath();x.rect(X,0,W-(k<n-1?3:0),h);x.clip();x.drawImage(im,X+(W-im.width*e)/2,(h-im.height*e)*.3,im.width*e,im.height*e);
    const fl=Math.exp(-ed*4.5);br=Math.max(br,fl);x.globalCompositeOperation='screen';x.globalAlpha=Math.exp(-ed*2.6)*.75;x.drawImage(im,X+(W-im.width*e)/2,(h-im.height*e)*.3,im.width*e,im.height*e);x.globalCompositeOperation='source-over';x.globalAlpha=fl*.96;x.fillStyle='#fff';x.fillRect(X,0,W,h);x.restore()}
  const lx=raton.x*w,ly=raton.y*h*.8,g=x.createRadialGradient(lx,ly,0,lx,ly,Math.max(w*.42,h*.85));g.addColorStop(0,'rgba(8,7,6,0)');g.addColorStop(.35,'rgba(8,7,6,.08)');g.addColorStop(1,`rgba(8,7,6,${.72*(1-br*.8)})`);x.fillStyle=g;x.fillRect(0,0,w,h);
},{propio:true,toca(){if(ses){ses.todos=true;Son.obturador()}}});

/* Naturaleza: la foto del volcán reflejada en agua que se mueve; se puede tocar */
let agua=null;
D.naturaleza=Object.assign(function(c,t){
  if(!agua||agua.c!==c){
    const gl=c.getContext('webgl2',{alpha:false});agua={c,gl,g:[],pr:1.2};if(!gl)return;const s=agua,sh=(k,z)=>{const o=gl.createShader(k);gl.shaderSource(o,z);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},P=gl.createProgram();
    gl.attachShader(P,sh(gl.VERTEX_SHADER,`#version 300 es
    out vec2 v;void main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*2.;v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}`));
    gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;in vec2 v;out vec4 c;uniform sampler2D f;uniform vec4 k;uniform float t,a,L;uniform vec3 g[8];
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);}
    float m(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
    vec3 F(vec2 u){return texture(f,k.xy+clamp(u,0.,1.)*k.zw).rgb;}
    void main(){
      if(v.y<L){c=vec4(F(vec2(v.x,v.y/L)),1);return;}
      float d=(v.y-L)/(1.-L),z=1./(d*1.6+.07);vec2 p=vec2((v.x-.5)*a*z*1.7,z*3.2);
      vec2 w1=vec2(t*.22,t*.55),w2=vec2(-t*.3,t*.4);float e=.12;
      float A=m(p*2.+w1)+m(p*3.7+w2)*.5,B=m((p+vec2(e,0))*2.+w1)+m((p+vec2(e,0))*3.7+w2)*.5,C=m((p+vec2(0,e))*2.+w1)+m((p+vec2(0,e))*3.7+w2)*.5;
      vec2 o=vec2(A-B,A-C)*(.05+d*.42);float br=0.;
      for(int i=0;i<8;i++){if(g[i].z<0.)continue;float s=t-g[i].z;if(s<0.||s>5.)continue;vec2 q=(v-g[i].xy)*vec2(a,2.6);float r=length(q),R=s*.34,W=sin((r-R)*70.)*exp(-abs(r-R)*13.)*exp(-s*.85)*smoothstep(0.,.1,s);o+=normalize(q+1e-4)*W*.05;br+=W*.16;}
      float y=1.-d*(1.-L)/L*1.12-abs(o.y)*.9;vec3 R=F(vec2(v.x+o.x*.35,y+o.y*.25));
      float fr=mix(.9,.5,d);vec3 hondo=vec3(.03,.10,.13);vec3 col=mix(hondo,R,fr);
      col+=pow(max(0.,A*1.02-.62),3.)*6.*vec3(.8,.9,1.)*(.25+d)*.5+br;
      col*=mix(.55,1.,smoothstep(0.,.035,d));c=vec4(col,1);}`));
    gl.linkProgram(P);gl.useProgram(P);s.u=z=>gl.getUniformLocation(P,z);
    revelar(SITIO.agua).then(o=>{const T=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,T);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,o);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.MIRRORED_REPEAT);s.w=o.width;s.h=o.height});
  }
  const s=agua,gl=s.gl;if(!gl||!s.w)return;const d=Math.min(1.5,devicePixelRatio||1),W=c.clientWidth,H=c.clientHeight,w=Math.round(W*d),h=Math.round(H*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}gl.viewport(0,0,w,h);
  if(t>s.pr){s.pr=t+2.6+Math.random()*2;s.g.push([Math.random(),.78+Math.random()*.18,t])}s.g=s.g.slice(-8);
  const L=.7,as=W/(H*L),B=.87;let hh=Math.min(.74*s.h,s.w/as),ww=hh*as;const x0=cl(.45*s.w-ww/2,0,s.w-ww)/s.w;
  gl.uniform4f(s.u('k'),x0,B-hh/s.h,ww/s.w,hh/s.h);gl.uniform1f(s.u('t'),t);gl.uniform1f(s.u('a'),W/H);gl.uniform1f(s.u('L'),L);const G=new Float32Array(24).fill(-1);s.g.forEach((q,i)=>G.set(q,i*3));gl.uniform3fv(s.u('g'),G);gl.drawArrays(gl.TRIANGLES,0,3);
},{propio:true,toca(x,y){if(!agua?.gl)return;agua.g.push([x,Math.max(.72,y),(performance.now()-dT)/1000]);Son.gota()},mueve(x,y){const n=performance.now();if(y>.7&&agua&&n-(agua.m||0)>170){agua.m=n;agua.g.push([x,y,(n-dT)/1000])}}});
Son.gota=function(){const x=this.listo();if(!x)return;const t=x.currentTime,o=x.createOscillator(),g=x.createGain(),f=700+Math.random()*500;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.1,t+.09);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g).connect(x.destination);o.start(t);o.stop(t+.18)};
addEventListener('pointerdown',e=>{if(!dib||!e.target.closest?.('.portada'))return;const b=$('#dibujo').getBoundingClientRect();D[dib].toca?.((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)});
addEventListener('pointermove',e=>{if(!dib||!D[dib].mueve||!e.target.closest?.('.portada'))return;const b=$('#dibujo').getBoundingClientRect();D[dib].mueve((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)});
