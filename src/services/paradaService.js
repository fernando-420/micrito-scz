const paradas = require('../repositories/paradaRepository');
const { transaction } = require('../config/db');
const { AppError, notFound } = require('../utils/errors');

function validar(d) {
  const nombre = String(d.nombre ?? '').trim();
  const zona = String(d.zona ?? '').trim();
  const tipo = d.tipo || 'REFERENCIAL';
  const latitud = Number(d.latitud);
  const longitud = Number(d.longitud);
  if (!nombre) throw new AppError('El nombre de la parada es obligatorio');
  if (!zona) throw new AppError('La zona es obligatoria');
  if (!['OFICIAL', 'REFERENCIAL'].includes(tipo)) throw new AppError('El tipo de parada debe ser OFICIAL o REFERENCIAL');
  if (d.latitud === '' || d.longitud === '' || d.latitud == null || d.longitud == null ||
      !Number.isFinite(latitud) || !Number.isFinite(longitud)) throw new AppError('Latitud y longitud deben ser numéricas');
  if (latitud < -90 || latitud > 90) throw new AppError('Latitud fuera de rango (-90 a 90)');           // RN-06
  if (longitud < -180 || longitud > 180) throw new AppError('Longitud fuera de rango (-180 a 180)');    // RN-06
  return { nombre, zona, latitud, longitud, tipo };
}

const listar = (q) => paradas.listar(String(q || '').trim());

function detalle(id, esAdmin) {
  const p = paradas.porId(id);
  if (!p) throw notFound('Parada');
  return { ...p, lineas: paradas.lineasQuePasan(id, !esAdmin) };
}

const crear = (d) => paradas.porId(paradas.crear(validar(d)));

function actualizar(id, d) {
  if (!paradas.porId(id)) throw notFound('Parada');
  paradas.actualizar(id, validar(d));
  return paradas.porId(id);
}

function eliminar(id) {
  if (!paradas.porId(id)) throw notFound('Parada');
  if (paradas.usadaEnLineaActiva(id))                                                                   // RN-05
    throw new AppError('No se puede eliminar: la parada pertenece a la ruta de una línea ACTIVA', 409);
  transaction(() => {
    paradas.quitarDeRutas(id); // solo quedan rutas de líneas inactivas
    paradas.eliminar(id);
  });
}

module.exports = { listar, detalle, crear, actualizar, eliminar };
