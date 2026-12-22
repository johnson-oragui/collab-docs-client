import ResetPassword from './ResetPassword';

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ auth: string; token: string }>;
}) {
  const { auth, token } = await searchParams;
  return <ResetPassword authFlow={auth ?? ''} token={token ?? ''} />;
}
