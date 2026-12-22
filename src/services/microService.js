const micros = require('../repositories/microRepository');
const lineas = require('../repositories/lineaRepository');
const { AppError, notFound } = require('../utils/errors');

const listar = () => micros.listar();

/** RF13 / CU10: registra un micro con su capacidad máxima (RN-14). */
async function crear(d) {
  const placa = String(d.placa ?? '').trim().toUpperCase();
  const capacidad = Number(d.capacidad_maxima);
  const estado = d.estado || 'ACTIVO';
  if (!placa) throw new AppError('La placa es obligatoria');
  if (!Number.isInteger(capacidad) || capacidad <= 0) throw new AppError('La capacidad máxima debe ser un entero mayor a 0');
  if (!['ACTIVO', 'INACTIVO', 'MANTENIMIENTO'].includes(estado)) throw new AppError('Estado de micro inválido');
  let linea_id = null;
  if (d.linea_id !== undefined && d.linea_id !== null && d.linea_id !== '') {
    if (!(await lineas.porId(Number(d.linea_id)))) throw notFound('Línea');
    linea_id = Number(d.linea_id);
  }
  const interno = String(d.interno ?? '').trim() || null;                                               // RN-15
  if (interno && !/^[0-9A-Za-z-]{1,10}$/.test(interno)) throw new AppError('El interno debe tener hasta 10 letras, números o guiones');
  if (interno && !linea_id) throw new AppError('Para asignar un interno el micro debe pertenecer a una línea');
  if (interno && (await micros.porInterno(linea_id, interno))) throw new AppError(`Ya existe el interno ${interno} en esa línea`, 409);
  if (await micros.porPlaca(placa)) throw new AppError(`Ya existe un micro con la placa ${placa}`, 409);
  return micros.porId(await micros.crear({ placa, interno, capacidad_maxima: capacidad, estado, linea_id }));
}

module.exports = { listar, crear };
