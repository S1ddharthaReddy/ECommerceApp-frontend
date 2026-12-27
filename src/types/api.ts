export interface ApiResponse<T> {
  StatusCode: number;
  Success: boolean;
  Data: T;
  Errors: string[];
}

export interface Confirmation {
  Message: string;
}
