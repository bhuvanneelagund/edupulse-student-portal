const fs = require('fs');
const path = require('path');
const express = require('express');
const { db } = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { upload, uploadsDir } = require('../middleware/upload');
const { validateStudentInput, escapeCsvCell } = require('../utils/validation');

const router = express.Router();

// Protect all student routes with authentication
router.use(requireAuth);

function removeUploadedFile(photoUrl) {
  if (!photoUrl || !photoUrl.startsWith('/uploads/')) return;
  const filename = path.basename(photoUrl);
  const fullPath = path.join(uploadsDir, filename);
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, () => {});
  }
}

function buildFilterClause(query) {
  const conditions = [];
  const params = [];

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    const term = `%${query.search.trim()}%`;
    conditions.push('(name LIKE ? OR roll_number LIKE ? OR email LIKE ? OR phone LIKE ? OR grade LIKE ?)');
    params.push(term, term, term, term, term);
  }

  if (query.department && typeof query.department === 'string' && query.department !== 'ALL') {
    conditions.push('department = ?');
    params.push(query.department.trim());
  }

  if (query.semester && query.semester !== 'ALL') {
    const sem = Number(query.semester);
    if (Number.isInteger(sem) && sem >= 1 && sem <= 8) {
      conditions.push('semester = ?');
      params.push(sem);
    }
  }

  if (query.status && typeof query.status === 'string' && query.status !== 'ALL') {
    conditions.push('status = ?');
    params.push(query.status.trim());
  }

  if (query.grade && typeof query.grade === 'string' && query.grade !== 'ALL') {
    conditions.push('grade = ?');
    params.push(query.grade.trim().toUpperCase());
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereClause, params };
}

// GET /api/students/me - logged-in user's linked student profile
router.get('/me', (req, res) => {
  if (!req.user.student_id) {
    return res.status(404).json({ error: 'No student profile linked to this account.' });
  }
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.user.student_id);
  if (!student) {
    return res.status(404).json({ error: 'Student profile not found.' });
  }
  return res.json({ student });
});

// PUT /api/students/me - update logged-in user's own profile
router.put('/me', upload.single('photo'), (req, res) => {
  if (!req.user.student_id) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return res.status(404).json({ error: 'No student profile linked to this account.' });
  }

  const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(req.user.student_id);
  if (!existing) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return res.status(404).json({ error: 'Student profile not found.' });
  }

  const mergedBody = {
    name: req.body.name ?? existing.name,
    roll_number: existing.roll_number,
    email: existing.email,
    phone: req.body.phone ?? existing.phone,
    department: req.body.department ?? existing.department,
    semester: req.body.semester ?? existing.semester,
    status: req.body.status ?? existing.status,
    address: req.body.address ?? existing.address,
    marks: req.body.marks !== undefined ? req.body.marks : existing.marks,
    grade: req.body.grade !== undefined ? req.body.grade : existing.grade,
  };

  const { isValid, errors, data } = validateStudentInput(mergedBody);
  if (!isValid) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return res.status(400).json({ error: 'Validation failed.', errors });
  }

  let photoUrl = existing.photo_url;
  if (req.file) {
    removeUploadedFile(existing.photo_url);
    photoUrl = `/uploads/${req.file.filename}`;
  } else if (req.body.remove_photo === 'true') {
    removeUploadedFile(existing.photo_url);
    photoUrl = null;
  }

  db.prepare(`
    UPDATE students
    SET name = ?, phone = ?, department = ?, semester = ?, status = ?, address = ?, marks = ?, grade = ?, photo_url = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    data.name,
    data.phone,
    data.department,
    data.semester,
    data.status,
    data.address,
    data.marks,
    data.grade,
    photoUrl,
    existing.id
  );

  db.prepare('UPDATE users SET full_name = ? WHERE id = ?').run(data.name, req.user.id);

  const updated = db.prepare('SELECT * FROM students WHERE id = ?').get(existing.id);
  return res.json({
    message: 'Profile updated successfully.',
    student: updated,
  });
});

// GET /api/students/stats
router.get('/stats', (_req, res) => {
  const totalStudents = db.prepare('SELECT COUNT(*) AS count FROM students').get().count;
  const enrolledStudents = db
    .prepare("SELECT COUNT(*) AS count FROM students WHERE status = 'Enrolled'")
    .get().count;
  const totalDepartments = db
    .prepare('SELECT COUNT(DISTINCT department) AS count FROM students')
    .get().count;
  const avgRow = db
    .prepare('SELECT AVG(marks) AS avg_marks FROM students')
    .get();
  const averageMarks = avgRow?.avg_marks !== null && avgRow?.avg_marks !== undefined
    ? Math.round(avgRow.avg_marks * 10) / 10
    : 0;

  const departmentBreakdown = db
    .prepare(`
      SELECT department, COUNT(*) AS count,
        SUM(CASE WHEN status = 'Enrolled' THEN 1 ELSE 0 END) AS enrolled_count
      FROM students
      GROUP BY department
      ORDER BY count DESC, department ASC
    `)
    .all();

  const semesterBreakdown = db
    .prepare(`
      SELECT semester, COUNT(*) AS count
      FROM students
      GROUP BY semester
      ORDER BY semester ASC
    `)
    .all();

  const recentStudents = db
    .prepare(`
      SELECT id, name, roll_number, email, department, semester, status, marks, grade, photo_url, created_at
      FROM students
      ORDER BY created_at DESC, id DESC
      LIMIT 5
    `)
    .all();

  return res.json({
    totalStudents,
    enrolledStudents,
    totalDepartments,
    averageMarks,
    departmentBreakdown,
    semesterBreakdown,
    recentStudents,
  });
});

// GET /api/students/export
router.get('/export', (req, res) => {
  const { whereClause, params } = buildFilterClause(req.query);
  const rows = db
    .prepare(`
      SELECT id, name, roll_number, email, phone, department, semester, status, marks, grade, address, created_at
      FROM students
      ${whereClause}
      ORDER BY id ASC
    `)
    .all(...params);

  const headers = [
    'ID',
    'Name',
    'Roll Number',
    'Email',
    'Phone',
    'Department',
    'Semester',
    'Status',
    'Marks',
    'Grade',
    'Address',
    'Created At',
  ];

  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) =>
      [
        row.id,
        row.name,
        row.roll_number,
        row.email,
        row.phone,
        row.department,
        row.semester,
        row.status,
        row.marks,
        row.grade,
        row.address,
        row.created_at,
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];

  const csvContent = csvLines.join('\r\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="students-export.csv"');
  return res.send(csvContent);
});

// GET /api/students
router.get('/', (req, res) => {
  const { whereClause, params } = buildFilterClause(req.query);

  const ALLOWED_SORT_COLUMNS = {
    name: 'name',
    roll_number: 'roll_number',
    department: 'department',
    semester: 'semester',
    status: 'status',
    marks: 'marks',
    grade: 'grade',
    created_at: 'created_at',
  };

  const sortCol = ALLOWED_SORT_COLUMNS[req.query.sortBy] || 'created_at';
  const sortOrder = req.query.sortOrder === 'asc' ? 'ASC' : 'DESC';

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 8));
  const offset = (page - 1) * limit;

  const total = db
    .prepare(`SELECT COUNT(*) AS count FROM students ${whereClause}`)
    .get(...params).count;

  const students = db
    .prepare(`
      SELECT id, name, roll_number, email, phone, department, semester, status, marks, grade, address, photo_url, created_at, updated_at
      FROM students
      ${whereClause}
      ORDER BY ${sortCol} ${sortOrder}, id DESC
      LIMIT ? OFFSET ?
    `)
    .all(...params, limit, offset);

  const departments = db
    .prepare('SELECT DISTINCT department FROM students ORDER BY department ASC')
    .all()
    .map((d) => d.department);

  return res.json({
    students,
    departments,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

// GET /api/students/:id
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid student ID.' });
  }

  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(id);
  if (!student) {
    return res.status(404).json({ error: 'Student not found.' });
  }

  return res.json({ student });
});

// POST /api/students
router.post('/', upload.single('photo'), (req, res) => {
  const { isValid, errors, data } = validateStudentInput(req.body);
  if (!isValid) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return res.status(400).json({ error: 'Validation failed.', errors });
  }

  const existingRoll = db
    .prepare('SELECT id FROM students WHERE UPPER(roll_number) = ?')
    .get(data.roll_number);
  if (existingRoll) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return res.status(409).json({
      error: 'A student with this roll number already exists.',
      errors: { roll_number: 'Roll number is already registered.' },
    });
  }

  const existingEmail = db
    .prepare('SELECT id FROM students WHERE LOWER(email) = ?')
    .get(data.email);
  if (existingEmail) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return res.status(409).json({
      error: 'A student with this email already exists.',
      errors: { email: 'Email address is already registered.' },
    });
  }

  const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;

  const result = db
    .prepare(`
      INSERT INTO students (name, roll_number, email, phone, department, semester, status, address, marks, grade, photo_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      data.name,
      data.roll_number,
      data.email,
      data.phone,
      data.department,
      data.semester,
      data.status,
      data.address,
      data.marks,
      data.grade,
      photoUrl
    );

  const created = db.prepare('SELECT * FROM students WHERE id = ?').get(result.lastInsertRowid);
  return res.status(201).json({
    message: 'Student added successfully.',
    student: created,
  });
});

// PUT /api/students/:id
router.put('/:id', upload.single('photo'), (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return res.status(400).json({ error: 'Invalid student ID.' });
  }

  const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(id);
  if (!existing) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return res.status(404).json({ error: 'Student not found.' });
  }

  const { isValid, errors, data } = validateStudentInput(req.body);
  if (!isValid) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return res.status(400).json({ error: 'Validation failed.', errors });
  }

  const duplicateRoll = db
    .prepare('SELECT id FROM students WHERE UPPER(roll_number) = ? AND id != ?')
    .get(data.roll_number, id);
  if (duplicateRoll) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return res.status(409).json({
      error: 'Another student already uses this roll number.',
      errors: { roll_number: 'Roll number is already in use.' },
    });
  }

  const duplicateEmail = db
    .prepare('SELECT id FROM students WHERE LOWER(email) = ? AND id != ?')
    .get(data.email, id);
  if (duplicateEmail) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return res.status(409).json({
      error: 'Another student already uses this email.',
      errors: { email: 'Email address is already in use.' },
    });
  }

  let photoUrl = existing.photo_url;
  if (req.file) {
    removeUploadedFile(existing.photo_url);
    photoUrl = `/uploads/${req.file.filename}`;
  } else if (req.body.remove_photo === 'true') {
    removeUploadedFile(existing.photo_url);
    photoUrl = null;
  }

  db.prepare(`
    UPDATE students
    SET name = ?, roll_number = ?, email = ?, phone = ?, department = ?, semester = ?, status = ?, address = ?, marks = ?, grade = ?, photo_url = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    data.name,
    data.roll_number,
    data.email,
    data.phone,
    data.department,
    data.semester,
    data.status,
    data.address,
    data.marks,
    data.grade,
    photoUrl,
    id
  );

  const updated = db.prepare('SELECT * FROM students WHERE id = ?').get(id);
  return res.json({
    message: 'Student updated successfully.',
    student: updated,
  });
});

// DELETE /api/students/:id
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid student ID.' });
  }

  const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Student not found.' });
  }

  db.prepare('DELETE FROM students WHERE id = ?').run(id);
  removeUploadedFile(existing.photo_url);

  return res.json({ message: 'Student deleted successfully.' });
});

module.exports = router;
