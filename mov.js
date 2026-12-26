/* Movimiento y sonido: diafragma, entrada, dibujos por tema */
const TAU=Math.PI*2, ez=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2, az=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
function lienzo(c,tope=2){const d=Math.min(tope,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);return[x,w,h]}

/* ---------- sonido, todo generado acá ---------- */
const Son={si:true,x:null,
  listo(){if(!this.si)return null;if(!this.x){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;this.x=new A();const b=this.x.createBuffer(1,this.x.sampleRate*.3,this.x.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.r=b;this.c={}}
    if(this.x.state==='suspended')this.x.resume();return this.x},
  ruido(t,dur,f,q,v){const x=this.x,s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();s.buffer=this.r;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b).connect(g).connect(x.destination);s.start(t,Math.random()*.1);s.stop(t+dur)},
  clic(fuerte){const x=this.listo();if(!x)return;this.ruido(x.currentTime,.018,fuerte?1900:3600,2.2,fuerte?.32:.13)},
  obturador(){const x=this.listo();if(!x)return;const t=x.currentTime;this.ruido(t,.05,1500,.8,.5);this.ruido(t+.015,.09,420,1,.5);this.ruido(t+.19,.05,2100,.8,.42);this.ruido(t+.2,.12,300,1,.4)},
  cuerda(i,v){const x=this.listo();if(!x)return;const f=[82.41,110,146.83,196,246.94,329.63][i];
    if(!this.c[i]){const n=Math.floor(x.sampleRate*2.2),p=Math.round(x.sampleRate/f),b=x.createBuffer(1,n,x.sampleRate),d=b.getChannelData(0);for(let k=0;k<p;k++)d[k]=Math.random()*2-1;for(let k=p;k<n;k++)d[k]=(d[k-p]+d[Math.max(0,k-p-1)])*.4985;for(let k=0;k<n;k++)d[k]*=1-k/n;this.c[i]=b}
    const s=x.createBufferSource(),g=x.createGain();s.buffer=this.c[i];g.gain.value=v;s.connect(g).connect(x.destination);s.start()}};
try{Son.si=localStorage.getItem('sonido')!=='no'}catch{}

/* ---------- diafragma de 9 láminas ---------- */
const NL=9;
function laminas(x,cx0,cy0,r,giro,L){
  const V=i=>[cx0+r*Math.cos(giro+i*TAU/NL),cy0+r*Math.sin(giro+i*TAU/NL)];
  for(let i=0;i<NL;i++){
    const a=V(i),b=V(i+1),z=V(i-1),u=(p,q)=>{const m=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[(q[0]-p[0])/m,(q[1]-p[1])/m]},d=r>.5?u(a,b):[Math.cos(giro+(i+.5)*TAU/NL+Math.PI/2),Math.sin(giro+(i+.5)*TAU/NL+Math.PI/2)],e=r>.5?u(z,a):[Math.cos(giro+(i-.5)*TAU/NL+Math.PI/2),Math.sin(giro+(i-.5)*TAU/NL+Math.PI/2)];
    const F=[a[0]+d[0]*L,a[1]+d[1]*L],G=[a[0]+e[0]*L,a[1]+e[1]*L];
    x.beginPath();x.moveTo(...a);x.lineTo(...F);x.lineTo(...G);x.closePath();
    const luz=.5+.5*Math.cos(Math.atan2(d[1],d[0])-2.2),g=x.createLinearGradient(a[0],a[1],a[0]-d[1]*-L*.45,a[1]+d[0]*-L*.45),k=Math.round(26+luz*34);
    g.addColorStop(0,`rgb(${k+16},${k+16},${k+18})`);g.addColorStop(.35,`rgb(${k},${k},${k+1})`);g.addColorStop(1,'#111');
    x.fillStyle=g;x.fill();
    x.beginPath();x.moveTo(...a);x.lineTo(...F);x.strokeStyle=`rgba(255,255,255,${.1+luz*.28})`;x.lineWidth=1.2;x.stroke();
  }
}
// reflejos internos del lente: discos en línea que cruzan la foto cuando el anillo gira
const VID=[[-.9,.09,'255,150,60'],[-.45,.04,'120,220,255'],[.25,.13,'190,110,255'],[.6,.055,'110,255,170'],[1.05,.2,'255,170,70'],[1.5,.07,'120,160,255']];
function reflejos(x,w,h,f,ang){
  if(f<.02)return;const D=Math.max(w,h);x.globalCompositeOperation='screen';
  for(const[k,r,c]of VID){const px=w/2+Math.cos(ang)*k*D*.36,py=h/2+Math.sin(ang)*k*D*.36,R=r*D*.62;
    x.beginPath();for(let i=0;i<NL;i++)x.lineTo(px+R*Math.cos(ang+i*TAU/NL),py+R*Math.sin(ang+i*TAU/NL));x.closePath();
    const g=x.createRadialGradient(px,py,R*.2,px,py,R);g.addColorStop(0,`rgba(${c},${.1*f})`);g.addColorStop(.86,`rgba(${c},${.26*f})`);g.addColorStop(1,`rgba(${c},${.42*f})`);x.fillStyle=g;x.fill()}
  x.globalCompositeOperation='source-over';
}
const dc=$('#diafragma');let sucio=false;
function diafragma(cerr,giro){
  if(cerr<.004){if(sucio){lienzo(dc,1.5);sucio=false}return}
  sucio=true;const[x,w,h]=lienzo(dc,1.5),D=Math.hypot(w,h),r=D*.56+(Math.min(w,h)*.2-D*.56)*Math.pow(cerr,.8);
  reflejos(x,w,h,Math.min(1,cerr*1.6),giro*1.1+.9);
  laminas(x,w/2,h/2,r,giro+cerr*.9,D*2.4);
}

/* ---------- entrada: el frente del lente ---------- */
const TXT='TOMÁS HERNÁNDEZ   •   FOTOGRAFÍA   •   ';
function entrada(fin){
  const c=$('#entrada');c.hidden=false;let t0=0,salto=0;const DUR=3300;
  const cerrar=()=>{salto=salto||performance.now()};c.addEventListener('pointerdown',cerrar,{once:true});
  let avisado=false;
  const q=t=>{
    t0=t0||t;let p=(t-t0)/DUR;if(salto)p=Math.max(p,.62)+(performance.now()-salto)/900;
    const[x,w,h]=lienzo(c),m=Math.min(w,h),D=Math.hypot(w,h),X=w/2,Y=h/2;
    const zoom=ez(cl((p-.6)/.4,0,1)),ap=ez(cl((p-.2)/.55,0,1)),ent=1-Math.pow(1-cl(p/.22,0,1),4);
    if(!avisado&&p>.55){avisado=true;fin()}
    if(p>=1){c.remove();return}
    const R=m*.43*(.7+.3*ent)*Math.pow(D/(m*.2),zoom*1.02),gl0=R*.62,ro=-1.9+p*1.5-(1-ent)*1.6;
    // todo lo que queda por fuera del vidrio
    x.beginPath();x.rect(0,0,w,h);x.arc(X,Y,gl0,0,TAU,true);x.fillStyle='#ffb52e';x.fill();
    const aroN=(a,b,col)=>{x.beginPath();x.arc(X,Y,R*a,0,TAU);x.arc(X,Y,R*b,0,TAU,true);x.fillStyle=col;x.fill()};
    x.save();x.globalAlpha=1;
    // dientes de goma
    x.fillStyle='#0c0c0c';x.beginPath();const nd=96;for(let i=0;i<nd*2;i++){const a=ro*-.6+i*Math.PI/nd,rr=R*(i%2?1.045:1.0);x.lineTo(X+rr*Math.cos(a-.008),Y+rr*Math.sin(a-.008));x.lineTo(X+rr*Math.cos(a+.012),Y+rr*Math.sin(a+.012))}x.closePath();x.moveTo(X+gl0,Y);x.arc(X,Y,gl0,0,TAU,true);x.fill();
    aroN(.985,.955,'#2b2b2b');aroN(.955,.73,'#141414');aroN(.73,.70,'#3a3a3a');aroN(.70,.665,'#0a0a0a');aroN(.665,.62,'#1d1d1d');
    // brillo del metal
    const g=x.createConicGradient?x.createConicGradient(-.7,X,Y):null;if(g){[[0,.0],[.08,.16],[.16,0],[.5,0],[.6,.1],[.7,0],[1,0]].forEach(([s,a])=>g.addColorStop(s,`rgba(255,255,255,${a})`));aroN(1,.62,g)}
    // texto grabado
    const fs=R*.13;x.font=`700 ${fs}px "Sofia Sans Semi Condensed","Arial Narrow",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#f4f2ee';
    const an=[...TXT].map(l=>x.measureText(l).width+fs*.05),tot=an.reduce((a,b)=>a+b),esc=TAU/tot;let ac0=0;
    [...TXT].forEach((l,i)=>{const a=ro+(ac0+an[i]/2)*esc;ac0+=an[i];x.save();x.translate(X+R*.842*Math.cos(a),Y+R*.842*Math.sin(a));x.rotate(a+Math.PI/2);x.fillStyle=l==='•'?'#ffb52e':'#f4f2ee';x.fillText(l,0,0);x.restore()});
    // vidrio
    x.beginPath();x.arc(X,Y,gl0,0,TAU);x.clip();
    laminas(x,X,Y,gl0*(.03+1.25*ap),ap*1.5-.4,gl0*4);
    const vid=(1-zoom);
    for(const[dx,dy,r,c1,a]of[[-.28,-.34,.5,'150,90,255',.34],[.3,.36,.34,'60,220,170',.26],[-.1,.1,.78,'255,140,60',.12]]){const ox=X+gl0*(dx+Math.sin(p*5)*.05),oy=Y+gl0*dy,g2=x.createRadialGradient(ox,oy,0,ox,oy,gl0*r);g2.addColorStop(0,`rgba(${c1},${a*vid})`);g2.addColorStop(1,`rgba(${c1},0)`);x.fillStyle=g2;x.fillRect(0,0,w,h)}
    x.strokeStyle=`rgba(255,255,255,${.4*vid})`;x.lineWidth=gl0*.02;x.lineCap='round';x.beginPath();x.arc(X,Y,gl0*.86,3.5+p*.5,4.35+p*.5);x.stroke();
    x.restore();requestAnimationFrame(q)};
  requestAnimationFrame(q);
}

/* ---------- un dibujo vivo por tema ---------- */
const raton={x:.6,y:.45,vx:0,on:0};
const D={
  astrofotografia(x,w,h,t){ // rastros de estrellas alrededor del polo
    const cX=w*(.68+(raton.x-.5)*.1),cY=h*(.5+(raton.y-.5)*.1),M=Math.hypot(w,h)*.8;x.lineCap='round';
    for(let i=0;i<170;i++){const r=M*Math.sqrt(az(i+1)),a=az(i+500)*TAU+t*.05,l=(.12+.75*Math.min(1,t/5))*(.5+az(i+90)*.6),c=['255,255,255','160,205,255','255,205,140'][i%3];
      x.beginPath();x.arc(cX,cY,r,a-l,a);x.strokeStyle=`rgba(${c},${.2+az(i+40)*.55})`;x.lineWidth=.7+az(i+7)*1.7;x.stroke()}},
  coberturas(x,w,h,t){ // multitud que camina y flashes que saltan
    const n=6,g0=w<700?34:58,F=[];
    for(let r=0;r<n;r++){const p=r/(n-1),g=g0*(.55+p*.95),y0=h*(.4+.5*p*p+.1*p),c=Math.round(120-p*98),m=Math.ceil(w/g)+3,o=t*g*.22*(r%2?1:.8),i0=Math.floor(o/g);
      for(let k=0;k<m;k++){const s=(i0+k)*13+r*171,px=(k-1)*g-(o%g)+(az(s)-.5)*g*.35,py=y0+(az(s+5)-.5)*g*.35-Math.abs(Math.sin(t*2.4+az(s)*6))*g*.09;
        x.fillStyle=`rgb(${c},${c},${c})`;x.beginPath();x.arc(px,py,g*.25,0,TAU);x.fill();x.beginPath();x.moveTo(px-g*.5,h+4);x.lineTo(px-g*.46,py+g*.62);x.quadraticCurveTo(px-g*.42,py+g*.33,px,py+g*.31);x.quadraticCurveTo(px+g*.42,py+g*.33,px+g*.46,py+g*.62);x.lineTo(px+g*.5,h+4);x.fill();
        if(r>1&&az(s+21)>.86){const m=Math.sin(t*1.3+s)*g*.05,X=px+g*.42+m,Y=py-g*.62;x.strokeStyle=x.fillStyle;x.lineWidth=g*.15;x.lineCap='round';x.beginPath();x.moveTo(px+g*.4,py+g*.55);x.lineTo(X,Y);x.stroke();x.fillStyle='#0b0b0b';x.fillRect(X-g*.13,Y-g*.36,g*.26,g*.46);x.fillStyle=`rgba(255,226,150,${.75+.25*Math.sin(t*3+s)})`;x.fillRect(X-g*.095,Y-g*.32,g*.19,g*.38)}const f=(t*.6+az(s+11)*13)%13;if(f<.13)F.push([px+g*.2,py+g*.1,g,1-f/.13])}}
    for(const[px,py,g,k]of F){const R=g*4.2,G=x.createRadialGradient(px,py,0,px,py,R);G.addColorStop(0,`rgba(255,255,255,${k})`);G.addColorStop(.12,`rgba(255,255,255,${.75*k})`);G.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=G;x.fillRect(px-R,py-R,2*R,2*R)}}
};
const cuerdas=Array.from({length:6},()=>({a:0,t:0}));
let dib=null,dT=0;
function dibujar(id){dib=id;dT=performance.now();soltarCapas();D[id]?.nuevo?.();if(!dib)return;const q=now=>{if(dib!==id)return;const c=$('#dibujo');if(!c)return;if(scrollY<c.clientHeight&&!document.hidden){if(!raton.on||now-raton.on>2500){raton.x+=(.5+.35*Math.sin(now/1700)-raton.x)*.03;raton.y+=(.45+.3*Math.sin(now/1130)-raton.y)*.03}const tt=(now-dT)/1000+(quieto?3:0);if(D[id].propio)D[id](c,tt);else D[id](...lienzo(c),tt)}quieto?setTimeout(()=>q(performance.now()),1500):requestAnimationFrame(q)};requestAnimationFrame(q)}
addEventListener('pointermove',e=>{const c=$('#dibujo');if(!c||vista!=='galeria')return;const b=c.getBoundingClientRect();if(e.clientY>b.bottom)return;const x0=raton.x;raton.x=(e.clientX-b.left)/b.width;raton.y=(e.clientY-b.top)/b.height;raton.on=performance.now();
  if(dib==='musica')tocar(x0,raton.x)});
// Música: a lo ancho hay seis cuerdas invisibles, una por reflector
function tocar(a,b){const p=x=>cl(Math.floor(x*6),0,5);if(p(a)!==p(b))pulsar(p(b))}
function pulsar(i){cuerdas[i].t=(performance.now()-dT)/1000;if(esc)esc.toque=cuerdas[i].t;Son.cuerda(i,.22)}
addEventListener('pointerdown',e=>{if(dib==='musica'&&e.target.closest?.('.portada')){const b=$('#dibujo').getBoundingClientRect();raton.x=(e.clientX-b.left)/b.width;raton.on=performance.now();pulsar(cl(Math.floor(raton.x*6),0,5))}});

/* ---------- recuadro de enfoque: salta a la foto que mirás ---------- */
const af=$('#af');let afT,afF;
function enfocar(){
  if(vista!=='galeria')return;const m=innerHeight*.45;let q=null,d=1e9;
  for(const f of document.querySelectorAll('.foto.nitida')){const b=f.getBoundingClientRect(),k=Math.abs(b.top+b.height/2-m)+Math.abs(b.left+b.width/2-innerWidth/2)*.2;if(k<d){d=k;q=f}}
  if(!q||q===afF)return;afF=q;const b=q.getBoundingClientRect(),i=14;
  af.style.cssText=`transform:translate(${b.left+i}px,${b.top+scrollY+i}px);width:${b.width-2*i}px;height:${b.height-2*i}px`;af.className='va';clearTimeout(afT);afT=setTimeout(()=>{af.className='ok';afT=setTimeout(()=>af.className='',520)},380);
}
