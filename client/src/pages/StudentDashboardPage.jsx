import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  Hash,
  Mail,
  MapPin,
  Pencil,
  Phone,
  UserCheck,
  User,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await apiRequest('/api/students/me');
        if (active) setStudent(data.student);
      } catch (err) {
        if (active) toast.error(err.message || 'Failed to load your student profile.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [toast]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-36 bg-white rounded-2xl border border-slate-200" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-white rounded-2xl border border-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-brand-gradient p-6 sm:p-8 text-white shadow-lg shadow-blue-600/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {student?.photo_url ? (
            <img
              src={student.photo_url}
              alt={student.name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-white/40 shadow-md shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl font-extrabold shrink-0">
              {(student?.name || user?.full_name || 'S').charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
              Welcome, {student?.name || user?.full_name}
            </h3>
            <p className="mt-1 text-sm text-blue-100">
              {student?.roll_number} • {student?.department}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-blue-700 font-semibold text-sm hover:bg-blue-50 transition-colors shadow-sm"
          >
            <User className="w-4 h-4" />
            My Profile
          </Link>
          <Link
            to="/profile/edit"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm border border-white/20 transition-colors"
          >
            <Pencil className="w-4 h-4" />
            Edit Profile
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      {student && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Roll Number
                  </p>
                  <p className="mt-2 text-2xl font-extrabold font-mono text-slate-900">
                    {student.roll_number}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Hash className="w-5 h-5" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Current Semester
                  </p>
                  <p className="mt-2 text-2xl font-extrabold text-slate-900">
                    Semester {student.semester}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Enrollment Status
                  </p>
                  <p className="mt-2 text-2xl font-extrabold text-emerald-600">
                    {student.status}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <UserCheck className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>

          {/* Personal Details Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h4 className="text-base font-bold text-slate-900">Your Student Details</h4>
                <p className="text-xs text-slate-500">
                  Keep your contact information and academic profile up to date.
                </p>
              </div>
              <Link
                to="/profile/edit"
                className="text-xs font-semibold text-blue-600 hover:text-purple-600"
              >
                Update Details →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
              <div className="flex items-start gap-3">
                <Building2 className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Department</p>
                  <p className="font-semibold text-slate-900">{student.department}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="font-semibold text-slate-900">{student.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Phone</p>
                  <p className="font-semibold text-slate-900">{student.phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Address</p>
                  <p className="font-medium text-slate-700">{student.address}</p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
