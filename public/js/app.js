// Aplicación pública del pasajero (SPA con rutas por hash).
const app = $('#app');
let mapaActual = null;

const rutas = {
  inicio: vistaInicio, linea: vistaLinea, tarifas: vistaTarifas, paradas: vistaParadas,
  planificar: vistaPlanificar, reportar: vistaReportar, seguimiento: vistaSeguimiento,
};

async function router() {
  if (mapaActual) { mapaActual.remove(); mapaActual = null; }
  const ruta = location.hash.replace(/^#\/?/, '').split('?')[0];
  const [nombreRuta, arg] = ruta.split('/');
  const nombre = nombreRuta || 'inicio';
  const vista = rutas[nombre] || vistaInicio;
  $$('#nav a[data-r]').forEach((a) => a.classList.toggle('on', a.dataset.r === nombre || (nombre === 'linea' && a.dataset.r === 'inicio')));
  app.innerHTML = '<div class="empty">Cargando…</div>';
  try { await vista(arg); } catch (e) { app.innerHTML = msg(e.message); }
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', router);
router();

/* ---------- CU02: buscar y consultar líneas ---------- */
async function vistaInicio() {
  app.innerHTML = `
    <section class="hero">
      <h1>¿Qué micro necesitas?</h1>
      <p class="sub">Consulta recorridos, paradas, horarios y tarifas de las líneas de Santa Cruz de la Sierra.</p>
      <label for="q" style="color:#cfe7e0">Número o nombre de la línea</label>
      <input id="q" type="search" placeholder="Ej.: 35, Plan 3000, Equipetrol" autocomplete="off">
    </section>
    <div id="lista"></div>`;
  const lista = $('#lista');
  let t;
  const cargar = async () => {
    const q = $('#q').value;
    try {
      const datos = await api('GET', '/lineas?q=' + encodeURIComponent(q));
      lista.innerHTML = datos.length
        ? `<div class="grid">${datos.map((l) => `
            <a class="card linea-card" href="#/linea/${l.id}">
              <div class="badge">${esc(l.numero)}</div>
              <div><strong>${esc(l.nombre)}</strong><div class="meta">${esc(l.operador)}</div></div>
            </a>`).join('')}</div>`
        : '<div class="empty">No se encontraron líneas con esa búsqueda.</div>';
    } catch (e) { lista.innerHTML = msg(e.message); }
  };
  $('#q').addEventListener('input', () => { clearTimeout(t); t = setTimeout(cargar, 250); });
  await cargar();
}

async function vistaLinea(id) {
  const l = await api('GET', '/lineas/' + id);
  const incidentes = await api('GET', `/lineas/${id}/incidentes`);
  const sentidos = Object.keys(l.rutas);
  let actual = sentidos[0];
  app.innerHTML = `
    <a href="#/">← Volver a las líneas</a>
    <div class="result" style="margin-top:12px"><div class="badge">${esc(l.numero)}</div>
      <div><h1 style="margin:0">${esc(l.nombre)}</h1><div class="meta">Operador: ${esc(l.operador)} · Fuente: ${esc(l.fuente)} · Actualizado: ${esc(l.actualizado_en)}</div></div></div>
    ${sentidos.length ? `
    <div class="tabs" role="tablist">${sentidos.map((s) => `<button role="tab" data-s="${s}">${s === 'IDA' ? 'Ida' : 'Vuelta'}</button>`).join('')}</div>
    <div class="two"><div id="map"></div><div class="card"><h2 style="margin-top:0">Paradas</h2><ol class="stops" id="paradas"></ol></div></div>`
    : '<div class="msg err">Esta línea aún no tiene ruta registrada.</div>'}
    <h2>Horario de servicio</h2>
    ${l.horarios.length ? `<table><thead><tr><th>Día</th><th>Inicio</th><th>Fin</th><th>Frecuencia</th></tr></thead><tbody>
      ${l.horarios.map((h) => `<tr><td>${DIAS[h.dia]}</td><td>${esc(h.hora_inicio)}</td><td>${esc(h.hora_fin)}</td><td>cada ${h.frecuencia_min} min</td></tr>`).join('')}</tbody></table>`
      : '<div class="empty">Horario no disponible.</div>'}
    <h2>Incidentes verificados</h2>
    ${incidentes.length ? incidentes.map((i) => `<div class="card" style="margin-bottom:8px"><strong>${esc(i.tipo_incidente)}</strong> · ${esc(i.fecha_suceso)}${i.lugar ? ' · ' + esc(i.lugar) : ''}<div>${esc(i.descripcion)}</div></div>`).join('')
      : '<div class="empty">Sin incidentes verificados para esta línea.</div>'}
    <p style="margin-top:20px"><a class="btn" href="#/reportar?linea=${l.id}">Reportar un cobro o incidente de esta línea</a></p>`;

  const pintar = () => {
    if (!sentidos.length) return;
    const ps = l.rutas[actual].paradas;
    $$('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.s === actual));
    $('#paradas').innerHTML = ps.map((p) => `<li><strong>${esc(p.nombre)}</strong><div class="meta">${esc(p.zona)} · <span class="pill ${p.tipo === 'OFICIAL' ? 'ok' : ''}">${p.tipo === 'OFICIAL' ? 'Oficial' : 'Referencial'}</span></div></li>`).join('');
    if (mapaActual) mapaActual.remove();
    mapaActual = dibujarMapa($('#map'), ps);
  };
  $$('.tabs button').forEach((b) => b.addEventListener('click', () => { actual = b.dataset.s; pintar(); }));
  pintar();
}

/* ---------- CU03: tarifas ---------- */
async function vistaTarifas() {
  const t = await api('GET', '/tarifas');
  app.innerHTML = `
    <h1>Tarifas autorizadas</h1>
    <p class="sub">Solo se muestran los valores cargados por el administrador autorizado, con su norma de respaldo y vigencia.</p>
    <table><thead><tr><th>Categoría</th><th>Tarifa</th><th>Vigente desde</th><th>Norma de respaldo</th></tr></thead><tbody>
    ${t.map((x) => `<tr><td><strong>${esc(x.categoria)}</strong><div class="meta">${esc(x.descripcion || '')}</div></td>
      <td>${x.monto == null ? '<span class="pill warn">Sin tarifa registrada</span>' : x.monto === 0 ? 'Exento' : `<strong>${bs(x.monto)}</strong>`}</td>
      <td>${esc(x.vigente_desde || '—')}</td><td>${x.norma_respaldo ? `${esc(x.norma_respaldo)}<div class="meta">${esc(x.fuente)}</div>` : '—'}</td></tr>`).join('')}
    </tbody></table>
    <p class="meta">¿Te cobraron más? <a href="#/reportar?tipo=COBRO">Reporta un cobro indebido</a>.</p>`;
}

/* ---------- Paradas ---------- */
async function vistaParadas() {
  const ps = await api('GET', '/paradas');
  app.innerHTML = `<h1>Paradas</h1><p class="sub">Puntos de ascenso y descenso registrados. Toca una parada para ver qué líneas pasan.</p>
    <div class="two"><div id="map"></div><div><div id="detalle" class="card" style="margin-bottom:12px">Selecciona una parada de la lista.</div>
    <div class="card" style="max-height:340px;overflow:auto"><ul style="list-style:none;margin:0;padding:0">
    ${ps.map((p) => `<li><button class="sec sm" style="width:100%;text-align:left;margin-bottom:4px" data-id="${p.id}">${esc(p.nombre)} <span class="meta">· ${esc(p.zona)}</span></button></li>`).join('')}</ul></div></div></div>`;
  mapaActual = dibujarMapa($('#map'), ps, { linea: false });
  $$('button[data-id]').forEach((b) => b.addEventListener('click', async () => {
    const p = await api('GET', '/paradas/' + b.dataset.id);
    $('#detalle').innerHTML = `<strong>${esc(p.nombre)}</strong> <span class="pill ${p.tipo === 'OFICIAL' ? 'ok' : ''}">${p.tipo === 'OFICIAL' ? 'Oficial' : 'Referencial'}</span>
      <div class="meta">${esc(p.zona)}</div><div style="margin-top:8px">Líneas: ${p.lineas.length ? p.lineas.map((l, i, a) => a.findIndex((x) => x.id === l.id) === i ? `<a href="#/linea/${l.id}">${esc(l.numero)}</a>` : '').filter(Boolean).join(', ') : 'ninguna'}</div>`;
    if (mapaActual) mapaActual.setView([p.latitud, p.longitud], 16);
  }));
}

/* ---------- CU01: planificar viaje (Should Have) ---------- */
async function vistaPlanificar() {
  const ps = await api('GET', '/paradas');
  const opts = ps.map((p) => `<option value="${p.id}">${esc(p.nombre)} (${esc(p.zona)})</option>`).join('');
  app.innerHTML = `<h1>Planificar viaje</h1><p class="sub">Elige tu parada de origen y destino para ver las líneas que te llevan directo.</p>
    <form class="card row" id="f">
      <div class="field"><label for="o">Origen</label><select id="o" required><option value="">Selecciona…</option>${opts}</select></div>
      <div class="field"><label for="d">Destino</label><select id="d" required><option value="">Selecciona…</option>${opts}</select></div>
      <button>Buscar líneas</button></form><div id="res" style="margin-top:16px"></div>`;
  $('#f').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try {
      const r = await api('GET', `/planificar?origen=${$('#o').value}&destino=${$('#d').value}`);
      $('#res').innerHTML = r.opciones.length
        ? r.opciones.map((o) => `<a class="card linea-card" style="margin-bottom:10px" href="#/linea/${o.id}"><div class="badge">${esc(o.numero)}</div>
            <div><strong>${esc(o.nombre)}</strong><div class="meta">Sentido ${o.sentido === 'IDA' ? 'ida' : 'vuelta'} · ${o.paradas_de_viaje} parada(s) de viaje · ${esc(o.operador)}</div></div></a>`).join('')
        : '<div class="empty">No hay líneas directas entre esas paradas. Prueba con otro origen o destino.</div>';
    } catch (e) { $('#res').innerHTML = msg(e.message); }
  });
}

/* ---------- CU04 / CU05: registrar reclamo o incidente ---------- */
async function vistaReportar() {
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  const [lineas, cats] = await Promise.all([api('GET', '/lineas'), api('GET', '/categorias')]);
  let tipo = params.get('tipo') === 'COBRO' ? 'COBRO' : 'INCIDENTE';
  const hoy = new Date().toISOString().slice(0, 10);
  app.innerHTML = `<h1>Registrar un reporte</h1><p class="sub">Tu reporte será revisado antes de publicarse. El contacto es opcional y nunca se publica.</p>
    <div class="tabs"><button data-t="INCIDENTE">Incidente</button><button data-t="COBRO">Cobro indebido</button></div>
    <form class="card" id="f" novalidate><div class="row">
      <div class="field"><label for="linea_id">Línea *</label><select id="linea_id" name="linea_id"><option value="">Selecciona…</option>
        ${lineas.map((l) => `<option value="${l.id}" ${params.get('linea') == l.id ? 'selected' : ''}>${esc(l.numero)} · ${esc(l.nombre)}</option>`).join('')}</select></div>
      <div class="field"><label for="fecha_suceso">Fecha del suceso *</label><input id="fecha_suceso" name="fecha_suceso" type="date" max="${hoy}" value="${hoy}"></div></div>
      <div class="row" id="especificos" style="margin-top:12px"></div>
      <div style="margin-top:12px"><label for="descripcion">Descripción * (10 a 500 caracteres)</label><textarea id="descripcion" name="descripcion" rows="4" maxlength="500"></textarea></div>
      <div style="margin-top:12px"><label for="contacto">Contacto (opcional, no se publica)</label><input id="contacto" name="contacto" maxlength="100"></div>
      <div id="out"></div><p><button>Enviar reporte</button></p></form>`;
  const esp = () => {
    $$('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === tipo));
    $('#especificos').innerHTML = tipo === 'INCIDENTE'
      ? `<div class="field"><label for="tipo_incidente">Tipo de incidente *</label><select id="tipo_incidente" name="tipo_incidente"><option value="">Selecciona…</option>
          ${['ACCIDENTE', 'ROBO', 'ACOSO', 'DESVIO', 'MALTRATO', 'OTRO'].map((t) => `<option>${t}</option>`).join('')}</select></div>
         <div class="field"><label for="lugar">Lugar de referencia</label><input id="lugar" name="lugar" maxlength="150"></div>`
      : `<div class="field"><label for="hora_cobro">Hora del cobro *</label><input id="hora_cobro" name="hora_cobro" type="time"></div>
         <div class="field"><label for="monto_cobrado">Monto cobrado (Bs) *</label><input id="monto_cobrado" name="monto_cobrado" type="number" min="0" step="0.5"></div>
         <div class="field"><label for="categoria_id">Categoría de pasajero</label><select id="categoria_id" name="categoria_id"><option value="">—</option>
          ${cats.map((c) => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}</select></div>`;
  };
  $$('.tabs button').forEach((b) => b.addEventListener('click', () => { tipo = b.dataset.t; esp(); }));
  esp();
  $('#f').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try {
      const r = await api('POST', '/reportes', { tipo, ...formData(ev.target) });
      app.innerHTML = `<div class="card" style="text-align:center;padding:30px"><h1>Reporte registrado</h1>
        <p>Guarda tu código de seguimiento:</p><p style="font-size:30px;font-weight:800;letter-spacing:2px">${esc(r.codigo)}</p>
        <p class="meta">Estado: ${esc(r.estado)}. Un revisor lo verificará antes de publicarlo.</p>
        <a class="btn" href="#/seguimiento?codigo=${encodeURIComponent(r.codigo)}">Ver seguimiento</a></div>`;
    } catch (e) { $('#out').innerHTML = msg(e.message); }
  });
}

/* ---------- CU07: seguimiento de reporte ---------- */
async function vistaSeguimiento() {
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  app.innerHTML = `<h1>Seguimiento de reporte</h1><p class="sub">Ingresa el código que recibiste al enviar tu reporte.</p>
    <form class="card row" id="f"><div class="field"><label for="codigo">Código de seguimiento</label><input id="codigo" placeholder="MSCZ-XXXXXX" value="${esc(params.get('codigo') || '')}" required></div><button>Consultar</button></form>
    <div id="res" style="margin-top:16px"></div>`;
  const consultar = async () => {
    try {
      const r = await api('GET', '/reportes/' + encodeURIComponent($('#codigo').value.trim()));
      $('#res').innerHTML = `<div class="card"><div class="result"><div class="badge sm">${esc(r.linea_numero)}</div><div><strong>${esc(r.codigo)}</strong> ${pillEstado(r.estado)}
        <div class="meta">${r.tipo === 'COBRO' ? 'Cobro indebido' : 'Incidente ' + esc(r.tipo_incidente)} · Suceso: ${esc(r.fecha_suceso)} · Registrado: ${esc(r.fecha_registro)}</div></div></div>
        <p>${esc(r.descripcion)}</p>${r.observacion ? `<div class="msg ok">Observación del revisor: ${esc(r.observacion)}</div>` : '<p class="meta">Aún pendiente de revisión.</p>'}</div>`;
    } catch (e) { $('#res').innerHTML = msg(e.status === 404 ? 'No se encontró un reporte con ese código.' : e.message); }
  };
  $('#f').addEventListener('submit', (ev) => { ev.preventDefault(); consultar(); });
  if (params.get('codigo')) consultar();
}
