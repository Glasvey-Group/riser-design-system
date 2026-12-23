'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Expander } from './Expander';
import { Filter, FilterItem, ALL } from './Filter';
import { SearchInput } from './Field';
import { Icon } from './Icon';

/**
 * DataGrid.
 *
 * Canonical source: RiserEvents `components/ui/DataGrid/DataGrid.tsx`. Its prop
 * contract is kept exactly, including the `responsive` breakpoint algorithm,
 * which both codebases depend on and which is not a styling detail — it decides
 * which columns exist at a given width.
 *
 * Promo's copy (components/DataGrid/DataGrid.tsx) was identical except that it
 * fetched the current user's team membership inside the component and rendered a
 * "Operating as a {organizer} Team Member" banner above the grid. That is folded
 * in as the `notice` prop rather than a second component — and the fetching
 * stays in the screen, where it belongs, instead of inside a presentational
 * grid. Promo's credit screen rendered the same banner inline; it now uses the
 * same Notice component.
 *
 * Layout notes:
 *   - Rows are separated by hairlines. No zebra fill, no cell borders.
 *   - The header row is mono caps over a 2px ink rule.
 *   - Rows carry a leading gutter so that rule has somewhere to sit; without it the
 *     first column reads as flush against the orange and looks like a defect.
 *   - The active row is marked by a 2px orange rule on its leading edge. That is
 *     the view's one orange thing when a grid row is selected.
 *   - Below 500px the grid becomes stacked records, each cell labelled by its
 *     column via `data-label`.
 *
 * Since v1.37.0 a list the server pages can be searched, filtered and sorted by the server
 * too (`onQueryChange`), and a row can open in place under itself (`renderOpen`, rule 12).
 * Both came from the organiser's Sales page, whose orders are too many to hold in a browser
 * and too long to read in a row. A grid given neither is what it was.
 */

export interface ResponsiveBreakpoint {
  /** Screen width in pixels, read as a min-width. */
  breakpoint: number;
  /** Column width as a percentage. 0 hides the column at this width. */
  width: number;
}

export interface ColumnConfig {
  label: string;
  key: string;
  render?: (value: any, row: any) => React.ReactNode;
  sortable?: boolean;
  /** The direction the header's first press gives; the second gives the other, the third
   *  none. Default 'asc'. 'desc' suits a figure or a date, where the biggest or the newest
   *  is what the reader is after. */
  sortFirst?: 'asc' | 'desc';
  /** Set in mono with tabular figures. For counts, money, dates, IDs. */
  data?: boolean;
  /**
   * Breakpoints behave like CSS min-width: each applies from that width upward.
   * [{breakpoint: 1200, width: 15}, {breakpoint: 960, width: 20}, {breakpoint: 0, width: 0}]
   *   ≥1200px → 15%   960–1199px → 20%   <960px → hidden
   * A column with no `responsive` entry is hidden at every width.
   */
  responsive?: ResponsiveBreakpoint[];
}

export interface FilterOption extends FilterItem {}

/** What the reader has asked the grid for. */
export interface DataGridQuery {
  /** Trimmed. Empty when nothing is searched for. */
  search: string;
  /** The chosen filter's id, or `ALL`. */
  filterId: string;
  /** Null, with the direction, when no column is sorted. */
  sortKey: string | null;
  sortDirection: 'asc' | 'desc' | null;
}

export interface DataGridProps {
  title: string;
  columns: ColumnConfig[];
  data: any[];
  /** Items per page. With `showPagination` it only computes the page count and the parent
   *  slices the data; with `paginate` the grid slices. */
  pageSize?: number;
  showPagination?: boolean;
  /**
   * The grid pages the rows it is given. Pass every row: search, the filter and sorting
   * act on all of them, and the grid then shows one page and counts what matched. Use it
   * whenever the rows are all in the browser. `showPagination` is for a list the server
   * pages, where the grid only ever holds one page, so its search and sort can only reach
   * that page. Promo's campaigns grid did exactly that: five rows held, the whole list
   * counted, and a search that looked through the five.
   */
  paginate?: boolean;
  /** Total items in the database, not in `data`. */
  totalCount?: number;
  /**
   * What the count under the title counts, singular and plural: ['campaign', 'campaigns']
   * reads "24 CAMPAIGNS". Without it the count is of results.
   */
  countNoun?: [string, string];
  /**
   * How the count is written. Without it the count is in the locale of whatever draws it,
   * and a server and a browser can differ, which fails hydration. A grid drawn on the
   * server passes one that does not depend on the runtime's locale.
   */
  formatCount?: (count: number) => string;
  /** 1-indexed. */
  activePageNumber?: number;
  onPageChange?: (pageIndex: number) => void;
  emptyMessage?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  filterOptions?: FilterOption[];
  /** Key on each row holding the filter id. */
  filterKey?: string;
  filterLabel?: string;
  /** Row id to mark as selected. */
  activeId?: string;
  /** Row click handler. Falls back to navigating to `row.baseUrl` when omitted. */
  onRowClick?: (row: any) => void;
  /**
   * Advisory bar above the grid. This is Promo's "Operating as a team member"
   * banner, passed in rather than fetched here.
   */
  notice?: React.ReactNode;
  /** Where the grid becomes stacked records: below 500px ('sm', the default), or below
   *  768px ('md') for a grid whose rows hold controls — a time, a select, an order — that
   *  cannot share a tablet's row at a usable width. */
  stack?: 'sm' | 'md';
  /**
   * How a row is drawn once the grid has stacked. Without it a stacked row is its cells,
   * one a line, each under its column's label, which reads as a form. With it the row is
   * whatever this returns: the record's name first, its status beside it, what matters
   * under that, its actions last. The table above the stack breakpoint is unchanged. A
   * record is still a row between hairlines, not a box (rule 4).
   */
  renderRecord?: (row: any) => React.ReactNode;
  /**
   * The caller's server answers search, the filter and sorting: the grid draws `data` as it
   * is given and only reports what was asked. A search is reported 300ms after the last
   * key, a filter or a sort at once, and the same query never twice. Going back to page one
   * is the caller's, since it holds the page. Use it with `showPagination`, not `paginate`.
   */
  onQueryChange?: (query: DataGridQuery) => void;
  /** The sort in force before anyone presses a header. */
  defaultSort?: { key: string; direction: 'asc' | 'desc' };
  /** The caller's own controls, drawn before the filter and the search field. */
  controls?: React.ReactNode;
  /** A page is loading. The rows stay drawn; an empty grid still shows its message. */
  busy?: boolean;
  /**
   * The caller's read for the current query failed, and the caller says so itself, in
   * `notice`. An empty grid then draws neither "No results for …" nor `emptyMessage`, since
   * neither is known to be true. Rows it is given are drawn as ever.
   */
  failed?: boolean;
  /** The id of the row that is open. The caller holds it, so each row needs an `id`. */
  openId?: string | null;
  /** The row to open, or null when the open one is closed. */
  onOpenChange?: (id: string | null) => void;
  /**
   * What a row opens to show, in place under itself (rule 12). Each row then ends in a
   * button that opens it. Called only for the open row, and for one still closing.
   */
  renderOpen?: (row: any) => React.ReactNode;
  /** The name of the row's button: "Order R-1042". Without it every one is "Details". */
  openLabel?: (row: any) => string;
  className?: string;
}

const useWindowWidth = () => {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const update = () => setWidth(window.innerWidth);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return width;
};

/** Unchanged from Events. Exported so screens can reason about visibility. */
export const getColumnWidth = (column: ColumnConfig, currentWidth: number): number | null => {
  if (!column.responsive || column.responsive.length === 0) return null;

  const sorted = [...column.responsive].sort((a, b) => b.breakpoint - a.breakpoint);
  const match = sorted.find((bp) => currentWidth >= bp.breakpoint);

  if (match) return match.width === 0 ? null : match.width;
  if (sorted.length === 1) return null;

  const smallest = sorted[sorted.length - 1];
  return smallest.width === 0 ? null : smallest.width;
};

const SEARCH_DELAY = 300;

const sameQuery = (a: DataGridQuery, b: DataGridQuery) =>
  a.search === b.search && a.filterId === b.filterId
  && a.sortKey === b.sortKey && a.sortDirection === b.sortDirection;

interface OpenableRowProps extends React.HTMLAttributes<HTMLDivElement> {
  open: boolean;
  label: string;
  /** How many cells the row has, for the panel's one cell to span. */
  span: number;
  onToggle: () => void;
  renderPanel: () => React.ReactNode;
}

/** A row, the button at its end and the panel under it. */
const OpenableRow: React.FC<OpenableRowProps> = ({ open, label, span, onToggle, renderPanel, children, ...row }) => {
  const panelId = useId();
  // A closed panel draws nothing, so a page of rows does not ask for every row's detail.
  // What it held stays until it has finished closing.
  const [drawn, setDrawn] = useState(open);
  if (open && !drawn) setDrawn(true);

  return (
    <>
      <div {...row}>
        {children}
        <div role="cell" className="riser-grid__toggle-cell">
          <button
            type="button"
            className="riser-grid__toggle"
            aria-label={label}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={onToggle}
          >
            <Icon as={open ? ChevronUp : ChevronDown} size={16} />
          </button>
        </div>
      </div>
      {/* A row of its own, because a table holds only rows. Closed, it is not there to be
          counted as one. */}
      <div role="row" aria-hidden={!open || undefined}>
        <div role="cell" aria-colspan={span}>
          <Expander id={panelId} open={open} onClosed={() => setDrawn(false)}>
            {drawn ? <div className="riser-grid__open">{renderPanel()}</div> : null}
          </Expander>
        </div>
      </div>
    </>
  );
};

export const DataGrid: React.FC<DataGridProps> = ({
  title,
  columns,
  data,
  pageSize = 10,
  showPagination = false,
  paginate = false,
  totalCount = 0,
  countNoun = ['result', 'results'],
  formatCount,
  activePageNumber = 1,
  onPageChange,
  emptyMessage = 'No data available',
  searchable = true,
  searchPlaceholder = 'Search',
  filterOptions = [],
  filterKey = 'filterId',
  filterLabel = 'Filter',
  activeId,
  onRowClick,
  notice,
  stack = 'sm',
  renderRecord,
  onQueryChange,
  defaultSort,
  controls,
  busy,
  failed = false,
  openId,
  onOpenChange,
  renderOpen,
  openLabel,
  className = '',
}) => {
  const [query, setQuery] = useState('');
  const [ownPage, setOwnPage] = useState(1);
  const [sortColumn, setSortColumn] = useState<string | null>(defaultSort?.key ?? null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>(defaultSort?.direction ?? 'asc');
  const [selectedFilterId, setSelectedFilterId] = useState<string>(ALL);
  const windowWidth = useWindowWidth();

  const hasFilter = filterOptions.length > 0;
  const serverAnswers = Boolean(onQueryChange);

  const asked: DataGridQuery = {
    search: query.trim(),
    filterId: selectedFilterId,
    sortKey: sortColumn,
    sortDirection: sortColumn ? sortDirection : null,
  };
  const reported = useRef(asked);
  const pendingReport = useRef<number | undefined>(undefined);
  // The latest handler, so a report made after a wait does not call one from an old render.
  const onQueryChangeRef = useRef(onQueryChange);
  useEffect(() => {
    onQueryChangeRef.current = onQueryChange;
  });
  useEffect(() => () => window.clearTimeout(pendingReport.current), []);

  /* A filter or a sort takes a search still waiting along with it. */
  const report = (change: Partial<DataGridQuery>, delay = 0) => {
    if (!serverAnswers) return;
    window.clearTimeout(pendingReport.current);
    const next = { ...asked, ...change };
    const send = () => {
      if (sameQuery(next, reported.current)) return;
      reported.current = next;
      onQueryChangeRef.current?.(next);
    };
    if (delay > 0) pendingReport.current = window.setTimeout(send, delay);
    else send();
  };

  /* A grid inside a form section is titled by the section: with no title, search or
     filter of its own it draws no header, rather than an empty heading and 16px under it. */
  const hasHeader = Boolean(title) || searchable || hasFilter || Boolean(controls);

  const visibleColumns = useMemo(() => {
    if (windowWidth === 0) return columns;
    return columns.filter((column) => {
      const width = getColumnWidth(column, windowWidth);
      return width !== null && width > 0;
    });
  }, [columns, windowWidth]);

  // A row's cells, its button's among them. Stacked with `renderRecord`, the record is the
  // only other one drawn.
  const isStacked = windowWidth > 0 && windowWidth <= (stack === 'md' ? 768 : 500);
  const rowSpan = isStacked && renderRecord ? 2 : visibleColumns.length + 1;

  const filtered = useMemo(() => {
    if (serverAnswers) return data;
    let result = data;

    if (hasFilter && selectedFilterId !== ALL) {
      result = result.filter((row) => row[filterKey] === selectedFilterId);
    }

    if (query.trim()) {
      const needle = query.toLowerCase().trim();
      result = result.filter((row) => {
        if (row.keywords) {
          const keywords = Array.isArray(row.keywords)
            ? row.keywords.join(' ').toLowerCase()
            : String(row.keywords).toLowerCase();
          if (keywords.includes(needle)) return true;
        }
        return visibleColumns.some((column) => {
          const value = row[column.key];
          if (value === null || value === undefined) return false;
          return String(value).toLowerCase().includes(needle);
        });
      });
    }

    return result;
  }, [data, query, visibleColumns, hasFilter, selectedFilterId, filterKey, serverAnswers]);

  const sorted = useMemo(() => {
    if (serverAnswers || !sortColumn) return filtered;
    if (!visibleColumns.some((column) => column.key === sortColumn)) return filtered;

    return [...filtered].sort((a, b) => {
      const left = a[sortColumn];
      const right = b[sortColumn];
      if (left === null || left === undefined) return 1;
      if (right === null || right === undefined) return -1;

      // Two numbers compare as numbers: as strings, 10 sorts before 9.
      const l = typeof left === 'number' && typeof right === 'number' ? left : String(left).toLowerCase();
      const r = typeof left === 'number' && typeof right === 'number' ? right : String(right).toLowerCase();
      const comparison = l < r ? -1 : l > r ? 1 : 0;
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [filtered, sortColumn, sortDirection, visibleColumns, serverAnswers]);

  const paged = paginate || showPagination;
  // Paging its own rows, the grid counts what matched; paged by the server, what it is told.
  const count = paginate ? sorted.length : totalCount;
  const totalPages = paged && pageSize > 0 ? Math.ceil(count / pageSize) : 0;
  // Clamped rather than reset when the rows change: a row that updates in place (a running
  // campaign's status) must not throw the reader back to page one.
  const currentPage = paginate ? Math.min(ownPage, Math.max(totalPages, 1)) : showPagination ? activePageNumber : 1;
  const rows = paginate ? sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize) : sorted;
  const noResults = query.trim().length > 0 && sorted.length === 0;
  // Of its own rows, none at all is an empty list whatever is typed. Of a server's, none may
  // be the search's doing.
  const isEmpty = data.length === 0 && !(serverAnswers && noResults);

  // A new search, filter or order starts from its first page.
  useEffect(() => {
    setOwnPage(1);
  }, [query, selectedFilterId, sortColumn, sortDirection]);

  const columnStyle = (column: ColumnConfig) => {
    const width = getColumnWidth(column, windowWidth);
    if (width === null || width === 0) return { display: 'none' as const };
    return { width: `${width}%` };
  };

  const sortBy = (key: string | null, direction: 'asc' | 'desc') => {
    setSortColumn(key);
    setSortDirection(direction);
    report({ sortKey: key, sortDirection: key ? direction : null });
  };

  // One press per step: the column's first direction (ascending unless it says otherwise),
  // then the other, then unsorted.
  const cycleSort = ({ key, sortFirst = 'asc' }: ColumnConfig) => {
    if (sortColumn !== key) sortBy(key, sortFirst);
    else if (sortDirection === sortFirst) sortBy(key, sortFirst === 'asc' ? 'desc' : 'asc');
    else sortBy(null, sortDirection);
  };

  const handleRowClick = (row: any, event: React.MouseEvent) => {
    const target = event.target as HTMLElement;
    if (target.closest('button, a, [role="button"]')) return;
    if (onRowClick) { onRowClick(row); return; }
    if (row.baseUrl && typeof window !== 'undefined') window.location.assign(row.baseUrl);
  };

  const pageNumbers = useMemo(() => {
    const pages: (number | '…')[] = [];
    const maxVisible = 5;
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i += 1) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (currentPage <= 3) {
      for (let i = 2; i <= 4; i += 1) pages.push(i);
      pages.push('…', totalPages);
    } else if (currentPage >= totalPages - 2) {
      pages.push('…');
      for (let i = totalPages - 3; i <= totalPages; i += 1) pages.push(i);
    } else {
      pages.push('…');
      for (let i = currentPage - 1; i <= currentPage + 1; i += 1) pages.push(i);
      pages.push('…', totalPages);
    }
    return pages;
  }, [totalPages, currentPage]);

  const goTo = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    if (paginate) setOwnPage(page);
    onPageChange?.(page);
  };

  return (
    <div
      className={['riser-grid', stack === 'md' && 'riser-grid--stack-md', renderRecord && 'riser-grid--records', renderOpen && 'riser-grid--openable', className]
        .filter(Boolean).join(' ')}
    >
      {hasHeader ? (
      <div className="riser-grid__header">
        <div className="riser-grid__heading">
          <h2 className="riser-grid__title">{title}</h2>
          {paged && count > 0 ? (
            <span className="riser-grid__count">{formatCount ? formatCount(count) : count.toLocaleString()} {count === 1 ? countNoun[0] : countNoun[1]}</span>
          ) : null}
        </div>

        <div className="riser-grid__controls">
          {controls}
          {hasFilter ? (
            <Filter
              items={filterOptions}
              selectedId={selectedFilterId}
              onChange={(id) => { setSelectedFilterId(id); report({ filterId: id }); }}
              label={filterLabel}
            />
          ) : null}
          {searchable ? (
            <SearchInput
              value={query}
              placeholder={searchPlaceholder}
              onChange={(event) => {
                setQuery(event.target.value);
                report({ search: event.target.value.trim() }, SEARCH_DELAY);
              }}
              aria-label={`Search ${title}`}
            />
          ) : null}
        </div>
      </div>
      ) : null}

      {notice}

      {failed && (isEmpty || noResults) ? null : isEmpty ? (
        <div className="riser-grid__empty" aria-busy={busy || undefined}>
          <p className="riser-label">{emptyMessage}</p>
        </div>
      ) : noResults ? (
        <div className="riser-grid__empty" aria-busy={busy || undefined}>
          <p className="riser-label">No results for “{query}”</p>
        </div>
      ) : (
        <>
          <div className="riser-grid__table" role="table">
            <div className={['riser-grid__head-row', renderOpen && 'riser-grid__openable'].filter(Boolean).join(' ')} role="row">
              {visibleColumns.map((column) => (
                <div
                  key={column.key}
                  role="columnheader"
                  className={[
                    'riser-grid__head-cell',
                    column.sortable && 'riser-grid__head-cell--sortable',
                  ].filter(Boolean).join(' ')}
                  style={columnStyle(column)}
                  aria-sort={
                    sortColumn === column.key
                      ? sortDirection === 'asc' ? 'ascending' : 'descending'
                      : undefined
                  }
                >
                  {column.sortable ? (
                    /* The whole cell is one button (rule 8). It was two arrow buttons 9px by
                       5px, the only way to sort, and on a tablet no finger could land one. The
                       arrows stay as the state; aria-sort on the header says it aloud. */
                    <button
                      type="button"
                      className="riser-grid__sort-btn"
                      onClick={() => cycleSort(column)}
                    >
                      <span>{column.label}</span>
                      <span className="riser-grid__sort" aria-hidden>
                        <svg
                          className={sortColumn === column.key && sortDirection === 'asc' ? 'riser-grid__sort-arrow--active' : undefined}
                          width="9" height="5" viewBox="0 0 9 5"
                        ><path d="M0 5 4.5 0 9 5Z" fill="currentColor" /></svg>
                        <svg
                          className={sortColumn === column.key && sortDirection === 'desc' ? 'riser-grid__sort-arrow--active' : undefined}
                          width="9" height="5" viewBox="0 0 9 5"
                        ><path d="M0 0 4.5 5 9 0Z" fill="currentColor" /></svg>
                      </span>
                    </button>
                  ) : (
                    <span>{column.label}</span>
                  )}
                </div>
              ))}
              {renderOpen ? <div role="columnheader" aria-label="Details" className="riser-grid__toggle-cell" /> : null}
            </div>

            <div className="riser-grid__body" aria-busy={busy || undefined}>
              {rows.map((row, rowIndex) => {
                const isActive = Boolean(activeId) && row.id === activeId;
                const clickable = Boolean(onRowClick || row.baseUrl);
                const isOpen = Boolean(renderOpen) && openId != null && String(row.id) === openId;
                const rowProps = {
                  role: 'row',
                  className: [
                    'riser-grid__row',
                    clickable && 'riser-grid__row--clickable',
                    isActive && 'riser-grid__row--active',
                    renderOpen && 'riser-grid__openable',
                    isOpen && 'riser-grid__row--open',
                  ].filter(Boolean).join(' '),
                  onClick: (event: React.MouseEvent) => handleRowClick(row, event),
                };
                const cells = (
                  <>
                    {visibleColumns.map((column) => (
                      <div
                        key={column.key}
                        role="cell"
                        className={['riser-grid__cell', column.data && 'riser-grid__cell--data']
                          .filter(Boolean).join(' ')}
                        style={columnStyle(column)}
                        data-label={column.label}
                      >
                        {column.render ? column.render(row[column.key], row) : row[column.key] ?? ''}
                      </div>
                    ))}
                    {renderRecord ? <div role="cell" className="riser-grid__record">{renderRecord(row)}</div> : null}
                  </>
                );
                return renderOpen ? (
                  <OpenableRow
                    key={row.id ?? rowIndex}
                    {...rowProps}
                    open={isOpen}
                    label={openLabel?.(row) ?? 'Details'}
                    span={rowSpan}
                    onToggle={() => onOpenChange?.(isOpen ? null : String(row.id))}
                    renderPanel={() => renderOpen(row)}
                  >
                    {cells}
                  </OpenableRow>
                ) : (
                  <div key={row.id ?? rowIndex} {...rowProps}>{cells}</div>
                );
              })}
            </div>
          </div>

          {paged && totalPages > 1 ? (
            <nav className="riser-pagination" aria-label={`${title} pagination`}>
              <button
                type="button"
                className="riser-pagination__page riser-pagination__step"
                onClick={() => goTo(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Prev
              </button>

              <div className="riser-pagination__pages">
                {pageNumbers.map((page, index) =>
                  page === '…' ? (
                    <span key={`gap-${index}`} className="riser-pagination__ellipsis">…</span>
                  ) : (
                    <button
                      key={page}
                      type="button"
                      className={[
                        'riser-pagination__page',
                        page === currentPage && 'riser-pagination__page--active',
                      ].filter(Boolean).join(' ')}
                      onClick={() => goTo(page)}
                      aria-current={page === currentPage ? 'page' : undefined}
                    >
                      {page}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                className="riser-pagination__page riser-pagination__step"
                onClick={() => goTo(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </nav>
          ) : null}
        </>
      )}
    </div>
  );
};
