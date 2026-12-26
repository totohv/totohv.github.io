const $=s=>document.querySelector(s), cl=(x,a,b)=>Math.min(b,Math.max(a,x)), url=f=>`f/${f}`;
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;let vista='inicio';
/* Las fotos viajan cortadas en piezas mezcladas; acá se rearman en un lienzo. El archivo suelto no sirve. */
const PZ=64;
function orden(n,s){const a=Array.from({length:n},(_,i)=>i);let x=s%2147483647||1;for(let i=n-1;i>0;i--){x=x*48271%2147483647;const j=x%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
async function revelar(f){
  const im=new Image();im.src=url(f);await im.decode();
  const[w,h]=SITIO.d[f],c=document.createElement('canvas');c.width=w;c.height=h;
  const x=c.getContext('2d'),k=im.naturalWidth/PZ,m=k*im.naturalHeight/PZ,o=orden(m,parseInt(f)*7919+13);
  for(let i=0;i<m;i++){const s=o[i];x.drawImage(im,s%k*PZ,(s/k|0)*PZ,PZ,PZ,i%k*PZ,(i/k|0)*PZ,PZ,PZ)}
  return c;
}
// dibuja la foto rearmada dentro de un lienzo, cubriéndolo
function cubrir(c,o,px=50,py=50){const d=Math.min(2.5,devicePixelRatio||1),w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(!w||!h)return;c.width=w;c.height=h;const x=c.getContext('2d'),e=Math.max(w/o.width,h/o.height);x.imageSmoothingQuality='high';x.drawImage(o,(w-o.width*e)*px/100,(h-o.height*e)*py/100,o.width*e,o.height*e)}
// parámetros reales con que se sacó la foto
const datos=f=>SITIO.e[f]||null, parametros=f=>{const e=datos(f);return e?[e.l&&e.l+' mm',e.f&&'f/'+e.f,e.v&&e.v+' s',e.i&&'ISO '+e.i].filter(Boolean):[]};
for(const k of['contextmenu','dragstart'])addEventListener(k,e=>e.preventDefault());
