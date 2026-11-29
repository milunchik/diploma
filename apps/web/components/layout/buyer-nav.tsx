export function BuyerNav({
  cartCount,
  savedCount,
  go,
}: {
  cartCount: number;
  savedCount: number;
  go: (path: string) => void;
}) {
  return (
    <header className="topbar">
      <button type="button" className="brand" onClick={() => go('/shop')}>
        nexus<span>.</span>
      </button>
      <nav className="topnav" aria-label="Buyer navigation">
        <button
          type="button"
          className="button ghost"
          onClick={() => go('/shop/catalog')}
        >
          Discover
        </button>
        <button
          type="button"
          className="button ghost"
          onClick={() => go('/shop/offers')}
        >
          Offers
        </button>
        <button
          type="button"
          className="button ghost"
          onClick={() => go('/shop/orders')}
        >
          Orders
        </button>
      </nav>
      <label className="searchbox">
        <span className="search-icon">⌕</span>
        <input
          aria-label="Search products"
          placeholder="Search products"
          onKeyDown={(event) => {
            if (event.key === 'Enter') go('/shop/catalog');
          }}
        />
      </label>
      <div className="top-actions">
        <button
          type="button"
          className="icon-button"
          aria-label="Wishlist"
          onClick={() => go('/shop/wishlist')}
        >
          ♡<span className="count">{savedCount}</span>
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label="Cart"
          onClick={() => go('/shop/cart')}
        >
          ⌑<span className="count">{cartCount}</span>
        </button>
        <button
          type="button"
          className="avatar"
          onClick={() => go('/shop/account/profile')}
        >
          AM
        </button>
      </div>
    </header>
  );
}
