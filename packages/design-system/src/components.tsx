import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';

export type BadgeTone = 'neutral' | 'accent' | 'warning' | 'danger' | 'info';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
}

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`ds-btn ds-btn--${variant} ds-btn--${size} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}

export interface PanelProps extends HTMLAttributes<HTMLElement> {
  title?: string;
  description?: string;
  actions?: ReactNode;
  as?: 'section' | 'div' | 'article';
}

export function Panel({
  title,
  description,
  actions,
  as: Tag = 'section',
  className = '',
  children,
  ...rest
}: PanelProps) {
  return (
    <Tag className={`ds-panel ${className}`.trim()} {...rest}>
      {(title || actions || description) && (
        <header className="ds-panel__header">
          <div className="ds-panel__title-group">
            {title && <h2 className="ds-panel__title">{title}</h2>}
            {description && <p className="ds-panel__description">{description}</p>}
          </div>
          {actions && <div className="ds-panel__actions">{actions}</div>}
        </header>
      )}
      <div className="ds-panel__body">{children}</div>
    </Tag>
  );
}

export interface StatusBadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  mono?: boolean;
}

export function StatusBadge({ tone = 'neutral', mono = false, children }: StatusBadgeProps) {
  return (
    <span className={`ds-badge ds-badge--${tone} ${mono ? 'mono' : ''}`.trim()}>
      {children}
    </span>
  );
}

export interface NoticeProps {
  tone?: 'accent' | 'warning' | 'danger' | 'info';
  title: string;
  children?: ReactNode;
  role?: 'status' | 'alert';
}

export function Notice({ tone = 'info', title, children, role = 'status' }: NoticeProps) {
  return (
    <div className={`ds-notice ds-notice--${tone}`} role={role}>
      <div className="ds-notice__title">{title}</div>
      {children && <div className="ds-notice__body">{children}</div>}
    </div>
  );
}

export interface StatCellProps {
  label: string;
  value: string;
  meta?: string;
  tone?: BadgeTone;
}

export function StatCell({ label, value, meta, tone = 'neutral' }: StatCellProps) {
  return (
    <div className="ds-stat">
      <div className="ds-stat__label">{label}</div>
      <div className={`ds-stat__value tabular-nums ds-stat__value--${tone}`}>{value}</div>
      {meta && <div className="ds-stat__meta">{meta}</div>}
    </div>
  );
}
