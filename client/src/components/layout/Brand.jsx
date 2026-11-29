import { Link } from 'react-router-dom';

export function Brand({ to = '/', light }) {
  return (
    <Link to={to} className={`brand ${light ? 'brand--light' : ''}`} aria-label="OCAI Awards 2026, home">
      <svg className="brand__mark" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M10 5h12v6a6 6 0 0 1-12 0z" />
        <path d="M14 18h4v5h4v4H10v-4h4z" />
      </svg>
      <span className="brand__name">OCAI</span>
      <span className="brand__rest">Awards 2026</span>
    </Link>
  );
}
