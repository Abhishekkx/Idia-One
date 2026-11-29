import { CalendarClock, ListChecks, Trophy } from 'lucide-react';
import { Photo } from '../../components/Photo.jsx';
import { PHOTOS } from '../../lib/photos.js';

export function AuthShell({ title, intro, children }) {
  return (
    <section className="auth">
      <div className="auth__panel">
        <div className="auth__form">
          <h1 className="auth__title enter">{title}</h1>
          <p className="auth__intro enter">{intro}</p>
          <div className="enter">{children}</div>
        </div>
      </div>
      <aside className="auth__aside">
        <Photo photo={PHOTOS.seats} sizes="50vw" />
        <div className="auth__aside-body">
          <p className="eyebrow">OCAI Awards 2026</p>
          <p className="auth__quote">Six tracks. Two nominations per account. One night on stage.</p>
          <ul className="auth__points">
            <li>
              <Trophy size={18} aria-hidden="true" /> Categories for every age from 8 upward
            </li>
            <li>
              <ListChecks size={18} aria-hidden="true" /> Clear eligibility rules for each award
            </li>
            <li>
              <CalendarClock size={18} aria-hidden="true" /> Nominations close 31 January 2027
            </li>
          </ul>
        </div>
      </aside>
    </section>
  );
}
