import type { LucideIcon } from "lucide-react";
import type { Timestamp } from "firebase/firestore";

// This type represents the data structure as it is presented in the UI components
export type Transaction = {
  id: string;
  type: "income" | "expense";
  category: string;
  amount: number;
  date: Date; // UI components will work with standard Date objects
  description: string;
  paymentMethod: string;
  userId: string;
  status: 'active' | 'deleted'; // To support soft deletes
  editedAt?: Date;
  previousState?: Omit<Transaction, 'id' | 'userId' | 'status' | 'previousState' | 'editedAt'>;
};

// This type represents the data structure as it is stored in Firestore
export type TransactionFirestore = Omit<Transaction, 'id' | 'date'> & {
  date: Timestamp; // Firestore uses Timestamps
};


export type Category = {
  value: string;
  label: string;
  icon: LucideIcon;
  color: string;
  type: "income" | "expense";
};

// This type represents the data structure for UI and storage
export type Budget = {
  id: string;
  category: string;
  amount: number;
  userId: string;
  month: number;
  year: number;
};

// This type represents feedback or a bug report submitted by a user.
export type Feedback = {
  id: string;
  userId: string;
  description: string;
  pageUrl: string;
  userAgent: string;
  createdAt: Date;
  status: 'new' | 'in-progress' | 'resolved';
}

export type FeedbackFirestore = Omit<Feedback, 'id' | 'createdAt'> & {
  createdAt: Timestamp;
};
