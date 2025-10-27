import type { LucideIcon } from "lucide-react";

export type Transaction = {
  id: string;
  type: "income" | "expense";
  category: string;
  amount: number;
  date: Date;
  description: string;
};

export type Category = {
  value: string;
  label: string;
  icon: LucideIcon;
  color: string;
  type: "income" | "expense";
};

export type Budget = {
  category: string;
  amount: number;
};
