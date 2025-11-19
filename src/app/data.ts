import {
  Briefcase,
  Car,
  HeartPulse,
  Home,
  PenTool,
  ShoppingCart,
  Ticket,
  Droplet,
  Lightbulb,
  Wifi,
  Landmark,
  Smartphone,
  Globe,
  Utensils,
  PawPrint,
  ShoppingBag,
  Sparkles,
  Ellipsis,
  GraduationCap,
  Laptop,
  UtensilsCrossed,
  MousePointerClick,
} from "lucide-react";
import type { Category } from "./types";

// As categorias permanecem estáticas por enquanto para simplificar.
// Em uma versão futura, elas poderiam ser personalizáveis e vir do Firestore.
export const categories: Category[] = [
  {
    value: "salary",
    label: "Salário",
    icon: Briefcase,
    color: "hsl(142 71% 45%)", // Green
    type: "income",
  },
  {
    value: "freelance",
    label: "Freelance",
    icon: PenTool,
    color: "hsl(152 61% 55%)", // Lighter Green
    type: "income",
  },
  {
    value: "sales",
    label: "Vendas",
    icon: ShoppingBag,
    color: "hsl(162 71% 45%)", // Teal Green
    type: "income",
  },
  {
    value: "groceries",
    label: "Supermercado",
    icon: ShoppingCart,
    color: "hsl(45 93% 47%)", // Yellow
    type: "expense",
  },
  {
    value: "transportation",
    label: "Transporte",
    icon: Car,
    color: "hsl(22 84% 50%)", // Orange
    type: "expense",
  },
  {
    value: "entertainment",
    label: "Lazer",
    icon: Ticket,
    color: "hsl(322 84% 50%)", // Pink
    type: "expense",
  },
  {
    value: "health",
    label: "Saúde",
    icon: HeartPulse,
    color: "hsl(0 84% 50%)", // Red
    type: "expense",
  },
  {
    value: "housing",
    label: "Moradia",
    icon: Home,
    color: "hsl(221 83% 53%)", // Blue
    type: "expense",
  },
  {
    value: "water",
    label: "Água",
    icon: Droplet,
    color: "hsl(200 83% 53%)", // Light Blue
    type: "expense",
  },
  {
    value: "electricity",
    label: "Luz",
    icon: Lightbulb,
    color: "hsl(52 93% 47%)", // Bright Yellow
    type: "expense",
  },
  {
    value: "internet",
    label: "Internet",
    icon: Wifi,
    color: "hsl(210 83% 53%)", // Indigo
    type: "expense",
  },
  {
    value: "telephony",
    label: "Telefonia",
    icon: Smartphone,
    color: "hsl(250 83% 53%)", // Violet
    type: "expense",
  },
  {
    value: "loans",
    label: "Empréstimos",
    icon: Landmark,
    color: "hsl(30 84% 50%)", // Brownish Orange
    type: "expense",
  },
  {
    value: "electronics",
    label: "Eletrônicos",
    icon: Laptop,
    color: "hsl(260 83% 53%)", // Purple
    type: "expense",
  },
  {
    value: "online-shopping",
    label: "Compras Online",
    icon: MousePointerClick,
    color: "hsl(280 83% 53%)", // Magenta
    type: "expense",
  },
  {
    value: "meals",
    label: "Refeição",
    icon: UtensilsCrossed,
    color: "hsl(350 83% 53%)", // Crimson
    type: "expense",
  },
  {
    value: "pets",
    label: "Pet",
    icon: PawPrint,
    color: "hsl(35 84% 50%)", // Sandy Brown
    type: "expense",
  },
  {
    value: "cleaner",
    label: "Diarista",
    icon: Sparkles,
    color: "hsl(180 83% 53%)", // Cyan
    type: "expense",
  },
  {
    value: "courses",
    label: "Cursos",
    icon: GraduationCap,
    color: "hsl(240 83% 53%)", // Royal Blue
    type: "expense",
  },
  {
    value: "others",
    label: "Outros",
    icon: Ellipsis,
    color: "hsl(0 0% 50%)", // Gray
    type: "expense",
  },
];
