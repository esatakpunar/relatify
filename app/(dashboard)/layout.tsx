import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getUserProfile, getUserCompanies } from '@/queries/auth';
import { DashboardShell } from '@/components/layout/dashboard-shell';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  const profile = await getUserProfile(user.id);
  const companies = await getUserCompanies(user.id);

  // If user has no companies, redirect to onboarding
  if (!profile || companies.length === 0) {
    redirect('/auth/onboarding');
  }

  // Get the first company (for MVP, we'll use the first one)
  const currentCompany = companies[0];

  return (
    <DashboardShell
      profile={profile}
      currentCompany={currentCompany.company!}
    >
      {children}
    </DashboardShell>
  );
}
