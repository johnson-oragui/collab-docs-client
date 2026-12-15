import { Check, X } from 'lucide-react';

export const SignupValidationItem = ({
  met,
  label,
}: {
  met: boolean;
  label: string;
}) => (
  <div
    className={`flex items-center gap-2 text-xs transition-colors ${
      met ? 'text-emerald-500' : 'text-slate-400'
    }`}
  >
    {met ? <Check size={12} /> : <X size={12} />}
    <span>{label}</span>
  </div>
);
