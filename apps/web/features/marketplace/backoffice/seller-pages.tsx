'use client';

import { useEffect, useState } from 'react';
import { money } from '../../../lib/marketplace-data';
import { Button, Dialog, Metrics, MiniTable } from '../../../components/ui';
import { StoreBody } from './store-page';
import { TableBody } from './table-body';
import { marketplaceService } from '../services';
import { SellerProductsPage } from './seller-products-page';
import { getApiErrorMessage } from '../../../lib/api/errors';
import { offerApi, orderApi } from '../services/api-services';
import type { Offer, SellerOrder } from '../../../lib/api/types';

function SellerOrders({ notify }: { notify: (message: string) => void }) {
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const load = () => {
    setPending(true);
    setError('');
    return orderApi.sellerMine()
      .then((response) => setOrders(response.items))
      .catch((requestError) => setError(getApiErrorMessage(requestError, 'Unable to load seller orders')))
      .finally(() => setPending(false));
  };
  useEffect(() => {
    orderApi.sellerMine()
      .then((response) => setOrders(response.items))
      .catch((requestError) => setError(getApiErrorMessage(requestError, 'Unable to load seller orders')))
      .finally(() => setPending(false));
  }, []);
  const update = async (id: number, status: string) => {
    setUpdatingId(id);
    setError('');
    try {
      await orderApi.sellerSetStatus(id, status);
      await load();
      notify('Order status updated');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to update order status'));
    } finally {
      setUpdatingId(null);
    }
  };
  return <section className="panel seller-table-panel"><div className="section-head"><h2>Orders</h2></div>{error ? <p className="auth-feedback auth-feedback-error">{error}</p> : null}<div className="seller-products-table-wrap"><table className="seller-products-table"><thead><tr><th>Order</th><th>Items</th><th>Total</th><th>Status</th></tr></thead><tbody>{pending ? <tr><td colSpan={4} className="seller-products-empty"><p className="muted">Loading seller orders…</p></td></tr> : orders.length ? orders.map((order) => <tr key={order.id}><td>SO-{order.id}</td><td>{order.items?.length ?? 0}</td><td>{Number(order.totalAmount).toLocaleString('uk-UA')} UAH</td><td><select value={order.status} disabled={updatingId === order.id} onChange={(event) => void update(order.id, event.target.value)}>{['pending', 'processing', 'shipped', 'out_of_delivery', 'completed', 'on_hold', 'cancelled', 'refunded'].map((status) => <option key={status} value={status}>{status}</option>)}</select></td></tr>) : <tr><td colSpan={4} className="seller-products-empty"><p className="muted">No seller orders found.</p></td></tr>}</tbody></table></div></section>;
}

function SellerOffers({ notify }: { notify: (message: string) => void }) {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [editor, setEditor] = useState<{ id?: number; title: string; discountValue: number; startAt: string; endAt: string } | null>(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(true);
  const [saving, setSaving] = useState(false);
  const load = () => {
    setPending(true);
    setError('');
    return offerApi.mine()
      .then((response) => setOffers(response.items))
      .catch((requestError) => setError(getApiErrorMessage(requestError, 'Unable to load offers')))
      .finally(() => setPending(false));
  };
  useEffect(() => {
    offerApi.mine()
      .then((response) => setOffers(response.items))
      .catch((requestError) => setError(getApiErrorMessage(requestError, 'Unable to load offers')))
      .finally(() => setPending(false));
  }, []);
  const save = async () => { if (!editor) return; const draft = editor; setSaving(true); setError(''); try { const input = { title: draft.title, type: 'limited_time', discountType: 'percentage', discountValue: draft.discountValue, startAt: new Date(draft.startAt).toISOString(), endAt: new Date(draft.endAt).toISOString() }; if (draft.id) await offerApi.update(draft.id, input); else await offerApi.create(input); setEditor(null); await load(); notify(draft.id ? 'Offer updated' : 'Offer created'); } catch (requestError) { setError(getApiErrorMessage(requestError, 'Unable to save offer')); } finally { setSaving(false); } };
  const remove = async (id: number) => { setSaving(true); setError(''); try { await offerApi.remove(id); await load(); notify('Offer deleted'); } catch (requestError) { setError(getApiErrorMessage(requestError, 'Unable to delete offer')); } finally { setSaving(false); } };
  return <section className="panel seller-table-panel"><div className="section-head"><h2>Offers</h2><Button disabled={pending || saving} onClick={() => setEditor({ title: '', discountValue: 0, startAt: '', endAt: '' })}>Create offer</Button></div>{error ? <p className="auth-feedback auth-feedback-error">{error}</p> : null}<div className="seller-products-table-wrap"><table className="seller-products-table"><thead><tr><th>Title</th><th>Discount</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{pending ? <tr><td colSpan={4} className="seller-products-empty"><p className="muted">Loading offers…</p></td></tr> : offers.length ? offers.map((offer) => <tr key={offer.id}><td>{offer.title}</td><td>{offer.discountValue} {offer.discountType}</td><td>{offer.status}</td><td><button type="button" className="seller-edit-button" disabled={saving} onClick={() => setEditor({ id: offer.id, title: offer.title, discountValue: offer.discountValue, startAt: offer.startAt.slice(0, 16), endAt: offer.endAt.slice(0, 16) })}>Edit</button><button type="button" className="seller-edit-button danger-link" disabled={saving} onClick={() => void remove(offer.id)}>Delete</button></td></tr>) : <tr><td colSpan={4} className="seller-products-empty"><p className="muted">No offers found.</p><Button variant="outline" onClick={() => setEditor({ title: '', discountValue: 0, startAt: '', endAt: '' })}>Create your first offer</Button></td></tr>}</tbody></table></div><Dialog open={editor !== null} eyebrow="Offer management" title={editor?.id ? 'Edit offer' : 'Create offer'} onClose={() => { if (!saving) setEditor(null); }} footer={<><Button variant="secondary" disabled={saving} onClick={() => setEditor(null)}>Cancel</Button><Button disabled={saving} onClick={save}>{saving ? 'Saving…' : 'Save offer'}</Button></>}><div className="modal-form"><label className="field">Title<input value={editor?.title ?? ''} onChange={(event) => editor && setEditor({ ...editor, title: event.target.value })} /></label><label className="field">Discount percentage<input type="number" min="0" max="100" value={editor?.discountValue ?? 0} onChange={(event) => editor && setEditor({ ...editor, discountValue: Number(event.target.value) })} /></label><label className="field">Starts at<input type="datetime-local" value={editor?.startAt ?? ''} onChange={(event) => editor && setEditor({ ...editor, startAt: event.target.value })} /></label><label className="field">Ends at<input type="datetime-local" value={editor?.endAt ?? ''} onChange={(event) => editor && setEditor({ ...editor, endAt: event.target.value })} /></label></div></Dialog></section>;
}

export function SellerBody({
  pathname,
  notify,
}: {
  pathname: string;
  notify: (m: string) => void;
}) {
  const adminRows = marketplaceService.getAdminRows();
  const products = marketplaceService.getProducts();
  if (pathname === '/seller/store') return <StoreBody notify={notify} />;
  if (pathname === '/seller/products')
    return (
      <SellerProductsPage products={products.slice(0, 5)} notify={notify} />
    );
  if (pathname === '/seller/orders') return <SellerOrders notify={notify} />;
  if (pathname === '/seller/reviews')
    return (
      <TableBody
        heading="Reviews"
        rows={adminRows.map((r, i) => ({
          ...r,
          id: `REV-${i + 1}`,
          title: [
            'Great quality',
            'Lovely packaging',
            'Not as expected',
            'Perfect fit',
          ][i],
          detail: '4.' + (9 - i) + ' stars',
          status: i === 2 ? 'pending' : 'approved',
          value: 'Reply',
        }))}
        notify={notify}
      />
    );
  if (pathname === '/seller/offers') return <SellerOffers notify={notify} />;
  return (
    <>
      <Metrics
        labels={['Revenue', 'Orders', 'Conversion', 'Products']}
        values={['184,920 UAH', '248', '4.8%', '42']}
      />
      <div className="panel">
        <h2>Sales performance</h2>
        <div className="chart">
          {[35, 48, 42, 68, 54, 79, 91, 73, 86, 100].map((n, i) => (
            <div className="bar" style={{ height: `${n}%` }} key={i}>
              <span>
                {
                  [
                    'Jan',
                    'Feb',
                    'Mar',
                    'Apr',
                    'May',
                    'Jun',
                    'Jul',
                    'Aug',
                    'Sep',
                    'Oct',
                  ][i]
                }
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="panel">
        <h2>Top products</h2>
        <MiniTable
          rows={products.slice(0, 4).map((p) => ({
            id: `#${p.id}`,
            title: p.title,
            detail: `${p.stock} sold`,
            status: 'active',
            value: money(p.price),
          }))}
        />
      </div>
    </>
  );
}
