import { apiRequest } from '../../../lib/api/client';
import type { ApiProduct, Address, AddressInput, Cart, Category, Inventory, InventoryHistoryEntry, Offer, Order, Paginated, Preferences, ProductEvent, ProductInput, ProductLikeItem, ProductUpdateInput, Profile, Review, SellerOrder, Store, StoreInput } from '../../../lib/api/types';

type QueryValue = string | number | boolean | undefined;
function queryPath(path: string, values: Record<string, QueryValue>) {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => { if (value !== undefined) params.set(key, String(value)); });
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}
export const userApi = {
  me: () => apiRequest<import('../../../lib/api/types').AuthUser>('/user/me'),
  getById: (id: number) => apiRequest<import('../../../lib/api/types').AuthUser>(`/user/${id}`),
};

export const profileApi = {
  getMine: () => apiRequest<Profile>('/profile/me'),
  update: (input: Partial<Pick<Profile, 'name' | 'email' | 'phone'>>) => apiRequest<Profile>('/profile/me', { method: 'PATCH', body: JSON.stringify(input) }),
};

export const categoryApi = {
  list: (query: Record<string, QueryValue> = {}) => apiRequest<Paginated<Category>>(queryPath('/category', query)),
  get: (id: number) => apiRequest<Category>(`/category/${id}`),
  adminList: (query: Record<string, QueryValue> = {}) => apiRequest<Paginated<Category>>(queryPath('/admin/category', query)),
  create: (input: { title: string; slug: string; parentId?: number | null; isActive?: boolean }) => apiRequest<Category>('/admin/category', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: Partial<{ title: string; slug: string; parentId: number | null; isActive: boolean }>) => apiRequest<Category>(`/admin/category/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
  setStatus: (id: number, isActive: boolean) => apiRequest<Category>(`/admin/category/${id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) }),
};

export const storeApi = {
  getMine: () => apiRequest<Store>('/store/me'),
  create: (input: StoreInput) => apiRequest<Store>('/store', { method: 'POST', body: JSON.stringify(input) }),
  update: (input: Partial<StoreInput>) => apiRequest<Store>('/store/me', { method: 'PATCH', body: JSON.stringify(input) }),
  remove: () => apiRequest<{ deleted: true }>('/store/me', { method: 'DELETE' }),
};

export const productApi = {
  getMine: () => apiRequest<ApiProduct[]>('/product/me'),
  getOne: (id: number) => apiRequest<ApiProduct>(`/product/${id}`),
  create: (input: ProductInput) => apiRequest<ApiProduct>('/product', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: ProductUpdateInput) => apiRequest<ApiProduct>(`/product/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
  remove: (id: number) => apiRequest<{ deleted: true }>(`/product/${id}`, { method: 'DELETE' }),
};

export const variantApi = {
  list: (productId: number) => apiRequest<import('../../../lib/api/types').ProductVariant[]>(`/product/${productId}/variant`),
  get: (id: number) => apiRequest<import('../../../lib/api/types').ProductVariant>(`/product-variant/${id}`),
  create: (productId: number, input: Record<string, unknown>) => apiRequest<import('../../../lib/api/types').ProductVariant>(`/product/${productId}/variant`, { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: Record<string, unknown>) => apiRequest<import('../../../lib/api/types').ProductVariant>(`/product-variant/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
  remove: (id: number) => apiRequest<{ deleted: true }>(`/product-variant/${id}`, { method: 'DELETE' }),
};

export const inventoryApi = {
  get: (variantId: number) => apiRequest<Inventory>(`/inventory/variant/${variantId}`),
  history: (variantId: number, page?: number, limit?: number) => apiRequest<Paginated<InventoryHistoryEntry>>(queryPath(`/inventory/variant/${variantId}/history`, { page, limit })),
  adjust: (variantId: number, change: number, type: 'restock' | 'adjustment') => apiRequest<Inventory>(`/inventory/variant/${variantId}/adjust`, { method: 'POST', body: JSON.stringify({ change, type }) }),
};

export const addressApi = {
  list: () => apiRequest<Address[]>('/address/me'),
  get: (id: number) => apiRequest<Address>(`/address/${id}`),
  create: (input: AddressInput) => apiRequest<Address>('/address', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: Partial<AddressInput>) => apiRequest<Address>(`/address/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
  setDefault: (id: number) => apiRequest<Address>(`/address/${id}/default`, { method: 'POST' }),
  remove: (id: number) => apiRequest<{ deleted: true }>(`/address/${id}`, { method: 'DELETE' }),
};

export const likeApi = {
  list: (page?: number, limit?: number) => apiRequest<Paginated<ProductLikeItem>>(queryPath('/product-like/me', { page, limit })),
  like: (productId: number) => apiRequest<unknown>(`/product-like/${productId}`, { method: 'PUT' }),
  unlike: (productId: number) => apiRequest<unknown>(`/product-like/${productId}`, { method: 'DELETE' }),
};

export const eventApi = {
  track: (event: ProductEvent) => apiRequest<unknown>('/user-event', { method: 'POST', body: JSON.stringify(event) }).catch(() => undefined),
};

export const preferenceApi = {
  get: () => apiRequest<Preferences>('/user-preferences/me'),
  update: (input: Partial<Pick<Preferences, 'personalizationEnabled' | 'categoryIds'>>) => apiRequest<Preferences>('/user-preferences/me', { method: 'PATCH', body: JSON.stringify(input) }),
};

export const cartApi = {
  get: () => apiRequest<Cart>('/cart/me'),
  add: (variantId: number, quantity: number) => apiRequest<Cart>('/cart/me/items', { method: 'POST', body: JSON.stringify({ variantId, quantity }) }),
  addProduct: (productId: number, quantity: number) => apiRequest<Cart>('/cart/me/items', { method: 'POST', body: JSON.stringify({ productId, quantity }) }),
  update: (itemId: number, quantity: number) => apiRequest<Cart>(`/cart/me/items/${itemId}`, { method: 'PATCH', body: JSON.stringify({ quantity }) }),
  remove: (itemId: number) => apiRequest<Cart>(`/cart/me/items/${itemId}`, { method: 'DELETE' }),
  clear: () => apiRequest<Cart>('/cart/me/items', { method: 'DELETE' }),
};

export const offerApi = {
  active: (query: Record<string, QueryValue> = {}) => apiRequest<Paginated<Offer>>(queryPath('/offer', query)),
  get: (id: number) => apiRequest<Offer>(`/offer/${id}`),
  mine: (query: Record<string, QueryValue> = {}) => apiRequest<Paginated<Offer>>(queryPath('/offer/me', query)),
  create: (input: Record<string, unknown>) => apiRequest<Offer>('/offer', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: Record<string, unknown>) => apiRequest<Offer>(`/offer/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
  remove: (id: number) => apiRequest<{ deleted: true }>(`/offer/${id}`, { method: 'DELETE' }),
  admin: (query: Record<string, QueryValue> = {}) => apiRequest<Paginated<Offer>>(queryPath('/admin/offer', query)),
  adminCreate: (input: Record<string, unknown>, storeId?: number) => apiRequest<Offer>(queryPath('/admin/offer', { storeId }), { method: 'POST', body: JSON.stringify(input) }),
  setStatus: (id: number, status: string) => apiRequest<Offer>(`/admin/offer/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

export const orderApi = {
  checkout: (input: Record<string, unknown>) => apiRequest<Order>('/order/checkout', { method: 'POST', body: JSON.stringify(input) }),
  mine: (page?: number, limit?: number) => apiRequest<Paginated<Order>>(queryPath('/order/me', { page, limit })),
  get: (id: number) => apiRequest<Order>(`/order/${id}`),
  cancel: (id: number) => apiRequest<Order>(`/order/${id}/cancel`, { method: 'POST' }),
  sellerMine: (page?: number, limit?: number) => apiRequest<Paginated<SellerOrder>>(queryPath('/seller-order/me', { page, limit })),
  sellerSetStatus: (id: number, status: string) => apiRequest<Order>(`/seller-order/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

export const reviewApi = {
  create: (input: Record<string, unknown>) => apiRequest<Review>('/review', { method: 'POST', body: JSON.stringify(input) }),
  mine: (query: Record<string, QueryValue> = {}) => apiRequest<Paginated<Review>>(queryPath('/review/me', query)),
  get: (id: number) => apiRequest<Review>(`/review/${id}`),
  update: (id: number, input: Record<string, unknown>) => apiRequest<Review>(`/review/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
  remove: (id: number) => apiRequest<{ deleted: true }>(`/review/${id}`, { method: 'DELETE' }),
  product: (productId: number, query: Record<string, QueryValue> = {}) => apiRequest<Paginated<Review>>(queryPath(`/product/${productId}/review`, query)),
  reply: (id: number, text: string) => apiRequest<Review>(`/review/${id}/reply`, { method: 'POST', body: JSON.stringify({ text }) }),
  updateReply: (id: number, text: string) => apiRequest<Review>(`/review/${id}/reply`, { method: 'PATCH', body: JSON.stringify({ text }) }),
  deleteReply: (id: number) => apiRequest<{ deleted: true }>(`/review/${id}/reply`, { method: 'DELETE' }),
  admin: (query: Record<string, QueryValue> = {}) => apiRequest<Paginated<Review>>(queryPath('/admin/review', query)),
  adminSetStatus: (id: number, status: string, moderationReason?: string) => apiRequest<Review>(`/admin/review/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, moderationReason }) }),
};
