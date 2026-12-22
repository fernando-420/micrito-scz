const auth = require('../services/authService');

exports.login = (req, res) => {
  const { token, user } = auth.login(req.body.email, req.body.password);
  res.setHeader('Set-Cookie', `sid=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`);
  res.json({ usuario: user });
};
exports.logout = (req, res) => {
  if (req.token) auth.logout(req.token);
  res.setHeader('Set-Cookie', 'sid=; HttpOnly; Path=/; Max-Age=0');
  res.json({ ok: true });
};
exports.me = (req, res) => res.json({ usuario: req.usuario });
