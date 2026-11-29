import { useState } from 'react';
import { nominationsApi } from '../api/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../context/AuthContext.jsx';
import { NominationRecord } from '../components/NominationRecord.jsx';
import { PageHero } from '../components/PageHero.jsx';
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
    <>
      <PageHero
        eyebrow="Your dashboard"
        title={`${firstName}’s nominations`}
        aside={
          quota && (
            <div className="quota">
              <div className="quota__slots" aria-hidden="true">
                {Array.from({ length: quota.limit }, (_, i) => (
                  <span key={i} className={`quota__slot ${i < quota.used ? 'is-used' : ''}`} />
                ))}
              </div>
              <p className="quota__text">
                <strong>
                  {quota.used} of {quota.limit}
                </strong>{' '}
                categories used
              </p>
              {quota.remaining > 0 && (
                <Button to="/awards" size="sm" variant="gold">
                  Start a nomination
                </Button>
              )}
            </div>
          )
        }
      >
        <p>The jury’s decision and remark appear here as soon as a nomination is reviewed.</p>
      </PageHero>

    <section className="wrap page page--flush">
      <div className="panel panel--list">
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
      </div>

      <Pagination meta={meta} onChange={setPage} />
    </section>
    </>
  );
}
