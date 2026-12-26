/* Portadas de Autos, Música y Deporte, hechas con las fotos de Totó.
   k/N.webp es la silueta de la foto N: sirve para separar al protagonista del fondo, y todo se arma en el navegador */
const lz=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));const x=c.getContext('2d');x.imageSmoothingQuality='high';return[c,x]};
const CAPAS={};
// al cambiar de tema se libera la memoria: los celulares tienen poca para lienzos
function soltarCapas(){for(const k in CAPAS){for(const c of Object.values(CAPAS[k]))if(c?.getContext)c.width=c.height=0;delete CAPAS[k]}calle=rafaga=esc=null}
// {foto, sujeto, fondo}: el fondo sale con el hueco del sujeto rellenado con lo que tiene alrededor. W: ancho al que se trabaja
async function capas(n,W,pelota,barrido){
  const id=n+'-'+W;if(CAPAS[id])return CAPAS[id];
  const im=new Image();im.src=`k/${n}.webp`;const[o]=await Promise.all([revelar(n+'.jpg'),im.decode()]),H=W*o.height/o.width,e=W/o.width;
  const[foto,a]=lz(W,H);a.drawImage(o,0,0,W,H);o.width=0;
  const[sujeto,b]=lz(W,H);b.drawImage(im,0,0,W,H);const r={foto,sujeto,W,H};
  if(pelota){const[X,Y,R]=pelota.map(v=>v*e);b.globalCompositeOperation='destination-out';b.beginPath();b.arc(X,Y,R*1.12,0,TAU);b.fill();const[c,p]=lz(R*2,R*2);p.beginPath();p.arc(R,R,R*.985,0,TAU);p.clip();p.drawImage(foto,R-X,R-Y);r.pelota=c;r.px=X;r.py=Y;r.pr=R}
  b.globalCompositeOperation='source-in';b.drawImage(foto,0,0);
  const fw=Math.min(W,900),fh=fw*H/W,[f,c]=lz(fw,fh);c.drawImage(foto,0,0,fw,fh);c.globalCompositeOperation='destination-out';const g=fw*.012;
  for(let i=0;i<12;i++)c.drawImage(im,Math.cos(i*TAU/12)*g,Math.sin(i*TAU/12)*g,fw,fh);c.drawImage(im,0,0,fw,fh);
  const N=[f];while(N[N.length-1].width>3){const u=N[N.length-1],[v,y]=lz(u.width/2,barrido?u.height:u.height/2);y.drawImage(u,0,0,v.width,v.height);N.push(v)}
  let q=N.pop();{const y=q.getContext('2d');for(let i=0;i<7;i++)y.drawImage(q,0,0)}
  while(N.length){const u=N.pop(),[v,y]=lz(u.width,u.height);y.drawImage(q,0,0,v.width,v.height);if(N.length)for(let i=0;i<2;i++)y.drawImage(u,0,0);else y.drawImage(u,0,0);q=v}
  r.fondo=q;return CAPAS[id]=r}
const sale=x=>1-Math.pow(1-cl(x,0,1),3),entra=x=>Math.pow(cl(x,0,1),3),anchoFoto=w=>Math.min(1920,Math.round(w*Math.min(2,devicePixelRatio||1)/100)*100);
// marcas de enfoque del visor y datos reales de la toma
function visor(x,a,b,c,d,o){const l=Math.min(c-a,d-b)*.13;x.globalAlpha=o;x.strokeStyle='#ffb52e';x.lineWidth=2;x.beginPath();for(const[X,Y,s,u]of[[a,b,1,1],[c,b,-1,1],[a,d,1,-1],[c,d,-1,-1]]){x.moveTo(X+s*l,Y);x.lineTo(X,Y);x.lineTo(X,Y+u*l)}x.stroke();x.globalAlpha=1}
function toma(x,X,Y,n,o,tam){const p=parametros(n+'.jpg');if(!p.length)return;x.globalAlpha=o;x.font=`600 ${tam}px "Sofia Sans Semi Condensed","Arial Narrow",sans-serif`;x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=8;x.fillText(p.join('   '),X,Y);x.shadowBlur=0;x.shadowColor='transparent';x.globalAlpha=1}

/* Autos: un barrido. La cámara sigue a cada auto con la calle corrida atrás, y al sacar la foto aparece la toma real */
const BARRIDO=[{n:13,x:.0,y:.55},{n:12,x:.1,y:.55},{n:14,x:.2,y:.55}];let calle=null;
D.autos=Object.assign(function(x,w,h,t){
  if(!calle){calle={i:0,f:'corre',t0:t,d:0,ta:t,q:[],tira:null};const C=calle,W=anchoFoto(Math.max(w,h*1.5));(async()=>{for(const b of BARRIDO){try{const c=await capas(b.n,W,null,true);if(calle!==C)return;
C.q.push({...b,c})}catch{}}
    // calle corrida: los fondos de las tres tomas, uno a continuación del otro, sin costuras y bien movidos
    const n=C.q.length,T=512,M=T*n,[a,A]=lz(M,360);if(!n)return;
    for(let k=n-1;k>=-1;k--){const c=C.q[(k+n)%n].c.fondo,[p,P]=lz(T*1.25,360);P.drawImage(c,0,0,T*1.25,360);P.globalCompositeOperation='destination-out';const g=P.createLinearGradient(T,0,T*1.25,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');P.fillStyle=g;P.fillRect(T,0,T*.25+1,360);A.drawImage(p,k*T,0)}
    let u=a;for(const paso of[36,18,9]){const[v,V]=lz(M,360);for(let q=0;q<8;q++){V.globalAlpha=1/(q+1);const o=(q-3.5)*paso/4;for(const m of[-M,0,M])V.drawImage(u,o+m,0)}u=v}
    if(calle===C)C.tira=u})()}
  const C=calle,dt=cl(t-C.ta,0,.05);C.ta=t;x.fillStyle='#2a2418';x.fillRect(0,0,w,h);if(!C.q.length){C.t0=t;return}
  C.i%=C.q.length;const A=C.q[C.i],ed=t-C.t0,e=Math.max(w/A.c.W,h/A.c.H),W=A.c.W*e,H=A.c.H*e,X0=-(W-w)*A.x,Y0=-(H-h)*A.y;
  // etapas: corre (entra y se mantiene), frena (se dispara), quieta (la foto), sigue (se va)
  const pasa=f=>{C.f=f;C.t0=t};
  if(C.f==='corre'&&ed>3.4&&!quieto&&C.tira)pasa('frena');else if(C.f==='frena'&&ed>.8){pasa('quieta');if(C.mia){Son.obturador();C.mia=0}}else if(C.f==='quieta'&&ed>2.8&&!quieto&&C.q.length>1)pasa('sigue');else if(C.f==='sigue'&&ed>.75){C.i=(C.i+1)%C.q.length;C.v=1;pasa('corre')}
  const s=t-C.t0,v=C.f==='corre'?1:C.f==='frena'?1-sale(s/.8):C.f==='quieta'?0:entra(s/.75);C.d+=dt*v*W*1.35;
  let cx=0;if(C.f==='corre'&&C.v)cx=-(1-sale(s/1.1))*W*1.1;if(C.f==='sigue')cx=entra(s/.75)*W*1.15;
  if(C.f!=='quieta'){ // calle corrida: las tres tomas del mismo lugar, una atrás de la otra
    if(C.tira){const L=C.q.length*W,o=C.d%L;for(const m of[-o,L-o])if(m<w&&m+L>0)x.drawImage(C.tira,m,Y0,L+1,H)}else x.drawImage(A.c.fondo,X0,Y0,W,H)
  }
  const real=C.f==='frena'?cl(s/.45,0,1):C.f==='sigue'?1-cl(s/.4,0,1):C.f==='quieta'?1:0;
  if(real>0&&C.f!=='quieta'){const r=C.f==='frena'?(1-sale(s/.6))*W*.8:-entra(s/.75)*W*1.6;x.globalAlpha=real;for(const k of[-1,0,1]){const X=X0+r+k*W;if(X>w||X+W<0)continue;x.save();if(k){x.translate(X+W,Y0);x.scale(-1,1);x.drawImage(A.c.fondo,0,0,W+1,H)}else x.drawImage(A.c.fondo,X,Y0,W+1,H);x.restore()}x.globalAlpha=1}
  const z=C.f==='quieta'?1+.025*s/2.8:1;
  if(C.f==='quieta'){x.save();x.translate(w/2,h/2);x.scale(z,z);x.translate(-w/2,-h/2);x.drawImage(A.c.foto,X0,Y0,W,H);x.restore();
    const l=1-cl(s/.28,0,1);if(l>0){x.fillStyle=`rgba(255,255,255,${.75*l})`;x.fillRect(0,0,w,h)}
    toma(x,w<700?18:32,h-(w<700?14:22),A.n,cl((s-.25)/.3,0,1),w<700?15:19)}
  else{const bo=v*(Math.sin(t*23)*.7+Math.sin(t*9.7)*1.1)*W/1300,Y=Y0+H*(A.n===12?.765:A.n===13?.755:.765),g=x.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(12,11,12,.78)');g.addColorStop(.6,'rgba(12,11,12,.5)');g.addColorStop(1,'rgba(12,11,12,0)');x.save();x.translate(X0+cx+W*(A.n===12?.42:A.n===13?.44:.42),Y-H*.028);x.scale(W*.42,H*.06);x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore();
    const M=Math.abs(cx)>1?6:1,ve=C.f==='sigue'?W*.05*v:W*.02;for(let k=0;k<M;k++){x.globalAlpha=1/(k+1);x.drawImage(A.c.sujeto,X0+cx+(k-(M-1)/2)*ve/M,Y0+bo,W,H)}x.globalAlpha=1;
    if(C.f==='frena'&&s>.55){x.globalAlpha=cl((s-.55)/.2,0,1);x.drawImage(A.c.foto,X0,Y0,W,H);x.globalAlpha=1}
    if(C.f==='frena')visor(x,w*.06,h*.2,w*.94,h*.93,cl(s/.25,0,1))}
},{nuevo(){calle=null},toca(){const C=calle;if(!C?.q.length)return;if(C.f==='corre'){C.f='frena';C.t0=C.ta;C.mia=1}else if(C.f==='quieta'&&C.q.length>1){C.f='sigue';C.t0=C.ta}}});

/* Deporte: la jugada llega movida y se congela en el instante exacto en que se sacó la foto.
   de: de dónde viene el cuerpo (en anchos de foto); b: pelota en la foto (centro y radio); v: de dónde viene la pelota */
const JUGADAS=[{n:68,x:.5,y:.36,de:[-.2,.16],s:.22},{n:75,x:.62,y:.3,de:[0,.1],s:.16,b:[1333,600,81],v:[-.19,.2]},{n:64,x:.62,y:.62,de:[-.3,.02],s:.05},{n:72,x:.42,y:.3,de:[0,.09],s:.16,b:[594,529,89],v:[.24,.17]}];
let rafaga=null;
D.deporte=Object.assign(function(x,w,h,t){
  const N=w<700?1:w<1100?3:4;
  if(!rafaga||rafaga.N!==N){rafaga={N,q:[],sig:0,cual:0,p:[],f:-9,ta:t,mo:null};const R=rafaga,W=anchoFoto(Math.max(w/N,h/1.5)*1.08);(async()=>{for(const j of JUGADAS){try{const c=await capas(j.n,W,j.b);if(rafaga!==R)return;R.q.push({...j,c})}catch{}}})()}
  const R=rafaga;R.ta=t;x.fillStyle='#0d1c3f';x.fillRect(0,0,w,h);
  const g=N>1?6:0,pw=(w-g*(N-1))/N,L=N>1?Math.min(N,R.q.length):Math.min(1,R.q.length);
  if(N>1){while(R.p.length<L)R.p.push({t0:t+R.p.length*.35})}else if(L&&!R.p.length)R.p=[{t0:t}];
  R.pw=pw;R.g=g;
  if(!quieto&&t>R.sig&&L){R.sig=t+(N>1?2.3:4.4);if(R.va){if(N>1)R.p[R.cual=(R.cual+1)%L].t0=t;else if(R.q.length>1){R.cual=(R.cual+1)%R.q.length;R.p[0].t0=t}}R.va=1}
  for(let k=0;k<L;k++){const j=R.q[N>1?k:R.cual%R.q.length],s=quieto?9:t-R.p[k].t0,X=k*(pw+g),c=j.c;if(s<0)continue;
    x.save();x.beginPath();x.rect(X,0,pw,h);x.clip();
    const mv=cl(s/.95,0,1),u=sale(mv),fr=s-.95,e=Math.max(pw/c.W,h/c.H)*1.08*(1+.035*sale(Math.max(0,fr)/4)),W=c.W*e,H=c.H*e,mx=(raton.x-.5)*W*.02,my=(raton.y-.5)*W*.015,X0=X+cl(pw/2-W*j.x,pw-W+W*.03,-W*.03),Y0=cl(h/2-H*(j.y+.08),h-H+W*.02,-W*.02);
    // fondo: la cámara acompaña y se frena
    const fd=(1-u)*W*.1*Math.sign(j.de[0]||j.v?.[0]*-1||1),M=fr<0?7:1,du=(1-mv)*(1-mv);
    if(fr>=0)x.drawImage(c.foto,X0+mx,Y0+my,W,H);else{
    for(let i=0;i<M;i++){x.globalAlpha=1/(i+1);const z=1+.04*(1-u);x.drawImage(c.fondo,X0+mx+fd*(1+(i/M)*.35)-W*(z-1)/2,Y0+my-H*(z-1)/2,W*z,H*z)}
    // cuerpo: salta en arco, movido como en una foto lenta
    const cu=q=>{const v=1-q;return[j.de[0]*v*W,(j.de[1]*v*v)*W]},K=fr<0?9:1;
    for(let i=0;i<K;i++){const[a,b]=cu(cl(u-i*.028*(1.2-mv),0,1));x.globalAlpha=1/(i+1);x.drawImage(c.sujeto,X0+mx+a,Y0+my+b,W,H)}x.globalAlpha=1;
    if(c.pelota){const r=c.pr*e,q=cl(s/1.02,0,1),pe=z=>[X0+mx+c.px*e+j.v[0]*W*(1-z),Y0+my+c.py*e+j.v[1]*W*(1-z)*(1-z)*1.0],P=fr<0?8:1,vuelta=fr<0?(1-q)*-5:0;
      for(let i=0;i<P;i++){const[a,b]=pe(cl(sale(q*.9)/sale(.9)-i*.022*(1.15-q),0,1));x.globalAlpha=1/(i+1);x.save();x.translate(a,b);x.rotate(vuelta);x.drawImage(c.pelota,-r,-r,r*2,r*2);x.restore()}x.globalAlpha=1}}
    if(fr<0){const o=cl((s-.35)/.2,0,1),z=1.25-.25*u;visor(x,X+pw*.5-pw*.36*z,h*.5-h*.36*z,X+pw*.5+pw*.36*z,h*.5+h*.36*z,o*.9)}
    else{if(R.mia===k&&fr>=0){R.mia=null;Son.obturador()}const l=1-cl(fr/.3,0,1);if(l>0){x.fillStyle=`rgba(255,255,255,${.8*l*l})`;x.fillRect(X,0,pw,h)}
      const G=x.createLinearGradient(0,h*.82,0,h);G.addColorStop(0,'rgba(8,16,40,0)');G.addColorStop(1,'rgba(8,16,40,.6)');x.fillStyle=G;x.fillRect(X,h*.82,pw,h*.18);toma(x,X+(N>1?16:18),h-(N>1?18:14),j.n,cl((fr-.25)/.3,0,1),N>1?Math.min(18,pw/17):15)}
    x.restore()}
},{nuevo(){rafaga=null},toca(X){const R=rafaga;if(!R?.p.length)return;const c=$('#dibujo'),k=R.N>1?Math.min(R.p.length-1,Math.floor(X*c.clientWidth/(R.pw+R.g))):0;if(R.N===1&&R.q.length>1)R.cual=(R.cual+1)%R.q.length;R.p[k].t0=R.ta;R.mia=k;R.sig=R.ta+(R.N>1?2.6:5)}});

/* Música: la foto entera, y las luces del escenario prendiéndose detrás del músico. Al tocar suena una cuerda y se prende esa luz */
const TONO=['255,150,70','120,190,255','255,214,160','90,150,255','255,120,60','190,215,255'],ARP=[[0,3,2,4,3,5,4,3],[1,3,2,5,4,3,2,4],[0,2,4,3,5,2,3,4],[1,4,3,5,2,4,3,5]],RECITAL=[{n:46,x:.5,y:.45},{n:48,x:.55,y:.5},{n:51,x:.45,y:.4},{n:50,x:.52,y:.45},{n:49,x:.52,y:.4}];
let esc=null;
// en la compu la foto se funde con el escenario: se apagan los costados
const orilla=c=>{if(c.orilla)return c.orilla;const[o,y]=lz(c.W,c.H);y.drawImage(c.foto,0,0);y.globalCompositeOperation='destination-out';for(const[a,b]of[[0,.2],[1,.8]]){const g=y.createLinearGradient(a*c.W,0,b*c.W,0);for(let i=0;i<=8;i++)g.addColorStop(i/8,`rgba(0,0,0,${(1+Math.cos(i/8*Math.PI))/2})`);y.fillStyle=g;y.fillRect(0,0,c.W,c.H)}return c.orilla=o};
D.musica=Object.assign(function(x,w,h,t){
  const ch=w<700;
  if(!esc){esc={q:[],n:0,cam:t,paso:-1,ta:t,t0:t,b:lz(1,1),v:lz(1,1),e:[0,0,0,0,0,0]};const S=esc,W=anchoFoto(ch?Math.max(w,h/1.5)*1.05:h*1.4);(async()=>{for(const r of RECITAL){try{const c=await capas(r.n,W);if(esc!==S)return;if(!S.q.length)S.cam=S.ta;S.q.push({...r,c})}catch{}}})()}
  const S=esc,dt=cl(t-S.ta,0,.05);S.ta=t;x.fillStyle='#040408';x.fillRect(0,0,w,h);if(!S.q.length)return;
  const p=Math.floor((t-S.t0)/.42);if(p!==S.paso){S.paso=p;if(t-(S.toque??-9)>1.6){cuerdas[ARP[(p>>3)%4][p%8]].t=t}}
  if(t-S.cam>6.5&&S.q.length>1&&!quieto){S.ant=S.n;S.n=(S.n+1)%S.q.length;S.cam=t;for(const c of cuerdas)c.t=t}
  const E=cuerdas.map((c,i)=>S.e[i]+=((c.t?Math.exp(-(t-c.t)*1.5):0)-S.e[i])*Math.min(1,dt*(c.t&&t-c.t<.15?22:6))),total=Math.min(1,E.reduce((a,b)=>a+b,0)/2);
  const ed=t-S.cam,k=cl(ed/.9,0,1),q=.34,W=Math.ceil(w*q),H=Math.ceil(h*q);
  const pinta=(A,al)=>{const c=A.c,e=(ch?Math.max(w/c.W,h/c.H)*1.05:h*1.95/c.H)*(1+.03*Math.min(1,ed/7)),iw=c.W*e,ih=c.H*e,X=ch?(w-iw)*A.x+(raton.x-.5)*8:w*.6-iw*.5+(raton.x-.5)*14,Y=(h-ih)*A.y;
    x.save();x.globalAlpha=al;x.drawImage(ch?c.foto:orilla(c),X,Y,iw,ih);
    // haces de luz, con el músico recortado para que pasen por detrás
    const[V,y]=S.b;if(V.width!==W||V.height!==H){V.width=W;V.height=H}y.globalCompositeOperation='source-over';y.clearRect(0,0,W,H);y.globalCompositeOperation='lighter';
    for(let i=0;i<6;i++){const f=E[i];if(f<.02)continue;const a=W*(ch?.02+.192*i:.06+.176*i),d=Math.sin(t*.35+i*1.9)*.22+(.55-a/W)*.75,LL=H*1.25,an=W*(ch?.17:.085);
      for(let j=0;j<9;j++){const z=1-j*.105,m=.028+.012*j;const g=y.createLinearGradient(a,0,a+Math.sin(d)*LL,LL);g.addColorStop(0,`rgba(${TONO[i]},${f*m*1.7})`);g.addColorStop(.35,`rgba(${TONO[i]},${f*m*.8})`);g.addColorStop(1,`rgba(${TONO[i]},0)`);y.fillStyle=g;y.beginPath();y.moveTo(a-1.5,-2);y.lineTo(a+1.5,-2);y.lineTo(a+Math.sin(d)*LL+an*z,LL);y.lineTo(a+Math.sin(d)*LL-an*z,LL);y.fill()}}
    y.globalCompositeOperation='destination-out';y.globalAlpha=.94;y.drawImage(c.sujeto,X*q,Y*q,iw*q,ih*q);y.globalAlpha=1;
    x.globalCompositeOperation='lighter';x.globalAlpha=al;x.imageSmoothingQuality='high';x.drawImage(V,0,0,w,h);
    // la luz también le pega al músico
    x.globalAlpha=al*total*.3;x.drawImage(c.sujeto,X,Y,iw,ih);x.restore()};
  if(k<1&&S.ant!=null)pinta(S.q[S.ant],1);pinta(S.q[S.n],k);
  x.globalCompositeOperation='lighter';
  for(let i=0;i<6;i++){const X=w*(ch?.02+.192*i:.06+.176*i),R=h*(.03+.09*E[i]),g=x.createRadialGradient(X,0,0,X,0,R);g.addColorStop(0,`rgba(255,255,255,${.12+.88*E[i]})`);g.addColorStop(.3,`rgba(${TONO[i]},${.08+.6*E[i]})`);g.addColorStop(1,`rgba(${TONO[i]},0)`);x.fillStyle=g;x.fillRect(X-R,0,2*R,R)}
  x.globalCompositeOperation='source-over';
  const g=x.createLinearGradient(0,h*.7,0,h);g.addColorStop(0,'rgba(4,4,8,0)');g.addColorStop(1,'#040408');x.fillStyle=g;x.fillRect(0,h*.7,w,h*.3+1);
},{nuevo(){esc=null;for(const c of cuerdas)c.t=0}});
