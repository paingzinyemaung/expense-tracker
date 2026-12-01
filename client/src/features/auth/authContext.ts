import { createContext } from 'react';
import type { LoginValues, RegisterValues } from './schemas';
import type { User } from './types';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

export type AuthContextValue = {
  user: User | null;
  status: AuthStatus;
  login: (values: LoginValues) => Promise<void>;
  register: (values: RegisterValues) => Promise<string>; // email ကိုပြန်ပေး
  verifyEmail: (email: string, code: string) => Promise<void>;
  resendCode: (email: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
