'use client';

import { marketplaceService } from '../services';
import { PreferenceDialog, ProductGrid, RecommendationReason } from '../components/marketplace-components';
import { useState } from 'react';

export function HomePage({
  go,
  liked,
  setLiked,
  saved,
  setSaved,
  cart,
  setCart,
  notify,
}: {
  go: (p: string) => void;
  liked: number[];
  setLiked: (v: number[]) => void;
  saved: number[];
  setSaved: (v: number[]) => void;
  cart: number[];
  setCart: (v: number[]) => void;
  notify: (m: string) => void;
}) {
  const products = marketplaceService.getProducts();
  const categories = marketplaceService.getCategories();
  const [showPreferences, setShowPreferences] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.sessionStorage.getItem('nexus-preferences-seen');
  });

  return (
    <main className="page">
      <section className="hero">
        <div>
          <p className="eyebrow">Good morning, Alex</p>
          <h1>
            Find something
            <br />
            made for you.
          </h1>
          <p>
            Discover thoughtful products from independent stores, selected
            around what you love.
          </p>
          <button
            className="button"
            style={{ marginTop: 22 }}
            onClick={() => go('/shop/catalog')}
          >
            Explore the collection →
          </button>
        </div>
        <div className="hero-art">✦</div>
      </section>
      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Curated for you</p>
            <h2>Recommended for you</h2>
          </div>
          <button className="button ghost" onClick={() => go('/shop/catalog')}>
            View all →
          </button>
        </div>
        <ProductGrid items={products.slice(0, 4)} liked={liked} saved={saved} onLike={id => setLiked(liked.includes(id) ? liked.filter(item => item !== id) : [...liked, id])} onSave={id => { setSaved(saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id]); notify(saved.includes(id) ? 'Removed from wishlist' : 'Saved to wishlist'); }} onAdd={id => { setCart([...cart, id]); notify('Added to cart'); }} onOpen={product => go(`/shop/product/${product.slug}`)} />
      </section>
      <section className="section">
        <div className="section-head">
          <h2>Offers for you</h2>
          <button
            className="button ghost"
            onClick={() => notify('Offer center is ready for local demo')}
          >
            See all →
          </button>
        </div>
        <div className="offer-strip">
          <div className="offer-card">
            <span className="pill">For your style</span>
            <strong>15% off</strong>
            <span className="muted">on your next clothing pick</span>
          </div>
          <div className="offer-card">
            <span className="pill">Limited time</span>
            <strong>Free delivery</strong>
            <span className="muted">on orders over 2,000 UAH</span>
          </div>
          <div className="offer-card">
            <span className="pill">Your wishlist</span>
            <strong>10% off</strong>
            <span className="muted">on saved products this week</span>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="section-head">
          <h2>Shop by category</h2>
        </div>
        <div className="category-row">
          {categories.slice(1).map((c) => (
            <button
              className="category"
              key={c}
              onClick={() => go(`/shop/catalog?category=${c}`)}
            >
              {c}
            </button>
          ))}
        </div>
      </section>
      <RecommendationReason explanation="Matched to your recent views and interest in everyday design." />
      <PreferenceDialog open={showPreferences} onClose={() => { window.sessionStorage.setItem('nexus-preferences-seen', '1'); setShowPreferences(false); }} onSave={() => { window.sessionStorage.setItem('nexus-preferences-seen', '1'); notify('Your preferences were saved locally'); }} />
    </main>
  );
}
