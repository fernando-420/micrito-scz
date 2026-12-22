const { db } = require('../config/db');

module.exports = {
  porEmail: (email) => db.prepare('SELECT * FROM usuario WHERE email = ?').get(email),
};
