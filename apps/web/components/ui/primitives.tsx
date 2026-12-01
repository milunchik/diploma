'use client';

import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';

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

export function Slider({ label, value, onChange, showValue = true }: { label: string; value: number; onChange: (value: number) => void; showValue?: boolean }) {
  return <label className="kit-slider"><span>{label}{showValue ? <b>{value}</b> : null}</span><input type="range" min="0" max="100" value={value} onChange={event => onChange(Number(event.target.value))} /></label>;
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

export function Dialog({ open, title, eyebrow, description, children, onClose, footer, size = 'medium' }: { open: boolean; title: string; eyebrow?: string; description?: string; children: ReactNode; onClose: () => void; footer?: ReactNode; size?: 'small' | 'medium' | 'large' | 'extra-large' }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    if (!open) return;
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])')).filter(element => !element.hasAttribute('disabled'));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      restoreFocusRef.current?.focus();
    };
  }, [open]);
  if (!open) return null;
  return <div className="kit-dialog-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}><section ref={dialogRef} className={`kit-dialog kit-dialog-${size}`} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined}><button ref={closeRef} type="button" className="kit-dialog-close" aria-label="Close dialog" onClick={onClose}>×</button>{eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}<h2 id={titleId}>{title}</h2>{description ? <p id={descriptionId} className="kit-dialog-description">{description}</p> : null}<div>{children}</div>{footer ? <footer>{footer}</footer> : null}</section></div>;
}

export function ConfirmationDialog({ open, eyebrow, title, description, confirmLabel, destructive = false, onClose, onConfirm }: { open: boolean; eyebrow?: string; title: string; description: string; confirmLabel: string; destructive?: boolean; onClose: () => void; onConfirm: () => void }) {
  return <Dialog open={open} eyebrow={eyebrow} title={title} description={description} onClose={onClose} size="small" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button className={destructive ? 'button-danger' : ''} onClick={onConfirm}>{confirmLabel}</Button></>}><p className="kit-dialog-confirmation-copy">This action is handled locally in the frontend demo.</p></Dialog>;
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) { return <section className={`kit-card ${className}`}>{children}</section>; }
export function Skeleton({ width = '100%', height = 16 }: { width?: string | number; height?: string | number }) { return <span className="kit-skeleton" style={{ width, height }} aria-hidden="true" />; }
export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) { return <div className="empty kit-empty"><span className="empty-icon" aria-hidden="true">⌘</span><h2>{title}</h2><p className="muted">{description}</p>{action}</div>; }
export function ErrorState({ title = 'Something went wrong', description, onRetry }: { title?: string; description: string; onRetry?: () => void }) { return <div className="kit-error" role="alert"><b>{title}</b><p>{description}</p>{onRetry ? <Button variant="outline" onClick={onRetry}>Try again</Button> : null}</div>; }
export function Tooltip({ label, children }: { label: string; children: ReactNode }) { const [visible, setVisible] = useState(false); return <span className="kit-tooltip" onFocus={() => setVisible(true)} onBlur={() => setVisible(false)} onMouseEnter={() => setVisible(true)} onMouseLeave={() => setVisible(false)}>{children}{visible ? <span role="tooltip">{label}</span> : null}</span>; }
