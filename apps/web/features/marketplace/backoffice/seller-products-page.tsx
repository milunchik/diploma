'use client';

import { useState } from 'react';
import { Button, ConfirmationDialog, Dialog } from '../../../components/ui';
import { categories, images, money, type Product } from '../../../lib/marketplace-data';

type ProductDraft = Pick<Product, 'title' | 'category' | 'price' | 'stock' | 'oldPrice'> & { colors: string };

function ProductForm({ value, onChange }: { value: ProductDraft; onChange: (value: ProductDraft) => void }) {
  const update = (key: keyof ProductDraft, next: string) => onChange({ ...value, [key]: key === 'price' || key === 'stock' || key === 'oldPrice' ? Number(next) : next });
  return <div className="modal-form"><div className="modal-form-grid">
    <label className="field full">Product title<input value={value.title} onChange={event => update('title', event.target.value)} /></label>
    <label className="field">Category<select value={value.category} onChange={event => update('category', event.target.value)}>{categories.slice(1).map(category => <option key={category}>{category}</option>)}</select></label>
    <label className="field">Price (UAH)<input type="number" min="0" value={value.price} onChange={event => update('price', event.target.value)} /></label>
    <label className="field">Old price (optional)<input type="number" min="0" value={value.oldPrice ?? ''} onChange={event => update('oldPrice', event.target.value)} /></label>
    <label className="field">Stock quantity<input type="number" min="0" value={value.stock} onChange={event => update('stock', event.target.value)} /></label>
    <label className="field full">Colors<span className="muted">Separate colors with commas.</span><input value={value.colors} onChange={event => update('colors', event.target.value)} /></label>
  </div></div>;
}

export function SellerProductsPage({ products, notify }: { products: Product[]; notify: (message: string) => void }) {
  const [items, setItems] = useState(products);
  const [editor, setEditor] = useState<{ mode: 'create' | 'edit'; productId?: number; value: ProductDraft } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const draftFor = (product?: Product): ProductDraft => product ? { title: product.title, category: product.category, price: product.price, oldPrice: product.oldPrice, stock: product.stock, colors: product.colors.join(', ') } : { title: '', category: categories[1], price: 0, oldPrice: undefined, stock: 0, colors: '' };
  const saveProduct = () => {
    if (!editor?.value.title.trim() || editor.value.price < 0 || editor.value.stock < 0) return;
    if (editor.mode === 'create') {
      const title = editor.value.title.trim();
      const created: Product = { id: Date.now(), title, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), category: editor.value.category, store: 'North Studio', price: editor.value.price, oldPrice: editor.value.oldPrice || undefined, rating: 0, stock: editor.value.stock, image: images[0], colors: editor.value.colors.split(',').map(color => color.trim()).filter(Boolean), status: 'pending' };
      setItems(current => [...current, created]);
    } else {
      setItems(current => current.map(product => product.id === editor.productId ? { ...product, title: editor.value.title.trim(), category: editor.value.category, price: editor.value.price, oldPrice: editor.value.oldPrice || undefined, stock: editor.value.stock, colors: editor.value.colors.split(',').map(color => color.trim()).filter(Boolean) } : product));
    }
    notify(`${editor.mode === 'create' ? 'Product created' : 'Product updated'} locally`);
    setEditor(null);
  };
  return <section className="seller-products-card" aria-label="Store products">
    <div className="seller-products-toolbar"><div><p className="eyebrow">Catalog management</p><h2>Products</h2></div><Button onClick={() => setEditor({ mode: 'create', value: draftFor() })}>+ Add product</Button></div>
    <div className="seller-products-table-wrap"><table className="seller-products-table"><thead><tr><th scope="col">Product</th><th scope="col">Category</th><th scope="col">Price</th><th scope="col">Stock</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead><tbody>
      {items.map(product => <tr key={product.id}><td><div className="seller-product-name"><img src={product.image} alt="" /><strong>{product.title}</strong></div></td><td>{product.category}</td><td>{money(product.price)}</td><td>{product.stock}</td><td><div className="seller-row-actions"><button type="button" className="seller-edit-button" onClick={() => setEditor({ mode: 'edit', productId: product.id, value: draftFor(product) })}>Edit</button><button type="button" className="seller-edit-button danger-link" onClick={() => setDeleteTarget(product)}>Delete</button></div></td></tr>)}
    </tbody></table></div>
    <Dialog open={editor !== null} eyebrow="Product management" title={editor?.mode === 'edit' ? 'Edit product' : 'Create product'} description="Update the catalog details used by this frontend demo." onClose={() => setEditor(null)} size="large" footer={<><Button variant="secondary" onClick={() => setEditor(null)}>Cancel</Button><Button onClick={saveProduct}>{editor?.mode === 'edit' ? 'Update product' : 'Create product'}</Button></>}>
      {editor ? <ProductForm value={editor.value} onChange={value => setEditor({ ...editor, value })} /> : null}
    </Dialog>
    <ConfirmationDialog open={deleteTarget !== null} eyebrow="Product management" title="Delete product?" description={`Are you sure you want to delete “${deleteTarget?.title ?? ''}”? This action cannot be undone.`} confirmLabel="Delete product" destructive onClose={() => setDeleteTarget(null)} onConfirm={() => { if (!deleteTarget) return; setItems(current => current.filter(product => product.id !== deleteTarget.id)); setDeleteTarget(null); notify('Product deleted locally'); }} />
  </section>;
}
