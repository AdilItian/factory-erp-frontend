import { useEffect, useRef } from 'react';

/**
 * Keeps a table's column headers in view while the page scrolls.
 *
 * A table that fits its box is marked `data-fits` and uses plain `position: sticky`. One that
 * scrolls sideways cannot, because its own scroll box traps the header, so the header is moved
 * instead. While it is held, the header is marked `data-stuck` so it can look different. `--table-top` says how far from the top of the screen it rests.
 */
export function useStickyTableHead() {
  const boxRef = useRef(null);

  useEffect(() => {
    const box = boxRef.current;
    const table = box?.querySelector('table');
    const head = table?.tHead;
    if (!head) return undefined;

    const top = head.ownerDocument.defaultView
      .getComputedStyle(box)
      .getPropertyValue('--table-top');
    const rest = Number.parseFloat(top) * 16;
    let frame = 0;

    function place() {
      frame = 0;
      const fits = table.offsetWidth <= box.clientWidth + 1;
      box.toggleAttribute('data-fits', fits);
      const { top: boxTop, height } = box.getBoundingClientRect();
      head.dataset.stuck = String(rest - boxTop > 1);
      if (fits || !rest) {
        head.style.transform = '';
        return;
      }
      const lastRow = table.rows[table.rows.length - 1].offsetHeight;
      const shift = Math.min(rest - boxTop, height - head.offsetHeight - lastRow);
      head.style.transform = shift > 0 ? `translateY(${shift}px)` : '';
    }

    const schedule = () => {
      frame ||= requestAnimationFrame(place);
    };
    const sizes = new ResizeObserver(schedule);
    sizes.observe(box);
    sizes.observe(table);
    window.addEventListener('scroll', schedule, { passive: true });
    place();

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener('scroll', schedule);
    };
  }, []);

  return boxRef;
}
