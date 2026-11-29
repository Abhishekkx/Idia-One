import { useEffect, useState } from 'react';

const SEEN_KEY = 'ocai.intro.seen';
const HOLD_MS = 2600;
const EXIT_MS = 900;

const shouldPlay = () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return !sessionStorage.getItem(SEEN_KEY);
  } catch {
    return true;
  }
};

export function Intro() {
  const [play] = useState(shouldPlay);
  const [phase, setPhase] = useState(play ? 'show' : 'done');

  useEffect(() => {
    if (!play) return undefined;
    const root = document.documentElement;
    root.classList.add('intro-active');
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      root.dataset.introStorage = 'off';
    }
    const leave = setTimeout(() => setPhase('leave'), HOLD_MS);
    const finish = setTimeout(() => setPhase('done'), HOLD_MS + EXIT_MS);
    return () => {
      clearTimeout(leave);
      clearTimeout(finish);
      root.classList.remove('intro-active');
    };
  }, [play]);

  useEffect(() => {
    if (phase !== 'show') document.documentElement.classList.remove('intro-active');
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div className={`intro ${phase === 'leave' ? 'intro--leave' : ''}`} role="presentation" onClick={() => setPhase('leave')}>
      <div className="intro__glow" aria-hidden="true" />
      <div className="intro__stage">
        <svg className="intro__trophy" viewBox="0 0 120 140" aria-hidden="true">
          <circle className="intro__ring" cx="60" cy="56" r="52" />
          <path className="intro__cup" d="M34 18h52v24c0 15-11.6 27-26 27S34 57 34 42z" />
          <path className="intro__handles" d="M34 26H20c0 14 8 22 18 23 M86 26h14c0 14-8 22-18 23" />
          <path className="intro__stem" d="M54 69v16h12V69 M44 96h32l4 14H40z M38 110h44v8H38z" />
          <path className="intro__star" d="M60 30l3.2 6.6 7.2 1-5.2 5 1.3 7.2L60 46.4l-6.5 3.4 1.3-7.2-5.2-5 7.2-1z" />
        </svg>
        <p className="intro__word" aria-label="OCAI">
          {'OCAI'.split('').map((letter, i) => (
            <span key={letter} aria-hidden="true" style={{ '--d': `${0.9 + i * 0.09}s` }}>
              {letter}
            </span>
          ))}
        </p>
        <p className="intro__sub">Awards 2026</p>
        <span className="intro__line" aria-hidden="true" />
      </div>
    </div>
  );
}
