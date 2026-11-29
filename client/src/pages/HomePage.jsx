import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, CalendarClock, FileCheck2, Hash, ShieldCheck, UserPlus } from 'lucide-react';
import { awardsApi } from '../api/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Photo } from '../components/Photo.jsx';
import { CountUp } from '../components/CountUp.jsx';
import { TrackIcon } from '../components/TrackIcon.jsx';
import { PHOTOS } from '../lib/photos.js';
import { AGE_GROUPS, MAX_CATEGORIES, TRACKS, ageRange } from '../lib/constants.js';
import { daysUntilClose } from '../lib/tracks.js';

const steps = [
  {
    icon: UserPlus,
    title: 'Create your account',
    text: 'Register with your email and mobile number. One account holds up to two nominations.',
  },
  {
    icon: FileCheck2,
    title: 'Choose a category',
    text: 'Read the eligibility rules and age groups, then pick where your nominee fits best.',
  },
  {
    icon: Hash,
    title: 'Submit and get your ID',
    text: 'Share contact details, a public profile link and a short introduction. A nomination ID such as OCAI26-00042 is issued at once.',
  },
  {
    icon: BadgeCheck,
    title: 'Follow the jury review',
    text: 'Your dashboard shows each nomination as under review, accepted or not selected, with the jury’s remark.',
  },
];

const faqs = [
  {
    q: 'How many nominations can I submit?',
    a: `Each account can nominate in up to ${MAX_CATEGORIES} different categories. You can nominate yourself, someone else, or one of each.`,
  },
  {
    q: 'Can the same person be nominated twice in one category?',
    a: 'No. Each nominee can appear once per category, even if two different people try to nominate them.',
  },
  {
    q: 'What is needed for nominees aged 8 to 17?',
    a: 'The name, relationship and mobile number of a parent or legal guardian. The form asks for these as soon as you choose the 8 to 17 age group.',
  },
  {
    q: 'When do nominations close?',
    a: 'At midnight on 31 January 2027. The jury reviews entries as they arrive, so earlier nominations hear back sooner.',
  },
];

export default function HomePage() {
  const { user, isAdmin } = useAuth();
  const { data: awards, meta } = useAsync(() => awardsApi.list({ limit: 6 }), []);
  const startTo = isAdmin ? '/admin' : user ? '/awards' : '/register';
  const startLabel = isAdmin ? 'Open the admin' : 'Start a nomination';
  const days = daysUntilClose();
  const marquee = [...TRACKS, ...(awards || []).map((a) => a.title)];

  return (
    <>
      <section className="gala">
        <div className="gala__media" aria-hidden="true">
          <Photo photo={PHOTOS.hall} sizes="100vw" eager />
        </div>
        <div className="gala__orbit" aria-hidden="true">
          <span />
          <span />
        </div>
        <div className="gala__sparks" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} style={{ '--x': `${(i * 37) % 100}%`, '--t': `${6 + (i % 5) * 1.7}s`, '--s': `${i * 0.45}s` }} />
          ))}
        </div>
        <div className="wrap gala__inner">
          <div className="gala__copy">
            <p className="eyebrow enter">IdiaOne Events presents</p>
            <h1 className="gala__title enter">
              The OCAI Awards <em>2026</em>
            </h1>
            <p className="gala__lead enter">
              Honouring the students, founders, artists, athletes and community leaders shaping India. Nominate yourself or
              someone you admire in up to two categories.
            </p>
            <div className="gala__actions enter">
              <Button to={startTo} size="lg" variant="gold">
                {startLabel} <ArrowRight size={18} aria-hidden="true" />
              </Button>
              <Button to="/awards" size="lg" variant="glass">
                Explore categories
              </Button>
            </div>
          </div>
          <dl className="gala__facts enter">
            <div>
              <dt>Days left to nominate</dt>
              <dd>
                <CountUp value={days} />
              </dd>
            </div>
            <div>
              <dt>Open categories</dt>
              <dd><CountUp value={meta?.total || 0} /></dd>
            </div>
            <div>
              <dt>Nominations per account</dt>
              <dd>{MAX_CATEGORIES}</dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {[...marquee, ...marquee].map((item, i) => (
            <span key={`${item}-${i}`} className="ticker__item">
              {item}
            </span>
          ))}
        </div>
      </div>

      <section className="block" aria-labelledby="categories-title">
        <div className="wrap">
          <header className="block__head" data-reveal>
            <div>
              <p className="eyebrow">Award categories</p>
              <h2 id="categories-title" className="block__title">
                Find the award that fits your nominee
              </h2>
            </div>
            <Link to="/awards" className="text-link">
              {meta ? `See all ${meta.total} categories` : 'See all categories'} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </header>

          <div className="cat-grid">
            {(awards || []).map((award, i) => (
              <Link
                key={award._id}
                to={`/nominate/${award.slug}`}
                className="cat-card"
                data-reveal={['left', 'up', 'right'][i % 3]}
                style={{ '--i': i % 3 }}
              >
                <div className="cat-card__top">
                  <TrackIcon track={award.track} />
                  <span className="cat-card__track">{award.track}</span>
                </div>
                <h3 className="cat-card__title">{award.title}</h3>
                <p className="cat-card__desc">{award.description}</p>
                <div className="cat-card__foot">
                  <span>{ageRange(award.ageGroups)}</span>
                  <span className="cat-card__go">
                    Nominate <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="words" data-scroll aria-label="Who can be nominated">
        <p className="words__row words__row--a" aria-hidden="true">
          {['Founders', 'Artists', 'Athletes', 'Innovators', 'Founders', 'Artists', 'Athletes'].map((word, i) => (
            <span key={`a-${i}`}>{word}</span>
          ))}
        </p>
        <p className="words__row words__row--b" aria-hidden="true">
          {['Students', 'Leaders', 'Makers', 'Changemakers', 'Students', 'Leaders', 'Makers'].map((word, i) => (
            <span key={`b-${i}`}>{word}</span>
          ))}
        </p>
        <p className="sr-only">Students, founders, artists, athletes, innovators and community leaders can all be nominated.</p>
      </section>

      <section className="story" data-scroll-track aria-labelledby="process-title">
        <div className="wrap story__grid">
          <div className="story__aside">
            <div className="story__sticky">
              <p className="eyebrow">How it works</p>
              <h2 id="process-title" className="block__title">
                From your first click to the jury’s decision
              </h2>
              <p className="block__text">
                Four steps, each one tracked in your dashboard as it happens.
              </p>
              <div className="story__meter" aria-hidden="true">
                <span />
              </div>
              <figure className="story__photo" data-reveal="clip">
                <Photo photo={PHOTOS.microphone} sizes="(max-width: 900px) 100vw, 40vw" />
              </figure>
            </div>
          </div>
          <ol className="story__steps">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="step" data-step data-reveal="right">
                <span className="step__num">0{i + 1}</span>
                <span className="step__icon" aria-hidden="true">
                  <Icon size={22} strokeWidth={1.75} />
                </span>
                <h3 className="step__title">{title}</h3>
                <p className="step__text">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="numbers" aria-label="The awards in numbers">
        <div className="wrap numbers__grid">
          <div className="numbers__item" data-reveal="scale" style={{ '--i': 0 }}>
            <span className="numbers__value">
              <CountUp value={TRACKS.length} />
            </span>
            <span className="numbers__label">Award tracks</span>
          </div>
          <div className="numbers__item" data-reveal="scale" style={{ '--i': 1 }}>
            <span className="numbers__value">
              <CountUp value={meta?.total || 0} />
            </span>
            <span className="numbers__label">Categories open now</span>
          </div>
          <div className="numbers__item" data-reveal="scale" style={{ '--i': 2 }}>
            <span className="numbers__value">
              <CountUp value={AGE_GROUPS.length} />
            </span>
            <span className="numbers__label">Age groups, from 8 to 60+</span>
          </div>
          <div className="numbers__item" data-reveal="scale" style={{ '--i': 3 }}>
            <span className="numbers__value">
              <CountUp value={days} />
            </span>
            <span className="numbers__label">Days until nominations close</span>
          </div>
        </div>
      </section>

      <section className="block" aria-labelledby="rules-title">
        <div className="wrap split">
          <div className="split__lead" data-reveal="left">
            <p className="eyebrow">Before you nominate</p>
            <h2 id="rules-title" className="block__title">
              The rules, in plain words
            </h2>
            <ul className="assurance">
              <li>
                <ShieldCheck size={20} aria-hidden="true" /> Every rule is checked on our servers, not just in the form.
              </li>
              <li>
                <CalendarClock size={20} aria-hidden="true" /> Closes 31 January 2027, midnight IST.
              </li>
            </ul>
          </div>
          <div className="faq">
            {faqs.map(({ q, a }, i) => (
              <details key={q} className="faq__item" data-reveal style={{ '--i': i }} open={i === 0}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="cta" aria-labelledby="cta-title">
        <div className="wrap">
          <div className="cta__card" data-scroll>
            <div className="cta__media" aria-hidden="true">
              <Photo photo={PHOTOS.seats} sizes="(max-width: 900px) 100vw, 50vw" />
            </div>
            <div className="cta__body">
              <h2 id="cta-title" className="cta__title">
                A seat is waiting for someone you know.
              </h2>
              <p>Nominations close in {days} days. It takes about five minutes.</p>
              <Button to={startTo} size="lg" variant="gold">
                {startLabel} <ArrowRight size={18} aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
