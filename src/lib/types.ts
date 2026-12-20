import type { Timestamp } from 'firebase/firestore';

export type Language = 'en' | 'kn';
export type ActivePage = 'home' | 'register' | 'track' | 'assistant' | 'admin';

export const COMPLAINT_CATEGORIES = [
  'Water Supply',
  'Road Problems',
  'Street Lights',
  'Drainage',
  'Sanitation',
  'Electricity',
  'Waste Management',
  'Other Issues',
] as const;

export type ComplaintCategory = (typeof COMPLAINT_CATEGORIES)[number];

export const COMPLAINT_STATUSES = [
  'Submitted',
  'Under Review',
  'In Progress',
  'Resolved',
  'Rejected',
] as const;

export type ComplaintStatus = (typeof COMPLAINT_STATUSES)[number];

export interface StatusHistoryEntry {
  status: ComplaintStatus;
  remark: string;
  timestampISO: string;
  updatedBy: string;
}

export interface ComplaintRecord {
  complaintId: string;
  trackerHash: string;
  fullName: string;
  mobileNumber: string;
  village: string;
  gramPanchayat: string;
  district: string;
  taluk: string;
  category: ComplaintCategory;
  description: string;
  hasImage: boolean;
  imageName: string;
  imageMimeType: '' | 'image/jpeg' | 'image/png' | 'image/webp';
  status: ComplaintStatus;
  adminRemarks: string;
  statusHistory: StatusHistoryEntry[];
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface ComplaintTrackerRecord {
  complaintId: string;
  citizenName: string;
  mobileLast4: string;
  village: string;
  gramPanchayat: string;
  taluk: string;
  district: string;
  category: ComplaintCategory;
  description: string;
  hasImage: boolean;
  status: ComplaintStatus;
  adminRemarks: string;
  statusHistory: StatusHistoryEntry[];
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface SummaryStats {
  totalComplaints: number;
  submittedCount: number;
  underReviewCount: number;
  inProgressCount: number;
  resolvedCount: number;
  rejectedCount: number;
  updatedAt: Timestamp | null;
}

export interface ComplaintImageRecord {
  complaintId: string;
  trackerHash: string;
  imageData: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  fileName: string;
  createdAt: Timestamp | null;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  name: string;
  role: 'admin';
  addedBy: string;
  createdAt: Timestamp | null;
}

export const BOOTSTRAPPED_ADMIN_EMAIL = 'jeevitha.kmys1312@gmail.com';
