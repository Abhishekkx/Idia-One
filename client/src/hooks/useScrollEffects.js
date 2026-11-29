import { useEffect } from 'react';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (value) => Math.min(1, Math.max(0, value));

export function useScrollEffects(pathname) {
  useEffect(() => {
    const root = document.documentElement;
    const still = reduced();

    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('is-visible', entry.isIntersecting);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );

    const watch = (scope) => {
      if (!scope?.querySelectorAll) return;
      const found = scope.matches?.('[data-reveal]') ? [scope] : [];
      found.concat([...scope.querySelectorAll('[data-reveal]')]).forEach((el) => {
        if (el.dataset.revealBound) return;
        el.dataset.revealBound = '1';
        if (still) el.classList.add('is-visible');
        else reveal.observe(el);
      });
    };

    watch(document.body);
    const mutations = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => node.nodeType === 1 && watch(node)));
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const max = root.scrollHeight - vh;
      const goingUp = y < lastY;

      if (Math.abs(y - lastY) > 2) {
        root.classList.toggle('scroll-up', goingUp);
        root.classList.toggle('scroll-down', !goingUp);
        root.classList.toggle('header-hidden', !goingUp && y > vh * 0.6);
      }
      if (y < 80) root.classList.remove('header-hidden');
      lastY = y;

      root.classList.toggle('is-scrolled', y > 24);
      root.style.setProperty('--page-progress', max > 0 ? (y / max).toFixed(4) : '0');
      if (still) return;

      root.style.setProperty('--sy', clamp(y / vh).toFixed(4));

      document.querySelectorAll('[data-scroll]').forEach((el) => {
        const box = el.getBoundingClientRect();
        el.style.setProperty('--p', clamp((vh - box.top) / (vh + box.height)).toFixed(4));
      });

      document.querySelectorAll('[data-scroll-track]').forEach((el) => {
        const box = el.getBoundingClientRect();
        const travel = Math.max(box.height - vh * 0.5, 1);
        el.style.setProperty('--progress', clamp((vh * 0.5 - box.top) / travel).toFixed(4));
      });

      const steps = [...document.querySelectorAll('[data-step]')];
      if (steps.length) {
        let best = null;
        let bestDistance = Infinity;
        steps.forEach((step) => {
          const box = step.getBoundingClientRect();
          const distance = Math.abs(box.top + box.height / 2 - vh * 0.5);
          if (distance < bestDistance) {
            bestDistance = distance;
            best = step;
          }
        });
        steps.forEach((step) => step.classList.toggle('is-active', step === best));
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      reveal.disconnect();
      mutations.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      root.classList.remove('header-hidden');
      document.querySelectorAll('[data-reveal-bound]').forEach((el) => delete el.dataset.revealBound);
    };
  }, [pathname]);
}
