// Local response types for the VyBout backend API. These are defined in this app
// on purpose: the apps are separate repos and must not share code or packages.
// Shapes were taken from vybout-backend/src/modules/admin/admin.service.ts and
// verified against a running backend.

export type Role = "EXPLORER" | "CREATOR" | "BUSINESS" | "ADMIN" | "SUPER_ADMIN";
export const ALL_ROLES: Role[] = ["EXPLORER", "CREATOR", "BUSINESS", "ADMIN", "SUPER_ADMIN"];

export interface SessionUser {
  id: string;
  email: string;
  roles: Role[];
  displayName?: string | null;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface DashboardStats {
  users: { total: number; active: number };
  businesses: { total: number; verified: number; pendingVerifications: number };
  content: { posts: number; events: number };
  campaigns: Record<string, number>;
  moderation: { openReports: number };
  payments: { successfulCount: number; grossKobo: number };
  platform: { commissionKobo: number };
  payouts: { paidKobo: number };
}

export type AccountStatus = "ACTIVE" | "SUSPENDED";

export interface AdminUserRow {
  id: string;
  email: string;
  displayName: string | null;
  roles: Role[];
  status: AccountStatus;
  createdAt: string;
}

export interface AdminUserDetail {
  id: string;
  email: string;
  roles: Role[];
  status: AccountStatus;
  createdAt: string;
  profile: {
    displayName: string | null;
    username: string | null;
    bio: string | null;
    avatarUrl: string | null;
    city: string | null;
    interests: string[];
  } | null;
  _count: { posts: number; reviews: number; reservations: number; followers: number };
  memberships: { role: string; business: { id: string; name: string } }[];
}

export type VerificationStatus = "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED";

export interface BusinessRow {
  id: string;
  name: string;
  category: string | null;
  verification: VerificationStatus;
  createdAt: string;
}

export interface VerificationRow {
  id: string;
  status: VerificationStatus;
  legalName: string | null;
  registrationNo: string | null;
  documentUrl: string | null;
  submittedAt: string;
  business: { id: string; name: string; category: string | null };
}

export type ReportStatus = "OPEN" | "RESOLVED" | "DISMISSED";
export type TargetType = "POST" | "COMMENT" | "REVIEW" | "EVENT" | "PLACE" | "USER" | "BUSINESS";
export type ContentStatus = "PUBLISHED" | "HIDDEN" | "REMOVED";

export interface ReportRow {
  id: string;
  reporterId: string;
  targetType: TargetType;
  targetId: string;
  reason: string;
  status: ReportStatus;
  resolution: string | null;
  resolvedById: string | null;
  createdAt: string;
  resolvedAt: string | null;
}

export type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED" | "REMOVED";

export interface EventRow {
  id: string;
  title: string;
  type: string | null;
  startsAt: string;
  venueName: string | null;
  status: EventStatus;
  businessId: string | null;
  createdAt: string;
}

export type CampaignStatus = "OPEN" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "DISPUTED";

export interface CampaignRow {
  id: string;
  title: string;
  description: string | null;
  deliverables: string | null;
  budgetKobo: number;
  deadline: string;
  status: CampaignStatus;
  createdAt: string;
  business: { id: string; name: string; verified: boolean };
}

export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";

export interface PaymentRow {
  id: string;
  reference: string;
  purpose: "TICKET" | "WALLET_FUNDING";
  amountKobo: number;
  currency: string;
  status: PaymentStatus;
  createdAt: string;
  paidAt: string | null;
  userId: string | null;
}

export interface LedgerRow {
  id: string;
  walletId: string;
  direction: "CREDIT" | "DEBIT";
  amountKobo: number;
  description: string | null;
  reference: string | null;
  paymentId: string | null;
  campaignId: string | null;
  createdAt: string;
  wallet: { ownerType: "USER" | "BUSINESS" | "PLATFORM"; ownerId: string | null } | null;
}

export type PayoutStatus = "REQUESTED" | "PAID" | "FAILED";

export interface PayoutRow {
  id: string;
  walletId: string;
  amountKobo: number;
  status: PayoutStatus;
  bankDetails: unknown;
  createdAt: string;
  settledAt: string | null;
  wallet: { ownerType: "USER" | "BUSINESS" | "PLATFORM"; ownerId: string | null } | null;
}

export type CategoryKind = "LOCATION" | "EVENT" | "BUSINESS";

export interface CategoryRow {
  id: string;
  kind: CategoryKind;
  name: string;
  slug: string;
  active: boolean;
}

export interface SettingRow {
  key: string;
  value: unknown;
  updatedAt?: string;
}

export type PlacementTargetType = "POST" | "EVENT" | "PLACE" | "BUSINESS";

export interface PlacementRow {
  id: string;
  title: string;
  targetType: PlacementTargetType;
  targetId: string;
  active: boolean;
  startsAt: string;
  endsAt: string;
}

export interface AuditLogRow {
  id: string;
  actorId: string | null;
  action: string;
  targetType: string;
  targetId: string;
  metadata: unknown;
  createdAt: string;
  actor: { email: string } | null;
}
