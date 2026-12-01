'use client';

import { useEffect, useState } from 'react';
import { Button, ConfirmationDialog, Dialog } from '../../../components/ui';
import type { Product } from '../../../lib/marketplace-data';
import { getApiErrorMessage } from '../../../lib/api/errors';
import type { ApiProduct } from '../../../lib/api/types';
import type { Category } from '../../../lib/api/types';
import { categoryApi, inventoryApi, productApi, variantApi } from '../services/api-services';

type ProductDraft = { title: string; slug: string; description: string; sku: string; price: number; stock: number; imageUrl: string; categoryId?: number };

function toUiProduct(product: ApiProduct): Product {
  const variant = product.variants?.find((item) => item.isDefault) ?? product.variants?.[0];
  const category = product.categories?.[0]?.category?.title ?? 'Uncategorized';
  return { id: product.id, title: product.title, slug: product.slug, category, categoryId: product.categories?.[0]?.category?.id, store: 'Your store', price: Number(variant?.price ?? 0), rating: 0, stock: variant?.inventory?.quantity ?? 0, image: product.images?.[0]?.url ?? '', colors: [], status: product.status === 'approved' ? 'approved' : product.status === 'rejected' ? 'rejected' : 'pending' };
}

function draftFor(product?: Product): ProductDraft {
  return product ? { title: product.title, slug: product.slug, description: '', sku: `PRODUCT-${product.id}`, price: product.price, stock: product.stock, imageUrl: product.image, categoryId: product.categoryId } : { title: '', slug: '', description: '', sku: '', price: 0, stock: 0, imageUrl: '' };
}

export function SellerProductsPage({ notify }: { products: Product[]; notify: (message: string) => void }) {
  const [items, setItems] = useState<Product[]>([]);
  const [editor, setEditor] = useState<{ mode: 'create' | 'edit'; productId?: number; value: ProductDraft } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [pending, setPending] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);

  const load = () => {
    setPending(true);
    setError('');
    return productApi.getMine()
      .then((products) => setItems(products.map(toUiProduct)))
      .catch((requestError) => setError(getApiErrorMessage(requestError, 'Unable to load products')))
      .finally(() => setPending(false));
  };
  useEffect(() => {
    productApi.getMine()
      .then((products) => setItems(products.map(toUiProduct)))
      .catch((requestError) => setError(getApiErrorMessage(requestError, 'Unable to load products')))
      .finally(() => setPending(false));
    categoryApi.list({ limit: 100 })
      .then((response) => setCategories(response.items))
      .catch(() => setCategories([]));
  }, []);

  const saveProduct = async () => {
    if (!editor) return;
    const { value } = editor;
    if (!value.title.trim() || !value.slug.trim() || !value.description.trim() || !value.sku.trim() || value.price < 0 || value.stock < 0) { setError('Title, slug, description, SKU, price and stock are required.'); return; }
    setSaving(true); setError('');
    try {
      const payload = { title: value.title.trim(), slug: value.slug.trim(), description: value.description.trim(), categoryIds: value.categoryId ? [value.categoryId] : undefined, variants: [{ sku: value.sku.trim(), price: value.price, currency: 'UAH', isDefault: true, stock: value.stock }], images: value.imageUrl.trim() ? [{ url: value.imageUrl.trim() }] : undefined };
      if (editor.mode === 'create') await productApi.create(payload);
      else {
        const current = await productApi.getOne(editor.productId!);
        const variant = current.variants?.find((item) => item.isDefault) ?? current.variants?.[0];
        await productApi.update(editor.productId!, { title: payload.title, slug: payload.slug, description: value.description.trim(), categoryIds: payload.categoryIds, images: payload.images });
        if (variant) {
          await variantApi.update(variant.id, { sku: value.sku.trim(), price: value.price, currency: 'UAH', isDefault: true });
          const inventory = await inventoryApi.get(variant.id);
          const change = value.stock - inventory.quantity;
          if (change !== 0) await inventoryApi.adjust(variant.id, change, change > 0 ? 'restock' : 'adjustment');
        }
      }
      await load();
      setEditor(null);
      notify(editor.mode === 'create' ? 'Product created' : 'Product updated');
    } catch (requestError) { setError(getApiErrorMessage(requestError, 'Unable to save product')); }
    finally { setSaving(false); }
  };

  const removeProduct = async () => {
    if (!deleteTarget) return;
    try { await productApi.remove(deleteTarget.id); await load(); setDeleteTarget(null); notify('Product deleted'); }
    catch (requestError) { setError(getApiErrorMessage(requestError, 'Unable to delete product')); }
  };

  if (pending) return <section className="seller-products-card"><p className="muted">Loading products…</p></section>;
  return <section className="seller-products-card" aria-label="Store products">
    <div className="seller-products-toolbar"><div><p className="eyebrow">Catalog management</p><h2>Products</h2></div><Button onClick={() => setEditor({ mode: 'create', value: draftFor() })}>+ Add product</Button></div>
    {error ? <p className="auth-feedback auth-feedback-error" role="alert">{error}</p> : null}
    <div className="seller-products-table-wrap"><table className="seller-products-table"><thead><tr><th scope="col">Product</th><th scope="col">Category</th><th scope="col">Price</th><th scope="col">Stock</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead><tbody>
      {items.length ? items.map((product) => <tr key={product.id}><td><div className="seller-product-name">{product.image ? <img src={product.image} alt="" /> : null}<strong>{product.title}</strong></div></td><td>{product.category}</td><td>{product.price.toLocaleString('uk-UA')} UAH</td><td>{product.stock}</td><td><div className="seller-row-actions"><button type="button" className="seller-edit-button" onClick={() => setEditor({ mode: 'edit', productId: product.id, value: draftFor(product) })}>Edit</button><button type="button" className="seller-edit-button danger-link" onClick={() => setDeleteTarget(product)}>Delete</button></div></td></tr>) : <tr><td colSpan={5} className="seller-products-empty"><p className="muted">No products found in your store.</p><Button variant="outline" onClick={() => setEditor({ mode: 'create', value: draftFor() })}>Add your first product</Button></td></tr>}
    </tbody></table></div>
    <Dialog open={editor !== null} eyebrow="Product management" title={editor?.mode === 'edit' ? 'Edit product' : 'Create product'} description="Changes are saved to your seller catalog." onClose={() => setEditor(null)} size="large" footer={<><Button variant="secondary" onClick={() => setEditor(null)}>Cancel</Button><Button disabled={saving} onClick={saveProduct}>{saving ? 'Saving…' : editor?.mode === 'edit' ? 'Update product' : 'Create product'}</Button></>}>
      {editor ? <div className="modal-form"><div className="modal-form-grid"><label className="field full">Product title<input value={editor.value.title} onChange={(event) => setEditor({ ...editor, value: { ...editor.value, title: event.target.value } })} /></label><label className="field">Slug<input value={editor.value.slug} onChange={(event) => setEditor({ ...editor, value: { ...editor.value, slug: event.target.value } })} /></label><label className="field">Category<select value={editor.value.categoryId ?? ''} onChange={(event) => setEditor({ ...editor, value: { ...editor.value, categoryId: event.target.value ? Number(event.target.value) : undefined } })}><option value="">Select a category</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.title}</option>)}</select></label><label className="field">SKU<input value={editor.value.sku} onChange={(event) => setEditor({ ...editor, value: { ...editor.value, sku: event.target.value } })} /></label><label className="field full">Description<textarea value={editor.value.description} onChange={(event) => setEditor({ ...editor, value: { ...editor.value, description: event.target.value } })} /></label><label className="field">Price (UAH)<input type="number" min="0" value={editor.value.price} onChange={(event) => setEditor({ ...editor, value: { ...editor.value, price: Number(event.target.value) } })} /></label><label className="field">Stock quantity<input type="number" min="0" value={editor.value.stock} onChange={(event) => setEditor({ ...editor, value: { ...editor.value, stock: Number(event.target.value) } })} /></label><label className="field full">Image URL (optional)<input type="url" value={editor.value.imageUrl} onChange={(event) => setEditor({ ...editor, value: { ...editor.value, imageUrl: event.target.value } })} /></label></div></div> : null}
    </Dialog>
    <ConfirmationDialog open={deleteTarget !== null} eyebrow="Product management" title="Delete product?" description={`Are you sure you want to delete “${deleteTarget?.title ?? ''}”? This action cannot be undone.`} confirmLabel="Delete product" destructive onClose={() => setDeleteTarget(null)} onConfirm={removeProduct} />
  </section>;
}
