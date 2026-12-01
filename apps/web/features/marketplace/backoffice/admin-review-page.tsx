'use client';

import { useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../../lib/api/errors';
import type { Review } from '../../../lib/api/types';
import { reviewApi } from '../services/api-services';

export function AdminReviewPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState('');
  const load = () => reviewApi.admin({ status: 'pending' }).then((response) => setReviews(response.items)).catch((requestError) => setError(getApiErrorMessage(requestError, 'Unable to load reviews')));
  useEffect(() => { void load(); }, []);
  const update = async (id: number, status: string) => { try { await reviewApi.adminSetStatus(id, status); await load(); } catch (requestError) { setError(getApiErrorMessage(requestError, 'Unable to update review')); } };
  return <section className="panel"><div className="section-head"><div><p className="eyebrow">Moderation</p><h2>Reviews</h2></div></div>{error ? <p className="auth-feedback auth-feedback-error" role="alert">{error}</p> : null}<div className="seller-products-table-wrap"><table className="seller-products-table"><thead><tr><th>Review</th><th>Rating</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{reviews.map((review) => <tr key={review.id}><td><strong>{review.text}</strong></td><td>{'★'.repeat(review.rating)}</td><td>{review.status}</td><td><div className="seller-row-actions"><button type="button" className="seller-edit-button" onClick={() => update(review.id, 'approved')}>Approve</button><button type="button" className="seller-edit-button danger-link" onClick={() => update(review.id, 'rejected')}>Reject</button></div></td></tr>)}</tbody></table></div>{!reviews.length ? <p className="muted">No pending reviews.</p> : null}</section>;
}
