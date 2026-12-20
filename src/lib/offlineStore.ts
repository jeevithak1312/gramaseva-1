import type {
  ComplaintCategory,
  ComplaintStatus,
  StatusHistoryEntry,
} from './types';

export interface LocalComplaintRecord {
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
  imageData?: string;
  status: ComplaintStatus;
  adminRemarks: string;
  statusHistory: StatusHistoryEntry[];
  createdAtISO: string;
  updatedAtISO: string;
  synced: boolean;
  pendingAdminUpdate?: boolean;
}

export interface LocalSummaryStats {
  totalComplaints: number;
  submittedCount: number;
  underReviewCount: number;
  inProgressCount: number;
  resolvedCount: number;
  rejectedCount: number;
}

const COMPLAINTS_KEY = 'gc_local_complaints_v1';
const STATS_CACHE_KEY = 'gc_cached_stats_v1';

export function readLocalComplaints(): LocalComplaintRecord[] {
  try {
    const raw = window.localStorage.getItem(COMPLAINTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalComplaints(items: LocalComplaintRecord[]): void {
  try {
    window.localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(items));
  } catch {
    // If localStorage is nearly full due to base64 images, strip oldest images to preserve records
    try {
      const stripped = items.map((item, idx) =>
        idx > 4 ? { ...item, imageData: undefined } : item,
      );
      window.localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(stripped));
    } catch {
      // Ignore unrecoverable storage quota errors
    }
  }
}

export function saveLocalComplaint(record: LocalComplaintRecord): void {
  const items = readLocalComplaints();
  const existingIdx = items.findIndex((c) => c.complaintId === record.complaintId);
  if (existingIdx >= 0) {
    items[existingIdx] = { ...items[existingIdx], ...record };
  } else {
    items.unshift(record);
  }
  writeLocalComplaints(items);
}

export function updateLocalComplaint(
  complaintId: string,
  patch: Partial<LocalComplaintRecord>,
): void {
  const items = readLocalComplaints();
  const idx = items.findIndex((c) => c.complaintId === complaintId);
  if (idx >= 0) {
    items[idx] = { ...items[idx], ...patch };
    writeLocalComplaints(items);
  }
}

export function findLocalComplaintByHash(trackerHash: string): LocalComplaintRecord | null {
  const items = readLocalComplaints();
  return items.find((c) => c.trackerHash === trackerHash) || null;
}

export function findLocalComplaintById(complaintId: string): LocalComplaintRecord | null {
  const items = readLocalComplaints();
  return items.find((c) => c.complaintId === complaintId) || null;
}

export function getUnsyncedComplaints(): LocalComplaintRecord[] {
  return readLocalComplaints().filter((c) => !c.synced);
}

export function markComplaintSynced(complaintId: string): void {
  updateLocalComplaint(complaintId, { synced: true });
}

export function readCachedRemoteStats(): LocalSummaryStats | null {
  try {
    const raw = window.localStorage.getItem(STATS_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LocalSummaryStats;
  } catch {
    return null;
  }
}

export function writeCachedRemoteStats(stats: LocalSummaryStats): void {
  try {
    window.localStorage.setItem(STATS_CACHE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota issues
  }
}

export function computeUnsyncedCounts(): LocalSummaryStats {
  const unsynced = getUnsyncedComplaints();
  const counts: LocalSummaryStats = {
    totalComplaints: unsynced.length,
    submittedCount: 0,
    underReviewCount: 0,
    inProgressCount: 0,
    resolvedCount: 0,
    rejectedCount: 0,
  };
  for (const item of unsynced) {
    switch (item.status) {
      case 'Submitted':
        counts.submittedCount += 1;
        break;
      case 'Under Review':
        counts.underReviewCount += 1;
        break;
      case 'In Progress':
        counts.inProgressCount += 1;
        break;
      case 'Resolved':
        counts.resolvedCount += 1;
        break;
      case 'Rejected':
        counts.rejectedCount += 1;
        break;
    }
  }
  return counts;
}

export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error('REQUEST_TIMEOUT'));
    }, ms);
    promise
      .then((val) => {
        window.clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        window.clearTimeout(timer);
        reject(err);
      });
  });
}

export function isOfflineBrowser(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}
