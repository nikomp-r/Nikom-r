import React, { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useAuthStore } from '../store/useAuthStore';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setAdmin, setLoading } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
        
        const adminEmails = import.meta.env.VITE_ADMIN_EMAILS?.split(',') || [];
        const isUserAdmin = adminEmails.map((e: string) => e.trim().toLowerCase()).includes(user.email?.toLowerCase() || '');
        
        setAdmin(isUserAdmin);
      } else {
        setUser(null);
        setAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser, setAdmin, setLoading]);

  return <>{children}</>;
}
