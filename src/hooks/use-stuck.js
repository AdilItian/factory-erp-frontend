import { useEffect, useRef, useState } from 'react';

/** The page header is this tall. Bars at the top rest right under it. */
const HEADER_HEIGHT = 56;

/**
 * Tells whether a sticky bar is currently held at the edge of the screen.
 * `offset` is how far from the top of the screen it rests. Put `markRef` on a thin element just before a top bar, or just after a bottom one.
 */
export function useStuck(edge, offset = HEADER_HEIGHT) {
  const markRef = useRef(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const isTop = edge === 'top';
    const watcher = new IntersectionObserver(
      ([{ isIntersecting, boundingClientRect }]) => {
        const isPast = isTop
          ? boundingClientRect.top < offset
          : boundingClientRect.top > window.innerHeight / 2;
        setIsStuck(!isIntersecting && isPast);
      },
      { rootMargin: isTop ? `-${offset}px 0px 0px 0px` : '0px' }
    );
    watcher.observe(markRef.current);
    return () => watcher.disconnect();
  }, [edge, offset]);

  return { markRef, isStuck };
}
