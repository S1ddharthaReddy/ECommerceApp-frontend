import type { Confirmation } from '../types/api';
import type { Customer } from '../types/models';
import { del, get, post, put } from './axios';

export const getCustomerById = (id: number) => get<Customer>(`/api/Customers/GetCustomerById/${id}`);
export const updateCustomer = (body: Omit<Customer, 'Id'> & { CustomerId: number }) =>
  put<Confirmation>('/api/Customers/UpdateCustomer', body);
export const changePassword = (body: {
  CustomerId: number; CurrentPassword: string; NewPassword: string; ConfirmNewPassword: string;
}) => post<Confirmation>('/api/Customers/ChangePassword', body);
export const deleteCustomer = (id: number) => del<Confirmation>(`/api/Customers/DeleteCustomer/${id}`);
