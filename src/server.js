const path = require('node:path');
const express = require('express');
const { cargarSesion } = require('./middlewares/auth');
const { manejarErrores } = require('./middlewares/error');
const routes = require('./routes');

function crearApp() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));
  app.use(cargarSesion);
  app.use('/api', routes);
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
  // no-cache: el navegador revalida siempre (ETag), así nunca queda una versión vieja de la interfaz
  app.use(express.static(path.join(__dirname, '..', 'public'), { setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache') }));
  app.use(manejarErrores);
  return app;
}

if (require.main === module) {
  const port = process.env.PORT || 3000;
  crearApp().listen(port, () => console.log(`Micrito SCZ en http://localhost:${port}`));
}

module.exports = { crearApp };
