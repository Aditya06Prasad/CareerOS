import { Info } from 'lucide-react';

export function DemoNotice({
  text = 'Sample demonstration data shown. Connect Spring Boot & AI services for live scoring.',
  className = '',
}) {
  return (
    <div
      className={`flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs text-[#1E40AF] ${className}`}
    >
      <Info className="w-4 h-4 text-[#2563EB] shrink-0" />
      <span>{text}</span>
    </div>
  );
}
