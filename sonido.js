"use strict";
/* Música y efectos hechos con sintetizador: no hay grabaciones ni descargas.
   Tres canciones propias, movidas, y seis arreglos: cada campamento tiene su escala, su pulso y su timbre. */
const Sonido=(()=>{
  let a=null,maestro,canalM,canalF,ruido,reloj=0,paso=0,cuando=0,tema=0,quiero=false;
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

  /* ---------- música: canción corta con batería, bajo, acordes y melodía ---------- */
  const MAYOR=[0,2,4,5,7,9,11],MENOR=[0,2,3,5,7,8,10],ARABE=[0,1,4,5,7,8,10];
  // Cada canción: parte A y parte B de 4 compases. Números = notas de la escala, '.' = silencio.
  const t=x=>x.split('|').map(c=>c.trim().split(/\s+/).map(v=>v==='.'?null:+v));
  const CANCIONES=[
    {aA:[0,4,5,3],A:t('4 . . 4 . 5 . 4 . . 2 . 4 . 7 .|8 . . 8 . 7 . 6 . . 4 . 6 . 8 .|9 . . 9 . 8 . 7 . . 5 . 7 . 9 .|7 . 5 . 3 . 5 . 7 . 7 . 8 . . .'),
     aB:[3,4,0,5],B:t('7 . 7 7 . 5 . 7 . . 9 . 7 . 5 .|8 . 8 8 . 6 . 8 . . 10 . 8 . 6 .|9 . 9 9 . 7 . 9 . . 11 . 9 . 7 .|9 . 8 . 7 . 5 . 7 . . . 7 7 7 .')},
    {aA:[0,5,2,6],A:t('4 . 4 . 2 . 4 . 7 . . 4 . . 2 .|5 . 5 . 4 . 5 . 7 . . 5 . . 7 .|6 . 6 . 4 . 6 . 9 . . 6 . . 4 .|8 . 8 . 6 . 8 . 10 . 8 . 6 . . .'),
     aB:[5,6,0,0],B:t('9 . . 9 . . 7 . 9 . 10 . 9 . 7 .|10 . . 10 . . 8 . 10 . 11 . 10 . 8 .|11 . . 11 . . 9 . 11 . 9 . 7 . 4 .|7 . 7 . 4 . 2 . 4 . . . 4 4 4 .')},
    {aA:[0,3,4,0],A:t('7 . 4 . 2 . 4 . 7 . 7 . 9 . 7 .|7 . 5 . 3 . 5 . 7 . 7 . 10 . 7 .|8 . 6 . 4 . 6 . 8 . 8 . 11 . 8 .|9 . 9 . 8 . 8 . 7 . . . . . . .'),
     aB:[5,3,0,4],B:t('9 . 7 . 5 . 9 . . 9 . 9 8 . 7 .|10 . 7 . 5 . 10 . . 10 . 10 9 . 7 .|11 . 9 . 7 . 11 . . 11 . 11 9 . 7 .|8 . 8 . 6 . 8 . 11 . . . 8 8 8 .')}
  ];
  // [tónica, escala, pulsos por minuto, canción, timbre]
  const ESTILOS=[
    [60,MAYOR,126,0,'pluma'],    // Bosque
    [62,MAYOR,132,2,'marimba'],  // Isla
    [57,MENOR,128,1,'neon'],     // Noche
    [52,MENOR,138,1,'neon'],     // Volcán
    [65,MAYOR,130,2,'campana'],  // Nieve
    [55,ARABE,124,0,'pluma']     // Desierto
  ];
  const FORMA=['A','A','B','A','B','B'];                      // 24 compases y vuelve a empezar
  const grado=(e,g)=>{const n=e[1].length,k=((g%n)+n)%n;return e[0]+e[1][k]+12*Math.floor(g/n)};
  function toca(e,n,t,v){
    const q=e[4];
    if(q==='marimba')marimba(canalM,n,t,v*1.25);
    else if(q==='campana'){nota(canalM,'triangle',hz(n),t,.32,v);nota(canalM,'sine',hz(n+12)*1.5,t,.18,v*.3)}
    else if(q==='neon'){nota(canalM,'sawtooth',hz(n),t,.2,v*.5);nota(canalM,'square',hz(n)*1.004,t,.2,v*.32)}
    else{nota(canalM,'square',hz(n),t,.17,v*.45);nota(canalM,'triangle',hz(n+12),t,.12,v*.4)}
  }
  const bombo=t=>{nota(canalM,'sine',150,t,.17,.42,44,.002)},
    caja=t=>{soplo(canalM,t,.13,.26,1900,1200,.7);nota(canalM,'triangle',210,t,.09,.12,130,.002)},
    platillo=(t,v)=>soplo(canalM,t,.045,v,8200,0,1.4);
  function compas(){
    if(!a||a.state!=='running')return;
    const e=ESTILOS[tema]||ESTILOS[0],c=CANCIONES[e[3]],dieciseis=60/e[2]/4;
    if(cuando<a.currentTime)cuando=a.currentTime+.06;
    while(cuando<a.currentTime+.35){
      const i=paso%16,bar=Math.floor(paso/16),parte=FORMA[Math.floor(bar/4)%6],b4=bar%4,intro=bar<2,final=b4===3,x=cuando+(i%2?dieciseis*.12:0),
        acorde=c['a'+parte][b4],m=c[parte][b4][i];
      if(i%4===0)bombo(x);
      if(i===4||i===12)caja(x);
      if(final&&parte==='B'&&i>11)caja(x);                     // redoble para volver
      if(i%4===2)platillo(x,.1);else if(i%2===1)platillo(x,.035);
      const bajo=[0,null,null,0,null,null,7,null,0,null,null,0,null,null,7,7][i];
      if(bajo!=null){const n=grado(e,acorde)-24+(bajo?12:0);nota(canalM,'triangle',hz(n),x,dieciseis*2.2,.34);nota(canalM,'square',hz(n),x,dieciseis*1.4,.05)}
      if(i%4===2)for(const g of [0,2,4])nota(canalM,'triangle',hz(grado(e,acorde+g)),x,.11,.06); // acordes a contratiempo
      if(!intro&&m!=null){toca(e,grado(e,m),x,.2);if(parte==='B'&&i%4===0)toca(e,grado(e,m-2),x,.09)}
      cuando+=dieciseis;paso++;
    }
  }
  function musica(si,t){
    if(t!=null&&t!==tema){tema=t;paso=0}
    quiero=si;
    const va=si&&op.musica&&!document.hidden;
    if(!a&&va)try{abrir()}catch(x){}
    if(!a)return;
    canalM.gain.cancelScheduledValues(a.currentTime);canalM.gain.setTargetAtTime(va?op.vol/100*1.4*(bajo?.15:1):0,a.currentTime,va&&!bajo?.6:.12);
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
