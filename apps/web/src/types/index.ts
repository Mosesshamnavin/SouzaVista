// ============================================
// Frontend-specific types
// Re-exports from @souzavista/shared + frontend-only types
// ============================================

export type { 
  User,
  PublicUser,
  Property,
  PropertyListItem,
  PropertyDetail,
  PropertyImage,
  PropertyFilters,
  CreatePropertyInput,
  UpdatePropertyInput,
  Inquiry,
  CreateInquiryInput,
  LoginInput,
  RegisterInput,
  AuthTokens,
  ApiResponse,
  PaginationMeta,
} from '@souzavista/shared';

export {
  UserRole,
  PropertyType,
  ListingType,
  PropertyStatus,
  InquiryStatus,
} from '@souzavista/shared';

/** Frontend-specific: auth context state */
export interface AuthState {
  user: import('@souzavista/shared').User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
