'use client';

import { Building2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { IOrganizationSelectStepProps } from './types';

export function OrganizationSelectStep({
  email,
  organisations,
  selectedOrganisationId,
  isSubmitting,
  onSelectOrganisation,
  onBack,
}: IOrganizationSelectStepProps) {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
        Signing in as <span className="font-bold">{email}</span>. Choose which
        workspace to open:
      </div>

      <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
        {organisations.map((org) => {
          const isSelected = selectedOrganisationId === org.organisationId;

          return (
            <button
              key={org.organisationId}
              type="button"
              disabled={isSubmitting}
              onClick={() => onSelectOrganisation(org.organisationId)}
              className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400/60'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  <Building2 size={18} />
                </div>

                <div className="min-w-0">
                  <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
                    {org.organisationName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Role: {org.role?.replaceAll('_', ' ')}
                  </p>
                </div>
              </div>

              {isSelected && (
                <CheckCircle2 size={20} className="text-indigo-600 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onBack}
          className="w-1/3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold py-3.5 rounded-2xl transition-all flex items-center justify-center gap-1.5 text-sm"
        >
          <ArrowLeft size={16} /> Back
        </button>

        <button
          type="submit"
          disabled={isSubmitting || !selectedOrganisationId}
          className="w-2/3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-2xl transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 text-sm"
        >
          {isSubmitting ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            'Continue to Workspace'
          )}
        </button>
      </div>
    </div>
  );
}
