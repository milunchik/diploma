import { money, type Product } from '../../../lib/marketplace-data';

export function OrderSummary({
  total,
  actionLabel,
  onAction,
}: {
  total: number;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <aside className="summary">
      <h2>Order summary</h2>
      <div className="summary-line">
        <span>Subtotal</span>
        <b>{money(total)}</b>
      </div>
      <div className="summary-line">
        <span>Delivery</span>
        <b>Free</b>
      </div>
      <div className="summary-line total">
        <span>Total</span>
        <b>{money(total)}</b>
      </div>
      <button
        type="button"
        className="button"
        style={{ width: '100%', marginTop: 15 }}
        onClick={onAction}
      >
        {actionLabel}
      </button>
    </aside>
  );
}

export function CartItems({
  items,
  cart,
  setCart,
}: {
  items: Product[];
  cart: number[];
  setCart: (value: number[]) => void;
}) {
  return (
    <div className="panel">
      {items.map((product) => (
        <div className="cart-row" key={product.id}>
          <img src={product.image} alt="" />
          <div>
            <b>{product.title}</b>
            <p className="muted">{product.store} · Default variant</p>
          </div>
          <div className="qty">
            <button type="button" aria-label="Decrease quantity">
              −
            </button>
            <span>1</span>
            <button type="button" aria-label="Increase quantity">
              +
            </button>
          </div>
          <b className="cart-price">{money(product.price)}</b>
          <button
            type="button"
            className="button ghost"
            aria-label={`Remove ${product.title}`}
            onClick={() => setCart(cart.filter((id) => id !== product.id))}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

export function CheckoutForm({ items }: { items: Product[] }) {
  return (
    <div>
      <div className="panel">
        <h2>Contact information</h2>
        <div className="form-grid">
          <label className="field">
            Full name
            <input defaultValue="Alex Morgan" />
          </label>
          <label className="field">
            Phone
            <input defaultValue="+380 67 123 45 67" />
          </label>
          <label className="field full">
            Email
            <input defaultValue="alex@example.com" />
          </label>
        </div>
      </div>
      <div className="panel">
        <h2>Delivery address</h2>
        <div className="form-grid">
          <label className="field">
            <span>City</span>
            <input defaultValue="Kyiv" />
          </label>
          <label className="field">
            <span>Postal code</span>
            <input defaultValue="01001" />
          </label>
          <label className="field full">
            <span>Address</span>
            <input defaultValue="12 Velyka Vasylkivska Street" />
          </label>
        </div>
        <div className="option-row">
          <button type="button" className="option selected">
            Courier
          </button>
          <button type="button" className="option">
            Pickup
          </button>
        </div>
      </div>
      <div className="panel">
        <h2>Seller orders</h2>
        {items.map((product) => (
          <p key={product.id} className="summary-line">
            <span>
              {product.store} · {product.title}
            </span>
            <b>{money(product.price)}</b>
          </p>
        ))}
      </div>
    </div>
  );
}
