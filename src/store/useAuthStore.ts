import { create } from 'zustand';
import { auth } from '../lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

interface AuthState {
  user: User | null;
  isAdmin: boolean;
  isLoading: boolean;
}

export const useAuthStore = create<AuthState>((set) => {
  // Listen for auth state changes
  onAuthStateChanged(auth, (user) => {
    const adminEmails = (import.meta.env.VITE_ADMIN_EMAILS || '').split(',');
    const isAdmin = user ? adminEmails.includes(user.email || '') : false;
    
    set({ user, isAdmin, isLoading: false });
  });

  return {
    user: null,
    isAdmin: false,
    isLoading: true,
  };
});
