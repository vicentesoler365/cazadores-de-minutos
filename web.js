"use strict";
/* iPhone y navegador: hace el papel de Android en app.html. Aquí está el adulto; el niño está en nino.js. */
window.Android||(window.Android=(()=>{
  const LOCAL=location.hostname==='localhost',X='http://localhost:8765',K='AIzaSyAKY-u-OLcAIijMUsBH5f9Xs8SVwllEs-4'; // identifica el proyecto, no da permisos
  const BASE=LOCAL?X:'https://cazadores-de-minutos-default-rtdb.firebaseio.com',CUENTAS=LOCAL?X+'/accounts:':'https://identitytoolkit.googleapis.com/v1/accounts:',TOKENS=LOCAL?X+'/token':'https://securetoken.googleapis.com/v1/token';
  let P={};try{P=JSON.parse(localStorage.getItem('sesion'))||{}}catch(x){}
  const guardar=()=>{try{localStorage.setItem('sesion',JSON.stringify(P))}catch(x){}};
  async function pedido(url,metodo,cuerpo,tipo='application/json'){
    let r;const fin=new AbortController(),t=setTimeout(()=>fin.abort(),15000);
    try{r=await fetch(url,{method:metodo,body:cuerpo,headers:cuerpo?{'Content-Type':tipo}:{},signal:fin.signal,cache:'no-store'})}
    catch(x){throw Error(navigator.onLine===false?'SIN_RED':'LENTO')}finally{clearTimeout(t)}
    const s=await r.text();if(!r.ok)throw Error(r.status+' '+s);return JSON.parse(s||'null');
  }
  const cuenta=(a,b)=>pedido(CUENTAS+a+'?key='+K,'POST',JSON.stringify(b));
  const toma=(uid,token,renovar,s)=>{Object.assign(P,{uid,token,renovar,vence:Date.now()+(s-60)*1000});guardar()};
  async function entrar(accion,email,password){const r=await cuenta(accion,{email,password,returnSecureToken:true});toma(r.localId,r.idToken,r.refreshToken,+r.expiresIn);P.correo=email;guardar()}
  let renovando=null;
  async function token(){
    if(!P.renovar)throw Error('VENCIDA');if(Date.now()<P.vence)return P.token;
    return renovando||(renovando=(async()=>{
      try{const r=await pedido(TOKENS+'?key='+K,'POST','grant_type=refresh_token&refresh_token='+encodeURIComponent(P.renovar),'application/x-www-form-urlencoded');toma(r.user_id,r.id_token,r.refresh_token,+r.expires_in);return P.token}
      catch(x){if(/^400 [^]*(TOKEN_EXPIRED|USER_NOT_FOUND|USER_DISABLED|INVALID_REFRESH_TOKEN|INVALID_GRANT)/.test(x.message)){P={correo:P.correo};guardar();throw Error('VENCIDA')}throw x}
      finally{renovando=null}
    })());
  }
  const db=async(metodo,ruta,dato)=>pedido(BASE+'/'+ruta+'.json?auth='+encodeURIComponent(await token()),metodo,dato===undefined?undefined:JSON.stringify(dato));
  const nino=window.Nino({cuenta,pedido,BASE,TOKENS,K});
  // De quién es este equipo: del niño si ya tiene PIN, de un adulto si ya entró con su correo.
  const H={
    ...nino.H,
    estado:()=>nino.activo()||!(P.renovar||P.correo)?nino.H.estado():{modo:'padre',adulto:false,sinBloqueo:true,codigoApp:'web',version:null,tema:0,misiones:[]},
    'n.sesion':()=>({hay:!!P.renovar,uid:P.uid||'',correo:P.correo||''}),
    'n.entrar':q=>entrar(q.nueva?'signUp':'signInWithPassword',q.correo,q.clave),
    'n.recuperar':q=>cuenta('sendOobCode',{requestType:'PASSWORD_RESET',email:q.correo}),
    'n.familia':()=>null,
    // La cuenta nueva se crea aparte: el administrador sigue adentro con la suya.
    'n.crearAdulto':async q=>{const r=await cuenta('signUp',{email:q.correo,password:q.clave,returnSecureToken:true});await pedido(BASE+'/cuentas/'+r.localId+'/familia.json?auth='+encodeURIComponent(r.idToken),'PUT',JSON.stringify(q.familia));return r.localId},
    'n.confirmar':q=>entrar('signInWithPassword',P.correo,q.clave),
    'n.clave':async q=>{await entrar('signInWithPassword',P.correo,q.actual);const r=await cuenta('update',{idToken:P.token,password:q.nueva,returnSecureToken:true});if(r.refreshToken)toma(P.uid,r.idToken,r.refreshToken,+r.expiresIn)},
    'n.borrarCuenta':async()=>{await cuenta('delete',{idToken:await token()});P={};guardar()},
    'n.salir':()=>{P={correo:P.correo};guardar()},
    'n.leer':q=>db('GET',q.ruta),'n.poner':q=>db('PUT',q.ruta,q.dato),'n.cambiar':q=>db('PATCH',q.ruta,q.dato),'n.borrar':q=>db('DELETE',q.ruta)
  };
  // Versión nueva de la página: armar.js deja version.json junto a ella.
  let nueva=null,mirada=0;
  const mia=(document.querySelector('meta[name=version]')||{}).content||'',mayor=(a,b)=>{const x=a.split('.'),y=b.split('.');for(let i=0;i<3;i++)if(+(x[i]||0)!==+(y[i]||0))return +(x[i]||0)>+(y[i]||0);return false};
  async function mirar(){
    if(document.hidden||Date.now()-mirada<300000)return;mirada=Date.now();
    try{const v=(await(await fetch('version.json?'+Date.now(),{cache:'no-store'})).json()).version;
      // Si recién se recargó y GitHub todavía entrega la página anterior, se espera en vez de insistir.
      if(mia&&mayor(v,mia)&&Date.now()-(+localStorage.getItem('recargada')||0)>600000){nueva={nombre:'v'+v,notas:'',web:true};window.refrescar&&refrescar(true)}}catch(x){mirada=0}
  }
  setTimeout(mirar,1500);setInterval(mirar,60000);document.addEventListener('visibilitychange',mirar);
  const conVersion=e=>({...e,version:nueva,codigoApp:mia||'web'});
  H.actualizar=()=>{try{localStorage.setItem('recargada',Date.now())}catch(x){}location.replace('./?v='+nueva.nombre.slice(1)+'&t='+Date.now())};
  const estado0=H.estado;H.estado=()=>conVersion(estado0());
  const FRASES=[[/EMAIL_EXISTS/,'Ese correo ya tiene cuenta. Toca Entrar.'],[/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND/,'Ese correo y contraseña no coinciden. Si todavía no tienes cuenta, toca Soy nuevo.'],[/INVALID_EMAIL|MISSING_EMAIL/,'Ese correo no está bien escrito'],
    [/TOO_MANY_ATTEMPTS/,'Demasiados intentos. Espera unos minutos o cambia tu contraseña.'],[/USER_DISABLED/,'Esa cuenta está desactivada'],[/WEAK_PASSWORD/,'La contraseña necesita al menos 6 caracteres'],[/^VENCIDA/,'Tu sesión terminó. Entra otra vez.'],
    [/^40[13]/,'Falta publicar las reglas en Firebase (Realtime Database, Reglas).'],[/^SIN_RED/,'No hay internet'],[/^LENTO/,'No pude conectarme. Revisa tu internet y prueba otra vez.']];
  const propio=m=>/^MAL /.test(m)?m.slice(4):'';
  const explicar=x=>propio(x.message)||(FRASES.find(f=>f[0].test(x.message))||[0,'Algo falló. Prueba otra vez.'])[1];
  return {llamar:async(id,a,d)=>{let r,ok=true;try{if(!H[a])throw Error('?');r=await H[a](JSON.parse(d))}catch(x){ok=false;r=explicar(x)}window.resp(id,ok,r===undefined?null:r)}};
})());
document.addEventListener('touchstart',()=>{},{passive:true}); // sin esto, Safari no anima los botones al tocarlos
/** En iPhone hay que agregarla a la pantalla de inicio antes de entrar: ahí queda guardada la sesión. */
window.instalable=!(navigator.standalone||matchMedia('(display-mode: standalone)').matches)&&/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
