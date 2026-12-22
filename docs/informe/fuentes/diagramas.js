const sharp = require('C:/Users/Usuario/AppData/Local/Temp/claude/s/089765674570/scratchpad/imgtool/node_modules/sharp');
const fs = require('fs'); const out = 'C:/Users/Usuario/AppData/Local/Temp/claude/s/089765674570/scratchpad/informe/img/';
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const F = 'Arial, Helvetica, sans-serif';
async function save(name, w, h, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#fff"/>${body}</svg>`;
  fs.writeFileSync(out + name + '.svg', svg);
  await sharp(Buffer.from(svg), { density: 144 }).png().toFile(out + name + '.png');
  console.log(name);
}
/* ---------------- ER ---------------- */
const T = {
  usuario: ['PK id','nombre','email (UQ)','password_hash','rol','activo'],
  historial_tarifa: ['PK id','FK tarifa_id','monto_anterior','monto_nuevo','FK usuario_id','fecha'],
  tarifa: ['PK id','FK categoria_id (UQ)','monto','vigente_desde','norma_respaldo','fuente','actualizado_en'],
  categoria_pasajero: ['PK id','nombre (UQ)','descripcion'],
  reporte: ['PK id','codigo (UQ)','tipo  COBRO | INCIDENTE','FK linea_id','fecha_suceso','descripcion','contacto','estado','observacion','FK revisado_por','fecha_revision','interno','hora_cobro','monto_cobrado','FK categoria_id','tipo_incidente','lugar'],
  micro: ['PK id','placa (UQ)','interno','capacidad_maxima','estado','FK linea_id','UQ (linea_id, interno)'],
  linea: ['PK id','numero (UQ)','nombre','operador','fuente','estado','actualizado_en'],
  ruta: ['PK id','FK linea_id','sentido  IDA | VUELTA','trazado','UQ (linea_id, sentido)'],
  ruta_parada: ['PK id','FK ruta_id','FK parada_id','orden','UQ (ruta_id, orden)'],
  parada: ['PK id','nombre','zona','latitud','longitud','tipo'],
  horario: ['PK id','FK linea_id','dia (1..7)','hora_inicio','hora_fin','frecuencia_min'],
};
const P = { usuario:[40,40,330], historial_tarifa:[440,40,330], tarifa:[840,40,330], categoria_pasajero:[1240,40,330],
  reporte:[590,300,480], micro:[200,790,340], linea:[640,790,360], ruta:[1100,790,340], ruta_parada:[1100,1050,340], parada:[1480,1050,300], horario:[640,1050,360] };
const LH = 24, HH = 36;
const box = n => { const [x,y,w] = P[n]; return { x, y, w, h: HH + T[n].length*LH + 8 }; };
function drawBox(n) { const b = box(n); let s = `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8" fill="#fff" stroke="#0a4a3c" stroke-width="2"/>`;
  s += `<path d="M${b.x},${b.y+8} a8,8 0 0 1 8,-8 h${b.w-16} a8,8 0 0 1 8,8 v${HH-8} h-${b.w} z" fill="#0a4a3c"/><text x="${b.x+b.w/2}" y="${b.y+24}" font-family="${F}" font-size="17" font-weight="bold" fill="#fff" text-anchor="middle">${n}</text>`;
  T[n].forEach((a,i)=>{ const pk=a.startsWith('PK'), fk=a.startsWith('FK'); s += `<text x="${b.x+14}" y="${b.y+HH+22+i*LH}" font-family="${F}" font-size="14.5" fill="${pk?'#8a5a00':fk?'#1b5fa8':'#222'}" font-weight="${pk?'bold':'normal'}">${esc(a)}</text>`; });
  return s; }
function edge(a, b, la, lb, dash) { const A=box(a), B=box(b); const ca={x:A.x+A.w/2,y:A.y+A.h/2}, cb={x:B.x+B.w/2,y:B.y+B.h/2};
  const clip=(bx,from,to)=>{ const dx=to.x-from.x, dy=to.y-from.y; const sx=dx? (bx.w/2)/Math.abs(dx):Infinity, sy=dy?(bx.h/2)/Math.abs(dy):Infinity; const t=Math.min(sx,sy); return {x:from.x+dx*t,y:from.y+dy*t}; };
  const p1=clip(A,ca,cb), p2=clip(B,cb,ca); const at=(p,q,t)=>({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t});
  const l1=at(p1,p2,.12), l2=at(p1,p2,.88);
  return `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="#444" stroke-width="2" ${dash?'stroke-dasharray="7 5"':''}/>`+
   `<text x="${l1.x+8}" y="${l1.y-6}" font-family="${F}" font-size="16" font-weight="bold" fill="#c0392b">${la}</text><text x="${l2.x+8}" y="${l2.y-6}" font-family="${F}" font-size="16" font-weight="bold" fill="#c0392b">${lb}</text>`; }
const E = [['usuario','historial_tarifa','1','N'],['historial_tarifa','tarifa','N','1'],['tarifa','categoria_pasajero','1','1'],['usuario','reporte','1','N'],['categoria_pasajero','reporte','1','N'],
  ['reporte','linea','N','1'],['micro','linea','N','1'],['linea','ruta','1','N'],['ruta','ruta_parada','1','N'],['ruta_parada','parada','N','1'],['linea','horario','1','N']];
let er = E.map(e=>edge(...e)).join('') + Object.keys(T).map(drawBox).join('');
er += `<text x="40" y="1268" font-family="${F}" font-size="14" fill="#555">1 = uno · N = muchos · PK clave primaria (dorado) · FK clave foránea (azul) · UQ restricción de unicidad. usuario→reporte: revisado_por; categoria→reporte: categoría tarifaria del cobro.</text>`;
/* ---------------- Arquitectura ---------------- */
function layer(x,y,w,h,title,items,fill,stroke){ let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="2"/><text x="${x+18}" y="${y+30}" font-family="${F}" font-size="19" font-weight="bold" fill="#0a3d31">${esc(title)}</text>`;
  items.forEach((it,i)=>{ s+=`<text x="${x+22}" y="${y+60+i*24}" font-family="${F}" font-size="15" fill="#222">• ${esc(it)}</text>`; }); return s; }
const arrow=(x1,y1,x2,y2,l)=>`<defs><marker id="ah" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 z" fill="#0a4a3c"/></marker></defs><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#0a4a3c" stroke-width="3" marker-end="url(#ah)"/>${l?`<text x="${(x1+x2)/2+10}" y="${(y1+y2)/2+5}" font-family="${F}" font-size="14" fill="#0a4a3c" font-weight="bold">${esc(l)}</text>`:''}`;
let ar = '';
ar += layer(40,30,1020,150,'CAPA DE PRESENTACIÓN (navegador, HTML + CSS + JavaScript)',['Sitio del pasajero: index.html + app.js (rutas por hash #/…): líneas, planificar viaje, tarifas, reportar, seguimiento','Panel del personal: panel.html + panel.js: líneas, paradas, tarifas, micros, bandeja de reportes (ADMIN / REVISOR)','common.js: cliente de la API, mapas Leaflet, componentes comunes · Diseño responsive (teléfono y computadora)'],'#e8f4ee','#1d9a5b');
ar += arrow(550,180,550,240,'HTTP + JSON (REST)');
ar += layer(40,240,1020,300,'CAPA DE LÓGICA (Node.js + Express)',['routes/index.js: tabla de endpoints /api/… y protección por rol (middlewares auth: sesión + requiereRol)','controllers/*: reciben la petición, validan el formato y devuelven JSON (envueltos con wrap para errores)','services/*: reglas de negocio RN-01…RN-15 (líneas, rutas, paradas, tarifas, micros, reportes, planificador, auth)','  · planificadorService: viaje directo, un transbordo y «Desde mi ubicación» (distancia Haversine)','repositories/*: única capa con SQL (mysql2/promise, consultas parametrizadas, transacciones)','middlewares: sesión en memoria + cookie HttpOnly «sid» · contraseñas con scrypt'],'#fdf3e0','#f39c12');
ar += arrow(550,540,550,600,'SQL (mysql2)');
ar += layer(40,600,1020,150,'CAPA DE DATOS (MySQL 8.4, InnoDB)',['11 tablas: usuario, categoria_pasajero, tarifa, historial_tarifa, linea, ruta, parada, ruta_parada, horario, micro, reporte','Restricciones PK/FK/UNIQUE/CHECK que respaldan las reglas de negocio · scripts schema.sql y seed.sql'],'#e6eef8','#1b5fa8');
ar += layer(1110,30,330,150,'SERVICIOS EXTERNOS',['OpenStreetMap: mosaicos del mapa','OSRM (demo): trazado por calles','Google Identity (opcional)'],'#f3f3f3','#888');
ar += `<line x1="1060" y1="105" x2="1110" y2="105" stroke="#888" stroke-width="2" stroke-dasharray="6 4"/>`;
ar += layer(1110,240,330,300,'PRUEBAS',['tests/run-tests.js','25 casos de prueba funcionales','Caja negra sobre la API REST','Base de datos aparte: micrito_scz_test','npm test'],'#f9ecec','#c0392b');
ar += `<line x1="1060" y1="390" x2="1110" y2="390" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>`;
/* ---------------- Wireframes ---------------- */
const g='#d9d9d9', d='#9a9a9a', k='#333';
const rect=(x,y,w,h,f='#fff',s=d,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="2"/>`;
const tx=(x,y,t,sz=16,b=false,c=k,a='start')=>`<text x="${x}" y="${y}" font-family="${F}" font-size="${sz}" ${b?'font-weight="bold"':''} fill="${c}" text-anchor="${a}">${esc(t)}</text>`;
const lines=(x,y,w,n,gap=14)=>Array.from({length:n},(_,i)=>`<rect x="${x}" y="${y+i*gap}" width="${i==n-1?w*0.6:w}" height="7" rx="3" fill="${g}"/>`).join('');
const note=(x,y,n)=>`<circle cx="${x}" cy="${y}" r="13" fill="#c0392b"/>${tx(x,y+5,n,14,true,'#fff','middle')}`;
const nav=(act)=> rect(0,0,1000,56,'#e9e9e9',d,0)+rect(18,12,32,32,g)+tx(60,34,'MICRITO-SCZ',16,true)+['Líneas','Planificar','Tarifas','Reportar','Seguimiento'].map((n,i)=>tx(250+i*118,34,n,14,i===act)+(i===act?`<rect x="${250+i*118}" y="42" width="60" height="3" fill="${k}"/>`:'')).join('')+rect(890,12,92,32,'#fff',d,16)+tx(936,33,'Panel',13,false,k,'middle');
const W=1000,H=700;
const wfInicio = nav(0)+rect(40,76,920,150,'#f1f1f1')+tx(70,120,'¿Qué micro necesitas?',26,true)+tx(70,148,'Consulta recorridos, paradas, horarios y tarifas.',15)+rect(70,168,640,40,'#fff')+tx(86,194,'Número o nombre de la línea',14,false,'#777')+rect(726,168,100,40,g)+tx(776,194,'Buscar',14,true,k,'middle')+
 ['Plan 3000','Equipetrol','Bimodal','Abasto'].map((c,i)=>rect(70+i*110,236,98,28,'#fff',d,14)+tx(119+i*110,255,c,12,false,k,'middle')).join('')+
 [0,1,2,3,4,5].map(i=>{const x=40+(i%3)*313,y=290+Math.floor(i/3)*190; return rect(x,y,294,170,'#fff')+rect(x+14,y+14,52,52,g)+tx(x+80,y+36,'Nombre de la línea',15,true)+tx(x+80,y+58,'Operador · Estado',12,false,'#666')+lines(x+14,y+90,266,3)+tx(x+14,y+156,'Bs 3,50   ·   06:00 – 21:30',12,false,'#666');}).join('')+note(30,100,1)+note(30,190,2)+note(30,330,3);
const wfLinea = nav(0)+rect(40,76,920,100,'#f1f1f1')+tx(60,106,'← Volver',13)+rect(60,120,54,44,g)+tx(130,140,'Nombre de la línea',24,true)+tx(130,164,'Operador · Fuente · Actualizado',13,false,'#666')+
 rect(40,194,70,34,k)+tx(75,216,'Ida',14,true,'#fff','middle')+rect(120,194,80,34,'#fff')+tx(160,216,'Vuelta',14,false,k,'middle')+
 rect(40,240,540,300,'#eaeaea')+tx(310,395,'MAPA (Leaflet + OSM) con recorrido por calles',15,false,'#777','middle')+[100,200,300,420].map((x,i)=>`<circle cx="${x+60}" cy="${300+i*40}" r="11" fill="${d}"/>`).join('')+
 rect(600,240,360,300)+tx(620,270,'Paradas',17,true)+[0,1,2,3].map(i=>`<circle cx="632" cy="${305+i*55}" r="12" fill="#fff" stroke="${k}" stroke-width="2"/>`+tx(655,310+i*55,'Nombre de la parada',14,true)+tx(655,328+i*55,'Zona · Tipo',11,false,'#777')).join('')+
 tx(40,572,'Horario de servicio',17,true)+rect(40,584,920,100)+[0,1,2].map(i=>lines(60,602+i*28,860,1)).join('')+note(30,266,1)+note(980,266,2)+note(30,610,3);
const wfPlan = nav(1)+rect(40,76,920,130,'#f1f1f1')+tx(70,120,'Planificar viaje',26,true)+tx(70,148,'Dinos a dónde vas: te decimos qué micro tomar.',15)+rect(70,164,190,34,k)+tx(165,186,'Desde mi ubicación',13,true,'#fff','middle')+rect(272,164,160,34,'#fff')+tx(352,186,'Entre dos paradas',13,false,k,'middle')+
 rect(40,226,920,80)+tx(60,250,'Origen',12,false,'#777')+rect(60,258,380,36,'#fff')+tx(76,282,'Selecciona…',13,false,'#777')+tx(470,250,'Destino',12,false,'#777')+rect(470,258,380,36,'#fff')+tx(486,282,'Selecciona…',13,false,'#777')+rect(866,258,80,36,g)+tx(906,282,'Buscar',13,true,k,'middle')+
 rect(40,326,920,150,'#fff')+rect(40,326,6,150,k,k,0)+tx(66,356,'Línea 35 · Plan 3000 - Plaza 24',16,true)+tx(66,378,'Sentido ida · 3 paradas de viaje',13,false,'#666')+tx(66,420,'1  Toma la línea 35',14,true)+tx(66,446,'2  Llegas a la parada de destino',14,true)+
 rect(40,496,920,170,'#fff')+rect(40,496,6,170,'#e7a11a','#e7a11a',0)+tx(66,526,'Transbordo en «Parada compartida»',16,true)+tx(66,556,'1  Toma la línea A',14,true)+tx(66,582,'2  Bájate y toma la línea B',14,true)+tx(66,608,'3  Llegas al destino',14,true)+note(30,190,1)+note(30,290,2)+note(30,350,3)+note(30,520,4);
const wfRep = nav(3)+rect(40,76,920,100,'#f1f1f1')+tx(70,120,'Reportar un cobro o incidente',26,true)+tx(70,148,'Tu reporte será revisado antes de publicarse.',15)+
 rect(40,196,920,470)+tx(60,226,'Tipo de reporte',13,true)+rect(60,236,140,34,k)+tx(130,258,'Cobro indebido',13,true,'#fff','middle')+rect(210,236,140,34,'#fff')+tx(280,258,'Incidente',13,false,k,'middle')+
 ['Línea *','N.º de interno (opcional)','Fecha del suceso *','Hora del cobro *','Monto cobrado (Bs) *','Categoría de pasajero'].map((l,i)=>{const x=60+(i%3)*300,y=296+Math.floor(i/3)*80; return tx(x,y,l,12,false,'#555')+rect(x,y+8,270,36,'#fff');}).join('')+
 tx(60,470,'Descripción *',12,false,'#555')+rect(60,478,880,90)+tx(60,594,'Contacto (opcional, nunca se publica)',12,false,'#555')+rect(60,602,420,36,'#fff')+rect(780,602,160,40,'#e7a11a','#e7a11a')+tx(860,628,'Enviar reporte',14,true,k,'middle')+note(30,250,1)+note(30,330,2)+note(30,520,3)+note(970,622,4);
const wfPanel = rect(0,0,230,700,'#d4d4d4',d,0)+rect(70,20,90,90,g)+tx(115,134,'MICRITO-SCZ',15,true,k,'middle')+['Líneas','Paradas','Tarifas','Micros','Incidentes'].map((n,i)=>rect(14,160+i*52,202,40,i==0?'#bdbdbd':'#e9e9e9',d,10)+tx(60,186+i*52,n,14,i==0,k)).join('')+
 rect(230,0,770,120,'#bdbdbd',d,0)+tx(260,48,'Bienvenido al Panel',24,true)+tx(260,76,'Gestiona las líneas y servicios',14)+rect(760,24,210,60,'#e9e9e9',d,12)+tx(790,50,'Administrador (ADMIN)',13,true)+rect(880,56,80,22,'#fff')+tx(920,72,'Salir',12,false,k,'middle')+
 rect(250,140,730,86,'#fff')+rect(266,156,54,54,g,d,27)+tx(338,184,'Líneas',24,true)+tx(338,208,'Registra líneas, su ruta con paradas y su horario',13,false,'#666')+rect(800,166,160,40,k)+tx(880,192,'+ Nueva línea',14,true,'#fff','middle')+
 rect(250,246,730,36,'#9a9a9a',d,8)+['N.º','Nombre','Operador','Estado','Actualizado','Acciones'].map((h,i)=>tx(266+[0,60,260,420,520,650][i],269,h,12,true,'#fff')).join('')+
 [0,1,2,3,4].map(i=>rect(250,292+i*56,730,50,'#fff')+rect(250,292+i*56,5,50,i%2?'#e7a11a':'#1d9a5b',i%2?'#e7a11a':'#1d9a5b',0)+tx(266,322+i*56,'35',14,true)+tx(326,322+i*56,'Nombre de la línea',13)+tx(526,322+i*56,'Operador',13)+rect(610,308+i*56,70,20,g,g,10)+tx(692,322+i*56,'fecha',12,false,'#777')+rect(896-110,306+i*56,40,24,k,k,5)+rect(896-62,306+i*56,40,24,g,g,5)+rect(896-14,306+i*56,50,24,'#b55','#b55',5)).join('')+
 rect(250,584,730,36,'#fff')+tx(266,608,'Mostrando 5 registros',13,false,'#555')+rect(230,664,770,36,k,k,0)+tx(250,687,'MICRITO-SCZ · Transporte más cerca de ti',12,false,'#fff')+note(250,160,1)+note(40,150,2)+note(970,160,3)+note(262,262,4);
(async()=>{ await save('er',1800,1290,er); await save('arquitectura',1480,780,ar);
 await save('wf-inicio',W,H,wfInicio); await save('wf-linea',W,H,wfLinea); await save('wf-planificar',W,H,wfPlan); await save('wf-reportar',W,H,wfRep); await save('wf-panel',W,H,wfPanel); })();
