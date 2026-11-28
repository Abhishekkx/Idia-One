import { Check } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { ageLabel } from '../lib/constants.js';
import { trackSlug } from '../lib/format.js';

export function AwardCard({ award, state = 'open' }) {
  return (
    <article className={`award-card award-card--${trackSlug(award.track)}`}>
      <p className="award-card__track">{award.track}</p>
      <h3 className="award-card__title">{award.title}</h3>
      <p className="award-card__desc">{award.description}</p>

      <details className="award-card__rules">
        <summary>Eligibility criteria ({award.eligibility.length})</summary>
        <ul>
          {award.eligibility.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </details>

      <ul className="chips" aria-label="Eligible age groups">
        {award.ageGroups.map((group) => (
          <li key={group} className="chip">
            {ageLabel(group)}
          </li>
        ))}
      </ul>

      <div className="award-card__action">
        {state === 'nominated' ? (
          <span className="award-card__done">
            <Check size={16} /> You have nominated here
          </span>
        ) : state === 'limit' ? (
          <span className="award-card__muted">You have used both nominations</span>
        ) : (
          <Button to={`/nominate/${award.slug}`} variant="secondary" size="sm">
            Nominate now
          </Button>
        )}
      </div>
    </article>
  );
}
