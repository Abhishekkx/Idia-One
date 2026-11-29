import { useEffect } from 'react';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useScrollEffects(pathname) {
  useEffect(() => {
    const root = document.documentElement;
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          reveal.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    );

    const watch = (scope) => {
      scope.querySelectorAll?.('[data-reveal]:not(.is-visible)').forEach((el) => {
        if (reduced()) el.classList.add('is-visible');
        else reveal.observe(el);
      });
    };

    watch(document);
    const mutations = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => node.nodeType === 1 && watch(node.parentNode || node)));
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = root.scrollHeight - window.innerHeight;
        root.style.setProperty('--page-progress', max > 0 ? (window.scrollY / max).toFixed(4) : '0');
        root.classList.toggle('is-scrolled', window.scrollY > 24);
        document.querySelectorAll('[data-scroll-track]').forEach((el) => {
          const box = el.getBoundingClientRect();
          const travel = box.height - window.innerHeight * 0.5;
          const value = Math.min(1, Math.max(0, (window.innerHeight * 0.5 - box.top) / Math.max(travel, 1)));
          el.style.setProperty('--progress', value.toFixed(4));
        });
        document.querySelectorAll('[data-parallax]').forEach((el) => {
          if (reduced()) return;
          const box = el.getBoundingClientRect();
          const offset = (box.top + box.height / 2 - window.innerHeight / 2) / window.innerHeight;
          el.style.setProperty('--shift', offset.toFixed(4));
        });
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      reveal.disconnect();
      mutations.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);
}
