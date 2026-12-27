import type { Confirmation } from '../types/api';
import type { Feedback, ProductReviews } from '../types/models';
import { del, get, post, put } from './axios';

export const getProductReviews = (productId: number) =>
  get<ProductReviews>(`/api/Feedback/GetFeedbackForProduct/${productId}`);
export const getAllFeedback = () => get<Feedback[]>('/api/Feedback/GetAllFeedback');
export const submitFeedback = (body: { CustomerId: number; ProductId: number; Rating: number; Comment: string }) =>
  post<Feedback>('/api/Feedback/SubmitFeedback', body);
export const updateFeedback = (body: { FeedbackId: number; CustomerId: number; Rating: number; Comment: string }) =>
  put<Feedback>('/api/Feedback/UpdateFeedback', body);
export const deleteFeedback = (body: { FeedbackId: number; CustomerId: number }) =>
  del<Confirmation>('/api/Feedback/DeleteFeedback', body);
