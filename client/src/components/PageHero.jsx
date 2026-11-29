export function PageHero({ eyebrow, title, children, aside, overlap }) {
  return (
    <section className={`page-hero ${overlap ? 'page-hero--overlap' : ''}`}>
      <div className="wrap page-hero__inner">
        <div className="page-hero__copy">
          {eyebrow && <p className="eyebrow enter">{eyebrow}</p>}
          <h1 className="page-hero__title enter">{title}</h1>
          {children && <div className="page-hero__lead enter">{children}</div>}
        </div>
        {aside && <div className="page-hero__aside enter">{aside}</div>}
      </div>
    </section>
  );
}
