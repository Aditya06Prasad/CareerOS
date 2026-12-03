import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  PlusCircle,
  Users,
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
import { recruiterService } from '../../services/recruiterService';
import { formatDateShort, getTimeGreeting } from '../../utils/formatters';

const STATUS_BADGE = {
  APPLIED: 'blue',
  UNDER_REVIEW: 'warning',
  SHORTLISTED: 'purple',
  INTERVIEW: 'success',
  REJECTED: 'danger',
};

export function RecruiterDashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    recruiterService
      .getDashboard()
      .then((data) => {
        if (active) {
          setDashboard(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load recruiter dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  if (loading) {
    return <LoadingState rows={5} label="Loading recruiter overview..." />;
  }

  if (error) {
    return (
      <EmptyState
        title="Unable to load recruiter dashboard"
        description={error}
        action={
          <Button
            variant="primary"
            onClick={() => {
              setLoading(true);
              setError('');
              setReloadKey((k) => k + 1);
            }}
          >
            Retry
          </Button>
        }
      />
    );
  }

  const chartData = Object.entries(dashboard?.statusBreakdown || {}).map(([stage, count]) => ({
    stage,
    count,
  }));

  const verificationBadge =
    dashboard?.verificationStatus === 'APPROVED'
      ? { variant: 'success', label: 'Verified Company' }
      : dashboard?.verificationStatus === 'REJECTED'
      ? { variant: 'danger', label: 'Verification Rejected' }
      : { variant: 'warning', label: 'Verification Pending' };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${getTimeGreeting()}, ${user?.name?.split(' ')[0] || 'Recruiter'}`}
        description={`Hiring command center for ${dashboard?.companyName || user?.organization || 'your company'}.`}
        badge={<Badge variant={verificationBadge.variant}>{verificationBadge.label}</Badge>}
        actions={
          <>
            <Link to="/recruiter/applications">
              <Button variant="secondary">
                <Users className="w-4 h-4" />
                Review Applications
              </Button>
            </Link>
            <Link to="/recruiter/jobs">
              <Button variant="primary">
                <PlusCircle className="w-4 h-4" />
                Manage Jobs
              </Button>
            </Link>
          </>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Active Jobs</span>
            <Briefcase className="w-4 h-4 text-[#2563EB]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {dashboard?.activeJobsCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            {dashboard?.totalJobsCount ?? 0} total job postings
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Total Applications</span>
            <ClipboardCheck className="w-4 h-4 text-[#7C3AED]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {dashboard?.totalApplications ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Across all posted roles</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Shortlisted Candidates</span>
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {dashboard?.shortlistedCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Ready for interview stage</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Upcoming Interviews</span>
            <Calendar className="w-4 h-4 text-[#D97706]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {dashboard?.upcomingInterviewsCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Scheduled candidate rounds</p>
        </div>
      </div>

      {/* Pipeline Chart & Interviews */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-surface p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#111827]">Candidate Pipeline</h2>
              <p className="text-xs text-[#64748B]">Applicant distribution across hiring stages</p>
            </div>
            <Link to="/recruiter/analytics" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Full Analytics
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="stage" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#7C3AED" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#111827]">Upcoming Interviews</h2>
            <Calendar className="w-4 h-4 text-[#64748B]" />
          </div>
          {dashboard?.upcomingInterviews?.length ? (
            <div className="space-y-3">
              {dashboard.upcomingInterviews.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#111827]">
                      {item.studentName}
                    </span>
                    <Badge variant="purple">{item.statusLabel || item.status}</Badge>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">{item.jobTitle}</p>
                  <p className="text-[11px] font-medium text-[#2563EB] mt-1.5">
                    {item.interviewDate || 'Interview stage active'}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#64748B]">
              No interviews scheduled yet. Move candidates to Interview in Application Management.
            </p>
          )}
        </div>
      </div>

      {/* Recent Applications */}
      <div className="card-surface p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-[#111827]">Recent Applications</h2>
          <Link
            to="/recruiter/applications"
            className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
          >
            Manage all
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {dashboard?.recentApplications?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] uppercase tracking-wider text-[#64748B]">
                  <th className="py-2.5 pr-4">Candidate</th>
                  <th className="py-2.5 px-4">Role</th>
                  <th className="py-2.5 px-4">Applied On</th>
                  <th className="py-2.5 pl-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {dashboard.recentApplications.map((app) => (
                  <tr key={app.id}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#111827]">{app.studentName}</p>
                      <p className="text-xs text-[#64748B]">{app.studentEmail}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#111827]">{app.jobTitle}</td>
                    <td className="py-3 px-4 text-xs text-[#64748B]">
                      {formatDateShort(app.appliedAt)}
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <Badge variant={STATUS_BADGE[app.status] || 'neutral'}>
                        {app.statusLabel || app.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-[#64748B]">No applications received yet.</p>
        )}
      </div>
    </div>
  );
}
