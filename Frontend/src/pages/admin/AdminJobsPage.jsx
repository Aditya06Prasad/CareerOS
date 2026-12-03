import { useEffect, useState } from 'react';
import { Briefcase, CheckCircle2, Trash2, XCircle } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { SearchBar } from '../../components/common/SearchBar';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { useToast } from '../../hooks/useToast';
import { adminService } from '../../services/adminService';
import { formatCurrencyRange, formatDateShort } from '../../utils/formatters';

const APPROVAL_BADGE = {
  APPROVED: 'success',
  PENDING: 'warning',
  REJECTED: 'danger',
};

export function AdminJobsPage() {
  const { showToast } = useToast();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [approvalFilter, setApprovalFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      adminService
        .getJobs({ q: search, approvalStatus: approvalFilter })
        .then((data) => {
          if (active) setJobs(Array.isArray(data) ? data : []);
        })
        .catch((err) => {
          if (active) {
            showToast({ title: 'Failed to load jobs', message: err.message, type: 'error' });
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, approvalFilter, showToast]);

  const handleApproval = async (job, nextApproval) => {
    try {
      const updated = await adminService.updateJobApproval(
        job.id,
        nextApproval,
        nextApproval === 'APPROVED' ? 'Approved by Placement Office' : 'Rejected during moderation'
      );
      setJobs((prev) => prev.map((j) => (j.id === updated.id ? updated : j)));
      showToast({
        title: `Job ${nextApproval.toLowerCase()}`,
        message: `${job.title} is now ${updated.approvalStatus}.`,
        type: 'success',
      });
    } catch (err) {
      showToast({ title: 'Moderation failed', message: err.message, type: 'error' });
    }
  };

  const handleRemoveJob = async () => {
    if (!deleteTarget) return;
    try {
      await adminService.removeJob(deleteTarget.id);
      setJobs((prev) => prev.filter((j) => j.id !== deleteTarget.id));
      showToast({
        title: 'Job removed',
        message: `${deleteTarget.title} has been deleted from the platform.`,
        type: 'info',
      });
    } catch (err) {
      showToast({ title: 'Remove failed', message: err.message, type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Moderation"
        description="Inspect all job postings across recruiters, approve or reject pending listings, and remove inappropriate jobs."
        badge={<Badge variant="blue">{jobs.length} Total Listings</Badge>}
      />

      {/* Search & Filter */}
      <div className="card-surface p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search job title, company, or location..."
          className="md:col-span-2"
        />
        <FilterDropdown
          value={approvalFilter}
          onChange={setApprovalFilter}
          options={[
            { value: 'all', label: 'All Approval Statuses' },
            { value: 'PENDING', label: 'Pending Review' },
            { value: 'APPROVED', label: 'Approved' },
            { value: 'REJECTED', label: 'Rejected' },
          ]}
        />
      </div>

      {loading ? (
        <LoadingState rows={5} label="Loading all job postings..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No matching job postings"
          description="No listings match your current search or moderation filter."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setApprovalFilter('all');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3.5 px-5">Job Posting</th>
                  <th className="py-3.5 px-4">Compensation &amp; Location</th>
                  <th className="py-3.5 px-4">Applicants</th>
                  <th className="py-3.5 px-4">Approval</th>
                  <th className="py-3.5 px-4">Posted</th>
                  <th className="py-3.5 px-5 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-4 px-5">
                      <p className="font-semibold text-[#111827]">{job.title}</p>
                      <p className="text-xs text-[#64748B]">
                        {job.companyName} • {job.jobType} ({job.status})
                      </p>
                    </td>
                    <td className="py-4 px-4 text-xs text-[#64748B]">
                      <p className="text-[#111827] font-medium">
                        {formatCurrencyRange(job.salaryMin, job.salaryMax, job.salaryUnit)}
                      </p>
                      <p>{job.location}</p>
                    </td>
                    <td className="py-4 px-4 text-xs font-semibold text-[#111827]">
                      {job.applicantsCount || 0}
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant={APPROVAL_BADGE[job.approvalStatus] || 'neutral'}>
                        {job.approvalStatus}
                      </Badge>
                    </td>
                    <td className="py-4 px-4 text-xs text-[#64748B]">
                      {formatDateShort(job.createdAt)}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleApproval(job, 'APPROVED')}
                          disabled={job.approvalStatus === 'APPROVED'}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                          Approve
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleApproval(job, 'REJECTED')}
                          disabled={job.approvalStatus === 'REJECTED'}
                        >
                          <XCircle className="w-3.5 h-3.5 text-[#D97706]" />
                          Reject
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setDeleteTarget(job)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleRemoveJob}
        title="Remove Job Listing"
        message={`Permanently remove "${deleteTarget?.title}" by ${deleteTarget?.companyName}? Associated applications will also be deleted.`}
        confirmLabel="Remove Listing"
        variant="danger"
      />
    </div>
  );
}
