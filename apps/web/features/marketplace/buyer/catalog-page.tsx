'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { marketplaceService } from '../services';
import { CatalogFilters, ProductGrid } from '../components/marketplace-components';
import { categoryApi, cartApi, likeApi } from '../services/api-services';
import { getApiErrorMessage } from '../../../lib/api/errors';
import type { Category } from '../../../lib/api/types';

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
  const [categories, setCategories] = useState<Category[]>([]);
  const [query, setQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(15000);
  const [personalized, setPersonalized] = useState(true);
  const [stockOnly, setStockOnly] = useState(false);
  const [offersOnly, setOffersOnly] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  useEffect(() => {
    categoryApi.list({ limit: 100 })
      .then((response) => setCategories(response.items))
      .catch(() => setCategories([]));
  }, []);

  const categoryNames = ['All products', ...categories.map((category) => category.title)];
  const requestedCategory = searchParams.get('category');
  const requested = categories.find((category) => category.slug === requestedCategory || category.title === requestedCategory);
  const activeCategories = selectedCategories.length ? selectedCategories : requested ? [requested.title] : [];
  const products = marketplaceService.getProducts();
  const visible = products.filter(
    (product) =>
      (!activeCategories.length || activeCategories.includes(product.category)) &&
      product.price <= maxPrice &&
      (!stockOnly || product.stock > 0) &&
      (!offersOnly || Boolean(product.oldPrice)) &&
      product.title.toLowerCase().includes(query.toLowerCase()),
  );

  const toggleLike = (id: number) => {
    const isLiked = liked.includes(id);
    void (isLiked ? likeApi.unlike(id) : likeApi.like(id))
      .then(() => setLiked(isLiked ? liked.filter((item) => item !== id) : [...liked, id]))
      .catch(() => notify('Unable to update likes'));
  };

  return (
    <main className="page">
      <div className="catalog-heading">
        <p className="eyebrow">Catalog</p>
        <h1>All products</h1>
        <p className="catalog-count">{visible.length} products</p>
      </div>

      <div className="catalog-layout">
        <CatalogFilters
          selectedCategories={selectedCategories}
          setSelectedCategories={setSelectedCategories}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          categories={categoryNames}
          query={query}
          setQuery={setQuery}
          personalized={personalized}
          setPersonalized={setPersonalized}
          stockOnly={stockOnly}
          setStockOnly={setStockOnly}
          offersOnly={offersOnly}
          setOffersOnly={setOffersOnly}
          onReset={() => {
            setQuery('');
            setSelectedCategories([]);
            setMaxPrice(15000);
            setPersonalized(true);
            setStockOnly(false);
            setOffersOnly(false);
          }}
        />

        <section className="catalog-results">
          <div className="catalog-toolbar">
            <select aria-label="Sort products">
              <option>Recommended</option>
              <option>Price: low to high</option>
              <option>Top rated</option>
            </select>
          </div>

          {visible.length ? (
            <ProductGrid
              items={visible}
              liked={liked}
              onLike={toggleLike}
              onAdd={(id) => {
                void cartApi.addProduct(id, 1)
                  .then(() => {
                    setCart([id]);
                    notify('Added to cart');
                  })
                  .catch((requestError) => notify(getApiErrorMessage(requestError, 'Unable to add product to cart')));
              }}
              onOpen={(product) => go(`/shop/product/${product.slug}`)}
            />
          ) : (
            <div className="empty">
              <span className="empty-icon">⌕</span>
              <h2>No products found</h2>
              <p className="muted">Try clearing a filter or searching for something else.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
