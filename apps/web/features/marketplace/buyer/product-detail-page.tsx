'use client';

import type { Product } from '../../../lib/marketplace-data';
import { marketplaceRoutes } from '../navigation/routes';
import {
  ProductDetailsTabs,
  ProductGallery,
  ProductInfo,
  RelatedProducts,
} from './product-detail-sections';

export function ProductDetailPage({
  go,
  product,
  liked,
  setLiked,
  saved,
  setSaved,
  setCart,
  notify,
}: {
  go: (path: string) => void;
  product: Product;
  liked: number[];
  setLiked: (value: number[]) => void;
  saved: number[];
  setSaved: (value: number[]) => void;
  setCart: (value: number[]) => void;
  notify: (message: string) => void;
}) {
  return (
    <main className="page">
      <p className="muted">
        <button
          type="button"
          className="button ghost"
          onClick={() => go(marketplaceRoutes.catalog)}
        >
          ← Back to catalog
        </button>{' '}
        / {product.category}
      </p>
      <div className="detail-grid" style={{ marginTop: 22 }}>
        <ProductGallery product={product} />
        <ProductInfo
          product={product}
          saved={saved}
          setSaved={setSaved}
          setCart={setCart}
          notify={notify}
        />
      </div>
      <ProductDetailsTabs />
      <RelatedProducts
        product={product}
        liked={liked}
        setLiked={setLiked}
        go={go}
        notify={notify}
      />
    </main>
  );
}
