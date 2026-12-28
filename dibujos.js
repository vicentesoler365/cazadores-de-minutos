"use strict";
/* Identidad: el cazador (la persona que juega), las presas (minutos con alas), el cofre, el bosque y los íconos. */
const INK='#14281F',INK2='#3B4F46';
const tr=(d,f,s,w)=>`<path d="${d}" fill="${f||'none'}"${s?` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
const ov=(x,y,a,b,f,s,w)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f||'none'}"${s?` stroke="${s}" stroke-width="${w}"`:''}/>`;
const NIVELES=['Aprendiz','Explorador','Cazador Experto','Leyenda'];
/* ---- opciones del cazador ---- */
const COL={naranjo:'#F5822F',cafe:'#A5673F',gris:'#9AA5A8',blanco:'#F3EFE4',negro:'#4A4F55',dorado:'#F2BC57',celeste:'#79C3E8',rosado:'#F29BB2',
  piel1:'#FFDFC4',piel2:'#F0C094',piel3:'#D59A66',piel4:'#A86B3F',piel5:'#7A4A2B',
  pelonegro:'#2C2624',pelocafe:'#7B4526',pelorubio:'#F0C04C',pelorojo:'#C94F27',peloazul:'#3E73D8',pelorosa:'#E5639A',
  verde:'#2F9A4E',rojo:'#E2483A',azul:'#3B6FE0',amarillo:'#FFC928',morado:'#7B4FD0',turquesa:'#1FA79A',cafeoscuro:'#8A5A2C'};
const OPC={
  animal:[['zorro','Zorro'],['oso','Oso'],['gato','Gato'],['conejo','Conejo'],['mapache','Mapache'],['tigre','Tigre'],['buho','Búho'],['persona','Persona']],
  pelaje:['naranjo','cafe','gris','blanco','negro','dorado','celeste','rosado'],piel:['piel1','piel2','piel3','piel4','piel5'],
  pelo:[['corto','Corto'],['largo','Largo'],['rulos','Rulos'],['trenzas','Trenzas']],colorPelo:['pelonegro','pelocafe','pelorubio','pelorojo','peloazul','pelorosa'],
  gorro:[['cazador','Cazador'],['safari','Safari'],['gamer','Gorra'],['ninguno','Sin gorro'],['pirata','Pirata',90],['vikingo','Vikingo',140],['mago','Mago',200],['corona','Corona',350]],
  colorGorro:['verde','rojo','azul','amarillo','morado','turquesa','cafeoscuro'],ropa:['rojo','azul','verde','amarillo','morado','turquesa','cafeoscuro'],
  herramienta:[['red','Red'],['lupa','Lupa'],['farol','Farol'],['binoculares','Binoculares'],['lazo','Lazo',60],['bumeran','Bumerán',110]],
  apodo:['Ojo de Águila','Paso Silencioso','Garra Veloz','Rayo del Bosque','Sombra Lista','Red de Oro','Colmillo Valiente','Huella Secreta']};
const NATURAL={zorro:'naranjo',oso:'cafe',gato:'gris',conejo:'blanco',mapache:'gris',tigre:'dorado',buho:'cafe',persona:'piel2'};
function completo(c){c=c||{};const a=NATURAL[c.animal]?c.animal:'zorro',lista=a==='persona'?OPC.piel:OPC.pelaje;
  return {...c,animal:a,pelaje:lista.includes(c.pelaje)?c.pelaje:NATURAL[a],pelo:c.pelo||'corto',colorPelo:c.colorPelo||'pelocafe',gorro:c.gorro||'cazador',colorGorro:c.colorGorro||'verde',ropa:c.ropa||'rojo',herramienta:c.herramienta||'red',apodo:c.apodo||'',grito:c.grito||''}}
/* ---- gorros, alrededor de (54,44) ---- */
function gorro(c){const k=COL[c.colorGorro],ala=tr('M28,43.5C37,39.5 71,39.5 80,43.5C81.5,44.6 80,47 77.5,47.6C63,50.8 45,50.8 30.5,47.6C28,47 26.5,44.6 28,43.5z',k,INK,3),
  copa=tr('M39,43C38,33 42,25 48,24C51,23.5 52,26 54,26C56,26 57,23.5 60,24C66,25 70,33 69,43z',k,INK,3);
  const G={
  cazador:tr('M66,38C68,27 75,18 86,14C88,25 82,36 69,42z',c.colorGorro==='rojo'?'#FFC928':'#E2483A',INK,2.6)+tr('M69,39C73,30 78,23 83,18.5','',INK,1.6)+copa+tr('M39,42.500C38.9,40 39,38 39.4,36C48,38.5 60,38.5 68.6,36C69,38 69.1,40 69,42.500z',INK)+ala,
  safari:tr('M36,44C35,30 43,22 54,22C65,22 73,30 72,44z','#F0DFB4',INK,3)+tr('M36,41C47,43.5 61,43.5 72,41V36C61,38.5 47,38.5 36,36z',k,INK,2)+tr('M25,46C34,40.5 74,40.5 83,46C84,49 80,50.5 76,50C62,48 46,48 32,50C28,50.5 24,49 25,46z','#F0DFB4',INK,3),
  gamer:tr('M34,46C33,31 42,24 54,24C66,24 75,31 74,46z',k,INK,3)+tr('M54,24V46M34.5,40C40,44 47,46 54,46','',INK,1.8)+ov(54,24,3,1.8,k,INK,2)+tr('M30,46C40,41 66,41 78,46C86,47 90,50 91,53C78,50 50,49 30,50z',k,INK,3),
  ninguno:'',
  pirata:tr('M26,46C30,36 38,22 54,22C70,22 78,36 82,46C68,39.5 40,39.5 26,46z','#2B3A40',INK,3)+tr('M49.5,29a4.5,4.5 0 1,1 9,0c0,1.7 -1,2.2 -1,4h-7c0,-1.8 -1,-2.3 -1,-4z','#fff'),
  vikingo:tr('M37,41C26,41 20,31 21,20C28,26 34,29 41,31z','#FFF8E1',INK,2.8)+tr('M71,41C82,41 88,31 87,20C80,26 74,29 67,31z','#FFF8E1',INK,2.8)+tr('M33,47C33,31 42,24 54,24C66,24 75,31 75,47z','#A9BCC2',INK,3)+tr('M32,43H76V49H32z','#FFC928',INK,2.8)+tr('M54,25V43','',INK,2.6),
  mago:tr('M36,44C43,31 50,20 65,8C62,21 67,31 72,44z','#7B4FD0',INK,3)+tr('M55,28l1.5,3.1 3.4,.5 -2.5,2.4 .6,3.4 -3,-1.6 -3,1.6 .6,-3.4 -2.5,-2.4 3.4,-.5z','#FFC928')+ala.replace(k,'#7B4FD0'),
  corona:tr('M34,47L30,26L43,35L54,20L65,35L78,26L74,47z','#FFC928',INK,3)+tr('M54,33.500l4,4.5 -4,4.5 -4,-4.500z','#E2483A',INK,1.8)};
  return G[c.gorro]==null?G.cazador:G[c.gorro]}
/* ---- cabezas ---- */
function cabeza(c,animo){
  const f=COL[c.pelaje],cr='#FFF4DC',osc=INK;let atras='',cara='',delante='';
  const orejaP=(x,s)=>tr(`M${54-s*24},54L${54-s*25},${x}C${54-s*17},${x+4} ${54-s*11},${x+10} ${54-s*8},42z`,f,INK,3)+tr(`M${54-s*21.5},46L${54-s*22},${x+8}C${54-s*18},${x+11} ${54-s*15},${x+15} ${54-s*14},44z`,osc);
  const orejaR=s=>ov(54-s*19,40,8,8,f,INK,3)+ov(54-s*19,40,3.5,3.5,cr);
  const redonda=tr('M54,85C38,85 29,75 29,62C29,48 39,40 54,40C69,40 79,48 79,62C79,75 70,85 54,85z',f,INK,3);
  const nariz=tr('M50,69.500C52,68 56,68 58,69.500C58,72 55.5,73.8 54,73.800C52.5,73.8 50,72 50,69.500z',INK);
  let boca=animo==='triste'?tr('M54,73.500V75.500M48.5,79.500C51,76.5 57,76.5 59.5,79.5','',INK,2.2):tr('M54,73.500V76M47.5,75.500C48.5,79 53,79 54,76C55,79 59.5,79 60.5,75.5','',INK,2.2);
  let ex=11,ey=60;
  if(c.animal==='zorro'){atras=orejaP(20,1)+orejaP(20,-1);
    cara=tr('M54,86C46,84 27,72 27,58C27,46 40,40 54,40C68,40 81,46 81,58C81,72 62,84 54,86z',f,INK,3)+tr('M28.4,61C36,58.5 47,63 54,71C61,63 72,58.5 79.6,61C77,73 61,82.5 54,84.500C47,82.5 31,73 28.4,61z',cr)}
  if(c.animal==='oso'){atras=orejaR(1)+orejaR(-1);cara=redonda+ov(54,73,12,9.5,cr)}
  if(c.animal==='gato'){atras=orejaP(24,1)+orejaP(24,-1);cara=redonda+ov(49.5,74,6,5,cr)+ov(58.5,74,6,5,cr)+tr('M33,70L21,68M33,75L22,78M75,70L87,68M75,75L86,78','',INK,1.8)}
  if(c.animal==='conejo'){const o=s=>tr(`M${54-s*9},44C${54-s*22},34 ${54-s*24},8 ${54-s*16},5C${54-s*8},3 ${54-s*3},24 ${54-s*4},44z`,f,INK,3)+tr(`M${54-s*10},36C${54-s*17},28 ${54-s*18},14 ${54-s*15.5},11C${54-s*11},12 ${54-s*8},26 ${54-s*8},36z`,'#F6B3BD');atras=o(1)+o(-1);cara=redonda+ov(54,74,11,8,cr);boca+=tr('M51.5,78.500h5v4.500h-5z','#fff',INK,1.4)}
  if(c.animal==='mapache'){atras=orejaR(1)+orejaR(-1);cara=redonda+tr('M29.5,60C34,50 48,53 54,63C60,53 74,50 78.5,60C77,70 64,72 54,67C44,72 31,70 29.5,60z','#3A4247')+ov(54,74,9.5,8,cr)}
  if(c.animal==='tigre'){atras=orejaR(1)+orejaR(-1);cara=redonda+tr('M30,64L38,65.500M31,71L38,71M78,64L70,65.500M77,71L70,71M54,49V56M48.5,49.500V54M59.5,49.500V54','',INK,2.8)+ov(54,74,11,8.5,cr)}
  if(c.animal==='buho'){atras=tr('M31,54C27,44 27,34 30,27C37,31 43,35 46,42z',f,INK,3)+tr('M77,54C81,44 81,34 78,27C71,31 65,35 62,42z',f,INK,3);cara=redonda+ov(43,61,10.5,10.5,cr,INK,2)+ov(65,61,10.5,10.5,cr,INK,2);boca=tr('M49.5,67C52,65.5 56,65.5 58.5,67L54,76z','#FFB02E',INK,2.2)}
  if(c.animal==='persona'){const p=COL[c.colorPelo];
    const L={corto:['',tr('M30,58C28,44 38,37 54,37C70,37 80,44 78,58C74,55 72,50 71,47C62,51 44,51 36,48C35,52 33,55 30,58z',p,INK,2.6)],
      largo:[tr('M30,50C24,66 24,82 30,92H78C84,82 84,66 78,50z',p,INK,3),tr('M30,60C27,44 38,37 54,37C70,37 81,44 78,60C76,56 74,52 72,47C62,51 50,50 40,46C38,52 34,57 30,60z',p,INK,2.6)],
      rulos:[[[29,52],[27,63],[31,74],[79,52],[81,63],[77,74],[33,42],[75,42]].map(q=>ov(q[0],q[1],8,8,p,INK,2.8)).join(''),tr('M32,54C30,44 40,38 54,38C68,38 78,44 76,54C70,55 68,50 64,49C60,54 54,53 52,49C47,54 41,53 40,49C38,53 35,55 32,54z',p,INK,2.6)],
      trenzas:[tr('M32,62C24,68 24,80 27,92M76,62C84,68 84,80 81,92','',INK,13)+tr('M32,62C24,68 24,80 27,92M76,62C84,68 84,80 81,92','',p,7.5)+tr('M23,85h8M77,85h8','','#E2483A',3.5),tr('M30,58C28,44 38,37 54,37C70,37 80,44 78,58C72,54 62,50 54,45C46,50 36,54 30,58z',p,INK,2.6)]}[c.pelo]||['',''];
    atras=L[0]+ov(30,64,5,6,f,INK,2.6)+ov(78,64,5,6,f,INK,2.6);cara=tr('M54,86C39,86 31,75 31,61C31,48 40,40 54,40C68,40 77,48 77,61C77,75 69,86 54,86z',f,INK,3)+ov(40,71,4,2.6,'#F08A7A55')+ov(68,71,4,2.6,'#F08A7A55');delante=L[1];
    boca=(animo==='triste'?tr('M48,78C51,75 57,75 60,78','',INK,2.4):tr('M46.5,74C49,80 59,80 61.5,74z','#fff',INK,2.3))}
  const con=c.animal==='mapache'?'#fff':INK,gl=c.animal==='mapache'?INK:'#fff';
  const ojo=x=>animo==='duerme'?tr(`M${x-4},${ey+1}Q${x},${ey+4.5} ${x+4},${ey+1}`,'',con,2.4):`<g class="ojo">${ov(x,ey,3.4,4.6,con)}${c.animal==='mapache'?ov(x+.5,ey+.5,2,3,INK):ov(x+1.2,ey-1.7,1.2,1.2,gl)}</g>`;
  return {atras,cara:cara+(c.animal==='persona'||c.animal==='buho'?'':nariz)+ojo(54-ex)+ojo(54+ex)+boca+delante}}
/* ---- herramientas; la mano derecha está en (88,84) ---- */
const HERR={
  red:tr('M84,104L95,54','',INK,7)+tr('M84,104L95,54','','#C98A4B',3)+tr('M86,40C84,58 92,68 99,66C108,63 114,54 113,38z','#FFFFFFB0',INK,2.2)+tr('M90,42L96,65M98,42L101,64M106,42L105,60M87,49H112M89,57H109','','#14281F88',1.3)+ov(99.5,39,14,6,'none',INK,6)+ov(99.5,39,14,6,'none','#FFC928',2.4),
  lupa:tr('M86,94L95,72','',INK,8)+tr('M86,94L95,72','','#C98A4B',3.6)+ov(99,58,13,13,'#CDEEF7',INK,6)+ov(99,58,13,13,'none','#FFC928',2)+tr('M92,56C93,52 96,50 99,50','','#fff',2.6),
  farol:tr('M88,84V66','',INK,3)+tr('M82,66C82,58 98,58 98,66','',INK,3)+tr('M81,70H99L101,92H79z','#FFE27A',INK,3)+tr('M79,66H101V71H79zM77,91H103V96H77z','#8A5A2C',INK,2.6)+tr('M90,76C95,81 94,88 90,88C86,88 85,81 90,76z','#F5822F'),
  binoculares:tr('M80,66H92V86H78zM94,66H106L108,86H94z','#3F5A50',INK,3)+tr('M91,72H95V79H91z','#FFC928',INK,2.2)+ov(85,87,7,3,'#CDEEF7',INK,2.4)+ov(101,87,7,3,'#CDEEF7',INK,2.4),
  lazo:ov(97,46,14,8,'none',INK,6.5)+ov(97,46,14,8,'none','#E3B26B',3)+tr('M88,84C82,72 86,60 92,53','',INK,6.5)+tr('M88,84C82,72 86,60 92,53','','#E3B26B',3),
  bumeran:tr('M88,90C84,76 88,58 104,50C109,48 112,54 107,57C96,63 94,74 98,86C99,92 90,95 88,90z','#E3A24B',INK,3)+tr('M90,72L97,75M97,58L102,62','','#E2483A',3)};
/** Cazador de cuerpo entero. n: nivel 0 a 3 (insignia, banda y capa). */
function cazador(cfg,n,animo,clase){const c=completo(cfg),k=cabeza(c,animo),r=COL[c.ropa],f=COL[c.pelaje],pat=c.animal==='persona'?f:f;
  return `<svg class="caz ${clase||''}" viewBox="8 0 108 128" aria-hidden="true">
  ${n>=3?tr('M38,86C26,98 22,112 23,122C32,118 40,122 48,119H60C68,122 76,118 85,122C86,112 82,98 70,86z',c.ropa==='rojo'?'#7B4FD0':'#E2483A',INK,3):''}
  ${c.animal==='persona'||c.animal==='buho'||c.animal==='conejo'?'':tr('M38,112C24,114 16,106 18,94','',INK,13)+tr('M38,112C24,114 16,106 18,94','',f,7.5)}
  <g class="cuerpo-c">${tr('M46,110V120M62,110V120','',INK,11)}${tr('M36,125C36,119 41,118 51,118V125zM72,125C72,119 67,118 57,118V125z','#8A5A2C',INK,2.8)}
  ${tr('M42,82C35,90 34,103 36,113H72C74,103 73,90 66,82z',r,INK,3)}${tr('M36,104H72','',INK,5)}${tr('M50.5,101H57.500V107.500H50.500z','#FFC928',INK,2)}${tr('M44,84L62,103','',INK,4.5)}${tr('M44,84L62,103','','#C98A4B',1.8)}
  ${tr('M39,90C31,95 29,101 33,107','',INK,10)}${tr('M39,90C31,95 29,101 33,107','',r,4.8)}${ov(34,107,4.2,4.2,pat,INK,2.4)}
  <g class="brazo">${HERR[c.herramienta]||HERR.red}${tr('M68,90C75,95 81,92 86,86','',INK,10)}${tr('M68,90C75,95 81,92 86,86','',r,4.8)}${ov(88,84,4.6,4.6,pat,INK,2.4)}</g></g>
  <g class="testa">${k.atras}${k.cara}<g transform="rotate(-6 54 46)">${gorro(c)}</g></g>
  ${n>=1?`<g transform="translate(66 96)">${tr('M0,-6L1.7,-2.300L5.7,-1.900L2.7,.8L3.6,4.800L0,2.700L-3.6,4.800L-2.7,.8L-5.7,-1.900L-1.7,-2.300z',n>=2?'#FFC928':'#DDE6E3',INK,1.8)}</g>`:''}</svg>`}
/** Solo la cara, en una ficha redonda. */
function cara(cfg){const c=completo(cfg),k=cabeza(c);return `<svg class="cara" viewBox="16 6 76 84" aria-hidden="true">${k.atras}${k.cara}<g transform="rotate(-6 54 46)">${gorro(c)}</g></svg>`}
/* ---- El Sin Nombre: la piel del administrador. Capucha negra, antifaz liso con una huella y dos ojos que brillan. ---- */
function sinNombre(entero){
  const capa=tr('M54,5C35,8 21,28 20,54C19,70 25,84 34,92H74C83,84 89,70 88,54C87,28 73,8 54,5z','#18211E',INK2,3)+tr('M54,5C52,12 50,16 45,20','',INK2,2.4)
    +tr('M54,23C40,24 31,38 31,56C31,71 41,85 54,88C67,85 77,71 77,56C77,38 68,24 54,23z','#050807',INK2,2.4),
   antifaz=tr('M33,50C39,43 47,45 54,49C61,45 69,43 75,50C77,58 74,68 66,69C60,70 57,65 54,63C51,65 48,70 42,69C34,68 31,58 33,50z','#C9D6CF','#000',2.4)
    +tr('M38.5,58C41,53 47,54 50,59.500C46,62.5 41,62 38.5,58zM69.5,58C67,53 61,54 58,59.500C62,62.5 67,62 69.5,58z','#39F08A','#000',2)+huella(54,40,.62,'#39F08A');
  if(!entero)return `<svg class="cara" viewBox="12 0 84 92" aria-hidden="true">${capa}${antifaz}</svg>`;
  return `<svg class="caz" viewBox="0 0 108 128" aria-hidden="true">${tr('M36,80C22,90 14,108 12,125H96C94,108 86,90 72,80z','#18211E',INK2,3)}${tr('M54,92V125M34,98C31,106 29,116 29,125M74,98C77,106 79,116 79,125','',INK2,2.4)}${capa}${antifaz}
  ${tr('M47,88L54,93L61,88L58,97H50z','#39F08A','#000',2)}<g class="brazo">${tr('M80,118L97,118','','#000',7)}${tr('M80,118L97,118','','#39F08A',2.4)}${ov(80,118,5,5,'#C9D6CF','#000',2.2)}${ov(101,118,5.5,5.5,'none','#000',6)}${ov(101,118,5.5,5.5,'none','#39F08A',2.4)}${tr('M88,118v6','','#39F08A',2.4)}</g></svg>`}
/* ---- presas: minutos con alas. dif: facil, media o dificil. En la panza va el ícono de la misión. ---- */
const PRESA={facil:'#7DD069',media:'#FFC928',dificil:'#EE5A4A'};
function presa(dif,icono,atrapada){const k=PRESA[dif];
  const extra=dif==='facil'?tr('M40,20C38,12 34,9 30,9M60,20C62,12 66,9 70,9','',INK,3)+ov(29,9,3,3,INK)+ov(71,9,3,3,INK)
    :dif==='media'?tr('M30,28L26,9L42,19zM70,28L74,9L58,19z',k,INK,3):tr('M30,27C22,22 19,13 22,5C27,12 34,16 41,18zM70,27C78,22 81,13 78,5C73,12 66,16 59,18z','#FFF4DC',INK,3)+tr('M46,15L50,4L54,15z',k,INK,3);
  const ala=s=>`<g class="ala${s>0?'':' der'}">${tr(s>0?'M24,46C8,30 0,36 2,46C3,52 8,54 11,54C7,60 13,68 25,62z':'M76,46C92,30 100,36 98,46C97,52 92,54 89,54C93,60 87,68 75,62z',atrapada?'#DCE5DF':'#fff',INK,3)}</g>`;
  const o=x=>atrapada?tr(`M${x-4},28.500Q${x},32 ${x+4},28.5`,'',INK,2.6):`<g class="ojo">${ov(x,29,4,5,'#fff',INK,2)}${ov(x+.5,30,2,2.6,INK)}</g>`;
  return `<span class="presa ${atrapada?'atrapada':''}"><svg viewBox="0 0 100 100" aria-hidden="true">${ala(1)}${ala(-1)}${tr('M39,84L36,95M61,84L64,95','',INK,5)}${extra}${ov(50,51,32,36,k,INK,3.5)}${o(41)}${o(59)}${ov(50,60,20,20,'#FFF9EA',INK,2.5)}${icono?'':tr('M50,49V60L58,65','',INK,3.5)}</svg>${icono?`<b>${icono}</b>`:''}${atrapada?`<svg class="malla" viewBox="0 0 100 100" aria-hidden="true">${tr('M50,2C76,6 92,34 90,66C89,84 74,96 50,96C26,96 11,84 10,66C8,34 24,6 50,2z','#FFFFFF38',INK,3)}${tr('M50,2V96M50,2C34,30 30,70 34,94M50,2C66,30 70,70 66,94M18,32C38,38 62,38 82,32M10,60C34,68 66,68 90,60M16,84C36,88 64,88 84,84','','#14281F77',1.8)}${tr('M42,2H58','','#C98A4B',6)}</svg>`:''}</span>`}
/* ---- cofre ---- */
const COFRES=[['#C98A4B','#A5673F','#FFC928'],['#C3D0D3','#93A6AD','#E2483A'],['#FFD64F','#F0AE16','#E2483A'],['#9BE7F0','#54C0D6','#FFC928']];
const COFRE_NOMBRE=['de madera','de plata','de oro','de diamante'];
function cofre(n){const [a,b,f]=COFRES[n];return `<svg viewBox="18 0 164 158" aria-hidden="true">
<path class="luz" d="M45 74 24 4h152l-21 70z" fill="#FFF3B0" opacity=".65"/><g class="tapa"><path d="M30 74c0-28 18-40 40-40h60c22 0 40 12 40 40z" fill="${a}" stroke="${INK}" stroke-width="7"/><path d="M62 38v33M138 38v33" stroke="${f}" stroke-width="10"/></g>
<path class="luz" d="M42 76q12-20 26-6 10-18 28-6 16-18 30 2 18-10 30 10z" fill="#FFC928" stroke="${INK}" stroke-width="4"/><path d="M30 74h140v66a10 10 0 0 1-10 10H40a10 10 0 0 1-10-10z" fill="${b}" stroke="${INK}" stroke-width="7"/><path d="M62 79v67M138 79v67" stroke="${f}" stroke-width="10"/>
<path d="M80 72h40v20c0 12-10 20-20 24c-10-4-20-12-20-24z" fill="#FFF4DC" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${huella(100,92,1.05)}</svg>`}
/* Huella: la marca que se repite en el camino, el cofre y los trofeos. */
function huella(x,y,e,c){return `<g transform="translate(${x} ${y}) scale(${e})" fill="${c||INK}"><path d="M0 -1C5 -1 9 5 8 9C7 12 3 11 0 11C-3 11 -7 12 -8 9C-9 5 -5 -1 0 -1z"/><ellipse cx="-8.5" cy="-3" rx="2.7" ry="3.8" transform="rotate(-25 -8.5 -3)"/><ellipse cx="-3" cy="-7.5" rx="2.7" ry="4"/><ellipse cx="3" cy="-7.5" rx="2.7" ry="4"/><ellipse cx="8.5" cy="-3" rx="2.7" ry="3.8" transform="rotate(25 8.5 -3)"/></g>`}
/* ---- campamentos: 0 bosque, 1 mar, 2 noche, 3 volcán, 4 nieve, 5 desierto ---- */
const CAMPOS=[['Bosque','#2B7A4B','#1E5E39','#3F9A5C'],['Isla','#1B79B8','#125B8C','#3CA0D6'],['Noche','#443A8C','#322A6B','#6256B5'],['Volcán','#A8452F','#7E3021','#C9654A'],['Nieve','#3F7F9E','#2E627C','#7FB6CE'],['Desierto','#B5651D','#8A4B12','#D98A3D']];
function paisaje(t){const [,c,o,cl]=CAMPOS[t]||CAMPOS[0],pino=(x,y,e,f)=>`<path transform="translate(${x} ${y}) scale(${e})" d="M0 -90L22 -52H12L32 -18H16L40 20H7V40H-7V20H-40L-16 -18H-32L-12 -52H-22z" fill="${f}"/>`;
  const F=[()=>pino(20,150,1,cl)+pino(95,140,.75,cl)+pino(330,140,.8,cl)+pino(395,155,1.1,cl)+pino(-5,185,1.1,o)+pino(420,190,1.2,o),
   ()=>`<circle cx="330" cy="50" r="26" fill="#FFE27A"/><path d="M0 130q25-14 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V240H0z" fill="${cl}"/><path d="M46 190C52 140 44 110 34 92M34 92C14 84 2 92 -4 104M34 92C20 72 4 72 -6 76M34 92C40 70 58 66 70 74M34 92C54 88 66 98 70 110" stroke="${o}" stroke-width="11" fill="none" stroke-linecap="round"/>`,
   ()=>`<circle cx="330" cy="52" r="28" fill="#FFF3C4"/><circle cx="342" cy="44" r="24" fill="${c}"/>${[[40,40],[90,80],[150,30],[230,60],[280,100],[380,110],[20,110]].map(q=>`<path transform="translate(${q[0]} ${q[1]})" d="M0-6L1.5-1.5 6 0 1.5 1.5 0 6-1.5 1.5-6 0-1.5-1.500z" fill="#FFF3C4"/>`).join('')}${pino(20,170,1,o)}${pino(390,170,1.1,o)}`,
   ()=>`<path d="M230 190L300 60h36l80 130z" fill="${o}"/><path d="M300 60h36l10 18-14 8-10-8-12 12-14-10z" fill="#FFC928"/><path d="M-30 190L40 100l80 90z" fill="${cl}"/>`,
   ()=>`<path d="M-30 190L60 60l90 130zM240 190L340 50l110 140z" fill="${cl}"/><path d="M60 60l24 35-14-4-10 10-12-10-12 6zM340 50l30 42-18-6-12 12-12-12-14 8z" fill="#fff"/>${[[30,30],[120,50],[200,25],[270,70],[390,30],[170,100]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="4" fill="#fff"/>`).join('')}`,
   ()=>`<circle cx="70" cy="50" r="28" fill="#FFE27A"/><path d="M0 170q90-60 190-10t210-20v100H0z" fill="${cl}"/><path d="M362 190V96M362 150c-26 0-26-10-26-30M362 134c22 0 22-10 22-24" stroke="${o}" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`][t]||(()=>'');
  return `<svg class="paisaje" viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${F()}<path d="M-20 190q110-26 220-6t220-6v60H-20z" fill="${o}"/></svg>`}
/* ---- íconos ---- */
const TRAZOS={apps:'M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z',voz:'M4 9.500h3.500L12.500 5v14l-5-4.500H4zM16 9c1.500 1.800 1.500 4.200 0 6M18.500 6.500c3 3.300 3 7.700 0 11',candado:'M5.500 11h13v9.500h-13zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',mapa:'M3 6l6-2.5 6 2.5 6-2.500v14.500l-6 2.5-6-2.5-6 2.500zM7 9l3 3M10 9l-3 3M13 15c1.5-3 3-3 4.5-5.5',tienda:'M12 3L3 20h18zM12 11l-4 9M12 11l4 9M12 3V1.5',trofeo:'M7 4h10v6a5 5 0 0 1-10 0zM7 6H3.500c0 3 1.3 5 3.8 5.200M17 6h3.500c0 3-1.3 5-3.8 5.200M12 15v3.500M8 20.500h8',jefe:'M6 11h12v9.500H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 15v2',
  bandeja:'M4 13.500l2.5-9h11l2.5 9v6H4zM4 13.500h5c.5 2 1.5 2.8 3 2.800s2.5-.8 3-2.800h5',reglas:'M4 7h7M17 7h3M4 17h3M13 17h7M14 4.500v5M10 14.500v5',tablet:'M5.5 3h13v18h-13zM10.5 18h3',hoja:'M5 19C4 9 9 4 20 4c0 11-5 16-13 13.500M5 20.500C7 15 10 11.5 14.5 9',fuego:'M12 21.500c-4 0-6.5-2.7-6.5-6.200C5.5 11 9 9.5 9.5 3.500c4 2 5 5 4.7 7.500c1-.4 1.7-1.2 2-2.300c1.7 2 2.3 4 2.3 6.300c0 3.7-2.5 6.5-6.5 6.500z',
  camara:'M3 8h4.500l1.5-3h6l1.5 3H21v11.500H3zM12 17a3.5 3.5 0 1 0 0-7a3.5 3.5 0 0 0 0 7z',reloj:'M12 21a8.5 8.5 0 1 0 0-17a8.5 8.5 0 0 0 0 17zM12 7.500v5l3.5 2',libro:'M12 6c-2.5-2-6-2-9-1.500v14c3-.5 6.5-.5 9 1.500c2.5-2 6-2 9-1.500v-14c-3-.5-6.5-.5-9 1.500zM12 6v14',gema:'M7 4h10l4 5.5-9 11-9-11zM3 9.500h18M12 20.500l-3.5-11L10 4M12 20.500l3.5-11L14 4',red:'M4 21l7-8M10 8a5.5 3 -40 1 0 9-5.500a5.5 3 -40 1 0 -9 5.500zM10 8c0 5 2 6.5 5 6c4-.5 6-4 4.5-11',
  lapiz:'M4 20l1-4.500L16.5 4l3.5 3.500L8.5 19z',ok:'M4.5 12.500l5 5 10-11',casa:'M3.5 11.500L12 4l8.5 7.500M6 10v10h12V10',ojo:'M2.5 12C5 7.5 8.5 5.5 12 5.500s7 2 9.5 6.500c-2.5 4.5-6 6.5-9.5 6.500s-7-2-9.5-6.500zM12 15a3 3 0 1 0 0-6a3 3 0 0 0 0 6z',dado:'M4.5 4.500h15v15h-15zM8.5 8.500v.1M15.5 15.500v.1M15.5 8.500v.1M8.5 15.500v.1',nota:'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3a3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3a3 3 0 0 1 3 3z',mudo:'M4 9.500v5h4l5 4v-13l-5 4zM17 9.500l4.500 5M21.500 9.500l-4.500 5',enlace:'M9.500 14.500l5-5M8 11l-2.500 2.500a3.900 3.900 0 0 0 5.500 5.500L13.500 16.500M16 13l2.500-2.500a3.900 3.900 0 0 0-5.500-5.500L10.500 7.500',regalo:'M4 11h16v9H4zM3 7.500h18V11H3zM12 7.500V20M12 7.500c-5 0-5.500-4.500-3-4.500c2 0 3 2.500 3 4.500c0-2 1-4.500 3-4.500c2.500 0 2 4.500-3 4.500z',mas:'M12 5v14M5 12h14',menos:'M5 12h14',borrar:'M8.5 5.500H21v13H8.500L2.5 12zM12 9l5 6M17 9l-5 6'};
const ico=(n,relleno)=>`<svg class="ico" viewBox="0 0 24 24" fill="${relleno||'none'}" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${TRAZOS[n]}"/></svg>`;
