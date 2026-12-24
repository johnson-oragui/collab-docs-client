import DashboardLayout from '../dashboard/DashboardLayout/DashboardLayout';

export default function RootDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
