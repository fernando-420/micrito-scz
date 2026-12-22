// Ejecución de casos de prueba funcionales (caja negra) contra la API, con una BD temporal.
// Uso: npm test   (cada caso imprime ID, entrada, esperado, obtenido y estado)
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

const tmp = path.join(os.tmpdir(), `micrito-test-${Date.now()}.db`);
process.env.DB_PATH = tmp;
process.env.ADMIN_EMAIL = 'admin@micrito.local';
process.env.ADMIN_PASSWORD = 'admin123';
require('../scripts/init-db');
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

const resultados = [];
async function caso(id, funcionalidad, entrada, esperado, fn) {
  let obtenido, ok;
  try { ({ ok, obtenido } = await fn()); } catch (e) { ok = false; obtenido = `Excepción: ${e.message}`; }
  resultados.push({ id, funcionalidad, entrada, esperado, obtenido, estado: ok ? 'APROBADA' : 'FALLIDA' });
}

(async () => {
  await caso('CP-001', 'Búsqueda de líneas (RF-05/06)', 'q = "35"', 'Devuelve la línea 35 y su detalle con recorrido IDA/VUELTA', async () => {
    const lista = await api('GET', '/lineas?q=35');
    const det = await api('GET', `/lineas/${lista.data[0].id}`);
    const ok = lista.status === 200 && lista.data.length === 1 && lista.data[0].numero === '35' &&
      det.data.recorrido.IDA.length === 4 && det.data.recorrido.VUELTA.length === 4;
    return { ok, obtenido: `${lista.data.length} línea(s); número ${lista.data[0].numero}; IDA=${det.data.recorrido.IDA.map((p) => p.nombre).join(' > ')}` };
  });

  await caso('CP-002', 'Inicio de sesión (RF-01)', 'email admin@micrito.local con clave incorrecta, luego correcta', 'Rechaza (401) la incorrecta y acepta la correcta', async () => {
    const mala = await api('POST', '/auth/login', { email: 'admin@micrito.local', password: 'xxxx' });
    const buena = await api('POST', '/auth/login', { email: 'admin@micrito.local', password: 'admin123' });
    return { ok: mala.status === 401 && buena.status === 200, obtenido: `incorrecta=${mala.status} (${mala.data.error}); correcta=${buena.status}` };
  });

  await caso('CP-003', 'Planificar viaje (RF-08, RN-09)', 'Origen=Plan 3000 (8), destino=Plaza (1); luego invertido', 'Ofrece la línea 35 en IDA; invertido ofrece 35 en VUELTA, nunca en sentido contrario', async () => {
    const a = await api('GET', '/planificar?origen=8&destino=1');
    const b = await api('GET', '/planificar?origen=1&destino=8');
    const ok = a.data.opciones.some((o) => o.numero === '35' && o.sentido === 'IDA') &&
      b.data.opciones.some((o) => o.numero === '35' && o.sentido === 'VUELTA') &&
      !b.data.opciones.some((o) => o.numero === '35' && o.sentido === 'IDA');
    return { ok, obtenido: `8→1: ${a.data.opciones.map((o) => `${o.numero}/${o.sentido}`).join(', ')} | 1→8: ${b.data.opciones.map((o) => `${o.numero}/${o.sentido}`).join(', ')}` };
  });

  await caso('CP-004', 'Crear línea con número repetido (RN-01)', 'numero = "35" (ya existe)', 'Rechaza con 409', async () => {
    const r = await api('POST', '/lineas', { numero: '35', nombre: 'Duplicada', tarifa: 2, hora_inicio: '06:00', hora_fin: '20:00', frecuencia_min: 10 });
    return { ok: r.status === 409, obtenido: `${r.status}: ${r.data.error}` };
  });

  await caso('CP-005', 'Eliminar parada en línea activa (RN-05)', 'Eliminar parada 1 (Plaza 24 de Septiembre)', 'Bloquea con 409', async () => {
    const r = await api('DELETE', '/paradas/1');
    return { ok: r.status === 409, obtenido: `${r.status}: ${r.data.error}` };
  });

  await caso('CP-006', 'Tarifa inválida (RN-04)', 'tarifa = -5', 'Rechaza con 400', async () => {
    const r = await api('POST', '/lineas', { numero: '77', nombre: 'Prueba', tarifa: -5, hora_inicio: '06:00', hora_fin: '20:00', frecuencia_min: 10 });
    return { ok: r.status === 400, obtenido: `${r.status}: ${r.data.error}` };
  });

  await caso('CP-007', 'Reportar y gestionar incidencia (RF-09/10, RN-08)', 'Línea 12, tipo DESVIO; luego PENDIENTE→RESUELTA (salto) y PENDIENTE→EN_REVISION', 'Se crea PENDIENTE; el salto se rechaza; el paso válido se acepta', async () => {
    const lin = (await api('GET', '/lineas?q=12')).data[0];
    cookie = ''; // usuario anónimo puede reportar
    const c = await api('POST', '/incidencias', { linea_id: lin.id, tipo: 'DESVIO', descripcion: 'La línea 12 se desvía por la avenida por obras.' });
    await api('POST', '/auth/login', { email: 'admin@micrito.local', password: 'admin123' });
    const salto = await api('PATCH', `/incidencias/${c.data.id}/estado`, { estado: 'RESUELTA' });
    const paso = await api('PATCH', `/incidencias/${c.data.id}/estado`, { estado: 'EN_REVISION' });
    return { ok: c.status === 201 && c.data.estado === 'PENDIENTE' && salto.status === 409 && paso.data.estado === 'EN_REVISION',
      obtenido: `crear=${c.status}/${c.data.estado}; salto=${salto.status}; paso=${paso.data.estado}` };
  });

  await caso('CP-008', 'Control de acceso (RN-07)', 'Crear parada sin iniciar sesión', 'Rechaza con 401', async () => {
    cookie = '';
    const r = await api('POST', '/paradas', { nombre: 'X', zona: 'Y', latitud: 0, longitud: 0 });
    return { ok: r.status === 401, obtenido: `${r.status}: ${r.data.error}` };
  });

  await caso('CP-009', 'Línea inactiva oculta al público (RN-10)', 'Buscar "99" sin sesión', 'No aparece (0 resultados)', async () => {
    cookie = '';
    const r = await api('GET', '/lineas?q=99');
    return { ok: r.status === 200 && r.data.length === 0, obtenido: `${r.data.length} resultado(s)` };
  });

  server.close();
  try { fs.rmSync(tmp, { force: true }); } catch { /* en Windows el archivo sigue abierto; es temporal */ }
  let fallidas = 0;
  for (const r of resultados) {
    if (r.estado === 'FALLIDA') fallidas++;
    console.log(`\n[${r.id}] ${r.funcionalidad}\n  Entrada : ${r.entrada}\n  Esperado: ${r.esperado}\n  Obtenido: ${r.obtenido}\n  Estado  : ${r.estado}`);
  }
  console.log(`\nResumen: ${resultados.length - fallidas}/${resultados.length} aprobadas`);
  process.exit(fallidas ? 1 : 0);
})();
