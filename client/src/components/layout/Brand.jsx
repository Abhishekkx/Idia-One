import { Link } from 'react-router-dom';

export function Brand({ to = '/', light }) {
  return (
    <Link to={to} className={`brand ${light ? 'brand--light' : ''}`} aria-label="OCAI Awards 2026, home">
      <span className="brand__name">OCAI</span>
      <span className="brand__rest">Awards 2026</span>
    </Link>
  );
}
