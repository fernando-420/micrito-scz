// Diagramas de casos de uso y de clases adaptados al sistema final.
const fs = require('fs');
const sharp = require('C:/Users/Usuario/AppData/Local/Temp/claude/s/089765674570/scratchpad/imgtool/node_modules/sharp');
const OUT = 'C:/Users/Usuario/AppData/Local/Temp/claude/s/089765674570/scratchpad/informe/img/';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const F = 'font-family="Arial, Helvetica, sans-serif"';

/* ---------------- casos de uso ---------------- */
function usecase() {
  const W = 1580, H = 1180;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#fff"/>`;
  s += `<rect x="215" y="25" width="1110" height="1120" fill="none" stroke="#000" stroke-width="2"/><text x="235" y="62" ${F} font-size="24" font-weight="bold">MICRITO-SCZ</text>`;
  const ell = (cx, cy, lines, id, rx = 185) => {
    let o = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="50" fill="#fff" stroke="#000" stroke-width="1.6"/>`;
    const all = [id, ...lines]; const y0 = cy - (all.length - 1) * 13 + 6;
    all.forEach((t, i) => (o += `<text x="${cx}" y="${y0 + i * 26}" text-anchor="middle" ${F} font-size="21">${esc(t)}</text>`));
    return o;
  };
  const actor = (x, y, name) => `<g stroke="#000" stroke-width="2" fill="none"><circle cx="${x}" cy="${y}" r="14"/><line x1="${x}" y1="${y + 14}" x2="${x}" y2="${y + 55}"/><line x1="${x - 25}" y1="${y + 30}" x2="${x + 25}" y2="${y + 30}"/><line x1="${x}" y1="${y + 55}" x2="${x - 20}" y2="${y + 85}"/><line x1="${x}" y1="${y + 55}" x2="${x + 20}" y2="${y + 85}"/></g><text x="${x}" y="${y + 108}" text-anchor="middle" ${F} font-size="22">${name}</text>`;
  const left = [
    ['CU01', ['Buscar opciones de ruta', '(directa o con transbordo)']], ['CU02', ['Consultar línea (recorrido,', 'paradas y horario)']], ['CU03', ['Consultar tarifa']],
    ['CU04', ['Registrar reclamo de cobro']], ['CU05', ['Registrar incidente']], ['CU06', ['Consultar incidentes', 'revisados']], ['CU07', ['Consultar estado de reporte']],
  ];
  const right = [
    ['CU08', ['Registrar línea, recorrido,', 'paradas y horario'], 'a'], ['CU09', ['Cargar tarifa autorizada'], 'a'], ['CU10', ['Registrar micro y capacidad'], 'a'],
    ['CU11', ['Generar listado de', 'incidentes revisados'], 'a'], ['CU13', ['Revisar reportes'], 'r'],
  ];
  const ys = left.map((_, i) => 125 + i * 150);
  const px = 70, py = 480;
  // enlaces del pasajero
  ys.forEach((y) => (s += `<line x1="${px + 25}" y1="${py + 30}" x2="${440 - 185}" y2="${y}" stroke="#000" stroke-width="1.3"/>`));
  left.forEach(([id, l], i) => (s += ell(440, ys[i], l, id)));
  s += actor(px, py, 'Pasajero');
  // CU14
  const c14 = { x: 760, y: 640 };
  s += ell(c14.x, c14.y, ['Iniciar sesión'], 'CU14', 120);
  const ry = [140, 285, 430, 575, 910];
  const ax = { x: 1450, y: 270 }, rx = { x: 1450, y: 880 };
  right.forEach(([id, l, a], i) => {
    const cx = 1100, cy = ry[i];
    const dx = cx - 185 - c14.x, dy = cy - c14.y, n = Math.hypot(dx, dy), ex = c14.x + (dx / n) * 120, ey = c14.y + (dy / n) * 50;
    s += `<line x1="${cx - 185}" y1="${cy}" x2="${ex}" y2="${ey}" stroke="#000" stroke-width="1.3" stroke-dasharray="7 5"/>`;
    s += `<text x="${(cx - 185 + ex) / 2 - 20}" y="${(cy + ey) / 2 - 6}" ${F} font-size="18" font-style="italic" fill="#333" stroke="#fff" stroke-width="4" paint-order="stroke">«include»</text>`;
    s += ell(cx, cy, l, id);
    const t = a === 'a' ? ax : rx;
    s += `<line x1="${cx + 185}" y1="${cy}" x2="${t.x - 20}" y2="${t.y + 30}" stroke="#000" stroke-width="1.3"/>`;
  });
  s += actor(ax.x, ax.y, 'Administrador');
  s += `<text x="${ax.x}" y="${ax.y + 128}" text-anchor="middle" ${F} font-size="22">autorizado</text>`;
  s += actor(rx.x, rx.y, 'Revisor de');
  s += `<text x="${rx.x}" y="${rx.y + 128}" text-anchor="middle" ${F} font-size="22">reportes</text>`;
  s += `<text x="240" y="1120" ${F} font-size="19" fill="#333">Todos los casos del panel incluyen CU14 (RNF09). El Pasajero no necesita cuenta.</text>`;
  return s + '</svg>';
}

/* ---------------- clases ---------------- */
function klass(x, y, w, name, attrs, ops = [], o = {}) {
  const lh = 20, hh = o.stereo ? 46 : 30;
  const ah = Math.max(attrs.length * lh + 10, 14), oh = ops.length ? ops.length * lh + 10 : 14;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${hh + ah + oh}" fill="#fff" stroke="#000" stroke-width="1.5"/>`;
  if (o.stereo) s += `<text x="${x + w / 2}" y="${y + 18}" text-anchor="middle" ${F} font-size="14">${esc(o.stereo)}</text>`;
  s += `<text x="${x + w / 2}" y="${y + hh - 9}" text-anchor="middle" ${F} font-size="16" font-weight="bold" ${o.italic ? 'font-style="italic"' : ''}>${esc(name)}</text>`;
  s += `<line x1="${x}" y1="${y + hh}" x2="${x + w}" y2="${y + hh}" stroke="#000"/>`;
  attrs.forEach((a, i) => (s += `<text x="${x + 8}" y="${y + hh + 20 + i * lh - 4}" ${F} font-size="14">${esc(a)}</text>`));
  s += `<line x1="${x}" y1="${y + hh + ah}" x2="${x + w}" y2="${y + hh + ah}" stroke="#000"/>`;
  ops.forEach((a, i) => (s += `<text x="${x + 8}" y="${y + hh + ah + 20 + i * lh - 4}" ${F} font-size="14">${esc(a)}</text>`));
  return { s, h: hh + ah + oh, x, y, w };
}
function clases() {
  const W = 2080, H = 1290;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#fff"/>`;
  const L = (x1, y1, x2, y2, d) => (s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000" stroke-width="1.4" ${d ? 'stroke-dasharray="6 4"' : ''}/>`);
  const T = (x, y, t, it) => (s += `<text x="${x}" y="${y}" ${F} font-size="14" ${it ? 'font-style="italic"' : ''}>${esc(t)}</text>`);
  const cat = klass(30, 30, 330, 'CategoriaPasajero', ['- idCategoria: int', '- nombre: String', '- descripcion: String']);
  const tar = klass(30, 250, 400, 'Tarifa', ['- idTarifa: int', '- monto: decimal', '- vigenteDesde: Date', '- normaRespaldo: String', '- fuente: String'], ['+ estaVigente(fecha: Date): boolean']);
  const his = klass(30, 560, 400, 'HistorialTarifa', ['- fechaCambio: DateTime', '- valorAnterior: decimal', '- valorNuevo: decimal']);
  const usu = klass(560, 30, 400, 'Usuario', ['- idUsuario: int', '- nombre: String', '- correo: String', '- contrasenaHash: String', '- rol: String', '- activo: boolean'], ['+ iniciarSesion(): boolean', '+ cerrarSesion(): void'], { stereo: '{abstracta}', italic: true });
  const adm = klass(560, 330, 190, 'Administrador', []);
  const rev = klass(780, 330, 190, 'Revisor', []);
  const est = klass(1040, 30, 260, 'EstadoReporte', ['PENDIENTE', 'VERIFICADO', 'RECHAZADO'], [], { stereo: '«enumeration»' });
  const rep = klass(1380, 30, 560, 'Reporte', ['- idReporte: int', '- codigoSeguimiento: String', '- fechaRegistro: DateTime', '- fechaSuceso: Date', '- descripcion: String', '- contacto: String [0..1]', '- estado: EstadoReporte', '- fechaRevision: DateTime [0..1]', '- observacionRevision: String [0..1]'], ['+ cambiarEstado(e: EstadoReporte, obs: String)', '+ esPublico(): boolean'], { stereo: '{abstracta}', italic: true });
  const rco = klass(1260, 560, 330, 'ReporteCobro', ['- interno: String [0..1]', '- horaCobro: Time', '- montoCobrado: decimal', '- categoriaDeclarada: String']);
  const inc = klass(1630, 560, 320, 'Incidente', ['- tipo: String', '- lugar: String']);
  const lin = klass(620, 720, 420, 'Linea', ['- idLinea: int', '- numero: String', '- nombre: String', '- operador: String', '- activa: boolean', '- fuente: String', '- fechaActualizacion: Date'], ['+ obtenerRecorrido(): Ruta', '+ obtenerHorarios(): Horario[*]']);
  const rut = klass(1200, 840, 380, 'Ruta', ['- idRuta: int', '- sentido: String', '- trazado: String']);
  const par = klass(1790, 840, 250, 'Parada', ['- idParada: int', '- nombre: String', '- zona: String', '- latitud: double', '- longitud: double', '- tipo: String']);
  const hor = klass(480, 1090, 340, 'Horario', ['- diaSemana: String', '- horaInicio: Time', '- horaFin: Time', '- frecuenciaMin: int']);
  const mic = klass(860, 1090, 340, 'Micro', ['- placa: String', '- interno: String', '- capacidadMaxima: int', '- estado: String']);
  [cat, tar, his, usu, adm, rev, est, rep, rco, inc, lin, rut, par, hor, mic].forEach((c) => (s += c.s));
  // relaciones
  L(195, 30 + cat.h, 195, 250); T(205, 160, '1'); T(205, 242, '0..*'); T(240, 200, 'aplica a', 1);
  L(230, 250 + tar.h, 230, 560); s += `<polygon points="230,${250 + tar.h} 220,${250 + tar.h + 16} 230,${250 + tar.h + 32} 240,${250 + tar.h + 16}" fill="#000"/>`; T(245, 520, 'conserva', 1); T(245, 553, '0..*');
  // herencia usuario
  L(760, 30 + usu.h, 760, 300); L(655, 300, 865, 300); L(655, 300, 655, 330); L(865, 300, 865, 330);
  s += `<polygon points="760,${30 + usu.h} 748,${30 + usu.h + 22} 772,${30 + usu.h + 22}" fill="#fff" stroke="#000" stroke-width="1.4"/>`;
  // administrador modifica historial
  L(655, 330 + adm.h, 655, 700); L(655, 700, 430, 700); L(430, 700, 430, 640); T(560, 690, 'modifica', 1); T(440, 690, '0..*');
  // revisor revisa reporte
  L(970, 360, 1380, 360); T(985, 350, '0..1'); T(1330, 350, '0..*'); T(1120, 350, 'revisa', 1);
  // estado
  L(1380, 100, 1300, 100, true);
  // herencia reporte
  L(1660, 30 + rep.h, 1660, 520); L(1425, 520, 1790, 520); L(1425, 520, 1425, 560); L(1790, 520, 1790, 560);
  s += `<polygon points="1660,${30 + rep.h} 1648,${30 + rep.h + 22} 1672,${30 + rep.h + 22}" fill="#fff" stroke="#000" stroke-width="1.4"/>`;
  // reporte se refiere a linea
  L(1500, 30 + rep.h + 0, 1500, 30 + rep.h); L(1380, 250, 1190, 250); L(1190, 250, 1190, 700); L(1190, 700, 830, 700); L(830, 700, 830, 720); T(1000, 690, 'se refiere a', 1); T(840, 715, '1'); T(1330, 240, '0..*');
  // linea-ruta
  L(1040, 900, 1200, 900); s += `<polygon points="1040,900 1056,892 1072,900 1056,908" fill="#000"/>`; T(1090, 890, 'tiene', 1); T(1170, 890, '1..*');
  // ruta-parada
  L(1580, 930, 1790, 930); T(1590, 920, '*'); T(1750, 920, '2..*'); T(1620, 955, 'incluye {ordenadas}', 1);
  // linea-horario (composición) y linea-micro (agregación)
  L(760, 720 + lin.h, 760, 1090 - 0); s += `<polygon points="760,${720 + lin.h} 750,${720 + lin.h + 16} 760,${720 + lin.h + 32} 770,${720 + lin.h + 16}" fill="#000"/>`; T(770, 1080, '0..*');
  L(1000, 720 + lin.h, 1000, 1090); s += `<polygon points="1000,${720 + lin.h} 990,${720 + lin.h + 16} 1000,${720 + lin.h + 32} 1010,${720 + lin.h + 16}" fill="#fff" stroke="#000" stroke-width="1.4"/>`; T(1010, 1080, '0..*');
  return s + '</svg>';
}

(async () => {
  for (const [name, svg] of [['casos-uso-final', usecase()], ['clases-final', clases()]]) {
    fs.writeFileSync(OUT + name + '.svg', svg);
    await sharp(Buffer.from(svg), { density: 110 }).png().toFile(OUT + name + '.png');
  }
  console.log('ok');
})();



