const VALID_STATUSES = ['Enrolled', 'Inactive', 'Graduated'];
const VALID_GRADES = ['A+', 'A', 'B+', 'B', 'C', 'D', 'F'];

function computeGrade(marks) {
  if (marks >= 90) return 'A+';
  if (marks >= 80) return 'A';
  if (marks >= 70) return 'B+';
  if (marks >= 60) return 'B';
  if (marks >= 50) return 'C';
  if (marks >= 40) return 'D';
  return 'F';
}

function validateStudentInput(body) {
  const errors = {};

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const roll_number = typeof body.roll_number === 'string' ? body.roll_number.trim().toUpperCase() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const department = typeof body.department === 'string' ? body.department.trim() : '';
  const address = typeof body.address === 'string' ? body.address.trim() : '';
  const semester = Number(body.semester);
  const status = typeof body.status === 'string' && body.status.trim() ? body.status.trim() : 'Enrolled';

  const rawMarks = body.marks !== undefined && body.marks !== '' ? Number(body.marks) : 0;
  const marks = Number.isFinite(rawMarks) ? Math.round(rawMarks * 100) / 100 : NaN;
  const rawGrade = typeof body.grade === 'string' ? body.grade.trim().toUpperCase() : '';
  const grade = rawGrade || (Number.isFinite(marks) ? computeGrade(marks) : 'F');

  if (!name || name.length < 2 || name.length > 100) {
    errors.name = 'Full name must be between 2 and 100 characters.';
  }

  if (!roll_number || !/^[A-Z0-9-]{3,24}$/.test(roll_number)) {
    errors.roll_number = 'Roll number must be 3–24 alphanumeric characters (hyphens allowed).';
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!phone || !/^[+\d\s()-]{7,20}$/.test(phone)) {
    errors.phone = 'Please provide a valid phone number (7–20 digits/symbols).';
  }

  if (!department || department.length < 2 || department.length > 80) {
    errors.department = 'Department is required.';
  }

  if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
    errors.semester = 'Semester must be an integer between 1 and 8.';
  }

  if (!VALID_STATUSES.includes(status)) {
    errors.status = `Status must be one of: ${VALID_STATUSES.join(', ')}.`;
  }

  if (!address || address.length < 5 || address.length > 300) {
    errors.address = 'Address must be between 5 and 300 characters.';
  }

  if (!Number.isFinite(marks) || marks < 0 || marks > 100) {
    errors.marks = 'Marks must be a number between 0 and 100.';
  }

  if (!VALID_GRADES.includes(grade)) {
    errors.grade = `Grade must be one of: ${VALID_GRADES.join(', ')}.`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      name,
      roll_number,
      email,
      phone,
      department,
      semester,
      status,
      address,
      marks: Number.isFinite(marks) ? marks : 0,
      grade,
    },
  };
}

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  let str = String(value);
  // Mitigate CSV formula injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

module.exports = {
  validateStudentInput,
  escapeCsvCell,
  computeGrade,
  VALID_STATUSES,
  VALID_GRADES,
};
