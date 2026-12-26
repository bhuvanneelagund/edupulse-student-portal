import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';
import StudentForm from '../components/StudentForm';

export default function EditMyProfilePage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await apiRequest('/api/students/me');
        if (active) setStudent(data.student);
      } catch (err) {
        if (active) {
          toast.error(err.message || 'Could not load your profile.');
          navigate('/', { replace: true });
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [navigate, toast]);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setServerErrors({});
    try {
      await apiRequest('/api/students/me', {
        method: 'PUT',
        body: formData,
      });
      toast.success('Your profile has been updated!');
      navigate('/profile');
    } catch (err) {
      if (err.errors) setServerErrors(err.errors);
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-5 animate-pulse">
        <div className="h-6 w-40 bg-slate-200 rounded" />
        <div className="h-44 bg-white rounded-2xl border border-slate-200" />
        <div className="h-96 bg-white rounded-2xl border border-slate-200" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <Link
          to="/profile"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Profile
        </Link>
      </div>

      <StudentForm
        initialData={student}
        onSubmit={handleSubmit}
        submitLabel="Save My Profile"
        submitting={submitting}
        serverErrors={serverErrors}
        onCancel={() => navigate('/profile')}
      />
    </div>
  );
}
