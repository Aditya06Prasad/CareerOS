import { useEffect, useState } from 'react';
import { Building2, Plus, Save, Trash2 } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { recruiterService } from '../../services/recruiterService';
import { validateEmail, validateRequired, validateUrl } from '../../utils/validators';

export function RecruiterProfilePage() {
  const { updateSessionUser } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);
  const [errors, setErrors] = useState({});
  const [focusInput, setFocusInput] = useState('');

  useEffect(() => {
    let active = true;
    recruiterService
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
    return <LoadingState rows={5} label="Loading company profile..." />;
  }

  const setField = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const validate = () => {
    const next = {};
    const companyErr = validateRequired(profile.companyName, 'Company name');
    const industryErr = validateRequired(profile.industry, 'Industry');
    const contactErr = validateRequired(profile.contactName, 'Contact name');
    const websiteErr = validateUrl(profile.website, 'Website URL');
    const emailErr = profile.contactEmail ? validateEmail(profile.contactEmail) : '';

    if (companyErr) next.companyName = companyErr;
    if (industryErr) next.industry = industryErr;
    if (contactErr) next.contactName = contactErr;
    if (websiteErr) next.website = websiteErr;
    if (emailErr) next.contactEmail = emailErr;

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) {
      showToast({
        title: 'Validation error',
        message: 'Please fix the highlighted fields.',
        type: 'error',
      });
      return;
    }

    setSaving(true);
    try {
      const updated = await recruiterService.updateProfile({
        companyName: profile.companyName,
        description: profile.description,
        website: profile.website,
        industry: profile.industry,
        headquarters: profile.headquarters,
        companySize: profile.companySize,
        foundedYear: profile.foundedYear,
        contactName: profile.contactName,
        contactTitle: profile.contactTitle,
        contactEmail: profile.contactEmail,
        contactPhone: profile.contactPhone,
        registrationNumber: profile.registrationNumber,
        hiringFocus: profile.hiringFocus || [],
      });
      setProfile(updated);
      updateSessionUser({
        name: updated.contactName,
        fullName: updated.contactName,
        organization: updated.companyName,
        subtitle: `${updated.contactTitle || 'Recruiter'} • ${updated.companyName}`,
      });
      showToast({
        title: 'Company profile saved',
        message: 'Company and recruiter details have been updated.',
        type: 'success',
      });
    } catch (err) {
      showToast({ title: 'Save failed', message: err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const addFocus = () => {
    if (!focusInput.trim()) return;
    setField('hiringFocus', [...(profile.hiringFocus || []), focusInput.trim()]);
    setFocusInput('');
  };

  const statusMeta =
    profile.verificationStatus === 'APPROVED'
      ? { variant: 'success', label: 'Verified by Admin' }
      : profile.verificationStatus === 'REJECTED'
      ? { variant: 'danger', label: 'Verification Rejected' }
      : { variant: 'warning', label: 'Pending Admin Verification' };

  return (
    <form onSubmit={handleSave} className="space-y-6" noValidate>
      <PageHeader
        title="Company &amp; Recruiter Profile"
        description="Manage your organization description, website, industry, and primary recruiter contact info."
        badge={<Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>}
        actions={
          <Button type="submit" variant="primary" disabled={saving}>
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Profile'}
          </Button>
        }
      />

      {profile.verificationRemarks && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-[#92400E]">
          <span className="font-semibold">Admin Verification Note:</span>{' '}
          {profile.verificationRemarks}
        </div>
      )}

      {/* Company Overview */}
      <div className="card-surface p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#111827] flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[#7C3AED]" />
          Company Information
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">
              Company Name *
            </label>
            <input
              type="text"
              value={profile.companyName || ''}
              onChange={(e) => setField('companyName', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
            {errors.companyName && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.companyName}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Industry *</label>
            <input
              type="text"
              value={profile.industry || ''}
              onChange={(e) => setField('industry', e.target.value)}
              placeholder="e.g., FinTech & SaaS"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
            {errors.industry && <p className="mt-1 text-xs text-[#DC2626]">{errors.industry}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Website</label>
            <input
              type="url"
              value={profile.website || ''}
              onChange={(e) => setField('website', e.target.value)}
              placeholder="https://company.com"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
            {errors.website && <p className="mt-1 text-xs text-[#DC2626]">{errors.website}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Headquarters</label>
            <input
              type="text"
              value={profile.headquarters || ''}
              onChange={(e) => setField('headquarters', e.target.value)}
              placeholder="Bengaluru, Karnataka"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Company Size</label>
            <input
              type="text"
              value={profile.companySize || ''}
              onChange={(e) => setField('companySize', e.target.value)}
              placeholder="e.g., 250–500 employees"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">
              CIN / Registration ID
            </label>
            <input
              type="text"
              value={profile.registrationNumber || ''}
              onChange={(e) => setField('registrationNumber', e.target.value)}
              placeholder="U72900KA2021PTC..."
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#111827] mb-1">
            Company Description
          </label>
          <textarea
            rows={4}
            value={profile.description || ''}
            onChange={(e) => setField('description', e.target.value)}
            placeholder="Describe your company mission, engineering culture, and campus hiring programs..."
            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
          />
        </div>

        <div className="pt-2 border-t border-[#E2E8F0]">
          <label className="block text-xs font-semibold text-[#111827] mb-2">
            Hiring Focus Areas
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {(profile.hiringFocus || []).map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 border border-violet-200 text-xs font-medium text-[#7C3AED]"
              >
                {item}
                <button
                  type="button"
                  onClick={() =>
                    setField(
                      'hiringFocus',
                      profile.hiringFocus.filter((_, i) => i !== idx)
                    )
                  }
                  className="hover:text-[#DC2626] cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              value={focusInput}
              onChange={(e) => setFocusInput(e.target.value)}
              placeholder="e.g., Java Backend, Full Stack"
              className="flex-1 px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
            />
            <Button type="button" variant="secondary" onClick={addFocus}>
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </div>
        </div>
      </div>

      {/* Recruiter Contact */}
      <div className="card-surface p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#111827]">Contact Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">
              Contact Name *
            </label>
            <input
              type="text"
              value={profile.contactName || ''}
              onChange={(e) => setField('contactName', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
            />
            {errors.contactName && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.contactName}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Role / Title</label>
            <input
              type="text"
              value={profile.contactTitle || ''}
              onChange={(e) => setField('contactTitle', e.target.value)}
              placeholder="Lead Technical Recruiter"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">
              Contact Email
            </label>
            <input
              type="email"
              value={profile.contactEmail || ''}
              onChange={(e) => setField('contactEmail', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
            />
            {errors.contactEmail && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.contactEmail}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">
              Contact Phone
            </label>
            <input
              type="text"
              value={profile.contactPhone || ''}
              onChange={(e) => setField('contactPhone', e.target.value)}
              placeholder="+91 80 4567 8900"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-xl"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Company Profile'}
        </Button>
      </div>
    </form>
  );
}
