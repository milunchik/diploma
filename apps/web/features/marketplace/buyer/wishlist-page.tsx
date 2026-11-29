'use client';

import { ProductCard } from '../../../components/ui';
import { marketplaceService } from '../services';

export function WishlistPage({
  go,
  saved,
  setSaved,
  setCart,
  notify,
}: {
  go: (p: string) => void;
  saved: number[];
  setSaved: (v: number[]) => void;
  setCart: (v: number[]) => void;
  notify: (m: string) => void;
}) {
  const list = marketplaceService
    .getProducts()
    .filter((product) => saved.includes(product.id));
  return (
    <main className="page">
      <div className="page-title">
        <div>
          <p className="eyebrow">Your collection</p>
          <h1>Wishlist</h1>
        </div>
        <span className="muted">{list.length} saved products</span>
      </div>
      {list.length ? (
        <div className="product-grid">
          {list.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              liked={false}
              saved
              onLike={() => {}}
              onSave={() => setSaved(saved.filter((x) => x !== p.id))}
              onAdd={() => {
                setCart([p.id]);
                notify('Added to cart');
              }}
              onOpen={() => go(`/shop/product/${p.slug}`)}
            />
          ))}
        </div>
      ) : (
        <div className="empty">
          <span className="empty-icon">♡</span>
          <h2>Your wishlist is empty</h2>
          <p className="muted">
            Save products you love and they will appear here.
          </p>
          <button className="button" onClick={() => go('/shop/catalog')}>
            Explore products
          </button>
        </div>
      )}
    </main>
  );
}
