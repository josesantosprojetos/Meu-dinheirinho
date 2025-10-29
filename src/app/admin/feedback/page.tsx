'use client';

import { useMemo } from 'react';
import { useCollection, useFirestore } from '@/firebase';
import {
  collectionGroup,
  query,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import type { Feedback, FeedbackFirestore } from '@/app/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { MessageSquareWarning } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import { updateDoc, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

function FeedbackStatusBadge({ status }: { status: Feedback['status'] }) {
  switch (status) {
    case 'new':
      return <Badge variant="default">Novo</Badge>;
    case 'in-progress':
      return <Badge variant="secondary">Em Progresso</Badge>;
    case 'resolved':
      return <Badge className="bg-green-600 text-white hover:bg-green-700">Resolvido</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export default function AdminFeedbackPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const feedbackQuery = useMemo(() => {
    if (!firestore) return null;
    return query(collectionGroup(firestore, 'feedback'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const {
    data: feedbackData,
    isLoading: isFeedbackLoading,
  } = useCollection<FeedbackFirestore>(feedbackQuery);

  const feedbacks: Feedback[] = useMemo(() => {
    if (!feedbackData) return [];
    return feedbackData.map((f) => ({
      ...f,
      id: f.id,
      createdAt: f.createdAt ? (f.createdAt as unknown as Timestamp).toDate() : new Date(),
    }));
  }, [feedbackData]);

  const handleStatusChange = async (feedback: Feedback, status: Feedback['status']) => {
    if (!firestore) return;
    const docRef = doc(firestore, `users/${feedback.userId}/feedback`, feedback.id);
    try {
      await updateDoc(docRef, { status });
      toast({
        title: 'Status do Feedback Atualizado',
        description: `O feedback foi marcado como "${status}".`,
      });
    } catch (error) {
      console.error("Error updating feedback status:", error);
      toast({
        variant: 'destructive',
        title: 'Erro ao Atualizar',
        description: 'Não foi possível alterar o status do feedback.',
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquareWarning className="h-5 w-5 text-primary" />
          Relatórios de Feedback
        </CardTitle>
        <CardDescription>
          Visualize e gerencie os feedbacks enviados pelos usuários.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isFeedbackLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">Status</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead className="hidden md:table-cell">Página</TableHead>
                <TableHead className="hidden lg:table-cell">Enviado em</TableHead>
                <TableHead className="w-[50px] text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {feedbacks.length === 0 && !isFeedbackLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    Nenhum feedback encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                feedbacks.map((feedback) => (
                  <TableRow key={feedback.id}>
                    <TableCell>
                      <FeedbackStatusBadge status={feedback.status} />
                    </TableCell>
                    <TableCell className="max-w-[300px] truncate">
                      <p className="font-medium">{feedback.description}</p>
                      <p className="text-xs text-muted-foreground">
                        User ID: {feedback.userId}
                      </p>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant="outline">{feedback.pageUrl}</Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {feedback.createdAt.toLocaleString('pt-BR')}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Alterar Status</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleStatusChange(feedback, 'new')}>
                            Marcar como Novo
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(feedback, 'in-progress')}>
                            Marcar como Em Progresso
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(feedback, 'resolved')}>
                            Marcar como Resolvido
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
