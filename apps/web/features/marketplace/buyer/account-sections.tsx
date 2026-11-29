'use client';

import { useState } from 'react';
import { categories, money } from '../../../lib/marketplace-data';
import { marketplaceService } from '../services';

export function AccountSidebar({ section }: { section: string | undefined }) {
  return (
    <nav className="account-tabs" aria-label="Account sections">
      {[
        ['profile', 'Profile'],
        ['addresses', 'Addresses'],
        ['history', 'Browsing history'],
        ['personalization', 'Personalization'],
      ].map(([key, label]) => (
        <a
          className={`account-tab ${section === key ? 'active' : ''}`}
          href={`/shop/account/${key}`}
          key={key}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}

export function ProfilePanel({
  notify,
}: {
  notify: (message: string) => void;
}) {
  const [saved, setSaved] = useState(false);

  return (
    <section className="panel account-panel">
      <h2>Profile</h2>
      <div className="form-grid">
        <label className="field">
          Full name
          <input defaultValue="Olena Kovalenko" />
        </label>
        <label className="field">
          Email
          <input defaultValue="olena.k@example.com" type="email" />
        </label>
        <label className="field">
          Phone
          <input defaultValue="+380 00 000 00 00" />
        </label>
      </div>
      <div className="form-actions">
        <button
          type="button"
          className="button"
          onClick={() => {
            setSaved(true);
            notify('Profile saved');
          }}
        >
          Save changes
        </button>
      </div>
      {saved ? (
        <div className="notice">
          Your profile changes have been saved locally.
        </div>
      ) : null}
    </section>
  );
}

export function AddressBook({ notify }: { notify: (message: string) => void }) {
  return (
    <div className="panel">
      <div className="section-head">
        <h2>Saved addresses</h2>
        <button
          type="button"
          className="button"
          onClick={() => notify('New address form opened')}
        >
          + Add address
        </button>
      </div>
      <div className="form-grid">
        <div className="panel">
          <span className="pill">Default</span>
          <h3>Home</h3>
          <p className="muted">
            Alex Morgan
            <br />
            12 Velyka Vasylkivska Street
            <br />
            Kyiv, 01001
            <br />
            +380 67 123 45 67
          </p>
          <button
            type="button"
            className="button ghost"
            onClick={() => notify('Address editor opened')}
          >
            Edit
          </button>
        </div>
        <div className="panel">
          <h3>Office</h3>
          <p className="muted">
            Alex Morgan
            <br />8 Khreshchatyk Street
            <br />
            Kyiv, 01001
          </p>
          <button
            type="button"
            className="button ghost"
            onClick={() => notify('Address deleted')}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export function BrowsingHistory({
  notify,
}: {
  notify: (message: string) => void;
}) {
  const products = marketplaceService.getProducts();

  return (
    <div className="panel">
      <div className="section-head">
        <h2>Recently viewed</h2>
        <button
          type="button"
          className="button ghost"
          onClick={() => notify('Browsing history cleared')}
        >
          Clear history
        </button>
      </div>
      {products.slice(0, 4).map((product, index) => (
        <div className="cart-row" key={product.id}>
          <img src={product.image} alt="" />
          <div>
            <b>{product.title}</b>
            <p className="muted">
              {product.category} · Viewed {index + 1} day{index ? 's' : ''} ago
            </p>
          </div>
          <span className="muted">Product view</span>
          <b>{money(product.price)}</b>
        </div>
      ))}
    </div>
  );
}

export function PersonalizationPreferences({
  notify,
}: {
  notify: (message: string) => void;
}) {
  const [enabled, setEnabled] = useState(true);
  const [saved, setSaved] = useState(false);

  return (
    <div className="panel">
      <h2>Personalization preferences</h2>
      <label
        className="field"
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 22,
        }}
      >
        Personalized recommendations
        <input
          type="checkbox"
          checked={enabled}
          onChange={(event) => setEnabled(event.target.checked)}
        />
      </label>
      <p className="muted">
        Choose the categories that help Nexus make better suggestions.
      </p>
      <div className="category-row">
        {categories.slice(1).map((category) => (
          <button type="button" className="category active" key={category}>
            {category} ×
          </button>
        ))}
      </div>
      <div className="panel" style={{ marginTop: 24 }}>
        <p className="eyebrow">Dismissed recommendations</p>
        <p className="muted">
          You have no hidden products. Restore dismissed recommendations here
          when needed.
        </p>
      </div>
      <button
        type="button"
        className="button"
        onClick={() => {
          setSaved(true);
          notify(
            enabled ? 'Personalization enabled' : 'Personalization disabled',
          );
        }}
      >
        Save preferences
      </button>
      {saved ? <p className="muted">Preferences saved locally.</p> : null}
    </div>
  );
}
