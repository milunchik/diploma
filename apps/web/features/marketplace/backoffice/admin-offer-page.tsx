'use client';

import { useEffect, useState } from 'react';
import { Button, Dialog } from '../../../components/ui';
import { getApiErrorMessage } from '../../../lib/api/errors';
import type { Offer } from '../../../lib/api/types';
import { offerApi } from '../services/api-services';

type Draft = { title: string; discountValue: number; startAt: string; endAt: string };

export function AdminOfferPage({ notify }: { notify: (message: string) => void }) {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [editor, setEditor] = useState<Draft | null>(null);
  const [error, setError] = useState('');
  const load = () => offerApi.admin().then((response) => setOffers(response.items)).catch((requestError) => setError(getApiErrorMessage(requestError, 'Unable to load offers')));
  useEffect(() => { void load(); }, []);
  const create = async () => { if (!editor) return; try { await offerApi.adminCreate({ title: editor.title, type: 'limited_time', discountType: 'percentage', discountValue: editor.discountValue, startAt: new Date(editor.startAt).toISOString(), endAt: new Date(editor.endAt).toISOString() }); setEditor(null); await load(); notify('Offer created'); } catch (requestError) { setError(getApiErrorMessage(requestError, 'Unable to create offer')); } };
  const setStatus = async (id: number, status: string) => { try { await offerApi.setStatus(id, status); await load(); notify('Offer status updated'); } catch (requestError) { setError(getApiErrorMessage(requestError, 'Unable to update offer')); } };
  return <section className="panel"><div className="section-head"><div><p className="eyebrow">Administration</p><h2>Offers</h2></div><Button onClick={() => setEditor({ title: '', discountValue: 0, startAt: '', endAt: '' })}>Create offer</Button></div>{error ? <p className="auth-feedback auth-feedback-error" role="alert">{error}</p> : null}<div className="seller-products-table-wrap"><table className="seller-products-table"><thead><tr><th>Title</th><th>Discount</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{offers.map((offer) => <tr key={offer.id}><td>{offer.title}</td><td>{offer.discountValue} {offer.discountType}</td><td>{offer.status}</td><td><select value={offer.status} onChange={(event) => setStatus(offer.id, event.target.value)}><option value="draft">Draft</option><option value="published">Published</option><option value="disabled">Disabled</option></select></td></tr>)}</tbody></table></div>{!offers.length ? <p className="muted">No offers found.</p> : null}<Dialog open={editor !== null} eyebrow="Offer management" title="Create offer" onClose={() => setEditor(null)} footer={<><Button variant="secondary" onClick={() => setEditor(null)}>Cancel</Button><Button onClick={create}>Create offer</Button></>}><div className="modal-form"><label className="field">Title<input value={editor?.title ?? ''} onChange={(event) => editor && setEditor({ ...editor, title: event.target.value })} /></label><label className="field">Discount percentage<input type="number" min="0" max="100" value={editor?.discountValue ?? 0} onChange={(event) => editor && setEditor({ ...editor, discountValue: Number(event.target.value) })} /></label><label className="field">Starts at<input type="datetime-local" value={editor?.startAt ?? ''} onChange={(event) => editor && setEditor({ ...editor, startAt: event.target.value })} /></label><label className="field">Ends at<input type="datetime-local" value={editor?.endAt ?? ''} onChange={(event) => editor && setEditor({ ...editor, endAt: event.target.value })} /></label></div></Dialog></section>;
}
