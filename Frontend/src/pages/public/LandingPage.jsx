import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_HOME_ROUTES } from '../../data/mockAuth';

const ROLE_CARDS = [
  {
    title: 'Student Workspace',
    badge: 'Career & Placements',
    icon: GraduationCap,
    color: 'text-[#2563EB] bg-blue-50',
    points: [
      'Complete academic profile, skills, projects & certifications',
      'Upload & manage PDF resumes (AI analysis integration-ready)',
      'Browse filtered jobs, apply in one click & track status',
    ],
  },
  {
    title: 'Recruiter Suite',
    badge: 'Hiring & Talent',
    icon: Briefcase,
    color: 'text-[#7C3AED] bg-violet-50',
    points: [
      'Publish, edit, and manage campus & full-time openings',
      'Search candidates by skills & experience and inspect resumes',
      'Shortlist, schedule interviews & track hiring analytics',
    ],
  },
  {
    title: 'Admin Console',
    badge: 'Placement Governance',
    icon: ShieldCheck,
    color: 'text-[#16A34A] bg-emerald-50',
    points: [
      'Manage student and recruiter accounts across the platform',
      'Approve recruiter verifications & moderate job postings',
      'Monitor platform analytics and security audit events',
    ],
  },
];

export function LandingPage() {
  const { isAuthenticated, role } = useAuth();

  if (isAuthenticated && role && ROLE_HOME_ROUTES[role]) {
    return <Navigate to={ROLE_HOME_ROUTES[role]} replace />;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] flex flex-col">
      {/* Navbar */}
      <header className="bg-white/90 backdrop-blur border-b border-[#E2E8F0] sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <BrandLogo to="/" />
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="md">
                Sign In
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="md">
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-12 w-full">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            <Badge variant="blue">
              <Sparkles className="w-3.5 h-3.5" />
              AI-Powered Career &amp; Placement Ecosystem
            </Badge>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111827] leading-[1.12]">
            Unified Career &amp; Placement Management for{' '}
            <span className="text-[#2563EB]">Students</span>,{' '}
            <span className="text-[#7C3AED]">Recruiters</span> &amp; Admins.
          </h1>

          <p className="mt-5 text-base sm:text-lg text-[#64748B] leading-relaxed max-w-2xl">
            CareerOS brings student career profiles, resume management, job discovery, recruiter
            hiring workflows, and placement governance together in one unified platform.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/login">
              <Button variant="primary" size="lg">
                Sign In to Workspace
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="secondary" size="lg">
                <Users className="w-4 h-4" />
                Create Student or Recruiter Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Role Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ROLE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="card-surface p-6 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <Badge variant="neutral">{card.badge}</Badge>
                </div>
                <h2 className="text-lg font-semibold text-[#111827]">{card.title}</h2>
                <ul className="mt-4 space-y-2.5 text-sm text-[#64748B] flex-1">
                  {card.points.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-[#E2E8F0] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
          <span>&copy; 2026 CareerOS. All rights reserved.</span>
          <span>AI-Powered Career &amp; Placement Ecosystem</span>
        </div>
      </footer>
    </div>
  );
}
