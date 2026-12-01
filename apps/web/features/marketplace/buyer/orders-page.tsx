'use client';

import { useEffect, useState } from 'react';
import { Button, Dialog } from '../../../components/ui';
import { OrderCard } from '../components/marketplace-components';
import { getApiErrorMessage } from '../../../lib/api/errors';
import type { Order } from '../../../lib/api/types';
import { orderApi, reviewApi } from '../services/api-services';

function labelStatus(status: string) { return status.replaceAll('_', ' ').replace(/\b\w/g, (value) => value.toUpperCase()); }

export function OrdersPage({ notify }: { notify: (message: string) => void }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [review, setReview] = useState<{ orderItemId: number; title: string } | null>(null);
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { orderApi.mine().then((response) => setOrders(response.items)).catch((requestError) => setError(getApiErrorMessage(requestError, 'Unable to load orders'))); }, []);
  const submitReview = async () => { if (!review || !comment.trim()) return; try { await reviewApi.create({ orderItemId: review.orderItemId, rating: Number(rating), text: comment.trim() }); setReview(null); notify('Review submitted'); } catch (requestError) { setError(getApiErrorMessage(requestError, 'Unable to submit review')); } };
  return <main className="page orders-page"><header className="orders-heading"><p className="eyebrow">Orders</p><h1>Your orders</h1><p>Track status and review what you bought.</p></header>{error ? <p className="auth-feedback auth-feedback-error" role="alert">{error}</p> : null}<div className="orders-list">{orders.map((order) => { const sellerOrder = order.sellerOrders?.[0]; const status = labelStatus(sellerOrder?.status ?? 'pending'); return <OrderCard key={order.id} id={`ORD-${order.id}`} date={new Date(order.createdAt).toLocaleDateString('uk-UA')} status={status} total={`${Number(order.totalAmount ?? sellerOrder?.totalAmount ?? 0).toLocaleString('uk-UA')} UAH`}><div className="order-items">{sellerOrder?.items.map((item) => <div className="order-product" key={item.id}><div className="order-product-copy"><b>{item.productTitle}</b><span>{Number(item.lineTotal).toLocaleString('uk-UA')} UAH · Qty {item.quantity}</span></div>{sellerOrder.status === 'completed' ? <button type="button" className="review-button" onClick={() => { setRating('5'); setComment(''); setReview({ orderItemId: item.id, title: item.productTitle }); }}>Leave review</button> : null}</div>)}</div></OrderCard>; })}</div>{!orders.length ? <div className="empty"><h2>No orders yet</h2><p className="muted">Completed checkouts will appear here.</p></div> : null}<Dialog open={review !== null} eyebrow="Product review" title="Share your experience" description={review ? `Tell us what you think about “${review.title}”.` : undefined} onClose={() => setReview(null)} size="small" footer={<><Button variant="secondary" onClick={() => setReview(null)}>Cancel</Button><Button onClick={submitReview}>Submit review</Button></>}><div className="modal-form"><label className="field">Rating<select value={rating} onChange={(event) => setRating(event.target.value)}><option value="5">5 — Excellent</option><option value="4">4 — Good</option><option value="3">3 — Average</option><option value="2">2 — Poor</option><option value="1">1 — Very poor</option></select></label><label className="field">Review<textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="What did you like or dislike?" /></label></div></Dialog></main>;
}
