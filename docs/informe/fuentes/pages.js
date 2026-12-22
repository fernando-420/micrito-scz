// Calcula el número de página de cada entrada del índice a partir del PDF.
const fs = require('fs');
const pdf = require('pdf-parse');
const R = 'C:/Users/Usuario/AppData/Local/Temp/claude/s/089765674570/scratchpad/informe/';
(async () => {
  const toc = JSON.parse(fs.readFileSync(R + 'toc.json', 'utf8'));
  const pages = [];
  await pdf(fs.readFileSync(R + 'Informe_Final_MICRITO_SCZ.pdf'), {
    pagerender: (p) => p.getTextContent().then((t) => { pages.push(t.items.map((i) => i.str).join(' ').replace(/\s+/g, ' ')); return ''; }),
  });
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  // las primeras páginas son portada + índice: se busca desde la primera página posterior al índice
  let start = pages.findIndex((p, i) => i > 0 && !/ÍNDICE/.test(p) && /Introducción/.test(p) && !/\.{5,}/.test(p) && i > 1);
  const res = []; let cur = start, pos = 0;
  toc.forEach((e) => {
    const t = norm(e.text);
    let f = -1, at = 0;
    for (let i = cur; i < pages.length; i++) {
      const k = pages[i].indexOf(t, i === cur ? pos : 0);
      if (k >= 0) { f = i; at = k + t.length; break; }
    }
    if (f < 0) { console.log('NO ENCONTRADO:', t); res.push(null); return; }
    cur = f; pos = at; res.push(f + 1);
  });
  fs.writeFileSync(R + 'pages.json', JSON.stringify(res));
  console.log('paginas totales', pages.length, 'inicio contenido', start + 1);
})();
