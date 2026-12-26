const jwt = require('jsonwebtoken');
const { db } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'student_portal_dev_secret_key';

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Invalid authentication token.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded.sid) {
      return res.status(401).json({ error: 'Invalid session. Please sign in again.' });
    }

    const sessionRow = db
      .prepare(`
        SELECT s.id AS sid, s.expires_at, u.id, u.full_name, u.email, u.role, u.student_id
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.id = ? AND datetime(s.expires_at) > datetime('now')
      `)
      .get(decoded.sid);

    if (!sessionRow) {
      return res.status(401).json({ error: 'Session expired or logged out. Please sign in again.' });
    }

    req.user = sessionRow;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Session expired or invalid token. Please sign in again.' });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden. Administrator privileges required.' });
  }
  return next();
}

module.exports = { requireAuth, requireAdmin, JWT_SECRET };
