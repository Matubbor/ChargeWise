export interface ApiResponse<T> {
  data?: T;
  results?: T;
  ports?: T;
  bookings?: T;
  summary?: T;
  user?: T;
  message?: string;
  success?: boolean;
}

export interface Pagination<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface ApiError {
  message: string;
  status?: number;
}
