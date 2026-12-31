import { fetchInitialInvitationsSSR } from '@/lib/server/invitations-ssr';
import { IInvitationsQueryParams } from './types';
import MembersWorkspace from './membersWorkspace/MembersWorkspace';

export const dynamic = 'force-dynamic';

type TSearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(val: string | string[] | undefined): string {
  return Array.isArray(val) ? (val[0] ?? '') : (val ?? '');
}

export default async function MembersPage({
  searchParams,
}: {
  searchParams: TSearchParams;
}) {
  const sp = await searchParams;
  const initialFilters = {
    page: Math.max(1, Number(firstParam(sp.page) || 1) || 1),
    limit: Math.min(100, Math.max(1, Number(firstParam(sp.limit) || 10) || 10)),
    status:
      (firstParam(sp.status) as IInvitationsQueryParams['status']) ||
      ('' as IInvitationsQueryParams['status']),
    expired:
      (firstParam(sp.expired) as IInvitationsQueryParams['expired']) ||
      ('' as IInvitationsQueryParams['expired']),
    expiredFrom: firstParam(sp.expiredFrom),
    expiredTo: firstParam(sp.expiredTo),
    role: firstParam(sp.role),
    invitationId: firstParam(sp.invitationId),
    email: firstParam(sp.email),
  };

  const initialInvitations = await fetchInitialInvitationsSSR(initialFilters);

  return (
    <MembersWorkspace
      initialFilters={initialFilters}
      initialInvitations={initialInvitations}
    />
  );
}
