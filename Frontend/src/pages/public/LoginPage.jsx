import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, KeyRound, Lock, Mail } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { validateEmail, validateRequired } from '../../utils/validators';
import { ROLE_HOME_ROUTES } from '../../data/mockAuth';

const STARTER_ACCOUNTS = [
  {
    role: 'student',
    label: 'Student',
    email: 'aditya.prasad@careeros.demo',
    password: 'Student@123',
  },
  {
    role: 'recruiter',
    label: 'Recruiter',
    email: 'ananya.verma@razorpay.demo',
    password: 'Recruiter@123',
  },
  {
    role: 'admin',
    label: 'Admin',
    email: 'vikram.nair@careeros.demo',
    password: 'Admin@123',
  },
];

export function LoginPage() {
  const { isAuthenticated, role: currentRole, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('student');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated && currentRole && ROLE_HOME_ROUTES[currentRole]) {
    return <Navigate to={ROLE_HOME_ROUTES[currentRole]} replace />;
  }

  const validate = () => {
    const next = {};
    const emailErr = validateEmail(email);
    const passErr = validateRequired(password, 'Password');
    if (emailErr) next.email = emailErr;
    if (passErr) next.password = passErr;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await login({ email, password, role: selectedRole });
      showToast({
        title: `Welcome back, ${user.name}`,
        message: `Signed in to ${user.role} workspace.`,
        type: 'success',
      });
      navigate(ROLE_HOME_ROUTES[user.role] || '/');
    } catch (err) {
      setServerError(err.message || 'Sign-in failed. Verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillStarterAccount = (account) => {
    setSelectedRole(account.role);
    setEmail(account.email);
    setPassword(account.password);
    setErrors({});
    setServerError('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-10 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto">
        <div className="text-center mb-6">
          <div className="inline-flex justify-center">
            <BrandLogo to="/" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#111827] tracking-tight">
            Sign in to CareerOS
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Access your Student, Recruiter, or Placement Admin dashboard.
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
            {/* Role Selector */}
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                Account Role
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['student', 'recruiter', 'admin'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedRole(r)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border capitalize transition cursor-pointer ${
                      selectedRole === r
                        ? 'bg-[#2563EB] text-white border-[#2563EB]'
                        : 'bg-white text-[#64748B] border-[#E2E8F0] hover:bg-slate-50'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-[#111827] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  name="login_email"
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

            {/* Password */}
            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-[#111827] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  name="login_password"
                  type="password"
                  autoComplete="new-password"
                  readOnly
                  onFocus={(e) => e.currentTarget.removeAttribute('readonly')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                />
              </div>
              {errors.password && <p className="mt-1 text-xs text-[#DC2626]">{errors.password}</p>}
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign In'}
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </Button>
          </form>

          {/* Seeded Demo Quick Fill */}
          <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#64748B] uppercase tracking-wider mb-2.5">
              <KeyRound className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Quick Demo Sign-In</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {STARTER_ACCOUNTS.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => fillStarterAccount(acc)}
                  className="px-2.5 py-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-blue-50/60 hover:border-blue-200 text-xs font-medium text-[#111827] transition cursor-pointer"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-sm text-[#64748B]">
          New to CareerOS?{' '}
          <Link to="/register" className="font-semibold text-[#2563EB] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
