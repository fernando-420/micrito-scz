const rutas = require('../repositories/rutaRepository');
const lineas = require('../repositories/lineaRepository');
const paradas = require('../repositories/paradaRepository');
const { transaction } = require('../config/db');
const { AppError, notFound } = require('../utils/errors');

/** Agrega una parada a la ruta de una línea (RN-03). Sin orden, se agrega al final. */
async function agregarParada(lineaId, { parada_id, sentido, orden }) {
  if (!(await lineas.porId(lineaId))) throw notFound('Línea');
  if (!(await paradas.porId(parada_id))) throw notFound('Parada');
  if (!['IDA', 'VUELTA'].includes(sentido)) throw new AppError('El sentido debe ser IDA o VUELTA');

  return transaction(async () => {
    const ruta = await rutas.obtenerOCrear(lineaId, sentido);
    const ord = orden === undefined || orden === '' || orden === null ? (await rutas.maxOrden(ruta.id)) + 1 : Number(orden);
    if (!Number.isInteger(ord) || ord < 1) throw new AppError('El orden debe ser un entero mayor o igual a 1');
    if (await rutas.existeOrden(ruta.id, ord)) throw new AppError(`Ya existe una parada en la posición ${ord} del sentido ${sentido}`, 409); // RN-03
    if (await rutas.existeParada(ruta.id, parada_id)) throw new AppError('Esa parada ya está en la ruta de este sentido', 409);
    await lineas.tocar(lineaId);
    return { id: await rutas.agregarParada(ruta.id, parada_id, ord), ruta_id: ruta.id, orden: ord };
  });
}

async function quitarParada(id) {
  const p = await rutas.puntoPorId(id);
  if (!p) throw notFound('Parada de la ruta');
  const linea = await lineas.porId(p.linea_id);
  if (linea.estado === 'ACTIVA') {                                                                       // RN-02
    const cantidades = [];
    for (const r of await rutas.deLinea(p.linea_id)) {
      const n = (await rutas.paradasDeRuta(r.id)).length;
      cantidades.push(r.id === p.ruta_id ? n - 1 : n);
    }
    if (Math.max(0, ...cantidades) < 2)
      throw new AppError('No se puede quitar: una línea ACTIVA necesita una ruta con al menos 2 paradas', 409);
  }
  await rutas.quitarPunto(id);
  await lineas.tocar(p.linea_id);
}

module.exports = { agregarParada, quitarParada };
