import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';
import StudentForm from '../components/StudentForm';

export default function EditStudentPage() {
  const { id } = useParams();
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

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setServerErrors({});
    try {
      await apiRequest(`/api/students/${id}`, {
        method: 'PUT',
        body: formData,
      });
      toast.success('Student record updated successfully!');
      navigate(`/students/${id}`);
    } catch (err) {
      if (err.errors) setServerErrors(err.errors);
      toast.error(err.message || 'Failed to update student.');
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
          to={`/students/${id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Profile
        </Link>
      </div>

      <StudentForm
        initialData={student}
        onSubmit={handleSubmit}
        submitLabel="Update Student"
        submitting={submitting}
        serverErrors={serverErrors}
        onCancel={() => navigate(`/students/${id}`)}
      />
    </div>
  );
}
