'use client';

import { useState } from 'react';
import { Button, Chip, ConfirmationDialog, Dialog } from '../../../components/ui';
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

type AddressDraft = {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  apartment: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  instructions: string;
};

const initialAddresses: AddressDraft[] = [
  { id: 'home', label: 'Home', fullName: 'Alex Morgan', phone: '+380 67 123 45 67', street: '12 Velyka Vasylkivska Street', apartment: 'Apt. 18', city: 'Kyiv', region: 'Kyiv Oblast', postalCode: '01001', country: 'Ukraine', isDefault: true, instructions: '' },
  { id: 'office', label: 'Office', fullName: 'Alex Morgan', phone: '+380 67 123 45 67', street: '8 Khreshchatyk Street', apartment: '', city: 'Kyiv', region: 'Kyiv Oblast', postalCode: '01001', country: 'Ukraine', isDefault: false, instructions: '' },
];

function AddressForm({ value, onChange, error }: { value: AddressDraft; onChange: (value: AddressDraft) => void; error?: string }) {
  const update = (key: keyof AddressDraft, next: string | boolean) => onChange({ ...value, [key]: next });
  return <div className="modal-form">
    <div className="modal-form-grid">
      <label className="field">Full name<input value={value.fullName} onChange={event => update('fullName', event.target.value)} /></label>
      <label className="field">Phone number<input type="tel" value={value.phone} onChange={event => update('phone', event.target.value)} /></label>
      <label className="field">Street address<input value={value.street} onChange={event => update('street', event.target.value)} /></label>
      <label className="field">Apartment / suite<input value={value.apartment} onChange={event => update('apartment', event.target.value)} /></label>
      <label className="field">City<input value={value.city} onChange={event => update('city', event.target.value)} /></label>
      <label className="field">Region<input value={value.region} onChange={event => update('region', event.target.value)} /></label>
      <label className="field">Postal code<input value={value.postalCode} onChange={event => update('postalCode', event.target.value)} /></label>
      <label className="field">Country<select value={value.country} onChange={event => update('country', event.target.value)}><option>Ukraine</option><option>Poland</option><option>Germany</option></select></label>
    </div>
    <label className="modal-checkbox"><input type="checkbox" checked={value.isDefault} onChange={event => update('isDefault', event.target.checked)} />Set as default address</label>
    <label className="field">Delivery instructions (optional)<textarea value={value.instructions} placeholder="e.g., Leave the package at the front desk" onChange={event => update('instructions', event.target.value)} /></label>
    {error ? <p className="modal-status" role="alert">{error}</p> : null}
  </div>;
}

export function AddressBook({ notify }: { notify: (message: string) => void }) {
  const [addresses, setAddresses] = useState(initialAddresses);
  const [editor, setEditor] = useState<{ mode: 'add' | 'edit'; value: AddressDraft } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AddressDraft | null>(null);
  const [error, setError] = useState('');
  const openEditor = (mode: 'add' | 'edit', address?: AddressDraft) => {
    setError('');
    setEditor({ mode, value: address ?? { ...initialAddresses[0], id: `address-${Date.now()}`, label: 'New address', isDefault: false, street: '', apartment: '', instructions: '' } });
  };
  const saveAddress = () => {
    if (!editor?.value.fullName.trim() || !editor.value.street.trim() || !editor.value.city.trim() || !editor.value.postalCode.trim()) {
      setError('Complete the full name, street address, city and postal code.');
      return;
    }
    setAddresses(current => {
      const next = editor.mode === 'add' ? [...current, editor.value] : current.map(address => address.id === editor.value.id ? editor.value : address);
      return editor.value.isDefault ? next.map(address => ({ ...address, isDefault: address.id === editor.value.id })) : next;
    });
    setEditor(null);
    notify(`${editor.mode === 'add' ? 'Address added' : 'Address updated'} locally`);
  };
  return <div className="panel">
    <div className="section-head"><h2>Saved addresses</h2><button type="button" className="button" onClick={() => openEditor('add')}>+ Add address</button></div>
    <div className="form-grid">
      {addresses.map(address => <div className="panel address-card" key={address.id}>
        {address.isDefault ? <span className="pill">Default</span> : null}
        <h3>{address.label}</h3>
        <p className="muted">{address.fullName}<br />{address.street}{address.apartment ? `, ${address.apartment}` : ''}<br />{address.city}, {address.postalCode}<br />{address.phone}</p>
        <div className="address-card-actions"><button type="button" className="button ghost" onClick={() => openEditor('edit', address)}>Edit</button><button type="button" className="button ghost" onClick={() => setDeleteTarget(address)}>Delete</button></div>
      </div>)}
    </div>
    <Dialog open={editor !== null} eyebrow="Delivery address" title={editor?.mode === 'edit' ? 'Edit address' : 'Add address'} description="Update your delivery details for a more convenient checkout." onClose={() => setEditor(null)} size="large" footer={<><Button variant="secondary" onClick={() => setEditor(null)}>Cancel</Button><Button onClick={saveAddress}>{editor?.mode === 'edit' ? 'Save address' : 'Add address'}</Button></>}>
      {editor ? <AddressForm value={editor.value} onChange={value => setEditor({ ...editor, value })} error={error} /> : null}
    </Dialog>
    <ConfirmationDialog open={deleteTarget !== null} eyebrow="Delivery address" title="Delete address?" description={`Are you sure you want to delete “${deleteTarget?.label ?? ''}”? This action cannot be undone.`} confirmLabel="Delete address" destructive onClose={() => setDeleteTarget(null)} onConfirm={() => { if (!deleteTarget) return; setAddresses(current => current.filter(address => address.id !== deleteTarget.id)); setDeleteTarget(null); notify('Address deleted locally'); }} />
  </div>;
}

export function BrowsingHistory({
  notify,
}: {
  notify: (message: string) => void;
}) {
  const products = marketplaceService.getProducts();
  const [clearOpen, setClearOpen] = useState(false);

  return (
    <div className="panel">
      <div className="section-head">
        <h2>Recently viewed</h2>
        <button
          type="button"
          className="button ghost"
          onClick={() => setClearOpen(true)}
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
      <ConfirmationDialog open={clearOpen} eyebrow="Browsing history" title="Clear browsing history?" description="This removes the locally stored recently viewed products from this demo." confirmLabel="Clear history" onClose={() => setClearOpen(false)} onConfirm={() => { setClearOpen(false); notify('Browsing history cleared locally'); }} />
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
  const [selectedCategories, setSelectedCategories] = useState(categories.slice(1, 4));
  const [preferencesOpen, setPreferencesOpen] = useState(false);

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
      <div className="category-row">{selectedCategories.map(category => <button type="button" className="category active" key={category}>{category} ×</button>)}<button type="button" className="button ghost small" onClick={() => setPreferencesOpen(true)}>Edit preferences</button></div>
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
      <Dialog open={preferencesOpen} eyebrow="Personalization" title="Edit preferences" description="Choose the categories that shape your local recommendation demo." onClose={() => setPreferencesOpen(false)} footer={<><Button variant="secondary" onClick={() => setPreferencesOpen(false)}>Cancel</Button><Button onClick={() => { setPreferencesOpen(false); notify('Personalization preferences updated locally'); }}>Save preferences</Button></>}>
        <div className="chip-list">{categories.slice(1).map(category => <Chip key={category} selected={selectedCategories.includes(category)} onClick={() => setSelectedCategories(current => current.includes(category) ? current.filter(item => item !== category) : [...current, category])}>{category}</Chip>)}</div>
      </Dialog>
    </div>
  );
}
