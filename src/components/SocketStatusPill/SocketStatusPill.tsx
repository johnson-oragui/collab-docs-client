'use client';

import { ISocketStatusPillProps } from './types';

export default function SocketStatusPill({
  isConnected,
  compact = false,
  className = '',
}: ISocketStatusPillProps) {
  const label = isConnected ? 'Live' : 'Reconnecting';

  return (
    <span
      role="status"
      aria-live="polite"
      title={`Notifications socket: ${label}`}
      className={`inline-flex items-center gap-1.5 rounded-full border text-[11px] font-bold select-none transition-colors ${
        compact ? 'px-2 py-1.5' : 'px-2.5 py-1'
      } ${
        isConnected
          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
          : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30'
      } ${className}`}
    >
      <span className="relative flex h-2 w-2 shrink-0">
        {isConnected && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        )}
        <span
          className={`relative inline-flex rounded-full h-2 w-2 ${
            isConnected ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
          }`}
        />
      </span>
      {!compact && <span>{label}</span>}
    </span>
  );
}
