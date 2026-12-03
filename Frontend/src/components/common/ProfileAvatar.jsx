import { getInitials } from '../../utils/formatters';

export function ProfileAvatar({ name, initials, size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-9 h-9 text-xs',
    lg: 'w-12 h-12 text-sm',
    xl: 'w-16 h-16 text-lg',
  };

  const label = initials || getInitials(name);

  return (
    <div
      className={`rounded-full brand-gradient text-white font-semibold flex items-center justify-center shrink-0 select-none ${
        sizes[size] || sizes.md
      } ${className}`}
      aria-label={name || 'User avatar'}
    >
      {label}
    </div>
  );
}
