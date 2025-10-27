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

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="p-8 space-y-4">
            <Skeleton className="h-10 w-[250px]" />
            <Skeleton className="h-6 w-[200px]" />
            <div className="flex items-center space-x-4 pt-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                </div>
            </div>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      {(setActiveTab) => <Dashboard activeTab={activeTab} setActiveTab={setActiveTab} />}
    </DashboardLayout>
  );
}
