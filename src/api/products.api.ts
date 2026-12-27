import type { Confirmation } from '../types/api';
import type { Product, ProductInput } from '../types/models';
import { del, get, orIfMissing, post, put } from './axios';

export const getProducts = () => get<Product[]>('/api/Products/GetAllProducts');
export const getProductsByCategory = (categoryId: number) =>
  orIfMissing(get<Product[]>(`/api/Products/GetAllProductsByCategory/${categoryId}`), [] as Product[]);
export const getProductById = (id: number) => get<Product>(`/api/Products/GetProductById/${id}`);
export const createProduct = (body: ProductInput) => post<Product>('/api/Products/CreateProduct', body);
export const updateProduct = (body: ProductInput & { Id: number }) =>
  put<Confirmation>('/api/Products/UpdateProduct', body);
export const deleteProduct = (id: number) => del<Confirmation>(`/api/Products/DeleteProduct/${id}`);
export const updateProductStatus = (body: { ProductId: number; IsAvailable: boolean }) =>
  put<Confirmation>('/api/Products/UpdateProductStatus', body);
