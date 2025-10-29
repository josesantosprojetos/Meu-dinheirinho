
'use client';

import { useState, ChangeEvent, useRef } from 'react';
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

const formSchema = z.object({
  firstName: z.string().min(1, 'O nome é obrigatório'),
  lastName: z.string().min(1, 'O sobrenome é obrigatório'),
});

type FormValues = z.infer<typeof formSchema>;

function SettingsPageContents() {
  const { user } = useUser();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const userAvatarUrl = user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName || 'U'}&background=random&color=fff`;

  const defaultFirstName = user?.displayName?.split(' ')[0] || '';
  const defaultLastName = user?.displayName?.split(' ').slice(1).join(' ') || '';

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: defaultFirstName,
      lastName: defaultLastName,
    },
  });

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  async function onSubmit(values: FormValues) {
    setLoading(true);
    // TODO: Implementar a lógica de atualização do perfil do usuário e upload da imagem no Firebase
    console.log('Novos dados do perfil:', values);
    if (avatarPreview) {
        console.log('Nova imagem de avatar selecionada.');
    }
    toast({
      title: 'Perfil Atualizado (Simulação)',
      description: `Seu nome foi alterado para ${values.firstName} ${values.lastName}. A funcionalidade real será conectada em breve.`,
    });
    // Simular uma chamada de API
    await new Promise(resolve => setTimeout(resolve, 1000));
    setLoading(false);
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
                    <AvatarImage src={avatarPreview || userAvatarUrl} alt={user?.displayName || 'Avatar'} />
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
    // A página de configurações não controla mais a aba ativa.
    // Ela é apenas renderizada pelo DashboardLayout.
    // A navegação é tratada pelo clique no layout.
    return (
        <DashboardLayout activeTab="settings" onTabChange={(tab) => router.push('/')}>
            <SettingsPageContents />
        </DashboardLayout>
    )
}
