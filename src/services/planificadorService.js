const recorridos = require('../repositories/recorridoRepository');
const paradas = require('../repositories/paradaRepository');
const { AppError, notFound } = require('../utils/errors');

/** RF-08: líneas directas de origen a destino. Aplica RN-09 (orden) y RN-10 (solo activas). */
function planificar(origenId, destinoId) {
  const o = Number(origenId);
  const d = Number(destinoId);
  if (!Number.isInteger(o) || !Number.isInteger(d)) throw new AppError('Debe indicar parada de origen y de destino');
  if (o === d) throw new AppError('El origen y el destino deben ser distintos');
  const origen = paradas.porId(o);
  const destino = paradas.porId(d);
  if (!origen) throw notFound('Parada de origen');
  if (!destino) throw notFound('Parada de destino');
  return { origen, destino, opciones: recorridos.conectar(o, d) };
}

module.exports = { planificar };
