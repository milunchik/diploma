'use client';

import { useState } from 'react';
import { Button, Dialog } from '../../../components/ui';
import { OrderCard } from '../components/marketplace-components';
import { marketplaceService } from '../services';
import { money } from '../../../lib/marketplace-data';

type OrderItem = { productIndex: number; quantity: number; reviewed?: boolean };
type OrderView = { id: string; date: string; status: 'Shipped' | 'Completed'; items: OrderItem[] };

const orders: OrderView[] = [
  { id: 'ORD-1042', date: '2026-11-03', status: 'Shipped', items: [{ productIndex: 0, quantity: 1 }, { productIndex: 1, quantity: 1 }] },
  { id: 'ORD-1031', date: '2026-10-18', status: 'Completed', items: [{ productIndex: 3, quantity: 2 }, { productIndex: 5, quantity: 4 }] },
  { id: 'ORD-1017', date: '2026-09-29', status: 'Completed', items: [{ productIndex: 6, quantity: 1, reviewed: true }] },
];

export function OrdersPage({ notify }: { notify: (message: string) => void }) {
  const [review, setReview] = useState<string | null>(null);
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const products = marketplaceService.getProducts();
  return <main className="page orders-page">
    <header className="orders-heading"><p className="eyebrow">Orders</p><h1>Your orders</h1><p>Track status and review what you bought.</p></header>
    <div className="orders-list">{orders.map(order => {
      const total = order.items.reduce((sum, item) => sum + products[item.productIndex].price * item.quantity, 0);
      return <OrderCard key={order.id} id={order.id} date={order.date} status={order.status} total={money(total)}>
        <div className="order-items">{order.items.map(item => {
          const product = products[item.productIndex];
          const reviewEligible = order.status === 'Completed' && !item.reviewed;
          return <div className="order-product" key={`${order.id}-${product.id}`}><img src={product.image} alt="" /><div className="order-product-copy"><b>{product.title}</b><span>{money(product.price)} · Qty {item.quantity}</span></div>{reviewEligible ? <button type="button" className="review-button" onClick={() => { setRating('5'); setComment(''); setReview(product.title); }}>Leave review</button> : item.reviewed ? <span className="reviewed-label">Reviewed</span> : null}</div>;
        })}</div>
      </OrderCard>;
    })}</div>
    <Dialog open={review !== null} eyebrow="Product review" title="Share your experience" description={review ? `Tell us what you think about “${review}”.` : undefined} onClose={() => setReview(null)} size="small" footer={<><Button variant="secondary" onClick={() => setReview(null)}>Cancel</Button><Button onClick={() => { setReview(null); notify('Review saved locally'); }}>Submit review</Button></>}>
      <div className="modal-form"><label className="field">Rating<select value={rating} onChange={event => setRating(event.target.value)}><option value="5">5 — Excellent</option><option value="4">4 — Good</option><option value="3">3 — Average</option><option value="2">2 — Poor</option><option value="1">1 — Very poor</option></select></label><label className="field">Review<textarea value={comment} onChange={event => setComment(event.target.value)} placeholder="What did you like or dislike?" /></label></div>
    </Dialog>
  </main>;
}
