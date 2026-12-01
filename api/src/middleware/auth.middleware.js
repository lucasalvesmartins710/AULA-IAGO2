const jwt = require('jsonwebtoken');

module.exports = function autenticar(req, res, next) {
  const auth = req.get('Authorization') || '';
  const token = /^Bearer\s+(\S+)$/i.exec(auth)?.[1];
  if (!token) return res.status(401).json({ erro: 'Token não fornecido' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (!Number.isInteger(decoded.id) || decoded.id < 1) {
      return res.status(401).json({ erro: 'Token inválido ou expirado' });
    }
    req.empresa = decoded;
    next();
  } catch {
    return res.status(401).json({ erro: 'Token inválido ou expirado' });
  }
};
