import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Hash,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash2,
  BookOpen,
  Award,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';
import ConfirmModal from '../components/ConfirmModal';

export default function StudentProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await apiRequest(`/api/students/${id}`);
        if (active) setStudent(data.student);
      } catch (err) {
        if (active) {
          toast.error(err.message || 'Student not found.');
          navigate('/students', { replace: true });
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, navigate, toast]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiRequest(`/api/students/${id}`, { method: 'DELETE' });
      toast.success('Student record deleted.');
      navigate('/students', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Failed to delete student.');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
        <div className="h-6 w-40 bg-slate-200 rounded" />
        <div className="h-64 bg-white rounded-2xl border border-slate-200" />
        <div className="h-48 bg-white rounded-2xl border border-slate-200" />
      </div>
    );
  }

  if (!student) return null;

  const statusColor =
    student.status === 'Enrolled'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : student.status === 'Graduated'
      ? 'bg-blue-50 text-blue-700 border-blue-200'
      : 'bg-amber-50 text-amber-700 border-amber-200';

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <Link
          to="/students"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Student Records
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            to={`/students/${student.id}/edit`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-brand-gradient hover:opacity-95 shadow-sm transition-all"
          >
            <Pencil className="w-4 h-4" />
            Edit Profile
          </Link>
          <button
            type="button"
            onClick={() => setShowDelete(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Profile Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="h-32 bg-brand-gradient relative" />
        <div className="px-6 sm:px-8 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-5 -mt-14 relative z-10">
            {student.photo_url ? (
              <img
                src={student.photo_url}
                alt={student.name}
                className="w-28 h-28 rounded-2xl object-cover border-4 border-white shadow-lg bg-white"
              />
            ) : (
              <div className="w-28 h-28 rounded-2xl border-4 border-white shadow-lg bg-gradient-to-br from-blue-50 to-purple-100 flex items-center justify-center text-3xl font-extrabold text-blue-700">
                {student.name.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="flex-1 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-2xl font-bold text-slate-900">{student.name}</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusColor}`}>
                  {student.status}
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-1">
                {student.department} • Semester {student.semester}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Academic Performance Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900">Academic Performance</h4>
              <p className="text-xs text-slate-500">Overall marks and grade</p>
            </div>
          </div>
          <span className="px-3.5 py-1.5 rounded-xl text-sm font-extrabold bg-brand-gradient text-white shadow-sm">
            Grade {student.grade || 'F'}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm mb-2">
          <span className="font-medium text-slate-600">Total Marks Scored</span>
          <span className="font-extrabold text-slate-900">{student.marks ?? 0} / 100</span>
        </div>
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-gradient rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(0, Number(student.marks ?? 0)))}%` }}
          />
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
          <h4 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Academic Information
          </h4>

          <div className="space-y-3.5 text-sm">
            <div className="flex items-start gap-3">
              <Hash className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Roll Number</p>
                <p className="font-mono font-semibold text-slate-900">{student.roll_number}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Building2 className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Department</p>
                <p className="font-semibold text-slate-900">{student.department}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <BookOpen className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Current Semester</p>
                <p className="font-semibold text-slate-900">Semester {student.semester}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Registered On</p>
                <p className="font-medium text-slate-700">
                  {new Date(student.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
          <h4 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Contact Details
          </h4>

          <div className="space-y-3.5 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Email Address</p>
                <a
                  href={`mailto:${student.email}`}
                  className="font-semibold text-blue-600 hover:underline break-all"
                >
                  {student.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Phone Number</p>
                <a
                  href={`tel:${student.phone}`}
                  className="font-semibold text-slate-900 hover:text-blue-600"
                >
                  {student.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Residential Address</p>
                <p className="font-medium text-slate-700 leading-relaxed">{student.address}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showDelete}
        title="Delete Student Record"
        message={`Are you sure you want to permanently delete ${student.name} (${student.roll_number})?`}
        confirmText="Delete Student"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setShowDelete(false)}
      />
    </div>
  );
}
