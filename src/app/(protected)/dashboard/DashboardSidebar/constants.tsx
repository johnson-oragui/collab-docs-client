import { TOrgRole } from './types';

export const ROLE_BADGE_STYLES: Record<TOrgRole, string> = {
  ORG_ADMIN:
    'bg-indigo-600/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/30',
  ORG_SUB_ADMIN:
    'bg-violet-600/15 text-violet-600 dark:text-violet-300 border-violet-500/30',
  ORG_MEMBER:
    'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700',
  SUPER_ADMIN:
    'bg-indigo-600/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/30',
};
