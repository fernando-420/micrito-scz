const lineas = require('../repositories/lineaRepository');
const recorridos = require('../repositories/recorridoRepository');
const { AppError, notFound } = require('../utils/errors');

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Valida datos de una línea y aplica RN-01, RN-02, RN-04. */
function validar(datos, idActual) {
  const numero = String(datos.numero ?? '').trim();
  const nombre = String(datos.nombre ?? '').trim();
  const tarifa = Number(datos.tarifa);
  const frecuencia = Number(datos.frecuencia_min);
  const estado = datos.estado || 'INACTIVA';

  if (!numero) throw new AppError('El número de línea es obligatorio');
  if (!nombre) throw new AppError('El nombre de la línea es obligatorio');
  if (datos.tarifa === '' || datos.tarifa == null || !Number.isFinite(tarifa) || tarifa < 0)
    throw new AppError('La tarifa debe ser un número mayor o igual a 0');                      // RN-04
  if (!HORA.test(datos.hora_inicio) || !HORA.test(datos.hora_fin))
    throw new AppError('Los horarios deben tener formato HH:MM');
  if (!Number.isInteger(frecuencia) || frecuencia <= 0)
    throw new AppError('La frecuencia debe ser un entero mayor a 0 (minutos)');
  if (!['ACTIVA', 'INACTIVA'].includes(estado)) throw new AppError('Estado inválido');

  const existente = lineas.porNumero(numero);
  if (existente && existente.id !== idActual)
    throw new AppError(`Ya existe una línea con el número ${numero}`, 409);                     // RN-01

  if (estado === 'ACTIVA') {                                                                    // RN-02
    const ok = idActual && ['IDA', 'VUELTA'].some((s) => recorridos.contar(idActual, s) >= 2);
    if (!ok) throw new AppError('Una línea necesita al menos 2 paradas en su recorrido para estar ACTIVA');
  }
  return { numero, nombre, tarifa, hora_inicio: datos.hora_inicio, hora_fin: datos.hora_fin, frecuencia_min: frecuencia, estado };
}

function buscar(q, esAdmin) {
  return lineas.buscar(String(q || '').trim(), !esAdmin);                                       // RN-10
}

function detalle(id, esAdmin) {
  const l = lineas.porId(id);
  if (!l || (l.estado !== 'ACTIVA' && !esAdmin)) throw notFound('Línea');
  const rec = recorridos.deLinea(id);
  return {
    ...l,
    recorrido: {
      IDA: rec.filter((r) => r.sentido === 'IDA'),
      VUELTA: rec.filter((r) => r.sentido === 'VUELTA'),
    },
  };
}

function crear(datos) {
  if ((datos.estado || 'INACTIVA') === 'ACTIVA')
    throw new AppError('Una línea nueva no tiene recorrido: créela INACTIVA, defina sus paradas y luego actívela');
  const l = validar({ ...datos, estado: 'INACTIVA' });
  return lineas.porId(lineas.crear(l));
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

module.exports = { buscar, detalle, crear, actualizar, eliminar };
