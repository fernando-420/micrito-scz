const lineas = require('../repositories/lineaRepository');
const rutas = require('../repositories/rutaRepository');
const horarios = require('../repositories/horarioRepository');
const reportes = require('../repositories/reporteRepository');
const { AppError, notFound } = require('../utils/errors');

/** Valida datos de una línea y aplica RN-01 y RN-02. */
function validar(datos, idActual) {
  const numero = String(datos.numero ?? '').trim();
  const nombre = String(datos.nombre ?? '').trim();
  const operador = String(datos.operador ?? '').trim();
  const fuente = String(datos.fuente ?? '').trim();
  const estado = datos.estado || 'INACTIVA';

  if (!numero) throw new AppError('El número de línea es obligatorio');
  if (!nombre) throw new AppError('El nombre de la línea es obligatorio');
  if (!operador) throw new AppError('El operador es obligatorio');
  if (!fuente) throw new AppError('Debe indicar la fuente del dato (autoridad, operador, etc.)');
  if (!['ACTIVA', 'INACTIVA'].includes(estado)) throw new AppError('Estado inválido');

  const existente = lineas.porNumero(numero);
  if (existente && existente.id !== idActual)
    throw new AppError(`Ya existe una línea con el número ${numero}`, 409);                      // RN-01

  if (estado === 'ACTIVA' && !(idActual && rutas.maxParadasLinea(idActual) >= 2))               // RN-02
    throw new AppError('Una línea necesita una ruta con al menos 2 paradas para estar ACTIVA');
  return { numero, nombre, operador, fuente, estado };
}

const buscar = (q, esAdmin) => lineas.buscar(String(q || '').trim(), !esAdmin);                 // RN-10

function detalle(id, esAdmin) {
  const l = lineas.porId(id);
  if (!l || (l.estado !== 'ACTIVA' && !esAdmin)) throw notFound('Línea');
  const rutasLinea = {};
  for (const r of rutas.deLinea(id)) {
    rutasLinea[r.sentido] = { id: r.id, trazado: r.trazado ? JSON.parse(r.trazado) : null, paradas: rutas.paradasDeRuta(r.id) };
  }
  return { ...l, rutas: rutasLinea, horarios: horarios.deLinea(id) };
}

/** RF21 / RN-11: solo incidentes verificados, sin datos del denunciante. */
function incidentes(id, esAdmin) {
  const l = lineas.porId(id);
  if (!l || (l.estado !== 'ACTIVA' && !esAdmin)) throw notFound('Línea');
  return reportes.incidentesVerificados(id);
}

function crear(datos) {
  if ((datos.estado || 'INACTIVA') === 'ACTIVA')
    throw new AppError('Una línea nueva no tiene ruta: créela INACTIVA, defina su ruta y luego actívela');
  return lineas.porId(lineas.crear(validar({ ...datos, estado: 'INACTIVA' })));
}

function actualizar(id, datos) {
  if (!lineas.porId(id)) throw notFound('Línea');
  lineas.actualizar(id, validar(datos, id));
  return lineas.porId(id);
}

function eliminar(id) {
  if (!lineas.porId(id)) throw notFound('Línea');
  lineas.eliminar(id);
}

module.exports = { buscar, detalle, incidentes, crear, actualizar, eliminar };
