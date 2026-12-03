const BADGE_STYLES = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  blue: 'bg-blue-50 text-[#2563EB] border-blue-200',
  purple: 'bg-violet-50 text-[#7C3AED] border-violet-200',
  success: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  warning: 'bg-amber-50 text-[#D97706] border-amber-200',
  danger: 'bg-red-50 text-[#DC2626] border-red-200',
};

export function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full border ${
        BADGE_STYLES[variant] || BADGE_STYLES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

const STATUS_MAP = {
  Active: 'success',
  ACTIVE: 'success',
  Approved: 'success',
  APPROVED: 'success',
  Selected: 'success',
  Completed: 'success',
  Verified: 'success',
  Shortlisted: 'purple',
  SHORTLISTED: 'purple',
  'Interview Scheduled': 'blue',
  Interview: 'blue',
  INTERVIEW: 'blue',
  Scheduled: 'blue',
  'Under Review': 'warning',
  UNDER_REVIEW: 'warning',
  Pending: 'warning',
  PENDING: 'warning',
  Paused: 'warning',
  Closed: 'neutral',
  CLOSED: 'neutral',
  Draft: 'neutral',
  DRAFT: 'neutral',
  Inactive: 'neutral',
  INACTIVE: 'neutral',
  Applied: 'neutral',
  APPLIED: 'neutral',
  'Audit Logged': 'neutral',
  Reviewed: 'success',
  Info: 'blue',
  Warning: 'warning',
  High: 'danger',
  Critical: 'danger',
  Flagged: 'danger',
  Rejected: 'danger',
  REJECTED: 'danger',
  Suspended: 'danger',
  SUSPENDED: 'danger',
  Low: 'neutral',
  Medium: 'warning',
};

export function StatusBadge({ status, className = '' }) {
  const variant = STATUS_MAP[status] || 'neutral';
  return (
    <Badge variant={variant} className={className}>
      {status}
    </Badge>
  );
}
