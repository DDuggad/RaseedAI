'use client';

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarFooter,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/icons';
import { Scan, FileText, LogOut, LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../providers/auth-provider';
import { auth } from '@/lib/firebase';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useEffect } from 'react';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    // Wait until the initial auth state is determined.
    if (isLoading) {
      return;
    }

    const onLoginPage = pathname === '/login';

    // If user is logged in, but on the login page, redirect them to the home page.
    if (user && onLoginPage) {
      router.push('/');
      return;
    }

    // If user is not logged in, and not on the login page, redirect them to the login page.
    if (!user && !onLoginPage) {
      router.push('/login');
      return;
    }
  }, [user, isLoading, pathname, router]);

  // While the auth state is being determined, show a global loader.
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <LoaderCircle className="animate-spin size-8 text-primary" />
      </div>
    );
  }

  // If there's no user, and we are on the login page, render the login page.
  // The useEffect handles redirecting from other pages.
  if (!user && pathname === '/login') {
    return <>{children}</>;
  }

  // If we have a user, we can show the main app layout.
  // The useEffect above will handle redirecting from the login page if necessary.
  if (user) {
    return (
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader className="p-4">
            <div className="flex items-center gap-2">
              <Logo className="size-8 text-primary" />
              <span className="font-headline text-lg font-semibold">RaseedAI</span>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === '/'} tooltip="Scan Receipt">
                  <Link href="/">
                    <Scan />
                    <span>Scan Receipt</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === '/overview'} tooltip="Spending Overview">
                  <Link href="/overview">
                    <FileText />
                    <span>Spending Overview</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="w-full justify-start p-2 h-auto text-left">
                  <Avatar className="h-8 w-8 mr-2">
                    <AvatarImage src={user.photoURL ?? ''} alt={user.displayName ?? 'User'} />
                    <AvatarFallback>{user.displayName?.charAt(0) ?? user.email?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col items-start truncate">
                      <span className="font-semibold text-sm">{user.displayName}</span>
                      <span className="text-xs text-muted-foreground truncate">{user.email}</span>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56 mb-2" side="top" align="start">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => auth.signOut()} className="cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="p-0">
          <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between border-b bg-background px-4 md:hidden">
            <Link href="/" className="flex items-center gap-2">
              <Logo className="size-7 text-primary" />
              <span className="font-headline text-lg font-semibold">RaseedAI</span>
            </Link>
            <SidebarTrigger />
          </header>
          <div className="flex-1 overflow-y-auto p-4 md:p-6">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }
  
  // Fallback: If no user and not on login page, the useEffect is redirecting,
  // so show a loader.
  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <LoaderCircle className="animate-spin size-8 text-primary" />
    </div>
  );
}
