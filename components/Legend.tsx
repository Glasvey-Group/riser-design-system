import React from 'react';

/**
 * Legend — what each mark in a Meter or a BarChart stands for, and its figure.
 *
 * New with the charts (v1.32.0), from Promo's dashboard. A chart in this system is
 * drawn in ink and slate only, so a series is told apart by how it is drawn, never by
 * a hue: the identity has one signal colour and a chart does not get to spend it.
 *
 *   solid   an ink fill        the figure that counts: delivered, spent
 *   soft    a slate fill       the lesser or unconfirmed part: sent but not confirmed
 *   hollow  an ink outline     what did not happen: failed, bounced
 *   open    a dashed outline   not measured yet: pending, queued, a channel to come
 *
 * `open` is dashed because dashed marks measurement and specification (rule 4), and
 * something still to be measured is exactly that. There is no orange tone and no error
 * tone: a failed delivery is a count, not a broken field, and the red marks errors only
 * (rule 2).
 *
 * The legend is also where the figures are read. A chart here has no tooltip, because
 * nothing opens over the page (rule 12): the value sits beside its label, on the page.
 */

export type ChartTone = 'solid' | 'soft' | 'hollow' | 'open';

export interface LegendItem {
  label: string;
  tone?: ChartTone;
  /** The figure, already formatted. */
  value?: React.ReactNode;
  /** A second, quieter figure after the first: a share, "80%". */
  note?: React.ReactNode;
}

export interface LegendProps {
  items: LegendItem[];
  /** One item per line, figures aligned right. The default wraps along a row. */
  stacked?: boolean;
  className?: string;
}

export const Legend: React.FC<LegendProps> = ({ items, stacked = false, className = '' }) => (
  <ul className={['riser-legend', stacked && 'riser-legend--stacked', className].filter(Boolean).join(' ')}>
    {items.map((item) => (
      <li key={item.label} className="riser-legend__item">
        <span className={`riser-legend__swatch riser-chart-tone--${item.tone ?? 'solid'}`} aria-hidden="true" />
        <span className="riser-legend__label">{item.label}</span>
        {item.value != null ? <span className="riser-legend__value">{item.value}</span> : null}
        {item.note != null ? <span className="riser-legend__note">{item.note}</span> : null}
      </li>
    ))}
  </ul>
);
