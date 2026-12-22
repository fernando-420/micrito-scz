const horarios = require('../repositories/horarioRepository');
const lineas = require('../repositories/lineaRepository');
const { transaction } = require('../config/db');
const { AppError, notFound } = require('../utils/errors');

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

/** RF25: reemplaza el horario semanal de una línea. */
async function reemplazar(lineaId, lista) {
  if (!(await lineas.porId(lineaId))) throw notFound('Línea');
  if (!Array.isArray(lista) || lista.length === 0) throw new AppError('Debe enviar al menos un día de horario');
  const dias = new Set();
  const limpios = lista.map((h) => {
    const dia = Number(h.dia);
    const frecuencia = Number(h.frecuencia_min);
    if (!Number.isInteger(dia) || dia < 1 || dia > 7) throw new AppError('El día debe ser un número de 1 (lunes) a 7 (domingo)');
    if (dias.has(dia)) throw new AppError(`El día ${dia} está repetido`);
    dias.add(dia);
    if (!HORA.test(h.hora_inicio) || !HORA.test(h.hora_fin)) throw new AppError('Los horarios deben tener formato HH:MM');
    if (!Number.isInteger(frecuencia) || frecuencia <= 0) throw new AppError('La frecuencia debe ser un entero mayor a 0 (minutos)');
    return { dia, hora_inicio: h.hora_inicio, hora_fin: h.hora_fin, frecuencia_min: frecuencia };
  });
  await transaction(async () => {
    await horarios.borrarDeLinea(lineaId);
    for (const h of limpios) await horarios.insertar(lineaId, h);
    await lineas.tocar(lineaId);
  });
  return horarios.deLinea(lineaId);
}

module.exports = { reemplazar };
