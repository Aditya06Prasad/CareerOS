import { useEffect, useState } from 'react';
import {
  Download,
  ExternalLink,
  Eye,
  FileText,
  GraduationCap,
  Users,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { SearchBar } from '../../components/common/SearchBar';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { ProfileAvatar } from '../../components/common/ProfileAvatar';
import { useToast } from '../../hooks/useToast';
import { recruiterService } from '../../services/recruiterService';

export function RecruiterCandidatesPage() {
  const { showToast } = useToast();

  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [expFilter, setExpFilter] = useState('all');
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      recruiterService
        .getCandidates({ q: search, skill: skillFilter, experience: expFilter })
        .then((data) => {
          if (active) setCandidates(Array.isArray(data) ? data : []);
        })
        .catch((err) => {
          if (active) {
            showToast({
              title: 'Failed to load candidates',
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
  }, [search, skillFilter, expFilter, showToast]);

  const handleViewOrDownloadResume = async (candidate, download = false) => {
    try {
      const blob = await recruiterService.downloadCandidateResumeBlob(candidate.studentId);
      const url = URL.createObjectURL(blob);
      if (download) {
        const a = document.createElement('a');
        a.href = url;
        a.download = candidate.resumeFileName || `${candidate.fullName}_Resume.pdf`;
        a.click();
      } else {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
      window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (err) {
      showToast({ title: 'Resume unavailable', message: err.message, type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Candidate Management"
        description="Search and filter applicants by skills and experience, and inspect full student profiles and resumes."
        badge={<Badge variant="purple">{candidates.length} Applicants</Badge>}
      />

      {/* Search & Filters */}
      <div className="card-surface p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search name, email, college, or target role..."
        />
        <SearchBar
          value={skillFilter}
          onChange={setSkillFilter}
          placeholder="Filter by skill (e.g., Java, React)"
        />
        <FilterDropdown
          value={expFilter}
          onChange={setExpFilter}
          options={[
            { value: 'all', label: 'All Experience Levels' },
            { value: 'experienced', label: 'Has Internship / Experience' },
            { value: 'fresher', label: 'Fresher (No Prior Work)' },
          ]}
        />
      </div>

      {loading ? (
        <LoadingState rows={4} label="Loading applicant profiles..." />
      ) : candidates.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching candidates found"
          description="Applicants will appear here once students apply to your job postings, or try clearing filters."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setSkillFilter('');
                setExpFilter('all');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {candidates.map((cand) => (
            <div
              key={cand.studentId}
              className="card-surface p-5 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <ProfileAvatar name={cand.fullName} size="md" />
                    <div>
                      <h2 className="text-base font-semibold text-[#111827]">{cand.fullName}</h2>
                      <p className="text-xs text-[#64748B]">{cand.email}</p>
                    </div>
                  </div>
                  <Badge variant={cand.hasResume ? 'success' : 'neutral'}>
                    {cand.hasResume ? 'PDF Resume' : 'No Resume'}
                  </Badge>
                </div>

                <div className="mt-3 text-xs text-[#64748B] space-y-1">
                  <p className="flex items-center gap-1.5 text-[#111827] font-medium">
                    <GraduationCap className="w-3.5 h-3.5 text-[#2563EB]" />
                    {cand.degree || 'B.Tech'} {cand.branch ? `• ${cand.branch}` : ''}
                    {cand.cgpa ? ` • CGPA ${cand.cgpa}` : ''}
                  </p>
                  {cand.college && <p>{cand.college}</p>}
                  <p>
                    Applied to: {(cand.appliedJobTitles || []).join(', ') || '—'}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(cand.technicalSkills || []).slice(0, 6).map((sk, idx) => (
                    <span
                      key={`${sk.name}-${idx}`}
                      className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-slate-100 text-[#111827]"
                    >
                      {sk.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                <span className="text-xs text-[#64748B]">
                  {(cand.experiences || []).length} experience entries •{' '}
                  {(cand.projects || []).length} projects
                </span>
                <div className="flex items-center gap-2">
                  {cand.hasResume && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleViewOrDownloadResume(cand, false)}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Resume
                    </Button>
                  )}
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setSelectedCandidate(cand)}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Profile
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Candidate Full Profile Modal */}
      <Modal
        isOpen={Boolean(selectedCandidate)}
        onClose={() => setSelectedCandidate(null)}
        title={selectedCandidate?.fullName || ''}
        subtitle={`${selectedCandidate?.targetRole || 'Candidate'} • ${selectedCandidate?.email || ''}`}
        size="lg"
        footer={
          <>
            {selectedCandidate?.hasResume && (
              <Button
                variant="secondary"
                onClick={() => handleViewOrDownloadResume(selectedCandidate, true)}
              >
                <Download className="w-4 h-4" />
                Download Resume PDF
              </Button>
            )}
            <Button variant="primary" onClick={() => setSelectedCandidate(null)}>
              Close
            </Button>
          </>
        }
      >
        {selectedCandidate && (
          <div className="space-y-5 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
              <div>
                <span className="text-[#64748B]">College:</span>{' '}
                <span className="font-medium text-[#111827]">
                  {selectedCandidate.college || '—'}
                </span>
              </div>
              <div>
                <span className="text-[#64748B]">Degree &amp; Branch:</span>{' '}
                <span className="font-medium text-[#111827]">
                  {selectedCandidate.degree} {selectedCandidate.branch}
                </span>
              </div>
              <div>
                <span className="text-[#64748B]">Graduation / CGPA:</span>{' '}
                <span className="font-medium text-[#111827]">
                  {selectedCandidate.graduationYear || '—'} • {selectedCandidate.cgpa || '—'}
                </span>
              </div>
              <div>
                <span className="text-[#64748B]">Location / Phone:</span>{' '}
                <span className="font-medium text-[#111827]">
                  {selectedCandidate.location || '—'} {selectedCandidate.phone ? `• ${selectedCandidate.phone}` : ''}
                </span>
              </div>
            </div>

            {selectedCandidate.bio && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1">
                  Summary
                </h3>
                <p className="text-[#111827]">{selectedCandidate.bio}</p>
              </div>
            )}

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                Technical Skills
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(selectedCandidate.technicalSkills || []).map((sk, idx) => (
                  <Badge key={`${sk.name}-${idx}`} variant="blue">
                    {sk.name} ({sk.level}%)
                  </Badge>
                ))}
              </div>
            </div>

            {(selectedCandidate.experiences || []).length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                  Experience
                </h3>
                <div className="space-y-2">
                  {selectedCandidate.experiences.map((exp, idx) => (
                    <div
                      key={exp.id || idx}
                      className="p-3 rounded-xl border border-[#E2E8F0] bg-white text-xs"
                    >
                      <p className="font-semibold text-[#111827]">
                        {exp.role} — {exp.company}
                      </p>
                      <p className="text-[#64748B]">{exp.duration}</p>
                      {exp.description && <p className="mt-1 text-[#111827]">{exp.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(selectedCandidate.projects || []).length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                  Projects
                </h3>
                <div className="space-y-2">
                  {selectedCandidate.projects.map((proj, idx) => (
                    <div
                      key={proj.id || idx}
                      className="p-3 rounded-xl border border-[#E2E8F0] bg-white text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-[#111827]">{proj.title}</p>
                        {proj.link && (
                          <a
                            href={proj.link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[#2563EB] hover:underline"
                          >
                            Link <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      {proj.summary && <p className="mt-1 text-[#64748B]">{proj.summary}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
