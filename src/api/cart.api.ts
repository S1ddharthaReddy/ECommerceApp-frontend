import type { Confirmation } from '../types/api';
import type { Cart } from '../types/models';
import { del, get, post, put } from './axios';

export const getCart = (customerId: number) => get<Cart>(`/api/Carts/GetCart/${customerId}`);
export const addToCart = (body: { CustomerId: number; ProductId: number; Quantity: number }) =>
  post<Cart>('/api/Carts/AddToCart', body);
export const updateCartItem = (body: { CustomerId: number; CartItemId: number; Quantity: number }) =>
  put<Cart>('/api/Carts/UpdateCartItem', body);
export const removeCartItem = (body: { CustomerId: number; CartItemId: number }) =>
  del<Cart>('/api/Carts/RemoveCartItem', body);
export const clearCart = (customerId: number) =>
  del<Confirmation>(`/api/Carts/ClearCart?customerId=${customerId}`);
