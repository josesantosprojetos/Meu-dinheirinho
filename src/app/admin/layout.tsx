'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { AdminDashboardLayout } from '@/components/admin/admin-dashboard-layout';

// TODO: Implementar verificação de role de admin de verdade quando o backend estiver ativo.
// Por enquanto, estamos apenas verificando se o usuário está logado.
const ADMIN_EMAILS = ['seu-email-de-admin@exemplo.com']; // Adicione seu email aqui no futuro

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  /*
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
    // TODO: Descomentar e ajustar quando a lógica de admin estiver pronta.
    // if (!isUserLoading && user && !ADMIN_EMAILS.includes(user.email || '')) {
    //   router.replace('/'); // Redireciona para o painel normal se não for admin
    // }
  }, [user, isUserLoading, router]);
  */

  // While firebase auth is down, we will show the layout directly
  // if (isUserLoading || !user) {
  //   return (
  //     <div className="flex items-center justify-center min-h-screen">
  //       <div className="p-8 space-y-4">
  //         <Skeleton className="h-10 w-[250px]" />
  //         <Skeleton className="h-6 w-[200px]" />
  //         <div className="flex items-center space-x-4 pt-4">
  //           <Skeleton className="h-12 w-12 rounded-full" />
  //           <div className="space-y-2">
  //             <Skeleton className="h-4 w-[250px]" />
  //             <Skeleton className="h-4 w-[200px]" />
  //           </div>
  //         </div>
  //       </div>
  //     </div>
  //   );
  // }

  // TODO: Adicionar verificação de admin real aqui
  // const isAdmin = ADMIN_EMAILS.includes(user.email || '');
  // if (!isAdmin) {
  //    return null; // Ou mostrar uma página de "Acesso Negado"
  // }


  return (
    <AdminDashboardLayout>
        {children}
    </AdminDashboardLayout>
  );
}
