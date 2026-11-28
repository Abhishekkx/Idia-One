import { Photo } from '../../components/Photo.jsx';
import { PHOTOS } from '../../lib/photos.js';

export function AuthShell({ title, intro, children }) {
  return (
    <section className="wrap auth">
      <div className="auth__panel">
        <h1 className="auth__title">{title}</h1>
        <p className="auth__intro">{intro}</p>
        {children}
      </div>
      <figure className="auth__photo">
        <Photo photo={PHOTOS.seats} sizes="45vw" />
      </figure>
    </section>
  );
}
