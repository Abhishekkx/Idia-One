import { useState } from 'react';
import { nominationsApi } from '../api/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../context/AuthContext.jsx';
import { NominationRecord } from '../components/NominationRecord.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { EmptyState, ErrorNotice, Spinner } from '../components/ui/Feedback.jsx';
import { STATUSES, STATUS_LABEL } from '../lib/constants.js';

export default function DashboardPage() {
  const { user } = useAuth();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useAsync(
    () => nominationsApi.mine({ status, page, limit: 8 }),
    [status, page],
  );

  const quota = meta?.quota;
  const firstName = user?.name?.split(' ')[0];

  return (
    <section className="wrap page">
      <header className="dash-head">
        <div className="page__header dash-head__title">
          <h1 className="page__title">{firstName}’s nominations</h1>
          <p className="page__lead">The jury’s decision and remark appear here as soon as a nomination is reviewed.</p>
        </div>
        {quota && (
          <div className="quota">
            <span className="quota__count">
              {quota.used} of {quota.limit}
            </span>
            <span className="quota__text">
              categories used
              <br />
              {quota.remaining > 0 ? `${quota.remaining} left` : 'none left'}
            </span>
            {quota.remaining > 0 && (
              <Button to="/awards" size="sm">
                Start a nomination
              </Button>
            )}
          </div>
        )}
      </header>

      <div className="tabs" role="group" aria-label="Filter by status">
        {['', ...STATUSES].map((s) => (
          <button
            key={s || 'all'}
            type="button"
            className={`tab ${status === s ? 'is-active' : ''}`}
            aria-pressed={status === s}
            onClick={() => {
              setStatus(s);
              setPage(1);
            }}
          >
            {s ? STATUS_LABEL[s] : 'All'}
          </button>
        ))}
      </div>

      <ErrorNotice error={error} onRetry={reload} />

      {loading && !data ? (
        <Spinner label="Loading your nominations" />
      ) : data?.length ? (
        <ul className={`records ${loading ? 'is-loading' : ''}`}>
          {data.map((nomination) => (
            <NominationRecord key={nomination._id} nomination={nomination} />
          ))}
        </ul>
      ) : (
        !error && (
          <EmptyState
            title={status ? `Nothing ${STATUS_LABEL[status].toLowerCase()} yet` : 'You have not nominated anyone yet'}
            action={!status && <Button to="/awards">Choose a category</Button>}
          >
            {status
              ? 'Nominations move here when the jury changes their status.'
              : 'Pick a category, check its eligibility rules, and send your first nomination.'}
          </EmptyState>
        )
      )}

      <Pagination meta={meta} onChange={setPage} />
    </section>
  );
}
