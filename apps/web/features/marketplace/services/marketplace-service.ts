import {
  adminRows,
  categories,
  products,
  type Product,
  type Role,
  type Row,
} from '../../../lib/marketplace-data';

export interface MarketplaceService {
  getAdminRows(): Row[];
  getCategories(): string[];
  getProductBySlug(slug: string): Product | undefined;
  getProducts(): Product[];
  getRoleForPath(pathname: string): Role;
}

export const marketplaceService: MarketplaceService = {
  getAdminRows: () => adminRows,
  getCategories: () => categories,
  getProductBySlug: (slug) => products.find((product) => product.slug === slug),
  getProducts: () => products,
  getRoleForPath: (pathname) =>
    pathname.startsWith('/seller')
      ? 'seller'
      : pathname.startsWith('/admin')
        ? 'admin'
        : 'buyer',
};
