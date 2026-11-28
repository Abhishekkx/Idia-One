import { Link } from 'react-router-dom';

export function Brand({ to = '/', light }) {
  return (
    <Link to={to} className={`brand ${light ? 'brand--light' : ''}`} aria-label="OCAI Awards 2026 home">
      <svg className="brand__mark" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="14" />
        <circle cx="32" cy="27" r="11" />
        <path d="M24 36 20 52l12-6 12 6-4-16" />
      </svg>
      <span className="brand__text">
        OCAI Awards <span className="brand__year">2026</span>
      </span>
    </Link>
  );
}
