import { useEffect, useState } from 'react';
import { ShieldAlert, UserCheck, UserX, Users } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { SearchBar } from '../../components/common/SearchBar';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { LoadingState } from '../../components/common/LoadingState';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { ProfileAvatar } from '../../components/common/ProfileAvatar';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { adminService } from '../../services/adminService';
import { formatDateShort } from '../../utils/formatters';

const STATUS_BADGE = {
  ACTIVE: 'success',
  INACTIVE: 'warning',
  SUSPENDED: 'danger',
};

const ROLE_BADGE = {
  STUDENT: 'blue',
  RECRUITER: 'purple',
  ADMIN: 'success',
};

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmTarget, setConfirmTarget] = useState(null);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      adminService
        .getUsers({ q: search, role: roleFilter, status: statusFilter })
        .then((data) => {
          if (active) setUsers(Array.isArray(data) ? data : []);
        })
        .catch((err) => {
          if (active) {
            showToast({ title: 'Failed to load users', message: err.message, type: 'error' });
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
  }, [search, roleFilter, statusFilter, showToast]);

  const handleConfirmToggle = async () => {
    if (!confirmTarget) return;
    const nextStatus = confirmTarget.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      const updated = await adminService.updateUserStatus(confirmTarget.id, nextStatus);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      showToast({
        title: 'Account updated',
        message: `${updated.fullName} is now ${updated.status}.`,
        type: 'success',
      });
    } catch (err) {
      showToast({ title: 'Action failed', message: err.message, type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Manage student, recruiter, and administrator accounts and control account access."
        badge={<Badge variant="blue">{users.length} Users</Badge>}
      />

      {/* Search & Filters */}
      <div className="card-surface p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by name, email, or organization..."
        />
        <FilterDropdown
          value={roleFilter}
          onChange={setRoleFilter}
          options={[
            { value: 'all', label: 'All Roles' },
            { value: 'STUDENT', label: 'Students' },
            { value: 'RECRUITER', label: 'Recruiters' },
            { value: 'ADMIN', label: 'Admins' },
          ]}
        />
        <FilterDropdown
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: 'All Account Statuses' },
            { value: 'ACTIVE', label: 'Active' },
            { value: 'INACTIVE', label: 'Inactive' },
            { value: 'SUSPENDED', label: 'Suspended' },
          ]}
        />
      </div>

      {loading ? (
        <LoadingState rows={5} label="Loading platform users..." />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching users found"
          description="Adjust your search term or role/status filters."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setRoleFilter('all');
                setStatusFilter('all');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3.5 px-5">User</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Organization</th>
                  <th className="py-3.5 px-4">Joined</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {users.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  const isActive = u.status === 'ACTIVE';
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <ProfileAvatar name={u.fullName} initials={u.avatarInitials} size="sm" />
                          <div>
                            <p className="font-semibold text-[#111827]">{u.fullName}</p>
                            <p className="text-xs text-[#64748B]">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant={ROLE_BADGE[u.role] || 'neutral'}>{u.role}</Badge>
                      </td>
                      <td className="py-4 px-4 text-xs text-[#64748B]">
                        {u.organization || '—'}
                      </td>
                      <td className="py-4 px-4 text-xs text-[#64748B]">
                        {formatDateShort(u.createdAt)}
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant={STATUS_BADGE[u.status] || 'neutral'}>{u.status}</Badge>
                      </td>
                      <td className="py-4 px-5 text-right">
                        {isSelf ? (
                          <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            Current Session
                          </span>
                        ) : (
                          <Button
                            variant={isActive ? 'danger' : 'primary'}
                            size="sm"
                            onClick={() => setConfirmTarget(u)}
                          >
                            {isActive ? (
                              <>
                                <UserX className="w-3.5 h-3.5" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3.5 h-3.5" />
                                Activate
                              </>
                            )}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmationDialog
        isOpen={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleConfirmToggle}
        title={confirmTarget?.status === 'ACTIVE' ? 'Deactivate Account' : 'Activate Account'}
        message={
          confirmTarget?.status === 'ACTIVE'
            ? `Deactivate ${confirmTarget?.fullName} (${confirmTarget?.email})? They will be blocked from signing in until reactivated.`
            : `Reactivate ${confirmTarget?.fullName} (${confirmTarget?.email})?`
        }
        confirmLabel={confirmTarget?.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
        variant={confirmTarget?.status === 'ACTIVE' ? 'danger' : 'primary'}
      />
    </div>
  );
}
