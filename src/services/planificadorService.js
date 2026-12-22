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

const RADIO_MAX_M = 2500;

/** Distancia en metros entre dos coordenadas (fórmula de Haversine). */
function distanciaM(lat1, lng1, lat2, lng2) {
  const rad = (g) => (g * Math.PI) / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return Math.round(2 * 6371000 * Math.asin(Math.sqrt(a)));
}

/**
 * "Cerca de mí": desde la ubicación del usuario recomienda qué micro tomar para llegar a una parada de destino.
 * Para las 8 paradas más cercanas busca líneas directas al destino (RN-09, RN-10) y deja, por línea y sentido,
 * la opción con menor caminata hasta subir. El ranking es: menor caminata, luego menos paradas de viaje.
 * No usa GPS del micro: solo la ubicación del pasajero y las coordenadas de las paradas.
 */
async function cercaDeMi(lat, lng, destinoId) {
  const la = Number(lat), lo = Number(lng), d = Number(destinoId);
  if (!Number.isFinite(la) || !Number.isFinite(lo) || la < -90 || la > 90 || lo < -180 || lo > 180)
    throw new AppError('Ubicación inválida');                                                               // RN-06
  if (!Number.isInteger(d)) throw new AppError('Debe indicar la parada de destino');
  const destino = await paradas.porId(d);
  if (!destino) throw notFound('Parada de destino');

  const cercanas = (await paradas.listar(''))
    .map((p) => ({ ...p, distancia_m: distanciaM(la, lo, p.latitud, p.longitud) }))
    .sort((a, b) => a.distancia_m - b.distancia_m);
  const posibles = cercanas.filter((p) => p.id !== d);   // el destino no cuenta como parada de abordaje
  const alRededor = posibles.slice(0, 8);                 // sin cortar por radio: se avisa si queda lejos

  const mejor = new Map();
  for (const p of alRededor) {
    for (const o of await rutas.conectar(p.id, d)) {
      const k = `${o.id}-${o.sentido}`;
      if (!mejor.has(k) || p.distancia_m < mejor.get(k).caminata_m)
        mejor.set(k, { ...o, caminata_m: p.distancia_m, parada_abordaje: { id: p.id, nombre: p.nombre, zona: p.zona, latitud: p.latitud, longitud: p.longitud } });
    }
  }
  const opciones = [...mejor.values()].sort((a, b) => a.caminata_m - b.caminata_m || a.paradas_de_viaje - b.paradas_de_viaje);
  return {
    destino,
    parada_mas_cercana: posibles[0] ? { id: posibles[0].id, nombre: posibles[0].nombre, distancia_m: posibles[0].distancia_m } : null,
    radio_m: RADIO_MAX_M,
    fuera_de_zona: !posibles[0] || posibles[0].distancia_m > RADIO_MAX_M,   // ninguna parada registrada cerca de ti
    opciones: opciones.map((o) => ({ ...o, lejos: o.caminata_m > RADIO_MAX_M })),
  };
}

module.exports = { planificar, cercaDeMi };
