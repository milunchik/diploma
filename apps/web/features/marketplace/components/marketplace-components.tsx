'use client';

import { useState, type ReactNode } from 'react';
import { ProductCard } from '../../../components/ui';
import { Button, Chip, Dialog, Slider, Tabs } from '../../../components/ui/primitives';
import { products, type Product } from '../../../lib/marketplace-data';

export function ProductGrid({ items, liked, saved, onLike, onSave, onAdd, onOpen }: { items: Product[]; liked: number[]; saved: number[]; onLike: (id: number) => void; onSave: (id: number) => void; onAdd: (id: number) => void; onOpen: (product: Product) => void }) {
  return <div className="product-grid">{items.map(product => <ProductCard key={product.id} product={product} liked={liked.includes(product.id)} saved={saved.includes(product.id)} onLike={() => onLike(product.id)} onSave={() => onSave(product.id)} onAdd={() => onAdd(product.id)} onOpen={() => onOpen(product)} />)}</div>;
}

export function SellerSummary({ name, description, productsCount, rating }: { name: string; description: string; productsCount: number; rating: number }) {
  return <section className="seller-summary"><div className="avatar">{name.slice(0, 2).toUpperCase()}</div><div><p className="eyebrow">Seller</p><h3>{name}</h3><p>{description}</p><span className="muted">{productsCount} products · ★ {rating}</span></div></section>;
}

export function RecommendationReason({ explanation, sample = true }: { explanation: string; sample?: boolean }) {
  return <div className="recommendation-reason"><span className="recommendation-sparkle" aria-hidden="true">✦</span><div><b>Why you see this</b><p>{explanation}</p>{sample ? <small className="font-mono">SAMPLE VALUES · NOT MODEL OUTPUT</small> : null}</div></div>;
}

export function RecommendationScorePanel({ scores = { 'Content similarity': 0.65, Collaborative: 0.25, Popularity: 0.3, 'Your behaviour': 0.5 } }: { scores?: Record<string, number> }) {
  return <section className="recommendation-score-panel"><div className="section-head"><div><p className="eyebrow">Recommendation explanation</p><h3>Signals behind this pick</h3></div><span className="kit-badge accent">Sample values</span></div>{Object.entries(scores).map(([label, score]) => <div className="score-row" key={label}><span>{label}</span><b className="recommendation-score">{score.toFixed(2)}</b><span className="score-track"><i style={{ width: `${score * 100}%` }} /></span></div>)}</section>;
}

export function CatalogFilters({ category, setCategory, maxPrice, setMaxPrice, onReset, categories }: { category: string; setCategory: (value: string) => void; maxPrice: number; setMaxPrice: (value: number) => void; onReset: () => void; categories: string[] }) {
  return <aside className="catalog-filters"><div className="section-head"><h3>Filters</h3><Button variant="ghost" onClick={onReset}>Reset</Button></div><p className="eyebrow">Category</p><div className="chip-list">{categories.map(item => <Chip key={item} selected={category === item} onClick={() => setCategory(item)}>{item}</Chip>)}</div><Slider label="Maximum price" value={Math.round(maxPrice / 200)} onChange={value => setMaxPrice(value * 200)} /><p className="filter-value">Up to {maxPrice.toLocaleString('uk-UA')} UAH</p></aside>;
}

export function OrderStatusTimeline({ status }: { status: string }) {
  const stages = ['New', 'Confirmed', 'Shipped', 'Delivered']; const active = status === 'Completed' ? 4 : status === 'Shipped' ? 3 : 2;
  return <div className="order-timeline" aria-label={`Order status: ${status}`}>{stages.map((stage, index) => <div className={index < active ? 'complete' : ''} key={stage}><span>{index < active ? '✓' : index + 1}</span><small>{stage}</small></div>)}</div>;
}

export function OrderCard({ id, date, total, status, children, onReview }: { id: string; date: string; total: string; status: string; children: ReactNode; onReview?: () => void }) {
  return <article className="order-card"><div className="section-head"><div><b>{id}</b><p className="muted">{date}</p></div><div><span className="kit-badge success">{status}</span><b className="order-total">{total}</b></div></div><OrderStatusTimeline status={status} />{children}{status === 'Completed' && onReview ? <Button variant="secondary" onClick={onReview}>Write a review</Button> : null}</article>;
}

export function PreferenceDialog({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (categories: string[]) => void }) {
  const options = ['Decor', 'Kitchen', 'Furniture', 'Electronics', 'Accessories', 'Fashion']; const [selected, setSelected] = useState<string[]>(['Decor', 'Accessories']);
  return <Dialog open={open} onClose={onClose} eyebrow="First visit" title="What are you interested in?" footer={<><Button variant="ghost" onClick={onClose}>Skip for now</Button><Button onClick={() => { onSave(selected); onClose(); }}>Show my recommendations</Button></>}><p className="muted">Pick a few categories so the recommendations have something to start with.</p><div className="chip-list preference-chips">{options.map(option => <Chip key={option} selected={selected.includes(option)} onClick={() => setSelected(current => current.includes(option) ? current.filter(item => item !== option) : [...current, option])}>{option}</Chip>)}</div></Dialog>;
}

export function UiKitPreview({ notify }: { notify: (message: string) => void }) {
  const [tab, setTab] = useState('Components'); const [checked, setChecked] = useState(true); const [price, setPrice] = useState(72);
  return <main className="page ui-kit-page"><div className="page-title"><div><p className="eyebrow">Nexus Market</p><h1>UI Kit showcase</h1></div><span className="kit-badge accent">Development only</span></div><Tabs items={['Components', 'States', 'Recommendation']} active={tab} onChange={setTab} /><div className="showcase-grid"><section className="kit-card"><h2>Controls</h2><div className="showcase-row"><Button onClick={() => notify('Primary action')}>Primary action</Button><Button variant="secondary">Secondary</Button><Button variant="outline">Outline</Button><Button variant="ghost">Ghost</Button></div><div className="showcase-row"><Chip selected>Selected chip</Chip><Chip>Neutral chip</Chip><span className="kit-badge success">Success</span><span className="kit-badge warning">Warning</span><span className="kit-badge error">Error</span></div><div className="showcase-row"><label className="field">Search<input className="kit-input" placeholder="Search products" /></label><label className="field">Category<select className="kit-input"><option>All products</option></select></label></div><div className="showcase-row"><label className="kit-switch"><span>Personalization</span><input type="checkbox" role="switch" checked={checked} onChange={event => setChecked(event.target.checked)} /><i /></label><label className="kit-slider"><span>Maximum price <b>{price}</b></span><input type="range" min="0" max="100" value={price} onChange={event => setPrice(Number(event.target.value))} /></label></div></section><section className="kit-card"><h2>States</h2><div className="showcase-row"><span className="kit-skeleton" style={{ width: 150, height: 16 }} /><span className="kit-skeleton" style={{ width: 80, height: 16 }} /></div><p className="muted">Hover, focus, disabled, empty, error and success states use the same semantic tokens.</p><Button disabled>Disabled action</Button></section></div>{tab === 'Recommendation' ? <RecommendationScorePanel /> : <div className="product-grid">{products.slice(0, 4).map(product => <ProductCard key={product.id} product={product} liked={false} saved={false} onLike={() => {}} onSave={() => {}} onAdd={() => notify('Added to cart')} onOpen={() => {}} />)}</div>}</main>;
}

export function RoleSelectionPage({ go }: { go: (path: string) => void }) {
  const roles = [{ title: 'Log in as Buyer', description: 'Personalized products, saved items, wishlist, cart and orders.', path: '/shop' }, { title: 'Log in as Seller', description: 'Store profile, products, orders, offers and analytics.', path: '/seller' }, { title: 'Log in as Admin', description: 'Platform analytics, moderation, personalization and experiments.', path: '/admin' }];
  return <main className="role-selection page"><div className="role-copy"><p className="eyebrow">Nexus Market prototype</p><h1>A marketplace with intelligent recommendations</h1><p className="muted">Choose a role to walk through the screens. Recommendation scores are sample values for this frontend demo.</p><div className="role-list">{roles.map(role => <button type="button" className="role-option" onClick={() => go(role.path)} key={role.path}><span className="role-icon">◇</span><span><b>{role.title}</b><small>{role.description}</small></span><span aria-hidden="true">→</span></button>)}</div></div><div className="role-art"><img src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80" alt="Warm marketplace workspace" /><img src="https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=80" alt="Camera and creative tools" /></div></main>;
}
