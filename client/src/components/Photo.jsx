export function Photo({ photo, sizes = '50vw', eager, className }) {
  const base = `/photos/photo-${photo.id}`;
  return (
    <img
      className={className}
      src={`${base}.webp`}
      srcSet={`${base}-500.webp 500w, ${base}-960.webp 960w, ${base}.webp 1280w`}
      sizes={sizes}
      width="1280"
      height="853"
      alt={photo.alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
    />
  );
}
