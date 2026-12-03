import { useEffect, useMemo, useState } from 'react';
import { Briefcase, CheckCircle2, MapPin, Send } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { SearchBar } from '../../components/common/SearchBar';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../hooks/useToast';
import { jobService } from '../../services/jobService';
import { studentService } from '../../services/studentService';
import { formatCurrencyRange, formatDateShort } from '../../utils/formatters';

export function StudentJobsPage() {
  const { showToast } = useToast();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [skillFilter, setSkillFilter] = useState('');

  const [selectedJob, setSelectedJob] = useState(null);
  const [coverNote, setCoverNote] = useState('');
  const [applying, setApplying] = useState(false);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const data = await jobService.listJobs({
        q: search,
        location: locationFilter,
        jobType: typeFilter,
        skill: skillFilter,
      });
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast({ title: 'Unable to load jobs', message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadJobs, 200);
    return () => clearTimeout(timer);
  }, [search, locationFilter, typeFilter, skillFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const locationOptions = useMemo(() => {
    const unique = Array.from(new Set(jobs.map((j) => j.location).filter(Boolean)));
    return [{ value: 'all', label: 'All Locations' }, ...unique.map((l) => ({ value: l, label: l }))];
  }, [jobs]);

  const handleApply = async () => {
    if (!selectedJob) return;
    setApplying(true);
    try {
      await studentService.applyToJob(selectedJob.id, coverNote);
      setJobs((prev) =>
        prev.map((j) =>
          j.id === selectedJob.id
            ? { ...j, alreadyApplied: true, applicantsCount: (j.applicantsCount || 0) + 1 }
            : j
        )
      );
      setSelectedJob((prev) => (prev ? { ...prev, alreadyApplied: true } : prev));
      setCoverNote('');
      showToast({
        title: 'Application submitted',
        message: `Applied to ${selectedJob.title} at ${selectedJob.companyName}.`,
        type: 'success',
      });
    } catch (err) {
      showToast({ title: 'Application failed', message: err.message, type: 'error' });
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Opportunities"
        description="Browse approved openings, filter by location, job type, or skills, and apply directly."
        badge={<Badge variant="blue">{jobs.length} Openings</Badge>}
      />

      {/* Search & Filters */}
      <div className="card-surface p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search job title or company..."
          className="md:col-span-1"
        />
        <FilterDropdown
          value={locationFilter}
          onChange={setLocationFilter}
          options={locationOptions}
        />
        <FilterDropdown
          value={typeFilter}
          onChange={setTypeFilter}
          options={[
            { value: 'all', label: 'All Job Types' },
            { value: 'Full-Time', label: 'Full-Time' },
            { value: 'Internship', label: 'Internship' },
            { value: 'Part-Time', label: 'Part-Time' },
            { value: 'Contract', label: 'Contract' },
          ]}
        />
        <SearchBar
          value={skillFilter}
          onChange={setSkillFilter}
          placeholder="Filter by skill (e.g., React, Java)"
        />
      </div>

      {loading ? (
        <LoadingState rows={4} label="Loading job opportunities..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No matching jobs found"
          description="Try clearing your search or adjusting location, job type, and skill filters."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setLocationFilter('all');
                setTypeFilter('all');
                setSkillFilter('');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <div key={job.id} className="card-surface card-interactive p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#2563EB] font-bold text-sm flex items-center justify-center shrink-0">
                      {job.companyInitials || 'CO'}
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-[#111827]">{job.title}</h2>
                      <p className="text-xs font-medium text-[#64748B]">{job.companyName}</p>
                    </div>
                  </div>
                  {job.alreadyApplied ? (
                    <Badge variant="success">
                      <CheckCircle2 className="w-3 h-3" />
                      Applied
                    </Badge>
                  ) : (
                    <Badge variant="blue">{job.jobType}</Badge>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {job.location}
                  </span>
                  <span>• {job.workMode}</span>
                  <span>• {formatCurrencyRange(job.salaryMin, job.salaryMax, job.salaryUnit)}</span>
                </div>

                <p className="mt-3 text-sm text-[#64748B] line-clamp-2">{job.description}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(job.skills || []).map((skill) => (
                    <span
                      key={skill}
                      className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-slate-100 text-[#111827]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
                <span className="text-xs text-[#64748B]">
                  Deadline: {formatDateShort(job.deadline)}
                </span>
                <Button
                  variant={job.alreadyApplied ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={() => {
                    setSelectedJob(job);
                    setCoverNote('');
                  }}
                >
                  {job.alreadyApplied ? 'View Details' : 'View & Apply'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Job Details & Apply Modal */}
      <Modal
        isOpen={Boolean(selectedJob)}
        onClose={() => setSelectedJob(null)}
        title={selectedJob?.title || ''}
        subtitle={
          selectedJob
            ? `${selectedJob.companyName} • ${selectedJob.location} (${selectedJob.workMode})`
            : ''
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelectedJob(null)}>
              Close
            </Button>
            {selectedJob && !selectedJob.alreadyApplied && (
              <Button variant="primary" onClick={handleApply} disabled={applying}>
                <Send className="w-4 h-4" />
                {applying ? 'Submitting...' : 'Submit Application'}
              </Button>
            )}
          </>
        }
      >
        {selectedJob && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap gap-2">
              <Badge variant="blue">{selectedJob.jobType}</Badge>
              <Badge variant="purple">{selectedJob.experienceLevel || 'Fresher'}</Badge>
              <Badge variant="neutral">
                {formatCurrencyRange(selectedJob.salaryMin, selectedJob.salaryMax, selectedJob.salaryUnit)}
              </Badge>
              <Badge variant="neutral">{selectedJob.openings || 1} Openings</Badge>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1">
                Job Description
              </h3>
              <p className="text-[#111827] leading-relaxed">{selectedJob.description}</p>
            </div>

            {selectedJob.requirements && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1">
                  Requirements
                </h3>
                <p className="text-[#111827] leading-relaxed">{selectedJob.requirements}</p>
              </div>
            )}

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
                Required Skills
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(selectedJob.skills || []).map((sk) => (
                  <Badge key={sk} variant="neutral">
                    {sk}
                  </Badge>
                ))}
              </div>
            </div>

            {!selectedJob.alreadyApplied ? (
              <div className="pt-3 border-t border-[#E2E8F0]">
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Cover Note (Optional)
                </label>
                <textarea
                  rows={3}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Share a brief note highlighting why you're a strong fit..."
                  className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                />
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#16A34A] font-medium">
                You have already applied to this position. Track status updates in My Applications.
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
