/** Standardized API response wrapper */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  total?: number;
  limit: number;
  next_cursor: string | null;
  has_more: boolean;
}
