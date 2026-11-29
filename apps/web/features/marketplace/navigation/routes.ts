import type { Role } from '../../../lib/marketplace-data';

export const marketplaceRoutes = {
  account: (section = 'profile') => `/shop/account/${section}`,
  catalog: '/shop/catalog',
  cart: '/shop/cart',
  checkout: '/shop/checkout',
  home: '/shop',
  orders: '/shop/orders',
  product: (slug: string) => `/shop/product/${slug}`,
  wishlist: '/shop/wishlist',
} as const;

export const roleOptions: Role[] = ['buyer', 'seller', 'admin'];

export function isRole(value: string): value is Role {
  return roleOptions.includes(value as Role);
}

export function getBackofficeTitle(pathname: string) {
  if (pathname === '/seller') return 'Seller overview';
  if (pathname === '/admin') return 'Platform overview';
  return pathname.split('/').pop()?.replaceAll('-', ' ') ?? 'Overview';
}
