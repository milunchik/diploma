'use client';

import { marketplaceRoutes } from '../navigation/routes';
import { marketplaceService } from '../services';
import { CartItems, CheckoutForm, OrderSummary } from './cart-sections';

export function CartCheckoutPage({
  path,
  go,
  cart,
  setCart,
  notify,
}: {
  path: string;
  go: (path: string) => void;
  cart: number[];
  setCart: (value: number[]) => void;
  notify: (message: string) => void;
}) {
  const items = marketplaceService
    .getProducts()
    .filter((product) => cart.includes(product.id));
  const total = items.reduce((sum, product) => sum + product.price, 0);

  if (path === marketplaceRoutes.checkout) {
    return (
      <main className="page">
        <div className="page-title">
          <div>
            <p className="eyebrow">Almost there</p>
            <h1>Checkout</h1>
          </div>
          <span className="pill">Frontend demo</span>
        </div>
        <div className="detail-grid">
          <CheckoutForm items={items} />
          <OrderSummary
            total={total}
            actionLabel="Place order"
            onAction={() => {
              setCart([]);
              notify('Order placed successfully');
              go(marketplaceRoutes.orders);
            }}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="page cart-page">
      <header className="cart-heading">
        <p className="eyebrow">Cart</p>
        <h1>Your cart</h1>
      </header>
      {items.length ? (
        <div className="cart-layout">
          <CartItems items={items} cart={cart} setCart={setCart} />
          <OrderSummary
            total={total}
            itemCount={items.length}
            actionLabel="Checkout"
            onAction={() => go(marketplaceRoutes.checkout)}
          />
        </div>
      ) : (
        <div className="empty">
          <span className="empty-icon">⌑</span>
          <h2>Your cart is empty</h2>
          <button
            type="button"
            className="button"
            onClick={() => go(marketplaceRoutes.catalog)}
          >
            Start shopping
          </button>
        </div>
      )}
    </main>
  );
}
