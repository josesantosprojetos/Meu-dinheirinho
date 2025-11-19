
'use client';

import Link from 'next/link';
import {
  Bell,
  CircleUser,
  Home,
  LogOut,
  Menu,
  Paintbrush,
  Settings,
  Users,
  MessageSquareWarning,
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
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
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Logo } from '../logo';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { useAuth, useCollection, useFirestore, useUser } from '@/firebase';
import { type ReactNode, useState, useEffect, useMemo } from 'react';
import { ThemeToggle } from '../theme-toggle';
import { Badge } from '../ui/badge';
import { collectionGroup, query, where } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';

type AdminDashboardLayoutProps = {
  children: ReactNode;
};

export function AdminDashboardLayout({ children }: AdminDashboardLayoutProps) {
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const firestore = useFirestore();
  const [avatarUrl, setAvatarUrl] = useState('');


  const newFeedbackQuery = useMemo(() => {
    if(!firestore) return null;
    return query(collectionGroup(firestore, 'feedback'), where('status', '==', 'new'));
  }, [firestore]);

  const { data: newFeedbackData } = useCollection(newFeedbackQuery);

  const newFeedbackCount = newFeedbackData?.length || 0;

  const navItems = [
    { href: '/admin', icon: Home, label: 'Dashboard' },
    { href: '/admin/users', icon: Users, label: 'Usuários' },
    { href: '/admin/feedback', icon: MessageSquareWarning, label: 'Feedbacks', badge: newFeedbackCount > 0 ? newFeedbackCount : undefined },
    // { href: '/admin/settings', icon: Settings, label: 'Configurações' }, // Temporariamente desabilitado
  ];

  const handleLogout = async () => {
    if (auth) {
        await signOut(auth);
         if (typeof window !== 'undefined' && user) {
            localStorage.removeItem(`user-avatar-${user.uid}`);
        }
    }
    router.push('/login');
  };

  useEffect(() => {
    let currentAvatar = '';
     if (typeof window !== 'undefined' && user) {
      currentAvatar = localStorage.getItem(`user-avatar-${user.uid}`) || '';
    }

    if (currentAvatar) {
        setAvatarUrl(currentAvatar);
    } else if (user) {
        currentAvatar = user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName || 'Admin'}&background=c54245&color=fff`;
        setAvatarUrl(currentAvatar);
    } else {
        currentAvatar = `https://ui-avatars.com/api/?name=Admin&background=c54245&color=fff`;
        setAvatarUrl(currentAvatar);
    }
  }, [user]);


  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-muted/40 md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Logo />
             <Badge variant="destructive" className="ml-2">Admin</Badge>
          </div>
          <div className="flex-1">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                    pathname === item.href && 'bg-muted text-primary'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                  {item.badge && <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">{item.badge}</Badge>}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <header className="flex h-14 items-center justify-between gap-4 border-b bg-background px-4 lg:h-[60px] lg:px-6">
          <div className="flex items-center gap-4">
            <div className="md:hidden">
              <Logo /> <Badge variant="destructive" className="ml-1 -translate-y-2">Admin</Badge>
            </div>
            <div className="hidden md:block w-full flex-1">
              {/* Can add search here if needed */}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-9 w-9 relative">
                  <Bell className="h-4 w-4" />
                   {newFeedbackCount > 0 && <span className="absolute top-1 right-1 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                    </span>}
                  <span className="sr-only">Ver notificações</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full hidden md:inline-flex">
                  <Image
                      src={avatarUrl}
                      alt={user?.displayName || 'Avatar do admin'}
                      width={36}
                      height={36}
                      className="rounded-full"
                      key={avatarUrl}
                  />
                  <span className="sr-only">Alternar menu do usuário</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{user?.displayName || 'Conta de Admin'}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push('/')}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Voltar ao App</span>
                </DropdownMenuItem>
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
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sair</span>
                </DropdownMenuItem>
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
                     <Badge variant="destructive" className="ml-2">Admin</Badge>
                  </div>
                   <div className="p-4 border-b">
                      <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="w-full justify-start gap-2 px-0">
                                   <Avatar className="h-9 w-9">
                                      <AvatarImage src={avatarUrl} alt="Avatar do admin" />
                                      <AvatarFallback>A</AvatarFallback>
                                  </Avatar>
                                  <div className="flex flex-col items-start">
                                      <span className="text-sm font-medium leading-none">{user?.displayName || 'Conta de Admin'}</span>
                                       {user && <span className="text-xs text-muted-foreground leading-none">{user.email}</span>}
                                  </div>
                              </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent className="w-[calc(100vw-2rem)]" align="start">
                              <DropdownMenuItem onClick={() => router.push('/')}>
                                  <LogOut className="mr-2 h-4 w-4" />
                                  <span>Voltar ao App</span>
                              </DropdownMenuItem>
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
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={handleLogout}>
                                  <LogOut className="mr-2 h-4 w-4" />
                                  <span>Sair</span>
                              </DropdownMenuItem>
                          </DropdownMenuContent>
                      </DropdownMenu>
                   </div>
                <nav className="grid gap-2 p-4 text-base font-medium">
                  {navItems.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      className={cn(
                        'flex items-center gap-4 rounded-lg px-3 py-3 text-muted-foreground transition-all hover:text-primary',
                         pathname === item.href && 'bg-muted text-primary'
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                      {item.label}
                      {item.badge && <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">{item.badge}</Badge>}
                    </Link>
                  ))}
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
