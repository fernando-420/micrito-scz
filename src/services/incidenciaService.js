const incidencias = require('../repositories/incidenciaRepository');
const lineas = require('../repositories/lineaRepository');
const { AppError, notFound } = require('../utils/errors');

const TIPOS = ['DESVIO', 'RETRASO', 'TARIFA', 'OTRO'];
const SIGUIENTE = { PENDIENTE: 'EN_REVISION', EN_REVISION: 'RESUELTA' }; // RN-08

function crear({ linea_id, tipo, descripcion, contacto }) {
  const linea = lineas.porId(Number(linea_id));
  if (!linea) throw notFound('Línea');
  if (!TIPOS.includes(tipo)) throw new AppError('Tipo de incidencia inválido');
  const desc = String(descripcion ?? '').trim();
  if (desc.length < 10) throw new AppError('La descripción debe tener al menos 10 caracteres');
  if (desc.length > 500) throw new AppError('La descripción no puede superar 500 caracteres');
  const id = incidencias.crear({ linea_id: linea.id, tipo, descripcion: desc, contacto: String(contacto ?? '').trim().slice(0, 100) });
  return incidencias.porId(id);
}

const listar = (estado) => incidencias.listar(estado || null);

function cambiarEstado(id, estado) {
  const inc = incidencias.porId(id);
  if (!inc) throw notFound('Incidencia');
  if (SIGUIENTE[inc.estado] !== estado)
    throw new AppError(`Transición no permitida: ${inc.estado} → ${estado}. Flujo: PENDIENTE → EN_REVISION → RESUELTA`, 409);
  incidencias.cambiarEstado(id, estado);
  return incidencias.porId(id);
}

module.exports = { crear, listar, cambiarEstado };
