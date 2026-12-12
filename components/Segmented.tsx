import React from 'react';

/**
 * Segmented.
 *
 * Canonical source: the riser.events home page, whose two faces, Find events at `/` and
 * Sell tickets at `/sell`, are joined by a switch of two links, and the user dashboard,
 * which chooses between a few views of the same records. Both wanted a row of two or
 * three choices with one of them current, and neither had a component for it.
 *
 * It is not `Filter`. A filter hides its choices in a menu, which suits a long list
 * read one at a time; two or three choices that the visitor should see side by side,
 * and see which one they are on, belong in view. It is not tabs either: a tab swaps a
 * panel in place, and an item here may be a page of its own, with its own address,
 * that a visitor shares and comes back to.
 *
 * So an item is a link when it has an address and a button when it has not. When every
 * item is a link the row is a `nav` and the current one carries `aria-current="page"`;
 * otherwise it is a labelled group and a button says it is current with `aria-pressed`.
 * It holds no state of its own: the caller says which item is current, so a server
 * component can draw it.
 *
 * The items touch and share their rules. The current one is filled, ink on paper and
 * paper on ink, as `Button`'s `ink` and `paper` are; the others are `secondary`'s
 * hairline box. No item is orange: choosing where to look is not the view's commercial
 * action.
 */

export type SegmentedTone = 'paper' | 'ink';

export interface SegmentedItem {
  label: React.ReactNode;
  /** A link's address. An item without one is a button and takes onSelect. */
  href?: string;
  current?: boolean;
  onSelect?: () => void;
}

export interface SegmentedProps {
  /** What the row chooses between, for a screen reader. */
  label: string;
  items: SegmentedItem[];
  /** The ground the row stands on. Default `paper`. */
  tone?: SegmentedTone;
  /** Items share the row's width equally. Otherwise each is as wide as its words, 168px at least. */
  fill?: boolean;
  /** Your router's Link, for items with an href. Defaults to a plain anchor. */
  as?: React.ElementType;
  className?: string;
}

export const Segmented: React.FC<SegmentedProps> = ({
  label,
  items,
  tone = 'paper',
  fill = false,
  as: Tag = 'a',
  className = '',
}) => {
  const allLinks = items.length > 0 && items.every((item) => item.href !== undefined);
  const classes = [
    'riser-segmented',
    tone === 'ink' && 'riser-segmented--ink',
    fill && 'riser-segmented--fill',
    className,
  ].filter(Boolean).join(' ');

  const children = items.map((item, index) => {
    const itemClass = [
      'riser-segmented__item',
      item.current && 'riser-segmented__item--current',
    ].filter(Boolean).join(' ');

    if (item.href !== undefined) {
      return (
        <Tag
          key={index}
          href={item.href}
          aria-current={item.current ? 'page' : undefined}
          className={itemClass}
        >
          {item.label}
        </Tag>
      );
    }

    return (
      <button
        key={index}
        type="button"
        aria-pressed={!!item.current}
        onClick={item.onSelect}
        className={itemClass}
      >
        {item.label}
      </button>
    );
  });

  if (allLinks) {
    return <nav aria-label={label} className={classes}>{children}</nav>;
  }

  return <div role="group" aria-label={label} className={classes}>{children}</div>;
};
