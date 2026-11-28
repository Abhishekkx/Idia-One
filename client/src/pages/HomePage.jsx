import { Link } from 'react-router-dom';
import { awardsApi } from '../api/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Photo } from '../components/Photo.jsx';
import { PHOTOS } from '../lib/photos.js';
import { ageRange } from '../lib/constants.js';

export default function HomePage() {
  const { user, isAdmin } = useAuth();
  const { data: awards, meta } = useAsync(() => awardsApi.list({ limit: 6 }), []);
  const startTo = isAdmin ? '/admin' : user ? '/awards' : '/register';

  return (
    <>
      <section className="hero">
        <div className="wrap hero__inner">
          <div className="hero__copy enter">
            <h1 className="hero__title">Nominations for the OCAI Awards 2026</h1>
            <p className="hero__lead">
              Put forward a student, founder, artist, athlete or community worker from anywhere in India. Each account can
              nominate in two categories, and nominations close on 31 January 2027.
            </p>
            <div className="hero__actions">
              <Button to={startTo} size="lg">
                {isAdmin ? 'Open the admin' : 'Start a nomination'}
              </Button>
              <Link to="/awards" className="text-link">
                See the categories
              </Link>
            </div>
          </div>
          <figure className="hero__photo">
            <Photo photo={PHOTOS.hall} sizes="(max-width: 900px) 100vw, 58vw" eager />
          </figure>
        </div>
      </section>

      <section className="section" aria-labelledby="categories-title">
        <div className="wrap section__grid">
          <div className="section__intro">
            <h2 id="categories-title" className="section__title">
              Award categories open for 2026
            </h2>
            <p className="section__text">
              Each category lists who can enter and which age groups it accepts. Choose the one that fits your nominee best.
            </p>
          </div>
          <div>
            <ul className="index">
              {(awards || []).map((award) => (
                <li key={award._id}>
                  <Link to={`/nominate/${award.slug}`} className="index__row">
                    <span className="index__title">{award.title}</span>
                    <span className="index__meta">{award.track}</span>
                    <span className="index__meta">{ageRange(award.ageGroups)}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="index__foot">
              <Link to="/awards" className="text-link">
                {meta ? `See eligibility for all ${meta.total} categories` : 'See eligibility for every category'}
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="process-title">
        <div className="wrap process">
          <figure className="process__photo">
            <Photo photo={PHOTOS.microphone} sizes="(max-width: 900px) 100vw, 40vw" />
          </figure>
          <div className="process__body">
            <h2 id="process-title" className="section__title">
              What happens after you submit
            </h2>
            <ol className="process__list">
              <li>You get a nomination ID straight away, in the form OCAI26-00042. Keep it for any question you send us.</li>
              <li>The jury reads every entry against the eligibility rules of its category.</li>
              <li>
                Your dashboard shows each nomination as under review, accepted or not selected, with the jury’s remark once a
                decision is made.
              </li>
              <li>
                Nominees aged 8 to 17 need a parent or guardian we can contact. The form asks for their name, relationship and
                mobile number.
              </li>
            </ol>
          </div>
        </div>
      </section>

      <section className="closing" aria-labelledby="closing-title">
        <div className="wrap closing__inner">
          <h2 id="closing-title" className="closing__title">
            <span className="closing__label">Nominations close on</span>
            31 January 2027
          </h2>
          <div className="closing__side">
            <p>Create an account, choose up to two categories and send each nomination in a few minutes.</p>
            <Button to={startTo} size="lg">
              {isAdmin ? 'Open the admin' : 'Start a nomination'}
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
