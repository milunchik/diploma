'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Button, Chip, ConfirmationDialog, Dialog } from '../../../components/ui';
import { money } from '../../../lib/marketplace-data';
import { marketplaceService, profileApi } from '../services';
import { addressApi, categoryApi, preferenceApi } from '../services/api-services';
import type { Category } from '../../../lib/api/types';
import type { AuthUser } from '../../../lib/api/types';
import { getApiErrorMessage } from '../../../lib/api/errors';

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

export function ProfilePanel() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const refreshProfile = async () => {
    try {
      const profile = await profileApi.getMine();
      setUser(profile);
      setForm({ name: profile.name, email: profile.email, phone: profile.phone ?? '' });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to load profile'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    profileApi.getMine()
      .then((profile) => {
        setUser(profile);
        setForm({ name: profile.name, email: profile.email, phone: profile.phone ?? '' });
      })
      .catch((requestError) => setError(getApiErrorMessage(requestError, 'Unable to load profile')))
      .finally(() => setLoading(false));
  }, []);

  const update = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setSuccess('');
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const profile = await profileApi.update({
        name: form.name,
        email: form.email,
        phone: form.phone.trim() || null,
      });
      setUser(profile);
      setForm({ name: profile.name, email: profile.email, phone: profile.phone ?? '' });
      await refreshProfile();
      setSuccess('Profile updated successfully.');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to update profile'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel account-panel">
      <h2>Profile</h2>
      <form className="form-grid" onSubmit={save}>
        <label className="field">
          Full name
          <input value={form.name} onChange={(event) => update('name', event.target.value)} required />
        </label>
        <label className="field">
          Email
          <input value={form.email} onChange={(event) => update('email', event.target.value)} required type="email" />
        </label>
        <label className="field">
          Phone
          <input value={form.phone} onChange={(event) => update('phone', event.target.value)} type="tel" />
        </label>
        <div className="form-actions">
          <button className="button" type="submit" disabled={loading || saving || !user}>{saving ? 'Saving…' : 'Save changes'}</button>
        </div>
      </form>
      {loading ? <p className="muted" role="status">Loading profile…</p> : null}
      {error ? <p className="auth-feedback auth-feedback-error" role="alert">{error}</p> : null}
      {success ? <p className="muted" role="status">{success}</p> : null}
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

const emptyAddress: AddressDraft = { id: '', label: 'Home', fullName: '', phone: '', street: '', apartment: '', city: '', region: '', postalCode: '', country: 'UA', isDefault: false, instructions: '' };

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
      <label className="field">Country<select value={value.country} onChange={event => update('country', event.target.value)}><option value="UA">Ukraine</option><option value="PL">Poland</option><option value="DE">Germany</option></select></label>
    </div>
    <label className="modal-checkbox"><input type="checkbox" checked={value.isDefault} onChange={event => update('isDefault', event.target.checked)} />Set as default address</label>
    <label className="field">Delivery instructions (optional)<textarea value={value.instructions} placeholder="e.g., Leave the package at the front desk" onChange={event => update('instructions', event.target.value)} /></label>
    {error ? <p className="modal-status" role="alert">{error}</p> : null}
  </div>;
}

export function AddressBook({ notify }: { notify: (message: string) => void }) {
  const [addresses, setAddresses] = useState<AddressDraft[]>([]);
  const [editor, setEditor] = useState<{ mode: 'add' | 'edit'; value: AddressDraft } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AddressDraft | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const refreshAddresses = async () => {
    try {
      const items = await addressApi.list();
      setAddresses(items.map((item) => ({
        id: String(item.id),
        label: item.label ?? 'Address',
        fullName: item.recipientName,
        phone: item.phone,
        street: item.addressLine,
        apartment: '',
        city: item.city,
        region: '',
        postalCode: item.postalCode,
        country: item.countryCode,
        isDefault: item.isDefault,
        instructions: '',
      })));
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to load addresses'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    addressApi.list()
      .then((items) => setAddresses(items.map((item) => ({
        id: String(item.id),
        label: item.label ?? 'Address',
        fullName: item.recipientName,
        phone: item.phone,
        street: item.addressLine,
        apartment: '',
        city: item.city,
        region: '',
        postalCode: item.postalCode,
        country: item.countryCode,
        isDefault: item.isDefault,
        instructions: '',
      }))))
      .catch((requestError) => setError(getApiErrorMessage(requestError, 'Unable to load addresses')))
      .finally(() => setLoading(false));
  }, []);
  const openEditor = (mode: 'add' | 'edit', address?: AddressDraft) => {
    setError('');
    setEditor({ mode, value: address ?? { ...emptyAddress, id: `address-${Date.now()}` } });
  };
  const saveAddress = async () => {
    const draft = editor?.value;
    if (!draft?.fullName.trim() || !draft.street.trim() || !draft.city.trim() || !draft.postalCode.trim()) {
      setError('Complete the full name, street address, city and postal code.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const input = { label: draft.label, recipientName: draft.fullName, phone: draft.phone, countryCode: draft.country, city: draft.city, addressLine: [draft.street, draft.apartment].filter(Boolean).join(', '), postalCode: draft.postalCode, isDefault: draft.isDefault };
      const result = draft.id.startsWith('address-')
        ? await addressApi.create(input)
        : await addressApi.update(Number(draft.id), input);
      if (draft.isDefault) await addressApi.setDefault(result.id);
      await refreshAddresses();
      setEditor(null);
      notify(`${draft.id.startsWith('address-') ? 'Address added' : 'Address updated'}`);
    } catch (requestError) { setError(getApiErrorMessage(requestError, 'Unable to save address')); }
    finally { setSaving(false); }
  };

  const removeAddress = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setSaving(true);
    setError('');
    try {
      await addressApi.remove(Number(target.id));
      await refreshAddresses();
      setDeleteTarget(null);
      notify('Address deleted');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to delete address'));
    } finally {
      setSaving(false);
    }
  };

  return <section className="panel account-panel address-book-panel">
    <div className="section-head"><h2>Saved addresses</h2><button type="button" className="button" onClick={() => openEditor('add')}>+ Add address</button></div>
    {loading ? <p className="muted" role="status">Loading addresses…</p> : null}
    <div className="address-list">
      {addresses.map(address => <div className="panel address-card" key={address.id}>
        {address.isDefault ? <span className="pill">Default</span> : null}
        <h3>{address.label}</h3>
        <p className="muted">{address.fullName}<br />{address.street}{address.apartment ? `, ${address.apartment}` : ''}<br />{address.city}, {address.postalCode}<br />{address.phone}</p>
        <div className="address-card-actions"><button type="button" className="button ghost" onClick={() => openEditor('edit', address)}>Edit</button><button type="button" className="button ghost" onClick={() => setDeleteTarget(address)}>Delete</button></div>
      </div>)}
    </div>
    <Dialog open={editor !== null} eyebrow="Delivery address" title={editor?.mode === 'edit' ? 'Edit address' : 'Add address'} description="Update your delivery details for a more convenient checkout." onClose={() => { if (!saving) setEditor(null); }} size="large" footer={<><Button variant="secondary" disabled={saving} onClick={() => setEditor(null)}>Cancel</Button><Button disabled={saving} onClick={saveAddress}>{saving ? 'Saving…' : editor?.mode === 'edit' ? 'Save address' : 'Add address'}</Button></>}>
      {editor ? <AddressForm value={editor.value} onChange={value => setEditor({ ...editor, value })} error={error} /> : null}
    </Dialog>
    <ConfirmationDialog open={deleteTarget !== null} eyebrow="Delivery address" title="Delete address?" description={`Are you sure you want to delete “${deleteTarget?.label ?? ''}”? This action cannot be undone.`} confirmLabel={saving ? 'Deleting…' : 'Delete address'} destructive onClose={() => { if (!saving) setDeleteTarget(null); }} onConfirm={removeAddress} />
    {error && !editor ? <p className="auth-feedback auth-feedback-error" role="alert">{error}</p> : null}
  </section>;
}

export function BrowsingHistory({
  notify,
}: {
  notify: (message: string) => void;
}) {
  const products = marketplaceService.getProducts();
  const [history, setHistory] = useState(() => {
    if (typeof window === 'undefined') return products.slice(0, 4);
    const stored = window.localStorage.getItem('nexus-browsing-history');
    if (stored === null) return products.slice(0, 4);
    try {
      const ids = JSON.parse(stored) as number[];
      return ids.map((id) => products.find((product) => product.id === id)).filter((product): product is (typeof products)[number] => Boolean(product));
    } catch {
      return products.slice(0, 4);
    }
  });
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
      {history.map((product, index) => (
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
      {!history.length ? <p className="muted">No recently viewed products.</p> : null}
      <ConfirmationDialog open={clearOpen} eyebrow="Browsing history" title="Clear browsing history?" description="This removes the recently viewed products from your browsing history." confirmLabel="Clear history" onClose={() => setClearOpen(false)} onConfirm={() => { window.localStorage.setItem('nexus-browsing-history', '[]'); setHistory([]); setClearOpen(false); notify('Browsing history cleared'); }} />
    </div>
  );
}

export function PersonalizationPreferences({
  notify,
}: {
  notify: (message: string) => void;
}) {
  const [enabled, setEnabled] = useState(true);
  const [categoryOptions, setCategoryOptions] = useState<Category[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    Promise.all([categoryApi.list({ limit: 100 }), preferenceApi.get()])
      .then(([categoryResponse, preferences]) => {
        setCategoryOptions(categoryResponse.items);
        setEnabled(preferences.personalizationEnabled);
        setSelectedCategories(
          categoryResponse.items
            .filter((category) => preferences.categoryIds.includes(category.id))
            .map((category) => category.title),
        );
      })
      .catch((requestError) => setError(getApiErrorMessage(requestError, 'Unable to load preferences')))
      .finally(() => setLoading(false));
  }, []);

  const selectedCategoryIds = () => categoryOptions
    .filter((category) => selectedCategories.includes(category.title))
    .map((category) => category.id);

  const savePreferences = async (closeDialog = false) => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const preferences = await preferenceApi.update({
        personalizationEnabled: enabled,
        categoryIds: selectedCategoryIds(),
      });
      setEnabled(preferences.personalizationEnabled);
      setSuccess('Preferences saved to your account.');
      notify(enabled ? 'Personalization enabled' : 'Personalization disabled');
      if (closeDialog) setPreferencesOpen(false);
    } catch (requestError) {
      const message = getApiErrorMessage(requestError, 'Unable to save preferences');
      setError(message);
      notify(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel account-panel personalization-panel">
      <h2>Personalization preferences</h2>
      <div className="preference-toggle">
        <div className="preference-toggle-copy">
          <strong>Personalized recommendations</strong>
          <span>Use your interests to tailor product suggestions.</span>
        </div>
        <label className="filter-switch" aria-label="Personalized recommendations">
          <input
            type="checkbox"
            role="switch"
            checked={enabled}
            disabled={loading || saving}
            onChange={(event) => {
              setEnabled(event.target.checked);
              setSuccess('');
            }}
          />
          <i aria-hidden="true" />
        </label>
      </div>
      <p className="muted">
        Choose the categories that help Nexus make better suggestions.
      </p>
      <div className="preference-chip-list">
        {selectedCategories.map((category) => (
          <button
            type="button"
            className="preference-chip"
            key={category}
            disabled={saving}
            onClick={() => {
              setSelectedCategories((current) => current.filter((item) => item !== category));
              setSuccess('');
            }}
          >
            {category}<span aria-hidden="true">×</span>
          </button>
        ))}
        <button type="button" className="button ghost" disabled={loading || saving} onClick={() => setPreferencesOpen(true)}>
          Edit preferences
        </button>
      </div>
      <div className="personalization-subpanel">
        <p className="eyebrow">Dismissed recommendations</p>
        <p className="muted">
          You have no hidden products. Restore dismissed recommendations here
          when needed.
        </p>
      </div>
      <div className="personalization-actions">
        <button type="button" className="button" disabled={loading || saving} onClick={() => void savePreferences()}>
          {saving ? 'Saving…' : 'Save preferences'}
        </button>
        {loading ? <span className="muted" role="status">Loading preferences…</span> : null}
      </div>
      {error ? <p className="auth-feedback auth-feedback-error" role="alert">{error}</p> : null}
      {success ? <p className="muted personalization-status" role="status">{success}</p> : null}
      <Dialog open={preferencesOpen} eyebrow="Personalization" title="Edit preferences" description="Choose the categories that shape your recommendations." onClose={() => setPreferencesOpen(false)} footer={<><Button variant="secondary" disabled={saving} onClick={() => setPreferencesOpen(false)}>Cancel</Button><Button disabled={loading || saving} onClick={() => void savePreferences(true)}>{saving ? 'Saving…' : 'Save preferences'}</Button></>}>
        <div className="chip-list">
          {categoryOptions.map((category) => (
            <Chip
              key={category.id}
              selected={selectedCategories.includes(category.title)}
              onClick={() => {
                setSelectedCategories((current) => current.includes(category.title)
                  ? current.filter((item) => item !== category.title)
                  : [...current, category.title]);
                setSuccess('');
              }}
            >
              {category.title}
            </Chip>
          ))}
        </div>
      </Dialog>
    </section>
  );
}
