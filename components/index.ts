/** Riser design system — component primitives. */

export { Icon } from './Icon';
export type { IconProps, IconSize, IconTone } from './Icon';

/* An event's when, where and tickets always carry the same three glyphs, so the
   screen states which fact it is and Fact picks the glyph — see rule 13. */
export { Fact } from './Fact';
export type { FactProps, FactKind, FactSize } from './Fact';

/* A brand mark is not an icon — see the note at the top of BrandMark.tsx. It is filled,
   it keeps its owner's geometry, and it is exempt from the stroke rules that make the
   Lucide set coherent. Size and colour it still obeys. */
export { BrandMark } from './BrandMark';
export type { BrandMarkProps, BrandName, BrandMarkSize } from './BrandMark';

/* A page's title and its own actions, bare on the page ground above its panels. */
export { PageHeader } from './PageHeader';
export type { PageHeaderProps } from './PageHeader';

export { SectionLabel } from './SectionLabel';
export type { SectionLabelProps } from './SectionLabel';

export { Button } from './Button';
export { FormActions } from './FormActions';
export type { FormActionsProps } from './FormActions';
export type { ButtonProps, ButtonVariant, ButtonSize } from './Button';

export { Card, CardHeader, CardFooter } from './Card';
export type { CardProps, CardTone, CardPadding } from './Card';

export { StatCard } from './StatCard';
export type { StatCardProps } from './StatCard';

/* Charts are ink and slate, told apart by how they are drawn, and read from their
   legend rather than a tooltip. Legend.tsx says what the four tones mean. */
export { Legend } from './Legend';
export type { LegendProps, LegendItem, ChartTone } from './Legend';

export { Meter } from './Meter';
export type { MeterProps, MeterSegment } from './Meter';

export { BarChart } from './BarChart';
export type { BarChartProps, BarChartSeries, BarChartDatum } from './BarChart';

export { LineChart } from './LineChart';
export type { LineChartProps, LineChartSeries, LineChartPoint, LineChartMark } from './LineChart';

export {
  StatusBadge,
  CAMPAIGN_STATUS,
  CAMPAIGN_STATUS_TONE,
  CAMPAIGN_STATUS_BY_NAME,
  TERMINAL_CAMPAIGN_STATUS_NAMES,
  DELIVERY_STATUS_TONE,
  campaignStatus,
  campaignStatusFromName,
  deliveryStatus,
} from './StatusBadge';
export type { StatusBadgeProps, StatusTone } from './StatusBadge';

export { Field, Input, Textarea, Select, SearchInput, Checkbox } from './Field';
export type { FieldProps, InputProps, SelectProps, SelectOption, SearchInputProps } from './Field';

export { Filter, ALL } from './Filter';
export type { FilterProps, FilterItem } from './Filter';

export { DataGrid, getColumnWidth } from './DataGrid';
export type { DataGridProps, DataGridQuery, ColumnConfig, ResponsiveBreakpoint, FilterOption } from './DataGrid';

export { Pagination } from './Pagination';
export type { PaginationProps } from './Pagination';

/* Two or three choices in view, one current: links where each is a page, buttons where
   it is not. Not Filter, which folds its choices into a menu, and not tabs. */
export { Segmented } from './Segmented';
export type { SegmentedProps, SegmentedItem, SegmentedTone } from './Segmented';

export { DetailView } from './DetailView';
export type { DetailViewProps, DetailField } from './DetailView';

export { DetailForm } from './DetailForm';
export type { DetailFormProps, FormField, FormFieldType } from './DetailForm';

/* Rule 12: a form or a detail opens in place, under its control. This is the region
   that grows. Modal below is for ConfirmModal and LoadingModal, nothing else. */
export { Expander } from './Expander';
export type { ExpanderProps } from './Expander';

export { Modal, ConfirmModal, LoadingModal } from './Modal';
export type { ModalProps, ConfirmModalProps, LoadingModalProps } from './Modal';

export { Loader, LoadingScreen, Skeleton } from './Loader';
export type { LoaderProps, LoaderVariant, LoadingScreenProps } from './Loader';

export { Notice } from './Notice';
export type { NoticeProps, NoticeTone } from './Notice';

export { NotificationStack } from './Notification';
export type { NotificationStackProps, NotificationItem, NotificationType } from './Notification';

export { Navbar } from './Navbar';

/* The ink band at the foot of every Riser site. Owns the skeleton and the treatment;
   every link arrives as a node the app built with its own router, the same seam Navbar
   uses for its logo. See the note at the top of Footer.tsx for what deliberately stays
   in the app. */
export { Footer, RISER_NETWORK } from './Footer';
export type { FooterProps, FooterColumn, FooterSocial } from './Footer';
export type { NavbarProps } from './Navbar';

export { Drawer, DrawerSection, DrawerLink } from './Drawer';
export type { DrawerProps, DrawerLinkProps } from './Drawer';

export { LogoLockup, LogoMark, LogoAppIcon } from './Logo';
export type { LogoProps, LogoVariant } from './Logo';

export { EventCard, EventCardSkeleton } from './EventCard';
export type { EventCardProps, EventCardVariant, EventCardMedia, EventCardSave } from './EventCard';

export { TicketCard } from './TicketCard';
export type { TicketCardProps, TicketSpec } from './TicketCard';

export { Dropzone } from './Dropzone';
export type { DropzoneProps } from './Dropzone';

export { EmptyState } from './EmptyState';
export type { EmptyStateProps } from './EmptyState';
