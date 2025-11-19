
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
import { sendPasswordResetEmail } from 'firebase/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const formSchema = z.object({
  email: z.string().email('Por favor, insira um e-mail válido.'),
});

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const auth = useAuth();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    if (!auth) {
        toast({
            variant: "destructive",
            title: "Falha na Autenticação",
            description: "O serviço de autenticação não está disponível.",
        });
        setLoading(false);
        return;
    }
    try {
      await sendPasswordResetEmail(auth, values.email);
      toast({
        title: 'E-mail Enviado!',
        description: 'Verifique sua caixa de entrada para as instruções de redefinição de senha.',
      });
      form.reset();
    } catch (error: any) {
      console.error("Firebase Forgot Password Error:", error);
      let description = 'Ocorreu um erro. Tente novamente.';
      
      if (error.code === 'auth/user-not-found') {
        // Por segurança, não informamos que o usuário não foi encontrado.
        description = 'Se este e-mail estiver cadastrado, um link de redefinição será enviado.';
         toast({
            title: 'Verifique seu E-mail',
            description,
        });
      } else {
         toast({
            variant: 'destructive',
            title: 'Falha ao Enviar E-mail',
            description,
        });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-fit">
              <Logo />
            </div>
          <CardTitle className="text-2xl">Esqueceu sua senha?</CardTitle>
          <CardDescription>
            Sem problemas. Insira seu e-mail e enviaremos um link para você criar uma nova senha.
          </CardDescription>
        </CardHeader>
        <CardContent>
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
                <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Enviando...' : 'Enviar Link de Redefinição'}
                </Button>
            </form>
            </Form>
            <div className="mt-4 text-center text-sm">
              Lembrou da senha?{' '}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Faça login
              </Link>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
