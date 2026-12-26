import { useEffect, useState } from 'react';
import { Award, Camera, Save, Trash2, Upload, User } from 'lucide-react';

const DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Business Administration',
];

const STATUSES = ['Enrolled', 'Inactive', 'Graduated'];
const GRADES = ['A+', 'A', 'B+', 'B', 'C', 'D', 'F'];

function calculateGrade(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 'F';
  if (num >= 90) return 'A+';
  if (num >= 80) return 'A';
  if (num >= 70) return 'B+';
  if (num >= 60) return 'B';
  if (num >= 50) return 'C';
  if (num >= 40) return 'D';
  return 'F';
}

export default function StudentForm({
  initialData = null,
  onSubmit,
  submitLabel = 'Save Student',
  submitting = false,
  serverErrors = {},
  onCancel,
}) {
  const [form, setForm] = useState({
    name: '',
    roll_number: '',
    email: '',
    phone: '',
    department: 'Computer Science',
    semester: '1',
    status: 'Enrolled',
    marks: '0',
    grade: 'F',
    address: '',
  });

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      const initialMarks =
        initialData.marks !== undefined && initialData.marks !== null
          ? String(initialData.marks)
          : '0';
      setForm({
        name: initialData.name || '',
        roll_number: initialData.roll_number || '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        department: initialData.department || 'Computer Science',
        semester: String(initialData.semester || 1),
        status: initialData.status || 'Enrolled',
        marks: initialMarks,
        grade: initialData.grade || calculateGrade(initialMarks),
        address: initialData.address || '',
      });
      setPhotoPreview(initialData.photo_url || null);
      setRemovePhoto(false);
      setPhotoFile(null);
    }
  }, [initialData]);

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters.';
    }
    if (!/^[A-Za-z0-9-]{3,24}$/.test(form.roll_number.trim())) {
      nextErrors.roll_number = 'Roll number must be 3–24 alphanumeric characters (hyphens allowed).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!/^[+\d\s()-]{7,20}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }
    if (!form.department.trim()) {
      nextErrors.department = 'Department is required.';
    }
    const sem = Number(form.semester);
    if (!Number.isInteger(sem) || sem < 1 || sem > 8) {
      nextErrors.semester = 'Semester must be between 1 and 8.';
    }
    const marksNum = Number(form.marks);
    if (form.marks === '' || !Number.isFinite(marksNum) || marksNum < 0 || marksNum > 100) {
      nextErrors.marks = 'Marks must be between 0 and 100.';
    }
    if (!GRADES.includes(form.grade)) {
      nextErrors.grade = 'Please select a valid grade.';
    }
    if (!form.address.trim() || form.address.trim().length < 5) {
      nextErrors.address = 'Address must be at least 5 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'marks' && value !== '') {
        const num = Number(value);
        if (Number.isFinite(num) && num >= 0 && num <= 100) {
          updated.grade = calculateGrade(num);
        }
      }
      return updated;
    });
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrors((prev) => ({ ...prev, photo: 'Only JPG, PNG, or WEBP images are allowed.' }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, photo: 'Photo size must be 5 MB or less.' }));
      return;
    }

    setErrors((prev) => ({ ...prev, photo: undefined }));
    setPhotoFile(file);
    setRemovePhoto(false);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    setRemovePhoto(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    formData.append('name', form.name.trim());
    formData.append('roll_number', form.roll_number.trim().toUpperCase());
    formData.append('email', form.email.trim().toLowerCase());
    formData.append('phone', form.phone.trim());
    formData.append('department', form.department.trim());
    formData.append('semester', String(form.semester));
    formData.append('status', form.status);
    formData.append('marks', String(form.marks));
    formData.append('grade', form.grade);
    formData.append('address', form.address.trim());

    if (photoFile) {
      formData.append('photo', photoFile);
    } else if (removePhoto) {
      formData.append('remove_photo', 'true');
    }

    onSubmit(formData);
  };

  const inputClass = (field) =>
    `w-full px-3.5 py-2.5 rounded-xl border text-sm transition-all outline-none bg-white ${
      errors[field]
        ? 'border-rose-400 focus:ring-2 focus:ring-rose-200'
        : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6 animate-fade-in">
      {/* Photo Upload Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
        <h3 className="text-base font-bold text-slate-900 mb-1">Profile Photo</h3>
        <p className="text-xs text-slate-500 mb-4">
          Upload a clear student portrait (JPG, PNG, or WEBP, max 5 MB).
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-dashed border-blue-200 flex items-center justify-center shrink-0">
            {photoPreview ? (
              <img
                src={photoPreview}
                alt="Student preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-10 h-10 text-blue-400" />
            )}
            <label
              htmlFor="photo-upload"
              className="absolute inset-0 bg-slate-900/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-white"
              title="Change photo"
            >
              <Camera className="w-5 h-5" />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="photo-upload"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 cursor-pointer transition-colors"
            >
              <Upload className="w-4 h-4" />
              {photoPreview ? 'Change Photo' : 'Upload Photo'}
            </label>
            <input
              id="photo-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              className="hidden"
            />
            {photoPreview && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Remove
              </button>
            )}
          </div>
        </div>
        {errors.photo && <p className="mt-2 text-xs font-medium text-rose-600">{errors.photo}</p>}
      </div>

      {/* Student Details Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
        <h3 className="text-base font-bold text-slate-900 mb-5">Student Information</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Aarav Sharma"
              className={inputClass('name')}
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Roll Number <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="roll_number"
              value={form.roll_number}
              onChange={handleChange}
              placeholder="e.g. CS2024017"
              className={`${inputClass('roll_number')} uppercase`}
            />
            {errors.roll_number && (
              <p className="mt-1 text-xs text-rose-600">{errors.roll_number}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="student@university.edu"
              className={inputClass('email')}
            />
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Phone Number <span className="text-rose-500">*</span>
            </label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="+91 9876543210"
              className={inputClass('phone')}
            />
            {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Department <span className="text-rose-500">*</span>
            </label>
            <select
              name="department"
              value={form.department}
              onChange={handleChange}
              className={inputClass('department')}
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            {errors.department && (
              <p className="mt-1 text-xs text-rose-600">{errors.department}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Semester <span className="text-rose-500">*</span>
              </label>
              <select
                name="semester"
                value={form.semester}
                onChange={handleChange}
                className={inputClass('semester')}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
              {errors.semester && (
                <p className="mt-1 text-xs text-rose-600">{errors.semester}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Enrollment Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className={inputClass('status')}
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Academic Performance: Marks & Grade */}
          <div className="md:col-span-2 p-4 rounded-xl bg-gradient-to-r from-blue-50/70 to-purple-50/70 border border-blue-100/80">
            <div className="flex items-center gap-2 mb-3">
              <Award className="w-4 h-4 text-purple-600" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Academic Performance (Marks &amp; Grade)
              </h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Marks (0–100) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  name="marks"
                  min="0"
                  max="100"
                  step="0.5"
                  value={form.marks}
                  onChange={handleChange}
                  placeholder="e.g. 88"
                  className={inputClass('marks')}
                />
                {errors.marks && <p className="mt-1 text-xs text-rose-600">{errors.marks}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Grade <span className="text-slate-400 font-normal">(auto-calculated)</span>
                </label>
                <select
                  name="grade"
                  value={form.grade}
                  onChange={handleChange}
                  className={inputClass('grade')}
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>
                      Grade {g}
                    </option>
                  ))}
                </select>
                {errors.grade && <p className="mt-1 text-xs text-rose-600">{errors.grade}</p>}
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Residential Address <span className="text-rose-500">*</span>
            </label>
            <textarea
              name="address"
              rows={3}
              value={form.address}
              onChange={handleChange}
              placeholder="Street, City, State, Postal Code"
              className={inputClass('address')}
            />
            {errors.address && <p className="mt-1 text-xs text-rose-600">{errors.address}</p>}
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-end gap-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-gradient hover:opacity-95 shadow-md shadow-blue-600/20 transition-all disabled:opacity-60"
          >
            {submitting ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
