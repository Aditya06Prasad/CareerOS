import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, ClipboardCheck, FileText, XCircle } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../hooks/useToast';
import { recruiterService } from '../../services/recruiterService';
import { formatDateShort } from '../../utils/formatters';

const STATUS_BADGE = {
  APPLIED: 'blue',
  UNDER_REVIEW: 'warning',
  SHORTLISTED: 'purple',
  INTERVIEW: 'success',
  REJECTED: 'danger',
};

const STATUS_OPTIONS = [
  { value: 'APPLIED', label: 'Applied' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'SHORTLISTED', label: 'Shortlisted' },
  { value: 'INTERVIEW', label: 'Interview' },
  { value: 'REJECTED', label: 'Rejected' },
];

export function RecruiterApplicationsPage() {
  const { showToast } = useToast();

  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jobFilter, setJobFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    status: 'UNDER_REVIEW',
    interviewDate: '',
    recruiterNotes: '',
  });
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      recruiterService.getJobs(),
      recruiterService.getApplications({ jobId: jobFilter, status: statusFilter }),
    ])
      .then(([jobList, appList]) => {
        if (active) {
          setJobs(Array.isArray(jobList) ? jobList : []);
          setApplications(Array.isArray(appList) ? appList : []);
        }
      })
      .catch((err) => {
        if (active) {
          showToast({
            title: 'Error loading applications',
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
  }, [jobFilter, statusFilter, showToast]);

  const handleQuickStatus = async (app, nextStatus) => {
    try {
      const updated = await recruiterService.updateApplicationStatus(app.id, {
        status: nextStatus,
      });
      setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      showToast({
        title: 'Status updated',
        message: `${app.studentName} marked as ${updated.statusLabel}.`,
        type: 'success',
      });
    } catch (err) {
      showToast({ title: 'Update failed', message: err.message, type: 'error' });
    }
  };

  const openReviewModal = (app) => {
    setReviewTarget(app);
    setReviewForm({
      status: app.status || 'UNDER_REVIEW',
      interviewDate: app.interviewDate || '',
      recruiterNotes: app.recruiterNotes || '',
    });
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setUpdating(true);
    try {
      const updated = await recruiterService.updateApplicationStatus(reviewTarget.id, reviewForm);
      setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      setReviewTarget(null);
      showToast({
        title: 'Application updated',
        message: `Updated ${updated.studentName} to ${updated.statusLabel}.`,
        type: 'success',
      });
    } catch (err) {
      showToast({ title: 'Save failed', message: err.message, type: 'error' });
    } finally {
      setUpdating(false);
    }
  };

  const handleViewResume = async (app) => {
    try {
      const blob = await recruiterService.downloadCandidateResumeBlob(app.studentId);
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (err) {
      showToast({ title: 'Resume unavailable', message: err.message, type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Application Management"
        description="Review applications per job posting, update candidate pipeline stages, shortlist, or reject applicants."
        badge={<Badge variant="purple">{applications.length} Applications</Badge>}
      />

      {/* Filters */}
      <div className="card-surface p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        <FilterDropdown
          value={jobFilter}
          onChange={setJobFilter}
          options={[
            { value: 'all', label: 'All Job Postings' },
            ...jobs.map((j) => ({ value: j.id, label: j.title })),
          ]}
        />
        <FilterDropdown
          value={statusFilter}
          onChange={setStatusFilter}
          options={[{ value: 'all', label: 'All Application Statuses' }, ...STATUS_OPTIONS]}
        />
      </div>

      {loading ? (
        <LoadingState rows={5} label="Loading applications..." />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No applications found"
          description="No applications match your current job or status filter."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setJobFilter('all');
                setStatusFilter('all');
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
                  <th className="py-3.5 px-5">Candidate</th>
                  <th className="py-3.5 px-4">Job Posting</th>
                  <th className="py-3.5 px-4">Applied</th>
                  <th className="py-3.5 px-4">Resume</th>
                  <th className="py-3.5 px-4">Stage</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-4 px-5">
                      <p className="font-semibold text-[#111827]">{app.studentName}</p>
                      <p className="text-xs text-[#64748B]">{app.studentEmail}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-medium text-[#111827]">{app.jobTitle}</p>
                      {app.interviewDate && (
                        <p className="text-[11px] text-[#7C3AED] inline-flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3" />
                          {app.interviewDate}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-4 text-xs text-[#64748B]">
                      {formatDateShort(app.appliedAt)}
                    </td>
                    <td className="py-4 px-4 text-xs">
                      {app.resumeFileName ? (
                        <button
                          type="button"
                          onClick={() => handleViewResume(app)}
                          className="inline-flex items-center gap-1 text-[#2563EB] font-medium hover:underline cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          View PDF
                        </button>
                      ) : (
                        <span className="text-[#64748B]">None</span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant={STATUS_BADGE[app.status] || 'neutral'}>
                        {app.statusLabel || app.status}
                      </Badge>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleQuickStatus(app, 'SHORTLISTED')}
                          disabled={app.status === 'SHORTLISTED'}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                          Shortlist
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleQuickStatus(app, 'REJECTED')}
                          disabled={app.status === 'REJECTED'}
                        >
                          <XCircle className="w-3.5 h-3.5 text-[#DC2626]" />
                          Reject
                        </Button>
                        <Button variant="primary" size="sm" onClick={() => openReviewModal(app)}>
                          Update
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

      {/* Detailed Status & Interview Modal */}
      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={`Update Application — ${reviewTarget?.studentName || ''}`}
        subtitle={reviewTarget?.jobTitle || ''}
      >
        {reviewTarget && (
          <form onSubmit={handleSaveReview} className="space-y-4">
            {reviewTarget.coverNote && (
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
                <span className="font-semibold text-[#111827] block mb-1">
                  Candidate Cover Note:
                </span>
                <p className="text-[#64748B]">{reviewTarget.coverNote}</p>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Application Status
              </label>
              <select
                value={reviewForm.status}
                onChange={(e) => setReviewForm((p) => ({ ...p, status: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl bg-white"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Interview Date / Time (Optional)
              </label>
              <input
                type="text"
                value={reviewForm.interviewDate}
                onChange={(e) => setReviewForm((p) => ({ ...p, interviewDate: e.target.value }))}
                placeholder="e.g., 2026-12-10 11:00 AM"
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Recruiter Notes
              </label>
              <textarea
                rows={3}
                value={reviewForm.recruiterNotes}
                onChange={(e) => setReviewForm((p) => ({ ...p, recruiterNotes: e.target.value }))}
                placeholder="Share evaluation feedback or next-round instructions..."
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
              <Button type="button" variant="secondary" onClick={() => setReviewTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={updating}>
                {updating ? 'Saving...' : 'Save Status'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
