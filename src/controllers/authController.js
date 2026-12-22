const auth = require('../services/authService');

exports.login = async (req, res) => {
  const { token, user } = await auth.login(req.body.email, req.body.password);
  res.setHeader('Set-Cookie', `sid=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`);
  res.json({ usuario: user });
};
exports.logout = async (req, res) => {
  if (req.token) auth.logout(req.token);
  res.setHeader('Set-Cookie', 'sid=; HttpOnly; Path=/; Max-Age=0');
  res.json({ ok: true });
};
exports.me = async (req, res) => res.json({ usuario: req.usuario });
exports.config = async (_req, res) => res.json({ googleClientId: auth.googleClientId() || null });
exports.google = async (req, res) => {
  const { token, user } = await auth.loginGoogle(req.body.credential);
  res.setHeader('Set-Cookie', `sid=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`);
  res.json({ usuario: user });
};
