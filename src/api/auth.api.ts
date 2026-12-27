import type { LoginRequest, LoginResponse, RegisterRequest } from '../types/auth';
import { post } from './axios';

export async function login(body: LoginRequest) {
  const data = await post<LoginResponse>('/api/Customers/Login', body);
  if (!data?.AccessToken) throw new Error('The login response did not include an access token.');
  return data;
}

export const register = (body: RegisterRequest) => post('/api/Customers/RegisterCustomer', body);
