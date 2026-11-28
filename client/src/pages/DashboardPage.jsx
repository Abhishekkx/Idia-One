import { useState } from 'react';
import { nominationsApi } from '../api/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Ticket } from '../components/Ticket.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { EmptyState, ErrorNotice, Spinner } from '../components/ui/Feedback.jsx';
import { STATUSES, STATUS_LABEL } from '../lib/constants.js';

export default function DashboardPage() {
  const { user } = useAuth();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useAsync(
    () => nominationsApi.mine({ status, page, limit: 6 }),
    [status, page],
  );

  const quota = meta?.quota;
  const firstName = user?.name?.split(' ')[0];

  return (
    <section className="container page">
      <header className="dash-head">
        <div>
          <h1 className="page__title">Hello, {firstName}</h1>
          <p className="page__lead">Here is where each of your nominations stands.</p>
        </div>
        {quota && (
          <div className="quota" aria-label={`${quota.used} of ${quota.limit} nominations used`}>
            <div className="quota__slots">
              {Array.from({ length: quota.limit }, (_, i) => (
                <span key={i} className={`quota__slot ${i < quota.used ? 'is-used' : ''}`} />
              ))}
            </div>
            <p className="quota__text">
              {quota.remaining > 0
                ? `${quota.remaining} nomination${quota.remaining > 1 ? 's' : ''} left`
                : 'Both nominations used'}
            </p>
            {quota.remaining > 0 && (
              <Button to="/awards" size="sm">
                Nominate
              </Button>
            )}
          </div>
        )}
      </header>

      <div className="track-tabs" role="group" aria-label="Filter by status">
        {['', ...STATUSES].map((s) => (
          <button
            key={s || 'all'}
            type="button"
            className={`track-tab ${status === s ? 'is-active' : ''}`}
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
        <div className="ticket-list">
          {data.map((nomination) => (
            <Ticket key={nomination._id} nomination={nomination} />
          ))}
        </div>
      ) : (
        !error && (
          <EmptyState
            title={status ? `No nominations ${STATUS_LABEL[status].toLowerCase()}` : 'No nominations yet'}
            action={!status && <Button to="/awards">Browse categories</Button>}
          >
            {status
              ? 'Nominations with this status will show up here.'
              : 'Pick a category and put someone remarkable forward. You can nominate in up to two.'}
          </EmptyState>
        )
      )}

      <Pagination meta={meta} onChange={setPage} />
    </section>
  );
}
