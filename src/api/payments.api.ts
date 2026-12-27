import type { Confirmation } from '../types/api';
import type { Payment, PaymentStatus } from '../types/models';
import { get, orIfMissing, post, put } from './axios';

export const processPayment = (body: {
  CustomerId: number; OrderId: number; PaymentMethod: string; Amount: number;
}) => post<Payment>('/api/Payments/ProcessPayment', body);
export const getPaymentById = (id: number) => get<Payment>(`/api/Payments/GetPaymentById/${id}`);
export const getPaymentByOrderId = (orderId: number) =>
  orIfMissing(get<Payment>(`/api/Payments/GetPaymentByOrderId/${orderId}`), null);
export const updatePaymentStatus = (body: { PaymentId: number; TransactionId: string | null; Status: PaymentStatus }) =>
  put<Confirmation>('/api/Payments/UpdatePaymentStatus', body);
export const completeCodPayment = (body: { PaymentId: number; OrderId: number }) =>
  post<Confirmation>('/api/Payments/CompleteCODPayment', body);
