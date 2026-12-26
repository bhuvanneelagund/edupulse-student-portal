require('dotenv').config();
const bcrypt = require('bcryptjs');
const { db, initDb } = require('./config/db');
const { computeGrade } = require('./utils/validation');

const SAMPLE_STUDENTS = [
  {
    name: 'Aarav Sharma',
    roll_number: 'CS2024001',
    email: 'aarav.sharma@university.edu',
    phone: '+91 9876543210',
    department: 'Computer Science',
    semester: 4,
    status: 'Enrolled',
    address: '42 MG Road, Indiranagar, Bengaluru, Karnataka 560038',
    marks: 92,
  },
  {
    name: 'Priya Nair',
    roll_number: 'CS2024002',
    email: 'priya.nair@university.edu',
    phone: '+91 9876543211',
    department: 'Computer Science',
    semester: 6,
    status: 'Enrolled',
    address: '15 Marine Drive, Kochi, Kerala 682031',
    marks: 88,
  },
  {
    name: 'Rohan Verma',
    roll_number: 'IT2024003',
    email: 'rohan.verma@university.edu',
    phone: '+91 9876543212',
    department: 'Information Technology',
    semester: 4,
    status: 'Enrolled',
    address: '88 Park Street, Kolkata, West Bengal 700016',
    marks: 76,
  },
  {
    name: 'Ananya Iyer',
    roll_number: 'EC2024004',
    email: 'ananya.iyer@university.edu',
    phone: '+91 9876543213',
    department: 'Electronics & Communication',
    semester: 2,
    status: 'Enrolled',
    address: '21 Besant Nagar, Chennai, Tamil Nadu 600090',
    marks: 94,
  },
  {
    name: 'Vikram Patel',
    roll_number: 'ME2023005',
    email: 'vikram.patel@university.edu',
    phone: '+91 9876543214',
    department: 'Mechanical Engineering',
    semester: 8,
    status: 'Graduated',
    address: '104 CG Road, Navrangpura, Ahmedabad, Gujarat 380009',
    marks: 81,
  },
  {
    name: 'Sneha Kulkarni',
    roll_number: 'CS2024006',
    email: 'sneha.kulkarni@university.edu',
    phone: '+91 9876543215',
    department: 'Computer Science',
    semester: 2,
    status: 'Enrolled',
    address: '7 FC Road, Shivajinagar, Pune, Maharashtra 411004',
    marks: 85,
  },
  {
    name: 'Kabir Mehta',
    roll_number: 'EE2024007',
    email: 'kabir.mehta@university.edu',
    phone: '+91 9876543216',
    department: 'Electrical Engineering',
    semester: 5,
    status: 'Enrolled',
    address: '55 Connaught Place, New Delhi 110001',
    marks: 68,
  },
  {
    name: 'Diya Reddy',
    roll_number: 'IT2024008',
    email: 'diya.reddy@university.edu',
    phone: '+91 9876543217',
    department: 'Information Technology',
    semester: 6,
    status: 'Enrolled',
    address: '19 Jubilee Hills, Hyderabad, Telangana 500033',
    marks: 91,
  },
  {
    name: 'Aditya Joshi',
    roll_number: 'CE2024009',
    email: 'aditya.joshi@university.edu',
    phone: '+91 9876543218',
    department: 'Civil Engineering',
    semester: 3,
    status: 'Enrolled',
    address: '33 MI Road, Jaipur, Rajasthan 302001',
    marks: 72,
  },
  {
    name: 'Meera Krishnan',
    roll_number: 'CS2024010',
    email: 'meera.krishnan@university.edu',
    phone: '+91 9876543219',
    department: 'Computer Science',
    semester: 7,
    status: 'Enrolled',
    address: '12 Koramangala 4th Block, Bengaluru, Karnataka 560034',
    marks: 96,
  },
  {
    name: 'Siddharth Rao',
    roll_number: 'EE2023011',
    email: 'siddharth.rao@university.edu',
    phone: '+91 9876543220',
    department: 'Electrical Engineering',
    semester: 7,
    status: 'Inactive',
    address: '67 Banjara Hills, Hyderabad, Telangana 500034',
    marks: 58,
  },
  {
    name: 'Ishita Banerjee',
    roll_number: 'EC2024012',
    email: 'ishita.banerjee@university.edu',
    phone: '+91 9876543221',
    department: 'Electronics & Communication',
    semester: 4,
    status: 'Enrolled',
    address: '9 Salt Lake Sector V, Kolkata, West Bengal 700091',
    marks: 84,
  },
  {
    name: 'Arjun Malhotra',
    roll_number: 'ME2024013',
    email: 'arjun.malhotra@university.edu',
    phone: '+91 9876543222',
    department: 'Mechanical Engineering',
    semester: 5,
    status: 'Enrolled',
    address: '45 Sector 17, Chandigarh 160017',
    marks: 79,
  },
  {
    name: 'Kavya Menon',
    roll_number: 'IT2024014',
    email: 'kavya.menon@university.edu',
    phone: '+91 9876543223',
    department: 'Information Technology',
    semester: 1,
    status: 'Enrolled',
    address: '28 Panampilly Nagar, Kochi, Kerala 682036',
    marks: 87,
  },
  {
    name: 'Nikhil Deshmukh',
    roll_number: 'CE2023015',
    email: 'nikhil.deshmukh@university.edu',
    phone: '+91 9876543224',
    department: 'Civil Engineering',
    semester: 8,
    status: 'Graduated',
    address: '14 Bandra West, Mumbai, Maharashtra 400050',
    marks: 74,
  },
  {
    name: 'Riya Kapoor',
    roll_number: 'CS2024016',
    email: 'riya.kapoor@university.edu',
    phone: '+91 9876543225',
    department: 'Computer Science',
    semester: 3,
    status: 'Enrolled',
    address: '72 Hauz Khas, New Delhi 110016',
    marks: 90,
  },
];

function seedDatabase() {
  initDb();

  const adminCount = db.prepare('SELECT COUNT(*) AS count FROM admins').get().count;
  if (adminCount === 0) {
    const passwordHash = bcrypt.hashSync('Admin@123', 10);
    db.prepare(`
      INSERT INTO admins (username, email, password_hash, full_name, role)
      VALUES (?, ?, ?, ?, ?)
    `).run('admin', 'admin@portal.edu', passwordHash, 'System Administrator', 'admin');
    console.log('Seeded default admin: admin@portal.edu / Admin@123');
  }

  const userAdminCount = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'").get().count;
  if (userAdminCount === 0) {
    const passwordHash = bcrypt.hashSync('Admin@123', 10);
    db.prepare(`
      INSERT INTO users (full_name, email, password_hash, role, student_id)
      VALUES (?, ?, ?, 'admin', NULL)
    `).run('System Administrator', 'admin@portal.edu', passwordHash);
    console.log('Synced default admin into users table.');
  }

  const studentCount = db.prepare('SELECT COUNT(*) AS count FROM students').get().count;
  if (studentCount === 0) {
    const insertStudent = db.prepare(`
      INSERT INTO students (name, roll_number, email, phone, department, semester, status, address, marks, grade)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    db.exec('BEGIN');
    try {
      for (const s of SAMPLE_STUDENTS) {
        insertStudent.run(
          s.name,
          s.roll_number,
          s.email,
          s.phone,
          s.department,
          s.semester,
          s.status,
          s.address,
          s.marks,
          computeGrade(s.marks)
        );
      }
      db.exec('COMMIT');
      console.log(`Seeded ${SAMPLE_STUDENTS.length} sample students.`);
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  } else {
    // Backfill marks and grade for existing demo students still at default 0/'F'
    const updateMarks = db.prepare(`
      UPDATE students
      SET marks = ?, grade = ?
      WHERE roll_number = ? AND marks = 0 AND grade = 'F'
    `);
    for (const s of SAMPLE_STUDENTS) {
      updateMarks.run(s.marks, computeGrade(s.marks), s.roll_number);
    }
  }
}

if (require.main === module) {
  seedDatabase();
  console.log('Database initialization and seeding complete.');
}

module.exports = { seedDatabase };
