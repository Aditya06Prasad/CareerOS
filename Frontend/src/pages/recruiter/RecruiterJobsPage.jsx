import { useEffect, useState } from 'react';
import { Briefcase, Edit3, MapPin, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { useToast } from '../../hooks/useToast';
import { recruiterService } from '../../services/recruiterService';
import { formatCurrencyRange, formatDateShort } from '../../utils/formatters';
import { validateRequired } from '../../utils/validators';

const EMPTY_JOB_FORM = {
  title: '',
  description: '',
  requirements: '',
  skillsText: '',
  location: '',
  workMode: 'Hybrid',
  jobType: 'Full-Time',
  experienceLevel: 'Fresher',
  salaryMin: '',
  salaryMax: '',
  salaryUnit: 'LPA',
  openings: 1,
  deadline: '',
  status: 'ACTIVE',
};

const APPROVAL_BADGE = {
  APPROVED: 'success',
  PENDING: 'warning',
  REJECTED: 'danger',
};

export function RecruiterJobsPage() {
  const { showToast } = useToast();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [form, setForm] = useState(EMPTY_JOB_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    let active = true;
    recruiterService
      .getJobs()
      .then((data) => {
        if (active) setJobs(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) showToast({ title: 'Error loading jobs', message: err.message, type: 'error' });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const openCreateModal = () => {
    setEditingJob(null);
    setForm(EMPTY_JOB_FORM);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (job) => {
    setEditingJob(job);
    setForm({
      title: job.title || '',
      description: job.description || '',
      requirements: job.requirements || '',
      skillsText: (job.skills || []).join(', '),
      location: job.location || '',
      workMode: job.workMode || 'Hybrid',
      jobType: job.jobType || 'Full-Time',
      experienceLevel: job.experienceLevel || 'Fresher',
      salaryMin: job.salaryMin ?? '',
      salaryMax: job.salaryMax ?? '',
      salaryUnit: job.salaryUnit || 'LPA',
      openings: job.openings || 1,
      deadline: job.deadline || '',
      status: job.status || 'ACTIVE',
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next = {};
    const titleErr = validateRequired(form.title, 'Job title');
    const descErr = validateRequired(form.description, 'Job description');
    const locErr = validateRequired(form.location, 'Location');
    if (titleErr) next.title = titleErr;
    if (descErr) next.description = descErr;
    if (locErr) next.location = locErr;
    if (!form.openings || Number(form.openings) < 1) {
      next.openings = 'Openings must be at least 1.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title,
      description: form.description,
      requirements: form.requirements,
      skills: form.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      location: form.location,
      workMode: form.workMode,
      jobType: form.jobType,
      experienceLevel: form.experienceLevel,
      salaryMin: form.salaryMin !== '' ? Number(form.salaryMin) : null,
      salaryMax: form.salaryMax !== '' ? Number(form.salaryMax) : null,
      salaryUnit: form.salaryUnit,
      openings: Number(form.openings) || 1,
      deadline: form.deadline,
      status: form.status,
    };

    setSaving(true);
    try {
      if (editingJob) {
        const updated = await recruiterService.updateJob(editingJob.id, payload);
        setJobs((prev) => prev.map((j) => (j.id === updated.id ? updated : j)));
        showToast({ title: 'Job updated', message: `${updated.title} saved.`, type: 'success' });
      } else {
        const created = await recruiterService.createJob(payload);
        setJobs((prev) => [created, ...prev]);
        showToast({
          title: 'Job published',
          message: `${created.title} has been published.`,
          type: 'success',
        });
      }
      setModalOpen(false);
    } catch (err) {
      showToast({ title: 'Save failed', message: err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteJob = async () => {
    if (!deleteTarget) return;
    try {
      await recruiterService.deleteJob(deleteTarget.id);
      setJobs((prev) => prev.filter((j) => j.id !== deleteTarget.id));
      showToast({
        title: 'Job deleted',
        message: `${deleteTarget.title} has been removed.`,
        type: 'info',
      });
    } catch (err) {
      showToast({ title: 'Delete failed', message: err.message, type: 'error' });
    }
  };

  if (loading) {
    return <LoadingState rows={4} label="Loading your job postings..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Management"
        description="Create, edit, publish, and manage job openings, required skills, salary ranges, and locations."
        badge={<Badge variant="purple">{jobs.length} Postings</Badge>}
        actions={
          <Button variant="primary" onClick={openCreateModal}>
            <Plus className="w-4 h-4" />
            Post New Job
          </Button>
        }
      />

      {jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No job postings yet"
          description="Create your first job opening so students can discover and apply."
          action={
            <Button variant="primary" onClick={openCreateModal}>
              <Plus className="w-4 h-4" />
              Create Job Posting
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <div key={job.id} className="card-surface p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-[#111827]">{job.title}</h2>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      {job.jobType} • {job.workMode} • {job.openings} openings
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant={job.status === 'ACTIVE' ? 'blue' : 'neutral'}>
                      {job.status}
                    </Badge>
                    <Badge variant={APPROVAL_BADGE[job.approvalStatus] || 'neutral'}>
                      {job.approvalStatus}
                    </Badge>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {job.location}
                  </span>
                  <span>
                    • {formatCurrencyRange(job.salaryMin, job.salaryMax, job.salaryUnit)}
                  </span>
                  <span>• {job.applicantsCount || 0} applicants</span>
                </div>

                <p className="mt-2.5 text-sm text-[#64748B] line-clamp-2">{job.description}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(job.skills || []).map((sk) => (
                    <span
                      key={sk}
                      className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-slate-100 text-[#111827]"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
                <span className="text-xs text-[#64748B]">
                  Deadline: {formatDateShort(job.deadline)}
                </span>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" onClick={() => openEditModal(job)}>
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => setDeleteTarget(job)}>
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Job Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingJob ? 'Edit Job Posting' : 'Create Job Posting'}
        subtitle="Fill in the role details, required skills, and compensation."
        size="lg"
      >
        <form onSubmit={handleSaveJob} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#111827] mb-1">Job Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., Full Stack Software Engineer"
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
              {errors.title && <p className="mt-1 text-xs text-[#DC2626]">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">Location *</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                placeholder="Bengaluru, Karnataka"
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
              {errors.location && <p className="mt-1 text-xs text-[#DC2626]">{errors.location}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">Work Mode</label>
              <select
                value={form.workMode}
                onChange={(e) => setForm((p) => ({ ...p, workMode: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl bg-white"
              >
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">Job Type</label>
              <select
                value={form.jobType}
                onChange={(e) => setForm((p) => ({ ...p, jobType: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl bg-white"
              >
                <option value="Full-Time">Full-Time</option>
                <option value="Internship">Internship</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Contract">Contract</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Experience Level
              </label>
              <input
                type="text"
                value={form.experienceLevel}
                onChange={(e) => setForm((p) => ({ ...p, experienceLevel: e.target.value }))}
                placeholder="Fresher / 0–2 Years"
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 sm:col-span-2">
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">
                  Min Salary
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={form.salaryMin}
                  onChange={(e) => setForm((p) => ({ ...p, salaryMin: e.target.value }))}
                  placeholder="10"
                  className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">
                  Max Salary
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={form.salaryMax}
                  onChange={(e) => setForm((p) => ({ ...p, salaryMax: e.target.value }))}
                  placeholder="16"
                  className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">Unit</label>
                <select
                  value={form.salaryUnit}
                  onChange={(e) => setForm((p) => ({ ...p, salaryUnit: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl bg-white"
                >
                  <option value="LPA">LPA</option>
                  <option value="Month">Month</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">Openings *</label>
              <input
                type="number"
                min="1"
                value={form.openings}
                onChange={(e) => setForm((p) => ({ ...p, openings: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
              {errors.openings && <p className="mt-1 text-xs text-[#DC2626]">{errors.openings}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Application Deadline
              </label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm((p) => ({ ...p, deadline: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Required Skills (comma-separated)
              </label>
              <input
                type="text"
                value={form.skillsText}
                onChange={(e) => setForm((p) => ({ ...p, skillsText: e.target.value }))}
                placeholder="React, Java, Spring Boot, MongoDB"
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Listing Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl bg-white"
              >
                <option value="ACTIVE">Active (Accepting Applications)</option>
                <option value="CLOSED">Closed</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Job Description *
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Role responsibilities, team focus, and impact..."
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-[#DC2626]">{errors.description}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Requirements
              </label>
              <textarea
                rows={2}
                value={form.requirements}
                onChange={(e) => setForm((p) => ({ ...p, requirements: e.target.value }))}
                placeholder="Degree, coursework, or minimum qualifications..."
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : editingJob ? 'Save Changes' : 'Publish Job'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteJob}
        title="Delete Job Posting"
        message={`Delete "${deleteTarget?.title}"? Existing applications for this posting will also be removed.`}
        confirmLabel="Delete Job"
        variant="danger"
      />
    </div>
  );
}
