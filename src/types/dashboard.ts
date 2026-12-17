/**
 * Optional extra panels below the overview. The overview's own parts
 * (greeting, attention strip, month so far, report, web team, site health)
 * are always shown and aren't listed here.
 */
export type WidgetType = 'tutorials' | 'contentEditors';

export interface TutorialVideo {
  title: string;
  url: string;
  category?: string;
  description?: string;
}

/**
 * Unified dashboard link. Without a description renders as a compact pill
 * (the former Quick Action). With a description renders as a resource card
 * (the former Helpful Link).
 */
export interface DashboardLink {
  label: string;
  url: string;
  emoji?: string;
  description?: string;
}

export interface ContentEditor {
  label: string;
  documentType: string;
  description?: string;
}

export interface BillingConfig {
  stripeCustomerId: string;
  showPendingCharges: boolean;
  showOfflineInvoices: boolean;
  /**
   * How this client is billed. 'auto' = Stripe charges a card automatically
   * on renewal (the standard path). 'invoice' = Stripe emails an invoice
   * each period and the client pays from the hosted URL — no card required,
   * but they can still opt into auto-pay by adding one via the portal.
   * Defaults to 'auto' when omitted.
   */
  collectionMethod?: 'auto' | 'invoice';
}

export interface AnalyticsConfig {
  provider: 'simple-analytics' | 'ga4';
  /** Simple Analytics: client domain (e.g. "acmeplumbing.com") */
  simpleAnalyticsId?: string;
  /** GA4: measurement ID (e.g. "G-XXXXXXXXXX") */
  analyticsId?: string;
  /** Dashboard routes filtered from public traffic view */
  internalRoutes?: string[];
  /** Goal page slug for visitor journey funnel (default: '/contact') */
  conversionPage?: string;
}

export interface DashboardAnnouncement {
  /** Body text shown to the client. Keep it short — one or two sentences. */
  message: string;
  /**
   * Visual weight. 'info' = neutral, 'success' = new-feature/positive,
   * 'warning' = heads-up (scheduled maintenance, etc.), 'critical' = incident.
   * Defaults to 'info'.
   */
  level?: 'info' | 'success' | 'warning' | 'critical';
  /** Optional CTA appended to the message (e.g. "Learn more"). */
  link?: { label: string; url: string };
  /** First day to show it, YYYY-MM-DD in the viewer's local time (inclusive). */
  showFrom?: string;
  /** Last day to show it, YYYY-MM-DD in the viewer's local time (inclusive). */
  showUntil?: string;
}

/**
 * A kind of form submission the client's site saves to the inbox, e.g.
 * { kind: 'contact', singular: 'inquiry', plural: 'inquiries' }. Drives the
 * Form Submissions page's tabs and labels, the overview's "N new …" items and
 * counts, and the report's "People getting in touch" section; an empty list
 * means the site has no inbox yet and all of those are left out.
 */
export interface SubmissionKind {
  /** The stored kind: 'contact', 'application' or 'other'. */
  kind: string;
  singular: string;
  plural: string;
  /** Badge and avatar colour. Defaults to 'primary'. */
  tone?: 'primary' | 'accent';
}

export interface DashboardConfig {
  clientId: string;
  clientName: string;
  clientDomain: string;
  clientEmail: string;
  /**
   * Primary contact person for this client — used as the default Name in
   * the Support form so submissions default to the client's canonical
   * point of contact, not whoever happens to be logged in for testing.
   * Team members can override it in the form before submitting.
   */
  clientContactName?: string;
  /**
   * Path (from public/) to a square logo/icon rendered in the sidebar.
   * When omitted, the sidebar falls back to a colored circle showing
   * the first letter of clientName.
   */
  clientLogo?: string;
  /**
   * Banners for the Overview, in priority order. The first one whose
   * showFrom/showUntil window includes today is shown, so a banner can be
   * scheduled ahead and swaps on its own without a deploy. Push messages to
   * the client by editing this and committing — no runtime API needed.
   * Empty (or omitted) hides the banner.
   */
  announcements?: DashboardAnnouncement[];
  enabledWidgets: string[];
  tutorialVideos: TutorialVideo[];
  links: DashboardLink[];
  contentEditors: ContentEditor[];
  billing?: BillingConfig;
  analytics?: AnalyticsConfig;
  /** See SubmissionKind. Empty until the site saves its form submissions. */
  submissionKinds?: SubmissionKind[];
  /**
   * YYYY-MM the inbox began. Reports leave out submissions for earlier months
   * rather than showing zero, and never compare against this partial month.
   */
  submissionsSince?: string;
  /**
   * The only sign-ins let into the dashboard at all. Enforced by every server
   * function (netlify/lib/auth.ts); an empty list lets no one in.
   */
  dashboardAccess: string[];
  /**
   * The only sign-ins that can open the client's private business records
   * (client records, P&L). Enforced by the server functions; the menu also
   * hides those pages from anyone else.
   */
  privateDataAccess?: string[];
}
