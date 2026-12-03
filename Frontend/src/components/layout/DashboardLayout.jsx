import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCircle,
  FileText,
  Briefcase,
  ClipboardCheck,
  GraduationCap,
  Bot,
  Building2,
  PlusCircle,
  Users,
  BarChart3,
  ShieldCheck,
  Activity,
  Bell,
  LogOut,
  Menu,
  X,
  ChevronDown,
  CheckCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { notificationService } from '../../services/notificationService';
import { BrandLogo } from '../common/BrandLogo';
import { ProfileAvatar } from '../common/ProfileAvatar';
import { Badge } from '../common/Badge';
import { formatDateShort } from '../../utils/formatters';

const NAV_BY_ROLE = {
  student: [
    { to: '/student/dashboard', label: 'Career Dashboard', icon: LayoutDashboard },
    { to: '/student/profile', label: 'My Profile', icon: UserCircle },
    { to: '/student/resume', label: 'Resume Management', icon: FileText },
    { to: '/student/jobs', label: 'Job Opportunities', icon: Briefcase },
    { to: '/student/applications', label: 'Applications', icon: ClipboardCheck },
    { to: '/student/skills', label: 'Skills & Learning', icon: GraduationCap },
    { to: '/student/assistant', label: 'AI Career Assistant', icon: Bot },
  ],
  recruiter: [
    { to: '/recruiter/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/recruiter/profile', label: 'Company Profile', icon: Building2 },
    { to: '/recruiter/jobs', label: 'Job Management', icon: PlusCircle },
    { to: '/recruiter/candidates', label: 'Candidates', icon: Users },
    { to: '/recruiter/applications', label: 'Applications', icon: ClipboardCheck },
    { to: '/recruiter/analytics', label: 'Analytics', icon: BarChart3 },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/recruiters', label: 'Recruiter Verification', icon: UserCheck },
    { to: '/admin/jobs', label: 'Job Management', icon: Briefcase },
    { to: '/admin/analytics', label: 'Platform Analytics', icon: BarChart3 },
    { to: '/admin/monitoring', label: 'System Monitoring', icon: Activity },
  ],
};

const ROLE_LABELS = {
  student: { label: 'Student Workspace', variant: 'blue' },
  recruiter: { label: 'Recruiter Workspace', variant: 'purple' },
  admin: { label: 'Admin Console', variant: 'success' },
};

export function DashboardLayout() {
  const { user, role, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifs, setLoadingNotifs] = useState(true);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const navItems = NAV_BY_ROLE[role] || [];
  const roleMeta = ROLE_LABELS[role] || { label: 'Workspace', variant: 'neutral' };
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    let active = true;
    notificationService
      .list()
      .then((data) => {
        if (active && Array.isArray(data)) {
          setNotifications(data);
        }
      })
      .catch(() => {
        // Non-blocking in topbar
      })
      .finally(() => {
        if (active) setLoadingNotifs(false);
      });
    return () => {
      active = false;
    };
  }, [role]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleNotifRead = async (item) => {
    try {
      const updated = await notificationService.toggleRead(item.id);
      setNotifications((prev) => prev.map((n) => (n.id === item.id ? updated : n)));
      if (item.actionPath) {
        setNotifOpen(false);
        navigate(item.actionPath);
      }
    } catch (err) {
      showToast({ title: 'Notification error', message: err.message, type: 'error' });
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const updated = await notificationService.markAllRead();
      setNotifications(updated);
    } catch (err) {
      showToast({ title: 'Unable to update notifications', message: err.message, type: 'error' });
    }
  };

  const handleLogout = () => {
    logout();
    showToast({ title: 'Signed out', message: 'You have been logged out safely.', type: 'info' });
    navigate('/login');
  };

  const profileRoute =
    role === 'student'
      ? '/student/profile'
      : role === 'recruiter'
      ? '/recruiter/profile'
      : '/admin/dashboard';

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#111827]/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#111827] text-slate-200 flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static lg:shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
          <BrandLogo to={`/${role}/dashboard`} dark />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 pt-5 pb-2">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Navigation
          </p>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto pb-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-slate-800/60">
            <ProfileAvatar name={user?.name} initials={user?.avatarInitials} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
              <p className="text-[11px] text-slate-400 truncate capitalize">{role}</p>
            </div>
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" title="Session Active" />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#64748B] hover:text-[#111827] hover:bg-slate-100 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Badge variant={roleMeta.variant}>{roleMeta.label}</Badge>
            {user?.organization && (
              <span className="hidden md:inline-block text-xs text-[#64748B] truncate max-w-xs">
                {user.organization}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                className="relative p-2 rounded-xl text-[#64748B] hover:text-[#111827] hover:bg-slate-100 transition cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#2563EB] ring-2 ring-white" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-[#E2E8F0] shadow-xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-[#111827]">Notifications</h3>
                      <p className="text-[11px] text-[#64748B]">
                        {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
                      </p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-[#E2E8F0]">
                    {loadingNotifs ? (
                      <div className="p-4 text-xs text-[#64748B]">Loading notifications...</div>
                    ) : notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#64748B]">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleToggleNotifRead(item)}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition cursor-pointer ${
                            item.read ? 'bg-white' : 'bg-blue-50/40'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[11px] font-semibold text-[#2563EB]">
                              {item.category}
                            </span>
                            <span className="text-[11px] text-[#64748B]">
                              {formatDateShort(item.createdAt)}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-[#111827] mt-0.5">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#64748B] mt-0.5 line-clamp-2">
                            {item.message}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <ProfileAvatar name={user?.name} initials={user?.avatarInitials} size="sm" />
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-[#111827] leading-tight">
                    {user?.name}
                  </p>
                  <p className="text-[11px] text-[#64748B] leading-tight capitalize">{role}</p>
                </div>
                <ChevronDown className="w-4 h-4 text-[#64748B]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl border border-[#E2E8F0] shadow-xl py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-[#E2E8F0]">
                    <p className="text-sm font-semibold text-[#111827] truncate">{user?.name}</p>
                    <p className="text-xs text-[#64748B] truncate">{user?.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate(profileRoute);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-[#111827] hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                  >
                    <UserCircle className="w-4 h-4 text-[#64748B]" />
                    <span>{role === 'admin' ? 'Dashboard Overview' : 'Manage Profile'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full px-4 py-2 text-left text-sm text-[#DC2626] hover:bg-red-50 flex items-center gap-2.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
