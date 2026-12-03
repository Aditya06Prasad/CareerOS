export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  disabled = false,
  onClick,
  ...props
}) {
  const variants = {
    primary:
      'bg-[#2563EB] text-white hover:bg-blue-700 shadow-xs border border-transparent',
    accent:
      'bg-[#7C3AED] text-white hover:bg-violet-700 shadow-xs border border-transparent',
    secondary:
      'bg-white text-[#111827] border border-[#E2E8F0] hover:bg-slate-50 shadow-2xs',
    ghost:
      'bg-transparent text-[#64748B] hover:text-[#111827] hover:bg-slate-100 border border-transparent',
    danger:
      'bg-[#DC2626] text-white hover:bg-red-700 shadow-xs border border-transparent',
    success:
      'bg-[#16A34A] text-white hover:bg-green-700 shadow-xs border border-transparent',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs font-medium rounded-lg gap-1.5',
    md: 'px-4 py-2 text-sm font-medium rounded-xl gap-2',
    lg: 'px-5 py-2.5 text-sm font-semibold rounded-xl gap-2',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        variants[variant] || variants.primary
      } ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
