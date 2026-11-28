import { STATUS_LABEL, ageLabel } from '../lib/constants.js';
import { formatDate, trackSlug } from '../lib/format.js';

export function Ticket({ nomination, animate = false, compact = false }) {
  const { nominationId, award, nominee, createdAt, status, nominationType, remarks } = nomination;

  return (
    <article
      className={`ticket ticket--${trackSlug(award?.track)} ${animate ? 'ticket--enter' : ''} ${compact ? 'ticket--compact' : ''}`}
      aria-label={`Nomination ${nominationId}`}
    >
      <div className="ticket__main">
        <p className="ticket__track">{award?.track || 'OCAI Awards 2026'}</p>
        <h3 className="ticket__award">{award?.title}</h3>
        <dl className="ticket__facts">
          <div>
            <dt>Nominee</dt>
            <dd>{nominee?.name}</dd>
          </div>
          <div>
            <dt>Age group</dt>
            <dd>{nominee?.ageGroup && ageLabel(nominee.ageGroup)}</dd>
          </div>
          <div>
            <dt>Submitted</dt>
            <dd>{formatDate(createdAt)}</dd>
          </div>
          {!compact && (
            <div>
              <dt>Nominated by</dt>
              <dd>{nominationType === 'self' ? 'Self' : 'Someone else'}</dd>
            </div>
          )}
        </dl>
        {!compact && remarks && status !== 'pending' && <p className="ticket__remarks">{remarks}</p>}
      </div>
      <div className="ticket__stub">
        <span className="ticket__stub-label">Nomination</span>
        <span className="ticket__id">{nominationId}</span>
        <span className={`stamp stamp--${status}`}>{STATUS_LABEL[status]}</span>
      </div>
    </article>
  );
}
