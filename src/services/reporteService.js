const crypto = require('node:crypto');
const reportes = require('../repositories/reporteRepository');
const lineas = require('../repositories/lineaRepository');
const tarifas = require('../repositories/tarifaRepository');
const { AppError, notFound } = require('../utils/errors');

const TIPOS_INCIDENTE = ['ACCIDENTE', 'ROBO', 'ACOSO', 'DESVIO', 'MALTRATO', 'OTRO'];
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const INTERNO = /^[0-9A-Za-z-]{1,10}$/;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sin caracteres ambiguos

async function generarCodigo() {
  for (;;) {
    let c = 'MSCZ-';
    for (const b of crypto.randomBytes(6)) c += ALFABETO[b % ALFABETO.length];
    if (!(await reportes.existeCodigo(c))) return c;
  }
}

function hoy() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** CU04 / CU05: registra un reclamo de cobro o un incidente con estado PENDIENTE y código de seguimiento. */
async function crear(d) {
  const tipo = d.tipo;
  if (!['COBRO', 'INCIDENTE'].includes(tipo)) throw new AppError('El tipo de reporte debe ser COBRO o INCIDENTE');

  const faltan = [];                                                                                     // CA008
  if (!d.linea_id) faltan.push('la línea');
  if (!d.fecha_suceso) faltan.push('la fecha del suceso');
  const descripcion = String(d.descripcion ?? '').trim();
  if (!descripcion) faltan.push('la descripción');
  if (tipo === 'COBRO') {
    if (!d.hora_cobro) faltan.push('la hora del cobro');
    if (d.monto_cobrado === undefined || d.monto_cobrado === null || d.monto_cobrado === '') faltan.push('el monto cobrado');
  } else if (!d.tipo_incidente) faltan.push('el tipo de incidente');
  if (faltan.length) throw new AppError(`Falta completar: ${faltan.join(', ')}`);

  const linea = await lineas.porId(Number(d.linea_id));
  if (!linea || linea.estado !== 'ACTIVA') throw notFound('Línea');
  if (!FECHA.test(d.fecha_suceso) || Number.isNaN(Date.parse(d.fecha_suceso))) throw new AppError('La fecha del suceso no es válida');
  if (d.fecha_suceso > hoy()) throw new AppError('La fecha del suceso no puede ser posterior a hoy');       // RN-13
  if (descripcion.length < 10) throw new AppError('La descripción debe tener al menos 10 caracteres');
  if (descripcion.length > 500) throw new AppError('La descripción no puede superar 500 caracteres');

  const r = {
    codigo: await generarCodigo(), tipo, linea_id: linea.id, fecha_suceso: d.fecha_suceso, descripcion,
    contacto: String(d.contacto ?? '').trim().slice(0, 100) || null,
    interno: null,
    hora_cobro: null, monto_cobrado: null, categoria_id: null, tipo_incidente: null, lugar: null,
  };
  if (tipo === 'COBRO') {
    const monto = Number(d.monto_cobrado);
    if (!HORA.test(d.hora_cobro)) throw new AppError('La hora del cobro debe tener formato HH:MM');
    if (!Number.isFinite(monto) || monto < 0) throw new AppError('El monto cobrado debe ser un número mayor o igual a 0');
    if (d.categoria_id && !(await tarifas.categoriaPorId(Number(d.categoria_id)))) throw notFound('Categoría');
    Object.assign(r, { hora_cobro: d.hora_cobro, monto_cobrado: monto, categoria_id: d.categoria_id ? Number(d.categoria_id) : null });
  } else {
    if (!TIPOS_INCIDENTE.includes(d.tipo_incidente)) throw new AppError('Tipo de incidente inválido');
    Object.assign(r, { tipo_incidente: d.tipo_incidente, lugar: String(d.lugar ?? '').trim().slice(0, 150) || null });
  }
  const interno = String(d.interno ?? '').trim();                                                       // RN-15: opcional, pero si viene debe ser válido
  if (interno && !INTERNO.test(interno)) throw new AppError('El interno debe tener hasta 10 letras, números o guiones');
  r.interno = interno || null;
  const id = await reportes.crear(r);
  const creado = await reportes.porId(id);
  return { codigo: creado.codigo, estado: creado.estado };
}

/** CU07 / RF23: el pasajero consulta el estado con su código (sin exponer contacto). */
async function consultar(codigo) {
  const r = await reportes.porCodigo(String(codigo || '').trim().toUpperCase());
  if (!r) throw notFound('Reporte');
  return r;
}

const listar = (estado) => {
  if (estado && !['PENDIENTE', 'VERIFICADO', 'RECHAZADO'].includes(estado)) throw new AppError('Estado inválido');
  return reportes.listar(estado || null);
};

const revisados = (lineaId) => reportes.incidentesRevisados(lineaId ? Number(lineaId) : null);

/** CU13 / RF22: verifica o rechaza un reporte pendiente; la observación es obligatoria (RN-08). */
async function revisar(id, usuario, { estado, observacion }) {
  const r = await reportes.porId(id);
  if (!r) throw notFound('Reporte');
  if (!['VERIFICADO', 'RECHAZADO'].includes(estado)) throw new AppError('El resultado debe ser VERIFICADO o RECHAZADO');
  const obs = String(observacion ?? '').trim();
  if (!obs) throw new AppError('Debe escribir una observación');                                         // CA012
  if (r.estado !== 'PENDIENTE') throw new AppError(`El reporte ya fue revisado (${r.estado})`, 409);
  await reportes.revisar(id, estado, obs, usuario.id);
  return reportes.porCodigo(r.codigo);
}

module.exports = { crear, consultar, listar, revisados, revisar };
