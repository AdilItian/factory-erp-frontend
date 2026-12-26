import { cn } from '@/lib/utils';
import { stepDates, stepProgress } from '../utils/step-text';

const TONE = {
  DONE: 'fill-success',
  ACTIVE: 'fill-primary/30',
  PLANNED: 'fill-muted stroke-muted-foreground/60'
};

function Bar({ step, scale, y, height }) {
  const { x, width } = scale.span(step.start, step.end);
  const box = { x: `${x}%`, y, height, rx: 2 };

  return (
    <g>
      <title>{`${step.label}: ${stepProgress(step)}. ${stepDates(step)}`}</title>
      <rect
        {...box}
        width={`${width}%`}
        className={TONE[step.state]}
        strokeDasharray={step.state === 'PLANNED' ? '3 2' : undefined}
      />
      {step.state === 'ACTIVE' ? (
        <rect {...box} width={`${(width * step.percent) / 100}%`} className='fill-primary' />
      ) : null}
    </g>
  );
}

/** Lines shared by the calendar heading and every row: weeks, today and the promised date. */
export function TimelineGrid({ scale, today, dueDate, isMissed }) {
  return (
    <g>
      {scale.weeks.map((week) => (
        <line
          key={week.day}
          x1={`${week.x}%`}
          x2={`${week.x}%`}
          y1='0'
          y2='100%'
          className='stroke-border'
        />
      ))}
      <line
        x1={`${scale.at(today)}%`}
        x2={`${scale.at(today)}%`}
        y1='0'
        y2='100%'
        className='stroke-foreground'
        strokeWidth='1.5'
      />
      {dueDate ? (
        <line
          x1={`${scale.at(dueDate)}%`}
          x2={`${scale.at(dueDate)}%`}
          y1='0'
          y2='100%'
          strokeWidth='2.5'
          className={cn(isMissed ? 'stroke-destructive' : 'stroke-info')}
        />
      ) : null}
    </g>
  );
}

/**
 * Steps drawn as a waterfall: each one sits a line below the one before it.
 * The words beside the chart say the same, so it is hidden from screen readers.
 */
export function TimelineBars({ steps, scale, today, dueDate, isMissed, barHeight = 6, gap = 3 }) {
  const height = steps.length * (barHeight + gap) + gap;

  return (
    <svg width='100%' height={height} aria-hidden className='block'>
      <TimelineGrid scale={scale} today={today} dueDate={dueDate} isMissed={isMissed} />
      {steps.map((step, index) =>
        step.start && step.end ? (
          <Bar
            key={step.key}
            step={step}
            scale={scale}
            y={gap + index * (barHeight + gap)}
            height={barHeight}
          />
        ) : null
      )}
    </svg>
  );
}
