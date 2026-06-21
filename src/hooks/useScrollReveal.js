import { useEffect, useRef } from 'react';

// Adds .reveal to children of the returned ref's element and flips on
// .is-visible as they enter the viewport. Pairs with the .reveal CSS in
// globalstyles. No-ops (content stays visible) when IntersectionObserver is
// missing or the user prefers reduced motion.
//
// Critical: only marks elements for animation when they start BELOW the
// viewport. Elements already in view on page-load skip the reveal so
// there is no flash of invisible content (which looks like a skeleton).
export const useScrollReveal = (selector = ':scope > *') => {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const targets = Array.from(container.querySelectorAll(selector));
    const viewportHeight = window.innerHeight;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach((el, i) => {
      const rect = el.getBoundingClientRect();
      // Elements already in viewport need no animation — skip to avoid flash
      if (rect.top < viewportHeight) return;
      el.classList.add('reveal');
      el.style.transitionDelay = `${Math.min(i * 60, 360)}ms`;
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [selector]);

  return containerRef;
};

export default useScrollReveal;
