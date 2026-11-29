'use client';

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';

export function Button({ variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' }) {
  return <button type="button" className={`button ${variant} ${className}`} {...props} />;
}

export function IconButton({ label, children, className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button type="button" className={`icon-button ${className}`} aria-label={label} {...props}>{children}</button>;
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className="kit-input" {...props} />;
}

export function SearchInput({ value, onChange, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <label className="kit-search"><span aria-hidden="true">⌕</span><Input value={value} onChange={onChange} {...props} /></label>;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className="kit-input" {...props} />;
}

export function Checkbox({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="kit-check"><input type="checkbox" {...props} /><span>{label}</span></label>;
}

export function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <label className="kit-switch"><span>{label}</span><input type="checkbox" role="switch" checked={checked} onChange={event => onChange(event.target.checked)} /><i aria-hidden="true" /></label>;
}

export function Slider({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return <label className="kit-slider"><span>{label}<b>{value}</b></span><input type="range" min="0" max="100" value={value} onChange={event => onChange(Number(event.target.value))} /></label>;
}

export function Chip({ children, selected = false, onClick }: { children: ReactNode; selected?: boolean; onClick?: () => void }) {
  return <button type="button" className={`kit-chip ${selected ? 'selected' : ''}`} aria-pressed={selected} onClick={onClick}>{children}</button>;
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'success' | 'info' | 'warning' | 'error' | 'accent' }) {
  return <span className={`kit-badge ${tone}`}>{children}</span>;
}

export function Tabs({ items, active, onChange }: { items: string[]; active: string; onChange: (item: string) => void }) {
  return <div className="kit-tabs" role="tablist">{items.map(item => <button type="button" role="tab" aria-selected={active === item} className={active === item ? 'active' : ''} onClick={() => onChange(item)} key={item}>{item}</button>)}</div>;
}

export function Dialog({ open, title, eyebrow, children, onClose, footer }: { open: boolean; title: string; eyebrow?: string; children: ReactNode; onClose: () => void; footer?: ReactNode }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (open) closeRef.current?.focus(); }, [open]);
  if (!open) return null;
  return <div className="kit-dialog-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}><section className="kit-dialog" role="dialog" aria-modal="true" aria-labelledby="kit-dialog-title"><button ref={closeRef} type="button" className="kit-dialog-close" aria-label="Close dialog" onClick={onClose}>×</button>{eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}<h2 id="kit-dialog-title">{title}</h2><div>{children}</div>{footer ? <footer>{footer}</footer> : null}</section></div>;
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) { return <section className={`kit-card ${className}`}>{children}</section>; }
export function Skeleton({ width = '100%', height = 16 }: { width?: string | number; height?: string | number }) { return <span className="kit-skeleton" style={{ width, height }} aria-hidden="true" />; }
export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) { return <div className="empty kit-empty"><span className="empty-icon" aria-hidden="true">⌘</span><h2>{title}</h2><p className="muted">{description}</p>{action}</div>; }
export function ErrorState({ title = 'Something went wrong', description, onRetry }: { title?: string; description: string; onRetry?: () => void }) { return <div className="kit-error" role="alert"><b>{title}</b><p>{description}</p>{onRetry ? <Button variant="outline" onClick={onRetry}>Try again</Button> : null}</div>; }
export function Tooltip({ label, children }: { label: string; children: ReactNode }) { const [visible, setVisible] = useState(false); return <span className="kit-tooltip" onFocus={() => setVisible(true)} onBlur={() => setVisible(false)} onMouseEnter={() => setVisible(true)} onMouseLeave={() => setVisible(false)}>{children}{visible ? <span role="tooltip">{label}</span> : null}</span>; }
