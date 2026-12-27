import axios, { type AxiosResponse } from 'axios';
import { toast } from 'sonner';
import type { ApiResponse } from '../types/api';
import { readSession, SESSION_EXPIRED } from '../utils/session';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = readSession()?.accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(undefined, (error: unknown) => {
  if (axios.isAxiosError(error)) {
    // A 401 with a wrapper body is a business error (e.g. wrong current password),
    // not an expired token, so only a bare 401 ends the session.
    if (error.response?.status === 401 && !error.response.data && error.config?.headers.Authorization) {
      window.dispatchEvent(new Event(SESSION_EXPIRED));
    }
    if (error.response?.status === 403) {
      toast.error('You do not have permission to do that.', { id: 'forbidden' });
    }
  }
  return Promise.reject(error);
});

/** Returns `Data` from the wrapper, throwing if the API reports failure with a 2xx status. */
export function unwrap<T>({ data: body }: AxiosResponse<ApiResponse<T>>): T {
  if (!body.Success) throw new Error(body.Errors?.join(' ') || 'The request was not successful.');
  return body.Data;
}

/** For endpoints that answer 404 when there is simply nothing to return. */
export async function orIfMissing<T, F>(request: Promise<T>, fallback: F): Promise<T | F> {
  try {
    return await request;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404 && error.response.data) return fallback;
    throw error;
  }
}

export const get = <T>(url: string) => api.get<ApiResponse<T>>(url).then(unwrap);
export const post = <T>(url: string, body: unknown) => api.post<ApiResponse<T>>(url, body).then(unwrap);
export const put = <T>(url: string, body: unknown) => api.put<ApiResponse<T>>(url, body).then(unwrap);
export const del = <T>(url: string, body?: unknown) => api.delete<ApiResponse<T>>(url, { data: body }).then(unwrap);
