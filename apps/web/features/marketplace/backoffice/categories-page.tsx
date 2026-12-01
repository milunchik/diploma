'use client';

import { useEffect, useState } from 'react';
import { Button, Dialog } from '../../../components/ui';
import { getApiErrorMessage } from '../../../lib/api/errors';
import type { Category } from '../../../lib/api/types';
import { categoryApi } from '../services/api-services';

type Draft = { title: string; slug: string; parentId?: number; isActive: boolean };

export function CategoriesPage({ notify }: { notify: (message: string) => void }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [editor, setEditor] = useState<{ id?: number; value: Draft } | null>(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(true);
  const load = () => categoryApi.adminList({ limit: 100 }).then((response) => setCategories(response.items)).catch((requestError) => setError(getApiErrorMessage(requestError, 'Unable to load categories'))).finally(() => setPending(false));
  useEffect(() => { void load(); }, []);
  const save = async () => { if (!editor) return; setError(''); try { if (editor.id) await categoryApi.update(editor.id, editor.value); else await categoryApi.create(editor.value); await load(); setEditor(null); notify(editor.id ? 'Category updated' : 'Category created'); } catch (requestError) { setError(getApiErrorMessage(requestError, 'Unable to save category')); } };
  const toggle = async (category: Category) => { try { await categoryApi.setStatus(category.id, !category.isActive); await load(); notify(category.isActive ? 'Category deactivated' : 'Category activated'); } catch (requestError) { setError(getApiErrorMessage(requestError, 'Unable to update category status')); } };
  if (pending) return <div className="panel"><p className="muted">Loading categories…</p></div>;
  return <section className="panel"><div className="section-head"><div><p className="eyebrow">Catalog structure</p><h2>Categories</h2></div><Button onClick={() => setEditor({ value: { title: '', slug: '', isActive: true } })}>Create category</Button></div>{error ? <p className="auth-feedback auth-feedback-error" role="alert">{error}</p> : null}<div className="seller-products-table-wrap"><table className="seller-products-table"><thead><tr><th>Title</th><th>Slug</th><th>Parent</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{categories.map((category) => <tr key={category.id}><td>{category.title}</td><td>{category.slug}</td><td>{category.parent?.title ?? 'Root'}</td><td>{category.isActive ? 'Active' : 'Inactive'}</td><td><div className="seller-row-actions"><button type="button" className="seller-edit-button" onClick={() => setEditor({ id: category.id, value: { title: category.title, slug: category.slug, parentId: category.parentId ?? undefined, isActive: category.isActive } })}>Edit</button><button type="button" className="seller-edit-button" onClick={() => toggle(category)}>{category.isActive ? 'Deactivate' : 'Activate'}</button></div></td></tr>)}</tbody></table></div>{!categories.length ? <p className="muted">No categories found.</p> : null}<Dialog open={editor !== null} eyebrow="Category management" title={editor?.id ? 'Edit category' : 'Create category'} onClose={() => setEditor(null)} footer={<><Button variant="secondary" onClick={() => setEditor(null)}>Cancel</Button><Button onClick={save}>Save category</Button></>}><div className="modal-form"><label className="field">Title<input value={editor?.value.title ?? ''} onChange={(event) => editor && setEditor({ ...editor, value: { ...editor.value, title: event.target.value } })} /></label><label className="field">Slug<input value={editor?.value.slug ?? ''} onChange={(event) => editor && setEditor({ ...editor, value: { ...editor.value, slug: event.target.value } })} /></label><label className="field">Parent<select value={editor?.value.parentId ?? ''} onChange={(event) => editor && setEditor({ ...editor, value: { ...editor.value, parentId: event.target.value ? Number(event.target.value) : undefined } })}><option value="">Root category</option>{categories.filter((category) => category.id !== editor?.id && category.isActive).map((category) => <option value={category.id} key={category.id}>{category.title}</option>)}</select></label></div></Dialog></section>;
}
