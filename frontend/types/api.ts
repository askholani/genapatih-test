export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  status: number;
  success: boolean;
}

export interface Pagination {
  page?: number;
  totalPages?: number;
  total?: number;
  limit?: number;
}

export interface PaginatedApiResponse<T = unknown> extends ApiResponse<T[]> {
  pagination: Pagination;
}

export type ApiResponseUnion<T = unknown> =
  | ApiResponse<T>
  | PaginatedApiResponse<T>;

export interface User {
  id: string;
  email: string;
  name: string;
  // other user properties
}
