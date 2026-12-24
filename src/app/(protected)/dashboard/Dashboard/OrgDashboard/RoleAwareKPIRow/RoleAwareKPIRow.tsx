import { IRoleAwareKPIRowProps } from './types';

export const RoleAwareKPIRow = ({
  isOwnerOrAdmin,
  docs,
  seatUsage,
  storageLabel,
}: IRoleAwareKPIRowProps) => {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white dark:bg-slate-900 rounded-[1.75rem] border border-slate-200 dark:border-slate-800 p-5 shadow-lg">
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
          {isOwnerOrAdmin ? 'Organization Docs' : 'My Active Docs'}
        </p>
        <p className="text-3xl font-black mt-2">{docs.length}</p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[1.75rem] border border-slate-200 dark:border-slate-800 p-5 shadow-lg">
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
          {isOwnerOrAdmin ? 'Active Seats' : 'Pending Reviews'}
        </p>
        <p className="text-3xl font-black mt-2">
          {isOwnerOrAdmin
            ? `${seatUsage.used}/${seatUsage.limit}`
            : docs.filter((d) => d.status === 'In Review').length}
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[1.75rem] border border-slate-200 dark:border-slate-800 p-5 shadow-lg">
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
          {isOwnerOrAdmin ? 'Storage Used' : 'Published'}
        </p>
        <p className="text-2xl sm:text-3xl font-black mt-2">
          {isOwnerOrAdmin
            ? storageLabel
            : docs.filter((d) => d.status === 'Published').length}
        </p>
      </div>
    </section>
  );
};
