import {
  Briefcase,
  Car,
  HeartPulse,
  Home,
  PenTool,
  ShoppingCart,
  Ticket,
  Zap,
} from "lucide-react";
import type { Category } from "./types";

// As categorias permanecem estáticas por enquanto para simplificar.
// Em uma versão futura, elas poderiam ser personalizáveis e vir do Firestore.
export const categories: Category[] = [
  {
    value: "salary",
    label: "Salário",
    icon: Briefcase,
    color: "hsl(var(--chart-1))",
    type: "income",
  },
  {
    value: "freelance",
    label: "Freelance",
    icon: PenTool,
    color: "hsl(var(--chart-2))",
    type: "income",
  },
  {
    value: "groceries",
    label: "Supermercado",
    icon: ShoppingCart,
    color: "hsl(var(--chart-1))",
    type: "expense",
  },
  {
    value: "transportation",
    label: "Transporte",
    icon: Car,
    color: "hsl(var(--chart-2))",
    type: "expense",
  },
  {
    value: "entertainment",
    label: "Lazer",
    icon: Ticket,
    color: "hsl(var(--chart-3))",
    type: "expense",
  },
  {
    value: "health",
    label: "Saúde",
    icon: HeartPulse,
    color: "hsl(var(--chart-4))",
    type: "expense",
  },
  {
    value: "housing",
    label: "Moradia",
    icon: Home,
    color: "hsl(var(--chart-5))",
    type: "expense",
  },
  {
    value: "utilities",
    label: "Contas",
    icon: Zap,
    color: "hsl(var(--chart-1))",
    type: "expense",
  },
];
