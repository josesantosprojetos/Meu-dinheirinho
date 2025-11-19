'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Logo } from '@/components/logo';
import Link from 'next/link';
import { useAuth } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import Image from 'next/image';

const formSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
});

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    if (!auth) {
        toast({
            variant: "destructive",
            title: "Falha na Autenticação",
            description: "O serviço de autenticação não está disponível. Tente novamente mais tarde.",
        });
        setLoading(false);
        return;
    }
    try {
      await signInWithEmailAndPassword(auth, values.email, values.password);
      toast({
        title: 'Login bem-sucedido!',
        description: 'Redirecionando para o painel...',
      });
      router.push('/');
    } catch (error: any) {
      console.error("Firebase Login Error:", error);
      let description = 'Ocorreu um erro desconhecido durante o login. Verifique sua conexão e tente novamente.';
      
      if (error.code) {
        switch (error.code) {
          case 'auth/user-not-found':
          case 'auth/wrong-password':
          case 'auth/invalid-credential':
            description = 'E-mail ou senha incorretos.';
            break;
          case 'auth/invalid-email':
            description = 'O formato do e-mail é inválido.';
            break;
          case 'auth/user-disabled':
            description = 'Este usuário foi desabilitado.';
            break;
          case 'auth/too-many-requests':
            description = 'Acesso bloqueado temporariamente devido a muitas tentativas. Tente novamente mais tarde.';
            break;

          case 'auth/network-request-failed':
            description = 'Falha de conexão. Verifique sua internet e tente novamente.';
            break;
        }
      }
      
      toast({
        variant: 'destructive',
        title: 'Falha no Login',
        description,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full min-h-screen lg:grid lg:grid-cols-2">
      <div className="flex items-center justify-center p-6 md:p-8">
        <div className="mx-auto grid w-full max-w-sm gap-6">
           <div className="text-center">
            <Logo />
            <h1 className="text-2xl font-bold mt-4">Bem-vindo de volta!</h1>
            <p className="text-muted-foreground">
                Faça login para acessar seu painel financeiro.
            </p>
            </div>
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>E-mail</FormLabel>
                    <FormControl>
                        <Input
                        type="email"
                        placeholder="seu@email.com"
                        {...field}
                        />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center">
                        <FormLabel>Senha</FormLabel>
                        <Link
                          href="/forgot-password"
                          className="ml-auto inline-block text-sm text-primary hover:underline"
                        >
                          Esqueceu sua senha?
                        </Link>
                      </div>
                    <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Entrando...' : 'Entrar'}
                </Button>
            </form>
            </Form>
            <div className="text-center text-sm text-muted-foreground space-y-2">
              <p>
                  Não tem uma conta?{' '}
                  <Link href="/signup" className="font-semibold text-primary hover:underline">
                      Cadastre-se
                  </Link>
              </p>
              <Button variant="link" asChild className="text-muted-foreground">
                <Link href="/">Voltar ao início</Link>
              </Button>
            </div>
        </div>
      </div>
      <div className="hidden bg-muted lg:block">
        <Image
            src="https://picsum.photos/seed/money/1920/1080"
            alt="Imagem decorativa de finanças"
            width="1920"
            height="1080"
            data-ai-hint="finance abstract"
            className="h-full w-full object-cover dark:brightness-[0.3]"
        />
      </div>
    </div>
  );
}
