'use client';

import {
  collection,
  addDoc,
  updateDoc,
  doc,
  writeBatch,
  query,
  where,
  getDocs,
  serverTimestamp,
  Firestore,
} from 'firebase/firestore';
import type { Budget, Transaction } from '@/app/types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

type TransactionInput = Omit<Transaction, 'id' | 'date' | 'userId'>;

export function addTransaction(
  db: Firestore,
  userId: string,
  transaction: TransactionInput
) {
  const transactionWithMeta = {
    ...transaction,
    userId,
    date: serverTimestamp(),
  };

  const colRef = collection(db, `users/${userId}/transactions`);
  addDoc(colRef, transactionWithMeta).catch(async (serverError) => {
    const permissionError = new FirestorePermissionError({
      path: colRef.path,
      operation: 'create',
      requestResourceData: transactionWithMeta,
    });
    errorEmitter.emit('permission-error', permissionError);
  });
}

type BudgetInput = Omit<Budget, 'id' | 'userId' | 'month' | 'year'>;

export async function updateBudgets(
  db: Firestore,
  userId: string,
  budgets: BudgetInput[]
) {
  const month = new Date().getMonth() + 1;
  const year = new Date().getFullYear();

  const budgetsColRef = collection(db, `users/${userId}/budgets`);

  try {
    const batch = writeBatch(db);

    const q = query(
      budgetsColRef,
      where('userId', '==', userId),
      where('month', '==', month),
      where('year', '==', year)
    );

    const querySnapshot = await getDocs(q);
    const existingBudgets: Record<string, { id: string; amount: number }> = {};
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      existingBudgets[data.category] = { id: doc.id, amount: data.amount };
    });

    for (const budget of budgets) {
      const existing = existingBudgets[budget.category];
      if (existing) {
        // Se o orçamento existe e o valor mudou, atualize.
        if (existing.amount !== budget.amount) {
          const docRef = doc(db, budgetsColRef.path, existing.id);
          batch.update(docRef, { amount: budget.amount });
        }
      } else {
        // Se o orçamento não existe, crie um novo.
        const newDocRef = doc(budgetsColRef);
        batch.set(newDocRef, {
          ...budget,
          userId,
          month,
          year,
        });
      }
    }
    
    await batch.commit();
  } catch (serverError: any) {
    const permissionError = new FirestorePermissionError({
      path: budgetsColRef.path,
      operation: 'write',
      requestResourceData: budgets,
    });
    errorEmitter.emit('permission-error', permissionError);
  }
}
