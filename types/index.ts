// =============================================
// Rotaract NYC — Type Definitions
// =============================================

// ----- Roles & Statuses -----
export type MemberRole = 'member' | 'board' | 'president' | 'treasurer';
export type MemberStatus = 'pending' | 'active' | 'inactive' | 'alumni';
export type EventType = 'free' | 'paid' | 'service' | 'hybrid';
export type RSVPStatus = 'going' | 'maybe' | 'not_going';
export type DuesPaymentStatus = 'UNPAID' | 'PAID' | 'PAID_OFFLINE' | 'WAIVED';
export type ServiceHourStatus = 'pending' | 'approved' | 'rejected';
export type PostType = 'text' | 'image' | 'link' | 'announcement' | 'spotlight';
export type OnboardingStatus = 'INVITED' | 'PENDING_PROFILE' | 'PENDING_PAYMENT' | 'ACTIVE' | 'INACTIVE';

// ----- Member -----
export interface Member {
  id: string;
  email: string;
  displayName: string;
  firstName?: string;
  lastName?: string;
  photoURL?: string;
  bio?: string;
  /** Why they wanted to join — asked at onboarding, read at induction. */
  whyJoin?: string;
  role: MemberRole;
  status: MemberStatus;
  memberType?: 'professional' | 'student';
  committee?: string;
  committeeId?: string;          // references committees collection
  boardTitle?: string;           // one of ROTARACT_BOARD_TITLES
  boardOrder?: number;           // display order on leadership page
  lastConfirmedYear?: number;    // year of last annual refresh confirmation
  phone?: string;
  birthday?: string;
  interests?: string[];
  linkedIn?: string;
  occupation?: string;
  employer?: string;
  address?: string;
  whatsAppPhone?: string;
  whatsAppSameAsPhone?: boolean;
  /** Org role-alias email (e.g. treasurer@rotaractnyc.org). Never shown in the public directory — separate from the personal login email. */
  roleEmail?: string;
  /** Personal email captured at provisioning time — where the Workspace welcome (org email + temp password) was sent. The `email` field holds the org login email. */
  personalEmail?: string;
  /** Workspace/Slack provisioning status, set when an org account is auto-created on invite. */
  provisioning?: MemberProvisioning;
  onboardingComplete?: boolean;
  /** Functional/shared accounts (e.g. club or treasurer role logins) — hidden from the member directory. */
  isSystemAccount?: boolean;
  invitedAt?: string;
  joinedAt: string;
  /** When a pending member became active. Written by the server only. */
  approvedAt?: string;
  alumniSince?: string;            // ISO date when member became alumni
  updatedAt?: string;
}

/** Provisioning state for an auto-created org account (Workspace + Slack). */
export interface MemberProvisioning {
  /** 'created' once the Workspace user exists; 'failed' if the API call errored; 'skipped' when not requested. */
  workspace: 'created' | 'failed' | 'skipped';
  /** 'invited' when a Slack invite link was included; 'self-serve' for domain self-join; 'skipped' otherwise. */
  slack: 'invited' | 'self-serve' | 'skipped';
  /** The org login email that was created, if any. */
  orgEmail?: string;
  /** ISO timestamp of the provisioning attempt. */
  provisionedAt?: string;
  /** Error detail when workspace === 'failed' (admin-only diagnostics). */
  error?: string;
}

// ----- Accounts (public / supporter identity) -----
// Every authenticated user (supporter OR member) has an `accounts/{uid}` doc.
// A member is an account that ALSO has a `members/{uid}` doc with status 'active'.
export type AccountType = 'supporter' | 'member';
export type AuthProviderId = 'google' | 'password' | 'emailLink';

export interface AccountSubscriptions {
  newsletter?: boolean;
  volunteer?: boolean;
  eventReminders?: boolean;
}

export interface Account {
  id: string;                 // == Firebase Auth uid
  email: string;
  emailVerified: boolean;
  displayName: string;
  firstName?: string;
  lastName?: string;
  photoURL?: string;
  phone?: string;
  accountType: AccountType;   // 'supporter' until promoted to 'member'
  authProviders: AuthProviderId[];
  // Relationship / pipeline
  membershipApplicationId?: string;   // set when an application is in flight
  memberSince?: string;               // ISO when promoted to member
  // Payments
  stripeCustomerId?: string;          // created lazily on first save/purchase
  // Preferences
  subscriptions?: AccountSubscriptions;
  // Audit
  createdAt: string;
  updatedAt?: string;
  lastLoginAt?: string;
}

export type MembershipApplicationStatus =
  | 'submitted'
  | 'in_review'
  | 'approved'
  | 'rejected'
  | 'withdrawn';

export interface MembershipApplication {
  id: string;
  accountUid: string;          // accounts/{uid}
  email: string;
  name: string;
  memberType: 'professional' | 'student';
  occupation?: string;
  employer?: string;
  reason?: string;             // why they want to join
  referredBy?: string;
  status: MembershipApplicationStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface NewsletterSubscriber {
  email: string;
  name?: string;
  source: 'footer' | 'event' | 'donate' | 'account';
  accountUid?: string;
  confirmed: boolean;          // double opt-in
  createdAt: string;
  unsubscribedAt?: string;
  /** Personal token for the unsubscribe link in newsletter emails. */
  unsubscribeToken?: string;
}

// ----- Event -----
export type RecurrenceFrequency = 'daily' | 'weekly' | 'biweekly' | 'monthly';

export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  interval?: number;          // e.g. every 2 weeks — defaults to 1
  daysOfWeek?: number[];      // 0=Sun … 6=Sat — for weekly/biweekly
  dayOfMonth?: number;        // 1-31 for monthly
  endDate?: string;           // stop generating occurrences after this ISO date
  occurrences?: number;       // OR stop after N occurrences (default 10)
}

export interface TicketTier {
  id: string;                  // unique, e.g. 'early-bird', 'general', 'vip'
  label: string;               // "Early Bird", "General Admission", "VIP"
  description?: string;        // "Includes reserved seating and gift bag"
  memberPrice: number;         // cents
  guestPrice: number;          // cents
  capacity?: number;           // optional per-tier cap (null = unlimited)
  soldCount?: number;          // tracked server-side
  deadline?: string;           // ISO date — tier auto-closes after this
  sortOrder: number;           // display order (lower = first)
}

export interface EventPricing {
  // Legacy flat fields (backward-compatible — used when tiers is absent)
  memberPrice: number; // in cents
  guestPrice: number;
  earlyBirdPrice?: number;
  earlyBirdDeadline?: string;
  // Tier-based pricing (takes precedence when present)
  tiers?: TicketTier[];
}

export interface RotaractEvent {
  id: string;
  title: string;
  slug: string;
  description: string;
  date: string;
  endDate?: string;
  time: string;
  endTime?: string;
  location: string;
  address?: string;
  type: EventType;
  pricing?: EventPricing;
  imageURL?: string;
  tags?: string[];
  capacity?: number;
  attendeeCount?: number;
  totalGoing?: number;
  waitlistEnabled?: boolean;
  isPublic: boolean;
  status: 'draft' | 'published' | 'cancelled';
  /** Optional owning committee — its team can run this event (check-in, attendees). */
  committeeId?: string;
  // ── Host & audience ──
  /** Who runs this event. Absent ⇒ 'rotaract'. */
  host?: EventHost;
  /** Hosting organisation for attribution, e.g. "Rotary Metro NYC". */
  hostName?: string;
  /** When set, the host handles registration and we link out instead of taking RSVPs. */
  externalUrl?: string;
  /** Whether attendance counts toward members' service hours. */
  countsForServiceHours?: boolean;
  /** Who may see this event. Kept in sync with isPublic. */
  audience?: EventAudience;
  /** Who sees the venue. Absent ⇒ derived from type: service shows it, others don't. */
  venueVisibility?: DetailVisibility;
  /** Who sees the member price. Absent ⇒ 'members'. */
  memberPriceVisibility?: DetailVisibility;
  /** Public blurb used when the venue is gated, so an address in `description` can't leak. */
  publicDescription?: string;
  /** Set by server-side redaction — the venue was withheld from this copy. */
  venueHidden?: boolean;
  /** Set by server-side redaction — the member price was withheld from this copy. */
  memberPriceHidden?: boolean;
  /**
   * Set by server-side redaction: whether a member actually pays less.
   * Computed BEFORE the member price is stripped — once it is gone the page
   * cannot tell "discount hidden" from "no discount", and would invite people
   * to sign in for a saving that doesn't exist.
   */
  memberDiscountAvailable?: boolean;
  // ── Donations (optional, opt-in per event) ──
  /** When true, the event accepts donations alongside (or instead of) tickets. */
  acceptsDonations?: boolean;
  /** Optional fundraising goal in cents — used to render a progress bar. */
  fundraisingGoalCents?: number;
  /** Suggested preset donation amounts (in cents). Falls back to global presets. */
  suggestedDonationCents?: number[];
  /** Sum of all donations attributed to this event (cents). Maintained by webhook. */
  donationsTotalCents?: number;
  /** Count of donation transactions attributed to this event. Maintained by webhook. */
  donationsCount?: number;
  // Recurrence fields
  isRecurring?: boolean;
  recurrence?: RecurrenceRule;
  recurrenceParentId?: string;   // set on generated child occurrences
  occurrenceIndex?: number;      // 0-based index within the series
  createdAt: string;
  updatedAt?: string;
}

export interface RSVP {
  id: string;
  eventId: string;
  memberId: string;
  memberName: string;
  memberPhoto?: string;
  status: RSVPStatus;
  checkedIn?: boolean;
  checkedInAt?: string;
  createdAt: string;
}

export interface GuestRsvp {
  id: string;
  eventId: string;
  name: string;
  email: string;
  phone?: string;
  status: 'going' | 'waitlist';
  ticketType: 'guest';
  tierId?: string;
  quantity?: number;
  paidAmount?: number;           // in cents
  paymentStatus?: 'free' | 'paid' | 'pending';
  stripeSessionId?: string;
  createdAt: string;
}

// ----- News / Article -----
export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  author: {
    id: string;
    name: string;
    photoURL?: string;
  };
  category: string;
  tags?: string[];
  isPublished: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt?: string;
  viewCount?: number;
  likeCount?: number;
}

// ----- Community Post -----
export type PostAudience = 'all' | 'board' | 'committee';

/** Who runs an event. Absent on a document ⇒ 'rotaract'. */
export type EventHost = 'rotaract' | 'rotary' | 'community';
/** Who may see an event. Resolved from `host` when absent — see lib/utils/eventAudience.ts. */
export type EventAudience = 'public' | 'members' | 'board';
/** Who may see a gated detail (venue, member price). */
export type DetailVisibility = 'public' | 'members';

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  authorRole?: string;
  type: PostType;
  content: string;
  imageURLs?: string[];
  linkURL?: string;
  audience?: PostAudience;
  committeeId?: string;   // set when audience === 'committee'
  likeCount: number;
  commentCount: number;
  likedBy?: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  content: string;
  likeCount: number;
  createdAt: string;
}

// ----- Service Hours -----
export interface ServiceHour {
  id: string;
  memberId: string;
  memberName: string;
  eventId: string;
  eventTitle: string;
  hours: number;
  notes?: string;
  status: ServiceHourStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

// ----- Dues -----
export interface DuesCycle {
  id: string;
  name: string; // e.g., "2025-2026"
  startDate: string;
  endDate: string;
  amountProfessional: number; // in cents, 9000 = $90
  amountStudent: number; // 7000 = $70
  gracePeriodDays: number;
  isActive: boolean;
  createdAt: string;
}

export interface MemberDues {
  id: string;
  memberId: string;
  cycleId: string;
  memberType: 'professional' | 'student';
  amount: number;
  status: DuesPaymentStatus;
  paidAt?: string;
  stripePaymentId?: string;
  paymentMethod?: PaymentMethod;
  approvedBy?: string;
  approvedAt?: string;
  /** Cents still owed after a partial payment, e.g. 500 when $85 was paid on $90 dues */
  balanceDue?: number;
  balancePaidAt?: string;
  createdAt: string;
}

// ----- Finance -----
export type PaymentMethod = 'stripe' | 'zelle' | 'venmo' | 'cashapp' | 'cash' | 'check';

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  date: string;
  createdBy: string;
  createdAt: string;
  receiptUrl?: string;
  paymentMethod?: PaymentMethod;
  approvedBy?: string;
  approvedAt?: string;
  relatedMemberId?: string;
  stripeSessionId?: string;
  email?: string;
  status?: string;
  eventId?: string;
  quantity?: number;
}

export interface FinanceSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  monthlyBreakdown: { month: string; income: number; expenses: number }[];
}

// ----- Document -----
export type DocumentCategory =
  | 'Minutes'
  | 'Policies'
  | 'Bylaws'
  | 'Handbook'
  | 'Reports'
  | 'Financial'
  | 'Templates'
  | 'Google Drive'
  | 'Other';

export const DOCUMENT_CATEGORIES: DocumentCategory[] = [
  'Minutes',
  'Policies',
  'Bylaws',
  'Handbook',
  'Reports',
  'Financial',
  'Templates',
  'Google Drive',
  'Other',
];

export interface PortalDocument {
  id: string;
  title: string;
  description?: string;
  category: DocumentCategory;
  folderId?: string;
  committeeId?: string;   // scopes document to a committee
  fileURL?: string;
  linkURL?: string;
  storagePath?: string;
  pinned?: boolean;
  uploadedBy: string;
  uploadedByName: string;
  createdAt: string;
  updatedAt?: string;
}

// ----- Document Folder -----
export interface DocumentFolder {
  id: string;
  name: string;
  color: 'cranberry' | 'azure' | 'gold' | 'green' | 'gray' | 'purple' | 'teal';
  icon?: string;
  pinned?: boolean;
  order?: number;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt?: string;
}

// ----- Gallery -----
export interface GalleryImage {
  id: string;
  url: string;
  caption?: string;
  event?: string;
  eventId?: string;
  albumId?: string;
  storagePath?: string;
  thumbnailUrl?: string;
  order?: number;
  date?: string;
  uploadedBy?: string;
  createdAt: string;
  // Engagement
  likes?: number;              // running like count
  likedBy?: string[];          // member UIDs who liked this photo
  // Classification
  tags?: string[];             // curated tags: placement + descriptive
  visionLabels?: string[];     // raw labels from Cloud Vision API
  isPreview?: boolean;         // visible to public without sign-in
  isFeatured?: boolean;        // shown in homepage mosaic
}

export interface PhotoAlbum {
  id: string;
  title: string;
  slug: string;
  description?: string;
  date: string;                    // ISO date of the event/album
  coverPhotoUrl?: string;          // URL of the cover image
  eventId?: string;                // optional link to an event
  photoCount: number;
  publicPreviewCount: number;      // how many photos public visitors can see (default 6)
  isPublic: boolean;               // whether album appears on public site
  isFeatured?: boolean;            // whether album appears in homepage mosaic
  googlePhotosUrl?: string;        // original Google Photos shared link
  tags?: string[];                 // album-level context tags
  createdBy?: string;
  createdAt: string;
  updatedAt?: string;
}

// ----- Messages -----
export interface MemberMessage {
  id: string;
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  subject: string;
  body: string;
  read: boolean;
  sentAt: string;
}

// ----- Impact Stats -----
export interface ImpactStat {
  value: string;
  label: string;
}

// ----- Site Settings -----
export interface SiteSettings {
  contactEmail: string;
  address: string;
  phone?: string;
  meetingSchedule: string;
  socialLinks: {
    instagram?: string;
    linkedin?: string;
    facebook?: string;
  };
  profileOptions?: {
    committees: string[];
    occupations: string[];
  };
  impactStats?: ImpactStat[];
}

// ----- Payment Settings -----
export interface PaymentSettings {
  zelleIdentifier?: string; // Email or phone number
  zelleEnabled: boolean;
  venmoUsername?: string; // Username without @
  venmoEnabled: boolean;
}

// ----- Finance / Activities -----
export type ActivityType = 'gala' | 'social' | 'volunteering' | 'conference' | 'excursion' | 'website' | 'maintenance' | 'other';
export type ActivityStatus = 'draft' | 'pending_approval' | 'approved' | 'completed' | 'cancelled';
export type ExpenseCategory = 'venue' | 'catering' | 'decorations' | 'supplies' | 'entertainment' | 'transportation' | 'marketing' | 'insurance' | 'permits' | 'other';
export type OfflinePaymentMethod = 'zelle' | 'venmo' | 'cashapp' | 'cash' | 'check';
export type OfflinePaymentStatus = 'pending' | 'approved' | 'rejected';

export interface BudgetLineItem {
  name: string;
  amount: number; // cents
  notes?: string;
}

export interface Activity {
  id: string;
  name: string;
  type: ActivityType;
  customType?: string; // If type is 'other'
  date: string; // ISO
  location?: string;
  address?: string;
  description?: string;
  status: ActivityStatus;
  linkedEventId?: string; // Reference to events collection
  
  // Budget (proposed)
  budget: {
    totalEstimate: number; // cents
    lineItems: BudgetLineItem[];
  };
  
  // Actual (post-event)
  actual?: {
    totalSpent: number; // cents
    revenue?: number; // cents (from ticket sales if linked event)
  };
  
  // Approvals
  approvals: {
    treasurerSubmitted: boolean;
    treasurerSubmittedAt?: string;
    presidentApproved: boolean;
    presidentApprovedAt?: string;
    presidentNotes?: string;
  };
  
  // Permissions
  allowedExpenseSubmitters?: string[]; // memberIds who can submit expenses
  
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Expense {
  id: string;
  activityId: string;
  activityName?: string; // Denormalized for easy display
  description?: string;
  amount: number; // cents
  category: ExpenseCategory;
  customCategory?: string; // If category is 'other'
  date: string; // ISO
  receiptURL?: string;
  receiptUrl?: string; // Alternative naming (be flexible)
  vendor?: string;
  paymentMethod?: string;
  submittedBy: string;
  submittedByName?: string; // Denormalized
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: string;
  notes?: string;
}

export interface OfflinePayment {
  id: string;
  type: 'dues' | 'event';
  relatedId: string; // duesId or eventId
  relatedName?: string; // Denormalized for display
  memberId: string;
  memberName?: string; // Denormalized
  memberEmail?: string; // Denormalized
  amount: number; // cents
  method: OfflinePaymentMethod;
  status: OfflinePaymentStatus;
  notes?: string;
  proofURL?: string; // Screenshot/receipt of payment
  submittedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
}

// ----- Onboarding -----
export interface OnboardingInvite {
  id: string;
  email: string;
  token: string;
  status: 'SENT' | 'USED' | 'EXPIRED';
  expiresAt: string;
  createdAt: string;
}

// ----- FAQ -----
export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
}

// ----- Testimonials -----
export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  title: string;
  photoURL?: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

// ----- Committees -----
export interface CommitteeTermHistory {
  year: string;          // e.g. "2024-2025"
  chairId: string;
  chairName: string;
  memberIds: string[];
  memberNames: string[];
  memberCount: number;
  handoffNote?: string;
  closedAt: string;
}

export interface Committee {
  id: string;
  slug: string;          // URL-safe name, e.g. "community-service"
  name: string;
  description?: string;
  status: 'active' | 'inactive'; // inactive = hidden from join, archived
  chairId?: string;
  chairName?: string;
  coChairId?: string;
  coChairName?: string;
  capacity: number;      // max members; 0 = unlimited
  memberIds: string[];
  waitlistIds: string[];
  pendingMemberIds?: string[];  // awaiting board approval for 3rd+ committee
  driveURL?: string;     // Google Workspace Shared Drive link
  groupEmail?: string;   // Google Group address (e.g. events@rotaractnyc.org) — set once the group is provisioned
  meetingCadence?: string; // e.g. "Every 2nd Monday, 6:30 PM"
  termHistory: CommitteeTermHistory[];
  lastRefreshedYear?: number;
  createdAt: string;
  updatedAt?: string;
}

// ----- Board Member (for leadership page) -----
export interface BoardMember {
  id: string;
  name: string;
  title: string;
  photoURL?: string;
  bio?: string;
  linkedIn?: string;
  order: number;
}

// ----- Forms & Surveys -----
export type FormFieldType =
  | 'text'
  | 'textarea'
  | 'email'
  | 'phone'
  | 'number'
  | 'select'
  | 'multiselect'
  | 'radio'
  | 'checkbox'
  | 'date'
  | 'rating'
  | 'scale';

export type FormStatus = 'draft' | 'active' | 'closed';

export interface FormField {
  id: string;
  type: FormFieldType;
  label: string;
  placeholder?: string;
  description?: string;
  required: boolean;
  options?: string[];         // for select, multiselect, radio, checkbox
  min?: number;               // for scale/rating/number
  max?: number;               // for scale/rating/number
  order: number;
}

export interface FormSettings {
  allowAnonymous: boolean;    // allow non-logged-in submissions
  requireLogin: boolean;      // require portal login to submit
  limitOneResponse: boolean;  // one response per person (by email or uid)
  showProgressBar: boolean;   // show field progress
  confirmationMessage: string;
  redirectUrl?: string;       // optional redirect after submit
}

export interface CustomForm {
  id: string;
  title: string;
  description?: string;
  slug: string;               // clean URL: /f/post-event-survey-2026
  fields: FormField[];
  settings: FormSettings;
  status: FormStatus;
  linkedEventId?: string;     // optionally tie to an event
  createdBy: string;
  createdByName?: string;
  responseCount: number;
  createdAt: string;
  updatedAt: string;
  closesAt?: string;          // auto-close date
}

export interface FormResponse {
  id: string;
  formId: string;
  respondentId?: string;      // uid if authenticated
  respondentEmail?: string;
  respondentName?: string;
  answers: Record<string, any>;  // fieldId → answer value
  submittedAt: string;
}

// ----- Google Workspace -----
export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  start: string;
  end: string;
  htmlLink?: string;
  status?: string;
  portalEventId?: string;      // linked RotaractEvent.id
}

export interface GoogleSheetExport {
  id: string;
  spreadsheetId: string;
  url: string;
  exportType: 'members' | 'dues' | 'events' | 'attendance' | 'all';
  exportedBy: string;
  exportedAt: string;
  rowCount?: number;
}

export interface GoogleDriveItem {
  id: string;
  name: string;
  mimeType: string;
  webViewLink: string;
  iconLink?: string;
  size?: string;
  createdTime?: string;
  modifiedTime?: string;
  thumbnailLink?: string;
  isFolder: boolean;
}

export interface GoogleWorkspaceStatus {
  configured: boolean;
  calendarConnected: boolean;
  sheetsConnected: boolean;
  driveConnected: boolean;
  lastSyncAt?: string;
  calendarId?: string;
  sheetId?: string;
  driveFolderId?: string;
}

// ----- Navigation -----
export interface NavItem {
  label: string;
  href: string;
  children?: NavItem[];
}
