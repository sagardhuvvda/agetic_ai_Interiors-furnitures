/** Shared TypeScript interfaces mirroring the future FastAPI & LangGraph schemas. */

export type ThemeMode = "light" | "dark" | "system";

export type UserRole = "customer" | "admin" | "owner";

export type StatusKind =
  | "new"
  | "in_progress"
  | "pending_approval"
  | "pending_confirmation"
  | "approved"
  | "completed"
  | "paid"
  | "rejected"
  | "changes_requested"
  | "failed"
  | "overdue"
  | "draft"
  | "pending";

export type ServiceCategory =
  | "Living Room"
  | "Kitchen"
  | "Wardrobe"
  | "Bedroom"
  | "Furniture"
  | "Commercial"
  | "Residential";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  role: UserRole;
  avatarInitials: string;
  marketingConsent: boolean;
  emailNotifications: boolean;
  telegramLinked: boolean;
  isSample?: boolean;
}

export interface ChatAttachment {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  kind: "image" | "document";
  previewUrl?: string;
}

export interface InlineQuotationPreview {
  quotationId: string;
  title: string;
  amountLabel: string;
  status: StatusKind;
  note: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: "assistant" | "user" | "system";
  content: string;
  createdAt: string;
  attachments?: ChatAttachment[];
  statusBadge?: {
    label: string;
    status: StatusKind;
  };
  inlineQuotation?: InlineQuotationPreview;
  suggestedFollowUps?: string[];
  isSample?: boolean;
  error?: string;
}

export interface ChatConversation {
  id: string;
  title: string;
  group: "Today" | "Yesterday" | "Previous 7 days";
  updatedAt: string;
  serviceCategory?: ServiceCategory;
  isSample?: boolean;
  messages: ChatMessage[];
}

export interface RightPanelContext {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  selectedService: string;
  projectType: string;
  requirementSummary: string;
  budgetRange: string;
  projectStatus: StatusKind;
  quotationStatus: StatusKind;
}

export interface ServiceItem {
  id: string;
  title: string;
  category: ServiceCategory;
  shortDescription: string;
  typicalTimeline: string;
  highlights: string[];
  starterPrompt: string;
  isSample?: boolean;
}

export interface ProductItem {
  id: string;
  name: string;
  category: ServiceCategory;
  material: string;
  finishes: string[];
  dimensionsPlaceholder: string;
  priceLabel: string;
  availabilityLabel: string;
  description: string;
  customisable: boolean;
  isSample?: boolean;
}

export interface TimelineEvent {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  status: StatusKind;
}

export interface Enquiry {
  id: string;
  customerId: string;
  customerName: string;
  serviceType: ServiceCategory;
  summary: string;
  createdAt: string;
  lastUpdated: string;
  status: StatusKind;
  conversationId?: string;
  timeline: TimelineEvent[];
  isSample?: boolean;
}

export type ProjectStageName =
  | "Enquiry"
  | "Site visit"
  | "Quotation"
  | "Approved"
  | "Execution"
  | "Installation"
  | "Completed";

export interface Project {
  id: string;
  title: string;
  customerId: string;
  customerName: string;
  serviceCategory: ServiceCategory;
  currentStage: ProjectStageName;
  progressPercent: number;
  status: StatusKind;
  location: string;
  expectedTimeline: string;
  documents: { name: string; type: string; updatedAt: string }[];
  timeline: TimelineEvent[];
  isSample?: boolean;
}

export interface QuotationLineItem {
  id: string;
  description: string;
  specification: string;
  quantity: number;
  unit: string;
  amountLabel: string;
}

export interface Quotation {
  id: string;
  projectId: string;
  projectTitle: string;
  customerId: string;
  customerName: string;
  amountLabel: string;
  discountLabel?: string;
  status: StatusKind;
  createdAt: string;
  validUntil: string;
  notes: string;
  lineItems: QuotationLineItem[];
  isSample?: boolean;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  projectId: string;
  projectTitle: string;
  customerId: string;
  customerName: string;
  issuedDate: string;
  dueDate: string;
  amountLabel: string;
  gstPlaceholder: string;
  paymentTermsPlaceholder: string;
  status: StatusKind;
  isSample?: boolean;
}

export type ApprovalType =
  | "Quotation"
  | "Discount"
  | "Order"
  | "Invoice"
  | "Site visit/appointment"
  | "Delivery/installation date"
  | "Offer publication"
  | "Purchase";

export interface ApprovalAuditEntry {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  note?: string;
}

export interface ApprovalItem {
  id: string;
  type: ApprovalType;
  referenceId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  requirementSummary: string;
  quotationDraftSummary: string;
  proposedAmountLabel: string;
  discountLabel?: string;
  projectTitle: string;
  status: StatusKind;
  requestedAt: string;
  requestedByAgent: string;
  auditTrail: ApprovalAuditEntry[];
  isSample?: boolean;
}

export interface SiteVisitRequest {
  id: string;
  name: string;
  phone: string;
  email: string;
  location: string;
  propertyType: string;
  service: ServiceCategory;
  preferredDate: string;
  preferredTime: string;
  notes: string;
  consentGiven: boolean;
  status: StatusKind;
  createdAt: string;
  isSample?: boolean;
}

export interface OfferCampaign {
  id: string;
  title: string;
  description: string;
  targetAudience: string;
  status: StatusKind;
  validNote: string;
  isSample?: boolean;
}

export interface FollowUpTask {
  id: string;
  customerName: string;
  subject: string;
  dueDate: string;
  status: StatusKind;
  assignedTo: string;
  isSample?: boolean;
}

export interface ActivityLog {
  id: string;
  event: string;
  actor: string;
  timestamp: string;
  category: string;
  isSample?: boolean;
}

export interface IntegrationStatusItem {
  id: string;
  name: string;
  description: string;
  connected: boolean;
  statusLabel: string;
}

export interface AdminDashboardStats {
  totalEnquiries: number;
  newLeads: number;
  pendingQuotations: number;
  approvedQuotations: number;
  activeProjects: number;
  completedProjects: number;
  pendingOwnerApprovals: number;
  invoicesSent: number;
  enquiriesOverTime: { label: string; count: number }[];
  enquiriesByService: { service: string; count: number }[];
}

export type OrderSource = "Website" | "Telegram";

export interface OrderRecord {
  id: string;
  customerName: string;
  customerEmail: string;
  source: OrderSource;
  itemSummary: string;
  amountLabel: string;
  approvalStatus: StatusKind;
  approvalEmailStatus: "Not sent" | "Queued (UI preview)" | "Sent";
  paymentStatus: "pending" | "paid";
  invoiceEmailStatus: "Not sent" | "Queued (UI preview)" | "Sent";
  createdAt: string;
  isSample?: boolean;
}
