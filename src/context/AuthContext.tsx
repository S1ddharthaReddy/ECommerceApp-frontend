import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import * as authApi from '../api/auth.api';
import type { LoginRequest, Session } from '../types/auth';
import { readSession, SESSION_EXPIRED, writeSession } from '../utils/session';
import { AuthContext } from './auth-context';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readSession);
  const queryClient = useQueryClient();

  const signOut = useCallback(() => {
    writeSession(null);
    setSession(null);
    queryClient.clear();
  }, [queryClient]);

  const signIn = useCallback(async (body: LoginRequest) => {
    const data = await authApi.login(body);
    const next: Session = {
      customerId: data.CustomerId,
      customerName: data.CustomerName,
      accessToken: data.AccessToken,
      roles: data.Roles ?? [],
    };
    queryClient.clear();
    writeSession(next);
    setSession(next);
  }, [queryClient]);

  useEffect(() => {
    const onExpired = () => {
      signOut();
      toast.error('Your session has expired. Please sign in again.', { id: 'expired' });
    };
    // Keeps other open tabs in step with sign-in and sign-out.
    const onStorage = () => {
      queryClient.clear();
      setSession(readSession());
    };
    window.addEventListener(SESSION_EXPIRED, onExpired);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SESSION_EXPIRED, onExpired);
      window.removeEventListener('storage', onStorage);
    };
  }, [signOut, queryClient]);

  const value = useMemo(
    () => ({
      session,
      isAdmin: session?.roles.includes('Admin') ?? false,
      isCustomer: session?.roles.includes('Customer') ?? false,
      signIn,
      signOut,
    }),
    [session, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
