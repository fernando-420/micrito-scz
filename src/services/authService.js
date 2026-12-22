const crypto = require('node:crypto');
const usuarios = require('../repositories/usuarioRepository');
const { verifyPassword } = require('../utils/security');
const { AppError } = require('../utils/errors');

const sesiones = new Map(); // token -> { id, nombre, email, rol }

async function login(email, password) {
  const u = await usuarios.porEmail(String(email || '').trim().toLowerCase());
  if (!u || !verifyPassword(String(password || ''), u.password_hash)) {
    throw new AppError('Credenciales inválidas', 401);
  }
  const token = crypto.randomBytes(24).toString('hex');
  const user = { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol };
  sesiones.set(token, user);
  return { token, user };
}

/** Inicio de sesión con Google: solo cuentas ya registradas como personal (admin/revisor). Requiere GOOGLE_CLIENT_ID. */
const googleClientId = () => process.env.GOOGLE_CLIENT_ID || '';

async function loginGoogle(credential) {
  const clientId = googleClientId();
  if (!clientId) throw new AppError('El inicio de sesión con Google no está configurado en este servidor', 501);
  if (!credential || typeof credential !== 'string') throw new AppError('Falta la credencial de Google', 400);
  let info;
  try {
    const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential));
    if (!r.ok) throw new Error('rechazado');
    info = await r.json();
  } catch { throw new AppError('No se pudo validar la cuenta de Google', 401); }
  if (info.aud !== clientId || String(info.email_verified) !== 'true' || !info.email) throw new AppError('Credencial de Google inválida', 401);
  const u = await usuarios.porEmail(String(info.email).toLowerCase());
  if (!u) throw new AppError('Esa cuenta de Google no está autorizada para usar el panel', 403);
  const token = crypto.randomBytes(24).toString('hex');
  const user = { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol };
  sesiones.set(token, user);
  return { token, user };
}

const usuarioDeToken = (token) => sesiones.get(token) || null;
const logout = (token) => sesiones.delete(token);

module.exports = { login, loginGoogle, googleClientId, logout, usuarioDeToken };
