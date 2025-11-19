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
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';

const formSchema = z.object({
  firstName: z.string().min(1, 'O nome é obrigatório'),
  lastName: z.string().min(1, 'O sobrenome é obrigatório'),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
});

export default function SignupPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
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
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      await updateProfile(userCredential.user, {
        displayName: `${values.firstName} ${values.lastName}`,
      });
      
      toast({
        title: 'Conta criada com sucesso!',
        description: 'Você será redirecionado para o painel.',
      });
      router.push('/');
    } catch (error: any) {
      console.error("Firebase Signup Error:", error);
      let description = 'Ocorreu um erro ao criar sua conta. Tente novamente.';
      
      if (error.code) {
        switch (error.code) {
          case 'auth/email-already-in-use':
            description = 'Este e-mail já está em uso por outra conta.';
            break;
          case 'auth/invalid-email':
            description = 'O formato do e-mail fornecido é inválido.';
            break;
          case 'auth/weak-password':
            description = 'A senha é muito fraca. Tente uma com pelo menos 6 caracteres.';
            break;
           case 'auth/network-request-failed':
            description = 'Falha de conexão. Verifique sua internet e tente novamente.';
            break;
          default:
            description = "Ocorreu um erro desconhecido durante o cadastro."
            break;
        }
      }
      
      toast({
        variant: 'destructive',
        title: 'Falha no Cadastro',
        description,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-md p-6 md:p-8 space-y-6 bg-background rounded-lg shadow-md">
        <div className="text-center">
          <Logo />
          <h1 className="text-2xl font-bold mt-4">Crie sua Conta</h1>
          <p className="text-muted-foreground">
            Comece a organizar suas finanças hoje mesmo.
          </p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome</FormLabel>
                    <FormControl>
                      <Input placeholder="João" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sobrenome</FormLabel>
                    <FormControl>
                      <Input placeholder="Silva" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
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
                  <FormLabel>Senha</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Criando conta...' : 'Criar Conta'}
            </Button>
          </form>
        </Form>
        <div className="text-center text-sm text-muted-foreground space-y-2">
            <p>
                Já tem uma conta?{' '}
                <Link href="/login" className="font-semibold text-primary hover:underline">
                    Faça login
                </Link>
            </p>
            <Button variant="link" asChild className="text-muted-foreground">
                <Link href="/">Voltar ao início</Link>
            </Button>
        </div>
      </div>
    </div>
  );
}
