export interface LoginResponse {
  CustomerId: number;
  CustomerName: string;
  Message: string;
  AccessToken: string;
  TokenType: string;
  Roles: string[];
}

export interface LoginRequest {
  Email: string;
  Password: string;
}

export interface RegisterRequest {
  FirstName: string;
  LastName: string;
  Email: string;
  PhoneNumber: string;
  DateOfBirth: string;
  Password: string;
}

export interface Session {
  customerId: number;
  customerName: string;
  accessToken: string;
  roles: string[];
}
