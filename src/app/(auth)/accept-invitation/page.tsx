import { getFirstParam } from '@/lib/util/getFirstParam';
import AcceptInvitationClient from './AcceptInvitationClient';
import { TSearchParams } from './types';

export const dynamic = 'force-dynamic';

export default async function AcceptInvitationPage({
  searchParams,
}: {
  searchParams: TSearchParams;
}) {
  const sp = await searchParams;
  const token = getFirstParam(sp.token).trim();

  return <AcceptInvitationClient token={token} />;
}
