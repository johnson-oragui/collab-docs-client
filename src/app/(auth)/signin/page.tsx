import Signin from './Signin';

export default async function SigninPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <div className="dark:bg-slate-950 ">
      <Signin rawNext={next} />
    </div>
  );
}
