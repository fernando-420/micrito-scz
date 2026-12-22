// Panel del personal: ADMIN (CU08–CU11) y REVISOR (CU13), con inicio de sesión (CU14).
const app = $('#app');
let usuario = null;
let seccionActual = null;

const SECCIONES = {
  ADMIN: [['lineas', 'Líneas'], ['paradas', 'Paradas'], ['tarifas', 'Tarifas'], ['micros', 'Micros'], ['revisados', 'Incidentes revisados']],
  REVISOR: [['reportes', 'Reportes'], ['revisados', 'Incidentes revisados']],
};
const vistas = { lineas, paradas, tarifas, micros, reportes, revisados };

/** Muestra un formulario o contenido dentro de un diálogo modal. */
function modal(html) {
  const d = document.createElement('dialog');
  d.innerHTML = html;
  document.body.appendChild(d);
  d.addEventListener('close', () => d.remove());
  d.showModal();
  d.cerrar = () => d.close();
  d.addEventListener('click', (e) => { if (e.target.matches('[data-cerrar]')) d.close(); });
  return d;
}

async function iniciar() {
  try { usuario = (await api('GET', '/auth/me')).usuario; } catch { usuario = null; }
  usuario ? armarPanel() : vistaLogin();
}

function vistaLogin(error = '') {
  $('#nav').innerHTML = ''; $('#quien').textContent = '';
  app.innerHTML = `<form class="card login" id="f"><h1>Iniciar sesión</h1><p class="sub">Acceso para administradores y revisores.</p>
    <label for="email">Correo</label><input id="email" name="email" type="email" required autocomplete="username">
    <label for="password" style="margin-top:10px">Contraseña</label><input id="password" name="password" type="password" required autocomplete="current-password">
    ${error ? msg(error) : ''}<p><button style="width:100%">Entrar</button></p>
    <p class="meta">Demo: admin@micrito.local / admin123 · revisor@micrito.local / revisor123</p></form>`;
  $('#f').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try { usuario = (await api('POST', '/auth/login', formData(ev.target))).usuario; armarPanel(); }
    catch (e) { vistaLogin(e.message); }
  });
}

function armarPanel() {
  $('#quien').innerHTML = `${esc(usuario.nombre)} (${esc(usuario.rol)}) <button class="sec sm" id="salir">Salir</button>`;
  $('#salir').addEventListener('click', async () => { await api('POST', '/auth/logout'); usuario = null; vistaLogin(); });
  const secs = SECCIONES[usuario.rol] || [];
  $('#nav').innerHTML = secs.map(([k, n]) => `<a href="#${k}" data-k="${k}">${n}</a>`).join('');
  $$('#nav a').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); ir(a.dataset.k); }));
  ir(secs[0][0]);
}

async function ir(k) {
  seccionActual = k;
  $$('#nav a').forEach((a) => a.classList.toggle('on', a.dataset.k === k));
  app.innerHTML = '<div class="empty">Cargando…</div>';
  try { await vistas[k](); } catch (e) {
    if (e.status === 401) { usuario = null; return vistaLogin('La sesión expiró. Inicia sesión nuevamente.'); }
    app.innerHTML = msg(e.message);
  }
}
const recargar = () => ir(seccionActual);

/** Envía un formulario de diálogo; muestra el error dentro del diálogo si falla. */
function enviar(dialogo, fn) {
  const f = $('form', dialogo);
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try { await fn(formData(f)); dialogo.close(); recargar(); }
    catch (e) { $('.out', dialogo).innerHTML = msg(e.message); }
  });
}
const confirmar = (texto) => window.confirm(texto);
const accion = async (fn) => { try { await fn(); recargar(); } catch (e) { alert(e.message); } };

/* ---------- CU08: líneas, rutas y horarios ---------- */
async function lineas() {
  const ls = await api('GET', '/lineas');
  app.innerHTML = `<div class="row pagehead"><div><h1>Líneas</h1><p class="sub">Registra líneas, su ruta con paradas y su horario semanal.</p></div><button id="nueva">+ Nueva línea</button></div>
    <table><thead><tr><th>N.º</th><th>Nombre</th><th>Operador</th><th>Estado</th><th>Actualizado</th><th></th></tr></thead><tbody>
    ${ls.map((l) => `<tr><td><strong>${esc(l.numero)}</strong></td><td>${esc(l.nombre)}</td><td>${esc(l.operador)}</td><td>${pillEstado(l.estado)}</td><td class="meta">${esc(l.actualizado_en)}</td>
      <td class="actions"><button class="sec sm" data-e="${l.id}">Editar</button><button class="sec sm" data-r="${l.id}">Ruta y horario</button><button class="danger sm" data-x="${l.id}">Eliminar</button></td></tr>`).join('')}
    </tbody></table>`;
  $('#nueva').addEventListener('click', () => formLinea());
  $$('[data-e]').forEach((b) => b.addEventListener('click', () => formLinea(ls.find((l) => l.id == b.dataset.e))));
  $$('[data-r]').forEach((b) => b.addEventListener('click', () => rutaYHorario(Number(b.dataset.r))));
  $$('[data-x]').forEach((b) => b.addEventListener('click', () => confirmar('¿Eliminar la línea con su ruta, horario y reportes?') && accion(() => api('DELETE', '/lineas/' + b.dataset.x))));
}

function formLinea(l) {
  const d = modal(`<form><h2 style="margin-top:0">${l ? 'Editar' : 'Nueva'} línea</h2><div class="row">
    <div class="field"><label>Número *</label><input name="numero" value="${esc(l?.numero)}" required></div>
    <div class="field" style="flex:3"><label>Nombre *</label><input name="nombre" value="${esc(l?.nombre)}" required></div></div>
    <div class="row" style="margin-top:10px"><div class="field"><label>Operador *</label><input name="operador" value="${esc(l?.operador)}" required></div>
    <div class="field"><label>Fuente del dato *</label><input name="fuente" value="${esc(l?.fuente)}" required></div>
    <div class="field"><label>Estado</label><select name="estado">${['INACTIVA', 'ACTIVA'].map((e) => `<option ${l?.estado === e ? 'selected' : ''}>${e}</option>`).join('')}</select></div></div>
    <p class="meta">Una línea solo puede estar ACTIVA si su ruta tiene al menos 2 paradas.</p>
    <div class="out"></div><div class="actions"><button>Guardar</button><button type="button" class="sec" data-cerrar>Cancelar</button></div></form>`);
  enviar(d, (v) => l ? api('PUT', '/lineas/' + l.id, v) : api('POST', '/lineas', v));
}

async function rutaYHorario(id) {
  const [l, todas] = await Promise.all([api('GET', '/lineas/' + id), api('GET', '/paradas')]);
  let sentido = 'IDA';
  const d = modal(`<h2 style="margin-top:0">Línea ${esc(l.numero)} · ruta y horario</h2><div id="rh"></div><p><button class="sec" data-cerrar>Cerrar</button></p>`);
  d.addEventListener('close', recargar);
  const pintar = async () => {
    const det = await api('GET', '/lineas/' + id);
    const ps = det.rutas[sentido]?.paradas || [];
    const hs = Object.fromEntries(det.horarios.map((h) => [h.dia, h]));
    $('#rh', d).innerHTML = `
      <div class="tabs">${['IDA', 'VUELTA'].map((s) => `<button data-s="${s}" class="${s === sentido ? 'on' : ''}">${s === 'IDA' ? 'Ida' : 'Vuelta'}</button>`).join('')}</div>
      <table><thead><tr><th>Orden</th><th>Parada</th><th>Tipo</th><th></th></tr></thead><tbody>
      ${ps.map((p) => `<tr><td>${p.orden}</td><td>${esc(p.nombre)}</td><td>${esc(p.tipo)}</td><td><button class="danger sm" data-q="${p.id}">Quitar</button></td></tr>`).join('') || '<tr><td colspan="4" class="empty">Sin paradas en este sentido.</td></tr>'}
      </tbody></table>
      <form id="addp" class="row" style="margin-top:10px"><div class="field" style="flex:3"><label>Agregar parada</label><select name="parada_id" required><option value="">Selecciona…</option>
        ${todas.map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`).join('')}</select></div>
        <div class="field"><label>Orden (opcional)</label><input name="orden" type="number" min="1"></div><button>Agregar</button></form>
      <div class="out" id="out1"></div>
      <h2>Horario semanal</h2><form id="horf"><table><thead><tr><th>Día</th><th>Inicio</th><th>Fin</th><th>Cada (min)</th></tr></thead><tbody>
      ${[1, 2, 3, 4, 5, 6, 7].map((n) => `<tr><td>${DIAS[n]}</td><td><input type="time" name="i${n}" value="${esc(hs[n]?.hora_inicio || '06:00')}"></td><td><input type="time" name="f${n}" value="${esc(hs[n]?.hora_fin || '21:00')}"></td><td><input type="number" min="1" name="q${n}" value="${esc(hs[n]?.frecuencia_min || 15)}"></td></tr>`).join('')}
      </tbody></table><div id="out2"></div><p><button>Guardar horario</button></p></form>`;
    $$('.tabs button', d).forEach((b) => b.addEventListener('click', () => { sentido = b.dataset.s; pintar(); }));
    $$('[data-q]', d).forEach((b) => b.addEventListener('click', async () => {
      try { await api('DELETE', '/ruta-paradas/' + b.dataset.q); pintar(); } catch (e) { $('#out1', d).innerHTML = msg(e.message); }
    }));
    $('#addp', d).addEventListener('submit', async (ev) => {
      ev.preventDefault();
      try { await api('POST', `/lineas/${id}/paradas`, { ...formData(ev.target), sentido }); pintar(); } catch (e) { $('#out1', d).innerHTML = msg(e.message); }
    });
    $('#horf', d).addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const v = formData(ev.target);
      const horarios = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ dia: n, hora_inicio: v['i' + n], hora_fin: v['f' + n], frecuencia_min: v['q' + n] }));
      try { await api('PUT', `/lineas/${id}/horarios`, { horarios }); $('#out2', d).innerHTML = msg('Horario guardado', 'ok'); } catch (e) { $('#out2', d).innerHTML = msg(e.message); }
    });
  };
  pintar();
}

/* ---------- Paradas (agrupadas por línea) ---------- */
let vistaParadas = 'linea';
async function paradas() {
  const [ps, lineasLista] = await Promise.all([api('GET', '/paradas'), api('GET', '/lineas')]);
  const detalles = await Promise.all(lineasLista.map((l) => api('GET', '/lineas/' + l.id)));
  const filaParada = (p, orden) => `<tr><td>${orden ?? ''}</td><td><strong>${esc(p.nombre)}</strong></td><td>${esc(p.zona)}</td><td>${esc(p.tipo)}</td><td class="meta">${p.latitud}, ${p.longitud}</td>
      <td class="actions"><button class="sec sm" data-e="${p.id}">Editar</button><button class="danger sm" data-x="${p.id}">Eliminar</button></td></tr>`;
  const cab = '<thead><tr><th>#</th><th>Parada</th><th>Zona</th><th>Tipo</th><th>Coordenadas</th><th></th></tr></thead>';
  const porId = new Map(ps.map((p) => [p.id, p]));

  const grupos = detalles.map((l) => {
    const bloques = Object.entries(l.rutas).map(([sentido, r]) => `
      <h3 style="margin:14px 0 6px;font-size:15px">${sentido === 'IDA' ? 'Ida' : 'Vuelta'} <span class="meta">· ${r.paradas.length} paradas</span></h3>
      <table class="resp">${cab}<tbody>${r.paradas.map((rp) => filaParada(porId.get(rp.parada_id ?? rp.id) || rp, rp.orden)).join('') || '<tr><td colspan="6" class="empty">Sin paradas.</td></tr>'}</tbody></table>`).join('');
    return `<div class="card" style="margin-bottom:16px"><div class="result" style="margin-bottom:0"><div class="badge sm">${esc(l.numero)}</div>
      <div><strong>${esc(l.nombre)}</strong> <span class="pill ${l.estado === 'ACTIVA' ? 'ok' : 'warn'}">${esc(l.estado)}</span><div class="meta">${esc(l.operador)}</div></div></div>
      ${bloques || '<p class="meta" style="margin:10px 0 0">Esta línea aún no tiene ruta. Agrégala desde la sección Líneas.</p>'}</div>`;
  }).join('');
  const sinLinea = ps.filter((p) => !p.lineas.length);

  app.innerHTML = `<div class="row pagehead"><div><h1>Paradas</h1><p class="sub">Cada línea con las paradas de su recorrido, en orden. Una parada puede ser compartida por varias líneas.</p></div><button id="nueva">+ Nueva parada</button></div>
    <div class="tabs"><button data-v="linea" class="${vistaParadas === 'linea' ? 'on' : ''}">Por línea</button><button data-v="todas" class="${vistaParadas === 'todas' ? 'on' : ''}">Todas (${ps.length})</button></div>
    ${vistaParadas === 'linea' ? `${grupos}
      ${sinLinea.length ? `<div class="card"><strong>Paradas sin línea asignada (${sinLinea.length})</strong><p class="meta">Existen en el sistema pero ninguna ruta las usa todavía.</p>
        <table class="resp">${cab}<tbody>${sinLinea.map((p) => filaParada(p)).join('')}</tbody></table></div>` : ''}`
    : `<table class="resp"><thead><tr><th>Parada</th><th>Zona</th><th>Líneas que pasan</th><th>Tipo</th><th>Coordenadas</th><th></th></tr></thead><tbody>
      ${ps.map((p) => `<tr><td><strong>${esc(p.nombre)}</strong></td><td>${esc(p.zona)}</td><td>${p.lineas.length ? p.lineas.map((l) => `<span class="pill ${l.estado === 'ACTIVA' ? 'ok' : 'warn'}" title="${esc(l.nombre)}">Línea ${esc(l.numero)}</span>`).join(' ') : '<span class="meta">Sin líneas asignadas</span>'}</td><td>${esc(p.tipo)}</td><td class="meta">${p.latitud}, ${p.longitud}</td>
        <td class="actions"><button class="sec sm" data-e="${p.id}">Editar</button><button class="danger sm" data-x="${p.id}">Eliminar</button></td></tr>`).join('')}</tbody></table>`}`;
  $('#nueva').addEventListener('click', () => formParada());
  $$('.tabs [data-v]').forEach((b) => b.addEventListener('click', () => { vistaParadas = b.dataset.v; paradas(); }));
  $$('[data-e]').forEach((b) => b.addEventListener('click', () => formParada(ps.find((p) => p.id == b.dataset.e))));
  $$('[data-x]').forEach((b) => b.addEventListener('click', () => confirmar('¿Eliminar esta parada?') && accion(() => api('DELETE', '/paradas/' + b.dataset.x))));
}function formParada(p) {
  const d = modal(`<form><h2 style="margin-top:0">${p ? 'Editar' : 'Nueva'} parada</h2><div class="row">
    <div class="field" style="flex:2"><label>Nombre *</label><input name="nombre" value="${esc(p?.nombre)}" required></div>
    <div class="field"><label>Zona *</label><input name="zona" value="${esc(p?.zona)}" required></div></div>
    <div class="row" style="margin-top:10px"><div class="field"><label>Latitud *</label><input name="latitud" type="number" step="any" value="${esc(p?.latitud)}" required></div>
    <div class="field"><label>Longitud *</label><input name="longitud" type="number" step="any" value="${esc(p?.longitud)}" required></div>
    <div class="field"><label>Tipo</label><select name="tipo">${['REFERENCIAL', 'OFICIAL'].map((t) => `<option ${p?.tipo === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
    <div class="out"></div><div class="actions" style="margin-top:12px"><button>Guardar</button><button type="button" class="sec" data-cerrar>Cancelar</button></div></form>`);
  enviar(d, (v) => p ? api('PUT', '/paradas/' + p.id, v) : api('POST', '/paradas', v));
}

/* ---------- CU09: tarifas ---------- */
async function tarifas() {
  const ts = await api('GET', '/tarifas');
  app.innerHTML = `<div class="row pagehead"><div><h1>Tarifas</h1><p class="sub">Cada cambio se guarda con usuario, fecha, valor anterior y nuevo.</p></div><button id="nuevaCat">+ Nueva categoría y tarifa</button></div>
    <table><thead><tr><th>Categoría</th><th>Monto</th><th>Vigente desde</th><th>Norma / fuente</th><th></th></tr></thead><tbody>
    ${ts.map((t) => `<tr><td>${esc(t.categoria)}</td><td>${t.monto == null ? '<span class="pill warn">Sin tarifa</span>' : bs(t.monto)}</td><td>${esc(t.vigente_desde || '—')}</td>
      <td class="meta">${esc(t.norma_respaldo || '')}${t.fuente ? '<br>' + esc(t.fuente) : ''}</td>
      <td class="actions"><button class="sm" data-c="${t.categoria_id}">${t.monto == null ? 'Cargar' : 'Actualizar'}</button><button class="sec sm" data-h="${t.categoria_id}">Historial</button></td></tr>`).join('')}</tbody></table>`;
  $('#nuevaCat').addEventListener('click', () => {
    const d = modal(`<form><h2 style="margin-top:0">Nueva categoría de pasajero y su tarifa</h2>
      <div class="row"><div class="field" style="flex:2"><label>Nombre de la categoría *</label><input name="nombre" maxlength="80" placeholder="Ej.: Niño menor de 5 años" required></div>
      <div class="field"><label>Descripción</label><input name="descripcion" maxlength="255" placeholder="Ej.: Con acompañante"></div></div>
      <div class="row" style="margin-top:10px"><div class="field"><label>Monto (Bs) *</label><input name="monto" type="number" min="0" step="0.01" required></div>
      <div class="field"><label>Vigente desde *</label><input name="vigente_desde" type="date" value="${new Date().toISOString().slice(0, 10)}" required></div></div>
      <div class="row" style="margin-top:10px"><div class="field"><label>Norma de respaldo *</label><input name="norma_respaldo" placeholder="Ej.: Ley Autonómica Municipal N.º 1913" required></div>
      <div class="field"><label>Fuente *</label><input name="fuente" placeholder="Ej.: Concejo Municipal de Santa Cruz de la Sierra" required></div></div>
      <div class="out"></div><div class="actions" style="margin-top:12px"><button>Guardar</button><button type="button" class="sec" data-cerrar>Cancelar</button></div></form>`);
    enviar(d, async (v) => {
      const cat = await api('POST', '/categorias', { nombre: v.nombre, descripcion: v.descripcion });
      return api('POST', '/tarifas', { categoria_id: cat.id, monto: v.monto, vigente_desde: v.vigente_desde, norma_respaldo: v.norma_respaldo, fuente: v.fuente });
    });
  });
  $$('[data-c]').forEach((b) => b.addEventListener('click', () => formTarifa(ts.find((t) => t.categoria_id == b.dataset.c))));
  $$('[data-h]').forEach((b) => b.addEventListener('click', async () => {
    const h = await api('GET', `/tarifas/${b.dataset.h}/historial`);
    modal(`<h2 style="margin-top:0">Historial de cambios</h2><table><thead><tr><th>Fecha</th><th>Anterior</th><th>Nuevo</th><th>Usuario</th></tr></thead><tbody>
      ${h.map((x) => `<tr><td>${esc(x.fecha)}</td><td>${x.monto_anterior == null ? '—' : bs(x.monto_anterior)}</td><td>${bs(x.monto_nuevo)}</td><td>${esc(x.usuario)}</td></tr>`).join('')}</tbody></table>
      <p><button class="sec" data-cerrar>Cerrar</button></p>`);
  }));
}
function formTarifa(t) {
  const d = modal(`<form><h2 style="margin-top:0">${esc(t.categoria)}</h2><input type="hidden" name="categoria_id" value="${t.categoria_id}">
    <div class="row"><div class="field"><label>Monto (Bs) *</label><input name="monto" type="number" min="0" step="0.01" value="${esc(t.monto)}" required></div>
    <div class="field"><label>Vigente desde *</label><input name="vigente_desde" type="date" value="${esc(t.vigente_desde || new Date().toISOString().slice(0, 10))}" required></div></div>
    <div class="row" style="margin-top:10px"><div class="field"><label>Norma de respaldo *</label><input name="norma_respaldo" value="${esc(t.norma_respaldo)}" required></div>
    <div class="field"><label>Fuente *</label><input name="fuente" value="${esc(t.fuente)}" required></div></div>
    <div class="out"></div><div class="actions" style="margin-top:12px"><button>Guardar</button><button type="button" class="sec" data-cerrar>Cancelar</button></div></form>`);
  enviar(d, (v) => api('POST', '/tarifas', v));
}

/* ---------- CU10: micros ---------- */
async function micros() {
  const [ms, ls] = await Promise.all([api('GET', '/micros'), api('GET', '/lineas')]);
  app.innerHTML = `<div class="row pagehead"><div><h1>Micros</h1><p class="sub">Unidades del piloto y su capacidad máxima configurada.</p></div><button id="nuevo">+ Nuevo micro</button></div>
    <table><thead><tr><th>Placa</th><th>Interno</th><th>Capacidad</th><th>Estado</th><th>Línea</th></tr></thead><tbody>
    ${ms.map((m) => `<tr><td><strong>${esc(m.placa)}</strong></td><td>${esc(m.interno || '—')}</td><td>${m.capacidad_maxima} pasajeros</td><td>${esc(m.estado)}</td><td>${esc(m.linea_numero || '—')}</td></tr>`).join('')}</tbody></table>`;
  $('#nuevo').addEventListener('click', () => {
    const d = modal(`<form><h2 style="margin-top:0">Nuevo micro</h2><div class="row">
      <div class="field"><label>Placa *</label><input name="placa" required></div>
      <div class="field"><label>N.º de interno</label><input name="interno" maxlength="10" placeholder="Ej.: 27"></div>
      <div class="field"><label>Capacidad máxima *</label><input name="capacidad_maxima" type="number" min="1" required></div></div>
      <div class="row" style="margin-top:10px"><div class="field"><label>Estado</label><select name="estado"><option>ACTIVO</option><option>INACTIVO</option><option>MANTENIMIENTO</option></select></div>
      <div class="field"><label>Línea</label><select name="linea_id"><option value="">Sin asignar</option>${ls.map((l) => `<option value="${l.id}">${esc(l.numero)}</option>`).join('')}</select></div></div>
      <div class="out"></div><div class="actions" style="margin-top:12px"><button>Guardar</button><button type="button" class="sec" data-cerrar>Cancelar</button></div></form>`);
    enviar(d, (v) => api('POST', '/micros', v));
  });
}

/* ---------- CU13: revisar reportes ---------- */
async function reportes() {
  const ps = await api('GET', '/reportes?estado=PENDIENTE');
  app.innerHTML = `<div class="pagehead"><h1>Bandeja de reportes pendientes</h1><p class="sub">Verifica o rechaza cada reporte con una observación. Solo los incidentes verificados se publican, sin datos del denunciante.</p></div>
    ${ps.length ? ps.map((r) => `<div class="card" style="margin-bottom:10px"><div class="result"><div class="badge sm">${esc(r.linea_numero)}</div>
      <div><strong>${esc(r.codigo)}</strong> ${pillEstado(r.estado)} <span class="pill">${r.tipo === 'COBRO' ? 'Cobro indebido' : esc(r.tipo_incidente)}</span>
      <div class="meta">Línea ${esc(r.linea_numero)}${r.interno ? ' · Interno ' + esc(r.interno) + (r.micro_placa ? ' (placa ' + esc(r.micro_placa) + ')' : ' (no registrado en la línea)') : ' · Sin interno'} · Suceso: ${esc(r.fecha_suceso)}${r.tipo === 'COBRO' ? ` · ${esc(r.hora_cobro)} · cobraron ${bs(r.monto_cobrado)}` : r.lugar ? ' · ' + esc(r.lugar) : ''}${r.contacto ? ' · Contacto: ' + esc(r.contacto) : ''}</div></div></div>
      <p>${esc(r.descripcion)}</p><button data-r="${r.id}">Revisar</button></div>`).join('') : '<div class="empty">La bandeja está vacía.</div>'}`;
  $$('[data-r]').forEach((b) => b.addEventListener('click', () => {
    const d = modal(`<form><h2 style="margin-top:0">Revisar reporte</h2>
      <label>Resultado *</label><select name="estado"><option value="VERIFICADO">Verificado</option><option value="RECHAZADO">Rechazado</option></select>
      <label style="margin-top:10px">Observación *</label><textarea name="observacion" rows="3"></textarea>
      <div class="out"></div><div class="actions" style="margin-top:12px"><button>Guardar revisión</button><button type="button" class="sec" data-cerrar>Cancelar</button></div></form>`);
    enviar(d, (v) => api('PATCH', `/reportes/${b.dataset.r}/estado`, v));
  }));
}

/* ---------- CU11: listado de incidentes revisados ---------- */
async function revisados() {
  const ls = await api('GET', '/incidentes/revisados');
  app.innerHTML = `<div class="pagehead"><h1>Incidentes revisados</h1><p class="sub">Listado por línea de incidentes ya verificados o rechazados.</p></div>
    <table><thead><tr><th>Línea</th><th>Código</th><th>Tipo</th><th>Fecha</th><th>Estado</th><th>Observación</th></tr></thead><tbody>
    ${ls.map((r) => `<tr><td><strong>${esc(r.linea_numero)}</strong></td><td>${esc(r.codigo)}</td><td>${esc(r.tipo_incidente)}</td><td>${esc(r.fecha_suceso)}</td><td>${pillEstado(r.estado)}</td><td class="meta">${esc(r.observacion)}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">Aún no hay incidentes revisados.</td></tr>'}</tbody></table>`;
}

iniciar();
