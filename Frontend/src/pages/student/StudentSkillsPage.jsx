import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Cpu,
  GraduationCap,
  Layers,
  Sparkles,
  UserCircle,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/common/LoadingState';
import { useToast } from '../../hooks/useToast';
import { studentService } from '../../services/studentService';

export function StudentSkillsPage() {
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [skillGap, setSkillGap] = useState(null);
  const [roadmap, setRoadmap] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      studentService.getProfile(),
      studentService.getSkillGapIntegration(),
      studentService.getRoadmapIntegration(),
    ])
      .then(([prof, gap, road]) => {
        if (active) {
          setProfile(prof);
          setSkillGap(gap);
          setRoadmap(road);
        }
      })
      .catch((err) => {
        if (active) {
          showToast({
            title: 'Failed to load skills overview',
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
    return <LoadingState rows={5} label="Loading skills and AI/ML integration points..." />;
  }

  const technicalSkills = profile?.technicalSkills || [];
  const softSkills = profile?.softSkills || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skills & Learning"
        description="Review your verified profile skills alongside integration placeholders for AI/ML skill-gap analysis and learning roadmaps."
        badge={<Badge variant="blue">Target: {profile?.targetRole || 'Not specified'}</Badge>}
        actions={
          <Link to="/student/profile">
            <Button variant="secondary">
              <UserCircle className="w-4 h-4" />
              Manage Skills in Profile
            </Button>
          </Link>
        }
      />

      {/* Existing Skills from MongoDB */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-surface p-6 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#111827] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#2563EB]" />
              Technical Skills Inventory
            </h2>
            <Badge variant="neutral">{technicalSkills.length} Skills</Badge>
          </div>

          {technicalSkills.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {technicalSkills.map((skill, idx) => (
                <div
                  key={`${skill.name}-${idx}`}
                  className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-[#111827]">{skill.name}</span>
                    <span className="text-[#2563EB] font-semibold">{skill.level}%</span>
                  </div>
                  <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] rounded-full"
                      style={{ width: `${Math.min(100, Math.max(0, skill.level || 0))}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#64748B]">{skill.category || 'General'}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#64748B]">
              No technical skills stored in your profile yet. Add skills in{' '}
              <Link to="/student/profile" className="text-[#2563EB] font-medium hover:underline">
                Student Profile
              </Link>
              .
            </p>
          )}
        </div>

        <div className="card-surface p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#111827] flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-[#16A34A]" />
            Soft Skills &amp; Interests
          </h2>
          <div>
            <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-2">
              Soft Skills
            </p>
            {softSkills.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {softSkills.map((item) => (
                  <Badge key={item} variant="neutral">
                    {item}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#64748B]">None added yet.</p>
            )}
          </div>

          <div className="pt-3 border-t border-[#E2E8F0]">
            <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-2">
              Career Interests
            </p>
            {(profile?.careerInterests || []).length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {profile.careerInterests.map((interest) => (
                  <Badge key={interest} variant="blue">
                    {interest}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#64748B]">No career interests specified.</p>
            )}
          </div>
        </div>
      </div>

      {/* AI/ML Integration Placeholders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <IntegrationPlaceholderCard
          icon={Cpu}
          title="Skill-Gap Analysis (AI/ML Placeholder)"
          data={skillGap}
          fallbackEndpoint="/api/student/ai/skill-gap"
        />
        <IntegrationPlaceholderCard
          icon={Compass}
          title="Recommended Learning Roadmap (AI/ML Placeholder)"
          data={roadmap}
          fallbackEndpoint="/api/student/ai/roadmap"
        />
      </div>
    </div>
  );
}

function IntegrationPlaceholderCard({ icon: Icon, title, data, fallbackEndpoint }) {
  return (
    <div className="card-surface p-6 space-y-4 border-dashed">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-violet-50 text-[#7C3AED] flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#111827]">{title}</h2>
            <p className="text-[11px] font-mono text-[#64748B]">
              {data?.integrationPoint || fallbackEndpoint}
            </p>
          </div>
        </div>
        <Badge variant={data?.connected ? 'success' : 'purple'}>
          <Sparkles className="w-3 h-3" />
          {data?.connected ? 'Connected' : 'Placeholder'}
        </Badge>
      </div>

      <p className="text-xs text-[#64748B] leading-relaxed">
        {data?.message ||
          'Reserved integration endpoint awaiting connection to the AI/ML teammate service.'}
      </p>

      <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs space-y-1">
        <div className="flex justify-between">
          <span className="text-[#64748B]">Contract Status</span>
          <span className="font-semibold text-[#111827]">
            {data?.status || 'PLACEHOLDER_AWAITING_AI_API'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#64748B]">Target Role Context</span>
          <span className="font-medium text-[#111827]">{data?.targetRole || 'Not specified'}</span>
        </div>
      </div>

      <div className="space-y-2.5">
        {(data?.items || []).map((item) => (
          <div
            key={item.title}
            className="p-3.5 rounded-xl border border-[#E2E8F0] bg-white space-y-1"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#111827]">{item.title}</p>
              <Badge variant="neutral">{item.tag}</Badge>
            </div>
            <p className="text-xs text-[#64748B]">{item.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
