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
  const [cat, setCat] = useState(() => {
    const requestedCategory = searchParams.get('category');
    return requestedCategory && categories.includes(requestedCategory)
      ? requestedCategory
      : 'All products';
  });
  const products = marketplaceService.getProducts();
  const visible = products.filter(
    (p) =>
      (cat === 'All products' || p.category === cat) &&
      p.price <= maxPrice &&
      p.title.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <main className="page">
      <div className="page-title">
        <div>
          <p className="eyebrow">The collection</p>
          <h1>Discover products</h1>
        </div>
        <span className="muted">{visible.length} products</span>
      </div>
      <div className="filterbar">
        <input
          placeholder="Search the catalog"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select>
          <option>Recommended</option>
          <option>Price: low to high</option>
          <option>Top rated</option>
        </select>
        <button
          className="button secondary"
          onClick={() => {
            setQuery('');
            setCat('All products');
            setMaxPrice(15000);
          }}
        >
          Clear filters
        </button>
      </div>
      <div className="catalog-layout"><CatalogFilters category={cat} setCategory={setCat} maxPrice={maxPrice} setMaxPrice={setMaxPrice} categories={categories} onReset={() => { setQuery(''); setCat('All products'); setMaxPrice(15000); }} /><ProductGrid items={visible} liked={liked} saved={[]} onLike={id => setLiked(liked.includes(id) ? liked.filter(item => item !== id) : [...liked, id])} onSave={() => notify('Saved to wishlist')} onAdd={id => { setCart([id]); notify('Added to cart'); }} onOpen={product => go(`/shop/product/${product.slug}`)} /></div>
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
