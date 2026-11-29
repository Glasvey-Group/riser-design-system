'use client';

import React, { useMemo, useState } from 'react';
import { Legend } from './Legend';
import type { ChartTone } from './Legend';

/**
 * BarChart — stacked columns over time: a count a day, split by what became of it.
 *
 * New in v1.32.0, from Promo's dashboard (messages a day over thirty days, sent against
 * failed). Neither codebase had a chart or a chart library, and this is not one: it is
 * columns drawn with the same hairlines, mono labels and four tones as everything else
 * (see Legend for the tones). No curves, no gradients, no orange, no animation.
 *
 * The columns are flex items, not SVG, so they stay square and crisp at any width and
 * thirty of them fit a 375px phone at about 8px each.
 *
 * Reading a figure. There is no tooltip, because nothing opens over the page (rule 12).
 * The legend under the plot is the readout: it shows the period's totals until a column
 * is chosen, then that column's figures and its label. A column is chosen by pointing at
 * it, by touching or dragging across the plot, or with the arrow keys once the plot has
 * focus; Escape goes back to the totals. A column is far narrower than a 44px control
 * (rule 8), so the touch target is the plot as a whole and the nearest column answers.
 *
 * The figures are also a table for assistive technology, hidden from sight, so the chart
 * is never the only way to them.
 */

export interface BarChartSeries {
  key: string;
  label: string;
  tone?: ChartTone;
}

export interface BarChartDatum {
  /** The column's name: a date, "27 Nov". Shown on the axis and in the readout. */
  label: string;
  values: Record<string, number>;
}

export interface BarChartProps {
  /** What the chart shows. Its accessible name; draw a visible heading yourself. */
  title: string;
  series: BarChartSeries[];
  data: BarChartDatum[];
  /** The readout's heading while no column is chosen: "30 days". */
  periodLabel?: string;
  /** Label every nth column on the axis. Defaults to five labels at most. */
  tickEvery?: number;
  formatValue?: (value: number) => string;
  /** Shown in the plot when every value is zero. */
  emptyMessage?: string;
  className?: string;
}

const defaultFormat = (value: number) => value.toLocaleString();

/** The axis top: the next round figure above the tallest column. */
const niceMax = (value: number) => {
  if (value <= 4) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const steps = [1, 2, 4, 5, 10];
  const step = steps.find((candidate) => candidate * magnitude >= value) ?? 10;
  return step * magnitude;
};

const compact = (value: number) =>
  value >= 1000 ? `${Number((value / 1000).toFixed(1))}k` : `${value}`;

export const BarChart: React.FC<BarChartProps> = ({
  title,
  series,
  data,
  periodLabel = 'Total',
  tickEvery,
  formatValue = defaultFormat,
  emptyMessage = 'Nothing to show for this period',
  className = '',
}) => {
  const [active, setActive] = useState<number | null>(null);

  const columnTotals = useMemo(
    () => data.map((datum) => series.reduce((sum, s) => sum + (datum.values[s.key] ?? 0), 0)),
    [data, series]
  );
  const tallest = Math.max(0, ...columnTotals);
  const top = niceMax(tallest);
  const isEmpty = tallest === 0;
  const every = tickEvery ?? Math.max(1, Math.ceil(data.length / 5));

  const seriesTotals = useMemo(
    () =>
      Object.fromEntries(
        series.map((s) => [s.key, data.reduce((sum, datum) => sum + (datum.values[s.key] ?? 0), 0)])
      ),
    [data, series]
  );

  const chosen = active != null ? data[active] : null;

  const pick = (event: React.PointerEvent<HTMLDivElement>) => {
    if (data.length === 0) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - bounds.left) / bounds.width;
    setActive(Math.min(data.length - 1, Math.max(0, Math.floor(ratio * data.length))));
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (data.length === 0) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setActive((index) => (index == null ? 0 : Math.min(data.length - 1, index + 1)));
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setActive((index) => (index == null ? data.length - 1 : Math.max(0, index - 1)));
    } else if (event.key === 'Escape') {
      setActive(null);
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
            aria-label={`${title}. Use the arrow keys to read each column.`}
            onPointerDown={pick}
            onPointerMove={(event) => {
              if (event.pointerType === 'mouse' || event.buttons > 0) pick(event);
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === 'mouse') setActive(null);
            }}
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
          >
            {data.map((datum, index) => (
              <div
                key={`${datum.label}-${index}`}
                className={['riser-chart__column', index === active && 'riser-chart__column--active']
                  .filter(Boolean).join(' ')}
              >
                {series.map((s) => {
                  const value = datum.values[s.key] ?? 0;
                  return value > 0 ? (
                    <span
                      key={s.key}
                      className={`riser-chart__bar riser-chart-tone--${s.tone ?? 'solid'}`}
                      style={{ height: `${(value / top) * 100}%` }}
                    />
                  ) : null;
                })}
              </div>
            ))}
            {isEmpty ? <span className="riser-chart__empty">{emptyMessage}</span> : null}
          </div>

          <div className="riser-chart__ticks" aria-hidden="true">
            {data.map((datum, index) => (
              <span key={`${datum.label}-${index}`} className="riser-chart__tick">
                {index % every === 0 ? <span className="riser-chart__tick-label">{datum.label}</span> : null}
              </span>
            ))}
          </div>
        </div>
      </div>

      <figcaption className="riser-chart__readout" aria-live="polite">
        <span className="riser-label riser-label--ink">{chosen ? chosen.label : periodLabel}</span>
        <Legend
          items={series.map((s) => ({
            label: s.label,
            tone: s.tone,
            value: formatValue(chosen ? chosen.values[s.key] ?? 0 : seriesTotals[s.key] ?? 0),
          }))}
        />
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
            {series.map((s) => <th key={s.key} scope="col">{s.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {data.map((datum, index) => (
            <tr key={`${datum.label}-${index}`}>
              <th scope="row">{datum.label}</th>
              {series.map((s) => <td key={s.key}>{formatValue(datum.values[s.key] ?? 0)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </figure>
  );
};
