import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

const STYLES = {
  success: {
    icon: CheckCircle2,
    border: 'border-l-4 border-l-[#16A34A]',
    iconColor: 'text-[#16A34A]',
  },
  error: {
    icon: AlertCircle,
    border: 'border-l-4 border-l-[#DC2626]',
    iconColor: 'text-[#DC2626]',
  },
  warning: {
    icon: AlertCircle,
    border: 'border-l-4 border-l-[#D97706]',
    iconColor: 'text-[#D97706]',
  },
  info: {
    icon: Info,
    border: 'border-l-4 border-l-[#2563EB]',
    iconColor: 'text-[#2563EB]',
  },
};

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const cfg = STYLES[toast.type] || STYLES.info;
        const Icon = cfg.icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto bg-white border border-[#E2E8F0] ${cfg.border} rounded-xl shadow-lg p-3.5 flex items-start gap-3`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${cfg.iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#111827]">{toast.title}</p>
              {toast.message && (
                <p className="text-xs text-[#64748B] mt-0.5">{toast.message}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-[#64748B] hover:text-[#111827] cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
