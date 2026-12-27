import type { Confirmation } from '../types/api';
import type { Category, CategoryInput } from '../types/models';
import { del, get, post, put } from './axios';

export const getCategories = () => get<Category[]>('/api/Categories/GetAllCategories');
export const createCategory = (body: CategoryInput) => post<Category>('/api/Categories/CreateCategory', body);
export const updateCategory = (body: CategoryInput & { Id: number }) =>
  put<Confirmation>('/api/Categories/UpdateCategory', body);
export const deleteCategory = (id: number) => del<Confirmation>(`/api/Categories/DeleteCategory/${id}`);
