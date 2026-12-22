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
  document.body.classList.add('en-login');
  const svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    user: svg('<circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="currentColor"/>'),
    mail: svg('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>'),
    lock: svg('<rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    eye: svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    enter: svg('<path d="M10 17l5-5-5-5M15 12H3"/><path d="M14 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5"/>'),
    cog: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
  };
  app.innerHTML = `<div class="login-wrap">
    <img class="login-head" src="/img/login-cabecera.webp" alt="MICRITO-SCZ · Transporte más cerca de ti">
    <div class="login-lema"><h2>Panel del personal</h2>
      <ul><li>Administra líneas, rutas, paradas, horarios y tarifas.</li><li>Revisa los reportes de cobros e incidentes de los pasajeros.</li><li>Registra micros con su placa e interno.</li></ul></div>
    <form class="login-card" id="f">
      <span class="login-user" aria-hidden="true">${I.user}</span>
      <h1>Iniciar sesión</h1>
      <p class="sub">Accede a tu cuenta para administrar y revisar la información del servicio.</p>
      <label class="campo"><span class="campo-ico">${I.mail}</span><input id="email" name="email" type="email" placeholder="Correo electrónico" required autocomplete="username" aria-label="Correo electrónico"></label>
      <label class="campo"><span class="campo-ico">${I.lock}</span><input id="password" name="password" type="password" placeholder="Contraseña" required autocomplete="current-password" aria-label="Contraseña">
        <button type="button" class="ojo" id="ojo" aria-label="Mostrar u ocultar contraseña">${I.eye}</button></label>
      ${error ? msg(error) : ''}
      <button class="entrar">${I.enter}<span>Entrar</span></button>
      <div class="o-sep"><span>o</span></div>
      <div id="gSlot"><button type="button" class="google" id="btnGoogle"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.4-4.8 7.1l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.4z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.100 0 24s.9 7.600 2.600 10.800l7.900-6.100z"/><path fill="#34A853" d="M24 48c6.300 0 11.600-2.100 15.500-5.700l-7.500-5.800c-2.100 1.400-4.800 2.300-8 2.300-6.300 0-11.600-4.100-13.500-9.800l-7.900 6.100C6.500 42.600 14.600 48 24 48z"/></svg><span>Continuar con Google</span></button></div>
      <a class="pasajero" href="/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="3"/><path d="M3 11h18M7 20l1.5-4M17 20l-1.5-4"/></svg><span>Continuar como pasajero</span></a>
      <small class="nota-pasajero">Sin cuenta: consulta líneas, tarifas y planifica tu viaje.</small>
</form>
    <img class="login-foot" src="/img/login-pie.webp" alt="MICRITO-SCZ · Movilidad eficiente para Santa Cruz"></div>`;
  $('#ojo').addEventListener('click', () => { const p = $('#password'); p.type = p.type === 'password' ? 'text' : 'password'; });
  iniciarGoogle();
  $('#f').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try { usuario = (await api('POST', '/auth/login', formData(ev.target))).usuario; armarPanel(); }
    catch (e) { vistaLogin(e.message); }
  });
}
/** Inicio con Google: si el servidor tiene GOOGLE_CLIENT_ID se muestra el botón oficial; si no, avisa que falta configurarlo. */
async function iniciarGoogle() {
  const slot = $('#gSlot'), btn = $('#btnGoogle');
  const aviso = (t) => { const o = $('.login-card .msg'); if (o) o.remove(); $('.o-sep').insertAdjacentHTML('beforebegin', msg(t)); };
  let clientId = null;
  try { clientId = (await api('GET', '/auth/config')).googleClientId; } catch { /* sin config */ }
  if (!clientId) {
    btn.addEventListener('click', () => aviso('El inicio con Google aún no está activado en este servidor. Usa tu correo y contraseña.'));
    return;
  }
  try {
    await new Promise((ok, fallo) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = fallo; document.head.appendChild(s); });
    google.accounts.id.initialize({
      client_id: clientId,
      callback: async (resp) => {
        try { usuario = (await api('POST', '/auth/google', { credential: resp.credential })).usuario; armarPanel(); }
        catch (e) { aviso(e.message); }
      },
    });
    slot.innerHTML = '';
    google.accounts.id.renderButton(slot, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: 'es', width: Math.min(360, slot.clientWidth || 360) });
  } catch { btn.addEventListener('click', () => aviso('No se pudo cargar Google. Revisa tu conexión a internet.')); }
}

const svgI = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICO = {
  lineas: svgI('<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M8 21l1.500-4M16 21l-1.500-4"/><circle cx="8" cy="14" r=".6" fill="currentColor"/><circle cx="16" cy="14" r=".6" fill="currentColor"/>'),
  paradas: svgI('<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'),
  tarifas: svgI('<circle cx="12" cy="12" r="9"/><path d="M14.500 9.200c-.5-.8-1.400-1.200-2.500-1.200-1.500 0-2.500.8-2.500 1.900 0 2.600 5 1.300 5 4 0 1.100-1 1.900-2.500 1.900-1.200 0-2.200-.5-2.700-1.400M12 6.500V8M12 16v1.500"/>'),
  micros: svgI('<rect x="3" y="4" width="18" height="13" rx="3"/><path d="M3 11h18M7 20l1.500-3M17 20l-1.500-3"/><circle cx="7.500" cy="14" r=".6" fill="currentColor"/><circle cx="16.500" cy="14" r=".6" fill="currentColor"/>'),
  reportes: svgI('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
  revisados: svgI('<path d="M9 12l2 2 4-4"/><rect x="4" y="3" width="16" height="18" rx="3"/>'),
  editar: svgI('<path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16v4z"/>'),
  ruta: svgI('<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'),
  borrar: svgI('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  mas: svgI('<path d="M12 5v14M5 12h14"/>'),
  salir: svgI('<path d="M14 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5M10 17l-5-5 5-5M5 12h12"/>'),
  usuario: svgI('<circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 21c0-4.400 3.600-7 8-7s8 2.600 8 7" fill="currentColor"/>'),
};
const SUBS = { ADMIN: 'Gestiona las líneas y servicios de MICRITO-SCZ', REVISOR: 'Revisa los reportes que envían los pasajeros' };

function armarPanel() {
  document.body.classList.remove('en-login');
  $('#banSub').textContent = SUBS[usuario.rol] || '';
  $('#quien').innerHTML = `<span class="av">${ICO.usuario}</span><span class="qn"><b>${esc(usuario.nombre)}</b><small>(${esc(usuario.rol)})</small></span><button class="salir" id="salir">${ICO.salir}<span>Salir</span></button>`;
  $('#salir').addEventListener('click', async () => { await api('POST', '/auth/logout'); usuario = null; vistaLogin(); });
  const secs = SECCIONES[usuario.rol] || [];
  $('#nav').innerHTML = secs.map(([k, n]) => `<a href="#${k}" data-k="${k}">${ICO[k] || ''}<span>${n}</span></a>`).join('');
  $$('#nav a').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); ir(a.dataset.k); }));
  ir(secs[0][0]);
}

async function ir(k) {
  seccionActual = k;
  $$('#nav a').forEach((a) => a.classList.toggle('on', a.dataset.k === k));
  app.innerHTML = '<div class="empty">Cargando…</div>';
  try {
    await vistas[k]();
    const ph = $('.pagehead');                       // icono circular junto al título de cada sección
    if (ph) ph.insertAdjacentHTML('afterbegin', `<span class="ph-ico">${ICO[k] || ''}</span>`);
  } catch (e) {
    if (e.status === 401) { usuario = null; return vistaLogin('La sesión expiró. Inicia sesión nuevamente.'); }
    app.innerHTML = msg(e.message);
  }
}
const recargar = () => ir(seccionActual);

/** Envía un formulario de diálogo; muestra el error dentro del diálogo si falla. */
function enviar(dialogo, fn, despues) {
  const f = $('form', dialogo);
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try { const r = await fn(formData(f)); dialogo.close(); recargar(); if (despues) despues(r); }
    catch (e) { $('.out', dialogo).innerHTML = msg(e.message); }
  });
}
const confirmar = (texto) => window.confirm(texto);
const accion = async (fn) => { try { await fn(); recargar(); } catch (e) { alert(e.message); } };

/* ---------- CU08: líneas, rutas y horarios ---------- */
async function lineas() {
  const ls = await api('GET', '/lineas');
  app.innerHTML = `<div class="row pagehead"><div><h1>Líneas</h1><p class="sub">Registra líneas, su ruta con paradas y su horario semanal.</p></div><button id="nueva">${ICO.mas}Nueva línea</button></div>
    <table><thead><tr><th>N.º</th><th>Parada central y zonas</th><th>Operador</th><th>Estado</th><th>Actualizado</th><th></th></tr></thead><tbody>
    ${ls.map((l) => `<tr class="est-${l.estado}"><td><strong>${esc(l.numero)}</strong></td><td>${esc(l.nombre)}</td><td>${esc(l.operador)}</td><td>${pillEstado(l.estado)}</td><td class="meta">${esc(l.actualizado_en)}</td>
      <td class="actions"><button class="sec sm" data-e="${l.id}">${ICO.editar}Editar</button><button class="sec sm" data-r="${l.id}">${ICO.ruta}Ruta</button><button class="danger sm" data-x="${l.id}">${ICO.borrar}Eliminar</button></td></tr>`).join('')}
    </tbody></table><div class="tabla-pie"><span class="ic-i">i</span>Mostrando ${ls.length} registro(s)</div>`;
  $('#nueva').addEventListener('click', () => formLinea());
  $$('[data-e]').forEach((b) => b.addEventListener('click', () => formLinea(ls.find((l) => l.id == b.dataset.e))));
  $$('[data-r]').forEach((b) => b.addEventListener('click', () => rutaYHorario(Number(b.dataset.r))));
  $$('[data-x]').forEach((b) => b.addEventListener('click', () => confirmar('¿Eliminar la línea con su ruta, horario y reportes?') && accion(() => api('DELETE', '/lineas/' + b.dataset.x))));
}

function formLinea(l) {
  const d = modal(`<form><h2 style="margin-top:0">${l ? 'Editar' : 'Nueva'} línea</h2><div class="row">
    <div class="field"><label>Número *</label><input name="numero" value="${esc(l?.numero)}" required></div>
    <div class="field" style="flex:3"><label>Parada central y zonas *</label><input name="nombre" value="${esc(l?.nombre)}" placeholder="Ej.: Bimodal - Mutualista (Plan 3000, Abasto)" required></div></div>
    <div class="row" style="margin-top:10px"><div class="field"><label>Operador *</label><input name="operador" value="${esc(l?.operador)}" required></div>
    <div class="field"><label>Fuente del dato *</label><input name="fuente" value="${esc(l?.fuente)}" required></div>
    <div class="field"><label>Estado</label><select name="estado">${['INACTIVA', 'ACTIVA'].map((e) => `<option ${l?.estado === e ? 'selected' : ''}>${e}</option>`).join('')}</select></div></div>
    <p class="meta">Una línea solo puede estar ACTIVA si su ruta tiene al menos 2 paradas.</p>
    <div class="out"></div><div class="actions"><button>Guardar</button><button type="button" class="sec" data-cerrar>Cancelar</button></div></form>`);
  // al crear una línea nueva se abre enseguida el editor de ruta, para agregar sus paradas
  enviar(d, (v) => l ? api('PUT', '/lineas/' + l.id, v) : api('POST', '/lineas', v), (r) => { if (!l && r?.id) rutaYHorario(r.id); });
}

async function rutaYHorario(id) {
  const [l, todasInicial] = await Promise.all([api('GET', '/lineas/' + id), api('GET', '/paradas')]);
  let todas = todasInicial;
  let sentido = 'IDA', mapaRuta = null;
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
      <h3 style="margin:14px 0 4px">Agregar paradas a la ruta de ${sentido === 'IDA' ? 'ida' : 'vuelta'}</h3>
      <p class="meta" style="margin:0 0 6px"><b>Toca un lugar vacío del mapa</b> para crear una parada nueva ahí (nombre y zona) y se agrega al final de la ruta. Si tocas una parada naranja que ya existe, puedes agregarla también. Repite hasta completar el recorrido.</p>
      <div id="mapaRuta" class="mapa-pick" style="height:300px"></div>
      <form id="addp" class="row" style="margin-top:10px"><div class="field" style="flex:3"><label>…o elige una existente de la lista</label><select name="parada_id" required><option value="">Selecciona…</option>
        ${todas.filter((p) => !ps.some((q) => q.parada_id === p.id)).map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`).join('')}</select></div>
        <div class="field"><label>Posición <small>(vacío = al final)</small></label><input name="orden" type="number" min="1" placeholder="Al final"></div><button>Agregar</button></form>
      <div class="out" id="out1"></div>
      <h2>Horario semanal</h2><form id="horf"><table><thead><tr><th>Día</th><th>Inicio</th><th>Fin</th><th>Cada (min)</th></tr></thead><tbody>
      ${[1, 2, 3, 4, 5, 6, 7].map((n) => `<tr><td>${DIAS[n]}</td><td><input type="time" name="i${n}" value="${esc(hs[n]?.hora_inicio || '06:00')}"></td><td><input type="time" name="f${n}" value="${esc(hs[n]?.hora_fin || '21:00')}"></td><td><input type="number" min="1" name="q${n}" value="${esc(hs[n]?.frecuencia_min || 15)}"></td></tr>`).join('')}
      </tbody></table><div id="out2"></div><p><button>Guardar horario</button></p></form>`;
    $$('.tabs button', d).forEach((b) => b.addEventListener('click', () => { sentido = b.dataset.s; pintar(); }));
    $$('[data-q]', d).forEach((b) => b.addEventListener('click', async () => {
      try { await api('DELETE', '/ruta-paradas/' + b.dataset.q); pintar(); } catch (e) { $('#out1', d).innerHTML = msg(e.message); }
    }));
    if (mapaRuta) { mapaRuta.remove(); mapaRuta = null; }
    if (typeof L !== 'undefined' && $('#mapaRuta', d)) {
      const enRuta = new Set(ps.map((p) => p.parada_id));
      mapaRuta = L.map($('#mapaRuta', d)).setView([-17.7833, -63.1821], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(mapaRuta);
      const puntos = [];
      todas.forEach((p) => {
        const ya = enRuta.has(p.id), pos = ps.find((q) => q.parada_id === p.id);
        const m = ya
          ? L.marker([p.latitud, p.longitud], { icon: L.divIcon({ className: '', html: `<span class="pin-n">${pos.orden}</span>`, iconSize: [26, 26] }) })
          : L.circleMarker([p.latitud, p.longitud], { radius: 8, color: '#0a4a3c', fillColor: '#f39c12', fillOpacity: .95, weight: 2 });
        m.addTo(mapaRuta).bindPopup(`<b>${esc(p.nombre)}</b><br>${esc(p.zona)}<br>${ya ? 'Ya está en la ruta (n.º ' + pos.orden + ')' : `<button type="button" class="sm" data-add="${p.id}">Agregar al final</button>`}`);
        if (ya) puntos[pos.orden] = [p.latitud, p.longitud];
      });
      const trazo = puntos.filter(Boolean);
      if (trazo.length > 1) L.polyline(trazo, { color: '#1d9a5b', weight: 4, dashArray: '6 6' }).addTo(mapaRuta);
      if (trazo.length) mapaRuta.fitBounds(trazo, { padding: [30, 30], maxZoom: 15 });
      mapaRuta.on('popupopen', (e) => { const bt = e.popup.getElement().querySelector('[data-add]'); if (bt) bt.addEventListener('click', async () => {
        try { await api('POST', `/lineas/${id}/paradas`, { parada_id: bt.dataset.add, sentido }); pintar(); } catch (er) { $('#out1', d).innerHTML = msg(er.message); } }); });
      // Tocar un lugar vacío del mapa crea una parada NUEVA ahí y la agrega al final de esta ruta.
      mapaRuta.on('click', (e) => {
        const { lat, lng } = e.latlng;
        L.popup({ minWidth: 220 }).setLatLng(e.latlng).setContent(`<form class="nueva-p"><b>Nueva parada aquí</b>
          <input name="nombre" placeholder="Nombre (ej.: Av. Banzer y 4.º anillo)" required style="width:100%;margin:6px 0">
          <input name="zona" placeholder="Zona (ej.: Norte)" required style="width:100%;margin-bottom:6px">
          <div class="meta" style="margin-bottom:6px">${lat.toFixed(5)}, ${lng.toFixed(5)}</div>
          <button class="sm">Crear y agregar a la ruta</button><div class="np-out"></div></form>`).openOn(mapaRuta);
        const fm = document.querySelector('.leaflet-popup form.nueva-p');
        fm.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const v = formData(fm);
          try {
            const p = await api('POST', '/paradas', { nombre: v.nombre, zona: v.zona, latitud: lat, longitud: lng, tipo: 'REFERENCIAL' });
            await api('POST', `/lineas/${id}/paradas`, { parada_id: p.id, sentido });
            todas = await api('GET', '/paradas');
            pintar();
          } catch (er) { fm.querySelector('.np-out').innerHTML = msg(er.message); }
        });
        fm.querySelector('input').focus();
      });
      setTimeout(() => mapaRuta && mapaRuta.invalidateSize(), 150);
    }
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
      <td class="actions"><button class="sec sm" data-e="${p.id}">${ICO.editar}Editar</button><button class="danger sm" data-x="${p.id}">${ICO.borrar}Eliminar</button></td></tr>`;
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

  app.innerHTML = `<div class="row pagehead"><div><h1>Paradas</h1><p class="sub">Cada línea con las paradas de su recorrido, en orden. Una parada puede ser compartida por varias líneas.</p></div><button id="nueva">${ICO.mas}Nueva parada</button></div>
    <div class="tabs"><button data-v="linea" class="${vistaParadas === 'linea' ? 'on' : ''}">Por línea</button><button data-v="todas" class="${vistaParadas === 'todas' ? 'on' : ''}">Todas (${ps.length})</button></div>
    ${vistaParadas === 'linea' ? `${grupos}
      ${sinLinea.length ? `<div class="card"><strong>Paradas sin línea asignada (${sinLinea.length})</strong><p class="meta">Existen en el sistema pero ninguna ruta las usa todavía.</p>
        <table class="resp">${cab}<tbody>${sinLinea.map((p) => filaParada(p)).join('')}</tbody></table></div>` : ''}`
    : `<table class="resp"><thead><tr><th>Parada</th><th>Zona</th><th>Líneas que pasan</th><th>Tipo</th><th>Coordenadas</th><th></th></tr></thead><tbody>
      ${ps.map((p) => `<tr><td><strong>${esc(p.nombre)}</strong></td><td>${esc(p.zona)}</td><td>${p.lineas.length ? p.lineas.map((l) => `<span class="pill ${l.estado === 'ACTIVA' ? 'ok' : 'warn'}" title="${esc(l.nombre)}">Línea ${esc(l.numero)}</span>`).join(' ') : '<span class="meta">Sin líneas asignadas</span>'}</td><td>${esc(p.tipo)}</td><td class="meta">${p.latitud}, ${p.longitud}</td>
        <td class="actions"><button class="sec sm" data-e="${p.id}">${ICO.editar}Editar</button><button class="danger sm" data-x="${p.id}">${ICO.borrar}Eliminar</button></td></tr>`).join('')}</tbody></table>`}`;
  $('#nueva').addEventListener('click', () => formParada());
  $$('.tabs [data-v]').forEach((b) => b.addEventListener('click', () => { vistaParadas = b.dataset.v; paradas(); }));
  $$('[data-e]').forEach((b) => b.addEventListener('click', () => formParada(ps.find((p) => p.id == b.dataset.e))));
  $$('[data-x]').forEach((b) => b.addEventListener('click', () => confirmar('¿Eliminar esta parada?') && accion(() => api('DELETE', '/paradas/' + b.dataset.x))));
}function formParada(p) {
  const d = modal(`<form><h2 style="margin-top:0">${p ? 'Editar' : 'Nueva'} parada</h2><div class="row">
    <div class="field" style="flex:2"><label>Nombre *</label><input name="nombre" value="${esc(p?.nombre)}" required></div>
    <div class="field"><label>Zona *</label><input name="zona" value="${esc(p?.zona)}" required></div></div>
    <div class="field" style="margin-top:10px"><label>Ubicación en el mapa <small>(toca el mapa o arrastra el marcador; se llenan latitud y longitud)</small></label><div id="mapaParada" class="mapa-pick"></div><div class="meta" id="pickInfo"></div></div>
    <div class="row" style="margin-top:10px"><div class="field"><label>Latitud *</label><input name="latitud" type="number" step="any" value="${esc(p?.latitud)}" required></div>
    <div class="field"><label>Longitud *</label><input name="longitud" type="number" step="any" value="${esc(p?.longitud)}" required></div>
    <div class="field"><label>Tipo</label><select name="tipo">${['REFERENCIAL', 'OFICIAL'].map((t) => `<option ${p?.tipo === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
    <div class="out"></div><div class="actions" style="margin-top:12px"><button>Guardar</button><button type="button" class="sec" data-cerrar>Cancelar</button></div></form>`);
  enviar(d, (v) => p ? api('PUT', '/paradas/' + p.id, v) : api('POST', '/paradas', v));
  selectorMapa(d, p);
}

/** Mapa pequeño del formulario: un toque o arrastre del marcador fija latitud y longitud de la parada. */
function selectorMapa(d, p) {
  const lat = d.querySelector('[name=latitud]'), lng = d.querySelector('[name=longitud]'), info = d.querySelector('#pickInfo');
  if (typeof L === 'undefined') { info.textContent = 'Mapa no disponible sin conexión: escribe las coordenadas a mano.'; return; }
  const inicio = p ? [Number(p.latitud), Number(p.longitud)] : [-17.7833, -63.1821];
  const mapa = L.map(d.querySelector('#mapaParada'), { zoomControl: true }).setView(inicio, p ? 16 : 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(mapa);
  api('GET', '/paradas').then((ps) => ps.filter((q) => !p || q.id !== p.id).forEach((q) =>
    L.circleMarker([q.latitud, q.longitud], { radius: 5, color: '#0a4a3c', fillColor: '#9bb8ae', fillOpacity: .9, weight: 1 }).addTo(mapa).bindTooltip(q.nombre))).catch(() => {});
  let marca = null;
  const fijar = (ll, centrar) => {
    if (!marca) {
      marca = L.marker(ll, { draggable: true }).addTo(mapa);
      marca.on('dragend', () => fijar(marca.getLatLng()));
    } else marca.setLatLng(ll);
    lat.value = ll.lat.toFixed(6); lng.value = ll.lng.toFixed(6);
    info.textContent = `Seleccionado: ${lat.value}, ${lng.value}`;
    if (centrar) mapa.setView(ll, 16);
  };
  if (p) fijar(L.latLng(inicio));
  mapa.on('click', (e) => fijar(e.latlng));
  const desdeCampos = () => { const a = parseFloat(lat.value), b = parseFloat(lng.value); if (!isNaN(a) && !isNaN(b)) fijar(L.latLng(a, b), true); };
  lat.addEventListener('change', desdeCampos); lng.addEventListener('change', desdeCampos);
  setTimeout(() => mapa.invalidateSize(), 150);     // el diálogo recién se abre: recalcula el tamaño
}

/* ---------- CU09: tarifas ---------- */
async function tarifas() {
  const ts = await api('GET', '/tarifas');
  app.innerHTML = `<div class="row pagehead"><div><h1>Tarifas</h1><p class="sub">Cada cambio se guarda con usuario, fecha, valor anterior y nuevo.</p></div><button id="nuevaCat">${ICO.mas}Nueva categoría y tarifa</button></div>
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
let filtroMicros = { linea: '', estado: '', texto: '' };   // se conserva al guardar o recargar
async function micros() {
  const [ms, ls] = await Promise.all([api('GET', '/micros'), api('GET', '/lineas')]);
  const opLineas = ls.map((l) => `<option value="${l.id}" ${filtroMicros.linea == l.id ? 'selected' : ''}>Línea ${esc(l.numero)} · ${esc(l.nombre)}</option>`).join('');
  app.innerHTML = `<div class="row pagehead"><div><h1>Micros</h1><p class="sub">Unidades del piloto con su placa, interno y capacidad máxima. Filtra por línea para ver solo sus micros.</p></div><button id="nuevo">${ICO.mas}Nuevo micro</button></div>
    <div class="card filtros">
      <div class="field"><label for="fLinea">Línea</label><select id="fLinea"><option value="">Todas las líneas</option><option value="0" ${filtroMicros.linea === '0' ? 'selected' : ''}>Sin línea asignada</option>${opLineas}</select></div>
      <div class="field"><label for="fEstado">Estado</label><select id="fEstado"><option value="">Todos</option>${['ACTIVO', 'INACTIVO', 'MANTENIMIENTO'].map((e) => `<option ${filtroMicros.estado === e ? 'selected' : ''}>${e}</option>`).join('')}</select></div>
      <div class="field"><label for="fTexto">Buscar placa o interno</label><input id="fTexto" type="search" placeholder="Ej.: 1234 o 27" value="${esc(filtroMicros.texto)}"></div>
      <button type="button" class="sec" id="fLimpiar">Limpiar filtros</button>
    </div>
    <table class="resp"><thead><tr><th>Placa</th><th>Interno</th><th>Capacidad</th><th>Estado</th><th>Línea</th></tr></thead><tbody id="cuerpoMicros"></tbody></table>
    <div class="tabla-pie" id="pieMicros"></div>`;
  const pintar = () => {
    const { linea, estado, texto } = filtroMicros;
    const t = texto.trim().toLowerCase();
    const lista = ms.filter((m) => (linea === '' || (linea === '0' ? !m.linea_id : String(m.linea_id) === linea))
      && (!estado || m.estado === estado)
      && (!t || m.placa.toLowerCase().includes(t) || String(m.interno || '').toLowerCase().includes(t)));
    $('#cuerpoMicros').innerHTML = lista.map((m) => `<tr><td><strong>${esc(m.placa)}</strong></td><td>${esc(m.interno || '—')}</td><td>${m.capacidad_maxima} pasajeros</td>
      <td><span class="pill ${m.estado === 'ACTIVO' ? 'ok' : m.estado === 'MANTENIMIENTO' ? 'warn' : ''}">${esc(m.estado)}</span></td><td>${m.linea_numero ? `<span class="badge sm">${esc(m.linea_numero)}</span>` : '—'}</td></tr>`).join('')
      || '<tr><td colspan="5" class="empty">Ningún micro coincide con el filtro.</td></tr>';
    $('#pieMicros').innerHTML = `<span class="ic-i">i</span>Mostrando ${lista.length} de ${ms.length} micro(s)`;
  };
  $('#fLinea').addEventListener('change', (e) => { filtroMicros.linea = e.target.value; pintar(); });
  $('#fEstado').addEventListener('change', (e) => { filtroMicros.estado = e.target.value; pintar(); });
  $('#fTexto').addEventListener('input', (e) => { filtroMicros.texto = e.target.value; pintar(); });
  $('#fLimpiar').addEventListener('click', () => { filtroMicros = { linea: '', estado: '', texto: '' }; micros(); });
  pintar();  $('#nuevo').addEventListener('click', () => {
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
