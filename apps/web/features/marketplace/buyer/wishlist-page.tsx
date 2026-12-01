'use client';

import { useEffect, useState } from 'react';
import { ProductCard } from '../../../components/ui';
import type { ApiProduct } from '../../../lib/api/types';
import type { Product } from '../../../lib/marketplace-data';
import { likeApi } from '../services/api-services';
import { marketplaceService } from '../services';

function toMarketplaceProduct(product: ApiProduct): Product {
  const variant = product.variants?.find((item) => item.isDefault && item.isActive) ?? product.variants?.[0];
  const localProduct = marketplaceService.getProductBySlug(product.slug);
  return localProduct ?? {
    id: product.id,
    title: product.title,
    slug: product.slug,
    category: product.categories?.[0]?.category?.title ?? 'Product',
    store: product.store?.name ?? 'Store',
    price: Number(variant?.price ?? 0),
    rating: 0,
    stock: variant?.inventory?.quantity ?? 0,
    image: product.images?.[0]?.url ?? '',
    colors: ['Default'],
    status: 'approved',
  };
}

export function WishlistPage({
  go,
  liked,
  setLiked,
  setCart,
  notify,
}: {
  go: (path: string) => void;
  liked: number[];
  setLiked: (value: number[]) => void;
  setCart: (value: number[]) => void;
  notify: (message: string) => void;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    likeApi.list(1, 100)
      .then((response) => setProducts(response.items.map((item) => toMarketplaceProduct(item.product))))
      .catch(() => setError('Unable to load liked products'));
  }, [liked]);

  const removeLike = (productId: number) => {
    void likeApi.unlike(productId)
      .then(() => {
        setLiked(liked.filter((id) => id !== productId));
        setProducts((current) => current.filter((product) => product.id !== productId));
      })
      .catch(() => notify('Unable to remove product like'));
  };

  return (
    <main className="page">
      <div className="page-title">
        <div>
          <p className="eyebrow">Product likes</p>
          <h1>Wishlist</h1>
        </div>
        <span className="muted">{products.length} liked products</span>
      </div>
      {error ? <p className="auth-feedback auth-feedback-error" role="alert">{error}</p> : null}
      {products.length ? (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              liked
              onLike={() => removeLike(product.id)}
              onAdd={() => {
                setCart([product.id]);
                notify('Added to cart');
              }}
              onOpen={() => go(`/shop/product/${product.slug}`)}
            />
          ))}
        </div>
      ) : (
        <div className="empty">
          <span className="empty-icon">♡</span>
          <h2>No liked products yet</h2>
          <p className="muted">Like products and they will appear here.</p>
          <br/>
          <button type="button" className="button" onClick={() => go('/shop/catalog')}>Explore products</button>
        </div>
      )}
    </main>
  );
}
