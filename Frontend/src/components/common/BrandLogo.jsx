import { Link } from 'react-router-dom';

export function BrandLogo({ to = '/', dark = false, collapsed = false }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 select-none group">
      <div className="w-9 h-9 rounded-xl brand-gradient flex items-center justify-center shadow-sm shrink-0">
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
          <path
            d="M7 12.5C7 8.91015 9.91015 6 13.5 6H17V9H13.5C11.567 9 10 10.567 10 12.5C10 14.433 11.567 16 13.5 16H17V19H13.5C9.91015 19 7 16.0899 7 12.5Z"
            fill="white"
          />
          <circle cx="17" cy="12.5" r="2.1" fill="white" />
        </svg>
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-none">
          <span
            className={`text-[17px] font-bold tracking-tight ${
              dark ? 'text-white' : 'text-[#111827]'
            }`}
          >
            Career<span className="text-[#2563EB]">OS</span>
          </span>
          <span
            className={`text-[10px] font-medium tracking-wide uppercase mt-0.5 ${
              dark ? 'text-slate-400' : 'text-[#64748B]'
            }`}
          >
            Placement AI
          </span>
        </div>
      )}
    </Link>
  );
}
