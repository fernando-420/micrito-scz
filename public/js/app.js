// Aplicación pública del pasajero (SPA con rutas por hash). Diseño: docs/mockups/mockup-inicio.webp
const app = $('#app');
let mapaActual = null;
$('#lnkPanel').innerHTML = `${ICON.gear}<span>Panel</span>`;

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
  if (nombre !== 'inicio' && !app.querySelector('.back')) {      // todas las pantallas internas tienen «Volver»
    app.insertAdjacentHTML('afterbegin', '<a class="back volver-gen" href="#/">← Volver</a>');
    app.querySelector('.volver-gen').addEventListener('click', (e) => { if (history.length > 1) { e.preventDefault(); history.back(); } });
  }
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', router);
router();

/** Banner verde de cada pantalla. */
const hero = (titulo, sub = '', extra = '', { icono = true } = {}) =>
  `<section class="hero"><h1>${esc(titulo)}${icono ? '<span class="h-ico" aria-hidden="true"></span>' : ''}</h1>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}${extra}</section>`;

const horaCorta = (h) => (h ? String(h).slice(0, 5) : null);

/* ---------- CU02: buscar y consultar líneas ---------- */
async function vistaInicio() {
  const [todas, paradas, tarifas] = await Promise.all([api('GET', '/lineas'), api('GET', '/paradas'), api('GET', '/tarifas')]);
  const regular = tarifas.find((t) => t.categoria === 'Regular' && t.monto != null);
  const sugerencias = ['Plan 3000', 'Equipetrol', 'Bimodal', 'Abasto', 'Mutualista'];

  app.innerHTML = `
    <section class="hero"><div class="hero-grid">
      <div>
        <h1>¿Qué micro necesitas?<span class="h-ico" aria-hidden="true"></span></h1>
        <p class="sub">Consulta recorridos, paradas, horarios y tarifas de las líneas de Santa Cruz de la Sierra.</p>
        <form class="search" id="fbus" role="search">
          ${ICON.search}
          <input id="q" type="search" placeholder="Ej.: 35, Plan 3000, Equipetrol" autocomplete="off" aria-label="Número o nombre de la línea">
          <button class="accent">${ICON.search}<span class="txt">Buscar</span></button>
        </form>
        <div class="qchips" aria-label="Búsquedas rápidas">${sugerencias.map((s) => `<button type="button" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      </div>
      <aside class="glass" aria-label="Resumen del servicio">
        <b>${todas.length} líneas activas · Santa Cruz de la Sierra</b>
        <div class="stat">${ICON.arrow}<span>${todas.length} líneas con ruta registrada</span></div>
        <div class="stat">${ICON.search}<span>${paradas.length} paradas en el mapa</span></div>
        <div class="stat">${ICON.cash}<span>${regular ? `Tarifa regular ${bs(regular.monto)}` : 'Tarifa regular no registrada'}</span></div>
      </aside>
    </div></section>
    <div id="lista"></div>`;

  const lista = $('#lista');
  let t;
  const cargar = async () => {
    try {
      const datos = await api('GET', '/lineas?q=' + encodeURIComponent($('#q').value));
      lista.innerHTML = datos.length
        ? `<div class="grid">${datos.map((l) => {
          const h = horaCorta(l.hora_inicio) && horaCorta(l.hora_fin) ? `${horaCorta(l.hora_inicio)} – ${horaCorta(l.hora_fin)}` : null;
          return `<a class="card linea-card" href="#/linea/${l.id}">
              <div class="badge">${esc(l.numero)}</div>
              <div class="body"><strong>${esc(l.nombre)}</strong><div class="meta">${esc(l.operador)}</div>
                <div class="chips">
                  <span class="chip ${l.estado === 'ACTIVA' ? 'ok' : 'warn'}"><span class="dot"></span>${l.estado === 'ACTIVA' ? 'Activa' : 'En revisión'}</span>
                  <span class="chip">${ICON.cash}${regular ? bs(regular.monto) : 'Sin tarifa'}</span>
                  <span class="chip">${ICON.clock}${h ? h : 'Sin horario'}</span>
                </div></div>
              <span class="arrow" aria-hidden="true">${ICON.arrow}</span>
            </a>`;
        }).join('')}</div>`
        : '<div class="empty">No se encontraron líneas con esa búsqueda.</div>';
    } catch (e) { lista.innerHTML = msg(e.message); }
  };
  $('#q').addEventListener('input', () => { clearTimeout(t); t = setTimeout(cargar, 250); });
  $('#fbus').addEventListener('submit', (ev) => { ev.preventDefault(); cargar(); });
  $$('.qchips button').forEach((b) => b.addEventListener('click', () => { $('#q').value = b.dataset.s; cargar(); }));
  await cargar();
}

async function vistaLinea(id) {
  const [l, incidentes] = await Promise.all([api('GET', '/lineas/' + id), api('GET', `/lineas/${id}/incidentes`)]);
  const sentidos = Object.keys(l.rutas);
  let actual = sentidos[0];
  app.innerHTML = `
    <section class="hero">
      <a class="back" href="#/">← Volver a las líneas</a>
      <div class="result" style="margin:0"><div class="badge" style="background:#fff;color:var(--brand)">${esc(l.numero)}</div>
        <div><h1 style="margin:0">${esc(l.nombre)}</h1>
        <div class="meta" style="color:#d3ebe3">Operador: ${esc(l.operador)} · Fuente: ${esc(l.fuente)} · Actualizado: ${esc(l.actualizado_en)}</div></div></div>
    </section>
    ${sentidos.length ? `
    <div class="tabs" role="tablist">${sentidos.map((s) => `<button role="tab" data-s="${s}">${s === 'IDA' ? 'Ida' : 'Vuelta'}</button>`).join('')}</div>
    <div class="two"><div id="map"></div><div class="card"><h2 style="margin-top:0">Paradas</h2><ol class="stops" id="paradas"></ol></div></div>`
    : '<div class="msg err">Esta línea aún no tiene ruta registrada.</div>'}
    <div class="section-title"><h2>Horario de servicio</h2></div>
    ${l.horarios.length ? `<table><thead><tr><th>Día</th><th>Inicio</th><th>Fin</th><th>Frecuencia</th></tr></thead><tbody>
      ${l.horarios.map((h) => `<tr><td>${DIAS[h.dia]}</td><td>${esc(h.hora_inicio)}</td><td>${esc(h.hora_fin)}</td><td>cada ${h.frecuencia_min} min</td></tr>`).join('')}</tbody></table>`
      : '<div class="empty">Horario no disponible.</div>'}
    <div class="section-title"><h2>Incidentes verificados</h2></div>
    ${incidentes.length ? incidentes.map((i) => `<div class="card" style="margin-bottom:8px"><strong>${esc(i.tipo_incidente)}</strong> · ${esc(i.fecha_suceso)}${i.lugar ? ' · ' + esc(i.lugar) : ''}<div>${esc(i.descripcion)}</div></div>`).join('')
      : '<div class="empty">Sin incidentes verificados para esta línea.</div>'}
    <p style="margin-top:20px"><a class="btn accent" href="#/reportar?linea=${l.id}">Reportar un cobro o incidente de esta línea</a></p>`;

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
  app.innerHTML = `${hero('Tarifas autorizadas', 'Solo se muestran los valores cargados por el administrador autorizado, con su norma de respaldo y vigencia.')}
    <table><thead><tr><th>Categoría</th><th>Tarifa</th><th>Vigente desde</th><th>Norma de respaldo</th></tr></thead><tbody>
    ${t.map((x) => `<tr><td><strong>${esc(x.categoria)}</strong><div class="meta">${esc(x.descripcion || '')}</div></td>
      <td>${x.monto == null ? '<span class="pill warn">Sin tarifa registrada</span>' : x.monto === 0 ? 'Exento' : `<strong>${bs(x.monto)}</strong>`}</td>
      <td>${esc(x.vigente_desde || '—')}</td><td>${x.norma_respaldo ? `${esc(x.norma_respaldo)}<div class="meta">${esc(x.fuente)}</div>` : '—'}</td></tr>`).join('')}
    </tbody></table>
    <p class="card" style="margin-top:14px">¿Te cobraron más? <a href="#/reportar?tipo=COBRO">Reporta un cobro indebido</a>.</p>`;
}

/* ---------- Paradas ---------- */
async function vistaParadas() {
  const ps = await api('GET', '/paradas');
  app.innerHTML = `${hero('Paradas', 'Puntos de ascenso y descenso registrados. Toca una parada para ver qué líneas pasan.')}
    <div class="two"><div id="map"></div><div><div id="detalle" class="card" style="margin-bottom:12px">Selecciona una parada de la lista.</div>
    <div class="card" style="max-height:340px;overflow:auto"><ul style="list-style:none;margin:0;padding:0">
    ${ps.map((p) => `<li><button class="sec sm" style="width:100%;justify-content:flex-start;margin-bottom:4px" data-id="${p.id}">${esc(p.nombre)} <span class="meta">· ${esc(p.zona)}</span></button></li>`).join('')}</ul></div></div></div>`;
  mapaActual = dibujarMapa($('#map'), ps, { linea: false });
  $$('button[data-id]').forEach((b) => b.addEventListener('click', async () => {
    const p = await api('GET', '/paradas/' + b.dataset.id);
    const vistas = new Set();
    const lineasUnicas = p.lineas.filter((l) => !vistas.has(l.id) && vistas.add(l.id));
    $('#detalle').innerHTML = `<strong>${esc(p.nombre)}</strong> <span class="pill ${p.tipo === 'OFICIAL' ? 'ok' : ''}">${p.tipo === 'OFICIAL' ? 'Oficial' : 'Referencial'}</span>
      <div class="meta">${esc(p.zona)}</div><div style="margin-top:8px">Líneas: ${lineasUnicas.length ? lineasUnicas.map((l) => `<a href="#/linea/${l.id}">${esc(l.numero)}</a>`).join(', ') : 'ninguna'}</div>`;
    if (mapaActual) mapaActual.setView([p.latitud, p.longitud], 16);
  }));
}

/* ---------- CU01: planificar viaje (Should Have) — entre paradas o desde mi ubicación ---------- */
async function vistaPlanificar() {
  const ps = await api('GET', '/paradas');
  const opts = ps.map((p) => `<option value="${p.id}">${esc(p.nombre)} (${esc(p.zona)})</option>`).join('');
  let modo = 'ubicacion';
  app.innerHTML = `${hero('Planificar viaje', 'Dinos a dónde vas: te decimos qué micro tomar y cuál te deja más cerca de ti.',
    '<div class="tabs" style="margin:0"><button data-m="ubicacion">📍 Desde mi ubicación</button><button data-m="paradas">Entre dos paradas</button></div>')}
    <form class="card row" id="f"></form><div id="res" style="margin-top:16px"></div>`;
  const metros = (m) => (m >= 1000 ? `${(m / 1000).toFixed(1).replace('.', ',')} km` : `${m} m`);
  const tarjetaOpcion = (o, extra = '') => `<a class="card linea-card" style="margin-bottom:10px" href="#/linea/${o.id}"><div class="badge">${esc(o.numero)}</div>
    <div class="body"><strong>${esc(o.nombre)}</strong><div class="meta">Sentido ${o.sentido === 'IDA' ? 'ida' : 'vuelta'} · ${o.paradas_de_viaje} parada(s) de viaje · ${esc(o.operador)}</div>${extra}</div>
    <span class="arrow" aria-hidden="true">${ICON.arrow}</span></a>`;

  /** Viaje con un transbordo explicado en pasos: sube en A, baja en la parada compartida, toma B hasta el destino. */
  const tarjetaTransbordo = (t, destino) => `<div class="card" style="margin-bottom:10px;border-left:5px solid var(--accent)">
    <strong>Transbordo en ${esc(t.transbordo.nombre)}</strong> <span class="pill">${t.paradas_total} parada(s) en total</span>
    <ol class="stops" style="margin-top:10px">
      <li><strong>${t.parada_abordaje ? `Camina ${metros(t.caminata_m)} hasta ${esc(t.parada_abordaje.nombre)} y t` : 'T'}oma la línea ${esc(t.tramo_a.numero)}</strong>
        <div class="meta">${esc(t.tramo_a.nombre)} · ${t.tramo_a.paradas} parada(s) hasta ${esc(t.transbordo.nombre)}</div></li>
      <li><strong>Bájate en ${esc(t.transbordo.nombre)} y toma la línea ${esc(t.tramo_b.numero)}</strong>
        <div class="meta">${esc(t.tramo_b.nombre)} · ${t.tramo_b.paradas} parada(s) hasta ${esc(destino.nombre)}</div></li>
      <li><strong>Llegas a ${esc(destino.nombre)}</strong></li>
    </ol>
    <div class="actions"><a class="btn sec sm" href="#/linea/${t.tramo_a.id}">Ver línea ${esc(t.tramo_a.numero)}</a><a class="btn sec sm" href="#/linea/${t.tramo_b.id}">Ver línea ${esc(t.tramo_b.numero)}</a></div></div>`;

  const pintarForm = () => {
    $$('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.m === modo));
    $('#res').innerHTML = '';
    $('#f').innerHTML = modo === 'ubicacion'
      ? `<div class="field" style="flex:2"><label for="d">¿A dónde vas?</label><select id="d" required><option value="">Selecciona tu destino…</option>${opts}</select></div>
         <button class="accent" id="btnUbic">📍 Usar mi ubicación y buscar</button>
         <p class="meta" style="flex-basis:100%;margin:0">Tu ubicación se usa solo para calcular la distancia a las paradas; no se guarda en el servidor.</p>`
      : `<div class="field"><label for="o">Origen</label><select id="o" required><option value="">Selecciona…</option>${opts}</select></div>
         <div class="field"><label for="d">Destino</label><select id="d" required><option value="">Selecciona…</option>${opts}</select></div>
         <button class="accent">Buscar líneas</button>`;
  };
  $$('.tabs button').forEach((b) => b.addEventListener('click', () => { modo = b.dataset.m; pintarForm(); }));

  $('#f').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const res = $('#res');
    try {
      if (modo === 'paradas') {
        const r = await api('GET', `/planificar?origen=${$('#o').value}&destino=${$('#d').value}`);
        res.innerHTML = r.opciones.length ? r.opciones.map((o) => tarjetaOpcion(o)).join('')
          : r.transbordos.length
            ? `<div class="msg ok">No hay una línea directa, pero puedes llegar con un transbordo:</div>${r.transbordos.map((t) => tarjetaTransbordo(t, r.destino)).join('')}`
            : '<div class="empty">No hay líneas directas ni con un transbordo entre esas paradas. Prueba con otro origen o destino.</div>';
        return;
      }
      if (!$('#d').value) throw new Error('Selecciona tu destino');
      if (!navigator.geolocation) throw new Error('Tu navegador no permite obtener la ubicación. Usa la pestaña "Entre dos paradas".');
      res.innerHTML = '<div class="empty">Obteniendo tu ubicación…</div>';
      const pos = await new Promise((ok, fallo) => navigator.geolocation.getCurrentPosition(ok, fallo, { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }))
        .catch((e) => { throw new Error(e.code === 1 ? 'No diste permiso de ubicación. Actívalo en tu navegador o usa "Entre dos paradas".' : 'No se pudo obtener tu ubicación. Revisa que el GPS esté activo e inténtalo de nuevo.'); });
      const { latitude: lat, longitude: lng } = pos.coords;
      const r = await api('GET', `/cerca-de-mi?lat=${lat}&lng=${lng}&destino=${$('#d').value}`);
      if (!r.opciones.length && r.transbordos.length) {
        res.innerHTML = `<div class="msg ok">No hay una línea directa hacia ${esc(r.destino.nombre)}, pero puedes llegar con un transbordo:</div>${r.transbordos.map((t) => tarjetaTransbordo(t, r.destino)).join('')}`;
        return;
      }
      if (!r.opciones.length) {
        const pc = r.parada_mas_cercana;
        res.innerHTML = `<div class="card"><strong>No hay una línea directa cerca de ti hacia ${esc(r.destino.nombre)}.</strong>
          <p class="meta">${pc ? `La parada registrada más cercana es ${esc(pc.nombre)} (${metros(pc.distancia_m)}). ` : ''}Buscamos en un radio de ${metros(r.radio_m)}. Prueba "Entre dos paradas" para ver otras combinaciones.</p></div>`;
        return;
      }
      const mejor = r.opciones[0];
      const aviso = r.fuera_de_zona ? `<div class="msg err">Estás a ${metros(r.parada_mas_cercana.distancia_m)} de la parada registrada más cercana. Los datos de prueba solo cubren algunas zonas de la ciudad, así que la caminata puede ser larga.</div>` : '';
      res.innerHTML = `${aviso}<div class="card" style="margin-bottom:12px;border-left:5px solid var(--accent)"><strong>Te conviene la línea ${esc(mejor.numero)}</strong>
        <div class="meta">Camina ${metros(mejor.caminata_m)} hasta <b>${esc(mejor.parada_abordaje.nombre)}</b> y toma el micro hacia ${esc(r.destino.nombre)} (${mejor.paradas_de_viaje} parada(s)).</div></div>
        <div id="mapaCerca" style="height:300px;margin-bottom:14px"></div>
        <h2 class="section-title" style="font-size:17px">Todas las opciones, de la que te deja más cerca a la más lejana</h2>
        ${r.opciones.map((o) => tarjetaOpcion(o, `<div class="chips"><span class="chip ${o.lejos ? 'warn' : 'ok'}">🚶 ${metros(o.caminata_m)} a pie${o.lejos ? ' · lejos' : ''}</span><span class="chip">Subes en ${esc(o.parada_abordaje.nombre)}</span></div>`)).join('')}`;
      if (window.L) {
        if (mapaActual) mapaActual.remove();
        const m = mapaActual = L.map('mapaCerca');
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(m);
        const yo = [lat, lng], sube = [mejor.parada_abordaje.latitud, mejor.parada_abordaje.longitud], baja = [r.destino.latitud, r.destino.longitud];
        L.circleMarker(yo, { radius: 9, color: '#fff', weight: 3, fillColor: '#1a73e8', fillOpacity: 1 }).addTo(m).bindPopup('Tú estás aquí');
        L.marker(sube).addTo(m).bindPopup(`<b>Subes aquí</b><br>${esc(mejor.parada_abordaje.nombre)}`);
        L.marker(baja).addTo(m).bindPopup(`<b>Destino</b><br>${esc(r.destino.nombre)}`);
        L.polyline([yo, sube], { color: '#f39c12', weight: 4, dashArray: '2 8' }).addTo(m);
        L.polyline([sube, baja], { color: '#0f5c4d', weight: 4, opacity: .7 }).addTo(m);
        m.fitBounds([yo, sube, baja], { padding: [30, 30], maxZoom: 16 });
      }
    } catch (e) { res.innerHTML = msg(e.message); }
  });
  pintarForm();
}
/* ---------- CU04 / CU05: registrar reclamo o incidente ---------- */
async function vistaReportar() {
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  const [lineas, cats] = await Promise.all([api('GET', '/lineas'), api('GET', '/categorias')]);
  let tipo = params.get('tipo') === 'COBRO' ? 'COBRO' : 'INCIDENTE';
  const hoy = new Date().toISOString().slice(0, 10);
  app.innerHTML = `${hero('Registrar un reporte', 'Tu reporte será revisado antes de publicarse. El contacto es opcional y nunca se publica.',
    '<div class="tabs" style="margin:0"><button data-t="INCIDENTE">Incidente</button><button data-t="COBRO">Cobro indebido</button></div>')}
    <form class="card" id="f" novalidate><div class="row">
      <div class="field"><label for="linea_id">Línea *</label><select id="linea_id" name="linea_id"><option value="">Selecciona…</option>
        ${lineas.map((l) => `<option value="${l.id}" ${params.get('linea') == l.id ? 'selected' : ''}>${esc(l.numero)} · ${esc(l.nombre)}</option>`).join('')}</select></div>
      <div class="field"><label for="fecha_suceso">Fecha del suceso *</label><input id="fecha_suceso" name="fecha_suceso" type="date" max="${hoy}" value="${hoy}"></div>
      <div class="field"><label for="interno">N.º de interno del micro</label><input id="interno" name="interno" maxlength="10" inputmode="text" placeholder="Ej.: 27 (el número visible en el micro)"></div></div>
      <div class="row" id="especificos" style="margin-top:12px"></div>
      <div style="margin-top:12px"><label for="descripcion">Descripción * (10 a 500 caracteres)</label><textarea id="descripcion" name="descripcion" rows="4" maxlength="500"></textarea></div>
      <div style="margin-top:12px"><label for="contacto">Contacto (opcional, no se publica)</label><input id="contacto" name="contacto" maxlength="100"></div>
      <div id="out"></div><p><button class="accent">Enviar reporte</button></p></form>`;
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
        <a class="btn accent" href="#/seguimiento?codigo=${encodeURIComponent(r.codigo)}">Ver seguimiento</a></div>`;
    } catch (e) { $('#out').innerHTML = msg(e.message); }
  });
}

/* ---------- CU07: seguimiento de reporte ---------- */
async function vistaSeguimiento() {
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  app.innerHTML = `${hero('Seguimiento de reporte', 'Ingresa el código que recibiste al enviar tu reporte.')}
    <form class="card row" id="f"><div class="field"><label for="codigo">Código de seguimiento</label><input id="codigo" placeholder="MSCZ-XXXXXX" value="${esc(params.get('codigo') || '')}" required></div><button class="accent">Consultar</button></form>
    <div id="res" style="margin-top:16px"></div>`;
  const consultar = async () => {
    try {
      const r = await api('GET', '/reportes/' + encodeURIComponent($('#codigo').value.trim()));
      $('#res').innerHTML = `<div class="card"><div class="result"><div class="badge sm">${esc(r.linea_numero)}</div><div><strong>${esc(r.codigo)}</strong> ${pillEstado(r.estado)}
        <div class="meta">${r.tipo === 'COBRO' ? 'Cobro indebido' : 'Incidente ' + esc(r.tipo_incidente)} · ${r.interno ? 'Interno ' + esc(r.interno) + ' · ' : ''}Suceso: ${esc(r.fecha_suceso)} · Registrado: ${esc(r.fecha_registro)}</div></div></div>
        <p>${esc(r.descripcion)}</p>${r.observacion ? `<div class="msg ok">Observación del revisor: ${esc(r.observacion)}</div>` : '<p class="meta">Aún pendiente de revisión.</p>'}</div>`;
    } catch (e) { $('#res').innerHTML = msg(e.status === 404 ? 'No se encontró un reporte con ese código.' : e.message); }
  };
  $('#f').addEventListener('submit', (ev) => { ev.preventDefault(); consultar(); });
  if (params.get('codigo')) consultar();
}
