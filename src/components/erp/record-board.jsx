'use client';

import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import { toast } from 'sonner';
import { RecordLink } from '@/components/erp/record-link';
import { StatusBadge } from '@/components/erp/status-badge';
import { AlertModal } from '@/components/modal/alert-modal';
import { DragScroll } from '@/components/ui/drag-scroll';
import { useOpenRecord } from '@/hooks/use-open-record';
import { cn } from '@/lib/utils';

const CARDS_SHOWN = 12;
const HAS_ITS_OWN_CLICK = 'a, button';

function BoardCard({ entity, row, renderCard }) {
  const { open } = useOpenRecord();
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: row.id, data: { row } });

  return (
    // The card is a larger target for the mouse. Its number is a link, which the keyboard reaches.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <li
      ref={setNodeRef}
      {...listeners}
      data-own-drag
      onClick={({ target }) => (target.closest(HAS_ITS_OWN_CLICK) ? null : open(entity, row.id))}
      className={cn(
        'bg-card hover:border-input cursor-grab touch-manipulation rounded-md border p-3.5 text-sm shadow-sm transition-colors select-none',
        isDragging && 'border-dashed opacity-40'
      )}
    >
      {renderCard(row)}
    </li>
  );
}

function BoardColumn({ entity, status, list, useRows, renderCard, dragged, canMove }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const { data, isPending } = useRows({ ...list.filters, status, page: 1, limit: CARDS_SHOWN });
  const rows = data?.items ?? [];
  const total = data?.total ?? 0;
  const accepts = dragged && dragged.status !== status && canMove(dragged, status);

  return (
    <section
      ref={setNodeRef}
      className={cn(
        'bg-muted/60 flex w-72 shrink-0 flex-col rounded-xl border border-transparent p-2 transition-colors',
        accepts && 'border-primary border-dashed',
        accepts && isOver && 'bg-accent'
      )}
    >
      <h2 className='flex items-center justify-between gap-2 px-1.5 pt-1 pb-3'>
        <StatusBadge status={status} />
        <span className='text-muted-foreground text-sm font-semibold tabular-nums'>{total}</span>
      </h2>
      <ul className='flex min-h-24 flex-1 flex-col gap-2'>
        {isPending ? <li className='bg-muted h-24 animate-pulse rounded-lg' /> : null}
        {!isPending && !rows.length ? (
          <li className='text-muted-foreground px-2 py-6 text-center text-sm'>None right now</li>
        ) : null}
        {rows.map((row) => (
          <BoardCard key={row.id} entity={entity} row={row} renderCard={renderCard} />
        ))}
      </ul>
      {total > rows.length && rows.length ? (
        <p className='text-muted-foreground px-2 pt-3 pb-1 text-sm'>
          Showing {rows.length} of {total}. Switch to List to see the rest.
        </p>
      ) : null}
    </section>
  );
}

/**
 * Records in columns by status. Dragging a card asks first, then moves it on.
 * `moves`: `{ from: [], to, title(row), description, confirmLabel, isBlocked(row) }`.
 * Steps that need more than a yes (delivering, receiving) are done from the record: say so in `hint`.
 */
export function RecordBoard({ entity, statuses, list, useRows, renderCard, moves, hint, onMove }) {
  const [dragged, setDragged] = useState(null);
  const [asking, setAsking] = useState(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 6 } })
  );
  const chosen = list.values.status?.split(',');
  const shown = chosen ? statuses.filter((status) => chosen.includes(status)) : statuses;

  const findMove = (row, status) =>
    moves.find(({ from, to, isBlocked }) => {
      return to === status && from.includes(row.status) && !isBlocked?.(row);
    });

  function onDragEnd({ over }) {
    const row = dragged;
    setDragged(null);
    if (!over || !row || over.id === row.status) return;
    const move = findMove(row, over.id);
    if (move) setAsking({ row, move });
    else toast.info(hint);
  }

  return (
    <DndContext
      id={`${entity}-board`}
      sensors={sensors}
      onDragStart={({ active }) => setDragged(active.data.current.row)}
      onDragCancel={() => setDragged(null)}
      onDragEnd={onDragEnd}
    >
      <DragScroll className='-mx-4 flex flex-1 gap-3 px-4 pb-4 md:-mx-6 md:px-6'>
        {shown.map((status) => (
          <BoardColumn
            key={status}
            entity={entity}
            status={status}
            list={list}
            useRows={useRows}
            renderCard={renderCard}
            dragged={dragged}
            canMove={(row, to) => Boolean(findMove(row, to))}
          />
        ))}
      </DragScroll>
      <DragOverlay>
        {dragged ? (
          <div className='bg-card border-primary rotate-2 cursor-grabbing rounded-md border p-3.5 text-sm shadow-lg'>
            {renderCard(dragged)}
          </div>
        ) : null}
      </DragOverlay>
      <AlertModal
        isOpen={Boolean(asking)}
        onClose={() => setAsking(null)}
        onConfirm={() => {
          onMove({ id: asking.row.id, status: asking.move.to });
          setAsking(null);
        }}
        loading={false}
        title={asking?.move.title(asking.row)}
        description={asking?.move.description}
        confirmLabel={asking?.move.confirmLabel}
        confirmVariant={asking?.move.to === 'CANCELLED' ? 'destructive' : 'default'}
      />
    </DndContext>
  );
}

/** The usual card: number and amount, who and what, then how far it is and when it is due. */
export function BoardCardBody({ entity, id, code, aside, title, detail, footer, children }) {
  return (
    <div className='space-y-2'>
      <p className='flex items-baseline justify-between gap-3'>
        <RecordLink entity={entity} id={id} className='font-semibold'>
          {code}
        </RecordLink>
        <span className='text-muted-foreground shrink-0 tabular-nums'>{aside}</span>
      </p>
      <div>
        <p className='font-medium'>{title}</p>
        {detail ? <p className='text-muted-foreground line-clamp-2'>{detail}</p> : null}
      </div>
      {children}
      {footer ? <p className='text-muted-foreground flex items-center gap-1.5'>{footer}</p> : null}
    </div>
  );
}
