'use client';

import { useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../../lib/api/errors';
import type { Address, Cart } from '../../../lib/api/types';
import { addressApi, cartApi, orderApi } from '../services/api-services';
import { marketplaceRoutes } from '../navigation/routes';
import { CartItems, CheckoutForm, OrderSummary } from './cart-sections';

export function CartCheckoutPage({ path, go, setCart, notify }: { path: string; go: (path: string) => void; cart: number[]; setCart: (value: number[]) => void; notify: (message: string) => void }) {
  const [cartData, setCartData] = useState<Cart | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<number>();
  const [deliveryMethod, setDeliveryMethod] = useState<'courier' | 'pickup'>('courier');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(true);
  useEffect(() => { Promise.all([cartApi.get(), addressApi.list()]).then(([cart, userAddresses]) => { setCartData(cart); setAddresses(userAddresses); setSelectedAddress(userAddresses.find((address) => address.isDefault)?.id ?? userAddresses[0]?.id); }).catch((requestError) => setError(getApiErrorMessage(requestError, 'Unable to load cart'))).finally(() => setPending(false)); }, []);
  const refresh = (next: Promise<Cart>) => next.then(setCartData).catch((requestError) => setError(getApiErrorMessage(requestError, 'Unable to update cart')));
  const checkout = async () => { if (!cartData || !cartData.items.length) return; setError(''); try { await orderApi.checkout({ checkoutKey: crypto.randomUUID(), deliveryMethod, ...(deliveryMethod === 'courier' ? { addressId: selectedAddress } : { pickupDetails: { point: 'Selected pickup point' } }) }); setCart([]); notify('Order placed successfully'); go(marketplaceRoutes.orders); } catch (requestError) { setError(getApiErrorMessage(requestError, 'Unable to place order')); } };
  if (pending) return <main className="page"><p className="muted">Loading cart…</p></main>;
  if (!cartData) return <main className="page"><p className="auth-feedback auth-feedback-error">{error || 'Unable to load cart.'}</p></main>;
  if (path === marketplaceRoutes.checkout) return <main className="page"><div className="page-title"><div><p className="eyebrow">Almost there</p><h1>Checkout</h1></div></div>{error ? <p className="auth-feedback auth-feedback-error" role="alert">{error}</p> : null}<div className="detail-grid"><CheckoutForm addresses={addresses} selectedAddress={selectedAddress} setSelectedAddress={setSelectedAddress} deliveryMethod={deliveryMethod} setDeliveryMethod={setDeliveryMethod} /><OrderSummary total={cartData.subtotal} actionLabel="Place order" disabled={!cartData.items.length || (deliveryMethod === 'courier' && !selectedAddress)} onAction={checkout} /></div></main>;
  return <main className="page cart-page"><header className="cart-heading"><p className="eyebrow">Cart</p><h1>Your cart</h1></header>{error ? <p className="auth-feedback auth-feedback-error" role="alert">{error}</p> : null}{cartData.items.length ? <div className="cart-layout"><CartItems cart={cartData} onUpdate={(itemId, quantity) => refresh(cartApi.update(itemId, quantity))} onRemove={(itemId) => refresh(cartApi.remove(itemId))} /><OrderSummary total={cartData.subtotal} itemCount={cartData.itemCount} actionLabel="Checkout" onAction={() => go(marketplaceRoutes.checkout)} /></div> : <div className="empty"><span className="empty-icon">⌑</span><h2>Your cart is empty</h2><br/><button type="button" className="button" onClick={() => go(marketplaceRoutes.catalog)}>Start shopping</button></div>}</main>;
}
