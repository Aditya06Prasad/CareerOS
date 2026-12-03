import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Building2, GraduationCap, Lock, Mail, User } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { validateEmail, validatePassword, validateRequired } from '../../utils/validators';
import { ROLE_HOME_ROUTES } from '../../data/mockAuth';

export function RegisterPage() {
  const { isAuthenticated, role: currentRole, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState('student');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('B.Tech');
  const [branch, setBranch] = useState('Computer Science & Engineering');
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('Software & SaaS');

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated && currentRole && ROLE_HOME_ROUTES[currentRole]) {
    return <Navigate to={ROLE_HOME_ROUTES[currentRole]} replace />;
  }

  const validate = () => {
    const next = {};
    const nameErr = validateRequired(fullName, 'Full name');
    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);
    if (nameErr) next.fullName = nameErr;
    if (emailErr) next.email = emailErr;
    if (passErr) next.password = passErr;

    if (role === 'student') {
      const collegeErr = validateRequired(college, 'College / University');
      if (collegeErr) next.college = collegeErr;
    } else {
      const companyErr = validateRequired(companyName, 'Company name');
      if (companyErr) next.companyName = companyErr;
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload =
        role === 'student'
          ? { fullName, email, password, role, college, degree, branch }
          : { fullName, email, password, role, companyName, industry };

      const user = await register(payload);
      showToast({
        title: 'Account created',
        message: `Welcome to CareerOS, ${user.name}!`,
        type: 'success',
      });
      navigate(ROLE_HOME_ROUTES[user.role] || '/');
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please check your details.');
      if (err.fieldErrors) {
        setErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-10 px-4 sm:px-6">
      <div className="max-w-lg w-full mx-auto">
        <div className="text-center mb-6">
          <div className="inline-flex justify-center">
            <BrandLogo to="/" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#111827] tracking-tight">
            Create your CareerOS account
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Join as a Student or Recruiter to access your CareerOS workspace.
          </p>
        </div>

        <div className="card-surface p-6 sm:p-7">
          {serverError && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-[#DC2626]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate autoComplete="off">
            {/* Role Selection */}
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                I am registering as a
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                    role === 'student'
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-white text-[#64748B] border-[#E2E8F0] hover:bg-slate-50'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => setRole('recruiter')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                    role === 'recruiter'
                      ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                      : 'bg-white text-[#64748B] border-[#E2E8F0] hover:bg-slate-50'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  Recruiter
                </button>
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold text-[#111827] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                />
              </div>
              {errors.fullName && <p className="mt-1 text-xs text-[#DC2626]">{errors.fullName}</p>}
            </div>

            {/* Email & Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-email" className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-email"
                    name="reg_email"
                    type="email"
                    autoComplete="off"
                    readOnly
                    onFocus={(e) => e.currentTarget.removeAttribute('readonly')}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs text-[#DC2626]">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="reg-password" className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Password (min 8 chars)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-password"
                    name="reg_password"
                    type="password"
                    autoComplete="new-password"
                    readOnly
                    onFocus={(e) => e.currentTarget.removeAttribute('readonly')}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                  />
                </div>
                {errors.password && <p className="mt-1 text-xs text-[#DC2626]">{errors.password}</p>}
              </div>
            </div>

            {role === 'student' ? (
              <>
                <div>
                  <label htmlFor="reg-college" className="block text-xs font-semibold text-[#111827] mb-1.5">
                    College / University
                  </label>
                  <input
                    id="reg-college"
                    type="text"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="e.g., National Institute of Technology"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                  />
                  {errors.college && <p className="mt-1 text-xs text-[#DC2626]">{errors.college}</p>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-degree" className="block text-xs font-semibold text-[#111827] mb-1.5">
                      Degree
                    </label>
                    <input
                      id="reg-degree"
                      type="text"
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-branch" className="block text-xs font-semibold text-[#111827] mb-1.5">
                      Branch / Specialization
                    </label>
                    <input
                      id="reg-branch"
                      type="text"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-company" className="block text-xs font-semibold text-[#111827] mb-1.5">
                    Company Name
                  </label>
                  <input
                    id="reg-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g., Acme Software Pvt. Ltd."
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                  />
                  {errors.companyName && (
                    <p className="mt-1 text-xs text-[#DC2626]">{errors.companyName}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="reg-industry" className="block text-xs font-semibold text-[#111827] mb-1.5">
                    Industry
                  </label>
                  <input
                    id="reg-industry"
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                  />
                </div>
              </div>
            )}

            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Creating account...' : 'Create Account'}
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </Button>
          </form>
        </div>

        <p className="mt-5 text-center text-sm text-[#64748B]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
