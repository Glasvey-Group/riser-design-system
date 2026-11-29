import React from 'react';

/**
 * PageHeader — a page's title and the actions that belong to the whole page.
 *
 * New in v1.32.0, from Promo. Its screens had no header: the page began with whichever
 * panel came first, and the action that creates a record sat in a row of its own between
 * two panels, under whatever was open above it. On the campaigns screen that put Add
 * Campaign below a detail card, five figures and a ten-row grid. A page's own action is
 * where the page starts.
 *
 * It sits bare on the page ground, on the measure: pass `riser-measure riser-page` when it
 * is the first block (rule 14). It is not a Card. A title in a box is a panel, and the
 * panels are what the title is the title of.
 *
 *   back     a link to where this page came from, above the title: "All campaigns"
 *   label    a mono caps line above the title: "Overview"
 *   status   a StatusBadge beside the title, for a page about one record
 *   count    what the page holds, as a label with its noun under the title: "8 campaigns"
 *            (rule 6: never a bare number beside the title)
 *   actions  Buttons, the one that commits last (rule 9). Below 500px they share the
 *            page's width under the title, so each is a full thumb's target.
 *   children anything the whole page needs said once under its header: a Notice
 *
 * The create action here is `ink` with a leading Plus (rules 2 and 7) unless creating is
 * the view's commercial action.
 */

export interface PageHeaderProps {
  title: React.ReactNode;
  back?: React.ReactNode;
  label?: string;
  status?: React.ReactNode;
  count?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  back,
  label,
  status,
  count,
  actions,
  children,
  className = '',
}) => (
  <header className={['riser-page-header', className].filter(Boolean).join(' ')}>
    <div className="riser-page-header__bar">
      <div className="riser-page-header__heading">
        {back}
        {label ? <span className="riser-label">{label}</span> : null}
        <div className="riser-page-header__title-row">
          <h1 className="riser-h1 riser-page-header__title">{title}</h1>
          {status}
        </div>
        {count ? <span className="riser-label">{count}</span> : null}
      </div>
      {actions ? <div className="riser-page-header__actions">{actions}</div> : null}
    </div>
    {children}
  </header>
);
