import { createContext, useContext, useState, type ReactNode } from 'react';
import { apiFetch, tokenStorage } from '@/api/client';
import type { AuthResponse, UserProfile, UserRole } from '@/types/api';

interface AuthContextValue {
  user: UserProfile | null;
  setSession: (auth: AuthResponse) => void;
  logout: () => Promise<void>;
  hasRole: (roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => tokenStorage.getUser());

  const setSession = (auth: AuthResponse) => {
    tokenStorage.setSession(auth);
    setUser(auth.user);
  };

  const logout = async () => {
    const refresh = tokenStorage.getRefresh();
    if (refresh) {
      await apiFetch('/api/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refresh }),
      }).catch(() => null);
    }
    tokenStorage.clear();
    setUser(null);
  };

  const hasRole = (roles: UserRole[]) => (user ? roles.includes(user.role) : false);

  return (
    <AuthContext.Provider value={{ user, setSession, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
