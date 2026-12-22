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

const usuarioDeToken = (token) => sesiones.get(token) || null;
const logout = (token) => sesiones.delete(token);

module.exports = { login, logout, usuarioDeToken };
