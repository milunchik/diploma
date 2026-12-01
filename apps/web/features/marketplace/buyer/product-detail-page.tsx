'use client';

import { useEffect } from 'react';
import type { Product } from '../../../lib/marketplace-data';
import { marketplaceRoutes } from '../navigation/routes';
import {
  ProductDetailsTabs,
  ProductGallery,
  ProductInfo,
  RelatedProducts,
} from './product-detail-sections';
import { eventApi } from '../services/api-services';

export function ProductDetailPage({
  go,
  product,
  liked,
  setLiked,
  setCart,
  notify,
}: {
  go: (path: string) => void;
  product: Product;
  liked: number[];
  setLiked: (value: number[]) => void;
  setCart: (value: number[]) => void;
  notify: (message: string) => void;
}) {
  useEffect(() => {
    void eventApi.track({ eventKey: crypto.randomUUID(), type: 'product_view', productId: product.id, occurredAt: new Date().toISOString() });
    try {
      const stored = window.localStorage.getItem('nexus-browsing-history');
      const ids = stored === null ? [] : JSON.parse(stored) as number[];
      const next = [product.id, ...ids.filter((id) => id !== product.id)].slice(0, 20);
      window.localStorage.setItem('nexus-browsing-history', JSON.stringify(next));
    } catch {
      // Browsing history is optional and should not block product viewing.
    }
  }, [product.id]);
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
          liked={liked}
          setLiked={setLiked}
          setCart={setCart}
          notify={notify}
        />
      </div>
      <ProductDetailsTabs productId={product.id} />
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
