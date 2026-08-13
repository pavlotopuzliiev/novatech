/**
 * Domain type barrel. Import types from `@/models`, never from a model file directly, so the
 * public surface of the layer is one file (CLAUDE.md rule 10).
 */
export type { ApiError, ApiErrorCode } from './apiError.model';
export { isApiError } from './apiError.model';

export type { AuthUser, LoginCredentials, RegisterInput, Session } from './auth.model';
export type { Cart, CartItem, CartLineInput } from './cart.model';
export type { Brand, Category } from './dataLists.model';
export type { Order, OrderStatus, PlaceOrderInput } from './orders.model';
export type { Paginated } from './pagination.model';
export type {
  Currency,
  Money,
  Product,
  ProductBadge,
  ProductBrandRef,
  ProductCategoryRef,
  ProductColor,
  ProductImage,
  ProductListParams,
  ProductRating,
  ProductSort,
  ProductSpecGroup,
  ProductSummary,
} from './products.model';
export type { Address, AddressInput, ProfileInfo, ProfileUpdateInput } from './profile.model';
