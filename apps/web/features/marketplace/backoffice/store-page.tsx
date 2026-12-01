'use client';

import { useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../../lib/api/errors';
import type { Store } from '../../../lib/api/types';
import { storeApi } from '../services/api-services';

export function StoreBody({ notify }: { notify: (m: string) => void }) {
  const [store, setStore] = useState<Store | null>(null);
  const [form, setForm] = useState({ name: '', slug: '', description: '', logoUrl: '', isActive: true });
  const [pending, setPending] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    storeApi.getMine().then((value) => {
      setStore(value);
      setForm({ name: value.name, slug: value.slug, description: value.description ?? '', logoUrl: value.logoUrl ?? '', isActive: value.isActive });
    }).catch((requestError) => setError(getApiErrorMessage(requestError, 'Unable to load store'))).finally(() => setPending(false));
  }, []);

  const update = (key: keyof typeof form, value: string | boolean) => setForm((current) => ({ ...current, [key]: value }));
  const save = async () => {
    setError('');
    if (!form.name.trim() || !form.slug.trim()) { setError('Store name and slug are required.'); return; }
    setSaving(true);
    try {
      const value = store ? await storeApi.update(form) : await storeApi.create(form);
      setStore(value);
      notify(store ? 'Store details saved' : 'Store created');
    } catch (requestError) { setError(getApiErrorMessage(requestError, 'Unable to save store')); }
    finally { setSaving(false); }
  };

  if (pending) return <div className="panel"><p className="muted">Loading store…</p></div>;
  return <div className="panel">
    <div className="form-grid">
      <label className="field">Store name<input value={form.name} onChange={(event) => update('name', event.target.value)} /></label>
      <label className="field">Slug<input value={form.slug} onChange={(event) => update('slug', event.target.value)} /></label>
      <label className="field full">Description<textarea value={form.description} onChange={(event) => update('description', event.target.value)} /></label>
      <label className="field full">Logo URL (optional)<input type="url" value={form.logoUrl} onChange={(event) => update('logoUrl', event.target.value)} /></label>
    </div>
    {error ? <p className="auth-feedback auth-feedback-error" role="alert">{error}</p> : null}
    <div className="form-actions"><button className="button" disabled={saving} onClick={save}>{saving ? 'Saving…' : store ? 'Save store' : 'Create store'}</button></div>
  </div>;
}
