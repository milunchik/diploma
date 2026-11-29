'use client';

import { useState } from 'react';
import { money } from '../../../lib/marketplace-data';
import { Status } from '../../../components/ui';
import { marketplaceService } from '../services';

export function OrdersPage({ notify }: { notify: (m: string) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const products = marketplaceService.getProducts();
  return (
    <main className="page">
      <div className="page-title">
        <div>
          <p className="eyebrow">Your purchases</p>
          <h1>Orders</h1>
        </div>
        <button
          className="button outline"
          onClick={() => notify('Order history is up to date')}
        >
          Download history
        </button>
      </div>
      {['NM-2408', 'NM-2396', 'NM-2371'].map((id, i) => (
        <div className="panel" key={id}>
          <div className="section-head">
            <div>
              <b>{id}</b>
              <p className="muted">
                {['28 Nov 2026', '16 Nov 2026', '04 Nov 2026'][i]} ·{' '}
                {i === 2 ? '2 stores' : '1 store'}
              </p>
            </div>
            <div>
              <Status>
                {i === 0 ? 'Processing' : i === 1 ? 'Completed' : 'Shipped'}
              </Status>
              <button
                className="button ghost"
                onClick={() => setOpen(open === id ? null : id)}
              >
                {open === id ? 'Hide' : 'Details'}⌄
              </button>
            </div>
          </div>
          {open === id ? (
            <>
              <div className="cart-row">
                <img src={products[i].image} alt="" />
                <div>
                  <b>{products[i].title}</b>
                  <p className="muted">Qty 1 · {products[i].colors[0]}</p>
                </div>
                <span>Historical price</span>
                <b>{money(products[i].price)}</b>
              </div>
              <p className="muted">
                Delivery: Courier · Kyiv · Order timeline: placed → processing →
                shipped
              </p>
              <button
                className="button secondary"
                onClick={() => notify('Review dialog opened')}
              >
                Write a review
              </button>
            </>
          ) : null}
        </div>
      ))}
    </main>
  );
}
