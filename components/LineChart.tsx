'use client';

import React, { useMemo, useState } from 'react';
import { ChartFrame, defaultFormat, niceMax } from './ChartFrame';
import type { ChartReading } from './ChartFrame';

/**
 * LineChart — a running figure over time: tickets sold so far, day by day.
 *
 * New in v1.37.0, from the organiser's Sales page, where it sits above a BarChart of the
 * same days. It is that chart's frame with a line in it, so the axis, the ticks, the
 * readout and the way a place is chosen are BarChart's own (ChartFrame.tsx), and a point
 * stands over the middle of the column for its day.
 *
 * Straight segments between the figures there are: a curve would draw values nobody
 * measured. A null is a gap, so a second series can start later or stop early. The line
 * is an SVG stretched over the plot that keeps its stroke width; anything that must stay
 * square, a chosen point or one with a gap on both sides, is an element over it.
 *
 * Reading a figure is BarChart's too, except that the readout shows each series' last
 * value, not a total, until a point is chosen: a running figure does not add up.
 */

export interface LineChartSeries {
  key: string;
  label: string;
  /** `solid` is ink, the figure that counts. `soft` is slate, what it is compared with. */
  tone?: 'solid' | 'soft';
  /** A projection: not measured yet, so its legend swatch is the `open` one. */
  dashed?: boolean;
}

export interface LineChartPoint {
  /** The point's name: a date, "27 Nov". Shown on the axis and in the readout. */
  label: string;
  /** Zero or more. Null, or a missing key, breaks the line. */
  values: Record<string, number | null>;
}

export interface LineChartMark {
  /** The point it stands under, by its place in `data`. */
  index: number;
  /** What happened: "Shared on Instagram". Read out when its point is chosen. */
  label: string;
}

export interface LineChartProps {
  /** What the chart shows. Its accessible name; draw a visible heading yourself. */
  title: string;
  series: LineChartSeries[];
  data: LineChartPoint[];
  marks?: LineChartMark[];
  /** The readout's heading while no point is chosen: "So far". */
  periodLabel?: string;
  /** Label every nth point on the axis. Defaults to five labels at most. A last label
      with less than a full interval after it is left out. */
  tickEvery?: number;
  formatValue?: (value: number) => string;
  /** Shown in the plot when there is no value above zero. */
  emptyMessage?: string;
  className?: string;
}

/** Where a series has no value the readout draws a dash, which many screen readers skip, so
    the words are there to be read. The hidden table holds the words alone. */
const NO_VALUE = 'No value';
const noValueDrawn = (
  <>
    <span aria-hidden="true">–</span>
    <span className="riser-visually-hidden">{NO_VALUE}</span>
  </>
);

const lengthOf = (value: React.ReactNode) => (typeof value === 'string' ? value.length : 1);

/**
 * The readings that decide how tall the readout can get: the one at rest; one made of the
 * widest label and the widest figures, which stands for every point without a mark, as both
 * are mono and as wide as they are long; and each one with a mark, because a mark's name is
 * set in a proportional face and only the browser knows where it wraps.
 */
const tallestReadings = (rest: ChartReading, points: ChartReading[]): ChartReading[] => {
  const widest = points.reduce<ChartReading>(
    (most, point) => ({
      label: point.label.length > most.label.length ? point.label : most.label,
      legend: most.legend.map((item, at) =>
        lengthOf(point.legend[at].value) > lengthOf(item.value) ? point.legend[at] : item
      ),
    }),
    rest
  );
  return [rest, widest, ...points.filter((point) => point.note)];
};

const percent = (ratio: number) => Number((ratio * 100).toFixed(2));

export const LineChart: React.FC<LineChartProps> = ({
  title,
  series,
  data,
  marks = [],
  periodLabel = 'Latest',
  tickEvery,
  formatValue = defaultFormat,
  emptyMessage = 'Nothing to show for this period',
  className = '',
}) => {
  const [active, setActive] = useState<number | null>(null);

  const { top, isEmpty, lines } = useMemo(() => {
    const tallest = data.reduce(
      (most, point) => series.reduce((m, s) => Math.max(m, point.values[s.key] ?? 0), most),
      0
    );
    const axisTop = niceMax(tallest);

    return {
      top: axisTop,
      isEmpty: tallest === 0,
      lines: series.map((s) => {
        const values = data.map((point) => point.values[s.key] ?? null);
        const segments: string[] = [];
        const alone: number[] = [];
        values.forEach((value, index) => {
          if (value == null) return;
          const joined = index > 0 && values[index - 1] != null;
          if (!joined && (values[index + 1] ?? null) == null) alone.push(index);
          else {
            const x = percent((index + 0.5) / data.length);
            segments.push(`${joined ? 'L' : 'M'}${x} ${percent(1 - value / axisTop)}`);
          }
        });
        return {
          ...s,
          tone: s.tone ?? 'solid',
          values,
          path: segments.join(''),
          alone,
          last: values.reduce((latest, value) => value ?? latest, null),
        };
      }),
    };
  }, [data, series]);

  const left = (index: number) => `${percent((index + 0.5) / data.length)}%`;
  const format = <T,>(value: number | null, missing: T) => (value == null ? missing : formatValue(value));
  const marksAt = (index: number) =>
    marks.filter((mark) => mark.index === index).map((mark) => mark.label).join(', ');

  /* Data can shrink under a chosen point when a page refreshes. */
  const chosen = active != null && active < data.length ? active : null;

  const readingAt = (index: number | null): ChartReading => ({
    label: index != null ? data[index].label : periodLabel,
    note: index != null ? marksAt(index) : undefined,
    legend: lines.map((line) => ({
      label: line.label,
      tone: line.dashed ? 'open' : line.tone,
      value: format(index != null ? line.values[index] : line.last, noValueDrawn),
    })),
  });

  return (
    <ChartFrame
      title={title}
      part="point"
      labels={data.map((point) => point.label)}
      top={top}
      tickEvery={tickEvery}
      onActiveChange={setActive}
      emptyMessage={isEmpty ? emptyMessage : undefined}
      reading={readingAt(chosen)}
      heldReadings={marks.length > 0 ? tallestReadings(readingAt(null), data.map((_, index) => readingAt(index))) : undefined}
      columns={[
        ...lines.map((line) => ({ label: line.label, cell: (index: number) => format(line.values[index], NO_VALUE) })),
        ...(marks.length > 0 ? [{ label: 'Marks', cell: marksAt }] : []),
      ]}
      className={['riser-chart--line', className].filter(Boolean).join(' ')}
    >
      {chosen != null ? <span className="riser-chart__chosen" style={{ left: left(chosen) }} /> : null}

      {isEmpty ? null : (
        <svg className="riser-chart__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {lines.map((line) =>
            line.path ? (
              <path
                key={line.key}
                className={['riser-chart__line', `riser-chart__line--${line.tone}`, line.dashed && 'riser-chart__line--dashed']
                  .filter(Boolean).join(' ')}
                d={line.path}
              />
            ) : null
          )}
        </svg>
      )}

      {isEmpty ? null : lines.map((line) =>
        line.values.map((value, index) =>
          value != null && (index === chosen || line.alone.includes(index)) ? (
            <span
              key={`${line.key}-${index}`}
              className={`riser-chart__point riser-chart-tone--${line.tone}`}
              style={{ left: left(index), bottom: `${percent(value / top)}%` }}
            />
          ) : null
        )
      )}

      {data.map((point, index) =>
        marks.some((mark) => mark.index === index) ? (
          <span key={`${point.label}-${index}`} className="riser-chart__mark" style={{ left: left(index) }} />
        ) : null
      )}
    </ChartFrame>
  );
};
