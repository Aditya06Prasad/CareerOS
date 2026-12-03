import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, UserCheck } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { studentService } from '../../services/studentService';
import { validateRequired, validateUrl } from '../../utils/validators';

export function StudentProfilePage() {
  const { updateSessionUser } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);
  const [errors, setErrors] = useState({});

  // Quick-add input state
  const [newSkill, setNewSkill] = useState({ name: '', level: 75, category: 'Frontend' });
  const [newSoftSkill, setNewSoftSkill] = useState('');
  const [newProject, setNewProject] = useState({ title: '', stackText: '', summary: '', link: '', year: '2026' });
  const [newCert, setNewCert] = useState({ name: '', issuer: '', date: '', credentialId: '' });
  const [newExp, setNewExp] = useState({ role: '', company: '', duration: '', location: '', description: '' });

  useEffect(() => {
    let active = true;
    studentService
      .getProfile()
      .then((data) => {
        if (active) setProfile(data);
      })
      .catch((err) => {
        if (active) showToast({ title: 'Load error', message: err.message, type: 'error' });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  if (loading || !profile) {
    return <LoadingState rows={6} label="Loading student profile..." />;
  }

  const setField = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const validate = () => {
    const next = {};
    const nameErr = validateRequired(profile.fullName, 'Full name');
    const collegeErr = validateRequired(profile.college, 'College / University');
    const degreeErr = validateRequired(profile.degree, 'Degree');
    const branchErr = validateRequired(profile.branch, 'Branch');
    const ghErr = validateUrl(profile.githubUrl, 'GitHub URL');
    const liErr = validateUrl(profile.linkedinUrl, 'LinkedIn URL');
    const pfErr = validateUrl(profile.portfolioUrl, 'Portfolio URL');

    if (nameErr) next.fullName = nameErr;
    if (collegeErr) next.college = collegeErr;
    if (degreeErr) next.degree = degreeErr;
    if (branchErr) next.branch = branchErr;
    if (ghErr) next.githubUrl = ghErr;
    if (liErr) next.linkedinUrl = liErr;
    if (pfErr) next.portfolioUrl = pfErr;

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) {
      showToast({ title: 'Validation error', message: 'Please check highlighted fields.', type: 'error' });
      return;
    }

    setSaving(true);
    try {
      const updated = await studentService.updateProfile({
        fullName: profile.fullName,
        phone: profile.phone,
        location: profile.location,
        bio: profile.bio,
        targetRole: profile.targetRole,
        githubUrl: profile.githubUrl,
        linkedinUrl: profile.linkedinUrl,
        portfolioUrl: profile.portfolioUrl,
        college: profile.college,
        degree: profile.degree,
        branch: profile.branch,
        graduationYear: profile.graduationYear,
        cgpa: profile.cgpa,
        educations: profile.educations || [],
        technicalSkills: profile.technicalSkills || [],
        softSkills: profile.softSkills || [],
        projects: profile.projects || [],
        certifications: profile.certifications || [],
        experiences: profile.experiences || [],
        careerInterests: profile.careerInterests || [],
      });
      setProfile(updated);
      updateSessionUser({
        name: updated.fullName,
        fullName: updated.fullName,
        organization: updated.college,
        subtitle: `${updated.degree} • ${updated.branch}`,
      });
      showToast({ title: 'Profile saved', message: 'Your profile changes have been saved.', type: 'success' });
    } catch (err) {
      showToast({ title: 'Save failed', message: err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    if (!newSkill.name.trim()) return;
    setField('technicalSkills', [
      ...(profile.technicalSkills || []),
      { name: newSkill.name.trim(), level: Number(newSkill.level) || 70, category: newSkill.category },
    ]);
    setNewSkill({ name: '', level: 75, category: 'Frontend' });
  };

  const removeSkill = (idx) => {
    setField(
      'technicalSkills',
      (profile.technicalSkills || []).filter((_, i) => i !== idx)
    );
  };

  const addSoftSkill = () => {
    if (!newSoftSkill.trim()) return;
    setField('softSkills', [...(profile.softSkills || []), newSoftSkill.trim()]);
    setNewSoftSkill('');
  };

  const addProject = () => {
    if (!newProject.title.trim()) return;
    setField('projects', [
      ...(profile.projects || []),
      {
        id: `proj-${Date.now()}`,
        title: newProject.title.trim(),
        stack: newProject.stackText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        summary: newProject.summary.trim(),
        link: newProject.link.trim(),
        year: newProject.year.trim() || '2026',
      },
    ]);
    setNewProject({ title: '', stackText: '', summary: '', link: '', year: '2026' });
  };

  const addCert = () => {
    if (!newCert.name.trim()) return;
    setField('certifications', [
      ...(profile.certifications || []),
      { id: `cert-${Date.now()}`, ...newCert },
    ]);
    setNewCert({ name: '', issuer: '', date: '', credentialId: '' });
  };

  const addExperience = () => {
    if (!newExp.role.trim() || !newExp.company.trim()) return;
    setField('experiences', [
      ...(profile.experiences || []),
      { id: `exp-${Date.now()}`, ...newExp },
    ]);
    setNewExp({ role: '', company: '', duration: '', location: '', description: '' });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6" noValidate>
      <PageHeader
        title="Student Profile"
        description="Maintain your academic background, technical skills, projects, certifications, and experience."
        badge={
          <Badge variant={profile.profileCompletion >= 80 ? 'success' : 'blue'}>
            <UserCheck className="w-3.5 h-3.5" />
            {profile.profileCompletion}% Complete
          </Badge>
        }
        actions={
          <Button type="submit" variant="primary" disabled={saving}>
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Profile'}
          </Button>
        }
      />

      {/* Profile Completion Bar */}
      <div className="card-surface p-5">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="font-semibold text-[#111827]">Profile Completion Indicator</span>
          <span className="font-bold text-[#2563EB]">{profile.profileCompletion}%</span>
        </div>
        <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#2563EB] rounded-full transition-all duration-300"
            style={{ width: `${profile.profileCompletion}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-[#64748B]">
          Calculated from personal details, education, technical skills, projects, certifications/experience, and uploaded PDF resume.
        </p>
      </div>

      {/* Personal Information */}
      <div className="card-surface p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#111827]">Personal Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Full Name *</label>
            <input
              type="text"
              value={profile.fullName || ''}
              onChange={(e) => setField('fullName', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
            {errors.fullName && <p className="mt-1 text-xs text-[#DC2626]">{errors.fullName}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Email</label>
            <input
              type="email"
              value={profile.email || ''}
              disabled
              className="w-full px-3 py-2 text-sm bg-slate-50 text-[#64748B] border border-[#E2E8F0] rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Phone</label>
            <input
              type="text"
              value={profile.phone || ''}
              onChange={(e) => setField('phone', e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Location</label>
            <input
              type="text"
              value={profile.location || ''}
              onChange={(e) => setField('location', e.target.value)}
              placeholder="City, State"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Target Role</label>
            <input
              type="text"
              value={profile.targetRole || ''}
              onChange={(e) => setField('targetRole', e.target.value)}
              placeholder="e.g., Full Stack Developer"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">GitHub URL</label>
            <input
              type="url"
              value={profile.githubUrl || ''}
              onChange={(e) => setField('githubUrl', e.target.value)}
              placeholder="https://github.com/username"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
            {errors.githubUrl && <p className="mt-1 text-xs text-[#DC2626]">{errors.githubUrl}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">LinkedIn URL</label>
            <input
              type="url"
              value={profile.linkedinUrl || ''}
              onChange={(e) => setField('linkedinUrl', e.target.value)}
              placeholder="https://linkedin.com/in/username"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
            {errors.linkedinUrl && <p className="mt-1 text-xs text-[#DC2626]">{errors.linkedinUrl}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Portfolio URL</label>
            <input
              type="url"
              value={profile.portfolioUrl || ''}
              onChange={(e) => setField('portfolioUrl', e.target.value)}
              placeholder="https://yourportfolio.dev"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
            {errors.portfolioUrl && <p className="mt-1 text-xs text-[#DC2626]">{errors.portfolioUrl}</p>}
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#111827] mb-1">About / Bio</label>
          <textarea
            rows={3}
            value={profile.bio || ''}
            onChange={(e) => setField('bio', e.target.value)}
            placeholder="Summarize your technical focus, interests, and key projects..."
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
          />
        </div>
      </div>

      {/* Education Details */}
      <div className="card-surface p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#111827]">Education Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs font-semibold text-[#111827] mb-1">College / University *</label>
            <input
              type="text"
              value={profile.college || ''}
              onChange={(e) => setField('college', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
            {errors.college && <p className="mt-1 text-xs text-[#DC2626]">{errors.college}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Degree *</label>
            <input
              type="text"
              value={profile.degree || ''}
              onChange={(e) => setField('degree', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
            {errors.degree && <p className="mt-1 text-xs text-[#DC2626]">{errors.degree}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Branch / Specialization *</label>
            <input
              type="text"
              value={profile.branch || ''}
              onChange={(e) => setField('branch', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
            {errors.branch && <p className="mt-1 text-xs text-[#DC2626]">{errors.branch}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Graduation Year</label>
            <input
              type="text"
              value={profile.graduationYear || ''}
              onChange={(e) => setField('graduationYear', e.target.value)}
              placeholder="2026"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">CGPA / Percentage</label>
            <input
              type="text"
              value={profile.cgpa || ''}
              onChange={(e) => setField('cgpa', e.target.value)}
              placeholder="8.64"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
          </div>
        </div>
      </div>

      {/* Technical & Soft Skills */}
      <div className="card-surface p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#111827]">Technical Skills</h2>
        <div className="flex flex-wrap gap-2">
          {(profile.technicalSkills || []).map((sk, idx) => (
            <div
              key={`${sk.name}-${idx}`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-medium text-[#111827]"
            >
              <span>{sk.name}</span>
              <span className="text-[#2563EB] font-semibold">{sk.level}%</span>
              <span className="text-[#64748B]">({sk.category})</span>
              <button
                type="button"
                onClick={() => removeSkill(idx)}
                className="text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                aria-label={`Remove ${sk.name}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
          <input
            type="text"
            value={newSkill.name}
            onChange={(e) => setNewSkill((p) => ({ ...p, name: e.target.value }))}
            placeholder="Skill name (e.g., React)"
            className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
          />
          <select
            value={newSkill.category}
            onChange={(e) => setNewSkill((p) => ({ ...p, category: e.target.value }))}
            className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl bg-white"
          >
            <option value="Frontend">Frontend</option>
            <option value="Backend">Backend</option>
            <option value="Database">Database</option>
            <option value="Core CS">Core CS</option>
            <option value="DevOps">DevOps</option>
            <option value="Tools">Tools</option>
          </select>
          <input
            type="number"
            min="10"
            max="100"
            value={newSkill.level}
            onChange={(e) => setNewSkill((p) => ({ ...p, level: e.target.value }))}
            placeholder="Proficiency %"
            className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
          />
          <Button type="button" variant="secondary" onClick={addSkill}>
            <Plus className="w-4 h-4" />
            Add Skill
          </Button>
        </div>

        <div className="pt-3 border-t border-[#E2E8F0]">
          <label className="block text-xs font-semibold text-[#111827] mb-2">Soft Skills</label>
          <div className="flex flex-wrap gap-2 mb-3">
            {(profile.softSkills || []).map((s, idx) => (
              <span
                key={`${s}-${idx}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-xs text-[#111827]"
              >
                {s}
                <button
                  type="button"
                  onClick={() =>
                    setField(
                      'softSkills',
                      profile.softSkills.filter((_, i) => i !== idx)
                    )
                  }
                  className="text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              value={newSoftSkill}
              onChange={(e) => setNewSoftSkill(e.target.value)}
              placeholder="Add soft skill"
              className="flex-1 px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
            />
            <Button type="button" variant="secondary" onClick={addSoftSkill}>
              Add
            </Button>
          </div>
        </div>
      </div>

      {/* Projects */}
      <div className="card-surface p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#111827]">Projects</h2>
        <div className="space-y-3">
          {(profile.projects || []).map((proj, idx) => (
            <div
              key={proj.id || idx}
              className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-start justify-between gap-4"
            >
              <div>
                <h3 className="text-sm font-semibold text-[#111827]">
                  {proj.title} {proj.year && <span className="text-xs text-[#64748B]">({proj.year})</span>}
                </h3>
                {proj.summary && <p className="text-xs text-[#64748B] mt-1">{proj.summary}</p>}
                {proj.stack?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {proj.stack.map((tech) => (
                      <span key={tech} className="px-2 py-0.5 text-[11px] bg-white border border-[#E2E8F0] rounded-md">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  setField(
                    'projects',
                    profile.projects.filter((_, i) => i !== idx)
                  )
                }
                className="p-1.5 text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                aria-label="Remove project"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E2E8F0]">
          <input
            type="text"
            value={newProject.title}
            onChange={(e) => setNewProject((p) => ({ ...p, title: e.target.value }))}
            placeholder="Project title"
            className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
          />
          <input
            type="text"
            value={newProject.stackText}
            onChange={(e) => setNewProject((p) => ({ ...p, stackText: e.target.value }))}
            placeholder="Tech stack (comma-separated)"
            className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
          />
          <input
            type="text"
            value={newProject.summary}
            onChange={(e) => setNewProject((p) => ({ ...p, summary: e.target.value }))}
            placeholder="Short summary"
            className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl sm:col-span-2"
          />
          <input
            type="url"
            value={newProject.link}
            onChange={(e) => setNewProject((p) => ({ ...p, link: e.target.value }))}
            placeholder="Repository / demo URL (optional)"
            className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
          />
          <Button type="button" variant="secondary" onClick={addProject}>
            <Plus className="w-4 h-4" />
            Add Project
          </Button>
        </div>
      </div>

      {/* Experience & Certifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#111827]">Experience &amp; Internships</h2>
          <div className="space-y-3">
            {(profile.experiences || []).map((exp, idx) => (
              <div
                key={exp.id || idx}
                className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-start justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-[#111827]">{exp.role}</p>
                  <p className="text-xs text-[#64748B]">
                    {exp.company} • {exp.duration}
                  </p>
                  {exp.description && <p className="text-xs text-[#64748B] mt-1">{exp.description}</p>}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setField(
                      'experiences',
                      profile.experiences.filter((_, i) => i !== idx)
                    )
                  }
                  className="text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="space-y-2.5 pt-2 border-t border-[#E2E8F0]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={newExp.role}
                onChange={(e) => setNewExp((p) => ({ ...p, role: e.target.value }))}
                placeholder="Role (e.g., SWE Intern)"
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
              <input
                type="text"
                value={newExp.company}
                onChange={(e) => setNewExp((p) => ({ ...p, company: e.target.value }))}
                placeholder="Company"
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
              <input
                type="text"
                value={newExp.duration}
                onChange={(e) => setNewExp((p) => ({ ...p, duration: e.target.value }))}
                placeholder="Duration (e.g., May–Jul 2025)"
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
              <input
                type="text"
                value={newExp.location}
                onChange={(e) => setNewExp((p) => ({ ...p, location: e.target.value }))}
                placeholder="Location"
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
            </div>
            <input
              type="text"
              value={newExp.description}
              onChange={(e) => setNewExp((p) => ({ ...p, description: e.target.value }))}
              placeholder="Key responsibilities"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
            />
            <Button type="button" variant="secondary" onClick={addExperience}>
              <Plus className="w-4 h-4" />
              Add Experience
            </Button>
          </div>
        </div>

        <div className="card-surface p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#111827]">Certifications</h2>
          <div className="space-y-3">
            {(profile.certifications || []).map((cert, idx) => (
              <div
                key={cert.id || idx}
                className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-start justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-[#111827]">{cert.name}</p>
                  <p className="text-xs text-[#64748B]">
                    {cert.issuer} {cert.date && `• ${cert.date}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setField(
                      'certifications',
                      profile.certifications.filter((_, i) => i !== idx)
                    )
                  }
                  className="text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="space-y-2.5 pt-2 border-t border-[#E2E8F0]">
            <input
              type="text"
              value={newCert.name}
              onChange={(e) => setNewCert((p) => ({ ...p, name: e.target.value }))}
              placeholder="Certification name"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={newCert.issuer}
                onChange={(e) => setNewCert((p) => ({ ...p, issuer: e.target.value }))}
                placeholder="Issuer (e.g., AWS)"
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
              <input
                type="text"
                value={newCert.date}
                onChange={(e) => setNewCert((p) => ({ ...p, date: e.target.value }))}
                placeholder="Date (e.g., Jan 2026)"
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
              />
            </div>
            <Button type="button" variant="secondary" onClick={addCert}>
              <Plus className="w-4 h-4" />
              Add Certification
            </Button>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          <Save className="w-4 h-4" />
          {saving ? 'Saving Profile...' : 'Save Profile Changes'}
        </Button>
      </div>
    </form>
  );
}
