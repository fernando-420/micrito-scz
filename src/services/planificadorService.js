const rutas = require('../repositories/rutaRepository');
const paradas = require('../repositories/paradaRepository');
const { AppError, notFound } = require('../utils/errors');

/** CU01 / RF20 (Should Have): líneas directas de origen a destino. Aplica RN-09 (orden) y RN-10 (solo activas). */
async function planificar(origenId, destinoId) {
  const o = Number(origenId);
  const d = Number(destinoId);
  if (!Number.isInteger(o) || !Number.isInteger(d)) throw new AppError('Debe indicar parada de origen y de destino');
  if (o === d) throw new AppError('El origen y el destino deben ser distintos');
  const origen = await paradas.porId(o);
  const destino = await paradas.porId(d);
  if (!origen) throw notFound('Parada de origen');
  if (!destino) throw notFound('Parada de destino');
  return { origen, destino, opciones: await rutas.conectar(o, d) };
}

module.exports = { planificar };
