// Mirrors the DTOs in the ECommerceApp backend.
export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Canceled';
export type PaymentStatus = 'Pending' | 'Completed' | 'Failed' | 'Refunded';
export type CancellationStatus = 'Pending' | 'Approved' | 'Rejected';
export type RefundStatus = 'Pending' | 'Completed' | 'Failed';
export const REFUND_METHODS = ['Original', 'PayPal', 'Stripe', 'BankTransfer', 'Manual'] as const;
export type RefundMethod = (typeof REFUND_METHODS)[number];

export interface Customer {
  Id: number;
  FirstName: string;
  LastName: string;
  Email: string;
  PhoneNumber: string;
  DateOfBirth: string;
}

export interface Address {
  Id: number;
  CustomerId: number;
  AddressLine1: string;
  AddressLine2: string;
  City: string;
  State: string;
  PostalCode: string;
  Country: string;
}
export type AddressInput = Omit<Address, 'Id' | 'CustomerId'>;

export interface Category {
  Id: number;
  Name: string;
  Description: string;
  IsActive: boolean;
}
export type CategoryInput = Pick<Category, 'Name' | 'Description'>;

export interface Product {
  Id: number;
  Name: string;
  Description: string;
  Price: number;
  StockQuantity: number;
  ImageUrl: string;
  DiscountPercentage: number;
  CategoryId: number;
  IsAvailable: boolean;
}
export type ProductInput = Omit<Product, 'Id' | 'IsAvailable'>;

export interface CartItem {
  Id: number;
  ProductId: number;
  ProductName: string | null;
  Quantity: number;
  UnitPrice: number;
  Discount: number; // per unit
  TotalPrice: number;
}

export interface Cart {
  Id: number;
  CustomerId: number | null;
  TotalBasePrice: number;
  TotalDiscount: number;
  TotalAmount: number;
  CartItems: CartItem[] | null;
}

export interface OrderItem {
  Id: number;
  ProductId: number;
  Quantity: number;
  UnitPrice: number;
  Discount: number; // for the whole line
  TotalPrice: number;
}

export interface Order {
  Id: number;
  OrderNumber: string;
  OrderDate: string;
  CustomerId: number;
  BillingAddressId: number;
  ShippingAddressId: number;
  TotalBaseAmount: number;
  TotalDiscountAmount: number;
  ShippingCost: number;
  TotalAmount: number;
  OrderStatus: OrderStatus;
  OrderItems: OrderItem[];
}

export interface Payment {
  PaymentId: number;
  OrderId: number;
  PaymentMethod: string;
  TransactionId: string | null;
  Amount: number;
  PaymentDate: string;
  Status: PaymentStatus;
}

export interface Cancellation {
  Id: number;
  OrderId: number;
  Reason: string;
  Status: CancellationStatus;
  RequestedAt: string;
  ProcessedAt: string | null;
  ProcessedBy: number | null;
  OrderAmount: number;
  CancellationCharges: number | null;
  Remarks: string | null;
}

export interface EligibleRefund {
  CancellationId: number;
  OrderId: number;
  OrderAmount: number;
  CancellationCharge: number;
  ComputedRefundAmount: number;
  CancellationRemarks: string | null;
}

export interface Refund {
  Id: number;
  CancellationId: number;
  PaymentId: number;
  Amount: number;
  Status: RefundStatus;
  InitiatedAt: string;
  CompletedAt: string | null;
  TransactionId: string | null;
  RefundMethod: RefundMethod;
  RefundReason: string | null;
}

export interface Review {
  Id: number;
  CustomerId: number;
  CustomerName: string;
  Rating: number;
  Comment: string | null;
  CreatedAt: string;
  UpdatedAt: string;
}

export interface ProductReviews {
  ProductId: number;
  ProductName: string;
  AverageRating: number;
  Feedbacks: Review[];
}

export interface Feedback extends Review {
  ProductId: number;
  ProductName: string;
}
