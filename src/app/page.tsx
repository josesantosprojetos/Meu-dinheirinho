'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { Dashboard } from "@/components/dashboard/dashboard";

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

  // While firebase auth is down, we will show the layout directly
  // if (isUserLoading || !user) {
  //   return (
  //     <DashboardLayout activeTab={activeTab} setActiveTab={setActiveTab}>
  //       <Dashboard activeTab={activeTab} setActiveTab={setActiveTab} />
  //     </DashboardLayout>
  //   );
  // }

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      <Dashboard activeTab={activeTab} onTabChange={setActiveTab} />
    </DashboardLayout>
  );
}
