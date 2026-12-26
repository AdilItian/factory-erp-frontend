'use client';

import { useRef } from 'react';
import { cn } from '@/lib/utils';

const DRAG_STARTS_AFTER = 5;

/**
 * A wide row that can be dragged left and right with the mouse, as well as scrolled.
 * A short press is still a click. Mark a child with `data-own-drag` when dragging it does something
 * else. Touch screens already scroll by finger, so only the mouse is handled.
 */
export function DragScroll({ className, children, ...props }) {
  const row = useRef(null);
  const start = useRef(null);
  const hasDragged = useRef(false);

  function onPointerEnter() {
    const { scrollWidth, clientWidth, dataset } = row.current;
    dataset.wide = String(scrollWidth > clientWidth);
  }

  function onPointerDown({ pointerType, button, clientX, target }) {
    hasDragged.current = false;
    if (pointerType !== 'mouse' || button !== 0 || target.closest('[data-own-drag]')) return;
    if (!row.current.contains(target)) return;
    start.current = { x: clientX, left: row.current.scrollLeft };
  }

  function onPointerMove({ clientX, buttons, pointerId }) {
    if (!start.current) return;
    if (!buttons) return stop();
    const moved = clientX - start.current.x;
    if (!hasDragged.current) {
      if (Math.abs(moved) < DRAG_STARTS_AFTER) return;
      hasDragged.current = true;
      row.current.dataset.dragging = 'true';
      row.current.setPointerCapture(pointerId);
    }
    row.current.scrollLeft = start.current.left - moved;
  }

  function stop() {
    start.current = null;
    delete row.current?.dataset.dragging;
  }

  function onClickCapture(event) {
    if (!hasDragged.current) return;
    hasDragged.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div
      ref={row}
      className={cn(
        'overflow-x-auto select-none data-[dragging=true]:cursor-grabbing data-[dragging=true]:**:cursor-grabbing data-[wide=true]:cursor-grab',
        className
      )}
      onPointerEnter={onPointerEnter}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stop}
      onPointerCancel={stop}
      onDragStart={(event) => event.preventDefault()}
      onClickCapture={onClickCapture}
      {...props}
    >
      {children}
    </div>
  );
}
