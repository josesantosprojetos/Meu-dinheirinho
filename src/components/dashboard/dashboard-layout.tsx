
'use client';

import Link from "next/link";
import {
  BarChart3,
  BrainCircuit,
  CircleUser,
  Home,
  LogOut,
  Menu,
  Paintbrush,
  Settings,
  Target,
  UserPlus,
  Wallet,
} from "lucide-react";
import { signOut } from "firebase/auth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "../logo";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useAuth, useUser } from "@/firebase";
import { type ReactNode, useState, useEffect } from 'react';
import { ThemeToggle } from "../theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

type DashboardLayoutProps = {
  children: ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
};


export function DashboardLayout({ children, activeTab, onTabChange }: DashboardLayoutProps) {
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();
  const [avatarUrl, setAvatarUrl] = useState('');

  const navItems = [
    { href: "/", icon: Home, label: "Painel", tab: "dashboard" },
    { href: "/", icon: Wallet, label: "Transações", tab: "transactions" },
    { href: "/", icon: Target, label: "Orçamentos", tab: "budgets" },
    { href: "/", icon: BarChart3, label: "Relatórios", tab: "reports" },
  ];

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
       if (typeof window !== 'undefined' && user) {
          localStorage.removeItem(`user-avatar-${user.uid}`);
      }
    }
    router.refresh();
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, tab: string) => {
    e.preventDefault();
    if (tab === 'settings') {
        if(!user) { // Se for visitante (user é null)
            router.push('/signup');
            return;
        }
        router.push('/settings');
    } else {
        if(window.location.pathname.includes('/settings')) {
            router.push('/');
        }
        onTabChange(tab);
    }
  };
  
  const isVisitor = !user;

  useEffect(() => {
    let currentAvatar = '';
    if (typeof window !== 'undefined' && user) {
      currentAvatar = localStorage.getItem(`user-avatar-${user.uid}`) || '';
    }

    if (currentAvatar) {
        setAvatarUrl(currentAvatar);
    } else if (user) {
        currentAvatar = user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName || 'U'}&background=random`;
        setAvatarUrl(currentAvatar);
    } else {
        currentAvatar = `https://ui-avatars.com/api/?name=V&background=slate&color=fff`;
        setAvatarUrl(currentAvatar);
    }
  }, [user]);


  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-muted/40 md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Logo />
          </div>
          <div className="flex-1">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.tab)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                    activeTab === item.tab && "bg-muted text-primary"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
                <div
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all opacity-50 cursor-not-allowed",
                  )}
                >
                  <BrainCircuit className="h-4 w-4" />
                  Sugestões de melhorias
                </div>
            </nav>
          </div>
          <div className="mt-auto p-4">
             <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="w-full justify-start gap-2">
                         <Avatar className="h-8 w-8">
                            <AvatarImage src={avatarUrl} alt="Avatar do usuário" />
                            <AvatarFallback>
                                {isVisitor ? "V" : user?.displayName?.charAt(0) || "U"}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col items-start">
                            <span className="text-sm font-medium leading-none">{isVisitor ? "Visitante" : (user?.displayName || 'Minha Conta')}</span>
                            {!isVisitor && <span className="text-xs text-muted-foreground leading-none">{user?.email}</span>}
                        </div>
                    </Button>
                </DropdownMenuTrigger>
                 <DropdownMenuContent className="w-[var(--radix-dropdown-menu-trigger-width)]" align="end">
                    <DropdownMenuLabel>{isVisitor ? "Visitante" : (user?.displayName || 'Minha Conta')}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {isVisitor ? (
                        <>
                            <DropdownMenuItem onClick={() => router.push('/signup')}>
                                <UserPlus className="mr-2 h-4 w-4" />
                                <span>Criar Conta</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => router.push('/login')}>
                                <LogOut className="mr-2 h-4 w-4" />
                                <span>Fazer Login</span>
                            </DropdownMenuItem>
                        </>
                    ) : (
                        <>
                            <DropdownMenuItem onClick={() => router.push('/settings')}>
                                <Settings className="mr-2 h-4 w-4" />
                                <span>Configurações</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={handleLogout}>
                                <LogOut className="mr-2 h-4 w-4" />
                                <span>Sair</span>
                            </DropdownMenuItem>
                        </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuSub>
                        <DropdownMenuSubTrigger>
                        <Paintbrush className="mr-2 h-4 w-4" />
                        <span>Tema</span>
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent>
                        <ThemeToggle />
                        </DropdownMenuSubContent>
                    </DropdownMenuSub>
                    </DropdownMenuContent>
             </DropdownMenu>
          </div>
        </div>
      </div>
      <div className="flex flex-col">
         <header className="flex h-14 items-center justify-between border-b bg-background px-4 lg:h-[60px] lg:px-6">
            <div className="flex items-center gap-4">
              <div className="md:hidden">
                <Logo />
              </div>
              <div className="hidden md:block w-full flex-1">
                {/* Search bar can go here on desktop */}
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                  <Button variant="secondary" size="icon" className="rounded-full hidden md:inline-flex">
                      <Image
                          src={avatarUrl}
                          alt="Avatar do usuário"
                          width={36}
                          height={36}
                          className="rounded-full"
                          key={avatarUrl}
                      />
                      <span className="sr-only">Alternar menu do usuário</span>
                  </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                  <DropdownMenuLabel>{isVisitor ? "Visitante" : (user?.displayName || 'Minha Conta')}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {isVisitor ? (
                      <>
                          <DropdownMenuItem onClick={() => router.push('/signup')}>
                              <UserPlus className="mr-2 h-4 w-4" />
                              <span>Criar Conta</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => router.push('/login')}>
                              <LogOut className="mr-2 h-4 w-4" />
                              <span>Fazer Login</span>
                          </DropdownMenuItem>
                      </>
                  ) : (
                      <>
                          <DropdownMenuItem onClick={() => router.push('/settings')}>
                              <Settings className="mr-2 h-4 w-4" />
                              <span>Configurações</span>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={handleLogout}>
                              <LogOut className="mr-2 h-4 w-4" />
                              <span>Sair</span>
                          </DropdownMenuItem>
                      </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuSub>
                      <DropdownMenuSubTrigger>
                      <Paintbrush className="mr-2 h-4 w-4" />
                      <span>Tema</span>
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent>
                      <ThemeToggle />
                      </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  </DropdownMenuContent>
              </DropdownMenu>

              <Sheet>
                  <SheetTrigger asChild>
                  <Button
                      variant="outline"
                      size="icon"
                      className="shrink-0 md:hidden"
                  >
                      <Menu className="h-5 w-5" />
                      <span className="sr-only">Alternar menu de navegação</span>
                  </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="flex flex-col p-0">
                      <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
                          <Logo />
                      </div>
                       <div className="p-4 border-b">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="w-full justify-start gap-2 px-0">
                                      <Avatar className="h-9 w-9">
                                          <AvatarImage src={avatarUrl} alt="Avatar do usuário" />
                                          <AvatarFallback>
                                              {isVisitor ? "V" : user?.displayName?.charAt(0) || "U"}
                                          </AvatarFallback>
                                      </Avatar>
                                      <div className="flex flex-col items-start">
                                          <span className="text-sm font-medium leading-none">{isVisitor ? "Visitante" : (user?.displayName || 'Minha Conta')}</span>
                                          {!isVisitor && <span className="text-xs text-muted-foreground leading-none">{user?.email}</span>}
                                      </div>
                                  </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent className="w-[calc(100vw-2rem)]" align="start">
                                  {isVisitor ? (
                                      <>
                                          <DropdownMenuItem onClick={() => router.push('/signup')}>
                                              <UserPlus className="mr-2 h-4 w-4" />
                                              <span>Criar Conta</span>
                                          </DropdownMenuItem>
                                          <DropdownMenuItem onClick={() => router.push('/login')}>
                                              <LogOut className="mr-2 h-4 w-4" />
                                              <span>Fazer Login</span>
                                          </DropdownMenuItem>
                                      </>
                                  ) : (
                                      <>
                                          <DropdownMenuItem onClick={() => router.push('/settings')}>
                                              <Settings className="mr-2 h-4 w-4" />
                                              <span>Configurações</span>
                                          </DropdownMenuItem>
                                          <DropdownMenuSeparator />
                                          <DropdownMenuItem onClick={handleLogout}>
                                              <LogOut className="mr-2 h-4 w-4" />
                                              <span>Sair</span>
                                          </DropdownMenuItem>
                                      </>
                                  )}
                                  <DropdownMenuSeparator />
                                  <DropdownMenuSub>
                                      <DropdownMenuSubTrigger>
                                      <Paintbrush className="mr-2 h-4 w-4" />
                                      <span>Tema</span>
                                      </DropdownMenuSubTrigger>
                                      <DropdownMenuSubContent>
                                      <ThemeToggle />
                                      </DropdownMenuSubContent>
                                  </DropdownMenuSub>
                                  </DropdownMenuContent>
                          </DropdownMenu>
                       </div>
                      <nav className="grid gap-2 p-4 text-base font-medium">
                          {navItems.map((item) => (
                          <Link
                              key={item.label}
                              href={item.href}
                              onClick={(e) => handleNavClick(e, item.tab)}
                              className={cn(
                              "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                              activeTab === item.tab && "bg-muted text-primary"
                              )}
                          >
                              <item.icon className="h-5 w-5" />
                              {item.label}
                          </Link>
                          ))}
                          <div
                          className={cn(
                              "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all opacity-50 cursor-not-allowed",
                          )}
                          >
                          <BrainCircuit className="h-5 w-5" />
                          Sugestões de melhorias
                          </div>
                      </nav>
                  </SheetContent>
              </Sheet>
            </div>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-muted/40">
          {children}
        </main>
      </div>
    </div>
  );
}
