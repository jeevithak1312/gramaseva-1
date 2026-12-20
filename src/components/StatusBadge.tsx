import { CheckCircle2, Clock, Eye, Inbox, XCircle } from 'lucide-react';
import type { ComplaintStatus, Language } from '../lib/types';
import { TRANSLATIONS } from '../lib/i18n';

interface StatusBadgeProps {
  status: ComplaintStatus;
  lang: Language;
}

const STATUS_STYLE: Record<ComplaintStatus, string> = {
  Submitted: 'bg-[#EEF4F0] text-[#1E3A2F] border-[#C6DBD0]',
  'Under Review': 'bg-[#FEF6E7] text-[#92400E] border-[#F3D9A4]',
  'In Progress': 'bg-[#EBF3FE] text-[#1E40AF] border-[#BFD7F9]',
  Resolved: 'bg-[#E7F6EC] text-[#14532D] border-[#B6E2C5]',
  Rejected: 'bg-[#FEECEC] text-[#991B1B] border-[#F5C2C2]',
};

export function StatusIcon({ status, className = 'h-3.5 w-3.5' }: { status: ComplaintStatus; className?: string }) {
  switch (status) {
    case 'Submitted':
      return <Inbox className={className} aria-hidden="true" />;
    case 'Under Review':
      return <Eye className={className} aria-hidden="true" />;
    case 'In Progress':
      return <Clock className={className} aria-hidden="true" />;
    case 'Resolved':
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case 'Rejected':
      return <XCircle className={className} aria-hidden="true" />;
  }
}

export function StatusBadge({ status, lang }: StatusBadgeProps) {
  const label = TRANSLATIONS[lang].statuses[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${STATUS_STYLE[status]}`}
    >
      <StatusIcon status={status} className="h-3.5 w-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}
