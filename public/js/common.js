// Utilidades compartidas por la app pública y el panel.

/* Fondo: bandera verde-blanco-verde que flamea (franja blanca con bordes ondulados animados).
   Se pausa si el usuario pidió "reducir movimiento". */
(function fondoBandera() {
  document.body.insertAdjacentHTML('afterbegin', `
    <div class="bandera" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="1440" height="900" fill="#0f5c4d"/>
        <path fill="#f6faf8" d="M0,300 C240,260 480,340 720,300 S1200,260 1440,300 L1440,610 C1200,650 960,570 720,610 S240,650 0,610 Z">
          <animate attributeName="d" dur="8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"
            values="M0,300 C240,260 480,340 720,300 S1200,260 1440,300 L1440,610 C1200,650 960,570 720,610 S240,650 0,610 Z;M0,300 C240,340 480,260 720,300 S1200,340 1440,300 L1440,610 C1200,570 960,650 720,610 S240,570 0,610 Z;M0,300 C240,260 480,340 720,300 S1200,260 1440,300 L1440,610 C1200,650 960,570 720,610 S240,650 0,610 Z"/>
        </path>
      </svg>
    </div>`);
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const svg = document.querySelector('.bandera svg');
    if (svg && svg.pauseAnimations) svg.pauseAnimations();
  }
})();

/* Íconos SVG en línea */
const ICON = {
  search: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  arrow: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  clock: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  cash: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',
  gear: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  net: '<svg class="net" viewBox="0 0 220 70" fill="none"><path d="M10 14h40l24 22h38l22-20h60" stroke="#ffd68a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M110 36v22h36" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-linecap="round"/><circle cx="10" cy="14" r="5" fill="#0f5c4d" stroke="#fff" stroke-width="2"/><circle cx="110" cy="36" r="6" fill="#ffb347" stroke="#fff" stroke-width="2"/><circle cx="210" cy="16" r="6" fill="#ffb347" stroke="#fff" stroke-width="2"/><circle cx="146" cy="58" r="5" fill="#0f5c4d" stroke="#fff" stroke-width="2"/></svg>',
};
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
  mapa.fitBounds(pts, { padding: [30, 30], maxZoom: 15 });
  if (linea && pts.length > 1) {
    // Mientras se calcula, línea recta punteada; luego se reemplaza por el trazado por las calles.
    const provisoria = L.polyline(pts, { color: '#0f5c4d', weight: 3, dashArray: '6 8', opacity: .6 }).addTo(mapa);
    trazarPorCalles(pts).then((calle) => {
      if (!mapa._container || !mapa._container.isConnected) return;
      if (!calle) return; // sin conexión al servicio de rutas: se queda la línea recta
      mapa.removeLayer(provisoria);
      const trazo = L.polyline(calle, { color: '#0f5c4d', weight: 5, opacity: .9, lineJoin: 'round' }).addTo(mapa);
      mapa.fitBounds(trazo.getBounds(), { padding: [30, 30], maxZoom: 15 });
    });
  }
  return mapa;
}

/** Trazado real por calles con OSRM (servicio público, perfil auto). Devuelve [[lat,lng],...] o null. */
async function trazarPorCalles(pts) {
  const clave = 'ruta:' + pts.map((p) => p.join(',')).join('|');
  try {
    const guardado = sessionStorage.getItem(clave);
    if (guardado) return JSON.parse(guardado);
    const coords = pts.map((p) => `${p[1]},${p[0]}`).join(';');
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 8000);
    const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`, { signal: ctl.signal });
    clearTimeout(t);
    const j = await r.json();
    if (j.code !== 'Ok' || !j.routes || !j.routes[0]) return null;
    const linea = j.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
    try { sessionStorage.setItem(clave, JSON.stringify(linea)); } catch { /* cuota llena: se ignora */ }
    return linea;
  } catch { return null; }
}

/* Efecto de onda al presionar cualquier botón */
document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest('button, .btn');
  if (!b || b.disabled || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height);
  const s = document.createElement('span');
  s.className = 'ripple';
  s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  b.appendChild(s);
  setTimeout(() => s.remove(), 650);
});
