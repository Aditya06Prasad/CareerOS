import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Sparkles,
  UserCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { useAuth } from '../../hooks/useAuth';
import { studentService } from '../../services/studentService';
import { formatCurrencyRange, getTimeGreeting } from '../../utils/formatters';

export function StudentDashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    studentService
      .getDashboard()
      .then((data) => {
        if (active) {
          setDashboard(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load student dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  if (loading) {
    return <LoadingState rows={5} label="Loading student career dashboard..." />;
  }

  if (error) {
    return (
      <EmptyState
        title="Unable to load dashboard"
        description={error}
        action={
          <Button
            onClick={() => {
              setLoading(true);
              setError('');
              setReloadKey((k) => k + 1);
            }}
            variant="primary"
          >
            Retry
          </Button>
        }
      />
    );
  }

  const chartData = Object.entries(dashboard?.applicationStatusCounts || {}).map(([stage, count]) => ({
    stage,
    count,
  }));

  const completion = dashboard?.profileCompletion ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${getTimeGreeting()}, ${user?.name?.split(' ')[0] || 'Student'}`}
        description="Track your profile readiness, active job opportunities, and placement application stages."
        badge={<Badge variant="blue">Student Workspace</Badge>}
        actions={
          <>
            <Link to="/student/profile">
              <Button variant="secondary">
                <UserCircle className="w-4 h-4" />
                Edit Profile
              </Button>
            </Link>
            <Link to="/student/jobs">
              <Button variant="primary">
                Browse Jobs
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </>
        }
      />

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Profile Completion</span>
            <UserCircle className="w-4 h-4 text-[#2563EB]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{completion}%</p>
          <div className="mt-3 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2563EB] rounded-full transition-all duration-300"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Total Applications</span>
            <ClipboardCheck className="w-4 h-4 text-[#7C3AED]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {dashboard?.totalApplications ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            {dashboard?.shortlistedOrInterviewCount ?? 0} shortlisted or in interview
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Active Openings</span>
            <Briefcase className="w-4 h-4 text-[#16A34A]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {dashboard?.activeJobsCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Verified &amp; open for applications</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Resume Status</span>
            <FileText className="w-4 h-4 text-[#D97706]" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant={dashboard?.hasResume ? 'success' : 'warning'}>
              {dashboard?.hasResume ? 'PDF Uploaded' : 'Missing Resume'}
            </Badge>
          </div>
          <p className="mt-2 text-xs text-[#64748B] truncate">
            {dashboard?.resumeFileName || 'Upload a PDF resume in Resume Management'}
          </p>
        </div>
      </div>

      {/* Application Chart & Upcoming Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-surface p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#111827]">Application Pipeline</h2>
              <p className="text-xs text-[#64748B]">Current breakdown across placement stages</p>
            </div>
            <Link to="/student/applications" className="text-xs font-semibold text-[#2563EB] hover:underline">
              View all
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="stage" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#111827]">Upcoming Activities</h2>
            <Calendar className="w-4 h-4 text-[#64748B]" />
          </div>
          {dashboard?.upcomingActivities?.length ? (
            <div className="space-y-3">
              {dashboard.upcomingActivities.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={item.type === 'interview' ? 'purple' : 'blue'}>
                      {item.type === 'interview' ? 'Interview' : 'Deadline'}
                    </Badge>
                    <span className="text-[11px] font-medium text-[#64748B]">
                      {item.dateLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#111827]">{item.title}</p>
                  <p className="text-xs text-[#64748B] mt-0.5">{item.subtitle}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#64748B]">
              No scheduled interviews or pending deadlines yet. Browse jobs to apply.
            </p>
          )}
        </div>
      </div>

      {/* Recommended Jobs & Skills Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-surface p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#111827] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#7C3AED]" />
                Recommended Opportunities
              </h2>
              <p className="text-xs text-[#64748B]">
                Matched against your saved profile skills
              </p>
            </div>
            <Link to="/student/jobs" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Explore all jobs
            </Link>
          </div>

          {dashboard?.recommendedJobs?.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {dashboard.recommendedJobs.map((job) => (
                <div
                  key={job.id}
                  className="p-4 rounded-xl border border-[#E2E8F0] hover:border-blue-300 transition bg-white flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#111827]">{job.title}</h3>
                        <p className="text-xs text-[#64748B]">{job.companyName}</p>
                      </div>
                      {job.alreadyApplied && (
                        <Badge variant="success">
                          <CheckCircle2 className="w-3 h-3" />
                          Applied
                        </Badge>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-[#64748B]">
                      {job.location} • {job.workMode} • {formatCurrencyRange(job.salaryMin, job.salaryMax, job.salaryUnit)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(job.skills || []).slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-slate-100 text-[#111827]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex justify-end">
                    <Link
                      to="/student/jobs"
                      className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                    >
                      View &amp; Apply
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#64748B]">No active jobs available right now.</p>
          )}
        </div>

        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#111827]">Skill Overview</h2>
            <Link to="/student/skills" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Skills &amp; Learning
            </Link>
          </div>
          {dashboard?.skillsOverview?.length ? (
            <div className="space-y-3">
              {dashboard.skillsOverview.slice(0, 6).map((skill, idx) => (
                <div key={`${skill.name}-${idx}`}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-[#111827]">{skill.name}</span>
                    <span className="text-[#64748B]">{skill.level}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] rounded-full"
                      style={{ width: `${Math.min(100, Math.max(0, skill.level || 0))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-[#64748B]">
              No technical skills added yet.{' '}
              <Link to="/student/profile" className="text-[#2563EB] font-medium hover:underline">
                Add skills in your profile
              </Link>
              .
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
