'use client';

import { useMemo, useState } from 'react';
import { IOrgDashboardProps } from './types';
import { DocumentsControlsCard } from './DocumentsControlsCard/DocumentsControlsCard';
import { RoleAwareKPIRow } from './RoleAwareKPIRow/RoleAwareKPIRow';
import { Header } from './Header/Header';

export default function OrgDashboard({
  role,
  userName,
  seatUsage = { used: 12, limit: 25 },
  storageLabel = '18.4 GB / 100 GB',
  docs,
  onCreateDoc,
  onInviteMember,
}: IOrgDashboardProps) {
  const isOwnerOrAdmin = role === 'ORG_ADMIN' || role === 'SUPER_ADMIN';
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'mine' | 'governance'>(
    'all',
  );

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return docs.filter((doc) => {
      const matchesQuery = !q || doc.title.toLowerCase().includes(q);
      const matchesTab =
        activeTab === 'all' || (activeTab === 'mine' && doc.assignedToMe);
      return matchesQuery && matchesTab;
    });
  }, [docs, query, activeTab]);

  return (
    <div className="min-h-screen max-w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white">
      <div className="max-w-full">
        <main className="max-w-full lg:col-span-9 space-y-6">
          <Header
            isOwnerOrAdmin={isOwnerOrAdmin}
            onCreateDoc={onCreateDoc}
            onInviteMember={onInviteMember}
            userName={userName}
          />

          <RoleAwareKPIRow
            docs={docs}
            isOwnerOrAdmin={isOwnerOrAdmin}
            seatUsage={seatUsage}
            storageLabel={storageLabel}
          />

          <DocumentsControlsCard
            activeTab={activeTab}
            filteredDocs={filteredDocs}
            isOwnerOrAdmin={isOwnerOrAdmin}
            query={query}
            setActiveTab={setActiveTab}
            setQuery={setQuery}
          />
        </main>
      </div>
    </div>
  );
}
