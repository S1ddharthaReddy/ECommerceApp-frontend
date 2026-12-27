import type { Confirmation } from '../types/api';
import type { Order, OrderStatus } from '../types/models';
import { get, post, put } from './axios';

export const createOrder = (body: {
  CustomerId: number; BillingAddressId: number; ShippingAddressId: number;
  OrderItems: { ProductId: number; Quantity: number }[];
}) => post<Order>('/api/Orders/CreateOrder', body);
export const getOrderById = (id: number) => get<Order>(`/api/Orders/GetOrderById/${id}`);
export const getAllOrders = () => get<Order[]>('/api/Orders/GetAllOrders');
export const getOrdersByCustomer = (customerId: number) =>
  get<Order[]>(`/api/Orders/GetOrdersByCustomer/${customerId}`);
export const updateOrderStatus = (body: { OrderId: number; OrderStatus: OrderStatus }) =>
  put<Confirmation>('/api/Orders/UpdateOrderStatus', body);
