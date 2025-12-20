
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Bug } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore } from '@/firebase';
import { addFeedback } from '@/app/services/firestore-service';
import { usePathname, useRouter } from 'next/navigation';

const feedbackSchema = z.object({
  description: z.string().min(10, 'Por favor, forneça uma descrição com pelo menos 10 caracteres.').max(1000, 'A descrição não pode exceder 1000 caracteres.'),
});

type FeedbackFormValues = z.infer<typeof feedbackSchema>;

export function FeedbackButton() {
  const { user } = useUser();
  const firestore = useFirestore();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      description: '',
    },
  });

  const onSubmit = (values: FeedbackFormValues) => {
    if (!user || !firestore) {
        toast({
            variant: "destructive",
            title: "Erro",
            description: "Você precisa estar logado para enviar feedback."
        });
        router.push('/signup');
        return;
    }

    const feedbackData = {
        description: values.description,
        pageUrl: pathname,
        userAgent: navigator.userAgent,
    };

    addFeedback(firestore, user.uid, feedbackData);

    toast({
        title: 'Feedback Enviado!',
        description: 'Obrigado por nos ajudar a melhorar o Gastei Meu Dinheirinho.',
    });
    setOpen(false);
    form.reset();
  };

  // Do not show the button if user is not logged in or on auth pages
  if (!user || pathname.startsWith('/login') || pathname.startsWith('/signup')) {
    return null;
  }
  
  const handleTriggerClick = () => {
      if (!user) {
          router.push('/signup');
      } else {
          setOpen(true);
      }
  }


  return (
    <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
            <Button
                variant="outline"
                size="icon"
                className="fixed bottom-4 right-4 z-50 h-14 w-14 rounded-full shadow-lg"
                onClick={handleTriggerClick}
            >
                <Bug className="h-6 w-6" />
                <span className="sr-only">Reportar Bug</span>
            </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
                <DialogTitle>Reportar um Problema</DialogTitle>
                <DialogDescription>
                    Encontrou um bug ou tem uma sugestão? Conte-nos para que possamos melhorar.
                </DialogDescription>
            </DialogHeader>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Descrição do Problema</FormLabel>
                                <FormControl>
                                    <Textarea
                                        placeholder="Ex: Ao tentar adicionar uma transação, o valor fica negativo..."
                                        className="min-h-[120px]"
                                        {...field}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <DialogFooter>
                        <Button type="submit" disabled={form.formState.isSubmitting}>
                            {form.formState.isSubmitting ? "Enviando..." : "Enviar Feedback"}
                        </Button>
                    </DialogFooter>
                </form>
            </Form>
        </DialogContent>
    </Dialog>
  );
}
