"use strict";
/* La familia vista por un adulto: cuentas, permisos, tablets y órdenes. Es la misma lógica en Android y en iPhone;
   cada equipo solo aporta la sesión y leer o escribir en Firebase (acciones n.*). Los permisos de verdad los pone reglas.json.
   Roles: admin (dueño de la cuenta), adulto (todo menos PIN, tablets y personas) y ayudante (revisa misiones y da hasta 1 hora). */
const Fam=(()=>{
  const n=(a,d)=>nativo('n.'+a,d),leer=ruta=>n('leer',{ruta}),poner=(ruta,dato)=>n('poner',{ruta,dato}),cambiar=(ruta,dato)=>n('cambiar',{ruta,dato}),borrar=ruta=>n('borrar',{ruta});
  const guarda=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(x){}},saca=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(x){return null}};
  const negado=m=>/reglas en Firebase/.test(m),base=()=>'familias/'+F.id,numero=()=>String(10000000+crypto.getRandomValues(new Uint32Array(1))[0]%90000000);
  let F=null,correo='';
  /** De quién es la familia que ve esta cuenta: la suya o la que lo invitó. */
  async function ubicar(){
    const s=await n('sesion');correo=s.correo||'';F=null;if(!s.hay)return;
    const f={uid:s.uid,id:saca('fam:'+s.uid)||s.uid,perfil:null};
    // Sin internet, o con las reglas antiguas en Firebase, sigue con lo último que se supo.
    try{f.id=await leer('cuentas/'+s.uid+'/familia')||s.uid;guarda('fam:'+s.uid,f.id)}catch(x){}
    F=f;await n('familia',{uid:F.id});
  }
  const lista=async()=>{if(!F)await ubicar();if(!F)throw 'Tu sesión terminó. Entra otra vez.'};
  const soloAdmin=()=>{if(F.id!==F.uid)throw 'Eso lo hace el administrador de la familia'};
  async function dejar(){await borrar('cuentas/'+F.uid+'/familia').catch(()=>{});guarda('fam:'+F.uid,null);guarda('ultimos',null);F=null}
  const limpio=t=>String(t||'').trim().slice(0,20);
  const A={
    async entrar(q){
      const c=q.correo.trim().toLowerCase();
      if(!/^[^@ ]+@[^@ ]+\.[^@ ]+$/.test(c))throw 'Ese correo no está bien escrito';
      if(q.clave.length<6)throw 'La contraseña tiene 6 caracteres o más';
      await n('entrar',{correo:c,clave:q.clave,nueva:!!q.nueva});guarda('ultimos',null);await ubicar();
      if(q.nueva&&limpio(q.nombre))await poner(base()+'/perfil',{nombre:limpio(q.nombre),cazador:{animal:'oso',gorro:'cazador'}}).catch(()=>{});
    },
    recuperar:q=>n('recuperar',{correo:q.correo.trim().toLowerCase()}),
    async salir(){F=null;guarda('ultimos',null);await n('salir')},
    async hijos(){
      if(!F)await ubicar();if(!F)return {sesion:false,correo};
      const r={sesion:true,correo},mia=F.id===F.uid;
      try{
        if(mia){
          if(!F.listo){F.perfil=await leer(base()+'/perfil');await poner(base()+'/correo',correo);F.listo=true}
          r.rol='admin';
        }else{
          const yoM=await leer(base()+'/adultos/'+F.uid);
          if(!yoM){await dejar();await ubicar();return {...await A.hijos(),motivo:'El administrador te quitó de esa familia. Esta es tu propia cuenta.'}}
          F.perfil=yoM;r.rol=F.rol=yoM.rol;
        }
        r.hijos=await leer(base()+'/hijos')||{};
        const copia=JSON.parse(JSON.stringify(r.hijos));for(const h in copia)delete copia[h].fotos;guarda('ultimos',{hijos:copia,rol:r.rol,perfil:F.perfil});
      }catch(m){
        if(!(await n('sesion')).hay){F=null;return {sesion:false,correo,motivo:String(m)}}
        const u=saca('ultimos')||{};r.hijos=u.hijos||{};r.rol=u.rol||(mia?'admin':'ayudante');F.perfil=F.perfil||u.perfil;r.motivo=String(m);
      }
      r.perfil=F.perfil||{};return r;
    },
    async perfil(q){
      await lista();const x={nombre:limpio(q.nombre),cazador:q.cazador};
      if(F.id===F.uid)await poner(base()+'/perfil',x);else await cambiar(base()+'/adultos/'+F.uid,x);F.perfil={...F.perfil,...x};
    },
    async codigo(){
      await lista();soloAdmin();const c=numero(),viejo=saca('codigo');if(viejo)await borrar('codigos/'+viejo).catch(()=>{});
      await poner('codigos/'+c,F.uid);await cambiar(base(),{codigo:c,vence:Date.now()+15*60000});guarda('codigo',c);return c;
    },
    async orden(q){
      await lista();const h=base()+'/hijos/'+q.hijo,o={...q.orden,de:q.orden.de||(F.perfil||{}).nombre||'Adulto'};
      await poner(h+'/ordenes/'+Date.now()+'-'+numero(),o);
      if(o.tipo==='aprobar'||o.tipo==='rechazar')await borrar(h+'/fotos/'+o.mision);
    },
    async quitar(q){await lista();soloAdmin();await borrar(base()+'/hijos/'+q.hijo)},
    // ---------- administrador ----------
    async adultos(){await lista();soloAdmin();return await leer(base()+'/adultos')||{}},
    /** El administrador crea la cuenta del otro adulto y la deja unida a la familia, sin códigos. */
    async crearAdulto(q){
      await lista();soloAdmin();const c=String(q.correo).trim().toLowerCase(),nombre=limpio(q.nombre);
      if(!nombre)throw 'Falta el nombre';if(!/^[^@ ]+@[^@ ]+\.[^@ ]+$/.test(c))throw 'Ese correo no está bien escrito';if(String(q.clave).length<6)throw 'La contraseña necesita al menos 6 caracteres';
      let id;try{id=await n('crearAdulto',{correo:c,clave:q.clave,familia:F.uid})}catch(m){throw /ya tiene cuenta/.test(m)?'Ese correo ya tiene cuenta. Usa la opción de invitar con código.':m}
      await poner(base()+'/adultos/'+id,{nombre,cazador:{animal:'oso',gorro:'cazador'},correo:c,rol:q.rol==='ayudante'?'ayudante':'adulto',desde:Date.now()});
    },
    async invitar(q){await lista();soloAdmin();const c=numero();await poner('invitaciones/'+c,{familia:F.uid,rol:q.rol,vence:Date.now()+15*60000});return c},
    async unirse(q){
      await lista();const c=String(q.codigo).replace(/\D/g,'');if(c.length!==8)throw 'El código tiene 8 números';
      const i=await leer('invitaciones/'+c);if(!i)throw 'Ese código no existe';if(i.vence<Date.now())throw 'El código venció. Pide uno nuevo.';
      if(i.familia===F.uid)throw 'Ese código es de tu propia cuenta. Úsalo en el celular del otro adulto.';
      if(F.id!==F.uid)throw 'Ya eres parte de una familia. Sal de ella primero.';
      if(await leer(base()+'/hijos'))throw 'Tu cuenta ya tiene tablets. Quítalas primero o entra con otra cuenta.';
      const x={nombre:(F.perfil||{}).nombre||'',cazador:(F.perfil||{}).cazador||{animal:'oso'},correo,rol:i.rol,codigo:c,desde:Date.now()};
      try{await poner('familias/'+i.familia+'/adultos/'+F.uid,x)}catch(m){throw negado(m)?'El código venció. Pide uno nuevo.':m}
      await poner('cuentas/'+F.uid+'/familia',i.familia);await borrar('invitaciones/'+c).catch(()=>{});await ubicar();
    },
    async rol(q){await lista();soloAdmin();await cambiar(base()+'/adultos/'+q.uid,{rol:q.rol})},
    async expulsar(q){await lista();soloAdmin();await borrar(base()+'/adultos/'+q.uid)},
    async salirse(){await lista();if(F.id===F.uid)return;await borrar(base()+'/adultos/'+F.uid);await dejar()},
    async clave(q){
      await lista();if(q.nueva.length<6)throw 'La nueva necesita al menos 6 caracteres';
      try{await n('clave',{actual:q.actual,nueva:q.nueva})}catch(m){throw /no coinciden/.test(m)?'Esa no es tu contraseña actual':m}
    },
    async confirmar(q){await lista();try{await n('confirmar',{clave:q.clave})}catch(m){throw /no coinciden/.test(m)?'Contraseña incorrecta':m}},
    /** Primero comprueba la contraseña; recién después borra los datos y la cuenta. */
    async borrarCuenta(q){
      await lista();try{await n('confirmar',{clave:q.clave})}catch(m){throw /no coinciden/.test(m)?'Esa no es tu contraseña':m}
      if(F.id!==F.uid)await A.salirse();const uid=(await n('sesion')).uid;
      const c=saca('codigo');if(c)await borrar('codigos/'+c).catch(()=>{});
      await borrar('familias/'+uid);await borrar('cuentas/'+uid).catch(()=>{});await n('borrarCuenta');guarda('codigo',null);await A.salir();
    }
  };
  return {pide:(a,d)=>A[a]?A[a](d):Promise.reject('Acción desconocida')};
})();
