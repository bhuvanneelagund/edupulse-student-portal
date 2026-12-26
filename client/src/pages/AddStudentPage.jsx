import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';
import StudentForm from '../components/StudentForm';

export default function AddStudentPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setServerErrors({});
    try {
      const data = await apiRequest('/api/students', {
        method: 'POST',
        body: formData,
      });
      toast.success('Student added successfully!');
      navigate(`/students/${data.student.id}`);
    } catch (err) {
      if (err.errors) setServerErrors(err.errors);
      toast.error(err.message || 'Failed to add student.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <Link
          to="/students"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Student Records
        </Link>
      </div>

      <StudentForm
        onSubmit={handleSubmit}
        submitLabel="Add Student"
        submitting={submitting}
        serverErrors={serverErrors}
        onCancel={() => navigate('/students')}
      />
    </div>
  );
}
