import { AlertTriangle } from 'lucide-react';
import { STATUS_LABEL } from '../../lib/constants.js';

export function Spinner({ label = 'Loading' }) {
  return (
    <div className="loader" role="status">
      <span className="spinner" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="empty">
      <h3 className="empty__title">{title}</h3>
      {children && <p className="empty__text">{children}</p>}
      {action}
    </div>
  );
}

export function ErrorNotice({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="notice notice--error" role="alert">
      <AlertTriangle size={18} />
      <span>{error.message}</span>
      {onRetry && (
        <button type="button" className="link-button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function StatusBadge({ status }) {
  return <span className={`status status--${status}`}>{STATUS_LABEL[status] ?? status}</span>;
}
