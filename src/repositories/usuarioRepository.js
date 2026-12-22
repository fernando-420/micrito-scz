const { q } = require('../config/db');

module.exports = {
  porEmail: async (email) => (await q('SELECT * FROM usuario WHERE email = ? AND activo = 1', [email]))[0],
};
