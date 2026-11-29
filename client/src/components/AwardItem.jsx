import { ArrowRight, Check } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { TrackIcon } from './TrackIcon.jsx';
import { ageLabel } from '../lib/constants.js';

export function AwardItem({ award, state = 'open', index = 0 }) {
  return (
    <li className="award-card" data-reveal style={{ '--i': index % 3 }}>
      <div className="award-card__top">
        <TrackIcon track={award.track} />
        <span className="award-card__track">{award.track}</span>
      </div>
      <h2 className="award-card__title">{award.title}</h2>
      <p className="award-card__desc">{award.description}</p>

      <div className="award-card__rules">
        <p className="award-card__label">Who can enter</p>
        <ul>
          {award.eligibility.map((rule) => (
            <li key={rule}>
              <Check size={15} aria-hidden="true" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </div>

      <ul className="chips" aria-label="Eligible age groups">
        {award.ageGroups.map((group) => (
          <li key={group} className="chip">
            {ageLabel(group)}
          </li>
        ))}
      </ul>

      <div className="award-card__action">
        {state === 'nominated' ? (
          <span className="award-card__state award-card__state--done">
            <Check size={16} aria-hidden="true" /> You nominated here
          </span>
        ) : state === 'limit' ? (
          <span className="award-card__state">Both of your nominations are used</span>
        ) : (
          <Button to={`/nominate/${award.slug}`} variant="primary" className="btn--block">
            Nominate in this category <ArrowRight size={16} aria-hidden="true" />
          </Button>
        )}
      </div>
    </li>
  );
}
