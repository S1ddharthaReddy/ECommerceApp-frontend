import { createContext } from 'react';
import type { LoginRequest, Session } from '../types/auth';

export interface AuthValue {
  session: Session | null;
  isAdmin: boolean;
  isCustomer: boolean;
  signIn: (body: LoginRequest) => Promise<void>;
  signOut: () => void;
}

export const AuthContext = createContext<AuthValue | null>(null);
