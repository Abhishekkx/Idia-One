import { useState } from 'react';
import { Search } from 'lucide-react';
import { adminApi } from '../../api/index.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { Drawer } from '../../components/ui/Drawer.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { EmptyState, ErrorNotice, Spinner, StatusBadge } from '../../components/ui/Feedback.jsx';
import { formatDate, formatDateTime, initials } from '../../lib/format.js';

function UserDetail({ id, onClose }) {
  const { data, loading, error, reload } = useAsync(() => adminApi.user(id), [id]);

  return (
    <Drawer open title={data?.user.name || 'User'} onClose={onClose}>
      {loading && !data ? (
        <Spinner />
      ) : error ? (
        <ErrorNotice error={error} onRetry={reload} />
      ) : (
        <>
          <div className="profile">
            <span className="avatar avatar--lg">{initials(data.user.name)}</span>
            <div>
              <p className="cell-strong">{data.user.name}</p>
              <p className="muted">{data.user.email}</p>
            </div>
          </div>
          <dl className="detail-grid">
            <div className="detail">
              <dt>Mobile</dt>
              <dd>{data.user.phone || '-'}</dd>
            </div>
            <div className="detail">
              <dt>Role</dt>
              <dd className="capitalize">{data.user.role}</dd>
            </div>
            <div className="detail">
              <dt>Joined</dt>
              <dd>{formatDate(data.user.createdAt)}</dd>
            </div>
            <div className="detail">
              <dt>Last sign in</dt>
              <dd>{formatDateTime(data.user.lastLoginAt) || '-'}</dd>
            </div>
          </dl>

          <h4 className="detail-subtitle">Nominations ({data.nominations.length})</h4>
          {data.nominations.length ? (
            <ul className="mini-list">
              {data.nominations.map((n) => (
                <li key={n._id} className="mini-list__row">
                  <div>
                    <span className="mono-id">{n.nominationId}</span>
                    <p className="cell-strong">{n.nominee.name}</p>
                    <p className="cell-sub">
                      {n.award?.title}, {formatDate(n.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={n.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">This user has not submitted any nominations.</p>
          )}
        </>
      )}
    </Drawer>
  );
}

export default function AdminUsers() {
  const [search, setSearch] = useState('');
  const q = useDebounce(search);
  const [role, setRole] = useState('user');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);

  const { data, meta, loading, error, reload } = useAsync(() => adminApi.users({ q, role, page, limit: 10 }), [q, role, page]);

  return (
    <div className="admin-page">
      <header className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Users</h1>
          <p className="muted">{meta ? `${meta.total} accounts` : 'Loading'}</p>
        </div>
      </header>

      <div className="filters filters--admin">
        <label className="search">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Search users</span>
          <input
            type="search"
            className="search__input"
            placeholder="Search by name, email or mobile"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </label>
        <select
          className="input select"
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          aria-label="Role"
        >
          <option value="user">Nominators</option>
          <option value="admin">Admins</option>
          <option value="">Everyone</option>
        </select>
      </div>

      <ErrorNotice error={error} onRetry={reload} />

      {loading && !data ? (
        <Spinner label="Loading users" />
      ) : data?.length ? (
        <div className={`table-wrap ${loading ? 'is-loading' : ''}`}>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Mobile</th>
                <th scope="col">Nominations</th>
                <th scope="col">Joined</th>
              </tr>
            </thead>
            <tbody>
              {data.map((u) => (
                <tr key={u._id}>
                  <td>
                    <button type="button" className="row-link user-cell" onClick={() => setOpenId(u._id)}>
                      <span className="avatar">{initials(u.name)}</span>
                      <span>
                        <span className="cell-strong">{u.name}</span>
                        <span className="cell-sub">{u.email}</span>
                      </span>
                    </button>
                  </td>
                  <td>{u.phone || '-'}</td>
                  <td>{u.nominationCount} of 2</td>
                  <td>{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !error && <EmptyState title="No users found">Try another name or email.</EmptyState>
      )}

      <Pagination meta={meta} onChange={setPage} />

      {openId && <UserDetail id={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
}
