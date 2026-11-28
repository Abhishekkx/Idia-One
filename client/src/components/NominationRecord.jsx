import { StatusBadge } from './ui/Feedback.jsx';
import { ageLabel } from '../lib/constants.js';
import { formatDate } from '../lib/format.js';

export function NominationRecord({ nomination, as: Tag = 'li', card = false }) {
  const { nominationId, award, nominee, createdAt, status, nominationType, remarks } = nomination;
  const who = nominationType === 'self' ? 'Self nomination' : 'Nominated by you';

  return (
    <Tag className={`record ${card ? 'record--card' : ''}`} aria-label={`Nomination ${nominationId}`}>
      <span className="record__id">{nominationId}</span>
      <div className="record__main">
        <p className="record__award">{award?.title}</p>
        <p className="record__who">
          {nominee?.name}, {nominee?.ageGroup && ageLabel(nominee.ageGroup)}. {who}.
        </p>
      </div>
      <span className="record__date">{formatDate(createdAt)}</span>
      <span className="record__status">
        <StatusBadge status={status} />
      </span>
      {remarks && status !== 'pending' && <p className="record__remarks">{remarks}</p>}
    </Tag>
  );
}
