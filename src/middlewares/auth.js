const auth = require('../services/authService');
const { AppError } = require('../utils/errors');

function leerCookie(req, nombre) {
  const raw = req.headers.cookie || '';
  for (const parte of raw.split(';')) {
    const [k, ...v] = parte.trim().split('=');
    if (k === nombre) return decodeURIComponent(v.join('='));
  }
  return null;
}

/** Adjunta req.usuario si hay sesión válida (no bloquea). */
function cargarSesion(req, _res, next) {
  req.token = leerCookie(req, 'sid');
  req.usuario = req.token ? auth.usuarioDeToken(req.token) : null;
  next();
}

/** RN-07 / RNF09-RNF10: exige sesión y uno de los roles indicados (matriz de actores y permisos). */
const requiereRol = (...roles) => (req, _res, next) => {
  if (!req.usuario) return next(new AppError('Debe iniciar sesión', 401));
  if (!roles.includes(req.usuario.rol)) return next(new AppError('No tiene permiso para esta operación', 403));
  next();
};

module.exports = { cargarSesion, requiereRol };
