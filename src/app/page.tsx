'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { Dashboard } from "@/components/dashboard/dashboard";
import { Skeleton } from '@/components/ui/skeleton';

export default function HomePage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('dashboard');

  /*
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);
  */

  if (isUserLoading || !user) {
    // Show a loading/skeleton state while authentication is being checked
    // or if we are in development mode without a logged in user.
    return (
      <DashboardLayout activeTab={activeTab} setActiveTab={setActiveTab}>
        {(setActiveTab) => <Dashboard activeTab={activeTab} setActiveTab={setActiveTab} />}
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      {(setActiveTab) => <Dashboard activeTab={activeTab} setActiveTab={setActiveTab} />}
    </DashboardLayout>
  );
}
