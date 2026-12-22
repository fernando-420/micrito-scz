const tarifas = require('../repositories/tarifaRepository');
const { transaction } = require('../config/db');
const { AppError, notFound } = require('../utils/errors');

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

const categorias = () => tarifas.categorias();
const listar = () => tarifas.listar();

/** CA004–CA006: si no hay tarifa registrada se informa, nunca se estima un monto. */
async function porCategoria(categoriaId) {
  const cat = await tarifas.categoriaPorId(Number(categoriaId));
  if (!cat) throw notFound('Categoría');
  const t = await tarifas.porCategoria(cat.id);
  if (!t) throw new AppError(`No hay una tarifa registrada para la categoría "${cat.nombre}"`, 404);
  return { categoria: cat.nombre, monto: t.monto, vigente_desde: t.vigente_desde, norma_respaldo: t.norma_respaldo, fuente: t.fuente, actualizado_en: t.actualizado_en };
}

/** RF01/RF03/CU09: carga o actualiza la tarifa de una categoría y guarda el historial (RN-12, RNF11). */
async function cargar(usuarioId, datos) {
  const cat = await tarifas.categoriaPorId(Number(datos.categoria_id));
  if (!cat) throw notFound('Categoría');
  const monto = Number(datos.monto);
  if (datos.monto === '' || datos.monto == null || !Number.isFinite(monto) || monto < 0)
    throw new AppError('El monto debe ser un número mayor o igual a 0');                                 // RN-04
  if (!FECHA.test(String(datos.vigente_desde ?? '')) || Number.isNaN(Date.parse(datos.vigente_desde)))
    throw new AppError('La fecha de vigencia debe tener formato AAAA-MM-DD');
  const norma = String(datos.norma_respaldo ?? '').trim();
  const fuente = String(datos.fuente ?? '').trim();
  if (!norma) throw new AppError('Debe indicar la norma de respaldo');
  if (!fuente) throw new AppError('Debe indicar la fuente');
  const t = { monto, vigente_desde: datos.vigente_desde, norma_respaldo: norma, fuente };

  await transaction(async () => {
    const actual = await tarifas.porCategoria(cat.id);
    if (actual) {
      await tarifas.actualizar(actual.id, t);
      await tarifas.registrarHistorial(actual.id, actual.monto, monto, usuarioId);
    } else {
      const id = await tarifas.crear({ categoria_id: cat.id, ...t });
      await tarifas.registrarHistorial(id, null, monto, usuarioId);
    }
  });
  return porCategoria(cat.id);
}

async function historial(categoriaId) {
  if (!(await tarifas.categoriaPorId(Number(categoriaId)))) throw notFound('Categoría');
  return tarifas.historial(Number(categoriaId));
}

module.exports = { categorias, listar, porCategoria, cargar, historial };
