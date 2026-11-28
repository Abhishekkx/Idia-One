import { useEffect, useEffectEvent, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { adminApi } from '../../api/index.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { EmptyState, ErrorNotice, Spinner, StatusBadge } from '../../components/ui/Feedback.jsx';
import { AGE_GROUPS, STATUSES, STATUS_LABEL, ageLabel } from '../../lib/constants.js';
import { formatDate } from '../../lib/format.js';
import { NominationDetail } from './NominationDetail.jsx';

export default function AdminNominations() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') || '');
  const debounced = useDebounce(search);
  const [openId, setOpenId] = useState(null);

  const filters = {
    q: params.get('q') || '',
    status: params.get('status') || '',
    award: params.get('award') || '',
    ageGroup: params.get('ageGroup') || '',
    sort: params.get('sort') || 'newest',
    page: Number(params.get('page')) || 1,
  };

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next, { replace: true });
  };

  const syncSearch = useEffectEvent((value) => {
    if (filters.q !== value) setFilter('q', value);
  });

  useEffect(() => {
    syncSearch(debounced);
  }, [debounced]);

  const { data: awards } = useAsync(() => adminApi.awards({ limit: 100 }), []);
  const { data, meta, loading, error, reload } = useAsync(
    () => adminApi.nominations({ ...filters, limit: 10 }),
    [filters.q, filters.status, filters.award, filters.ageGroup, filters.sort, filters.page],
  );

  return (
    <div className="admin-page">
      <header className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Nominations</h1>
          <p className="muted">{meta ? `${meta.total} matching nominations` : 'Loading'}</p>
        </div>
      </header>

      <div className="filters filters--admin">
        <label className="search">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Search nominations</span>
          <input
            type="search"
            className="search__input"
            placeholder="Search by ID, name, email or mobile"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <select className="input select" value={filters.status} onChange={(e) => setFilter('status', e.target.value)} aria-label="Status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        <select className="input select" value={filters.award} onChange={(e) => setFilter('award', e.target.value)} aria-label="Award">
          <option value="">All categories</option>
          {(awards || []).map((a) => (
            <option key={a._id} value={a._id}>
              {a.title}
            </option>
          ))}
        </select>
        <select className="input select" value={filters.ageGroup} onChange={(e) => setFilter('ageGroup', e.target.value)} aria-label="Age group">
          <option value="">All ages</option>
          {AGE_GROUPS.map((g) => (
            <option key={g} value={g}>
              {ageLabel(g)}
            </option>
          ))}
        </select>
        <select className="input select" value={filters.sort} onChange={(e) => setFilter('sort', e.target.value)} aria-label="Sort">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      <ErrorNotice error={error} onRetry={reload} />

      {loading && !data ? (
        <Spinner label="Loading nominations" />
      ) : data?.length ? (
        <div className={`table-wrap ${loading ? 'is-loading' : ''}`}>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Nominee</th>
                <th scope="col">Category</th>
                <th scope="col">Age group</th>
                <th scope="col">Submitted</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.map((n) => (
                <tr key={n._id}>
                  <td>
                    <button type="button" className="row-link mono-id" onClick={() => setOpenId(n._id)}>
                      {n.nominationId}
                    </button>
                  </td>
                  <td>
                    <span className="cell-strong">{n.nominee.name}</span>
                    <span className="cell-sub">{n.nominee.email}</span>
                  </td>
                  <td>{n.award?.title}</td>
                  <td>{ageLabel(n.nominee.ageGroup)}</td>
                  <td>{formatDate(n.createdAt)}</td>
                  <td>
                    <StatusBadge status={n.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !error && <EmptyState title="No nominations match these filters">Clear a filter or try another search.</EmptyState>
      )}

      <Pagination meta={meta} onChange={(p) => setFilter('page', String(p))} />

      {openId && <NominationDetail id={openId} onClose={() => setOpenId(null)} onUpdated={reload} />}
    </div>
  );
}
