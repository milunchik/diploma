export type Role = 'buyer' | 'seller' | 'admin';

export type AuthUser = {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  role: Role;
  status: 'active' | 'blocked';
};

export type TokenPair = {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken?: string;
  refreshTokenExpiresAt?: string;
};

export type Store = {
  id: number;
  ownerId: number;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  isActive: boolean;
  settings: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
};

export type StoreInput = {
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  isActive?: boolean;
};

export type ProductImage = {
  id?: number;
  url: string;
  altText?: string | null;
  position?: number;
};

export type ProductVariant = {
  id: number;
  sku: string;
  options: Record<string, unknown> | null;
  price: number;
  currency: string;
  isDefault: boolean;
  isActive: boolean;
  inventory?: { quantity: number } | null;
};

export type ApiProduct = {
  id: number;
  storeId: number;
  title: string;
  slug: string;
  description: string;
  characteristics: Record<string, unknown> | null;
  status: string;
  categories?: Array<{ category?: { id: number; title: string; slug: string } | null }>;
  images?: ProductImage[];
  variants?: ProductVariant[];
  createdAt: string;
  updatedAt: string;
  store?: Store;
};

export type ProductInput = {
  title: string;
  slug: string;
  description: string;
  categoryIds?: number[];
  variants: Array<{
    sku: string;
    price: number;
    currency?: string;
    isDefault?: boolean;
    isActive?: boolean;
    stock?: number;
  }>;
  images?: ProductImage[];
};

export type ProductUpdateInput = Omit<Partial<ProductInput>, 'variants'> & {
  variants?: Array<{
    id?: number;
    sku?: string;
    price?: number;
    currency?: string;
    isDefault?: boolean;
    isActive?: boolean;
    stock?: number;
  }>;
};

export type Profile = AuthUser & { phone: string | null; createdAt: string; updatedAt: string };
export type Category = { id: number; title: string; slug: string; parentId: number | null; isActive: boolean; parent?: { id: number; title: string; slug: string } | null; children?: Array<{ id: number; title: string; slug: string; parentId: number | null; isActive: boolean }> };
export type ProductLikeItem = { product: ApiProduct; likedAt: string };
export type Address = { id: number; userId: number; label: string | null; recipientName: string; phone: string; countryCode: string; city: string; addressLine: string; postalCode: string; isDefault: boolean };
export type AddressInput = Omit<Address, 'id' | 'userId' | 'isDefault'> & { isDefault?: boolean };
export type Preferences = { id: number; userId: number; personalizationEnabled: boolean; categoryIds: number[] };
export type CartItem = { id: number; quantity: number; lineTotal: number; variant: ProductVariant & { product: ApiProduct & { store?: Store } } };
export type Cart = { id: number; status: string; items: CartItem[]; itemCount: number; subtotal: number; createdAt: string; updatedAt: string };
export type Offer = { id: number; title: string; type: string; discountType: string; discountValue: number; currency: string | null; status: string; startAt: string; endAt: string; productIds?: number[]; categoryIds?: number[] };
export type Order = { id: number; status?: string; totalAmount?: number; subtotal?: number; createdAt: string; sellerOrders?: Array<{ id: number; status: string; subtotal: number; totalAmount: number; store?: { name: string }; items: Array<{ id: number; quantity: number; unitPrice: number; lineTotal: number; productTitle: string; variantId: number }> }> };
export type SellerOrder = { id: number; status: string; subtotal: number; totalAmount: number; createdAt?: string; order?: { id: number; buyerId: number; createdAt: string }; store?: { name: string }; items?: Array<{ id: number; quantity: number; productTitle: string; lineTotal: number }> };
export type Paginated<T> = { items: T[]; total: number; page: number; limit: number };
export type Review = { id: number; rating: number; text: string; status?: string; isAnonymous?: boolean; product?: ApiProduct; createdAt?: string; reply?: { text: string } | null };
export type Inventory = { variantId: number; quantity: number; reserved?: number; available?: number };
export type InventoryHistoryEntry = { id: number; change: number; type: string; createdAt: string };
export type ProductEvent = { eventKey: string; type: string; productId?: number; offerId?: number; recommendationItemId?: number; searchQuery?: string; durationMs?: number; context?: Record<string, unknown>; occurredAt: string };
