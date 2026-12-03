import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Briefcase,
  Building2,
  ClipboardCheck,
  GraduationCap,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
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
import { adminService } from '../../services/adminService';
import { formatDateShort } from '../../utils/formatters';

const ROLE_COLORS = ['#2563EB', '#7C3AED', '#16A34A'];

export function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    adminService
      .getDashboard()
      .then((data) => {
        if (active) {
          setDashboard(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load admin overview.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  if (loading) {
    return <LoadingState rows={5} label="Loading placement cell overview..." />;
  }

  if (error) {
    return (
      <EmptyState
        title="Unable to load admin dashboard"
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

  const roleChartData = Object.entries(dashboard?.roleDistribution || {}).map(([name, value]) => ({
    name,
    value,
  }));

  const appStageData = Object.entries(dashboard?.applicationStatusDistribution || {}).map(
    ([stage, count]) => ({ stage, count })
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Overview"
        description="Platform-wide governance across students, recruiters, job postings, and placement applications."
        badge={<Badge variant="success">Placement Cell Admin</Badge>}
        actions={
          <>
            <Link to="/admin/recruiters">
              <Button variant="secondary">
                <UserCheck className="w-4 h-4" />
                Verifications ({dashboard?.pendingRecruitersCount ?? 0})
              </Button>
            </Link>
            <Link to="/admin/jobs">
              <Button variant="primary">
                Moderate Jobs ({dashboard?.pendingJobsCount ?? 0})
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Total Students</span>
            <GraduationCap className="w-4 h-4 text-[#2563EB]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {dashboard?.totalStudents ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Registered student accounts</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Total Recruiters</span>
            <Building2 className="w-4 h-4 text-[#7C3AED]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {dashboard?.totalRecruiters ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            {dashboard?.pendingRecruitersCount ?? 0} pending verification
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Total Jobs</span>
            <Briefcase className="w-4 h-4 text-[#16A34A]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{dashboard?.totalJobs ?? 0}</p>
          <p className="mt-1 text-xs text-[#64748B]">
            {dashboard?.activeApprovedJobs ?? 0} active &amp; approved
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Total Applications</span>
            <ClipboardCheck className="w-4 h-4 text-[#D97706]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {dashboard?.totalApplications ?? 0}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Submitted across campus</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-surface p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#111827]">
                Platform Application Stages
              </h2>
              <p className="text-xs text-[#64748B]">Aggregate candidate progress across all jobs</p>
            </div>
            <Link to="/admin/analytics" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Full Analytics
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={appStageData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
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
          <h2 className="text-base font-semibold text-[#111827] mb-1">User Role Distribution</h2>
          <p className="text-xs text-[#64748B] mb-2">Active platform accounts</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={4}
                >
                  {roleChartData.map((entry, idx) => (
                    <Cell key={entry.name} fill={ROLE_COLORS[idx % ROLE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 text-xs">
            {roleChartData.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#111827]">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: ROLE_COLORS[idx % ROLE_COLORS.length] }}
                  />
                  {item.name}
                </span>
                <span className="font-semibold text-[#111827]">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Security Events */}
      <div className="card-surface p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-[#111827] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
            Recent System &amp; Security Events
          </h2>
          <Link
            to="/admin/monitoring"
            className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
          >
            Open System Monitoring
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {dashboard?.recentSecurityEvents?.length ? (
          <div className="space-y-2.5">
            {dashboard.recentSecurityEvents.map((ev) => (
              <div
                key={ev.id}
                className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-start gap-2.5">
                  <Activity className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#111827]">
                      {ev.eventType} <span className="text-[#64748B] font-normal">• {ev.actorEmail}</span>
                    </p>
                    <p className="text-[#64748B] mt-0.5">{ev.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={ev.severity === 'High' ? 'danger' : ev.severity === 'Medium' ? 'warning' : 'neutral'}>
                    {ev.severity}
                  </Badge>
                  <span className="text-[#64748B]">{formatDateShort(ev.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#64748B]">No security events logged yet.</p>
        )}
      </div>
    </div>
  );
}
