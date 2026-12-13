import React from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { StatusBadge, StatusTone } from './StatusBadge';
import { Fact } from './Fact';
import { Button } from './Button';
import { Icon } from './Icon';

/**
 * EventCard.
 *
 * Canonical source: RiserEvents `components/ui/EventCard.tsx`. Its prop surface
 * had grown to 24 props, several of which were whole unfiltered collections
 * (`allTickets`, `allCities`, `allCountries`, `allLocations`, `allEventFeatures`)
 * that the card filtered itself in three useEffects — a presentational component
 * doing data joins on every render.
 *
 * That is resolved here: the card takes resolved strings. Do the joins in the
 * screen or the loader. `cardType`, `isDashboard`, `status`, `showDetails` and
 * `showSharing` collapse into `variant`, `status` and `detail`.
 *
 * The image runs full-bleed to the card edge, square, no radius and no inset.
 * The status badge sits on the image over an ink block — the one place a badge
 * gets a fill, because an underline will not read over a photograph.
 *
 * `media` says what the image is, and the card frames it. A `photo` is cropped to
 * fill a 3:2 frame. A `flyer` is artwork with words on it, so it is drawn whole in
 * a 4:5 frame, and one of another shape sits inside that frame on its ground.
 * riser.events draws every flyer whole and had to reach into the card from a page
 * stylesheet to do it. `EventCardSkeleton` takes the same prop, so a loading card
 * is the shape of the card that replaces it.
 *
 * A card given `onClick` is a control, and is focusable and operable from the
 * keyboard. It did not used to be: this rendered an <article> with a click
 * handler, so a list whose whole interaction is tapping a card was reachable by
 * mouse and touch only. RiserApp found it replacing a local card that had been a
 * real <button>, and had to wrap this one to avoid regressing. A <button> cannot
 * legally contain an <article>, so the semantics go on the article itself.
 *
 * `action` and `onClick` are mutually exclusive, and always were — `action` is
 * documented as the footer for a card that is *not* itself the link. Do not put
 * an interactive element in `action` on a card that also takes `onClick`: that
 * nests a control inside a control. Non-interactive footer content is fine.
 *
 * `save` adds a toggle over the image's top-right corner, and it is never inside
 * the card: a card that is a control cannot hold another. The card is drawn in a
 * wrapper, the article first and the toggle after it as its sibling, so Tab reaches
 * the card and then its toggle, and pressing the toggle never opens the card. The
 * wrapper is then the element the caller places, so `className` goes on it. The
 * toggle says its state with `aria-pressed`, so its `label` is the same words either
 * way ("Save Warehouse Series 04"). Its glyph is Bookmark, then BookmarkCheck once
 * saved, on a paper square that turns ink: icons are never filled, so the ground
 * changes, not the glyph's fill. Both are 44px, so nothing moves when it changes.
 */

export type EventCardVariant = 'event' | 'organizer' | 'brand';

/** What the image is: a `photo` fills a 3:2 frame, a `flyer` is drawn whole in a 4:5 one. */
export type EventCardMedia = 'photo' | 'flyer';

export interface EventCardProps {
  id: string;
  title: string;
  /** Resolved image URL. */
  image?: string | null;
  /** What `image` is. Default `photo`. */
  media?: EventCardMedia;
  /** Already formatted, e.g. "Fri 12 Sep, 9:00 PM". */
  date?: string;
  /** Already resolved, e.g. "Limelight, Belfast". */
  location?: string;
  /** Already formatted, e.g. "£12 – £28". */
  price?: string;
  description?: string;
  features?: string[];
  variant?: EventCardVariant;
  /** Shown as a badge on the image. Dashboard lists only. */
  status?: { label: string; tone: StatusTone };
  /** Show price, description and features. The old `showDetails`. */
  detail?: boolean;
  /**
   * Footer content. Omit for a card that is itself the link. Must not contain an
   * interactive element when `onClick` is also set — see the note above.
   */
  action?: React.ReactNode;
  /** Makes the whole card a control: clickable, focusable and keyboard-operable. */
  onClick?: (id: string) => void;
  /** Accessible name for the card as a control. Defaults to `title`. */
  label?: string;
  /**
   * A save toggle over the image's corner, beside the card rather than inside it.
   * `label` names the toggle and stays the same whether saved or not.
   */
  save?: EventCardSave;
  /** On the outermost element: the article, or the wrapper when `save` is set. */
  className?: string;
}

export interface EventCardSave {
  saved: boolean;
  onToggle: () => void;
  label: string;
}

export const EventCard: React.FC<EventCardProps> = ({
  id,
  title,
  image,
  media = 'photo',
  date,
  location,
  price,
  description,
  features = [],
  variant = 'event',
  status,
  detail = false,
  action,
  onClick,
  label,
  save,
  className = '',
}) => {
  const hasImage = Boolean(image && image !== 'null');

  /* Space scrolls the page by default and Enter does nothing on a non-button, so
     both are handled explicitly — that is the whole of what `role="button"`
     promises a screen-reader user, and the browser supplies none of it here. */
  const activate = onClick
    ? (event: React.KeyboardEvent<HTMLElement>) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick(id);
        }
      }
    : undefined;

  const card = (
    <article
      className={['riser-event-card', media === 'flyer' && 'riser-event-card--flyer', !save && className].filter(Boolean).join(' ')}
      onClick={onClick ? () => onClick(id) : undefined}
      onKeyDown={activate}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? label || title : undefined}
    >
      <div className="riser-event-card__media">
        {hasImage ? (
          <img src={image as string} alt="" loading="lazy" />
        ) : (
          <div className="riser-event-card__placeholder" aria-hidden />
        )}
        {status ? (
          <span className="riser-event-card__badge">
            <StatusBadge tone={status.tone} onImage>{status.label}</StatusBadge>
          </span>
        ) : null}
      </div>

      <div className="riser-event-card__body">
        <h3 className="riser-event-card__title">{title}</h3>

        {(location || date) && (
          <div className="riser-event-card__meta">
            {location ? (
              <Fact kind="where" size={16} className="riser-event-card__meta-item">{location}</Fact>
            ) : null}
            {date ? (
              <Fact kind="when" size={16} className="riser-event-card__meta-item">{date}</Fact>
            ) : null}
          </div>
        )}

        {detail && price ? (
          <Fact kind="tickets" size={16} className="riser-event-card__price">{price}</Fact>
        ) : null}

        {detail && description ? (
          <p className="riser-event-card__description">{description}</p>
        ) : null}

        {detail && variant === 'event' && features.length > 0 ? (
          <div className="riser-event-card__features">
            {features.map((feature) => (
              <span key={feature} className="riser-label">{feature}</span>
            ))}
          </div>
        ) : null}
      </div>

      {action ? <div className="riser-event-card__footer">{action}</div> : null}
    </article>
  );

  if (!save) return card;

  return (
    <div className={['riser-event-card-wrap', className].filter(Boolean).join(' ')}>
      {card}
      <Button
        variant={save.saved ? 'ink' : 'paper'}
        className="riser-event-card__save"
        aria-pressed={save.saved}
        aria-label={save.label}
        onClick={save.onToggle}
        icon={<Icon as={save.saved ? BookmarkCheck : Bookmark} />}
      />
    </div>
  );
};

/** Placeholder card for a loading grid. Matches EventCard's shape exactly: pass the `media` the cards will have. */
export const EventCardSkeleton: React.FC<{ media?: EventCardMedia }> = ({ media = 'photo' }) => (
  <div className="riser-event-card" aria-hidden>
    <div className={`riser-skeleton riser-skeleton--${media === 'flyer' ? 'flyer' : 'media'}`} />
    <div className="riser-event-card__body">
      <span className="riser-skeleton riser-skeleton--title" style={{ width: '70%' }} />
      <span className="riser-skeleton riser-skeleton--text" style={{ width: '50%' }} />
      <span className="riser-skeleton riser-skeleton--text" style={{ width: '40%' }} />
    </div>
  </div>
);
