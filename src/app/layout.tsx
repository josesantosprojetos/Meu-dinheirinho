import type { Metadata } from "next";
import { PT_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";
import { FirebaseClientProvider } from "@/firebase";
import { ThemeProvider } from "@/components/theme-provider";
import { headers } from 'next/headers';
import { FeedbackButton } from "@/components/feedback-button";

const ptSans = PT_Sans({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Gastei Meu Dinheirinho",
  description: "Seu companheiro pessoal de orçamento e controle de despesas.",
  // O manifest é movido para o layout para ser condicional
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = headers();
  const userAgent = headersList.get('user-agent') || '';

  // Verifica se está rodando em uma WebView. A presença de "; wv" é um indicador comum.
  const isWebView = userAgent.includes('; wv');

  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        {/* Adiciona o link do manifesto apenas se NÃO for uma WebView */}
        {!isWebView && <link rel="manifest" href="/manifest.json" />}
      </head>
      <body
        className={cn(
          "min-h-screen font-body antialiased",
          ptSans.variable
        )}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <FirebaseClientProvider>
            {children}
            <FeedbackButton />
          </FirebaseClientProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
