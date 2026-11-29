'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { marketplaceService } from '../services';
import { CatalogFilters, ProductGrid } from '../components/marketplace-components';

export function CatalogPage({
  go,
  liked,
  setLiked,
  setCart,
  notify,
}: {
  go: (p: string) => void;
  liked: number[];
  setLiked: (v: number[]) => void;
  setCart: (v: number[]) => void;
  notify: (m: string) => void;
}) {
  const searchParams = useSearchParams();
  const categories = marketplaceService.getCategories();
  const [query, setQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(15000);
  const [personalized, setPersonalized] = useState(true);
  const [stockOnly, setStockOnly] = useState(false);
  const [offersOnly, setOffersOnly] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => {
    const requestedCategory = searchParams.get('category');
    return requestedCategory && categories.includes(requestedCategory)
      ? [requestedCategory]
      : categories.slice(1);
  });
  const products = marketplaceService.getProducts();
  const visible = products.filter(
    (p) =>
      selectedCategories.includes(p.category) &&
      p.price <= maxPrice &&
      (!stockOnly || p.stock > 0) &&
      (!offersOnly || Boolean(p.oldPrice)) &&
      p.title.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <main className="page">
      <div className="catalog-heading">
        <p className="eyebrow">Catalog</p>
        <h1>All products</h1>
        <p className="catalog-count">{visible.length} products</p>
      </div>
      <div className="catalog-toolbar"><select aria-label="Sort products"><option>Recommended</option><option>Price: low to high</option><option>Top rated</option></select></div>
      <div className="catalog-layout"><CatalogFilters selectedCategories={selectedCategories} setSelectedCategories={setSelectedCategories} maxPrice={maxPrice} setMaxPrice={setMaxPrice} categories={categories} query={query} setQuery={setQuery} personalized={personalized} setPersonalized={setPersonalized} stockOnly={stockOnly} setStockOnly={setStockOnly} offersOnly={offersOnly} setOffersOnly={setOffersOnly} onReset={() => { setQuery(''); setSelectedCategories(categories.slice(1)); setMaxPrice(15000); setPersonalized(true); setStockOnly(false); setOffersOnly(false); }} /><ProductGrid items={visible} liked={liked} saved={[]} onLike={id => setLiked(liked.includes(id) ? liked.filter(item => item !== id) : [...liked, id])} onSave={() => notify('Saved to wishlist')} onAdd={id => { setCart([id]); notify('Added to cart'); }} onOpen={product => go(`/shop/product/${product.slug}`)} /></div>
      {!visible.length ? (
        <div className="empty">
          <span className="empty-icon">⌕</span>
          <h2>No products found</h2>
          <p className="muted">
            Try clearing a filter or searching for something else.
          </p>
        </div>
      ) : null}
    </main>
  );
}
