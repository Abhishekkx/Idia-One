import { PHOTOS } from '../lib/photos.js';

export default function CreditsPage() {
  return (
    <section className="wrap page page--narrow">
      <header className="page__header">
        <h1 className="page__title">Photograph credits</h1>
        <p className="page__lead">The photographs on this site come from Wikimedia Commons under the licences below.</p>
      </header>
      <ul className="credits">
        {Object.values(PHOTOS).map((photo) => (
          <li key={photo.id}>
            {photo.alt}. Photograph by {photo.by},{' '}
            <a href={photo.page} target="_blank" rel="noreferrer noopener" className="text-link">
              {photo.licence}
            </a>
            , cropped.
          </li>
        ))}
      </ul>
    </section>
  );
}
