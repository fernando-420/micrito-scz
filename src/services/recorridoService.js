const recorridos = require('../repositories/recorridoRepository');
const lineas = require('../repositories/lineaRepository');
const paradas = require('../repositories/paradaRepository');
const { AppError, notFound } = require('../utils/errors');

/** Agrega una parada al recorrido de una línea (RN-03). Si no se indica orden, se agrega al final. */
function agregar(lineaId, { parada_id, sentido, orden }) {
  if (!lineas.porId(lineaId)) throw notFound('Línea');
  if (!paradas.porId(parada_id)) throw notFound('Parada');
  if (!['IDA', 'VUELTA'].includes(sentido)) throw new AppError('El sentido debe ser IDA o VUELTA');

  const ord = orden === undefined || orden === '' || orden === null
    ? recorridos.maxOrden(lineaId, sentido) + 1
    : Number(orden);
  if (!Number.isInteger(ord) || ord < 1) throw new AppError('El orden debe ser un entero mayor o igual a 1');
  if (recorridos.existeOrden(lineaId, sentido, ord))
    throw new AppError(`Ya existe una parada en la posición ${ord} del sentido ${sentido}`, 409);       // RN-03
  if (recorridos.existeParada(lineaId, sentido, parada_id))
    throw new AppError('Esa parada ya está en el recorrido de este sentido', 409);

  return recorridos.porId(recorridos.agregar(lineaId, parada_id, sentido, ord));
}

function quitar(id) {
  const r = recorridos.porId(id);
  if (!r) throw notFound('Elemento del recorrido');
  const linea = lineas.porId(r.linea_id);
  if (linea.estado === 'ACTIVA') {                                                                       // RN-02
    const otroSentido = r.sentido === 'IDA' ? 'VUELTA' : 'IDA';
    const quedan = recorridos.contar(r.linea_id, r.sentido) - 1;
    if (quedan < 2 && recorridos.contar(r.linea_id, otroSentido) < 2)
      throw new AppError('No se puede quitar: una línea ACTIVA necesita al menos 2 paradas', 409);
  }
  recorridos.eliminar(id);
}

module.exports = { agregar, quitar };
