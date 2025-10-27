import type { LucideIcon } from "lucide-react";
import type { Timestamp } from "firebase/firestore";

export type Transaction = {
  id: string;
  type: "income" | "expense";
  category: string;
  amount: number;
  date: Timestamp | Date;
  description: string;
  userId: string;
};

export type Category = {
  value: string;
  label: string;
  icon: LucideIcon;
  color: string;
  type: "income" | "expense";
};

export type Budget = {
  id: string;
  category: string;
  amount: number;
  userId: string;
  month: number;
  year: number;
};
