// Crea las tablas en MySQL, los usuarios de demostración y los datos de prueba.
// Requiere haber ejecutado antes database/mysql-setup.sql como root (crea la BD y el usuario "micrito").
const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');
const { CONFIG } = require('../src/config/db');
const { hashPassword } = require('../src/utils/security');

async function inicializar({ silencioso = false } = {}) {
  const log = silencioso ? () => {} : console.log;
  const dir = path.join(__dirname, '..', 'database');
  const conn = await mysql.createConnection({ ...CONFIG, multipleStatements: true });
  try {
    await conn.query(fs.readFileSync(path.join(dir, 'schema.sql'), 'utf8'));

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@micrito.local';
    const adminPass = process.env.ADMIN_PASSWORD || 'admin123';
    const revisorEmail = process.env.REVISOR_EMAIL || 'revisor@micrito.local';
    const revisorPass = process.env.REVISOR_PASSWORD || 'revisor123';
    const ins = 'INSERT INTO usuario (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)';
    await conn.query(ins, ['Administrador autorizado', adminEmail, hashPassword(adminPass), 'ADMIN']);   // id 1
    await conn.query(ins, ['Revisor de reportes', revisorEmail, hashPassword(revisorPass), 'REVISOR']);  // id 2

    await conn.query(fs.readFileSync(path.join(dir, 'seed.sql'), 'utf8'));
    log(`Base de datos MySQL "${CONFIG.database}" creada en ${CONFIG.host}:${CONFIG.port}`);
    log(`Administrador: ${adminEmail} / ${adminPass}`);
    log(`Revisor:       ${revisorEmail} / ${revisorPass}`);
  } finally {
    await conn.end();
  }
}

module.exports = { inicializar };
if (require.main === module) inicializar().catch((e) => { console.error(e.message); process.exit(1); });
