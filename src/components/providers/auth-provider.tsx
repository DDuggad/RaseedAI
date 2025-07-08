'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { LoaderCircle } from 'lucide-react';
import { AppLayout } from '../layout/app-layout';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, isLoading: true });

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isLoading) return;

    const isAuthPage = pathname === '/login';

    if (!user && !isAuthPage) {
      router.push('/login');
    } else if (user && isAuthPage) {
      router.push('/');
    }
  }, [user, isLoading, pathname, router]);

  const isAuthPage = pathname === '/login';

  // While checking auth state OR if a redirect is imminent, show a loader.
  // This prevents rendering content that will just be replaced and fixes hydration errors.
  if (isLoading || (!user && !isAuthPage) || (user && isAuthPage)) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <LoaderCircle className="animate-spin size-8 text-primary" />
      </div>
    );
  }
  
  // If on the login page (and not redirecting), render the children directly.
  if (isAuthPage) {
    return <>{children}</>;
  }

  // If authenticated and on a protected page, render the app layout.
  return (
    <AuthContext.Provider value={{ user, isLoading: isLoading }}>
        <AppLayout>
            {children}
        </AppLayout>
    </AuthContext.Provider>
  );
}
