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
import type { Budget, Transaction, Feedback } from '@/app/types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

type TransactionInput = Omit<Transaction, 'id' | 'date' | 'userId' | 'status'>;

export function addTransaction(
  db: Firestore,
  userId: string,
  transaction: TransactionInput
) {
  const transactionWithMeta = {
    ...transaction,
    userId,
    status: 'active' as const,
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

export function updateTransaction(
    db: Firestore,
    userId: string,
    transactionId: string,
    transaction: Partial<TransactionInput>
) {
    const docRef = doc(db, `users/${userId}/transactions`, transactionId);
    updateDoc(docRef, transaction).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: docRef.path,
            operation: 'update',
            requestResourceData: transaction,
        });
        errorEmitter.emit('permission-error', permissionError);
    });
}

export function deleteTransaction(
    db: Firestore,
    userId: string,
    transactionId: string
) {
    const docRef = doc(db, `users/${userId}/transactions`, transactionId);
    const updateData = { status: 'deleted' };
    updateDoc(docRef, updateData).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: docRef.path,
            operation: 'update',
            requestResourceData: updateData,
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
        if (existing.amount !== budget.amount) {
          const docRef = doc(db, budgetsColRef.path, existing.id);
          batch.update(docRef, { amount: budget.amount });
        }
      } else {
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
      operation: 'write', // 'write' covers create, update, and delete in a batch
      requestResourceData: budgets,
    });
    errorEmitter.emit('permission-error', permissionError);
  }
}

export type FeedbackInput = Omit<Feedback, 'id' | 'userId' | 'createdAt' | 'status'>;

export function addFeedback(
  db: Firestore,
  userId: string,
  feedback: FeedbackInput
) {
  const feedbackWithMeta = {
    ...feedback,
    userId,
    status: 'new' as const,
    createdAt: serverTimestamp(),
  };

  const colRef = collection(db, `users/${userId}/feedback`);
  addDoc(colRef, feedbackWithMeta).catch(async (serverError) => {
    const permissionError = new FirestorePermissionError({
      path: colRef.path,
      operation: 'create',
      requestResourceData: feedbackWithMeta,
    });
    errorEmitter.emit('permission-error', permissionError);
  });
}
