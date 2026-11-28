import { useEffect, useEffectEvent, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { awardsApi } from '../api/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { awardState, useQuota } from '../hooks/useQuota.js';
import { AwardCard } from '../components/AwardCard.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { EmptyState, ErrorNotice, Spinner } from '../components/ui/Feedback.jsx';
import { AGE_GROUPS, TRACKS, ageLabel } from '../lib/constants.js';

export default function AwardsPage() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') || '');
  const debounced = useDebounce(search);
  const quota = useQuota();

  const track = params.get('track') || '';
  const ageGroup = params.get('ageGroup') || '';
  const page = Number(params.get('page')) || 1;

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next, { replace: true });
  };

  const syncSearch = useEffectEvent((value) => {
    if ((params.get('q') || '') !== value) setFilter('q', value);
  });

  useEffect(() => {
    syncSearch(debounced);
  }, [debounced]);

  const q = params.get('q') || '';
  const { data, meta, loading, error, reload } = useAsync(
    () => awardsApi.list({ q, track, ageGroup, page, limit: 9 }),
    [q, track, ageGroup, page],
  );

  const hasFilters = q || track || ageGroup;

  return (
    <section className="container page">
      <header className="page__header">
        <h1 className="page__title">Award categories</h1>
        <p className="page__lead">
          {quota
            ? `You have ${quota.remaining} of ${quota.limit} nominations left.`
            : 'Each account can nominate in up to two categories.'}
        </p>
      </header>

      <div className="filters">
        <label className="search">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Search awards</span>
          <input
            type="search"
            className="search__input"
            placeholder="Search by title, description or eligibility"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <select className="input select filters__select" value={ageGroup} onChange={(e) => setFilter('ageGroup', e.target.value)} aria-label="Age group">
          <option value="">All age groups</option>
          {AGE_GROUPS.map((group) => (
            <option key={group} value={group}>
              {ageLabel(group)}
            </option>
          ))}
        </select>
      </div>

      <div className="track-tabs" role="group" aria-label="Filter by track">
        <button type="button" className={`track-tab ${!track ? 'is-active' : ''}`} onClick={() => setFilter('track', '')}>
          All tracks
        </button>
        {TRACKS.map((t) => (
          <button key={t} type="button" className={`track-tab ${track === t ? 'is-active' : ''}`} onClick={() => setFilter('track', t)}>
            {t}
          </button>
        ))}
      </div>

      <ErrorNotice error={error} onRetry={reload} />

      {loading && !data ? (
        <Spinner label="Loading awards" />
      ) : data?.length ? (
        <div className={`award-grid ${loading ? 'is-loading' : ''}`}>
          {data.map((award) => (
            <AwardCard key={award._id} award={award} state={awardState(quota, award._id)} />
          ))}
        </div>
      ) : (
        !error && (
          <EmptyState
            title="No categories match"
            action={
              hasFilters && (
                <button
                  type="button"
                  className="link-button"
                  onClick={() => {
                    setSearch('');
                    setParams({}, { replace: true });
                  }}
                >
                  Clear filters
                </button>
              )
            }
          >
            Try a different search term, track or age group.
          </EmptyState>
        )
      )}

      <Pagination meta={meta} onChange={(p) => setFilter('page', String(p))} />
    </section>
  );
}
