import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Building2,
  UserCheck,
  UserPlus,
  ArrowRight,
  GraduationCap,
  TrendingUp,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await apiRequest('/api/students/stats');
        if (active) setStats(data);
      } catch (err) {
        if (active) toast.error(err.message || 'Failed to load dashboard statistics.');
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-white rounded-2xl border border-slate-200" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 bg-white rounded-2xl border border-slate-200" />
          <div className="h-72 bg-white rounded-2xl border border-slate-200" />
        </div>
      </div>
    );
  }

  const totalStudents = stats?.totalStudents ?? 0;
  const enrolledStudents = stats?.enrolledStudents ?? 0;
  const totalDepartments = stats?.totalDepartments ?? 0;
  const enrollmentRate = totalStudents > 0 ? Math.round((enrolledStudents / totalStudents) * 100) : 0;

  const averageMarks = stats?.averageMarks ?? 0;

  const kpiCards = [
    {
      title: 'Total Students',
      value: totalStudents,
      subtitle: 'All registered records',
      icon: Users,
      gradient: 'from-blue-600 to-blue-500',
      bgSoft: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Enrolled Students',
      value: enrolledStudents,
      subtitle: `${enrollmentRate}% active enrollment rate`,
      icon: UserCheck,
      gradient: 'from-purple-600 to-indigo-600',
      bgSoft: 'bg-purple-50 text-purple-600',
    },
    {
      title: 'Departments',
      value: totalDepartments,
      subtitle: 'Active academic faculties',
      icon: Building2,
      gradient: 'from-indigo-600 to-blue-600',
      bgSoft: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: 'Average Marks',
      value: `${averageMarks}%`,
      subtitle: 'College-wide performance',
      icon: TrendingUp,
      gradient: 'from-emerald-600 to-teal-600',
      bgSoft: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-brand-gradient p-6 sm:p-8 text-white shadow-lg shadow-blue-600/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
            Academic Records Overview
          </h3>
          <p className="mt-1 text-sm text-blue-100 max-w-xl">
            Monitor student enrollment, department distribution, and manage student profiles from one unified dashboard.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/students/add"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-blue-700 font-semibold text-sm hover:bg-blue-50 transition-colors shadow-sm"
          >
            <UserPlus className="w-4 h-4" />
            Add Student
          </Link>
          <Link
            to="/students"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm border border-white/20 transition-colors"
          >
            View All
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-all duration-200 group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {card.title}
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-slate-900 tracking-tight">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                    {card.subtitle}
                  </p>
                </div>
                <div
                  className={`w-12 h-12 rounded-2xl ${card.bgSoft} flex items-center justify-center group-hover:scale-105 transition-transform`}
                >
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Breakdown & Recent Students */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h4 className="text-base font-bold text-slate-900">Students by Department</h4>
              <p className="text-xs text-slate-500">Distribution across academic departments</p>
            </div>
            <Building2 className="w-5 h-5 text-blue-500" />
          </div>

          {stats?.departmentBreakdown?.length > 0 ? (
            <div className="space-y-4">
              {stats.departmentBreakdown.map((dept) => {
                const pct = totalStudents > 0 ? Math.round((dept.count / totalStudents) * 100) : 0;
                return (
                  <div key={dept.department}>
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="font-medium text-slate-700">{dept.department}</span>
                      <span className="text-xs font-semibold text-slate-600">
                        {dept.count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-gradient rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-8 text-center">No department data available.</p>
          )}
        </div>

        {/* Recently Added Students */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h4 className="text-base font-bold text-slate-900">Recently Added Students</h4>
              <p className="text-xs text-slate-500">Latest student records in the system</p>
            </div>
            <Link
              to="/students"
              className="text-xs font-semibold text-blue-600 hover:text-purple-600 flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {stats?.recentStudents?.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {stats.recentStudents.map((student) => (
                <Link
                  key={student.id}
                  to={`/students/${student.id}`}
                  className="flex items-center justify-between py-3 px-2 -mx-2 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {student.photo_url ? (
                      <img
                        src={student.photo_url}
                        alt={student.name}
                        className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-brand-gradient-soft text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {student.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {student.roll_number} • {student.department}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-100">
                      {student.marks ?? 0}% ({student.grade || 'F'})
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                        student.status === 'Enrolled'
                          ? 'bg-emerald-50 text-emerald-700'
                          : student.status === 'Graduated'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {student.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center">
              <GraduationCap className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-500">No students added yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
