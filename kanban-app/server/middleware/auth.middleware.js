// server/middleware/auth.middleware.js
const { verifyToken } = require('../utils/jwt.utils');

const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Не авторизован. Токен отсутствует.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyToken(token);
    req.user = decoded; // { id, email }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Токен недействителен или истёк.' });
  }
};

module.exports = { protect };