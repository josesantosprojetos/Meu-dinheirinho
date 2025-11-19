
'use client';

import { useState, ChangeEvent, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/firebase';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { updateProfile } from 'firebase/auth';
import { Skeleton } from '@/components/ui/skeleton';

const formSchema = z.object({
  firstName: z.string().min(1, 'O nome é obrigatório'),
  lastName: z.string().min(1, 'O sobrenome é obrigatório'),
});

type FormValues = z.infer<typeof formSchema>;

function SettingsPageContents() {
  const { user } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Carrega o avatar do localStorage ao montar o componente
  useEffect(() => {
    if (typeof window !== 'undefined' && user) {
      const savedAvatar = localStorage.getItem(`user-avatar-${user.uid}`);
      if (savedAvatar) {
        setAvatarPreview(savedAvatar);
      }
    }
  }, [user]);

  const generateAvatarUrl = () => {
    if (avatarPreview) return avatarPreview;
    if (user?.photoURL) return user.photoURL;
    return `https://ui-avatars.com/api/?name=${user?.displayName || 'U'}&background=random&color=fff`;
  };

  const userAvatarUrl = generateAvatarUrl();
  const defaultFirstName = user?.displayName?.split(' ')[0] || '';
  const defaultLastName = user?.displayName?.split(' ').slice(1).join(' ') || '';

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: defaultFirstName,
      lastName: defaultLastName,
    },
  });
  
  // Atualiza o formulário se os dados do usuário mudarem
  useEffect(() => {
     if(user?.displayName) {
         form.reset({
             firstName: user.displayName.split(' ')[0] || '',
             lastName: user.displayName.split(' ').slice(1).join(' ') || '',
         })
     }
  }, [user, form]);


  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && user) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setAvatarPreview(result);
        if (typeof window !== 'undefined') {
            // Salva a imagem no localStorage para persistência
            localStorage.setItem(`user-avatar-${user.uid}`, result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  async function onSubmit(values: FormValues) {
    setLoading(true);
    
    if (!user) {
        toast({ title: "Erro", description: "Usuário não encontrado.", variant: "destructive" });
        setLoading(false);
        return;
    }

    try {
        const newDisplayName = `${values.firstName} ${values.lastName}`;
        // Aqui seria a lógica de upload da imagem para o Firebase Storage
        // Por enquanto, a imagem já está salva no localStorage

        await updateProfile(user, {
            displayName: newDisplayName,
            // A photoURL seria a do localStorage, que já é usada por `generateAvatarUrl`
            photoURL: avatarPreview || user.photoURL,
        });
        
        toast({
            title: 'Perfil Atualizado!',
            description: 'Suas informações foram salvas com sucesso.',
        });

        // Força uma atualização para que o layout pegue o novo nome de usuário
        router.refresh();

    } catch (error) {
        console.error("Erro ao atualizar perfil:", error);
        toast({
            title: "Erro ao atualizar",
            description: "Não foi possível salvar as alterações.",
            variant: "destructive",
        })
    } finally {
        setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configurações da Conta</CardTitle>
        <CardDescription>Gerencie as informações da sua conta e seu perfil.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-2xl">
            <div className="flex flex-col md:flex-row items-center gap-6">
               <div className="relative group">
                <Avatar className="h-24 w-24 border">
                    <AvatarImage src={userAvatarUrl} alt={user?.displayName || 'Avatar'} />
                    <AvatarFallback>{defaultFirstName.charAt(0)}{defaultLastName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div 
                    className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <Camera className="h-8 w-8 text-white" />
                </div>
                <Input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/png, image/jpeg, image/gif"
                    onChange={handleAvatarChange}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 w-full">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome</FormLabel>
                      <FormControl>
                        <Input placeholder="Seu nome" {...field} />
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
                        <Input placeholder="Seu sobrenome" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}


export default function SettingsPage() {
    const router = useRouter();
    const { user, isUserLoading } = useUser();

    useEffect(() => {
        // Redireciona para o signup se não houver usuário após o carregamento
        if (!isUserLoading && !user) {
            router.replace('/signup');
        }
    }, [user, isUserLoading, router]);

    if (isUserLoading || !user) {
        return (
            <DashboardLayout activeTab="settings" onTabChange={(tab) => router.push('/')}>
                <div className="space-y-4">
                    <Skeleton className="h-10 w-48" />
                    <Card>
                        <CardHeader>
                            <Skeleton className="h-8 w-64" />
                            <Skeleton className="h-4 w-80" />
                        </CardHeader>
                        <CardContent className="space-y-8">
                           <div className="flex items-center gap-6">
                                <Skeleton className="h-24 w-24 rounded-full" />
                                <div className="space-y-2 flex-1">
                                    <Skeleton className="h-10 w-full" />
                                    <Skeleton className="h-10 w-full" />
                                </div>
                           </div>
                           <Skeleton className="h-10 w-32" />
                        </CardContent>
                    </Card>
                </div>
            </DashboardLayout>
        );
    }
    
    return (
        <DashboardLayout activeTab="settings" onTabChange={(tab) => router.push('/')}>
            <SettingsPageContents />
        </DashboardLayout>
    )
}
