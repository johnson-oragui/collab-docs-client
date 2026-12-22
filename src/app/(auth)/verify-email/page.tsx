import VerifyEmail from './VerifyEmail';

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ auth: string; token: string }>;
}) {
  const { auth, token } = await searchParams;
  return <VerifyEmail authFlow={auth ?? ''} token={token ?? ''} />;
}
