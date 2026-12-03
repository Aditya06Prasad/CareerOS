import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { useAuth } from '../../hooks/useAuth';

export function ModulePlaceholderPage({ title, description, priorityLabel }) {
  const { user } = useAuth();

  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        badge={<Badge variant="blue">{priorityLabel || 'Module Ready'}</Badge>}
      />
      <div className="card-surface p-6">
        <p className="text-sm text-[#64748B]">
          Authenticated as <span className="font-semibold text-[#111827]">{user?.name}</span> (
          <span className="capitalize">{user?.role}</span>). This module route is wired into the
          CareerOS shell and will be implemented in the upcoming module milestone.
        </p>
      </div>
    </div>
  );
}
