// Crea la base de datos: esquema + usuarios de demostración + datos de prueba.
const fs = require('node:fs');
const path = require('node:path');
const { db, DB_PATH } = require('../src/config/db');
const { hashPassword } = require('../src/utils/security');

const dir = path.join(__dirname, '..', 'database');
// Se desactivan las FK solo mientras se recrea el esquema (por si existe una base anterior)
db.exec('PRAGMA foreign_keys = OFF;');
for (const { name } of db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all()) {
  db.exec(`DROP TABLE IF EXISTS "${name}"`);
}
db.exec(fs.readFileSync(path.join(dir, 'schema.sql'), 'utf8'));
db.exec('PRAGMA foreign_keys = ON;');

const adminEmail = process.env.ADMIN_EMAIL || 'admin@micrito.local';
const adminPass = process.env.ADMIN_PASSWORD || 'admin123';
const revisorEmail = process.env.REVISOR_EMAIL || 'revisor@micrito.local';
const revisorPass = process.env.REVISOR_PASSWORD || 'revisor123';

const ins = db.prepare('INSERT INTO usuario (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)');
ins.run('Administrador autorizado', adminEmail, hashPassword(adminPass), 'ADMIN');      // id 1
ins.run('Revisor de reportes', revisorEmail, hashPassword(revisorPass), 'REVISOR');     // id 2

db.exec(fs.readFileSync(path.join(dir, 'seed.sql'), 'utf8'));

console.log(`Base de datos creada en ${DB_PATH}`);
console.log(`Administrador: ${adminEmail} / ${adminPass}`);
console.log(`Revisor:       ${revisorEmail} / ${revisorPass}`);
