import type { Confirmation } from '../types/api';
import type { Address, AddressInput } from '../types/models';
import { del, get, post, put } from './axios';

export const getAddresses = (customerId: number) =>
  get<Address[]>(`/api/Addresses/GetAddressesByCustomer/${customerId}`);
export const getAddressById = (id: number) => get<Address>(`/api/Addresses/GetAddressById/${id}`);
export const createAddress = (body: AddressInput & { CustomerId: number }) =>
  post<Address>('/api/Addresses/CreateAddress', body);
export const updateAddress = (body: AddressInput & { CustomerId: number; AddressId: number }) =>
  put<Confirmation>('/api/Addresses/UpdateAddress', body);
export const deleteAddress = (body: { CustomerId: number; AddressId: number }) =>
  del<Confirmation>('/api/Addresses/DeleteAddress', body);
