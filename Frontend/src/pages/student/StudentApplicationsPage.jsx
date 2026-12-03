import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  ClipboardCheck,
  Eye,
  FileText,
  ArrowRight,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { SearchBar } from '../../components/common/SearchBar';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../hooks/useToast';
import { studentService } from '../../services/studentService';
import { formatDateShort } from '../../utils/formatters';

const STATUS_BADGE_VARIANTS = {
  APPLIED: 'blue',
  UNDER_REVIEW: 'warning',
  SHORTLISTED: 'purple',
  INTERVIEW: 'success',
  REJECTED: 'danger',
};

const STATUS_FILTERS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'APPLIED', label: 'Applied' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'SHORTLISTED', label: 'Shortlisted' },
  { value: 'INTERVIEW', label: 'Interview' },
  { value: 'REJECTED', label: 'Rejected' },
];

export function StudentApplicationsPage() {
  const { showToast } = useToast();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedApp, setSelectedApp] = useState(null);

  useEffect(() => {
    let active = true;
    studentService
      .getApplications()
      .then((data) => {
        if (active) setApplications(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) {
          showToast({
            title: 'Failed to load applications',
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
      const matchesQuery =
        !q ||
        app.jobTitle?.toLowerCase().includes(q) ||
        app.companyName?.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [applications, search, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: applications.length,
      inProgress: applications.filter((a) =>
        ['APPLIED', 'UNDER_REVIEW'].includes(a.status)
      ).length,
      shortlistedOrInterview: applications.filter((a) =>
        ['SHORTLISTED', 'INTERVIEW'].includes(a.status)
      ).length,
      rejected: applications.filter((a) => a.status === 'REJECTED').length,
    };
  }, [applications]);

  if (loading) {
    return <LoadingState rows={5} label="Loading your job applications..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Applications"
        description="Track every job you applied to across Applied, Under Review, Shortlisted, Interview, and Rejected stages."
        badge={<Badge variant="blue">{applications.length} Total</Badge>}
        actions={
          <Link to="/student/jobs">
            <Button variant="primary">
              Browse Jobs
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        }
      />

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-4">
          <p className="text-xs font-medium text-[#64748B]">Total Applied</p>
          <p className="mt-1.5 text-2xl font-bold text-[#111827]">{counts.total}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs font-medium text-[#64748B]">Applied / Under Review</p>
          <p className="mt-1.5 text-2xl font-bold text-[#2563EB]">{counts.inProgress}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs font-medium text-[#64748B]">Shortlisted / Interview</p>
          <p className="mt-1.5 text-2xl font-bold text-[#16A34A]">
            {counts.shortlistedOrInterview}
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs font-medium text-[#64748B]">Rejected</p>
          <p className="mt-1.5 text-2xl font-bold text-[#DC2626]">{counts.rejected}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card-surface p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by job title or company..."
          className="md:col-span-2"
        />
        <FilterDropdown
          value={statusFilter}
          onChange={setStatusFilter}
          options={STATUS_FILTERS}
        />
      </div>

      {/* Table / List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title={applications.length === 0 ? 'No applications submitted yet' : 'No matching applications'}
          description={
            applications.length === 0
              ? 'Explore active openings and submit your first job application.'
              : 'Try adjusting your search query or status filter.'
          }
          action={
            applications.length === 0 ? (
              <Link to="/student/jobs">
                <Button variant="primary">Explore Jobs</Button>
              </Link>
            ) : (
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                }}
              >
                Reset Filters
              </Button>
            )
          }
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3.5 px-5">Role &amp; Company</th>
                  <th className="py-3.5 px-4">Applied On</th>
                  <th className="py-3.5 px-4">Resume</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Interview Schedule</th>
                  <th className="py-3.5 px-5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                          <Briefcase className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-[#111827]">{app.jobTitle}</p>
                          <p className="text-xs text-[#64748B]">{app.companyName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-xs text-[#64748B]">
                      {formatDateShort(app.appliedAt)}
                    </td>
                    <td className="py-4 px-4 text-xs text-[#64748B]">
                      {app.resumeFileName ? (
                        <span className="inline-flex items-center gap-1 text-[#111827]">
                          <FileText className="w-3.5 h-3.5 text-[#2563EB]" />
                          <span className="truncate max-w-[160px]">{app.resumeFileName}</span>
                        </span>
                      ) : (
                        'Profile only'
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant={STATUS_BADGE_VARIANTS[app.status] || 'neutral'}>
                        {app.statusLabel || app.status}
                      </Badge>
                    </td>
                    <td className="py-4 px-4 text-xs text-[#64748B]">
                      {app.interviewDate ? (
                        <span className="inline-flex items-center gap-1 text-[#7C3AED] font-medium">
                          <Calendar className="w-3.5 h-3.5" />
                          {app.interviewDate}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setSelectedApp(app)}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Inspect
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Application Detail Modal */}
      <Modal
        isOpen={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={selectedApp?.jobTitle || ''}
        subtitle={selectedApp?.companyName || ''}
        footer={
          <Button variant="secondary" onClick={() => setSelectedApp(null)}>
            Close
          </Button>
        }
      >
        {selectedApp && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={STATUS_BADGE_VARIANTS[selectedApp.status] || 'neutral'}>
                {selectedApp.statusLabel || selectedApp.status}
              </Badge>
              <span className="text-xs text-[#64748B]">
                Applied on {formatDateShort(selectedApp.appliedAt)}
              </span>
            </div>

            {selectedApp.interviewDate && (
              <div className="p-3.5 rounded-xl bg-violet-50 border border-violet-200 text-xs text-[#7C3AED]">
                <span className="font-semibold">Scheduled Interview:</span>{' '}
                {selectedApp.interviewDate}
              </div>
            )}

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1">
                Submitted Cover Note
              </h3>
              <p className="text-[#111827] bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
                {selectedApp.coverNote || 'No cover note was included with this application.'}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1">
                Recruiter Feedback / Notes
              </h3>
              <p className="text-[#111827] bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
                {selectedApp.recruiterNotes || 'No recruiter remarks recorded yet.'}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
