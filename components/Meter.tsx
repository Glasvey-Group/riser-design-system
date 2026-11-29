import React from 'react';
import { Legend } from './Legend';
import type { ChartTone } from './Legend';

/**
 * Meter — one horizontal bar: how far along, or what a total is made of.
 *
 * New in v1.32.0, from Promo: a campaign's progress, the breakdown of its deliveries,
 * and a channel's share of the credits spent. Promo showed all three as bare figures
 * in StatCards, which gives the numbers and leaves the proportion to arithmetic.
 *
 * Square, flat, 8px: a rule that has been given a length. `value` and `max` draw one
 * solid fill. `segments` draws the parts of a whole side by side, each in its own tone
 * (see Legend for what the four tones mean), with a hairline of ground between them so
 * two fills never merge. A segment with a value is never drawn thinner than 2px: one
 * failure in ten thousand still has to be visible.
 *
 * `placeholder` draws an empty dashed track, for a measure that has nothing to report
 * yet. It is not a zero: a zero is a solid track with no fill.
 *
 * No orange. A view with a primary action has spent it (rule 1), and a meter sits on
 * views that have one.
 */

export interface MeterSegment {
  label: string;
  value: number;
  tone?: ChartTone;
}

export interface MeterProps {
  /** What is being measured. The accessible name, and it is never drawn. */
  label: string;
  value?: number;
  /** The whole. Defaults to 100 for `value`, and to the segments' sum for `segments`. */
  max?: number;
  segments?: MeterSegment[];
  /** `sm` is 4px, for a row in a list. */
  size?: 'sm' | 'md';
  /** Draw the segments' legend under the bar, each with its figure and share. */
  legend?: boolean;
  placeholder?: boolean;
  formatValue?: (value: number) => string;
  className?: string;
}

const defaultFormat = (value: number) => value.toLocaleString();

const share = (value: number, total: number) =>
  total > 0 ? `${Math.round((value / total) * 100)}%` : '0%';

export const Meter: React.FC<MeterProps> = ({
  label,
  value,
  max,
  segments,
  size = 'md',
  legend = false,
  placeholder = false,
  formatValue = defaultFormat,
  className = '',
}) => {
  const classes = [
    'riser-meter',
    size === 'sm' && 'riser-meter--sm',
    placeholder && 'riser-meter--placeholder',
    className,
  ].filter(Boolean).join(' ');

  if (placeholder) {
    return (
      <div className={classes} role="img" aria-label={`${label}: nothing to report yet`}>
        <div className="riser-meter__track" />
      </div>
    );
  }

  if (segments) {
    const sum = segments.reduce((total, segment) => total + Math.max(0, segment.value), 0);
    const whole = Math.max(max ?? sum, sum);
    const rest = whole - sum;
    const summary = segments
      .map((segment) => `${segment.label} ${formatValue(segment.value)}`)
      .join(', ');

    return (
      <div className={classes}>
        <div className="riser-meter__track" role="img" aria-label={`${label}: ${summary}`}>
          {segments.map((segment) =>
            segment.value > 0 ? (
              <span
                key={segment.label}
                className={`riser-meter__fill riser-chart-tone--${segment.tone ?? 'solid'}`}
                style={{ flexGrow: segment.value }}
              />
            ) : null
          )}
          {rest > 0 ? <span className="riser-meter__rest" style={{ flexGrow: rest }} /> : null}
        </div>
        {legend ? (
          <Legend
            items={segments.map((segment) => ({
              label: segment.label,
              tone: segment.tone,
              value: formatValue(segment.value),
              note: share(segment.value, whole),
            }))}
          />
        ) : null}
      </div>
    );
  }

  const whole = max ?? 100;
  const current = Math.min(Math.max(value ?? 0, 0), whole);

  return (
    <div
      className={classes}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={whole}
      aria-valuenow={current}
      aria-valuetext={`${formatValue(current)} of ${formatValue(whole)}`}
    >
      <div className="riser-meter__track">
        {current > 0 ? (
          <span className="riser-meter__fill riser-chart-tone--solid" style={{ flexGrow: current }} />
        ) : null}
        {whole - current > 0 ? (
          <span className="riser-meter__rest" style={{ flexGrow: whole - current }} />
        ) : null}
      </div>
    </div>
  );
};
