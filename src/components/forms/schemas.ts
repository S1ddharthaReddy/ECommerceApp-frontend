import { z } from 'zod';
import type { Field } from './SchemaForm';

// Rules mirror the data annotations on the backend DTOs.
const text = (label: string, max: number, min = 1) =>
  z.string().trim().min(min, min > 1 ? `${label} needs at least ${min} characters` : `${label} is required`)
    .max(max, `${label} cannot exceed ${max} characters`);
const number = (label: string, min: number, max: number) =>
  z.coerce.number({ error: `Enter a number` }).min(min, `${label} must be at least ${min}`).max(max, `${label} cannot exceed ${max}`);

export const personShape = {
  FirstName: text('First name', 50, 2),
  LastName: text('Last name', 50, 2),
  Email: z.email('Enter a valid email address'),
  PhoneNumber: z.string().trim().regex(/^\+?[\d ()-]{7,20}$/, 'Enter a valid phone number'),
  DateOfBirth: z.string().min(1, 'Enter your date of birth')
    .refine((v) => new Date(v) < new Date(), 'Date of birth must be in the past'),
};
export const personFields: Field[] = [
  { name: 'FirstName', label: 'First name' },
  { name: 'LastName', label: 'Last name' },
  { name: 'Email', label: 'Email', type: 'email' },
  { name: 'PhoneNumber', label: 'Phone number', type: 'tel' },
  { name: 'DateOfBirth', label: 'Date of birth', type: 'date' },
];

export const addressSchema = z.object({
  AddressLine1: text('Address line 1', 100),
  AddressLine2: text('Address line 2', 100),
  City: text('City', 50),
  State: text('State', 50),
  PostalCode: z.string().regex(/^\d{4,6}$/, 'Use 4 to 6 digits'),
  Country: text('Country', 50),
});
export const addressFields: Field[] = [
  { name: 'AddressLine1', label: 'Address line 1' },
  { name: 'AddressLine2', label: 'Address line 2' },
  { name: 'City', label: 'City' },
  { name: 'State', label: 'State' },
  { name: 'PostalCode', label: 'Postal code' },
  { name: 'Country', label: 'Country' },
];

export const categorySchema = z.object({ Name: text('Name', 100, 3), Description: text('Description', 500) });

export const productSchema = z.object({
  Name: text('Name', 100, 3),
  Description: text('Description', 4000, 10),
  Price: number('Price', 0.01, 10000),
  StockQuantity: number('Stock', 0, 1000).int('Use a whole number'),
  ImageUrl: z.url({ protocol: /^https?$/, error: 'Enter a full http(s) URL' }),
  DiscountPercentage: number('Discount', 0, 100).int('Use a whole number'),
  CategoryId: z.coerce.number().int().positive('Choose a category'),
});

export const reviewSchema = z.object({ Rating: z.coerce.number().int().min(1).max(5), Comment: text('Comment', 1000) });
export const reviewFields: Field[] = [
  { name: 'Rating', label: 'Rating', type: 'select', options: [5, 4, 3, 2, 1].map((n) => ({ value: n, label: `${n} out of 5` })) },
  { name: 'Comment', label: 'Comment', type: 'textarea' },
];
