'use client';

import React, { useMemo, useState } from 'react';
import { ChartFrame, defaultFormat, niceMax } from './ChartFrame';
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
  /** Label every nth column on the axis. Defaults to five labels at most. A last label
      with less than a full interval after it is left out. */
  tickEvery?: number;
  formatValue?: (value: number) => string;
  /** Shown in the plot when every value is zero. */
  emptyMessage?: string;
  className?: string;
}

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

  const seriesTotals = useMemo(
    () =>
      Object.fromEntries(
        series.map((s) => [s.key, data.reduce((sum, datum) => sum + (datum.values[s.key] ?? 0), 0)])
      ),
    [data, series]
  );

  const chosen = active != null ? data[active] : null;

  return (
    <ChartFrame
      title={title}
      part="column"
      labels={data.map((datum) => datum.label)}
      top={top}
      tickEvery={tickEvery}
      onActiveChange={setActive}
      emptyMessage={isEmpty ? emptyMessage : undefined}
      reading={{
        label: chosen ? chosen.label : periodLabel,
        legend: series.map((s) => ({
          label: s.label,
          tone: s.tone,
          value: formatValue(chosen ? chosen.values[s.key] ?? 0 : seriesTotals[s.key] ?? 0),
        })),
      }}
      columns={series.map((s) => ({
        label: s.label,
        cell: (index) => formatValue(data[index].values[s.key] ?? 0),
      }))}
      className={className}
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
    </ChartFrame>
  );
};
