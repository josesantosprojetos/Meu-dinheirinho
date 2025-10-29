
import { ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function AccessDeniedPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-center p-4">
      <ShieldAlert className="h-16 w-16 text-destructive mb-4" />
      <h1 className="text-3xl font-bold mb-2">Acesso Negado</h1>
      <p className="text-muted-foreground max-w-md mb-6">
        Este conteúdo está disponível apenas através do nosso aplicativo oficial.
      </p>
       <p className="text-sm text-muted-foreground">
        Se você acredita que isso é um erro, por favor entre em contato com o suporte.
      </p>
    </div>
  );
}
