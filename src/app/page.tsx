
'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { Dashboard } from "@/components/dashboard/dashboard";

export default function HomePage() {
  const { isUserLoading } = useUser();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (isUserLoading) {
    // Você pode mostrar um skeleton/loading screen aqui enquanto o estado de auth é determinado
    return (
       <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
         <Dashboard activeTab={activeTab} onTabChange={setActiveTab} />
       </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      <Dashboard activeTab={activeTab} onTabChange={setActiveTab} />
    </DashboardLayout>
  );
}
