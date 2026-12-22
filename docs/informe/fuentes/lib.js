// Utilidades para generar el informe en formato APA 7 con docx-js.
const fs = require('fs');
const D = require('docx');
const sharp = require('C:/Users/Usuario/AppData/Local/Temp/claude/s/089765674570/scratchpad/imgtool/node_modules/sharp');
const { Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType, HeadingLevel, ImageRun, ShadingType, TabStopType, LeaderType, PageBreak } = D;

const FONT = 'Arial';
const BODY = 22;           // 11 pt
const CELL = 19;           // 9.5 pt
const W = 9026;            // ancho útil (A4, márgenes de 1 in)
const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const LINE = { style: BorderStyle.SINGLE, size: 8, color: '000000' };
const HAIR = { style: BorderStyle.SINGLE, size: 2, color: 'BBBBBB' };

/* ---------- numeración de tablas y figuras (dos pasadas) ---------- */
const reg = { toc: [], tab: 0, fig: 0, keys: {}, modelTab: {}, modelFig: {}, prev: null };
function resetCounters() { reg.tab = 0; reg.fig = 0; }
function resolve(text, fromModel) {
  let s = String(text);
  s = s.replace(/@T\((\w+)\)/g, (_, k) => 'Tabla ' + (reg.keys['T' + k] ?? '?'));
  s = s.replace(/@F\((\w+)\)/g, (_, k) => 'Figura ' + (reg.keys['F' + k] ?? '?'));
  if (fromModel) {
    s = s.replace(/(Tablas?|Figuras?) (\d+(?:(?:, | y | a )\d+)*)/g, (m, w, nums) => {
      const map = w.startsWith('Tabla') ? reg.modelTab : reg.modelFig;
      return w + ' ' + nums.replace(/\d+/g, (n) => (map[n] ?? n));
    });
  }
  return s;
}

/* ---------- texto con **negrita** y ~~cursiva~~ ---------- */
function runs(text, o = {}) {
  const out = [];
  const parts = String(text).split(/(\*\*[^*]+\*\*|~~[^~]+~~)/g).filter((p) => p !== '');
  for (const p of parts) {
    if (p.startsWith('**')) out.push(new TextRun({ text: p.slice(2, -2), bold: true, size: o.size || BODY, font: o.font || FONT, italics: o.italics, color: o.color }));
    else if (p.startsWith('~~')) out.push(new TextRun({ text: p.slice(2, -2), italics: true, size: o.size || BODY, font: o.font || FONT, bold: o.bold, color: o.color }));
    else out.push(new TextRun({ text: p, size: o.size || BODY, font: o.font || FONT, bold: o.bold, italics: o.italics, color: o.color }));
  }
  return out;
}

const SPACING_BODY = { line: 480, before: 0, after: 0 };       // doble espacio (APA)
const body = (text, { model = false, indent = true, align = AlignmentType.LEFT } = {}) =>
  new Paragraph({ children: runs(resolve(text, model)), spacing: SPACING_BODY, indent: indent ? { firstLine: 720 } : undefined, alignment: align });
const bullet = (text, { model = false, level = 0 } = {}) =>
  new Paragraph({ children: runs(resolve(text, model)), numbering: { reference: 'bullets', level }, spacing: { line: 360, before: 0, after: 60 } });
const numbered = (text, ref = 'nums') =>
  new Paragraph({ children: runs(resolve(text)), numbering: { reference: ref, level: 0 }, spacing: { line: 360, before: 0, after: 60 } });

const H1 = (t, { pageBreak = true } = {}) => reg.toc.push({ lvl: 1, text: t }) && new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: t })], pageBreakBefore: pageBreak });
const H2 = (t) => reg.toc.push({ lvl: 2, text: t }) && new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: t })] });
const H3 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun({ text: t })] });

/* ---------- leyendas APA ---------- */
function capTabla(title, key, oldNum) {
  reg.tab += 1;
  if (key) reg.keys['T' + key] = reg.tab;
  if (oldNum) reg.modelTab[oldNum] = reg.tab;
  return [
    new Paragraph({ children: [new TextRun({ text: 'Tabla ' + reg.tab, bold: true, size: BODY, font: FONT })], spacing: { before: 200, after: 0, line: 276 }, keepNext: true }),
    new Paragraph({ children: [new TextRun({ text: resolve(title), italics: true, size: BODY, font: FONT })], spacing: { before: 0, after: 80, line: 276 }, keepNext: true }),
  ];
}
function capFigura(title, key, oldNum) {
  reg.fig += 1;
  if (key) reg.keys['F' + key] = reg.fig;
  if (oldNum) reg.modelFig[oldNum] = reg.fig;
  return [
    new Paragraph({ children: [new TextRun({ text: 'Figura ' + reg.fig, bold: true, size: BODY, font: FONT })], spacing: { before: 200, after: 0, line: 276 }, keepNext: true }),
    new Paragraph({ children: [new TextRun({ text: resolve(title), italics: true, size: BODY, font: FONT })], spacing: { before: 0, after: 80, line: 276 }, keepNext: true }),
  ];
}
const nota = (text = 'Elaboración propia.', model = false) =>
  new Paragraph({ children: [new TextRun({ text: 'Nota. ', italics: true, size: 20, font: FONT }), ...runs(resolve(text, model), { size: 20 })], spacing: { before: 60, after: 240, line: 276 } });

/* ---------- tablas ---------- */
function widthsFor(rows, total = W) {
  const n = rows[0].length;
  const wt = Array(n).fill(0).map((_, c) => {
    let m = 0; for (const r of rows) { const t = String(r[c] ?? ''); const longest = Math.max(...t.split('\n').map((x) => x.length), 0); m = Math.max(m, Math.min(longest, 46)); }
    return Math.max(m, 6);
  });
  const sum = wt.reduce((a, b) => a + b, 0);
  const w = wt.map((x) => Math.max(Math.round((x / sum) * total), 700));
  const diff = total - w.reduce((a, b) => a + b, 0); w[w.indexOf(Math.max(...w))] += diff;
  return w;
}
function tabla(rows, { widths, size = CELL, model = false, header = true, mono = false, center = [], keep = false } = {}) {
  const w = widths || widthsFor(rows);
  const trs = rows.map((r, ri) => {
    const isH = header && ri === 0, last = ri === rows.length - 1;
    return new TableRow({
      cantSplit: true, tableHeader: isH,
      children: r.map((cell, ci) => new TableCell({
        width: { size: w[ci], type: WidthType.DXA },
        borders: { top: isH ? LINE : NONE, bottom: isH || last ? LINE : HAIR, left: NONE, right: NONE },
        margins: { top: 40, bottom: 40, left: 80, right: 80 },
        verticalAlign: isH ? D.VerticalAlign.CENTER : D.VerticalAlign.TOP,
        children: String(cell ?? '').split('\n').map((line) => new Paragraph({
          children: runs(resolve(line, model), { size, bold: isH, font: mono ? 'Courier New' : FONT }),
          alignment: isH || center.includes(ci) ? AlignmentType.CENTER : AlignmentType.LEFT,
          spacing: { before: 10, after: 10, line: 240 }, keepNext: isH || (keep && !last),
        })),
      })),
    });
  });
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: w, rows: trs });
}

/* ---------- imágenes ---------- */
const imgCache = {};
async function loadImg(path) {
  if (imgCache[path]) return imgCache[path];
  const md = await sharp(path).metadata();
  const data = fs.readFileSync(path);
  imgCache[path] = { data, w: md.width, h: md.height, type: path.toLowerCase().endsWith('.png') ? 'png' : 'jpg' };
  return imgCache[path];
}
function figura(path, { maxW = 600, maxH = 640 } = {}) {
  const im = imgCache[path]; if (!im) throw new Error('Imagen sin cargar: ' + path);
  let w = maxW, h = Math.round(w * im.h / im.w);
  if (h > maxH) { h = maxH; w = Math.round(h * im.w / im.h); }
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 60 }, keepNext: true,
    children: [new ImageRun({ type: im.type, data: im.data, transformation: { width: w, height: h }, altText: { title: 'Figura', description: 'Figura del informe', name: 'img' } })] });
}

/* ---------- código ---------- */
function codigo(text, size = 16) {
  return text.split('\n').map((l, i, a) => new Paragraph({
    children: [new TextRun({ text: l === '' ? ' ' : l, font: 'Courier New', size })],
    spacing: { before: 0, after: 0, line: 220 }, shading: { type: ShadingType.CLEAR, fill: 'F2F2F2', color: 'auto' },
    keepLines: true, border: { left: { style: BorderStyle.SINGLE, size: 12, color: '0A4A3C', space: 6 } },
  }));
}
const vacio = (n = 1) => Array.from({ length: n }, () => new Paragraph({ children: [new TextRun({ text: '' })] }));
const salto = () => new Paragraph({ children: [new PageBreak()] });

module.exports = { D, reg, resolve, runs, body, bullet, numbered, H1, H2, H3, capTabla, capFigura, nota, tabla, loadImg, figura, codigo, vacio, salto, resetCounters, FONT, BODY, W };


