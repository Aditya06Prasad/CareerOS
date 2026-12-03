import { useEffect, useState } from 'react';
import { Building2, CheckCircle2, ExternalLink, Globe, XCircle } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { SearchBar } from '../../components/common/SearchBar';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../hooks/useToast';
import { adminService } from '../../services/adminService';
import { formatDateShort } from '../../utils/formatters';

const VERIFICATION_BADGE = {
  APPROVED: 'success',
  PENDING: 'warning',
  REJECTED: 'danger',
};

export function AdminRecruitersPage() {
  const { showToast } = useToast();

  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [reviewTarget, setReviewTarget] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      adminService
        .getRecruiters({ q: search, status: statusFilter })
        .then((data) => {
          if (active) setRecruiters(Array.isArray(data) ? data : []);
        })
        .catch((err) => {
          if (active) {
            showToast({
              title: 'Failed to load recruiters',
              message: err.message,
              type: 'error',
            });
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
  }, [search, statusFilter, showToast]);

  const handleUpdateVerification = async (profileId, status, note = '') => {
    setSubmitting(true);
    try {
      const updated = await adminService.updateRecruiterVerification(profileId, status, note);
      setRecruiters((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setReviewTarget(null);
      setRemarks('');
      showToast({
        title: `Recruiter ${status.toLowerCase()}`,
        message: `${updated.companyName} marked as ${updated.verificationStatus}.`,
        type: 'success',
      });
    } catch (err) {
      showToast({ title: 'Verification update failed', message: err.message, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recruiter Verification"
        description="Review registered companies and approve or reject recruiter verification requests."
        badge={<Badge variant="purple">{recruiters.length} Companies</Badge>}
      />

      {/* Search & Filter */}
      <div className="card-surface p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search company, recruiter, or industry..."
          className="md:col-span-2"
        />
        <FilterDropdown
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: 'All Verification Statuses' },
            { value: 'PENDING', label: 'Pending' },
            { value: 'APPROVED', label: 'Approved' },
            { value: 'REJECTED', label: 'Rejected' },
          ]}
        />
      </div>

      {loading ? (
        <LoadingState rows={4} label="Loading registered companies..." />
      ) : recruiters.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No companies found"
          description="No registered recruiter profiles match your filters."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recruiters.map((rec) => (
            <div key={rec.id} className="card-surface p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-[#111827]">{rec.companyName}</h2>
                    <p className="text-xs text-[#64748B]">{rec.industry || 'Technology'}</p>
                  </div>
                  <Badge variant={VERIFICATION_BADGE[rec.verificationStatus] || 'neutral'}>
                    {rec.verificationStatus}
                  </Badge>
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-[#64748B]">
                  <p>
                    <span className="font-medium text-[#111827]">Contact:</span>{' '}
                    {rec.contactName} ({rec.contactEmail})
                  </p>
                  <p>
                    <span className="font-medium text-[#111827]">CIN / Reg ID:</span>{' '}
                    {rec.registrationNumber || 'Not provided'}
                  </p>
                  <p>
                    <span className="font-medium text-[#111827]">Headquarters:</span>{' '}
                    {rec.headquarters || '—'} • {rec.jobsCount} job postings
                  </p>
                  {rec.website && (
                    <a
                      href={rec.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#2563EB] hover:underline"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      {rec.website}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                {rec.verificationRemarks && (
                  <p className="mt-2.5 p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#64748B]">
                    Remarks: {rec.verificationRemarks}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                <span className="text-xs text-[#64748B]">
                  Registered: {formatDateShort(rec.createdAt)}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleUpdateVerification(rec.id, 'APPROVED', 'Verified by Placement Office')}
                    disabled={submitting || rec.verificationStatus === 'APPROVED'}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                    Approve
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      setReviewTarget(rec);
                      setRemarks(rec.verificationRemarks || '');
                    }}
                    disabled={submitting || rec.verificationStatus === 'REJECTED'}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject with Remarks Modal */}
      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={`Reject Verification — ${reviewTarget?.companyName || ''}`}
        subtitle="Provide a reason for rejecting this company verification request."
      >
        {reviewTarget && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Verification Remarks
              </label>
              <textarea
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="e.g., Registration ID or corporate domain could not be verified."
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setReviewTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                disabled={submitting}
                onClick={() => handleUpdateVerification(reviewTarget.id, 'REJECTED', remarks)}
              >
                {submitting ? 'Updating...' : 'Confirm Rejection'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
