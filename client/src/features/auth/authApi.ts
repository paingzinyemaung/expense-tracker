import { api } from '../../lib/api';
import type { LoginValues, RegisterValues } from './schemas';
import type { User } from './types';

type AuthResponse = { user: User; accessToken: string };

export async function login(values: LoginValues) {
  const res = await api.post<AuthResponse>('/auth/login', values);
  return res.data;
}

type RegisterResponse = { email: string };

export async function register(values: RegisterValues) {
  const { name, email, password } = values; // confirmPassword ကို မပို့
  const res = await api.post<RegisterResponse>('/auth/register', {
    name,
    email,
    password,
  });
  return res.data;
}

export async function verifyEmail(email: string, code: string) {
  const res = await api.post<AuthResponse>('/auth/verify-email', {
    email,
    code,
  });
  return res.data;
}

export async function resendCode(email: string) {
  await api.post('/auth/resend-code', { email });
}

export async function logout() {
  await api.post('/auth/logout');
}

export async function getMe() {
  const res = await api.get<{ user: User }>('/auth/me');
  return res.data.user;
}
