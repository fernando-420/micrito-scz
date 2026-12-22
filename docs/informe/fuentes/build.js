// Ensambla el informe técnico final (DOCX) a partir del modelo de la Actividad 3 y los capítulos nuevos.
const fs = require('fs');
const { execSync } = require('child_process');
const L = require('./lib');
const N = require('./nuevo');
const Fn = require('./final');
const { D, reg, body, bullet, H1, H2, H3, capTabla, capFigura, nota, tabla, figura, codigo, vacio, runs, resolve, loadImg } = L;
const { Document, Packer, Paragraph, TextRun, Header, AlignmentType, PageNumber, LevelFormat, TabStopType, LeaderType, HeadingLevel, WidthType, Table, TableRow, TableCell, BorderStyle } = D;

const ROOT = 'C:/Users/Usuario/AppData/Local/Temp/claude/s/089765674570/scratchpad/';
const MOD = JSON.parse(fs.readFileSync(ROOT + 'informe/modelo.json', 'utf8'));
require('./patch')(MOD);
const FIGMAP = { 'image2.png': ROOT + 'informe/img/casos-uso-final.png', 'image1.png': ROOT + 'informe/img/clases-final.png' };
const MEDIA = ROOT + 'modelo/word/media/';
const PAGES = fs.existsSync(ROOT + 'informe/pages.json') ? JSON.parse(fs.readFileSync(ROOT + 'informe/pages.json', 'utf8')) : [];
const OUT = process.argv[2] || (ROOT + 'informe/Informe_Final_MICRITO_SCZ.docx');

let toc = [];                         // { lvl, text } en orden de aparición
const track = (node, lvl, text) => { toc.push({ lvl, text }); return node; };
const h1 = (t, o) => H1(t, o);
const h2 = (t) => H2(t);
const h3 = (t) => H3(t);
// Los capítulos nuevos usan H1/H2 de lib; se envuelven para registrar el índice.
function wrapHeadings(nodes) { return nodes; }

/* ---------- emisión de bloques del modelo ---------- */
const optsTabla = (rows) => { const h = rows[0]; if (h[h.length - 1] === 'Estado final') return { model: true, size: 17, widths: h[1] === 'Grupo' ? [750, 1150, 2950, 1100, 1050, 2026] : [850, 1250, 2850, 1000, 1000, 2076] }; return { model: true }; };
function emitModel(from, to, lv = {}, patch = {}) {
  const out = [];
  for (let i = from; i <= to; i++) {
    const b = MOD[i];
    if (!b) continue;
    if (b.k === 'table') { out.push(tabla(b.rows, { model: true })); continue; }
    const t = (b.text || '').trim();
    if (b.st === 'Heading1' || b.st === 'Heading2' || b.st === 'Heading3') {
      const lvl = lv[b.st === 'Heading1' ? 1 : b.st === 'Heading2' ? 2 : 3];
      if (lvl === 1) out.push(h1(t)); else if (lvl === 2) out.push(h2(t)); else if (lvl === 3) out.push(h3(t));
      continue;
    }
    const mt = t.match(/^Tabla (\w+)$/);
    if (mt && MOD[i + 1] && MOD[i + 2] && MOD[i + 2].k === 'table') {
      const old = mt[1];
      out.push(...capTabla(MOD[i + 1].text.trim(), old === 'A1' ? 'a1' : null, old));
      out.push(tabla(MOD[i + 2].rows, optsTabla(MOD[i + 2].rows)));
      i += 2; continue;
    }
    const mf = t.match(/^Figura (\d+)$/);
    if (mf && MOD[i + 2] && MOD[i + 2].img) {
      out.push(...capFigura(MOD[i + 1].text.trim(), null, mf[1]));
      out.push(figura(FIGMAP[MOD[i + 2].img.replace('media/', '')] || (MEDIA + MOD[i + 2].img.replace('media/', '')), { maxW: 580, maxH: 640 }));
      i += 2; continue;
    }
    if (b.img) continue;
    if (!t) continue;
    if (t.startsWith('Nota.')) { out.push(nota(t.replace(/^Nota\.\s*/, ''), true)); continue; }
    let text = t.replace('Tabla A1', '@T(a1)');
    for (const [a, c] of Object.entries(patch)) if (text.startsWith(a)) text = c;
    if (b.list) out.push(bullet(text, { model: true }));
    else out.push(body(text, { model: true }));
  }
  return out;
}

/* ---------- portada ---------- */
function portada() {
  const c = (text, size = 24, bold = false, before = 0, after = 0) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before, after, line: 276 }, children: [new TextRun({ text, size, bold, font: 'Arial' })] });
  const logo = L.figura(MEDIA + 'image6.png', { maxW: 150, maxH: 150 });
  const filas = [
    ['Dato', 'Detalle'],
    ['Integrante', 'Fernando Adriel Montero Casanova'],
    ['Responsabilidad', 'Análisis, diseño, desarrollo, pruebas y documentación (proyecto individual)'],
    ['Usuario de GitHub', 'fernando-420'],
    ['Repositorio', 'https://github.com/fernando-420/micrito-scz'],
    ['Asignatura', 'Sistemas de Información I'],
    ['Docente', 'Ing. Paul Mauricio Melgar Zabala'],
  ];
  return [
    c('UNIVERSIDAD PRIVADA DOMINGO SAVIO', 24, true, 0, 60), c('Santa Cruz de la Sierra - Bolivia', 22, false, 0, 240),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [], spacing: { after: 0 } }), logo,
    c('ENTREGABLE FINAL', 28, true, 240, 60), c('INFORME TÉCNICO', 26, true, 0, 120),
    c('SISTEMA DE TRANSPORTE PÚBLICO MICRITO-SCZ', 30, true, 120, 60),
    c('Transporte más cerca de ti', 22, false, 0, 360),
    tabla(filas, { widths: [2400, 6626], size: 21 }),
    c('22 de diciembre de 2026', 22, false, 360, 0),
  ];
}

/* ---------- índice (manual, con números de página calculados) ---------- */
function indice(entries) {
  const nodes = [new Paragraph({ children: [new TextRun({ text: 'ÍNDICE', bold: true, size: 28, font: 'Arial' })], alignment: AlignmentType.CENTER, spacing: { after: 200 }, pageBreakBefore: true })];
  entries.forEach((e, i) => {
    const pg = PAGES[i] != null ? String(PAGES[i]) : '';
    nodes.push(new Paragraph({
      tabStops: [{ type: TabStopType.RIGHT, position: 9000, leader: LeaderType.DOT }],
      indent: { left: e.lvl === 2 ? 360 : 0 },
      spacing: { before: e.lvl === 1 ? 100 : 0, after: 0, line: 252 },
      children: [new TextRun({ text: e.text, size: e.lvl === 1 ? 21 : 20, bold: e.lvl === 1, font: 'Arial' }), new TextRun({ text: '\t' + pg, size: 20, font: 'Arial' })],
    }));
  });
  return nodes;
}

/* ---------- referencias ---------- */
function referencias() {
  const ri = MOD.findIndex((b) => b.st === 'Heading1' && b.text === 'Referencias');
  const ai = MOD.findIndex((b) => b.st === 'Heading1' && b.text === 'Apéndice');
  const olds = [];
  for (let i = ri + 1; i < ai; i++) {
    const b = MOD[i]; if (b.k !== 'p' || !b.text.trim()) continue;
    olds.push({ key: b.text, node: (hang) => hang(b.runs.map((r) => ({ t: r.t.replace(/, y /g, ' y ').replace(/,\s+y\s/g, ' y '), i: r.i }))) });
  }
  const news = [
    'American Psychological Association. (2020). ~~Publication manual of the American Psychological Association~~ (7.ª ed.). https://doi.org/10.1037/0000165-000',
    'Fowler, M. (2012, 1 de mayo). ~~TestPyramid~~. https://martinfowler.com/bliki/TestPyramid.html',
    'IEEE. (2008). ~~IEEE standard for software and system test documentation~~ (IEEE Std 829-2008). IEEE.',
    'ISO/IEC/IEEE. (2022). ~~Software and systems engineering: Software testing. Part 1: General concepts~~ (ISO/IEC/IEEE 29119-1:2022). International Organization for Standardization.',
    'International Software Testing Qualifications Board. (2023). ~~Certified Tester Foundation Level syllabus, version 4.0~~. ISTQB. https://www.istqb.org',
    'Myers, G. J., Sandler, C., y Badgett, T. (2011). ~~The art of software testing~~ (3.ª ed.). John Wiley & Sons.',
    'OpenJS Foundation. (s.f.). ~~Express: Fast, unopinionated, minimalist web framework for Node.js~~. https://expressjs.com',
    'OpenJS Foundation. (s.f.). ~~Jest: Delightful JavaScript testing~~. https://jestjs.io',
    'OpenJS Foundation. (s.f.). ~~Node.js documentation: Test runner~~. https://nodejs.org/api/test.html',
    'OpenStreetMap contributors. (s.f.). ~~OpenStreetMap~~. https://www.openstreetmap.org',
    'Oracle Corporation. (s.f.). ~~MySQL 8.4 reference manual~~. https://dev.mysql.com/doc/refman/8.4/en/',
    'Pressman, R. S., y Maxim, B. R. (2020). ~~Software engineering: A practitioner\'s approach~~ (9.ª ed.). McGraw-Hill Education.',
    'Project OSRM. (s.f.). ~~Open Source Routing Machine~~. https://project-osrm.org',
    'Sinnott, R. W. (1984). Virtues of the haversine. ~~Sky & Telescope, 68~~(2), 159.',
    'Sommerville, I. (2016). ~~Software engineering~~ (10.ª ed.). Pearson.',
    'Agafonkin, V. (s.f.). ~~Leaflet: An open-source JavaScript library for interactive maps~~. https://leafletjs.com',
    'Selenium Project. (s.f.). ~~Selenium~~. https://www.selenium.dev',
    'Cypress.io. (s.f.). ~~Cypress documentation~~. https://docs.cypress.io',
    'JUnit Team. (s.f.). ~~JUnit 5~~. https://junit.org/junit5/',
    'Postman, Inc. (s.f.). ~~Postman API platform~~. https://www.postman.com',
  ].map((s) => ({ key: s, node: (hang, raw) => raw(s) }));
  const all = [...olds, ...news];
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  all.sort((a, b) => norm(a.key).localeCompare(norm(b.key)));
  const ind = { left: 720, hanging: 720 };
  const hang = (rs) => new Paragraph({ indent: ind, spacing: { line: 480 }, children: rs.map((r) => new TextRun({ text: r.t, italics: r.i, size: 22, font: 'Arial' })) });
  const raw = (s) => new Paragraph({ indent: ind, spacing: { line: 480 }, children: runs(s) });
  return [h1('Referencias'), ...all.map((r) => r.node(hang, raw))];
}

/* ---------- anexos ---------- */
function anexos(P, git) {
  const items = [];
  items.push(h1('Anexos'));
  items.push(h2('Anexo A. Matriz de Trazabilidad'));
  items.push(...emitModel(273, 277));
  items.push(h2('Anexo B. Salida Completa de la Ejecución de las Pruebas'));
  items.push(body('Salida literal de npm test, ejecutado el 22 de diciembre de 2026 sobre la base de datos micrito_scz_test. Es la evidencia de ejecución de los 25 casos del capítulo de investigación.'));
  items.push(...capFigura('Salida de npm test', 'salida'), ...codigo(P.raw.replace(/\n+$/, ''), 14), nota('Salida real del script tests/run-tests.js.'));
  items.push(h2('Anexo C. Historial de Commits de Git'));
  items.push(body(`El repositorio https://github.com/fernando-420/micrito-scz tiene ${git.length} commits, listados del más antiguo al más reciente.`));
  items.push(...N.tab('Historial de Commits del Repositorio', 'git', [['Commit', 'Fecha', 'Descripción'], ...git.map((g) => [g.h, g.d, g.s])], { widths: [900, 1200, 6926], size: 17 }));
  items.push(h2('Anexo D. Principios de Sistemas y Componentes del Sistema de Información'));
  items.push(...emitModel(109, 119));
  items.push(h2('Anexo E. Responsabilidades, Ejes Transversales y ODS'));
  items.push(...emitModel(286, 295, { 2: 3 }));
  items.push(h2('Anexo F. Cambios Respecto de las Entregas Anteriores'));
  const ai = MOD.findIndex((b) => b.st === 'Heading1' && b.text === 'Apéndice');
  items.push(...emitModel(ai + 2, MOD.length - 1));
  return items;
}

/* ---------- fichas de casos de prueba ---------- */
function armarFichas(P) {
  const by = Object.fromEntries(P.cps.map((c) => [c.id, c]));
  const CAP = 'C:/Users/Usuario/Documents/micrito-scz/docs/capturas/';
  const defs = [
    ['CP-001', 'Captura de pantalla (@F(e02)) y salida de npm test (Anexo B).', null],
    ['CP-002', 'Captura de pantalla (@F(e03)) y salida de npm test (Anexo B).', null],
    ['CP-007', 'Salida de npm test (Anexo B) y formulario de la @F(e06).', null],
    ['CP-011', 'Salida de npm test (Anexo B): el contacto del denunciante no aparece en la consulta pública.', null],
    ['CP-013', 'Captura de pantalla (@F(e07)) y salida de npm test (Anexo B).', null],
    ['CP-015', 'Salida de npm test (Anexo B): el sistema rechaza la activación con el mensaje de la regla RN-02.', null],
    ['CP-019', 'Captura de pantalla (@F(e04)) y salida de npm test (Anexo B).', null],
    ['CP-024', 'Captura de pantalla (@F(e05)) y salida de npm test (Anexo B).', null],
  ];
  const out = [];
  defs.forEach(([id, ev]) => {
    const cp = by[id];
    const rows = Fn.ficha(cp, ev);
    out.push(...capTabla('Caso de Prueba ' + id + ': ' + cp.titulo.replace(/\s*\(.*?\)\s*$/, '')), tabla(rows, { widths: [2000, 7026], size: 19, keep: true }), nota('Resultado real de la ejecución de npm test.'));
  });
  return out;
}

async function main() {
  const P = Fn.leerPruebas();
  const git = require('child_process').execFileSync('C:\\Program Files\\Git\\cmd\\git.exe', ['log', '--reverse', '--format=%h|%ad|%s', '--date=format:%Y-%m-%d'], { cwd: 'C:/Users/Usuario/Documents/micrito-scz', encoding: 'utf8' })
    .trim().split('\n').map((l) => { const [h, d, ...s] = l.trim().split('|'); return { h, d, s: s.join('|') }; });
  // imágenes
  const imgs = [];
  const CAPD = 'C:/Users/Usuario/Documents/micrito-scz/docs/capturas/';
  fs.readdirSync(CAPD).forEach((f) => imgs.push(CAPD + f));
  fs.readdirSync(ROOT + 'informe/img').filter((f) => /\.(png|jpg)$/.test(f)).forEach((f) => imgs.push(ROOT + 'informe/img/' + f));
  fs.readdirSync(ROOT + 'informe/img').filter((f) => /final\.png$/.test(f)).forEach((f) => imgs.push(ROOT + 'informe/img/' + f));
  fs.readdirSync(MEDIA).filter((f) => /\.png$/.test(f)).forEach((f) => imgs.push(MEDIA + f));
  for (const p of imgs) await loadImg(p);

  const construir = async () => {
    L.resetCounters(); reg.toc = [];
    const ch = [];
    ch.push(...wrapHeadings(N.introduccion()));
    // 2. Descripción de la problemática
    ch.push(h1('Descripción de la Problemática'));
    ch.push(...emitModel(72, 86, { 2: 2 }));
    ch.push(...wrapHeadings(N.objetivos()));
    // 4. Alcance y MVP
    ch.push(h1('Alcance del Sistema y Definición del MVP'));
    ch.push(...emitModel(133, 143, { 2: 2 }, { 'Búsqueda de opciones entre origen y destino': 'Búsqueda de opciones entre origen y destino (RF20): se adelantó y quedó implementada en la versión final como planificador entre dos paradas con un transbordo y «Desde mi ubicación» (ver Estado de Implementación del MVP).' }));
    ch.push(h2('Restricciones, Supuestos y Riesgos'));
    ch.push(...emitModel(145, 157, { 2: 3 }));
    ch.push(h2('Priorización de Requisitos y Producto Mínimo Viable'));
    ch.push(...emitModel(159, 169, { 2: 3 }));
    ch.push(...wrapHeadings(N.estadoMvp()));
    // 5. Requisitos
    ch.push(h1('Requerimientos Funcionales y No Funcionales'));
    ch.push(...emitModel(88, 106, { 2: 2 }));
    ch.push(...emitModel(120, 132, { 2: 2 }));
    ch.push(...wrapHeadings(N.reglasNegocio()));
    // casos de uso, narrativas, historias
    ch.push(h1('Diagrama de Casos de Uso'));
    ch.push(...emitModel(171, 171)); ch.push(...emitModel(173, 183));
    ch.push(h1('Narrativas de Casos de Uso'));
    ch.push(...emitModel(211, 234));
    ch.push(h1('Historias de Usuario y Criterios de Aceptación'));
    ch.push(...emitModel(185, 209));
    ch.push(h1('Diagrama de Clases de Dominio'));
    ch.push(...emitModel(244, 254));
    ch.push(h1('Diagramas de Actividades'));
    ch.push(...emitModel(256, 260));
    ch.push(h1('Diagramas de Secuencia'));
    ch.push(...emitModel(262, 271));
    ch.push(...wrapHeadings(await N.interfaces()));
    ch.push(...wrapHeadings(N.arquitectura()));
    ch.push(...wrapHeadings(N.baseDatos()));
    ch.push(...wrapHeadings(Fn.implementacion(git)));
    ch.push(...wrapHeadings(Fn.investigacion(P, armarFichas(P))));
    ch.push(...wrapHeadings(Fn.cierre()));
    ch.push(...referencias());
    ch.push(...anexos(P, git));
    return ch;
  };
  await construir();                       // pasada 1: llena los números de tablas y figuras
  const ch = await construir();            // pasada 2: resuelve las referencias cruzadas
  const entries = reg.toc.slice();

  const doc = new Document({
    creator: 'Fernando Adriel Montero Casanova', title: 'Informe técnico final – MICRITO-SCZ', description: 'Entregable final de Sistemas de Información I',
    styles: {
      default: { document: { run: { font: 'Arial', size: 22 } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Arial', size: 28, bold: true }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 240, after: 240, line: 276 }, keepNext: true, outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Arial', size: 24, bold: true }, paragraph: { spacing: { before: 280, after: 120, line: 276 }, keepNext: true, outlineLevel: 1 } },
        { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Arial', size: 22, bold: true, italics: true }, paragraph: { spacing: { before: 200, after: 100, line: 276 }, keepNext: true, outlineLevel: 2 } },
      ],
    },
    numbering: { config: ['bullets'].map((r) => ({ reference: r, levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }, { level: 1, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1080, hanging: 360 } } } }] }))
      .concat(['nums', 'pasos', 'proc'].map((r) => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] }))) },
    sections: [{
      properties: { titlePage: true, page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
      headers: {
        default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ children: [PageNumber.CURRENT], size: 20, font: 'Arial' })] })] }),
        first: new Header({ children: [new Paragraph({ children: [] })] }),
      },
      children: [...portada(), ...indice(entries), ...ch],
    }],
  });
  fs.writeFileSync(OUT, await Packer.toBuffer(doc));
  fs.writeFileSync(ROOT + 'informe/toc.json', JSON.stringify(entries));
  console.log('docx ok, entradas de índice:', entries.length, 'tablas:', reg.tab, 'figuras:', reg.fig);
}
main().catch((e) => { console.error(e); process.exit(1); });






