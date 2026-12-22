// Crea la base de datos: esquema + datos de ejemplo + usuario administrador.
const fs = require('node:fs');
const path = require('node:path');
const { db, DB_PATH } = require('../src/config/db');
const { hashPassword } = require('../src/utils/security');

const dir = path.join(__dirname, '..', 'database');
db.exec(fs.readFileSync(path.join(dir, 'schema.sql'), 'utf8'));
db.exec(fs.readFileSync(path.join(dir, 'seed.sql'), 'utf8'));

const adminEmail = process.env.ADMIN_EMAIL || 'admin@micrito.local';
const adminPass = process.env.ADMIN_PASSWORD || 'admin123';
db.prepare('INSERT INTO usuario (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)')
  .run('Administrador', adminEmail, hashPassword(adminPass), 'ADMIN');

console.log(`Base de datos creada en ${DB_PATH}`);
console.log(`Admin de demostración: ${adminEmail} / ${adminPass}`);
