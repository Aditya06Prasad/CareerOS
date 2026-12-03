import { useEffect, useState } from 'react';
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
import { BarChart3, Briefcase, ClipboardCheck, ShieldCheck, Users } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../hooks/useToast';
import { adminService } from '../../services/adminService';

const ROLE_COLORS = ['#2563EB', '#7C3AED', '#16A34A'];
const JOB_COLORS = ['#16A34A', '#D97706', '#DC2626'];

export function AdminAnalyticsPage() {
  const { showToast } = useToast();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminService
      .getAnalytics()
      .then((data) => {
        if (active) setAnalytics(data);
      })
      .catch((err) => {
        if (active) {
          showToast({
            title: 'Failed to load platform analytics',
            message: err.message,
            type: 'error',
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  if (loading) {
    return <LoadingState rows={5} label="Loading platform analytics..." />;
  }

  if (!analytics) {
    return (
      <EmptyState
        icon={BarChart3}
        title="Analytics unavailable"
        description="Unable to retrieve platform metrics right now."
      />
    );
  }

  const roleData = Object.entries(analytics.roleDistribution || {}).map(([name, value]) => ({
    name,
    value,
  }));
  const jobApprovalData = Object.entries(analytics.jobApprovalDistribution || {}).map(
    ([name, value]) => ({ name, value })
  );
  const appStageData = Object.entries(analytics.applicationStageDistribution || {}).map(
    ([stage, count]) => ({ stage, count })
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Analytics"
        description="Real-time registration, job posting, application, and role distribution insights."
        badge={<Badge variant="success">Live Platform Metrics</Badge>}
      />

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Total Users</span>
            <Users className="w-4 h-4 text-[#2563EB]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{analytics.totalUsers}</p>
          <p className="mt-1 text-xs text-[#64748B]">
            {analytics.activeUsers} active • {analytics.inactiveUsers} inactive
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Job Postings</span>
            <Briefcase className="w-4 h-4 text-[#7C3AED]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{analytics.totalJobs}</p>
          <p className="mt-1 text-xs text-[#64748B]">
            {analytics.approvedJobs} approved • {analytics.pendingJobs} pending
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Applications</span>
            <ClipboardCheck className="w-4 h-4 text-[#16A34A]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{analytics.totalApplications}</p>
          <p className="mt-1 text-xs text-[#64748B]">Submitted by students</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Student : Recruiter</span>
            <ShieldCheck className="w-4 h-4 text-[#D97706]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {analytics.totalStudents} : {analytics.totalRecruiters}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">{analytics.totalAdmins} admin accounts</p>
        </div>
      </div>

      {/* Role Distribution & Job Moderation Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-6">
          <h2 className="text-base font-semibold text-[#111827] mb-1">Role Distribution</h2>
          <p className="text-xs text-[#64748B] mb-4">Registered accounts by role</p>
          <div className="h-64 flex flex-col sm:flex-row items-center gap-4">
            <div className="w-full sm:w-2/3 h-60">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={roleData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {roleData.map((entry, idx) => (
                      <Cell key={entry.name} fill={ROLE_COLORS[idx % ROLE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 text-xs w-full sm:w-1/3">
              {roleData.map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2">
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

        <div className="card-surface p-6">
          <h2 className="text-base font-semibold text-[#111827] mb-1">Job Posting Moderation</h2>
          <p className="text-xs text-[#64748B] mb-4">Approved, pending, and rejected jobs</p>
          <div className="h-64 flex flex-col sm:flex-row items-center gap-4">
            <div className="w-full sm:w-2/3 h-60">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={jobApprovalData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {jobApprovalData.map((entry, idx) => (
                      <Cell key={entry.name} fill={JOB_COLORS[idx % JOB_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 text-xs w-full sm:w-1/3">
              {jobApprovalData.map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: JOB_COLORS[idx % JOB_COLORS.length] }}
                    />
                    {item.name}
                  </span>
                  <span className="font-semibold text-[#111827]">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Application Stages & Monthly Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-6">
          <h2 className="text-base font-semibold text-[#111827] mb-1">
            Application Stage Funnel
          </h2>
          <p className="text-xs text-[#64748B] mb-4">All applications by current pipeline stage</p>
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
          <h2 className="text-base font-semibold text-[#111827] mb-1">Monthly Activity</h2>
          <p className="text-xs text-[#64748B] mb-4">
            Users, jobs, and applications grouped by creation month
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.monthlyActivity || []}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="users" name="Users" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="jobs" name="Jobs" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                <Bar dataKey="applications" name="Applications" fill="#16A34A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
