import { useState } from 'react';
import { Check, ExternalLink, X } from 'lucide-react';
import { adminApi } from '../../api/index.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Drawer } from '../../components/ui/Drawer.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ErrorNotice, Spinner, StatusBadge } from '../../components/ui/Feedback.jsx';
import { TextAreaField } from '../../components/ui/Field.jsx';
import { ageLabel } from '../../lib/constants.js';
import { formatDateTime } from '../../lib/format.js';

function Detail({ label, children }) {
  return (
    <div className="detail">
      <dt>{label}</dt>
      <dd>{children || '-'}</dd>
    </div>
  );
}

function Review({ nomination, onUpdated }) {
  const toast = useToast();
  const [remarks, setRemarks] = useState(nomination.remarks || '');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState(null);

  const decide = async (status) => {
    setBusy(status);
    setError(null);
    try {
      const res = await adminApi.updateStatus(nomination._id, { status, remarks: remarks.trim() || undefined });
      toast.success(`${nomination.nominationId} marked ${status}`);
      onUpdated(res.data);
    } catch (err) {
      setError(err);
    } finally {
      setBusy('');
    }
  };

  return (
    <section className="review">
      <h3 className="review__title">Decision</h3>
      <ErrorNotice error={error} />
      <TextAreaField
        label="Admin remarks"
        rows={3}
        maxLength={500}
        hint="Shared with the nominator. Required when rejecting."
        value={remarks}
        onChange={(e) => setRemarks(e.target.value)}
      />
      <div className="review__actions">
        <Button variant="success" onClick={() => decide('accepted')} loading={busy === 'accepted'} disabled={Boolean(busy)}>
          <Check size={16} /> Accept
        </Button>
        <Button variant="danger" onClick={() => decide('rejected')} loading={busy === 'rejected'} disabled={Boolean(busy)}>
          <X size={16} /> Reject
        </Button>
        {nomination.status !== 'pending' && (
          <Button variant="ghost" onClick={() => decide('pending')} loading={busy === 'pending'} disabled={Boolean(busy)}>
            Move back to pending
          </Button>
        )}
      </div>
    </section>
  );
}

export function NominationDetail({ id, onClose, onUpdated }) {
  const { data: n, loading, error, reload } = useAsync(() => adminApi.nomination(id), [id]);

  return (
    <Drawer open title={n ? n.nominationId : 'Nomination'} onClose={onClose} wide>
      {loading && !n ? (
        <Spinner />
      ) : error ? (
        <ErrorNotice error={error} onRetry={reload} />
      ) : (
        <>
          <div className="detail-head">
            <div>
              <p className="muted">{n.award?.track}</p>
              <h3 className="detail-head__title">{n.award?.title}</h3>
            </div>
            <StatusBadge status={n.status} />
          </div>

          <dl className="detail-grid">
            <Detail label="Nominee">{n.nominee.name}</Detail>
            <Detail label="Age group">{ageLabel(n.nominee.ageGroup)}</Detail>
            <Detail label="Email">
              <a href={`mailto:${n.nominee.email}`}>{n.nominee.email}</a>
            </Detail>
            <Detail label="Mobile">{n.nominee.mobile}</Detail>
            <Detail label="Profile">
              <a href={n.nominee.socialUrl} target="_blank" rel="noreferrer noopener" className="ext-link">
                Open link <ExternalLink size={14} />
              </a>
            </Detail>
            <Detail label="Nomination type">{n.nominationType === 'self' ? 'Self nomination' : 'Nominated by someone else'}</Detail>
            <Detail label="Submitted by">
              {n.user?.name} ({n.user?.email})
            </Detail>
            <Detail label="Submitted on">{formatDateTime(n.createdAt)}</Detail>
          </dl>

          <h4 className="detail-subtitle">Introduction</h4>
          <p className="detail-bio">{n.nominee.bio}</p>

          {n.guardian && (
            <>
              <h4 className="detail-subtitle">Parent or guardian</h4>
              <dl className="detail-grid">
                <Detail label="Name">{n.guardian.name}</Detail>
                <Detail label="Relationship">{n.guardian.relation}</Detail>
                <Detail label="Mobile">{n.guardian.mobile}</Detail>
                <Detail label="Email">{n.guardian.email}</Detail>
              </dl>
            </>
          )}

          {n.reviewedAt && (
            <p className="muted detail-reviewed">
              Last reviewed by {n.reviewedBy?.name || 'an admin'} on {formatDateTime(n.reviewedAt)}
            </p>
          )}

          <Review
            key={n.status + (n.remarks || '')}
            nomination={n}
            onUpdated={() => {
              reload();
              onUpdated();
            }}
          />
        </>
      )}
    </Drawer>
  );
}
