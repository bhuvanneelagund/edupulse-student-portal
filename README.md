# EduPulse — Student Details Portal

A complete, modern full-stack **Student Details Portal** built with **React**, **Vite**, **Tailwind CSS**, **Node.js**, **Express**, and **SQLite**.

---

## Features

- **Admin Authentication & Access Control**: JWT-based admin login (`bcryptjs` password hashing), rate-limited login endpoint, and server-side `requireAuth` + `requireAdmin` middleware protecting all student APIs.
- **Dashboard Overview**: Live metrics for Total Students, Enrolled Students (with enrollment rate), active Departments, department distribution progress bars, and recently added students.
- **Add & Edit Student Forms**: Full client and server validation for name, roll number, email, phone, department, semester (1–8), enrollment status, address, and profile photo upload (`multer` with JPG/PNG/WEBP validation and 5 MB limit).
- **Student Records Table**: Debounced search (name, roll number, email, phone), Department/Semester/Status filters, pagination, and Edit/View/Delete actions with confirmation modal.
- **Individual Student Profile Page**: Dedicated profile view with banner, portrait/initials avatar, status badge, academic details, and contact information.
- **CSV Export**: Export filtered or all student records to CSV with formula-injection protection.
- **Modern UI & Notifications**: Responsive sidebar navigation, blue-and-purple gradient theme, smooth animations, and toast notifications.

---

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, React Router, Lucide Icons
- **Backend**: Node.js, Express, `node:sqlite` (built-in SQLite), JWT, bcryptjs, Multer, Helmet, CORS

---

## Project Structure

```text
charan/
├── package.json              # Root scripts to run API & WEB together
├── README.md
├── client/                   # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── components/       # Layout, StudentForm, ConfirmModal
│   │   ├── context/          # AuthContext, ToastContext
│   │   ├── pages/            # Login, Dashboard, Students, Add, Edit, Profile
│   │   └── utils/            # API & CSV download helpers
│   └── vite.config.js        # Proxies /api and /uploads to Express
└── server/                   # Node.js + Express + SQLite backend
    ├── data/                 # SQLite database file (students.db)
    ├── uploads/              # Uploaded student profile photos
    └── src/
        ├── config/db.js      # SQLite schema & connection
        ├── middleware/       # Auth (JWT) & Multer upload
        ├── routes/           # Auth & Student API routes
        ├── utils/            # Validation & CSV escaping
        ├── seed.js           # Seeds default admin & sample students
        └── index.js          # Express server entry point
```

---

## Getting Started

### Prerequisites

- **Node.js v22.5+** (tested on Node.js v24.20.0, which includes built-in `node:sqlite`)
- **npm**

### 1. Install Dependencies

From the project root:

```bash
npm install
npm run install:all
```

### 2. Configure Environment (Optional)

A default `server/.env` is included for local development. You can customize it using `server/.env.example`:

```env
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_here
CLIENT_URL=http://localhost:5173
DB_PATH=./data/students.db
```

### 3. Initialize & Seed the Database

```bash
npm run seed
```

This creates `server/data/students.db`, initializes the `admins` and `students` tables, and seeds:
- **Default Admin**: `admin@portal.edu` / `Admin@123`
- **16 Sample Students** across 6 departments

### 4. Run the Application Locally

Run both the Express API (`http://localhost:5000`) and Vite React app (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

Or run them in separate terminals:

```bash
# Terminal 1 (Backend)
npm run dev:server

# Terminal 2 (Frontend)
npm run dev:client
```

Then open **http://localhost:5173** in your browser and sign in with:
- **Email**: `admin@portal.edu`
- **Password**: `Admin@123`
