"use strict";
/* Música y efectos hechos con sintetizador: no hay grabaciones ni descargas.
   La música es una melodía propia que se arma por compases; cada campamento tiene su escala, su pulso y su timbre. */
const Sonido=(()=>{
  let a=null,maestro,canalM,canalF,ruido,reloj=0,paso=0,cuando=0,tema=0,quiero=false,semilla=7,frase=[];
  const leer=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:v==='1'}catch(x){return d}};
  const op={musica:leer('musica',true),efectos:leer('efectos',true),vol:70};
  try{const v=localStorage.getItem('vol');if(v!==null)op.vol=Math.max(0,Math.min(100,+v||0))}catch(x){}
  let bajo=false;
  const hz=n=>440*Math.pow(2,(n-69)/12);

  function abrir(){
    if(a)return a;
    a=new AudioContext();
    maestro=a.createDynamicsCompressor();maestro.connect(a.destination);
    canalM=a.createGain();canalM.gain.value=0;canalM.connect(maestro);
    canalF=a.createGain();canalF.gain.value=.9;canalF.connect(maestro);
    ruido=a.createBuffer(1,a.sampleRate,a.sampleRate);
    const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    return a;
  }
  /** Una nota: onda, altura, momento, duración y volumen; hasta es la altura final, para deslizar. */
  function nota(canal,onda,f,t,dur,vol,hasta,ataque=.006){
    const o=a.createOscillator(),g=a.createGain();o.type=onda;o.frequency.setValueAtTime(f,t);
    if(hasta)o.frequency.exponentialRampToValueAtTime(hasta,t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+ataque);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(canal);o.start(t);o.stop(t+dur+.03);
  }
  function soplo(canal,t,dur,vol,f,hasta,q=1.2){
    const s=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain();s.buffer=ruido;s.loop=true;
    b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);if(hasta)b.frequency.exponentialRampToValueAtTime(hasta,t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+dur*.25);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.connect(b);b.connect(g);g.connect(canal);s.start(t,Math.random()*.5);s.stop(t+dur+.03);
  }
  const marimba=(c,n,t,v)=>{nota(c,'sine',hz(n),t,.5,v);nota(c,'sine',hz(n)*4,t,.09,v*.35)};

  /* ---------- música ---------- */
  // [tónica, escala, pulsos por minuto, acordes (grados de la escala), timbre]
  const ESTILOS=[
    [60,[0,2,4,7,9],96,[0,3,4,3],'marimba'],     // Bosque
    [62,[0,2,4,7,9],108,[0,4,3,4],'cuerda'],     // Isla
    [57,[0,3,5,7,10],80,[0,2,3,2],'flauta'],     // Noche
    [52,[0,3,5,7,10],104,[0,0,3,2],'marimba'],   // Volcán
    [65,[0,2,4,7,9],84,[0,3,0,4],'campana'],     // Nieve
    [55,[0,1,4,5,7,8,10],92,[0,1,0,3],'cuerda']  // Desierto
  ];
  const azar=()=>{semilla=(semilla*1103515245+12345)&0x7fffffff;return semilla/0x7fffffff};
  const grado=(e,g)=>{const n=e[1].length,k=((g%n)+n)%n;return e[0]+e[1][k]+12*Math.floor(g/n)};
  /** Dos compases de melodía que se repiten y se varían: así se recuerda y no cansa. */
  function inventar(){let g=5;frase=[];for(let i=0;i<16;i++){const suena=i%4===0||azar()<.42;if(suena){g+=Math.round(azar()*4-2);g=Math.max(3,Math.min(9,g))}frase.push(suena?g:null)}frase[15]=null;frase[0]=5}
  function toca(e,n,t,v){
    if(e[4]==='marimba')marimba(canalM,n,t,v);
    else if(e[4]==='cuerda'){nota(canalM,'triangle',hz(n),t,.45,v);nota(canalM,'triangle',hz(n)*2.003,t,.18,v*.3)}
    else if(e[4]==='flauta')nota(canalM,'sine',hz(n+12),t,.55,v*.75,0,.07);
    else{nota(canalM,'sine',hz(n+12),t,1.1,v*.6);nota(canalM,'sine',hz(n+12)*2.76,t,.4,v*.16)}
  }
  function compas(){
    if(!a||a.state!=='running')return;
    const e=ESTILOS[tema]||ESTILOS[0],medio=60/e[2]/2;
    if(cuando<a.currentTime)cuando=a.currentTime+.06;
    while(cuando<a.currentTime+.35){
      const i=paso%16,vuelta=Math.floor(paso/16),acorde=e[3][Math.floor(paso/8)%4];
      if(i===0&&(vuelta%8===0||!frase.length))inventar();
      const descanso=vuelta%8===7;                       // un respiro cada ocho vueltas
      if(!descanso&&frase[i]!=null)toca(e,grado(e,frase[i]+(vuelta%4===3&&i>7?1:0)),cuando,.13);
      if(i%8===0){for(const g of [0,2])nota(canalM,'triangle',hz(grado(e,acorde+g)),cuando,medio*8,.03,0,.25);if(vuelta%4>0)nota(canalM,'sine',130,cuando,.14,.2,48)}
      if(i%8===0)nota(canalM,'triangle',hz(grado(e,acorde)-12),cuando,medio*5,.13,0,.02);
      if(i%8===4)nota(canalM,'triangle',hz(grado(e,acorde+2)-12),cuando,medio*3,.08,0,.02);
      if(vuelta%4>0&&i%2===1)soplo(canalM,cuando,.05,.022,5200,0,2);
      if(vuelta%4>1&&i%8===4)soplo(canalM,cuando,.09,.05,900,300,1);
      if(tema===2&&i===10&&azar()<.35)for(let k=0;k<3;k++)nota(canalM,'sine',4100,cuando+k*.07,.04,.012); // grillo
      cuando+=medio*(paso%2?.94:1.06);paso++;
    }
  }
  function musica(si,t){
    if(t!=null&&t!==tema){tema=t;frase=[]}
    quiero=si;
    const va=si&&op.musica&&!document.hidden;
    if(!a&&va)try{abrir()}catch(x){}
    if(!a)return;
    canalM.gain.cancelScheduledValues(a.currentTime);canalM.gain.setTargetAtTime(va?op.vol/100*2.2*(bajo?.15:1):0,a.currentTime,va&&!bajo?.6:.12);
    if(va&&!reloj){a.resume();cuando=0;reloj=setInterval(compas,90)}
    if(!va&&reloj){clearInterval(reloj);reloj=0}
  }

  /* ---------- efectos ---------- */
  const F={
    toque(t){nota(canalF,'sine',420,t,.09,.09,760)},
    tecla(t){marimba(canalF,79,t,.1)},
    pagina(t){soplo(canalF,t,.16,.09,500,2400);nota(canalF,'sine',520,t+.03,.1,.05,700)},
    abre(t){soplo(canalF,t,.18,.05,400,1500)},
    error(t){nota(canalF,'triangle',250,t,.16,.16,190);nota(canalF,'triangle',200,t+.15,.22,.16,140)},
    huye(t){for(let i=0;i<5;i++)soplo(canalF,t+i*.07,.07,.1,1400+i*260,0,3);nota(canalF,'sine',700,t,.42,.08,1900)},
    red(t){soplo(canalF,t,.26,.24,2600,420,1);nota(canalF,'sine',210,t+.22,.16,.26,90)},
    moneda(t){nota(canalF,'square',988,t,.07,.035);nota(canalF,'square',1319,t+.07,.28,.035)},
    cofre(t){soplo(canalF,t,.3,.07,300,900,4);[72,76,79,84].forEach((n,i)=>marimba(canalF,n,t+.18+i*.06,.13))},
    atrapa(t){F.red(t);[67,72,76,79,84].forEach((n,i)=>{marimba(canalF,n,t+.3+i*.09,.17);nota(canalF,'triangle',hz(n-12),t+.3+i*.09,.2,.07)});
      [72,76,79].forEach(n=>nota(canalF,'triangle',hz(n),t+.8,.8,.07));for(let i=0;i<6;i++)F.moneda(t+.85+i*.11)},
    nivel(t){[60,64,67,72,67,72,76,79].forEach((n,i)=>{nota(canalF,'sawtooth',hz(n),t+i*.13,.22,.05);marimba(canalF,n+12,t+i*.13,.13)});[72,76,79,84].forEach(n=>nota(canalF,'triangle',hz(n),t+1.05,1.3,.08))},
    compra(t){F.moneda(t);[76,79,83,88].forEach((n,i)=>marimba(canalF,n,t+.16+i*.07,.14))},
    gira(t){for(let i=0,s=0;s<2.75;i++){nota(canalF,'square',1500,t+s,.02,.04);s+=.045+.32*Math.pow(s/2.75,2.4)}},
    conecta(t){[64,71,76,83].forEach((n,i)=>marimba(canalF,n,t+i*.12,.17));nota(canalF,'triangle',hz(76),t+.5,.9,.08)},
    duerme(t){[76,72,69,64].forEach((n,i)=>nota(canalF,'sine',hz(n),t+i*.28,.7,.09,0,.04))},
    alerta(t){[0,.22].forEach(x=>marimba(canalF,81,t+x,.16))}
  };
  /** Cada animal saluda con su voz: un par de sonidos cortos inventados. */
  const VOCES={zorro:[[760,1150,.09],[900,560,.13]],oso:[[130,88,.3]],gato:[[620,980,.14],[980,540,.22]],conejo:[[1500,1900,.05],[1700,2100,.05]],
    mapache:[[540,700,.06],[620,800,.06],[700,900,.08]],tigre:[[190,95,.38]],buho:[[420,370,.18],[400,340,.32]],persona:[[520,780,.1],[780,660,.14]]};
  F.voz=(t,animal)=>{let s=t;for(const [x,y,d] of VOCES[animal]||VOCES.zorro){nota(canalF,x<250?'sawtooth':'triangle',x,s,d,x<250?.1:.15,y,.012);s+=d+.04}};

  function suena(k,x){if(!op.efectos||!F[k])return;try{abrir();if(a.state!=='running')a.resume();F[k](a.currentTime+.01,x)}catch(e){}}
  function poner(k,v){op[k]=v;try{localStorage.setItem(k,v?'1':'0')}catch(x){}musica(quiero)}
  /** Deja la música de fondo muy baja mientras una voz habla. */
  function baja(si){bajo=si;musica(quiero)}
  function volumen(v){op.vol=+v;try{localStorage.setItem('vol',v)}catch(x){}musica(quiero)}
  document.addEventListener('visibilitychange',()=>{if(!a)return;musica(quiero);if(document.hidden)setTimeout(()=>{if(document.hidden)a.suspend()},200);else a.resume()});
  // El primer toque despierta el audio.
  document.addEventListener('pointerdown',()=>{try{const nuevo=!a;abrir();if(a.state!=='running')a.resume();if(nuevo)musica(quiero)}catch(x){}},{capture:true});
  return {suena,musica,poner,baja,volumen,op};
})();
