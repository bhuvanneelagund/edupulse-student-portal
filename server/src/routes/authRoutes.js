const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { db } = require('../config/db');
const { requireAuth, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' },
});

function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must include at least one uppercase letter.';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must include at least one lowercase letter.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must include at least one number.';
  }
  return null;
}

function generateRollNumber() {
  const year = new Date().getFullYear();
  for (let i = 0; i < 10; i++) {
    const suffix = crypto.randomInt(1000, 9999);
    const candidate = `STU${year}${suffix}`;
    const exists = db.prepare('SELECT id FROM students WHERE roll_number = ?').get(candidate);
    if (!exists) return candidate;
  }
  return `STU${Date.now().toString().slice(-8)}`;
}

// POST /api/auth/signup
router.post('/signup', authLimiter, (req, res) => {
  const { fullName, email, password, confirmPassword } = req.body || {};

  const cleanName = typeof fullName === 'string' ? fullName.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';
  const rawConfirm = typeof confirmPassword === 'string' ? confirmPassword : '';

  const errors = {};

  if (!cleanName || cleanName.length < 2 || cleanName.length > 100) {
    errors.fullName = 'Full name must be between 2 and 100 characters.';
  }

  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  const pwdError = validatePassword(rawPassword);
  if (pwdError) {
    errors.password = pwdError;
  }

  if (rawPassword !== rawConfirm) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (Object.keys(errors).length > 0) {
    const firstError = Object.values(errors)[0];
    return res.status(400).json({ error: firstError, errors });
  }

  const existingUser = db
    .prepare('SELECT id FROM users WHERE LOWER(email) = ?')
    .get(cleanEmail);

  if (existingUser) {
    return res.status(409).json({
      error: 'An account with this email already exists.',
      errors: { email: 'This email is already registered. Please sign in instead.' },
    });
  }

  const passwordHash = bcrypt.hashSync(rawPassword, 10);

  db.exec('BEGIN');
  try {
    let student = db
      .prepare('SELECT id FROM students WHERE LOWER(email) = ?')
      .get(cleanEmail);

    let studentId;
    if (student) {
      studentId = student.id;
    } else {
      const rollNumber = generateRollNumber();
      const studentInsert = db
        .prepare(`
          INSERT INTO students (name, roll_number, email, phone, department, semester, status, address)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .run(
          cleanName,
          rollNumber,
          cleanEmail,
          'Not provided',
          'Computer Science',
          1,
          'Enrolled',
          'Not provided'
        );
      studentId = Number(studentInsert.lastInsertRowid);
    }

    db.prepare(`
      INSERT INTO users (full_name, email, password_hash, role, student_id)
      VALUES (?, ?, ?, 'student', ?)
    `).run(cleanName, cleanEmail, passwordHash, studentId);

    db.exec('COMMIT');

    return res.status(201).json({
      message: 'Account created successfully! Please sign in with your email and password.',
    });
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('Signup error:', err);
    return res.status(500).json({ error: 'Could not create account. Please try again.' });
  }
});

// POST /api/auth/login
router.post('/login', authLimiter, (req, res) => {
  const { email, identifier, password } = req.body || {};
  const loginEmail =
    typeof email === 'string'
      ? email.trim().toLowerCase()
      : typeof identifier === 'string'
      ? identifier.trim().toLowerCase()
      : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!loginEmail || !rawPassword) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = db
    .prepare('SELECT id, full_name, email, password_hash, role, student_id FROM users WHERE LOWER(email) = ?')
    .get(loginEmail);

  if (!user || !bcrypt.compareSync(rawPassword, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();

  db.prepare(`
    INSERT INTO sessions (id, user_id, expires_at)
    VALUES (?, ?, ?)
  `).run(sessionId, user.id, expiresAt);

  const token = jwt.sign(
    {
      sid: sessionId,
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      student_id: user.student_id,
    },
    JWT_SECRET,
    { expiresIn: '12h' }
  );

  return res.json({
    token,
    user: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      student_id: user.student_id,
    },
  });
});

// POST /api/auth/logout
router.post('/logout', requireAuth, (req, res) => {
  db.prepare('DELETE FROM sessions WHERE id = ?').run(req.user.sid);
  return res.json({ message: 'Signed out successfully.' });
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  return res.json({
    user: {
      id: req.user.id,
      full_name: req.user.full_name,
      email: req.user.email,
      role: req.user.role,
      student_id: req.user.student_id,
    },
  });
});

module.exports = router;
