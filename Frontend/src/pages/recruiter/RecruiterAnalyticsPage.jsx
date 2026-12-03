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
import { BarChart3, Briefcase, CheckCircle2, ClipboardCheck, Users } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../hooks/useToast';
import { recruiterService } from '../../services/recruiterService';

const PIE_COLORS = ['#2563EB', '#D97706', '#7C3AED', '#16A34A', '#DC2626'];

export function RecruiterAnalyticsPage() {
  const { showToast } = useToast();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    recruiterService
      .getAnalytics()
      .then((data) => {
        if (active) setAnalytics(data);
      })
      .catch((err) => {
        if (active) {
          showToast({
            title: 'Failed to load analytics',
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
    return <LoadingState rows={5} label="Computing recruiter hiring analytics..." />;
  }

  if (!analytics) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No analytics data available"
        description="Post jobs and receive student applications to view live hiring metrics."
      />
    );
  }

  const distributionData = Object.entries(analytics.statusDistribution || {}).map(
    ([name, value]) => ({ name, value })
  );

  const jobChartData = (analytics.jobStats || []).map((item) => ({
    title: item.jobTitle.length > 22 ? `${item.jobTitle.slice(0, 20)}…` : item.jobTitle,
    applications: item.totalApplications,
    shortlisted: item.shortlistedCount,
    interviews: item.interviewCount,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recruiter Analytics"
        description="Real-time job application statistics and candidate pipeline distribution."
        badge={<Badge variant="purple">Live Hiring Metrics</Badge>}
      />

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Total Jobs</span>
            <Briefcase className="w-4 h-4 text-[#2563EB]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{analytics.totalJobs}</p>
          <p className="mt-1 text-xs text-[#64748B]">{analytics.activeJobs} active postings</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Total Applications</span>
            <ClipboardCheck className="w-4 h-4 text-[#7C3AED]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{analytics.totalApplications}</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Shortlisted</span>
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{analytics.shortlistedCount}</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Interview Stage</span>
            <Users className="w-4 h-4 text-[#D97706]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{analytics.interviewCount}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-6">
          <h2 className="text-base font-semibold text-[#111827] mb-1">
            Applications per Job Posting
          </h2>
          <p className="text-xs text-[#64748B] mb-4">
            Total applicants vs. shortlisted and interview counts
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={jobChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="title" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="applications" name="Applications" fill="#2563EB" radius={[6, 6, 0, 0]} />
                <Bar dataKey="shortlisted" name="Shortlisted" fill="#7C3AED" radius={[6, 6, 0, 0]} />
                <Bar dataKey="interviews" name="Interview" fill="#16A34A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-6">
          <h2 className="text-base font-semibold text-[#111827] mb-1">
            Candidate Status Distribution
          </h2>
          <p className="text-xs text-[#64748B] mb-4">Breakdown across every application stage</p>
          <div className="h-72 flex flex-col sm:flex-row items-center gap-4">
            <div className="w-full sm:w-2/3 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={88}
                    paddingAngle={3}
                  >
                    {distributionData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 text-xs w-full sm:w-1/3">
              {distributionData.map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[#111827]">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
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

      {/* Breakdown Table */}
      <div className="card-surface p-6">
        <h2 className="text-base font-semibold text-[#111827] mb-4">Per-Job Statistics</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[11px] uppercase tracking-wider text-[#64748B]">
                <th className="py-2.5 pr-4">Job Title</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4">Total Apps</th>
                <th className="py-2.5 px-4">Shortlisted</th>
                <th className="py-2.5 px-4">Interviews</th>
                <th className="py-2.5 pl-4">Rejected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {(analytics.jobStats || []).map((row) => (
                <tr key={row.jobId}>
                  <td className="py-3 pr-4 font-semibold text-[#111827]">{row.jobTitle}</td>
                  <td className="py-3 px-4">
                    <Badge variant={row.status === 'ACTIVE' ? 'blue' : 'neutral'}>
                      {row.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4">{row.totalApplications}</td>
                  <td className="py-3 px-4 text-[#7C3AED] font-medium">{row.shortlistedCount}</td>
                  <td className="py-3 px-4 text-[#16A34A] font-medium">{row.interviewCount}</td>
                  <td className="py-3 pl-4 text-[#DC2626] font-medium">{row.rejectedCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
