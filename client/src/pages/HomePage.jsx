import { Link } from 'react-router-dom';
import { awardsApi } from '../api/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Ticket } from '../components/Ticket.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ageLabel } from '../lib/constants.js';
import { trackSlug } from '../lib/format.js';

const heroTickets = [
  {
    nominationId: 'OCAI26-00118',
    award: { title: 'Young Innovator of the Year', track: 'Young Achievers' },
    nominee: { name: 'Kavya Nair', ageGroup: '8-17' },
    createdAt: '2026-11-03T10:00:00.000Z',
    status: 'pending',
  },
  {
    nominationId: 'OCAI26-00042',
    award: { title: 'Social Impact Leader', track: 'Social Impact' },
    nominee: { name: 'Farhan Siddiqui', ageGroup: '26-40' },
    createdAt: '2026-10-21T10:00:00.000Z',
    status: 'accepted',
  },
];

const steps = [
  { title: 'Create an account', text: 'Use your email so we can reach you about the nomination.' },
  { title: 'Pick up to two categories', text: 'Read the eligibility rules and choose where your nominee fits best.' },
  { title: 'Tell their story', text: 'Share contact details, a public profile link and a short introduction.' },
  { title: 'Follow the review', text: 'Each nomination gets an ID. Watch it move from review to result.' },
];

export default function HomePage() {
  const { user, isAdmin } = useAuth();
  const { data: awards, meta } = useAsync(() => awardsApi.list({ limit: 6 }), []);

  const primary = isAdmin
    ? { to: '/admin', label: 'Open admin' }
    : user
      ? { to: '/dashboard', label: 'My nominations' }
      : { to: '/register', label: 'Create account' };

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <p className="hero__kicker">Nominations for 2026 are open</p>
            <h1 className="hero__title">Put someone remarkable forward.</h1>
            <p className="hero__lead">
              The OCAI Awards honour people across India who build, lead, create and compete. Nominate yourself or someone you
              admire in up to two categories, then follow every step of the review.
            </p>
            <div className="hero__actions">
              <Button to="/awards" size="lg">
                Browse awards
              </Button>
              <Button to={primary.to} variant="ghost" size="lg">
                {primary.label}
              </Button>
            </div>
          </div>
          <div className="hero__tickets" aria-hidden="true">
            {heroTickets.map((ticket) => (
              <Ticket key={ticket.nominationId} nomination={ticket} compact />
            ))}
          </div>
        </div>
      </section>

      <section className="section container">
        <h2 className="section__title">How nominations work</h2>
        <ol className="steps">
          {steps.map((step, index) => (
            <li key={step.title} className="steps__item">
              <span className="steps__num">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section container">
        <div className="section__head">
          <h2 className="section__title">Open categories</h2>
          {meta && (
            <Link to="/awards" className="text-link">
              See all {meta.total} categories
            </Link>
          )}
        </div>
        <ul className="award-rows">
          {(awards || []).map((award) => (
            <li key={award._id}>
              <Link to={`/nominate/${award.slug}`} className={`award-row award-row--${trackSlug(award.track)}`}>
                <span className="award-row__title">{award.title}</span>
                <span className="award-row__track">{award.track}</span>
                <span className="award-row__ages">{award.ageGroups.map(ageLabel).join(', ')}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
