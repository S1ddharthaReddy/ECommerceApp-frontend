import type { Confirmation } from '../types/api';
import type { EligibleRefund, Refund, RefundMethod } from '../types/models';
import { get, post, put } from './axios';

export const getEligibleRefunds = () => get<EligibleRefund[]>('/api/Refunds/GetEligibleRefunds');
export const getAllRefunds = () => get<Refund[]>('/api/Refunds/GetAllRefunds');
export const getRefundById = (id: number) => get<Refund>(`/api/Refunds/GetRefundById/${id}`);
export const processRefund = (body: {
  CancellationId: number; RefundMethod: RefundMethod; RefundReason: string; ProcessedBy: number;
}) => post<Refund>('/api/Refunds/ProcessRefund', body);
export const updateRefundStatus = (body: {
  RefundId: number; TransactionId: string; RefundMethod: RefundMethod; RefundReason: string; ProcessedBy: number;
}) => put<Confirmation>('/api/Refunds/UpdateRefundStatus', body);
