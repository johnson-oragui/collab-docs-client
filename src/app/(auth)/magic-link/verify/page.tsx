import MagicLinkVerify from './MagicLinkVerify';

export default async function MagicLinkage({
  searchParams,
}: {
  searchParams: Promise<{ auth: string; token: string }>;
}) {
  const { auth, token } = await searchParams;

  return <MagicLinkVerify authFlow={auth ?? ''} token={token ?? ''} />;
}
