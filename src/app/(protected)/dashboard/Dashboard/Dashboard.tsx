'use client';

import OrgDashboard from './OrgDashboard/OrgDashboard';

export default function Dashboard() {
  // TODO: fetch dashboard data
  return (
    <OrgDashboard
      docs={[
        {
          editorsCount: 2,
          id: '21',
          status: 'Draft',
          title: 'New',
          updatedAt: '',
          assignedToMe: true,
        },
      ]}
      role="ORG_ADMIN"
      userName="Johnson"
      onCreateDoc={() => {}}
      onInviteMember={() => {}}
    />
  );
}
