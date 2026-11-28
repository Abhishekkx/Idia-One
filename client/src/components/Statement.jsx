import { useEffect, useRef } from 'react';

const LOADER = '/assets/moments/moments.js';

export function Statement({ id, label, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    window.__momentsManual = true;
    let handle;
    import(/* @vite-ignore */ new URL(LOADER, window.location.origin).href)
      .then((loader) => loader.mount(el))
      .then((mounted) => {
        handle = mounted;
      })
      .catch(() => el.classList.add('mo-safe'));
    return () => handle?.destroy?.();
  }, []);

  return (
    <section ref={ref} id={id} className="section screen statement" data-moment="word-highlight" aria-label={label}>
      <div className="wrap">
        <p className="mo-wh__text">{children}</p>
      </div>
    </section>
  );
}
