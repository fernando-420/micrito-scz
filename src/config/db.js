// Conexión a MySQL (pool). Única capa que conoce el driver; el resto usa q() y transaction().
const { AsyncLocalStorage } = require('node:async_hooks');
const mysql = require('mysql2/promise');

const CONFIG = {
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || 'micrito',
  password: process.env.MYSQL_PASSWORD || 'micrito123',
  database: process.env.MYSQL_DATABASE || 'micrito_scz',
};

const pool = mysql.createPool({
  ...CONFIG,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,      // fechas como texto 'AAAA-MM-DD HH:MM:SS'
  decimalNumbers: true,   // DECIMAL como número
  charset: 'utf8mb4',
});

const contexto = new AsyncLocalStorage(); // conexión de la transacción en curso

/** Ejecuta SQL parametrizado. SELECT -> filas; INSERT/UPDATE/DELETE -> { insertId, affectedRows }. */
async function q(sql, params = []) {
  const conn = contexto.getStore() || pool;
  const [res] = await conn.query(sql, params);
  return res;
}

/** Ejecuta fn dentro de una transacción; revierte si lanza error. */
async function transaction(fn) {
  if (contexto.getStore()) return fn(); // ya hay una transacción abierta
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await contexto.run(conn, fn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

const cerrar = () => pool.end();

module.exports = { q, transaction, cerrar, CONFIG };
