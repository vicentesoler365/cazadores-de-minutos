"use strict";
/* iPad y iPhone: el lado del niño en la web. Hace lo mismo que Datos, Principal y Enlace en Android,
   pero sin bloquear apps: una página no puede. Todo queda guardado en este equipo (localStorage 'hijo'). */
window.Nino=(({cuenta,pedido,BASE,TOKENS,K})=>{
  const LIBRE='libre',PEND='pendiente',HECHA='hecha';
  const fecha=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const hoy=()=>fecha(new Date()),azar=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;
  let ultimoId=0; // varias misiones creadas en el mismo instante no comparten número
  const mision=(nombre,minutos,icono,tipo,diaria=true,meta=0)=>({id:ultimoId=Math.max(Date.now()*1000,ultimoId+1),nombre,minutos,icono,tipo,meta,app:'',diaria,semanal:false,estado:LIBRE,dia:''});
  const nuevo=()=>({nombre:'',tema:0,cazador:{},comprados:[],cazados:0,saldo:0,diasCaza:[],mejorRacha:0,dias:{},fotos:{},subidas:{},aplicadas:[],historial:'',ruleta:true,ahorro:true,sorpresas:true,
    misiones:[mision('Hacer la cama',15,'🛏️','foto'),mision('Lavarse los dientes',5,'🪥','aviso'),mision('Ordenar la pieza',15,'🧸','foto'),mision('Hacer las tareas',30,'📚','aviso'),
      mision('Desafío de matemáticas',10,'🧮','mate'),mision('Jefe final: ordenar el clóset',60,'🐉','foto',false),mision('Leer 20 minutos',20,'📖','tiempo',true,20)]});
  let D=null,adulto=false,quien='',cuentas=null;
  try{D=JSON.parse(localStorage.getItem('hijo'))}catch(x){}
  const guardar=()=>{try{localStorage.setItem('hijo',JSON.stringify(D))}catch(x){window.aviso&&aviso('Este equipo no tiene espacio para guardar')}};

  // ---------- reglas del juego ----------
  const anotar=q=>{const d=new Date(),f=n=>String(n).padStart(2,'0');D.historial=[`${f(d.getDate())}/${f(d.getMonth()+1)} ${f(d.getHours())}:${f(d.getMinutes())}  ${q}${quien?'. Por '+quien:''}`,...D.historial.split('\n').filter(Boolean)].slice(0,30).join('\n')};
  const sumar=min=>{D.saldo=Math.max(0,D.saldo+min*60000)};
  const lunes=s=>{const [a,m,d]=s.split('-').map(Number),x=Date.UTC(a,m-1,d)/864e5;return x-((x+3)%7)};
  const estadoDe=m=>m.estado===HECHA&&(m.semanal?lunes(m.dia)!==lunes(hoy()):m.diaria&&m.dia!==hoy())?LIBRE:m.estado;
  const buscar=id=>D.misiones.find(m=>m.id===+id);
  const marcar=(m,estado)=>{m.estado=estado;m.dia=hoy();if(estado===HECHA)D.dias[m.id]=[...(D.dias[m.id]||[]).filter(x=>x!==hoy()),hoy()].slice(-8)};
  const nivel=c=>c>=800?'Leyenda':c>=300?'Cazador Experto':c>=100?'Explorador':'Aprendiz';
  const meta=c=>c>=800?0:c>=300?800:c>=100?300:100;
  const hojas=()=>D.hojas===undefined?D.cazados:D.hojas;
  function racha(){const d=new Date();if(!D.diasCaza.includes(fecha(d)))d.setDate(d.getDate()-1);let n=0;while(D.diasCaza.includes(fecha(d))){n++;d.setDate(d.getDate()-1)}return n}
  function quitarFoto(id){delete D.fotos[id];delete D.subidas[id]}
  function aprobar(m){
    if(!m||estadoDe(m)===HECHA)return;
    sumar(m.minutos);anotar(`Aprobada: ${m.nombre} (+${m.minutos} min)`);D.hojas=hojas()+m.minutos;D.cazados+=m.minutos;marcar(m,HECHA);quitarFoto(m.id);
    if(m.icono==='📖')D.leyo=true;D.diasCaza=[...D.diasCaza.filter(x=>x!==hoy()),hoy()].slice(-400);D.mejorRacha=Math.max(D.mejorRacha,racha());
  }
  const PRECIOS={'gorro:pirata':90,'gorro:vikingo':140,'gorro:mago':200,'gorro:corona':350,'herramienta:lazo':60,'herramienta:bumeran':110};
  function vestir(q){
    const x={},antes=D.cazador;
    for(const k of ['animal','pelaje','pelo','colorPelo','gorro','colorGorro','ropa','herramienta'])x[k]=/^[a-z0-9]{0,14}$/.test(q[k]||'')?q[k]||'':'';
    for(const k of ['apodo','grito'])x[k]=String(q[k]||'').trim().slice(0,28);
    for(const k of ['gorro','herramienta'])if(PRECIOS[k+':'+x[k]]&&!D.comprados.includes(k+':'+x[k]))x[k]=antes[k]||'';
    D.cazador=x;
  }
  const perfil=q=>{const n=String(q.nombre||'').trim().slice(0,20);if(n)D.nombre=n;D.tema=Math.max(0,Math.min(5,+q.tema||0));if(q.cazador)vestir(q.cazador)};
  function guardarMision(q,m){
    const nombre=String(q.nombre||'').trim().slice(0,40),min=+q.min,tipo=['foto','aviso','mate','tiempo'].includes(q.tipo)?q.tipo:'aviso';
    if(!nombre||!(min>=1&&min<=240))throw Error('Falta el nombre o los minutos (1 a 240)');
    if(tipo==='tiempo'&&!(q.meta>=1&&q.meta<=240))throw Error('Escribe cuántos minutos debe durar');
    if(!m)D.misiones.push(m=mision(nombre,min,'⭐',tipo));
    Object.assign(m,{nombre,minutos:min,tipo,meta:+q.meta||0,icono:q.icono||'⭐',diaria:q.repite==='diaria',semanal:q.repite==='semanal'});
  }
  const borrarMision=id=>{D.misiones=D.misiones.filter(m=>m.id!==+id);delete D.dias[id];quitarFoto(id)};
  const horaSorpresa=()=>15+[...hoy()].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)%4;
  const faltaCrono=()=>{const m=D.crono&&buscar(D.crono.id);return m?m.meta*60000-(Date.now()-D.crono.ini):0};
  /** Lo que pasa solo: reloj de minutos, cronómetro cumplido, premio del domingo y misión sorpresa. */
  function alDia(){
    const ahora=Date.now(),avisos=[];
    if(D.usando){D.saldo=Math.max(0,D.saldo-Math.max(0,ahora-D.usando));D.usando=ahora;if(!D.saldo){delete D.usando;avisos.push('Se acabó tu tiempo. ¡A cazar más!')}guardar()}
    if(D.crono){const m=buscar(D.crono.id);if(!m||m.tipo!=='tiempo'||estadoDe(m)!==LIBRE){delete D.crono;guardar()}else if(faltaCrono()<=0){delete D.crono;aprobar(m);avisos.push(`¡Presa atrapada! ${m.nombre} (+${m.minutos} min)`);guardar()}}
    const d=new Date();
    if(d.getDay()===0&&D.ahorro&&D.ahorroFecha!==hoy()){D.ahorroFecha=hoy();const min=Math.min(30,Math.floor(D.saldo/600000));if(min>0){sumar(min);anotar(`Premio por ahorrar: +${min} min`);avisos.push(`Premio por ahorrar: +${min} minutos`)}guardar()}
    const semana=new Date();semana.setDate(semana.getDate()-7);
    // Las de una sola vez ya cumplidas se quedan 7 días en el tablero.
    const vivas=D.misiones.filter(m=>(!m.vence||m.vence>ahora||estadoDe(m)===PEND)&&!(m.estado===HECHA&&!m.diaria&&!m.semanal&&m.dia<fecha(semana)));
    if(vivas.length!==D.misiones.length){D.misiones=vivas;guardar()}
    const h=horaSorpresa();
    if(D.sorpresas&&d.getHours()>=h&&d.getHours()<h+3&&D.sorpresaFecha!==hoy()){
      const ideas=[['Recoge 10 cosas del suelo','🧺',10],['Haz un dibujo para alguien','⭐',10],['Ayuda a poner la mesa','🍳',10],['Riega una planta','🌱',10],['Ordena tu mochila','📚',15],['Saca la basura','🗑️',15],['Juega 15 minutos al aire libre','⚽',15]],x=ideas[azar(ideas.length)];
      D.misiones.push(Object.assign(mision(x[0],x[2],x[1],'foto',false),{vence:ahora+3*3600000}));D.sorpresaFecha=hoy();avisos.push(`¡Misión sorpresa! ${x[0]}. Tienes 3 horas.`);guardar();
    }
    if(avisos.length&&window.aviso)aviso(avisos.join(' '));
  }

  // ---------- conexión con el teléfono del adulto ----------
  const sesion=()=>cuentas||(cuentas=(()=>{
    const toma=(uid,token,renovar,s)=>{Object.assign(D,{uid,token,renovar,vence:Date.now()+(s-60)*1000});guardar()};
    async function token(){
      if(!D.renovar){const r=await cuenta('signUp',{returnSecureToken:true});toma(r.localId,r.idToken,r.refreshToken,+r.expiresIn)}
      else if(Date.now()>=D.vence){const r=await pedido(TOKENS+'?key='+K,'POST','grant_type=refresh_token&refresh_token='+encodeURIComponent(D.renovar),'application/x-www-form-urlencoded');toma(r.user_id,r.id_token,r.refresh_token,+r.expires_in)}
      return D.token;
    }
    return async(metodo,ruta,dato)=>pedido(BASE+'/'+ruta+'.json?auth='+encodeURIComponent(await token()),metodo,dato===undefined?undefined:JSON.stringify(dato));
  })());
  const ruta=()=>`familias/${D.familia}/hijos/${D.uid}`;
  async function vincular(q){
    const nombre=String(q.nombre||'').trim().slice(0,20),codigo=String(q.codigo||'').trim();
    if(!nombre||!/^\d{8}$/.test(codigo))throw Error('MAL Falta el nombre o el código de 8 números');
    const db=sesion(),familia=await db('GET','codigos/'+codigo);
    if(!familia)throw Error('MAL Ese código no existe');
    D.familia=familia;
    try{await db('PUT',ruta(),{codigo,estado:{nombre,sinBloqueo:true}})}catch(x){delete D.familia;throw /^40[13]/.test(x.message)?Error('MAL El código venció. Pide uno nuevo.'):x}
    D.nombre=nombre;delete D.detalle;D.subidas={};guardar();sincronizar();
  }
  function aplicar(id,o){
    if(D.aplicadas.includes(id))return;
    const m=buscar(o.mision),pendiente=m&&estadoDe(m)===PEND,t=o.tipo;let dice='';
    if(t==='aprobar'&&pendiente){aprobar(m);dice=`¡Presa atrapada! ${m.nombre} (+${m.minutos} min)`}
    else if(t==='rechazar'&&pendiente){marcar(m,LIBRE);quitarFoto(m.id);anotar('Rechazada: '+m.nombre);dice='Inténtalo otra vez: '+m.nombre}
    else if(t==='tiempo'){const min=Math.max(-240,Math.min(240,+o.min||0));sumar(min);if(min>0){const r=D.regalo||{min:0};D.regalo={min:r.min+min,de:String(o.de||'').slice(0,20),motivo:String(o.motivo||'').slice(0,40)}}dice=`${o.motivo||'Adulto'}: ${min>0?'+':''}${min} min`;anotar(dice)}
    else if(t==='perfil')perfil(o);
    else if(t==='pin'&&/^\d{4,8}$/.test(o.pin)){D.pinNuevo=o.pin;anotar('PIN cambiado desde el teléfono')}
    else if(t==='mision'||t==='nueva'){try{guardarMision({...o,tipo:o.modo,repite:o.repite||(o.semanal?'semanal':o.diaria?'diaria':'una')},t==='mision'?m:null);if(!m)dice='Misión nueva: '+o.nombre}catch(x){anotar('No se pudo aplicar un cambio a distancia')}}
    else if(t==='borrar'&&m)borrarMision(m.id);
    else if(t==='reiniciar'){D.saldo=0;if(o.progreso){Object.assign(D,{cazados:0,hojas:0,comprados:[],diasCaza:[],mejorRacha:0,leyo:false});vestir(D.cazador)}anotar(o.progreso?'Progreso reiniciado':'Cofre en cero');dice=o.progreso?'Tu cacería empieza de nuevo':'Tu cofre quedó en cero'}
    else if(t==='ajustes')for(const k of ['ruleta','ahorro','sorpresas'])if(typeof o[k]==='boolean')D[k]=o[k];
    D.aplicadas=[...D.aplicadas,id].slice(-300);
    if(dice&&window.aviso)aviso(dice);
  }
  const resumen=m=>({id:m.id,nombre:m.nombre,min:m.minutos,estado:estadoDe(m),icono:m.icono,tipo:m.tipo,diaria:m.diaria,semanal:m.semanal,app:'',meta:m.meta||0,vence:m.vence||0});
  let ocupado=false,ultima=0,otra=false;
  async function sincronizar(){
    if(!D||!D.familia)return;if(ocupado){otra=true;return}
    ocupado=true;ultima=Date.now();
    try{
      const db=sesion(),ordenes=await db('GET',ruta()+'/ordenes')||{},ids=Object.keys(ordenes).sort();
      quien='';for(const id of ids){quien=String(ordenes[id].de||'').slice(0,20);aplicar(id,ordenes[id])}quien='';
      if(D.pinNuevo){const p=D.pinNuevo;delete D.pinNuevo;await ponerPin(p)}
      alDia();guardar();
      for(const id of ids)await db('DELETE',ruta()+'/ordenes/'+id);
      for(const m of D.misiones)if(estadoDe(m)===PEND&&D.fotos[m.id]&&!D.subidas[m.id]){await db('PUT',ruta()+'/fotos/'+m.id,D.fotos[m.id]);D.subidas[m.id]=true;guardar()}
      await db('PATCH',ruta(),{estado:{nombre:D.nombre,avatar:'🦊',sinBloqueo:true,cazados:D.cazados,racha:racha(),tema:D.tema,cazador:D.cazador,comprados:D.comprados,disponible:D.saldo,misiones:D.misiones.map(resumen),app:'7.1',actualizado:Date.now()}});
      const detalle={ajustes:{todas:false,ruleta:D.ruleta,ahorro:D.ahorro,sorpresas:D.sorpresas,horarios:[]},historial:D.historial},huella=JSON.stringify(detalle);
      if(huella!==D.detalle){await db('PUT',ruta()+'/detalle',detalle);D.detalle=huella;guardar()}
    }catch(x){}
    finally{ocupado=false;if(otra){otra=false;sincronizar()}}
  }
  const pronto=()=>setTimeout(sincronizar,50);

  // ---------- PIN del adulto ----------
  const huella=async(pin,sal)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sal+pin)))].map(x=>x.toString(16).padStart(2,'0')).join('');
  async function ponerPin(pin){const sal=String(azar(1e9));D.pin={sal,h:await huella(pin,sal)};delete D.fallos;guardar()}
  const exigir=()=>{if(!adulto)throw Error('MAL Primero entra con tu PIN')};
  const libre=(id,tipo)=>{const m=buscar(id);if(!m||m.tipo!==tipo||estadoDe(m)!==LIBRE)throw Error('MAL Esa misión ya no está disponible');return m};

  // ---------- foto, solo con la cámara ----------
  function sacarFoto(q){
    const m=libre(q.id,'foto'),i=document.createElement('input');
    document.querySelectorAll('input.camara').forEach(x=>x.remove());
    Object.assign(i,{type:'file',accept:'image/*',className:'camara',hidden:true});i.setAttribute('capture','environment');
    i.onchange=async()=>{
      try{
        const img=await createImageBitmap(i.files[0]),k=Math.min(1,900/Math.max(img.width,img.height)),c=document.createElement('canvas');
        c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
        D.fotos[m.id]=c.toDataURL('image/jpeg',.6).split(',')[1];delete D.subidas[m.id];marcar(m,PEND);guardar();sincronizar();
        aviso('¡Foto enviada! Ahora la revisa un adulto.');refrescar(true);
      }catch(x){aviso('No pude usar esa foto. Prueba otra vez.')}finally{i.remove()}
    };
    document.body.append(i);i.click();
  }

  let mate=null,voz=0;
  function estado(){
    const e={modo:D&&D.pin?'hijo':'nuevo',adulto,sinBloqueo:true,control:undefined,version:null,codigoApp:'web',tema:0,misiones:[],mudo:false};
    if(!D||!D.pin)return e;
    alDia();if(Date.now()-ultima>8000&&!document.hidden)sincronizar();
    const dias=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return d});
    return Object.assign(e,{nombre:D.nombre,avatar:'🦊',tema:D.tema,disponible:D.saldo,usando:!!D.usando,dormir:false,pausa:false,hoyTodo:false,
      misiones:D.misiones.map(m=>({...m,estado:estadoDe(m),avance:0,semana:dias.map(d=>(D.dias[m.id]||[]).includes(fecha(d))?'1':'0').join('')})),
      cazados:D.cazados,nivel:nivel(D.cazados),metaNivel:meta(D.cazados),racha:racha(),mejorRacha:D.mejorRacha,dias:dias.map(d=>'DLMMJVS'[d.getDay()]).join(''),
      hojas:hojas(),comprados:D.comprados,cazador:D.cazador,ruleta:D.ruleta&&D.ruletaFecha!==hoy(),crono:D.crono?D.crono.id:0,cronoFalta:faltaCrono(),
      horario:null,vinculado:!!D.familia,regalo:D.regalo||null,limite:false,franja:false,abre:'',cierra:'',ahorro:D.ahorro,leyo:!!D.leyo});
  }
  const fin=()=>{guardar();pronto()};
  const H={
    estado,
    async crearPin(q){if(D&&D.pin)exigir();if(!/^\d{4,8}$/.test(q.pin))throw Error('MAL Usa de 4 a 8 números');D=D||nuevo();await ponerPin(q.pin);adulto=true},
    async entrar(q){
      const falta=(D.espera||0)-Date.now();if(falta>0&&falta<=60000)throw Error('MAL Espera '+Math.ceil(falta/1000)+' segundos');
      if(await huella(q.pin,D.pin.sal)!==D.pin.h){D.fallos=(D.fallos||0)+1;D.espera=D.fallos>=5?Date.now()+60000:0;guardar();throw Error('MAL PIN incorrecto')}
      delete D.fallos;adulto=true;guardar();
    },
    salirAdulto(){adulto=false},
    perfil(q){perfil(q);fin()},
    vioRegalo(){delete D.regalo;guardar()},
    usarMinutos(){if(D.usando){alDia();delete D.usando}else if(D.saldo>0)D.usando=Date.now();fin()},
    listo(q){marcar(libre(q.id,'aviso'),PEND);fin()},
    foto:sacarFoto,
    cronometro(q){if(D.crono)throw Error('MAL Ya hay un cronómetro andando');D.crono={id:libre(q.id,'tiempo').id,ini:Date.now()};guardar()},
    pararCrono(){delete D.crono;guardar()},
    girar(){if(!D.ruleta||D.ruletaFecha===hoy())throw Error('MAL La ruleta vuelve mañana');const min=1+azar(5);D.ruletaFecha=hoy();sumar(min);anotar(`Ruleta: +${min} min`);fin();return min},
    comprar(q){const p=PRECIOS[q.id];if(!p||D.comprados.includes(q.id))throw Error('MAL Eso no está a la venta');if(hojas()<p)throw Error(`MAL Te faltan ${p-hojas()} hojas`);D.hojas=hojas()-p;D.comprados.push(q.id);const [k,v]=q.id.split(':');D.cazador={...D.cazador,[k]:v};fin()},
    mate(q){libre(q.id,'mate');mate=[];return [...Array(5)].map(()=>{const a=3+azar(7),b=3+azar(7);mate.push(a*b);return a+' × '+b})},
    mateResponder(q){const m=libre(q.id,'mate'),bien=!!mate&&q.respuestas.length===5&&q.respuestas.every((r,i)=>String(r).trim()===String(mate[i]));mate=null;if(bien){aprobar(m);fin()}return bien},
    leer(q){
      if(!window.speechSynthesis)throw Error('MAL Este equipo no puede leer en voz alta');
      const u=new SpeechSynthesisUtterance(q.texto),id=String(++voz);u.lang='es-CL';u.rate=.95;u.onend=u.onerror=()=>window.finLectura&&finLectura(id);speechSynthesis.cancel();speechSynthesis.speak(u);return id;
    },
    callar(){window.speechSynthesis&&speechSynthesis.cancel()},
    vincular,
    // ---------- menú del adulto en este equipo ----------
    panel(){exigir();const fotos={};for(const m of D.misiones)if(estadoDe(m)===PEND&&D.fotos[m.id])fotos[m.id]=D.fotos[m.id];
      return {fotos,apps:[],todas:false,accesibilidad:true,vinculado:!!D.familia,historial:D.historial,ruleta:D.ruleta,ahorro:D.ahorro,sorpresas:D.sorpresas,horarios:[]}},
    aprobar(q){exigir();aprobar(buscar(q.id));fin()},
    rechazar(q){exigir();const m=buscar(q.id);if(m){marcar(m,LIBRE);quitarFoto(m.id)}fin()},
    guardarMision(q){exigir();guardarMision(q,buscar(q.id));fin()},
    borrarMision(q){exigir();borrarMision(q.id);fin()},
    tiempo(q){exigir();const min=Math.max(-240,Math.min(240,+q.min||0));sumar(min);anotar(`Adulto: ${min>0?'+':''}${min} min`);fin()},
    ajustes(q){exigir();for(const k of ['ruleta','ahorro','sorpresas'])if(typeof q[k]==='boolean')D[k]=q[k];fin()},
    desvincular(){exigir();for(const k of ['familia','uid','token','renovar','vence','detalle'])delete D[k];D.subidas={};guardar()}
  };
  document.addEventListener('visibilitychange',()=>{if(!D)return;if(document.hidden)adulto=false;sincronizar()});
  return {H,activo:()=>!!(D&&D.pin)};
});
