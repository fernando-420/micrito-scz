function manejarErrores(err, _req, res, _next) {
  if (err.status) return res.status(err.status).json({ error: err.message });
  if (err instanceof SyntaxError) return res.status(400).json({ error: 'JSON inválido' });
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
}
module.exports = { manejarErrores };
