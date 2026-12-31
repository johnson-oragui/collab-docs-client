import Footer from '@/components/footer/Footer';
import Header from '@/components/header/Header';
import type { Metadata } from 'next';
import AuthLayoutClient from './AuthLayoutClient';

export const metadata: Metadata = {
  title: 'Collab Docs | Authentication',
};

export default function AuthenticationLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Header />
      <div className="w-full mx-auto md:p-8 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 ">
        <AuthLayoutClient>{children}</AuthLayoutClient>
      </div>

      <Footer />
    </>
  );
}
