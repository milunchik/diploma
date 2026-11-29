import { usePathname } from 'next/navigation';

type HeaderIcon = 'catalog' | 'heart' | 'orders' | 'account' | 'cart' | 'search';

function Icon({ name }: { name: HeaderIcon }) {
  const common = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  if (name === 'catalog') return <svg {...common}><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></svg>;
  if (name === 'heart') return <svg {...common}><path d="M20.8 8.9c0 5.2-8.8 10-8.8 10s-8.8-4.8-8.8-10A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.8 2.3Z" /></svg>;
  if (name === 'orders') return <svg {...common}><path d="m12 3 7.5 4.3v9.4L12 21l-7.5-4.3V7.3L12 3Z" /><path d="m4.8 7.4 7.2 4.2 7.2-4.2M12 11.6V21" /></svg>;
  if (name === 'account') return <svg {...common}><circle cx="12" cy="7.5" r="3.2" /><path d="M5.2 20c.5-3.5 3-5.4 6.8-5.4s6.3 1.9 6.8 5.4" /></svg>;
  if (name === 'cart') return <svg {...common}><path d="M4 7.5h16v12H4zM7 7.5V6a5 5 0 0 1 10 0v1.5M8.5 12h7" /></svg>;
  return <svg {...common}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.2 4.2" /></svg>;
}
function Count({ children }: { children: number }) {
  return <span className="count" aria-label={`${children} items`}>{children}</span>;
}

export function BuyerNav({ cartCount, savedCount, go }: { cartCount: number; savedCount: number; go: (path: string) => void }) {
  const pathname = usePathname();
  const active = (path: string) => pathname.startsWith(path);
  return <header className="topbar buyer-header">
    <button type="button" className="brand-lockup" onClick={() => go('/shop')} aria-label="Nexus Market home"><span className="brand-mark">N</span><span className="brand-name">Nexus Market</span></button>
    <label className="searchbox header-search"><span className="search-icon"><Icon name="search" /></span><input aria-label="Search products" placeholder="Search products" onKeyDown={event => { if (event.key === 'Enter') go('/shop/catalog'); }} /></label>
    <nav className="buyer-actions" aria-label="Buyer navigation">
      <button type="button" className={`header-nav-item ${active('/shop/catalog') ? 'active' : ''}`} onClick={() => go('/shop/catalog')}><Icon name="catalog" /><span>Catalog</span></button>
      <button type="button" className={`header-nav-item ${active('/shop/wishlist') ? 'active' : ''}`} onClick={() => go('/shop/wishlist')}><Icon name="heart" /><span>Wishlist</span>{savedCount > 0 ? <Count>{savedCount}</Count> : null}</button>
      <button type="button" className={`header-nav-item ${active('/shop/orders') ? 'active' : ''}`} onClick={() => go('/shop/orders')}><Icon name="orders" /><span>Orders</span></button>
      <button type="button" className={`header-nav-item ${active('/shop/account') ? 'active' : ''}`} onClick={() => go('/shop/account/profile')}><Icon name="account" /><span>Account</span></button>
      <button type="button" className={`header-nav-item ${active('/shop/cart') || active('/shop/checkout') ? 'active' : ''}`} onClick={() => go('/shop/cart')}><Icon name="cart" /><span>Cart</span>{cartCount > 0 ? <Count>{cartCount}</Count> : null}</button>
    </nav>
  </header>;
}
