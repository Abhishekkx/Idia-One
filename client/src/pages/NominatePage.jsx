import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { awardsApi, nominationsApi } from '../api/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { useQuota } from '../hooks/useQuota.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { NominationForm } from '../components/NominationForm.jsx';
import { NominationRecord } from '../components/NominationRecord.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorNotice, Spinner } from '../components/ui/Feedback.jsx';

export default function NominatePage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const quota = useQuota();
  const [submitted, setSubmitted] = useState(null);
  const { data: awards, loading, error, reload } = useAsync(() => awardsApi.list({ limit: 100 }), []);

  if (submitted) {
    return (
      <section className="wrap page page--narrow success">
        <div className="page__header">
          <h1 className="page__title">Nomination {submitted.nominationId} received</h1>
          <p className="page__lead">Keep this ID for any question you send us. Its status changes here once the jury has reviewed it.</p>
        </div>
        <NominationRecord nomination={submitted} as="div" card />
        <div className="success__actions">
          <Button to="/dashboard">See my nominations</Button>
          {submitted.remaining > 0 && (
            <Button to="/awards" variant="ghost">
              Nominate in another category
            </Button>
          )}
        </div>
      </section>
    );
  }

  if (loading || !quota) return <Spinner label="Preparing the form" />;
  if (error) return <div className="wrap page"><ErrorNotice error={error} onRetry={reload} /></div>;

  if (quota.remaining === 0) {
    return (
      <section className="wrap page page--narrow">
        <EmptyState
          title="You have used both nominations"
          action={<Button to="/dashboard">See my nominations</Button>}
        >
          Each account can nominate in up to {quota.limit} categories. You can follow the status of your existing
          nominations from your dashboard.
        </EmptyState>
      </section>
    );
  }

  const initial = awards.find((a) => a.slug === slug);

  const submit = async (payload) => {
    const res = await nominationsApi.create(payload);
    toast.success(`Nomination ${res.data.nominationId} submitted`);
    setSubmitted({ ...res.data, remaining: quota.remaining - 1 });
    window.scrollTo({ top: 0 });
  };

  return (
    <section className="wrap page page--narrow">
      <header className="page__header">
        <Link to="/awards" className="text-link">
          Back to categories
        </Link>
        <h1 className="page__title">{initial ? initial.title : 'Submit a nomination'}</h1>
        <p className="page__lead">
          {quota.used === 0
            ? 'This will be your first of two nominations.'
            : 'This will be your second and final nomination.'}
        </p>
      </header>
      <NominationForm
        key={initial?._id || 'blank'}
        awards={awards}
        user={user}
        takenAwardIds={quota.awardIds}
        initialAwardId={initial && !quota.awardIds.includes(initial._id) ? initial._id : ''}
        onSubmit={submit}
      />
    </section>
  );
}
