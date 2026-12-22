// Casos de prueba funcionales (caja negra) ejecutados contra la API con una base MySQL de pruebas.
// Uso: npm test. Cada caso imprime ID, funcionalidad, entrada, esperado, obtenido y estado.
// Los casos se vinculan a los criterios de aceptación (CA) y reglas de negocio (RN) del informe.
// Usa la base de pruebas "micrito_scz_test" (se recrea en cada ejecución; la base real no se toca).
process.env.MYSQL_DATABASE = 'micrito_scz_test';
const { inicializar } = require('../scripts/init-db');
const { crearApp } = require('../src/server');

const server = crearApp().listen(0);
const base = `http://localhost:${server.address().port}/api`;
let cookie = '';

async function api(method, url, body) {
  const res = await fetch(base + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const sc = res.headers.get('set-cookie');
  if (sc) cookie = sc.split(';')[0];
  let data = null;
  try { data = await res.json(); } catch { /* sin cuerpo */ }
  return { status: res.status, data };
}
const entrar = async (email, password) => { cookie = ''; return api('POST', '/auth/login', { email, password }); };
const admin = () => entrar('admin@micrito.local', 'admin123');
const revisor = () => entrar('revisor@micrito.local', 'revisor123');
const anonimo = () => { cookie = ''; };

const resultados = [];
async function caso(id, funcionalidad, entrada, esperado, fn) {
  let obtenido, ok;
  try { ({ ok, obtenido } = await fn()); } catch (e) { ok = false; obtenido = `Excepción: ${e.message}`; }
  resultados.push({ id, funcionalidad, entrada, esperado, obtenido, estado: ok ? 'APROBADA' : 'FALLIDA' });
}

(async () => {
  await inicializar({ silencioso: true });
  await caso('CP-001', 'CU02 Consultar línea (RF07, RF09, RF10)', 'Buscar "35" y abrir su detalle',
    'Muestra la línea 35 con rutas IDA/VUELTA, paradas ordenadas y horario semanal', async () => {
      anonimo();
      const lista = await api('GET', '/lineas?q=35');
      const det = await api('GET', `/lineas/${lista.data[0].id}`);
      const ok = lista.data.length === 1 && det.data.rutas.IDA.paradas.length === 4 && det.data.rutas.VUELTA.paradas.length === 4 && det.data.horarios.length === 7;
      return { ok, obtenido: `IDA: ${det.data.rutas.IDA.paradas.map((p) => p.nombre).join(' > ')}; horarios: ${det.data.horarios.length} días` };
    });

  await caso('CP-002', 'CU03 Consultar tarifa (CA004, RF02)', 'GET /tarifas?categoria=1 (Regular)',
    'Muestra Bs 3,50 con norma de respaldo, fuente y vigencia', async () => {
      anonimo();
      const r = await api('GET', '/tarifas?categoria=1');
      return { ok: r.status === 200 && r.data.monto === 3.5 && !!r.data.norma_respaldo && !!r.data.vigente_desde,
        obtenido: `${r.status}: Bs ${r.data.monto}; ${r.data.norma_respaldo}; vigente desde ${r.data.vigente_desde}` };
    });

  await caso('CP-003', 'CU03 Sin tarifa registrada (CA006)', 'GET /tarifas?categoria=9 (sin tarifa)',
    'Informa que no hay tarifa y no devuelve ningún monto', async () => {
      anonimo();
      const r = await api('GET', '/tarifas?categoria=9');
      return { ok: r.status === 404 && r.data.monto === undefined, obtenido: `${r.status}: ${r.data.error}` };
    });

  await caso('CP-004', 'CU14 Iniciar sesión (RNF09)', 'Clave incorrecta y luego correcta del administrador',
    'Rechaza con 401 la incorrecta y acepta la correcta', async () => {
      const mala = await entrar('admin@micrito.local', 'xxxx');
      const buena = await admin();
      return { ok: mala.status === 401 && buena.status === 200 && buena.data.usuario.rol === 'ADMIN', obtenido: `incorrecta=${mala.status}; correcta=${buena.status} (${buena.data.usuario.rol})` };
    });

  await caso('CP-005', 'CU09 Cargar tarifa con historial (RF03, RNF11)', 'Admin cambia tarifa Regular de 3,50 a 4,00',
    'Se actualiza y el historial guarda anterior 3,5, nuevo 4 y el usuario', async () => {
      await admin();
      const c = await api('POST', '/tarifas', { categoria_id: 1, monto: 4, vigente_desde: '2026-12-22', norma_respaldo: 'Norma de prueba', fuente: 'Prueba' });
      const h = await api('GET', '/tarifas/1/historial');
      return { ok: c.status === 201 && h.data[0].monto_anterior === 3.5 && h.data[0].monto_nuevo === 4 && !!h.data[0].usuario,
        obtenido: `${c.status}; historial: ${h.data[0].monto_anterior} -> ${h.data[0].monto_nuevo} por ${h.data[0].usuario}` };
    });

  await caso('CP-006', 'CU09 Permisos de tarifa (RNF10, RN-07)', 'Revisor y usuario anónimo intentan cargar una tarifa',
    'Revisor recibe 403 y anónimo 401', async () => {
      const body = { categoria_id: 1, monto: 9, vigente_desde: '2026-12-22', norma_respaldo: 'x', fuente: 'x' };
      await revisor(); const a = await api('POST', '/tarifas', body);
      anonimo(); const b = await api('POST', '/tarifas', body);
      return { ok: a.status === 403 && b.status === 401, obtenido: `revisor=${a.status}; anónimo=${b.status}` };
    });

  await caso('CP-007', 'CU05 Registrar incidente (CA007, RF05, RF19)', 'Incidente en línea 12, tipo DESVIO, fecha 2026-12-20',
    'Se registra PENDIENTE y devuelve código de seguimiento', async () => {
      anonimo();
      const r = await api('POST', '/reportes', { tipo: 'INCIDENTE', linea_id: 1, fecha_suceso: '2026-12-20', tipo_incidente: 'DESVIO', descripcion: 'El micro se desvió de su ruta habitual por obras.', lugar: 'Av. Principal' });
      globalThis.__codigo = r.data.codigo;
      return { ok: r.status === 201 && r.data.estado === 'PENDIENTE' && /^MSCZ-/.test(r.data.codigo), obtenido: `${r.status}: ${r.data.codigo} / ${r.data.estado}` };
    });

  await caso('CP-008', 'CU05 Datos incompletos (CA008)', 'Incidente sin línea, fecha ni descripción',
    'Rechaza indicando qué datos faltan; no registra', async () => {
      anonimo();
      const r = await api('POST', '/reportes', { tipo: 'INCIDENTE', tipo_incidente: 'OTRO' });
      return { ok: r.status === 400 && /línea/.test(r.data.error) && /fecha/.test(r.data.error) && /descripción/.test(r.data.error), obtenido: `${r.status}: ${r.data.error}` };
    });

  await caso('CP-009', 'CU05 Fecha futura (flujo 4b, RN-13)', 'Incidente con fecha 2099-01-01',
    'Rechaza: la fecha no puede ser posterior a hoy', async () => {
      anonimo();
      const r = await api('POST', '/reportes', { tipo: 'INCIDENTE', linea_id: 1, fecha_suceso: '2099-01-01', tipo_incidente: 'ROBO', descripcion: 'Descripción suficientemente larga.' });
      return { ok: r.status === 400, obtenido: `${r.status}: ${r.data.error}` };
    });

  await caso('CP-010', 'CU13 Revisar sin observación (CA012)', 'Revisor verifica el reporte sin escribir observación',
    'Rechaza y el reporte sigue PENDIENTE', async () => {
      await revisor();
      const lista = await api('GET', '/reportes?estado=PENDIENTE');
      const rep = lista.data.find((x) => x.codigo === globalThis.__codigo);
      const r = await api('PATCH', `/reportes/${rep.id}/estado`, { estado: 'VERIFICADO', observacion: '  ' });
      anonimo();
      const c = await api('GET', `/reportes/${globalThis.__codigo}`);
      globalThis.__repId = rep.id;
      return { ok: r.status === 400 && c.data.estado === 'PENDIENTE', obtenido: `${r.status}: ${r.data.error}; estado=${c.data.estado}` };
    });

  await caso('CP-011', 'CU13 + CU06 Verificar y publicar (CA010, RN-11, RNF13)', 'Revisor verifica con observación; luego consulta pública de incidentes de la línea 12',
    'Queda VERIFICADO, se publica y NO expone contacto del denunciante', async () => {
      await revisor();
      const r = await api('PATCH', `/reportes/${globalThis.__repId}/estado`, { estado: 'VERIFICADO', observacion: 'Confirmado por el operador.' });
      anonimo();
      const pub = await api('GET', '/lineas/1/incidentes');
      const consulta = await api('GET', `/reportes/${globalThis.__codigo}`);
      const aparece = pub.data.some((i) => i.codigo === globalThis.__codigo);
      const filtraContacto = JSON.stringify(pub.data).includes('contacto') || 'contacto' in consulta.data;
      return { ok: r.status === 200 && aparece && !filtraContacto && consulta.data.estado === 'VERIFICADO', obtenido: `revisión=${r.status}; publicado=${aparece}; contacto expuesto=${filtraContacto}` };
    });

  await caso('CP-012', 'CU13 Reporte rechazado no se publica (CA011)', 'Reclamo de cobro rechazado con observación',
    'Queda RECHAZADO y no aparece en incidentes públicos', async () => {
      anonimo();
      const n = await api('POST', '/reportes', { tipo: 'COBRO', linea_id: 2, fecha_suceso: '2026-12-21', hora_cobro: '23:30', monto_cobrado: 5, categoria_id: 1, descripcion: 'Me cobraron más del pasaje regular.' });
      await revisor();
      const lista = await api('GET', '/reportes?estado=PENDIENTE');
      const rep = lista.data.find((x) => x.codigo === n.data.codigo);
      const r = await api('PATCH', `/reportes/${rep.id}/estado`, { estado: 'RECHAZADO', observacion: 'Sin sustento suficiente.' });
      anonimo();
      const pub = await api('GET', '/lineas/2/incidentes');
      return { ok: r.data.estado === 'RECHAZADO' && !pub.data.some((i) => i.codigo === n.data.codigo), obtenido: `estado=${r.data.estado}; publicado=${pub.data.some((i) => i.codigo === n.data.codigo)}` };
    });

  await caso('CP-013', 'CU07 Consultar estado con código (RF23)', 'GET /reportes/{codigo} con un código existente e inexistente',
    '200 con el estado para el existente y 404 para el inexistente', async () => {
      anonimo();
      const a = await api('GET', `/reportes/${globalThis.__codigo}`);
      const b = await api('GET', '/reportes/MSCZ-NOEXISTE');
      return { ok: a.status === 200 && b.status === 404, obtenido: `existente=${a.status} (${a.data.estado}); inexistente=${b.status}` };
    });

  await caso('CP-014', 'CU08 Número de línea único (RN-01)', 'Crear línea con número "35" ya existente',
    'Rechaza con 409', async () => {
      await admin();
      const r = await api('POST', '/lineas', { numero: '35', nombre: 'Duplicada', operador: 'X', fuente: 'Prueba' });
      return { ok: r.status === 409, obtenido: `${r.status}: ${r.data.error}` };
    });

  await caso('CP-015', 'CU08 Línea activa necesita ruta con 2 paradas (RN-02)', 'Activar la línea 99 que no tiene ruta',
    'Rechaza la activación', async () => {
      await admin();
      const l = (await api('GET', '/lineas?q=99')).data[0];
      const r = await api('PUT', `/lineas/${l.id}`, { numero: '99', nombre: l.nombre, operador: l.operador, fuente: l.fuente, estado: 'ACTIVA' });
      return { ok: r.status === 400, obtenido: `${r.status}: ${r.data.error}` };
    });

  await caso('CP-016', 'CU08 Eliminar parada en línea activa (RN-05)', 'Eliminar la parada 1 (Plaza 24 de Septiembre)',
    'Bloquea con 409', async () => {
      await admin();
      const r = await api('DELETE', '/paradas/1');
      return { ok: r.status === 409, obtenido: `${r.status}: ${r.data.error}` };
    });

  await caso('CP-017', 'CU08 Coordenadas inválidas (RN-06)', 'Crear parada con latitud 120',
    'Rechaza con 400', async () => {
      await admin();
      const r = await api('POST', '/paradas', { nombre: 'X', zona: 'Y', latitud: 120, longitud: -63 });
      return { ok: r.status === 400, obtenido: `${r.status}: ${r.data.error}` };
    });

  await caso('CP-018', 'CU10 Registrar micro y capacidad (RF13, RN-14)', 'Crear micro placa 9999-ZZZ capacidad 40 y repetirlo',
    'Primero 201, repetido 409; capacidad 0 rechazada', async () => {
      await admin();
      const a = await api('POST', '/micros', { placa: '9999-zzz', capacidad_maxima: 40 });
      const b = await api('POST', '/micros', { placa: '9999-ZZZ', capacidad_maxima: 40 });
      const c = await api('POST', '/micros', { placa: '0000-AAA', capacidad_maxima: 0 });
      return { ok: a.status === 201 && b.status === 409 && c.status === 400, obtenido: `${a.status}/${b.status}/${c.status}` };
    });

  await caso('CP-019', 'CU01 Planificar viaje (RF20, RN-09)', 'Origen Plan 3000 (8) → Plaza (1) y el inverso',
    'Ofrece 35 IDA; el inverso ofrece 35 VUELTA y nunca IDA', async () => {
      anonimo();
      const a = await api('GET', '/planificar?origen=8&destino=1');
      const b = await api('GET', '/planificar?origen=1&destino=8');
      const ok = a.data.opciones.some((o) => o.numero === '35' && o.sentido === 'IDA') &&
        b.data.opciones.some((o) => o.numero === '35' && o.sentido === 'VUELTA') && !b.data.opciones.some((o) => o.numero === '35' && o.sentido === 'IDA');
      return { ok, obtenido: `8→1: ${a.data.opciones.map((o) => `${o.numero}/${o.sentido}`).join(', ')} | 1→8: ${b.data.opciones.map((o) => `${o.numero}/${o.sentido}`).join(', ')}` };
    });

  await caso('CP-020', 'Línea inactiva oculta al público (RN-10)', 'Buscar "99" sin sesión',
    '0 resultados', async () => {
      anonimo();
      const r = await api('GET', '/lineas?q=99');
      return { ok: r.data.length === 0, obtenido: `${r.data.length} resultado(s)` };
    });

  await caso('CP-025', 'Inicio con Google sin configurar no abre sesión ni expone nada (RN-07)', 'GET /auth/config; POST /auth/google con credencial falsa; luego GET /reportes sin sesión',
    'googleClientId null; 501 "no configurado"; sigue sin acceso (401/403)', async () => {
      anonimo();
      const c = await api('GET', '/auth/config');
      const g = await api('POST', '/auth/google', { credential: 'token-falso' });
      const bandeja = await api('GET', '/reportes?estado=PENDIENTE');
      const ok = c.status === 200 && c.data.googleClientId === null && g.status === 501 && [401, 403].includes(bandeja.status);
      return { ok, obtenido: `config ${JSON.stringify(c.data)}; google ${g.status}; bandeja ${bandeja.status}` };
    });

  await caso('CP-024', 'Planificador con un transbordo cuando no hay línea directa (CU01)', 'GET /planificar?origen=8&destino=5 (Plan 3000 → Equipetrol); y origen=8&destino=1 (directo)',
    'Sin directas; transbordo línea 35 → línea 18 con parada compartida; el caso directo no propone transbordos', async () => {
      anonimo();
      const a = await api('GET', '/planificar?origen=8&destino=5');
      const b = await api('GET', '/planificar?origen=8&destino=1');
      const t = a.data.transbordos && a.data.transbordos[0];
      const ok = a.status === 200 && a.data.opciones.length === 0 && !!t && t.tramo_a.numero === '35' && t.tramo_b.numero === '18'
        && t.paradas_total === t.tramo_a.paradas + t.tramo_b.paradas && b.data.opciones.length > 0 && b.data.transbordos.length === 0;
      return { ok, obtenido: t ? `${a.data.transbordos.length} opción(es); mejor: línea ${t.tramo_a.numero} → baja en ${t.transbordo.nombre} → línea ${t.tramo_b.numero} (${t.paradas_total} paradas); directo 8→1: ${b.data.opciones.length} directa(s), ${b.data.transbordos.length} transbordo(s)` : 'sin transbordos' };
    });

  await caso('CP-023', 'Cobro indebido con interno: el revisor ve la placa del micro; interno inválido y duplicado se rechazan (RN-15)', 'POST /reportes COBRO línea 1 interno "05"; interno "ab cd!"; POST /micros con interno repetido en la línea 1',
    '201 y bandeja con interno 05 y placa 3456-CDE; 400 interno inválido; 409 interno repetido', async () => {
      anonimo();
      const ok1 = await api('POST', '/reportes', { tipo: 'COBRO', linea_id: 1, fecha_suceso: '2026-12-20', descripcion: 'Cobraron Bs 5 a un pasajero regular.', hora_cobro: '22:15', monto_cobrado: 5, interno: '05' });
      const mal = await api('POST', '/reportes', { tipo: 'COBRO', linea_id: 1, fecha_suceso: '2026-12-20', descripcion: 'Cobraron Bs 5 a un pasajero regular.', hora_cobro: '22:15', monto_cobrado: 5, interno: 'ab cd!' });
      await entrar('revisor@micrito.local', 'revisor123');
      const bandeja = await api('GET', '/reportes?estado=PENDIENTE');
      const mio = bandeja.data.find((x) => x.codigo === ok1.data.codigo);
      await entrar('admin@micrito.local', 'admin123');
      const dup = await api('POST', '/micros', { placa: 'ZZZ-999', interno: '05', capacidad_maxima: 30, linea_id: 1 });
      const ok = ok1.status === 201 && mal.status === 400 && !!mio && mio.interno === '05' && mio.micro_placa === '3456-CDE' && dup.status === 409;
      return { ok, obtenido: `crear ${ok1.status}; interno inválido ${mal.status}; bandeja interno ${mio && mio.interno} placa ${mio && mio.micro_placa}; interno repetido ${dup.status}` };
    });

  await caso('CP-022', 'Cerca de mí: qué micro tomar desde mi ubicación hacia Mutualista (CU01)', 'GET /cerca-de-mi?lat=-17.7918&lng=-63.1653&destino=10 (a ~30 m del Terminal Bimodal); ubicación inválida',
    'Primera opción: línea 7 subiendo en Terminal Bimodal (< 100 m); 400 con latitud inválida', async () => {
      anonimo();
      const r = await api('GET', '/cerca-de-mi?lat=-17.7918&lng=-63.1653&destino=10');
      const mal = await api('GET', '/cerca-de-mi?lat=abc&lng=-63.1653&destino=10');
      const o = r.data.opciones && r.data.opciones[0];
      const ok = r.status === 200 && !!o && o.numero === '7' && o.parada_abordaje.nombre === 'Terminal Bimodal' && o.caminata_m < 100 && mal.status === 400;
      return { ok, obtenido: o ? `línea ${o.numero}, sube en ${o.parada_abordaje.nombre}, camina ${o.caminata_m} m; latitud inválida → ${mal.status}` : `sin opciones (${r.status})` };
    });

  await caso('CP-021', 'Admin crea categoría con tarifa; nombre repetido y sin sesión se rechazan', 'POST /categorias "Niño menor de 5" + POST /tarifas Bs 0; repetir nombre; sin sesión',
    '201 + tarifa Bs 0; 409 al repetir; 401/403 sin sesión', async () => {
      anonimo();
      const sin = await api('POST', '/categorias', { nombre: 'Categoría X' });
      await entrar('admin@micrito.local', 'admin123');
      const c = await api('POST', '/categorias', { nombre: 'Niño menor de 5', descripcion: 'Con acompañante' });
      const t = await api('POST', '/tarifas', { categoria_id: c.data.id, monto: 0, vigente_desde: '2026-10-05', norma_respaldo: 'Ley Autonómica Municipal N.º 1913', fuente: 'Concejo Municipal' });
      const dup = await api('POST', '/categorias', { nombre: 'niño menor de 5' });
      const ok = [401, 403].includes(sin.status) && c.status === 201 && t.status === 201 && t.data.monto === 0 && dup.status === 409;
      return { ok, obtenido: `sin sesión ${sin.status}; crear ${c.status}; tarifa ${t.status} (Bs ${t.data.monto}); duplicado ${dup.status}` };
    });

  server.close();
  let fallidas = 0;
  for (const r of resultados) {
    if (r.estado === 'FALLIDA') fallidas++;
    console.log(`\n[${r.id}] ${r.funcionalidad}\n  Entrada : ${r.entrada}\n  Esperado: ${r.esperado}\n  Obtenido: ${r.obtenido}\n  Estado  : ${r.estado}`);
  }
  console.log(`\nResumen: ${resultados.length - fallidas}/${resultados.length} aprobadas`);
  process.exit(fallidas ? 1 : 0);
})();
