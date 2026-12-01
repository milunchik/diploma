'use client';

import { useEffect, useState } from 'react';
import { images, money, type Product } from '../../../lib/marketplace-data';
import { ProductCard } from '../../../components/ui';
import { marketplaceService } from '../services';
import { RecommendationReason, RecommendationScorePanel } from '../components/marketplace-components';
import { cartApi, eventApi, likeApi, reviewApi } from '../services/api-services';
import { getApiErrorMessage } from '../../../lib/api/errors';
import type { Review } from '../../../lib/api/types';

export function ProductGallery({ product }: { product: Product }) {
  return (
    <div>
      <div className="gallery-main">
        <img src={product.image} alt={product.title} />
      </div>
      <div className="thumbs">
        {[product.image, ...images.slice(4, 7)].map((src, index) => (
          <button
            type="button"
            className={index === 0 ? 'active' : ''}
            key={src}
          >
            <img src={src} alt="" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function ProductInfo({
  product,
  liked,
  setLiked,
  setCart,
  notify,
}: {
  product: Product;
  liked: number[];
  setLiked: (value: number[]) => void;
  setCart: (value: number[]) => void;
  notify: (message: string) => void;
}) {
  const [variant, setVariant] = useState(product.colors[0]);

  return (
    <div className="detail-copy">
      <span className="pill">{product.category}</span>
      <h1>{product.title}</h1>
      <p className="muted">
        by {product.store} · <span className="stars">★★★★★</span>{' '}
        {product.rating} (28 reviews)
      </p>
      <p className="big-price">{money(product.price)}</p>
      <p className="muted">
        A considered everyday essential, selected for your style and recent
        interests.
      </p>
      <h4>Color</h4>
      <div className="option-row">
        {product.colors.map((color) => (
          <button
            type="button"
            className={`option ${variant === color ? 'selected' : ''}`}
            onClick={() => setVariant(color)}
            key={color}
          >
            {color}
          </button>
        ))}
      </div>
      <p className="muted">
        SKU NM-{product.id}0{product.id} · {product.stock} in stock
      </p>
      <div style={{ display: 'flex', gap: 10, marginTop: 22, marginBottom: 22 }}>
        <button
          type="button"
          className="button"
          onClick={() => {
            void cartApi.addProduct(product.id, 1)
              .then(() => {
                setCart([product.id]);
                notify('Added to cart');
                void eventApi.track({ eventKey: crypto.randomUUID(), type: 'cart_add', productId: product.id, occurredAt: new Date().toISOString() });
              })
              .catch((requestError) => notify(getApiErrorMessage(requestError, 'Unable to add product to cart')));
          }}
        >
          Add to cart
        </button>
        <button type="button" className="button ghost" onClick={() => { const isLiked = liked.includes(product.id); void (isLiked ? likeApi.unlike(product.id) : likeApi.like(product.id)).then(() => setLiked(isLiked ? liked.filter((id) => id !== product.id) : [...liked, product.id])).catch(() => notify('Unable to update likes')); }}>{liked.includes(product.id) ? '♥ Liked' : '♡ Like'}</button>
      </div>
      <RecommendationReason explanation={`Based on your interest in ${product.category.toLowerCase()} and products you viewed recently.`} />
      <RecommendationScorePanel />
    </div>
  );
}

export function ProductDetailsTabs({ productId }: { productId: number }) {
  const [tab, setTab] = useState('Characteristics');
  const [reviews, setReviews] = useState<Review[]>([]);
  useEffect(() => { reviewApi.product(productId).then((response) => setReviews(response.items)).catch(() => setReviews([])); }, [productId]);

  return (
    <section className="section">
      <div className="tabs">
        {['Characteristics', 'Reviews'].map((label) => (
          <button
            type="button"
            className={`tab ${tab === label ? 'active' : ''}`}
            onClick={() => setTab(label)}
            key={label}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'Characteristics' ? (
        <div className="panel">
          <div className="form-grid">
            <p>
              <b>Material</b>
              <br />
              <span className="muted">Premium recycled materials</span>
            </p>
            <p>
              <b>Care</b>
              <br />
              <span className="muted">Designed for everyday use</span>
            </p>
            <p>
              <b>Ships from</b>
              <br />
              <span className="muted">Kyiv, Ukraine</span>
            </p>
            <p>
              <b>Delivery</b>
              <br />
              <span className="muted">2–4 business days</span>
            </p>
          </div>
        </div>
      ) : (
        <div className="panel">{reviews.map((review) => <div className="review" key={review.id}><b>{review.isAnonymous ? 'Anonymous' : 'Buyer'}</b><span className="stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span><p className="muted">{review.text}</p></div>)}{!reviews.length ? <p className="muted">No approved reviews yet.</p> : null}</div>
      )}
    </section>
  );
}

export function RelatedProducts({
  product,
  liked,
  setLiked,
  go,
  notify,
}: {
  product: Product;
  liked: number[];
  setLiked: (value: number[]) => void;
  go: (path: string) => void;
  notify: (message: string) => void;
}) {
  const products = marketplaceService.getProducts();

  return (
    <section className="section">
      <div className="section-head">
        <h2>You may also like</h2>
      </div>
      <div className="product-grid">
        {products
          .filter((candidate) => candidate.id !== product.id)
          .slice(0, 4)
          .map((candidate) => (
            <ProductCard
              key={candidate.id}
              product={candidate}
              liked={liked.includes(candidate.id)}
              onLike={() => setLiked([...liked, candidate.id])}
              onAdd={() => notify('Added to cart')}
              onOpen={() => go(`/shop/product/${candidate.slug}`)}
            />
          ))}
      </div>
    </section>
  );
}
