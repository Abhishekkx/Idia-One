import { Link } from 'react-router-dom';
import { adminApi } from '../../api/index.js';
import { useAsync } from '../../hooks/useAsync.js';
import { ErrorNotice, Spinner, StatusBadge } from '../../components/ui/Feedback.jsx';
import { ageLabel } from '../../lib/constants.js';
import { formatDate } from '../../lib/format.js';

const statCards = [
  { key: 'totalUsers', label: 'Registered users' },
  { key: 'totalNominations', label: 'Total nominations' },
  { key: 'pending', label: 'Pending review', tone: 'pending', to: '/admin/nominations?status=pending' },
  { key: 'accepted', label: 'Accepted', tone: 'accepted', to: '/admin/nominations?status=accepted' },
  { key: 'rejected', label: 'Rejected', tone: 'rejected', to: '/admin/nominations?status=rejected' },
];

function BarList({ rows, labelKey, format = (v) => v }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  if (!rows.length) return <p className="muted">No nominations yet.</p>;
  return (
    <ul className="bar-list">
      {rows.map((row) => (
        <li key={row[labelKey]} className="bar-list__row">
          <span className="bar-list__label">{format(row[labelKey])}</span>
          <span className="bar-list__track">
            <span className="bar-list__fill" style={{ width: `${(row.count / max) * 100}%` }} />
          </span>
          <span className="bar-list__value">{row.count}</span>
        </li>
      ))}
    </ul>
  );
}

export default function AdminOverview() {
  const { data, loading, error, reload } = useAsync(() => adminApi.dashboard(), []);

  if (loading && !data) return <Spinner label="Loading dashboard" />;
  if (error) return <ErrorNotice error={error} onRetry={reload} />;

  const { stats, byAward, byAgeGroup, recent } = data;
  const reviewed = stats.accepted + stats.rejected;
  const progress = stats.totalNominations ? Math.round((reviewed / stats.totalNominations) * 100) : 0;

  return (
    <div className="admin-page">
      <header className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Overview</h1>
          <p className="muted">
            {progress}% of nominations reviewed across {stats.activeAwards} active categories.
          </p>
        </div>
      </header>

      <div className="stat-grid">
        {statCards.map(({ key, label, tone, to }) => {
          const body = (
            <>
              <span className="stat__value">{stats[key]}</span>
              <span className="stat__label">{label}</span>
            </>
          );
          return to ? (
            <Link key={key} to={to} className={`stat stat--${tone}`}>
              {body}
            </Link>
          ) : (
            <div key={key} className="stat">
              {body}
            </div>
          );
        })}
      </div>

      <div className="panel-grid">
        <section className="panel">
          <h2 className="panel__title">Nominations by category</h2>
          <BarList rows={byAward} labelKey="title" />
        </section>
        <section className="panel">
          <h2 className="panel__title">Nominees by age group</h2>
          <BarList rows={byAgeGroup} labelKey="ageGroup" format={ageLabel} />
        </section>
      </div>

      <section className="panel">
        <div className="panel__head">
          <h2 className="panel__title">Latest submissions</h2>
          <Link to="/admin/nominations" className="text-link">
            Review all
          </Link>
        </div>
        <ul className="recent">
          {recent.map((n) => (
            <li key={n._id} className="recent__row">
              <span className="mono-id">{n.nominationId}</span>
              <span className="recent__name">{n.nominee.name}</span>
              <span className="recent__award">{n.award?.title}</span>
              <span className="recent__date">{formatDate(n.createdAt)}</span>
              <StatusBadge status={n.status} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
