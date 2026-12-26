const T=SITIO.temas, N=[...T.map(t=>t.nombre),'Contacto'], n=N.length;
const parado=()=>innerWidth<innerHeight, movil=()=>innerWidth<800, tapa=i=>{const t=T[Math.min(i,T.length-1)];return i>=T.length?SITIO.contacto:parado()?t.v:t.h};
let tapada=false,vecinas=0,pos=0,meta=0,arrastra=null,pedido=0,nace=quieto?0:1,T0;

/* ---------- lente: desenfoque de verdad, los puntos de luz se vuelven círculos ---------- */
const cv=$('#lente'), gl=cv.getContext('webgl2',{alpha:false,antialias:false}), tex={};
let U;
if(gl){
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},P=gl.createProgram();
  gl.attachShader(P,sh(gl.VERTEX_SHADER,`#version 300 es
  out vec2 v;void main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*2.;v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}`));
  gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`#version 300 es
  precision highp float;in vec2 v;out vec4 c;uniform sampler2D t;uniform vec4 k;uniform vec2 px;uniform float r;
  void main(){vec2 u=k.xy+v*k.zw;if(r<.0008){c=vec4(texture(t,u).rgb,1);return;}
  vec3 s=vec3(0);float w=0.;float l=max(0.,log2(r*px.y/7.));
  for(int i=0;i<72;i++){float a=float(i)*2.39996,q=sqrt((float(i)+.5)/72.);
   vec3 x=textureLod(t,u+vec2(cos(a),sin(a))*q*r*vec2(px.y/px.x,1.),l).rgb;
   float g=.12+pow(dot(x,vec3(.3,.59,.11)),4.)*5.;s+=x*g;w+=g;}
  c=vec4(s/w,1);}`));
  gl.linkProgram(P);gl.useProgram(P);U={};for(const k of['k','px','r'])U[k]=gl.getUniformLocation(P,k);
}
function cargar(i){
  const f=tapa(i).f; if(tex[f])return tex[f];
  const o=tex[f]={ok:false};
  revelar(f).then(c=>{o.w=c.width;o.h=c.height;o.ok=true;
    if(gl){o.t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE)}else o.c=c;
    pintar()},()=>{delete tex[f]});
  return o;
}
function foto(){
  const i=cl(Math.round(pos),0,n-1), c=tapa(i), o=cargar(i), lejos=Math.min(1,Math.abs(pos-i)*2);
  let b=Math.max(lejos*.8,nace*.9);diafragma(quieto?0:lejos,pos*2.2); if(i===n-1)b=Math.max(b,.55);
  const p=(c.p||'50 50').split(' ').map(x=>x/100);
  if(!o.ok)return;
  if(!gl){cubrir(cv,o.c,p[0]*100,p[1]*100);cv.style.filter=b>.02?`blur(${b*24}px)`:'';return}
  const W=cv.clientWidth,H=cv.clientHeight,d=b>.01?Math.min(1,720/Math.max(W,H)):Math.min(2.5,devicePixelRatio||1),w=Math.round(W*d),h=Math.round(H*d);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  gl.viewport(0,0,w,h);
  const e=Math.max(W/o.w,H/o.h),kx=W/e/o.w,ky=H/e/o.h;
  gl.bindTexture(gl.TEXTURE_2D,o.t);
  gl.uniform4f(U.k,(1-kx)*p[0],(1-ky)*p[1],kx,ky);gl.uniform2f(U.px,o.w,o.h);gl.uniform1f(U.r,Math.pow(b,1.4)*.075*ky);
  gl.drawArrays(gl.TRIANGLES,0,3);
}

/* ---------- anillo: un cilindro que gira ---------- */
const aro=$('#aro'), ac=aro.firstChild, cx=ac.getContext('2d');
const paso=()=>cl(innerWidth*.36,132,230), radio=()=>Math.max(innerWidth*.56,300);
function anillo(){
  const W=innerWidth,H=ac.clientHeight,d=Math.min(2,devicePixelRatio||1);
  if(ac.width!==W*d||ac.height!==H*d){ac.width=W*d;ac.height=H*d}
  cx.setTransform(d,0,0,d,0,0);
  const R=radio(),S=paso(),M=W/2,alto=H*.6;
  cx.fillStyle='#191919';cx.fillRect(0,0,W,alto);cx.fillStyle='#0b0b0b';cx.fillRect(0,alto,W,H-alto);
  const lugar=s=>{const a=s/R;return Math.abs(a)>1.5?null:{x:M+R*Math.sin(a),c:Math.cos(a)}};
  const e=13,g0=((-pos*S)%e+e)%e;
  for(let s=-Math.ceil(R*1.5/e)*e+g0;s<R*1.5;s+=e){const q=lugar(s);if(!q||q.x<-20||q.x>W+20)continue;
    const an=8*q.c;cx.fillStyle='#262626';cx.fillRect(q.x-an/2,alto+9,an,H-alto-9);cx.fillStyle='#3a3a3a';cx.fillRect(q.x-an/2,alto+9,Math.max(1,1.6*q.c),H-alto-9)}
  cx.textAlign='center';cx.textBaseline='middle';const cual=Math.round(pos),t=W<800?23:25;
  for(let i=0;i<n;i++)for(let j=0;j<6;j++){const q=lugar((i+j/6-pos)*S);if(!q||(i===n-1&&j))continue;
    cx.globalAlpha=q.c;cx.fillStyle=!j&&i===cual?'#ffb52e':'#b9b6af';cx.fillRect(q.x-(j?.5:1),0,j?1:2,j?7:14)}
  for(let i=0;i<n;i++){const q=lugar((i-pos)*S);if(!q||q.x<-120||q.x>W+120)continue;
    cx.globalAlpha=cl(q.c*1.15-.15,0,1);cx.save();cx.translate(q.x,alto*.6);cx.scale(q.c,1);
    cx.font=`600 ${t}px "Sofia Sans Semi Condensed","Arial Narrow",sans-serif`;
    const an=cx.measureText(N[i]).width,z=Math.min(1,(S-18)/an);cx.scale(z,z);
    cx.fillStyle=i===cual?'#ffb52e':'#efece6';cx.fillText(N[i],0,0);cx.restore()}
  cx.globalAlpha=1;
}

/* ---------- movimiento ---------- */
function pintar(){if(!pedido)pedido=requestAnimationFrame(cuadro)}
let antes=0,marca=null,tocado=false;for(const k of['pointerdown','keydown'])addEventListener(k,()=>tocado=true,true);
function cuadro(t){
  pedido=0;const dt=Math.min(90,t-antes||16);antes=t;
  if(!arrastra){pos+=(meta-pos)*(quieto?1:1-Math.exp(-dt/95));if(Math.abs(meta-pos)<.002)pos=meta}
  if(nace&&!tapada&&cargar(cl(Math.round(pos),0,n-1)).ok)nace=Math.max(0,nace-Math.min(200,dt*1.5)/1500);
  if(vista!=='galeria')foto();
  const m6=Math.round(pos*6);if(m6!==marca){if(marca!==null&&tocado){Son.clic(m6%6===0);if(arrastra)navigator.vibrate?.(m6%6?3:9)}marca=m6}
  anillo();rotulo();
  if(pos!==meta||arrastra||(nace&&!tapada))pintar();if(!nace&&!vecinas){vecinas=1;ultimo=-1;rotulo()}
}
let ultimo=-1;
function rotulo(){
  const i=cl(Math.round(pos),0,n-1);document.body.classList.toggle('girando',vista==='inicio'&&Math.abs(pos-i)>.12);
  if(i===ultimo)return;ultimo=i;aro.setAttribute('aria-valuemax',n);aro.setAttribute('aria-valuenow',i+1);aro.setAttribute('aria-valuetext',N[i]);
  const t=T[i];$('#entrar').href='#'+(t?t.id:'contacto');$('#cuantas').textContent=t?`Ver ${t.partes.flatMap(p=>p.fotos).filter(x=>!x.vid).length} fotos${t.partes.some(p=>p.fotos.some(x=>x.vid))?' y un video':''}`:'Ver contacto';$('#par').textContent=t?parametros(tapa(i).f).join('   '):'';
  if(vista!=='galeria'&&!nace)for(const k of[i-1,i+1])if(k>=0&&k<n)cargar(k);
}
const ir=i=>{meta=cl(i,0,n-1);pintar()};
// al soltar el anillo: en el inicio solo cambia la foto; dentro de una galería abre el tema elegido
function soltar(){const i=Math.round(meta);if(vista!=='inicio'||i===n-1){const h='#'+(T[i]?T[i].id:'contacto');if(location.hash!==h)location.hash=h}}
function manija(el,ancho){
  let x0,p0,v,xa,ta,movio;
  el.addEventListener('pointerdown',e=>{if(e.button)return;x0=xa=e.clientX;p0=pos;v=0;ta=e.timeStamp;movio=false;arrastra={el}});
  addEventListener('pointermove',e=>{if(arrastra?.el!==el)return;const dx=e.clientX-x0;if(!movio&&Math.abs(dx)<6)return;if(!movio){movio=true;try{el.setPointerCapture(e.pointerId)}catch{}}
    v=.6*v+.4*(e.clientX-xa)/Math.max(1,e.timeStamp-ta);xa=e.clientX;ta=e.timeStamp;pos=cl(p0-dx/ancho(),-.3,n-.7);pintar()});
  const fin=e=>{if(arrastra?.el!==el)return;arrastra=null;
    if(!movio){meta=Math.round(pos);if(el===aro&&e.type==='pointerup'){const a=Math.asin(cl((e.clientX-innerWidth/2)/radio(),-1,1))*radio()/paso();ir(Math.round(pos+a));soltar()}pintar();return}
    el.dataset.movio=1;setTimeout(()=>delete el.dataset.movio,60);
    let m=Math.round(pos-v*130/ancho());if(m===Math.round(p0)&&Math.abs(pos-p0)>.18)m=Math.round(p0)+Math.sign(pos-p0);ir(m);soltar()};
  addEventListener('pointerup',fin);addEventListener('pointercancel',fin);
}
manija(aro,paso);manija($('#inicio'),()=>innerWidth*.62);
$('#entrar').addEventListener('click',e=>{if($('#inicio').dataset.movio)e.preventDefault()});
let ruedaM=0,trabado=0;
const girar=e=>{e.preventDefault();const k=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(e.timeStamp<trabado)return;ruedaM+=k;if(Math.abs(ruedaM)>40){ir(Math.round(meta)+Math.sign(ruedaM));ruedaM=0;trabado=e.timeStamp+380;soltar()}};
$('#inicio').addEventListener('wheel',girar,{passive:false});aro.addEventListener('wheel',girar,{passive:false});
addEventListener('keydown',e=>{
  const k={ArrowLeft:-1,ArrowRight:1}[e.key];
  if(!$('#grande').hidden){if(e.key==='Escape')cerrarFoto();else if(k)pasar(k);return}
  if(!$('#temas').hidden){if(e.key==='Escape')menu(false);return}
  if(k){e.preventDefault();ir(Math.round(meta)+k);soltar()}
  if(e.key==='Enter'&&document.activeElement===aro)location.hash=$('#entrar').getAttribute('href')});

/* ---------- galería ---------- */
let lista=[];
const boton=(x,w,h)=>{const k=lista.push(x)-1,c=x.vid?'#1b1b1b':SITIO.d[x.f][2];if(x.vid)return`<button class="foto" data-k="${k}" aria-label="Ampliar video ${k+1}" style="width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;background:${c}">${video(x)}</button>`;return`<button class="foto" data-k="${k}" aria-label="Ampliar foto ${k+1}" style="width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;background:${c}"><canvas data-f="${x.f}" role="img" aria-label="Foto de Tomás Hernández"></canvas></button>`};
const as=x=>x.w/x.h, fila=(f,h)=>`<div class="fila">${f.map(x=>boton(x,as(x)*h,h)).join('')}</div>`;
function componer(fs){
  let i=0,p=0,out='';const queda=()=>fs.length-i;
  if(movil()){ // celular: a lo ancho, y cada tanto dos verticales juntas
    const W=innerWidth,g=6;while(i<fs.length){const a=fs[i],b=fs[i+1];if(p%3===2&&b&&as(a)<1&&as(b)<1){out+=fila([a,b],(W-g)/(as(a)+as(b)));i+=2}else{out+=fila([a],W/as(a));i++}p++}return out}
  const g=14,W=innerWidth-64,H=innerHeight-124-40;
  const enFila=meta=>{let r=0,k=0;while(i+k<fs.length&&(k<2||r*meta<W*.8)){r+=as(fs[i+k]);k++}if(queda()-k===1&&as(fs[i+k])<1){r+=as(fs[i+k]);k++}const h=Math.min(H,(W-g*(k-1))/r);out+=fila(fs.slice(i,i+k),h);i+=k};
  while(i<fs.length){const q=queda(),m=p++%4;
    if(q===1||(m===2&&as(fs[i])>1.2)){out+=fila([fs[i]],Math.min(H,W/as(fs[i])));i++}
    else if(m===0&&q>=3){ // una grande con dos apiladas al lado
      const[a,b,c]=fs.slice(i,i+3),s=1/as(b)+1/as(c);let h=(W-g+g/s)/(as(a)+1/s);h=Math.min(h,H*1.06);const w2=(h-g)/s,G=boton(a,h*as(a),h),C=`<div class="col">${boton(b,w2,w2/as(b))+boton(c,w2,w2/as(c))}</div>`;
      out+=`<div class="fila">${p%8===1?G+C:C+G}</div>`;i+=3}
    else enFila(H*.56)}
  return out;
}
let mira,carga;
// videos: sin sonido y en bucle, corren solos mientras están cerca; con «corte» se funden entre vuelta y vuelta
const video=x=>`<video muted loop playsinline preload="none" disablepictureinpicture poster="v/${x.vid}.jpg" data-src="v/${x.vid}.mp4"${x.corte?' data-corte="1"':''} aria-label="Video de Tomás Hernández"></video>`;
function correr(v){v.muted=true;if(!v.getAttribute('src')){v.src=v.dataset.src;if(v.dataset.corte)v.ontimeupdate=()=>v.classList.toggle('corte',v.duration-v.currentTime<.7)}if(!quieto)v.play().catch(()=>{})}
async function llenar(c){if(c.tagName==='VIDEO')return correr(c);if(c.dataset.v)return;c.dataset.v=1;try{const o=await revelar(c.dataset.f);if(c.dataset.v&&c.isConnected){cubrir(c,o);c.classList.add('lista')}o.width=0}catch{delete c.dataset.v}}
function vaciar(c){if(c.tagName==='VIDEO'){c.pause();return}if(!c.dataset.v)return;delete c.dataset.v;c.classList.remove('lista');c.width=c.height=1}
const SOBRE=['retrato','naturaleza','autos'],PISO=['viajes','autos','musica','deporte','coberturas'];
function galeria(t){
  T0=t;lista=[];const s=T[T.indexOf(t)+1],con=t.partes.filter(p=>p.titulo).length>1;
  mira?.disconnect();carga?.disconnect();document.body.classList.toggle('sobre',SOBRE.includes(t.id));via.reset=true;
  $('#galeria').innerHTML=`<div class="portada ${t.id}${PISO.includes(t.id)?' piso':''}"><canvas id="dibujo" aria-hidden="true"></canvas><h2 aria-label="${t.nombre}">${[...t.nombre].map((l,i)=>`<span aria-hidden="true" style="--i:${i}">${l}</span>`).join('')}</h2></div>`
   +(con?`<div class="saltos">${t.partes.map((p,i)=>`<a href="#${t.id}" data-parte="${i}">${p.titulo}</a>`).join('')}</div>`:'')
   +t.partes.map((p,i)=>(p.titulo?`<h3 id="p${i}">${p.titulo}</h3>`:'')+componer(p.fotos)).join('')
   +(t.id==='viajes'?'<p class="cred">Mapas: © colaboradores de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>, Overture Maps</p>':'')+`<a class="otro" href="#${s?s.id:'contacto'}">Sigue<b>${s?s.nombre:'Contacto'}</b></a>`;
  mira=new IntersectionObserver(es=>{es.forEach(e=>e.target.classList.toggle('nitida',e.isIntersecting));enfocar()},{rootMargin:movil()?'-20% 0px -26% 0px':'-6% 0px -18% 0px'});
  carga=new IntersectionObserver(es=>es.forEach(e=>(e.isIntersecting?llenar:vaciar)(e.target.firstChild)),{rootMargin:'110% 0px'});
  $('#galeria').querySelectorAll('.foto').forEach(x=>{mira.observe(x);carga.observe(x)});afF=null;dibujar(t.id);
}
const bajarA=i=>scrollTo({top:$('#p'+i).getBoundingClientRect().top+scrollY-64,behavior:quieto?'auto':'smooth'});
$('#galeria').addEventListener('click',e=>{
  const a=e.target.closest('[data-parte]');if(a){e.preventDefault();const i=+a.dataset.parte;if(T0.id==='viajes'&&!quieto&&via.tiene(i))via.ir(i,()=>{const y=scrollY;setTimeout(()=>T0.id==='viajes'&&$('#p'+i)&&Math.abs(scrollY-y)<9&&bajarA(i),3200)});else bajarA(i);return}
  const f=e.target.closest('.foto');if(f)abrirFoto(+f.dataset.k)});

/* ---------- foto ampliada ---------- */
let cual=0,deDonde;const gr=$('#grande'),hoja=gr.querySelector('.hoja');
function iris(c,f){const[x,w]=lienzo(c),R=w/2-1;x.save();x.beginPath();x.arc(R+1,R+1,R,0,TAU);x.fillStyle='#e9e4d8';x.fill();x.clip();laminas(x,R+1,R+1,R*cl(1.25/f*1.02,.07,1),.3,R*6);x.restore()}
async function abrirFoto(k){
  cual=k;const x=lista[k],e=datos(x.f),p=parametros(x.f);if(gr.hidden)deDonde=document.querySelector(`.foto[data-k="${k}"]`);
  gr.hidden=false;document.documentElement.style.overflow='hidden';gr.classList.toggle('ancha',parado()&&x.w>x.h&&!x.vid);
  const ic=gr.querySelector('.ficha canvas');ic.hidden=!e?.f;if(e?.f)iris(ic,e.f);
  gr.querySelector('.ficha b').textContent=p.join('  ');gr.querySelector('.ficha span').innerHTML=[e?.c,e?.o].filter(Boolean).join('<br>')||`${k+1} de ${lista.length}`;
  gr.querySelector('.ant').disabled=!k;gr.querySelector('.sig').disabled=k===lista.length-1;
  if(x.vid){hoja.innerHTML=video(x);const v=hoja.firstChild;v.controls=true;v.setAttribute('controlslist','nodownload noremoteplayback');v.oncontextmenu=e=>e.preventDefault();v.onclick=e=>e.stopPropagation();correr(v);return}
  const o=await revelar(x.f);if(cual!==k||gr.hidden)return;hoja.replaceChildren(o);hoja.scrollLeft=(hoja.scrollWidth-hoja.clientWidth)/2;
}
const pasar=d=>{const k=cual+d;if(k>=0&&k<lista.length)abrirFoto(k)};
function cerrarFoto(){gr.hidden=true;hoja.replaceChildren();document.documentElement.style.overflow='';const f=document.querySelector(`.foto[data-k="${cual}"]`);if(f&&f!==deDonde)f.scrollIntoView({block:'center'});f?.focus({preventScroll:true})}
hoja.onclick=gr.querySelector('.cerrar').onclick=cerrarFoto;gr.querySelector('.ant').onclick=()=>pasar(-1);gr.querySelector('.sig').onclick=()=>pasar(1);
let ys=0;addEventListener('scroll',()=>{const y=scrollY;document.body.classList.toggle('pasada',y>innerHeight*.5);if(Math.abs(y-ys)>8){document.body.classList.toggle('baja',y>ys&&y>120&&y<document.documentElement.scrollHeight-innerHeight-160);ys=y}},{passive:true});

/* ---------- sonido ---------- */
const bs=$('#sonido'),verSon=()=>{bs.setAttribute('aria-pressed',Son.si);bs.title=Son.si?'Apagar sonido':'Prender sonido'};verSon();
bs.onclick=()=>{Son.si=!Son.si;verSon();try{localStorage.setItem('sonido',Son.si?'si':'no')}catch{}if(Son.si)Son.obturador()};
/* ---------- menú ---------- */
$('#temas').innerHTML=T.map(t=>`<a href="#${t.id}"><canvas data-f="${t.h.f}" data-p="${t.h.p||'50 50'}"></canvas>${t.nombre}</a>`).join('')+'<a class="ult" href="#contacto">Contacto</a>';
let minis=false;
async function miniaturas(){if(minis)return;minis=true;for(const c of $('#temas').querySelectorAll('canvas'))try{const o=await revelar(c.dataset.f);cubrir(c,o,...c.dataset.p.split(' ').map(Number));o.width=0}catch{}}
function menu(si){$('#temas').hidden=!si;$('#menu').textContent=si?'Cerrar':'Temas';$('#menu').setAttribute('aria-expanded',si);document.documentElement.style.overflow=si?'hidden':'';document.body.classList.toggle('con-menu',si);if(si)miniaturas()}
$('#menu').onclick=()=>menu($('#temas').hidden);
$('#temas').addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash===location.hash)menu(false)});

/* ---------- cambio de vista, con obturador ---------- */
const [c1]=$('#cortina').children;
function obturador(hacer){
  if(tocado)Son.obturador();if(quieto||!c1.animate){hacer();return}
  c1.animate([{transform:'translateY(-101%)'},{transform:'none'}],{duration:170,easing:'ease-in',fill:'forwards'}).finished.then(()=>{
    hacer();requestAnimationFrame(()=>requestAnimationFrame(()=>{c1.animate([{transform:'none'},{transform:'translateY(101%)'}],{duration:260,easing:'ease-out',fill:'forwards'})}))});
}
function mostrar(){
  const h=location.hash.slice(1),i=T.findIndex(t=>t.id===h),nueva=i>=0?'galeria':h==='contacto'?'contacto':'inicio';
  menu(false);if(!gr.hidden)cerrarFoto();
  vista=nueva;document.body.classList.toggle('en-galeria',nueva==='galeria');document.body.classList.remove('baja','pasada');
  $('#inicio').hidden=nueva!=='inicio';$('#galeria').hidden=nueva!=='galeria';$('#contacto').hidden=nueva!=='contacto';$('#visor').hidden=nueva==='galeria';
  scrollTo({top:0,behavior:'instant'});
  const r=document.body.style;
  if(i>=0){r.setProperty('--bg',T[i].fondo);r.setProperty('--ink',T[i].tinta);galeria(T[i]);meta=i}
  else{r.removeProperty('--bg');r.removeProperty('--ink');document.body.classList.remove('sobre');$('#galeria').innerHTML='';dibujar(null);if(nueva==='contacto')meta=n-1;else if(meta>=n-1){meta=0;pos=0}}
  document.title=(i>=0?T[i].nombre+', ':h==='contacto'?'Contacto, ':'')+'Tomás Hernández, fotografía';
  ys=0;ultimo=-1;pintar();
}
addEventListener('hashchange',()=>obturador(mostrar));
let an=innerWidth;addEventListener('resize',()=>{ultimo=-1;pintar();if(vista==='galeria'&&innerWidth!==an)galeria(T0);an=innerWidth});
if(location.hash.length>1){const i=T.findIndex(t=>'#'+t.id===location.hash);if(i>=0)pos=i}
if(!quieto&&!(location.hash.length>1)){tapada=true;entrada(()=>{tapada=false;pintar()})}
mostrar();document.fonts?.ready.then(pintar);document.fonts?.load('600 23px "Sofia Sans Semi Condensed"').then(pintar,()=>{});
