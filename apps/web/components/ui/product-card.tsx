import type { Product } from '../../lib/marketplace-data';

type ProductCardProps = {
  product: Product;
  liked: boolean;
  saved: boolean;
  onLike: () => void;
  onSave: () => void;
  onAdd: () => void;
  onOpen: () => void;
};

export function ProductCard({
  product,
  liked,
  onLike,
  onAdd,
  onOpen,
}: ProductCardProps) {
  return (
    <article className="product-card">
      <div className="product-image">
        <button
          type="button"
          className="product-image-button"
          onClick={onOpen}
          aria-label={`Open ${product.title}`}
        >
          <img src={product.image} alt={product.title} />
        </button>
        <button
          type="button"
          className={`heart ${liked ? 'active' : ''}`}
          aria-label={
            liked ? `Unlike ${product.title}` : `Like ${product.title}`
          }
          aria-pressed={liked}
          onClick={onLike}
        >
          {liked ? '♥' : '♡'}
        </button>
      </div>
      <div className="product-info">
        <h3>{product.title}</h3>
        <p>
          {product.store} · <span className="stars">★</span> {product.rating}
        </p>
        <div className="price-row">
          <div>
            <span className="price">
              {product.price.toLocaleString('uk-UA')} UAH
            </span>
            {product.oldPrice ? (
              <span className="old-price">
                {product.oldPrice.toLocaleString('uk-UA')} UAH
              </span>
            ) : null}
          </div>
          <button
            type="button"
            className="product-cart-button"
            onClick={onAdd}
            aria-label={`Add ${product.title} to cart`}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M4 7.5h16l-1 12H5l-1-12Z" />
              <path d="M8 8V6a4 4 0 0 1 8 0v2" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}
