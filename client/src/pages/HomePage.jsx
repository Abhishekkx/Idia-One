import { Link } from 'react-router-dom';
import { awardsApi } from '../api/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Photo } from '../components/Photo.jsx';
import { Statement } from '../components/Statement.jsx';
import { PHOTOS } from '../lib/photos.js';
import { ageRange } from '../lib/constants.js';

export default function HomePage() {
  const { user, isAdmin } = useAuth();
  const { data: awards, meta } = useAsync(() => awardsApi.list({ limit: 5 }), []);
  const startTo = isAdmin ? '/admin' : user ? '/awards' : '/register';

  return (
    <>
      <section className="hero screen" data-enter>
        <div className="wrap">
          <div className="hero-text grid12">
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
              <Photo photo={PHOTOS.hall} sizes="(max-width: 1023px) 100vw, 52vw" eager />
            </figure>
          </div>
        </div>
      </section>

      <section className="section screen section--surface" aria-labelledby="categories-title">
        <div className="wrap">
          <div className="section__intro">
            <h2 id="categories-title" className="section__title">
              Award categories open for 2026
            </h2>
            <p className="section__text">
              Each category lists who can enter and which age groups it accepts. Choose the one that fits your nominee best.
            </p>
          </div>
          <div className="grid12 split">
            <div className="split__text">
              <ul className="index">
                {(awards || []).map((award) => (
                  <li key={award._id}>
                    <Link to={`/nominate/${award.slug}`} className="index__row">
                      <span className="index__title">{award.title}</span>
                      <span className="index__meta">
                        {award.track}, {ageRange(award.ageGroups).toLowerCase()}
                      </span>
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
            <figure className="split__photo">
              <Photo photo={PHOTOS.seats} sizes="(max-width: 1023px) 100vw, 52vw" />
            </figure>
          </div>
        </div>
      </section>

      <section className="section screen" aria-labelledby="process-title">
        <div className="wrap">
          <h2 id="process-title" className="section__title">
            The review after you submit
          </h2>
          <div className="grid12 split">
            <ol className="split__text process__list">
              <li>You get a nomination ID, such as OCAI26-00042, the moment you submit.</li>
              <li>The jury checks each entry against the eligibility rules of its category.</li>
              <li>Your dashboard shows the decision and the jury’s remark.</li>
              <li>Nominees aged 8 to 17 need a parent or guardian’s contact details.</li>
            </ol>
            <figure className="split__photo">
              <Photo photo={PHOTOS.microphone} sizes="(max-width: 1023px) 100vw, 52vw" />
            </figure>
          </div>
        </div>
      </section>

      <Statement id="jury" label="How the jury reads">
        Every nomination is read by the jury against the rules of its category, and every nominator gets a decision and a
        written remark on <strong>their dashboard</strong>.
      </Statement>
    </>
  );
}
