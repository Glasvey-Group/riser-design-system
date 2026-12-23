import React from 'react';
import { Legend } from './Legend';
import type { LegendItem } from './Legend';

/**
 * ChartFrame — everything a BarChart and a LineChart share, which is everything but the
 * marks in the plot: the axis, the gridlines, the ticks, choosing one place along the
 * plot, the readout and the hidden table.
 *
 * Internal to the package: index.ts does not export it. A screen uses the chart it needs.
 */

export const defaultFormat = (value: number) => value.toLocaleString();

/** The axis top: the next round figure above the tallest value. */
export const niceMax = (value: number) => {
  if (value <= 4) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const steps = [1, 2, 4, 5, 10];
  const step = steps.find((candidate) => candidate * magnitude >= value) ?? 10;
  return step * magnitude;
};

const compact = (value: number) =>
  value >= 1000 ? `${Number((value / 1000).toFixed(1))}k` : `${value}`;

export interface ChartTableColumn {
  label: string;
  cell: (index: number) => string;
}

/** What the readout says for one place along the plot, or for none. */
export interface ChartReading {
  label: string;
  legend: LegendItem[];
  /** A line after the figures. */
  note?: string;
}

export interface ChartFrameProps {
  title: string;
  /** What the arrow keys move along, for the plot's accessible name. */
  part: 'column' | 'point';
  /** One label a place along the plot, in order. */
  labels: string[];
  /** The value at the top of the axis. */
  top: number;
  tickEvery?: number;
  /** Sets the chosen place, or null. The chart holds it, because it draws it. */
  onActiveChange: React.Dispatch<React.SetStateAction<number | null>>;
  /** Drawn over the plot when set. */
  emptyMessage?: string;
  reading: ChartReading;
  /** Readings the readout keeps room for, so choosing a place never moves the page under
      the chart. Without any, the readout is as tall as what it says. */
  heldReadings?: ChartReading[];
  /** The hidden table's columns, after the period. */
  columns: ChartTableColumn[];
  className?: string;
  /** The marks. */
  children?: React.ReactNode;
}

const ReadingParts: React.FC<{ reading: ChartReading }> = ({ reading }) => (
  <>
    <span className="riser-label riser-label--ink">{reading.label}</span>
    <Legend items={reading.legend} />
    {reading.note ? <span className="riser-chart__note">{reading.note}</span> : null}
  </>
);

export const ChartFrame: React.FC<ChartFrameProps> = ({
  title,
  part,
  labels,
  top,
  tickEvery,
  onActiveChange,
  emptyMessage,
  reading,
  heldReadings = [],
  columns,
  className = '',
  children,
}) => {
  const count = labels.length;
  const holds = heldReadings.length > 0;
  const every = tickEvery ?? Math.max(1, Math.ceil(count / 5));
  /* A label takes the room up to the next one, so one that starts too near the end for
     that is left out: at 320px it ran off the page. */
  const isLabelled = (index: number) => index % every === 0 && (index === 0 || index + every <= count);

  const pick = (event: React.PointerEvent<HTMLDivElement>) => {
    if (count === 0) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - bounds.left) / bounds.width;
    onActiveChange(Math.min(count - 1, Math.max(0, Math.floor(ratio * count))));
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (count === 0) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      onActiveChange((index) => (index == null ? 0 : Math.min(count - 1, index + 1)));
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      onActiveChange((index) => (index == null ? count - 1 : Math.max(0, index - 1)));
    } else if (event.key === 'Escape') {
      onActiveChange(null);
    }
  };

  return (
    <figure className={['riser-chart', className].filter(Boolean).join(' ')}>
      <div className="riser-chart__frame">
        <div className="riser-chart__axis" aria-hidden="true">
          <span>{compact(top)}</span>
          <span>{compact(top / 2)}</span>
          <span>0</span>
        </div>

        <div className="riser-chart__body">
          <div
            className="riser-chart__plot"
            role="group"
            tabIndex={0}
            aria-label={`${title}. Use the arrow keys to read each ${part}.`}
            onPointerDown={pick}
            onPointerMove={(event) => {
              if (event.pointerType === 'mouse' || event.buttons > 0) pick(event);
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === 'mouse') onActiveChange(null);
            }}
            onKeyDown={onKeyDown}
            onBlur={() => onActiveChange(null)}
          >
            {children}
            {emptyMessage != null ? <span className="riser-chart__empty">{emptyMessage}</span> : null}
          </div>

          <div className="riser-chart__ticks" aria-hidden="true">
            {labels.map((label, index) => (
              <span key={`${label}-${index}`} className="riser-chart__tick">
                {isLabelled(index) ? <span className="riser-chart__tick-label">{label}</span> : null}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Atomic: a figure that repeats from one day to the next is still read with its day. */}
      <figcaption
        className={holds ? 'riser-chart__readout riser-chart__readout--holds' : 'riser-chart__readout'}
        aria-live="polite"
        aria-atomic="true"
      >
        {holds ? (
          <>
            <div className="riser-chart__reading"><ReadingParts reading={reading} /></div>
            {/* Neither seen nor read out. */}
            {heldReadings.map((held, at) => (
              <div key={at} className="riser-chart__reading riser-chart__reading--held" aria-hidden="true">
                <ReadingParts reading={held} />
              </div>
            ))}
          </>
        ) : <ReadingParts reading={reading} />}
      </figcaption>

      {/* The wrapper is what hides it: a table sizes itself to its content whatever width
          and overflow it is given, so hidden on its own it still stretched a phone's
          page by the width of thirty columns. */}
      <div className="riser-visually-hidden">
      <table>
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Period</th>
            {columns.map((column, at) => <th key={at} scope="col">{column.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {labels.map((label, index) => (
            <tr key={`${label}-${index}`}>
              <th scope="row">{label}</th>
              {columns.map((column, at) => <td key={at}>{column.cell(index)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </figure>
  );
};
