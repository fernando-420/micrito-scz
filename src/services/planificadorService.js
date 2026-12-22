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
  const opciones = await rutas.conectar(o, d);
  // Si no hay línea directa se proponen viajes con un transbordo (la parada compartida entre dos líneas)
  const transbordos = opciones.length ? [] : (await rutas.conectarConTransbordo(o, d)).map(armarTransbordo);
  return { origen, destino, opciones, transbordos };
}

const RADIO_MAX_M = 2500;

/** Da forma de "viaje con transbordo" a una fila de la consulta: tramo A, parada de transbordo y tramo B. */
const armarTransbordo = (f) => ({
  tramo_a: { id: f.a_id, numero: f.a_numero, nombre: f.a_nombre, sentido: f.a_sentido, paradas: f.a_paradas },
  transbordo: { id: f.transbordo_id, nombre: f.transbordo_nombre, zona: f.transbordo_zona, latitud: f.transbordo_lat, longitud: f.transbordo_lng },
  tramo_b: { id: f.b_id, numero: f.b_numero, nombre: f.b_nombre, sentido: f.b_sentido, paradas: f.b_paradas },
  paradas_total: f.paradas_total,
});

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

  // Sin línea directa: viajes con un transbordo desde las 3 paradas más cercanas, menor caminata y menos paradas primero
  const transbordos = [];
  if (!opciones.length) {
    const vistos = new Set();
    for (const p of alRededor.slice(0, 3)) {
      for (const f of await rutas.conectarConTransbordo(p.id, d)) {
        const k = `${f.a_id}-${f.a_sentido}-${f.b_id}-${f.b_sentido}-${f.transbordo_id}`;
        if (vistos.has(k)) continue;
        vistos.add(k);
        transbordos.push({ ...armarTransbordo(f), caminata_m: p.distancia_m, lejos: p.distancia_m > RADIO_MAX_M,
          parada_abordaje: { id: p.id, nombre: p.nombre, zona: p.zona, latitud: p.latitud, longitud: p.longitud } });
      }
    }
    transbordos.sort((a, b) => a.caminata_m - b.caminata_m || a.paradas_total - b.paradas_total);
  }
  return {
    destino,
    parada_mas_cercana: posibles[0] ? { id: posibles[0].id, nombre: posibles[0].nombre, distancia_m: posibles[0].distancia_m } : null,
    radio_m: RADIO_MAX_M,
    fuera_de_zona: !posibles[0] || posibles[0].distancia_m > RADIO_MAX_M,   // ninguna parada registrada cerca de ti
    opciones: opciones.map((o) => ({ ...o, lejos: o.caminata_m > RADIO_MAX_M })),
    transbordos: transbordos.slice(0, 5),
  };
}

module.exports = { planificar, cercaDeMi };
