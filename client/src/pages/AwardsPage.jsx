import { useEffect, useEffectEvent, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { awardsApi } from '../api/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { awardState, useQuota } from '../hooks/useQuota.js';
import { AwardItem } from '../components/AwardItem.jsx';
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
    () => awardsApi.list({ q, track, ageGroup, page, limit: 8 }),
    [q, track, ageGroup, page],
  );

  const hasFilters = q || track || ageGroup;

  return (
    <section className="wrap page">
      <header className="page__header">
        <h1 className="page__title">Award categories</h1>
        <p className="page__lead">
          {quota
            ? `You have ${quota.remaining} of ${quota.limit} nominations left. Each category below lists who can enter.`
            : 'Each account can nominate in two categories. Each category below lists who can enter.'}
        </p>
      </header>

      <div className="filters">
        <label className="search">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Search categories</span>
          <input
            type="search"
            className="search__input"
            placeholder="Search by name or eligibility"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <select className="input select" value={ageGroup} onChange={(e) => setFilter('ageGroup', e.target.value)} aria-label="Nominee age group">
          <option value="">Any age group</option>
          {AGE_GROUPS.map((group) => (
            <option key={group} value={group}>
              {ageLabel(group)}
            </option>
          ))}
        </select>
      </div>

      <div className="tabs" role="group" aria-label="Filter by track">
        <button type="button" className={`tab ${!track ? 'is-active' : ''}`} aria-pressed={!track} onClick={() => setFilter('track', '')}>
          All tracks
        </button>
        {TRACKS.map((t) => (
          <button
            key={t}
            type="button"
            className={`tab ${track === t ? 'is-active' : ''}`}
            aria-pressed={track === t}
            onClick={() => setFilter('track', t)}
          >
            {t}
          </button>
        ))}
      </div>

      <ErrorNotice error={error} onRetry={reload} />

      {loading && !data ? (
        <Spinner label="Loading categories" />
      ) : data?.length ? (
        <ul className={`awards-list ${loading ? 'is-loading' : ''}`}>
          {data.map((award) => (
            <AwardItem key={award._id} award={award} state={awardState(quota, award._id)} />
          ))}
        </ul>
      ) : (
        !error && (
          <EmptyState
            title="No category matches these filters"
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
                  Clear the filters
                </button>
              )
            }
          >
            Try another word, track or age group.
          </EmptyState>
        )
      )}

      <Pagination meta={meta} onChange={(p) => setFilter('page', String(p))} />
    </section>
  );
}
