import type { Confirmation } from '../types/api';
import type { Cancellation, CancellationStatus } from '../types/models';
import { get, post, put } from './axios';

export const requestCancellation = (body: { CustomerId: number; OrderId: number; Reason: string }) =>
  post<Cancellation>('/api/cancellations/requestcancellation', body);
export const getCancellationById = (id: number) =>
  get<Cancellation>(`/api/cancellations/getcancellationbyid/${id}`);
export const getAllCancellations = () => get<Cancellation[]>('/api/cancellations/getallcancellations');
export const updateCancellationStatus = (body: {
  CancellationId: number; Status: CancellationStatus; ProcessedBy: number; CancellationCharges: number; Remarks: string;
}) => put<Confirmation>('/api/cancellations/updatecancellationstatus', body);
