'use client';

import { marketplaceService } from '../services';
import { PreferenceDialog, ProductGrid, RecommendationReason } from '../components/marketplace-components';
import { useEffect, useState } from 'react';
import { HomeProductSection } from './home-product-section';
import { categoryApi, cartApi, eventApi, likeApi, offerApi } from '../services/api-services';
import { getApiErrorMessage } from '../../../lib/api/errors';
import type { AuthUser, Category } from '../../../lib/api/types';
import type { Offer } from '../../../lib/api/types';

function getGreeting() {
  const hours = new Date().getHours();
  if (hours >= 4 && hours < 12) return 'Good morning';
  if (hours >= 12 && hours <= 18) return 'Good afternoon';
  return 'Good evening';
}

export function HomePage({
  go,
  liked,
  setLiked,
  cart,
  setCart,
  notify,
  user,
}: {
  go: (p: string) => void;
  liked: number[];
  setLiked: (v: number[]) => void;
  cart: number[];
  setCart: (v: number[]) => void;
  notify: (m: string) => void;
  user: AuthUser;
}) {
  const products = marketplaceService.getProducts();
  const [categories, setCategories] = useState<Category[]>([]);
  const [showPreferences, setShowPreferences] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.sessionStorage.getItem('nexus-preferences-seen');
  });
  const [offers, setOffers] = useState<Offer[]>([]);
  const [currentDate] = useState(getGreeting);
  useEffect(() => { categoryApi.list({ limit: 100 }).then((response) => setCategories(response.items)).catch(() => setCategories([])); }, []);
  useEffect(() => { offerApi.active({ page: 1, limit: 3 }).then((response) => setOffers(response.items)).catch(() => setOffers([])); }, []);
  const toggleLike = (id: number) => {
    const nextLiked = liked.includes(id);
    const request = nextLiked ? likeApi.unlike(id) : likeApi.like(id);
    void request.then(() => setLiked(nextLiked ? liked.filter((item) => item !== id) : [...liked, id])).catch(() => notify('Unable to update likes'));
    void eventApi.track({ eventKey: crypto.randomUUID(), type: nextLiked ? 'unlike' : 'like', productId: id, occurredAt: new Date().toISOString() });
  };
  const addToCart = (id: number) => {
    void cartApi.addProduct(id, 1)
      .then(() => {
        setCart(cart.includes(id) ? cart : [...cart, id]);
        notify(cart.includes(id) ? 'Already in cart' : 'Added to cart');
        void eventApi.track({ eventKey: crypto.randomUUID(), type: 'cart_add', productId: id, occurredAt: new Date().toISOString() });
      })
      .catch((requestError) => notify(getApiErrorMessage(requestError, 'Unable to add product to cart')));
  };
  const openProduct = (product: (typeof products)[number]) =>
    go(`/shop/product/${product.slug}`);

  return (
    <main className="page">
      <section className="hero">
        <div>
          <p className="eyebrow">{currentDate}, {user.name}</p>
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
        <ProductGrid
          items={products.slice(0, 4)}
          liked={liked}
          onLike={toggleLike}
          onAdd={addToCart}
          onOpen={openProduct}
        />
      </section>
      <HomeProductSection
        eyebrow="History"
        title="Recently viewed"
        items={products.slice(4, 8)}
        liked={liked}
        onLike={toggleLike}
        onAdd={addToCart}
        onOpen={openProduct}
        onSeeAll={() => go('/shop/account/history')}
      />
      <HomeProductSection
        eyebrow="Across the marketplace"
        title="Popular products"
        items={[products[1], products[3], products[0], products[6]]}
        liked={liked}
        onLike={toggleLike}
        onAdd={addToCart}
        onOpen={openProduct}
        onSeeAll={() => go('/shop/catalog')}
      />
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
        <div className="offer-strip">{offers.map((offer) => <div className="offer-card" key={offer.id}><span className="pill">{offer.type}</span><strong>{offer.discountType === 'percentage' ? `${offer.discountValue}% off` : `${offer.discountValue} ${offer.currency ?? 'UAH'} off`}</strong><span className="muted">{offer.title}</span></div>)}</div>
      </section>
      <section className="section">
        <div className="section-head">
          <h2>Shop by category</h2>
        </div>
        <div className="category-row">
          {categories.filter((category) => category.parentId === null).map((category) => (
            <button
              className="category"
              key={category.id}
              onClick={() => go(`/shop/catalog?category=${category.slug}`)}
            >
              {category.title}
            </button>
          ))}
        </div>
      </section>
      <RecommendationReason explanation="Matched to your recent views and interest in everyday design." />
      <PreferenceDialog open={showPreferences} onClose={() => { window.sessionStorage.setItem('nexus-preferences-seen', '1'); setShowPreferences(false); }} onSave={() => { window.sessionStorage.setItem('nexus-preferences-seen', '1'); notify('Your preferences were saved locally'); }} />
    </main>
  );
}
