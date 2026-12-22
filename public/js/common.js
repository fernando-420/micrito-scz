// Utilidades compartidas por la app pública y el panel.
async function api(method, url, body) {
  const res = await fetch('/api' + url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch { /* sin cuerpo */ }
  if (!res.ok) {
    const err = new Error((data && data.error) || `Error ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// Escapa texto para insertarlo en HTML (evita XSS)
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bs = (n) => 'Bs ' + Number(n).toFixed(2).replace('.', ',');
const DIAS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const msg = (texto, tipo = 'err') => `<div class="msg ${tipo}" role="alert">${esc(texto)}</div>`;
const pillEstado = (e) => {
  const c = { ACTIVA: 'ok', VERIFICADO: 'ok', RESUELTA: 'ok', PENDIENTE: 'warn', INACTIVA: 'bad', RECHAZADO: 'bad' }[e] || '';
  return `<span class="pill ${c}">${esc(e)}</span>`;
};
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const formData = (form) => Object.fromEntries(new FormData(form).entries());

/** Etiqueta cada celda con su encabezado para que las tablas se vean como tarjetas en el teléfono. */
function marcarTablas() {
  document.querySelectorAll('table').forEach((t) => {
    t.classList.add('resp');
    const heads = [...t.querySelectorAll('thead th')].map((h) => h.textContent.trim());
    t.querySelectorAll('tbody tr').forEach((tr) => [...tr.children].forEach((td, i) => {
      if (td.tagName === 'TD' && td.dataset.label === undefined) td.dataset.label = td.colSpan > 1 ? '' : (heads[i] || '');
    }));
  });
}
new MutationObserver(marcarTablas).observe(document.documentElement, { childList: true, subtree: true });

/** Dibuja un mapa Leaflet con paradas numeradas y la línea del recorrido. */
function dibujarMapa(el, paradas, { linea = true } = {}) {
  if (!window.L) { el.innerHTML = '<div class="empty">No se pudo cargar el mapa (sin conexión a internet).</div>'; return null; }
  const mapa = L.map(el);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(mapa);
  if (!paradas.length) { mapa.setView([-17.7834, -63.1821], 12); return mapa; }
  const pts = paradas.map((p) => [p.latitud, p.longitud]);
  paradas.forEach((p, i) => {
    L.marker([p.latitud, p.longitud]).addTo(mapa)
      .bindPopup(`<b>${linea ? i + 1 + '. ' : ''}${esc(p.nombre)}</b><br>${esc(p.zona)} · ${esc(p.tipo || '')}`);
  });
  if (linea && pts.length > 1) L.polyline(pts, { color: '#0f5c4d', weight: 4 }).addTo(mapa);
  mapa.fitBounds(pts, { padding: [30, 30], maxZoom: 15 });
  return mapa;
}
