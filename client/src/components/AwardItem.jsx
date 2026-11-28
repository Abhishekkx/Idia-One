import { Check } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { ageRange } from '../lib/constants.js';

export function AwardItem({ award, state = 'open' }) {
  return (
    <li className="award">
      <div>
        <p className="award__track">{award.track}</p>
        <h2 className="award__title">{award.title}</h2>
        <p className="award__desc">{award.description}</p>
      </div>
      <div>
        <p className="award__label">Eligibility</p>
        <ul className="award__rules">
          {award.eligibility.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </div>
      <div className="award__side">
        <p className="award__ages">{ageRange(award.ageGroups)}</p>
        {state === 'nominated' ? (
          <span className="award__state award__state--done">
            <Check size={16} aria-hidden="true" /> You nominated here
          </span>
        ) : state === 'limit' ? (
          <span className="award__state">Both of your nominations are used</span>
        ) : (
          <Button to={`/nominate/${award.slug}`} variant="secondary" size="sm">
            Nominate in this category
          </Button>
        )}
      </div>
    </li>
  );
}
