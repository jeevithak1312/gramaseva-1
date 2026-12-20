import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  computeUnsyncedCounts,
  findLocalComplaintByHash,
  findLocalComplaintById,
  getUnsyncedComplaints,
  isOfflineBrowser,
  markComplaintSynced,
  readCachedRemoteStats,
  readLocalComplaints,
  saveLocalComplaint,
  updateLocalComplaint,
  withTimeout,
  writeCachedRemoteStats,
  type LocalComplaintRecord,
} from './offlineStore';
import type {
  AdminUserRecord,
  ComplaintCategory,
  ComplaintImageRecord,
  ComplaintRecord,
  ComplaintStatus,
  ComplaintTrackerRecord,
  StatusHistoryEntry,
  SummaryStats,
} from './types';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export const EMPTY_STATS: SummaryStats = {
  totalComplaints: 0,
  submittedCount: 0,
  underReviewCount: 0,
  inProgressCount: 0,
  resolvedCount: 0,
  rejectedCount: 0,
  updatedAt: null,
};

function statusToCounterField(
  status: ComplaintStatus,
): keyof Omit<SummaryStats, 'totalComplaints' | 'updatedAt'> {
  switch (status) {
    case 'Submitted':
      return 'submittedCount';
    case 'Under Review':
      return 'underReviewCount';
    case 'In Progress':
      return 'inProgressCount';
    case 'Resolved':
      return 'resolvedCount';
    case 'Rejected':
      return 'rejectedCount';
  }
}

function isoToTimestamp(iso: string): Timestamp {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return Timestamp.now();
  return Timestamp.fromDate(parsed);
}

function localToComplaintRecord(local: LocalComplaintRecord): ComplaintRecord {
  return {
    complaintId: local.complaintId,
    trackerHash: local.trackerHash,
    fullName: local.fullName,
    mobileNumber: local.mobileNumber,
    village: local.village,
    gramPanchayat: local.gramPanchayat,
    district: local.district,
    taluk: local.taluk,
    category: local.category,
    description: local.description,
    hasImage: local.hasImage,
    imageName: local.imageName,
    imageMimeType: local.imageMimeType,
    status: local.status,
    adminRemarks: local.adminRemarks,
    statusHistory: local.statusHistory,
    createdAt: isoToTimestamp(local.createdAtISO),
    updatedAt: isoToTimestamp(local.updatedAtISO),
  };
}

function localToTrackerRecord(local: LocalComplaintRecord): ComplaintTrackerRecord {
  return {
    complaintId: local.complaintId,
    citizenName: local.fullName,
    mobileLast4: local.mobileNumber.slice(-4),
    village: local.village,
    gramPanchayat: local.gramPanchayat,
    taluk: local.taluk,
    district: local.district,
    category: local.category,
    description: local.description,
    hasImage: local.hasImage,
    status: local.status,
    adminRemarks: local.adminRemarks,
    statusHistory: local.statusHistory,
    createdAt: isoToTimestamp(local.createdAtISO),
    updatedAt: isoToTimestamp(local.updatedAtISO),
  };
}

function mergeStats(
  remote: {
    totalComplaints: number;
    submittedCount: number;
    underReviewCount: number;
    inProgressCount: number;
    resolvedCount: number;
    rejectedCount: number;
  },
  updatedAt: Timestamp | null = null,
): SummaryStats {
  const pending = computeUnsyncedCounts();
  return {
    totalComplaints: remote.totalComplaints + pending.totalComplaints,
    submittedCount: remote.submittedCount + pending.submittedCount,
    underReviewCount: remote.underReviewCount + pending.underReviewCount,
    inProgressCount: remote.inProgressCount + pending.inProgressCount,
    resolvedCount: remote.resolvedCount + pending.resolvedCount,
    rejectedCount: remote.rejectedCount + pending.rejectedCount,
    updatedAt,
  };
}

export function getInstantCachedStats(): SummaryStats {
  const cached = readCachedRemoteStats();
  if (cached) return mergeStats(cached, null);
  return mergeStats(
    {
      totalComplaints: 0,
      submittedCount: 0,
      underReviewCount: 0,
      inProgressCount: 0,
      resolvedCount: 0,
      rejectedCount: 0,
    },
    null,
  );
}

export function generateComplaintId(): string {
  const year = new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `GC-${year}-${suffix}`;
}

export async function computeTrackerHash(
  complaintId: string,
  mobileNumber: string,
): Promise<string> {
  const normalizedId = complaintId.trim().toUpperCase();
  const normalizedMobile = mobileNumber.trim();
  const encoded = new TextEncoder().encode(`${normalizedId}:${normalizedMobile}`);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function compressImageToDataUrl(
  file: File,
): Promise<{ dataUrl: string; mimeType: 'image/jpeg' | 'image/png' | 'image/webp' }> {
  const safeMime = (
    ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])
      ? file.type
      : 'image/jpeg'
  ) as 'image/jpeg' | 'image/png' | 'image/webp';

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxDim = 1024;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Unable to process image in this browser.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.78;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 360000 && quality > 0.35) {
          quality -= 0.12;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        if (dataUrl.length > 420000) {
          const smallCanvas = document.createElement('canvas');
          smallCanvas.width = Math.round(width * 0.65);
          smallCanvas.height = Math.round(height * 0.65);
          const sctx = smallCanvas.getContext('2d');
          if (sctx) {
            sctx.fillStyle = '#FFFFFF';
            sctx.fillRect(0, 0, smallCanvas.width, smallCanvas.height);
            sctx.drawImage(canvas, 0, 0, smallCanvas.width, smallCanvas.height);
            dataUrl = smallCanvas.toDataURL('image/jpeg', 0.62);
          }
        }
        resolve({
          dataUrl,
          mimeType: dataUrl.startsWith('data:image/jpeg') ? 'image/jpeg' : safeMime,
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export interface SubmitComplaintInput {
  fullName: string;
  mobileNumber: string;
  village: string;
  gramPanchayat: string;
  district: string;
  taluk: string;
  category: ComplaintCategory;
  description: string;
  image?: {
    dataUrl: string;
    mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
    fileName: string;
  } | null;
}

export async function fetchSummaryStats(): Promise<SummaryStats> {
  if (isOfflineBrowser()) {
    return getInstantCachedStats();
  }

  try {
    const snap = await withTimeout(getDoc(doc(db, 'stats', 'summary')), 3500);
    if (!snap.exists()) {
      const zero = {
        totalComplaints: 0,
        submittedCount: 0,
        underReviewCount: 0,
        inProgressCount: 0,
        resolvedCount: 0,
        rejectedCount: 0,
      };
      writeCachedRemoteStats(zero);
      return mergeStats(zero, null);
    }
    const data = snap.data() as Partial<SummaryStats>;
    const remote = {
      totalComplaints: Number(data.totalComplaints || 0),
      submittedCount: Number(data.submittedCount || 0),
      underReviewCount: Number(data.underReviewCount || 0),
      inProgressCount: Number(data.inProgressCount || 0),
      resolvedCount: Number(data.resolvedCount || 0),
      rejectedCount: Number(data.rejectedCount || 0),
    };
    writeCachedRemoteStats(remote);
    return mergeStats(remote, data.updatedAt ?? null);
  } catch {
    return getInstantCachedStats();
  }
}

async function writeComplaintBatchToFirestore(record: LocalComplaintRecord): Promise<void> {
  const statsRef = doc(db, 'stats', 'summary');
  const statsSnap = await withTimeout(getDoc(statsRef), 3500);
  const statsExists = statsSnap.exists();

  const batch = writeBatch(db);

  batch.set(doc(db, 'complaints', record.complaintId), {
    complaintId: record.complaintId,
    trackerHash: record.trackerHash,
    fullName: record.fullName,
    mobileNumber: record.mobileNumber,
    village: record.village,
    gramPanchayat: record.gramPanchayat,
    district: record.district,
    taluk: record.taluk,
    category: record.category,
    description: record.description,
    hasImage: record.hasImage,
    imageName: record.imageName,
    imageMimeType: record.imageMimeType,
    status: 'Submitted',
    adminRemarks: '',
    statusHistory: record.statusHistory,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'complaintTrackers', record.trackerHash), {
    complaintId: record.complaintId,
    citizenName: record.fullName,
    mobileLast4: record.mobileNumber.slice(-4),
    village: record.village,
    gramPanchayat: record.gramPanchayat,
    taluk: record.taluk,
    district: record.district,
    category: record.category,
    description: record.description,
    hasImage: record.hasImage,
    status: 'Submitted',
    adminRemarks: '',
    statusHistory: record.statusHistory,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  if (record.hasImage && record.imageData && record.imageMimeType) {
    batch.set(doc(db, 'complaintImages', record.complaintId), {
      complaintId: record.complaintId,
      trackerHash: record.trackerHash,
      imageData: record.imageData,
      mimeType: record.imageMimeType,
      fileName: record.imageName || 'evidence.jpg',
      createdAt: serverTimestamp(),
    });
  }

  if (statsExists) {
    batch.update(statsRef, {
      totalComplaints: increment(1),
      submittedCount: increment(1),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(statsRef, {
      totalComplaints: 1,
      submittedCount: 1,
      underReviewCount: 0,
      inProgressCount: 0,
      resolvedCount: 0,
      rejectedCount: 0,
      updatedAt: serverTimestamp(),
    });
  }

  await withTimeout(batch.commit(), 5000);
}

export async function submitComplaint(
  input: SubmitComplaintInput,
): Promise<{ complaintId: string; savedOffline: boolean }> {
  const complaintId = generateComplaintId();
  const mobile = input.mobileNumber.trim();
  const trackerHash = await computeTrackerHash(complaintId, mobile);
  const hasImage = Boolean(input.image?.dataUrl);
  const nowISO = new Date().toISOString();

  const initialHistory: StatusHistoryEntry[] = [
    {
      status: 'Submitted',
      remark: 'Complaint registered online by citizen.',
      timestampISO: nowISO,
      updatedBy: 'Citizen Portal',
    },
  ];

  const localRecord: LocalComplaintRecord = {
    complaintId,
    trackerHash,
    fullName: input.fullName.trim().slice(0, 100),
    mobileNumber: mobile,
    village: input.village.trim().slice(0, 100),
    gramPanchayat: input.gramPanchayat.trim().slice(0, 100),
    district: input.district.trim().slice(0, 100),
    taluk: input.taluk.trim().slice(0, 100),
    category: input.category,
    description: input.description.trim().slice(0, 2000),
    hasImage,
    imageName: hasImage ? (input.image!.fileName || 'evidence.jpg').slice(0, 200) : '',
    imageMimeType: hasImage ? input.image!.mimeType : '',
    imageData: hasImage ? input.image!.dataUrl : undefined,
    status: 'Submitted',
    adminRemarks: '',
    statusHistory: initialHistory,
    createdAtISO: nowISO,
    updatedAtISO: nowISO,
    synced: false,
  };

  // Always store locally first so the record can NEVER be lost even if Wi-Fi drops mid-submit
  saveLocalComplaint(localRecord);

  if (isOfflineBrowser()) {
    return { complaintId, savedOffline: true };
  }

  try {
    await writeComplaintBatchToFirestore(localRecord);
    markComplaintSynced(complaintId);
    return { complaintId, savedOffline: false };
  } catch (err) {
    console.warn('Firestore unavailable during submit; saved safely to offline queue:', err);
    return { complaintId, savedOffline: true };
  }
}

export async function syncPendingOfflineComplaints(): Promise<number> {
  if (isOfflineBrowser()) return 0;
  const pending = getUnsyncedComplaints();
  if (pending.length === 0) return 0;

  let syncedCount = 0;
  for (const record of pending) {
    if (record.status !== 'Submitted') continue;
    try {
      await writeComplaintBatchToFirestore(record);
      markComplaintSynced(record.complaintId);
      syncedCount += 1;
    } catch {
      // Stop on first failure (likely still offline or quota issue)
      break;
    }
  }
  return syncedCount;
}

export async function trackComplaintByIdAndMobile(
  complaintId: string,
  mobileNumber: string,
): Promise<{ record: ComplaintTrackerRecord; isOfflineCopy: boolean } | null> {
  const trackerHash = await computeTrackerHash(complaintId, mobileNumber);
  const localMatch = findLocalComplaintByHash(trackerHash);

  if (isOfflineBrowser()) {
    return localMatch ? { record: localToTrackerRecord(localMatch), isOfflineCopy: !localMatch.synced } : null;
  }

  try {
    const snap = await withTimeout(getDoc(doc(db, 'complaintTrackers', trackerHash)), 3500);
    if (snap.exists()) {
      const remoteData = snap.data() as ComplaintTrackerRecord;
      return { record: remoteData, isOfflineCopy: false };
    }
  } catch {
    // Fallback cleanly to local record if network/Firestore fails
  }

  if (localMatch) {
    return { record: localToTrackerRecord(localMatch), isOfflineCopy: !localMatch.synced };
  }

  return null;
}

export async function checkIsAdminUser(
  uid: string,
  email?: string | null,
  emailVerified?: boolean | null,
): Promise<boolean> {
  if (email === 'jeevitha.kmys1312@gmail.com' && emailVerified === true) {
    return true;
  }
  if (!uid || isOfflineBrowser()) return false;
  try {
    const snap = await withTimeout(getDoc(doc(db, 'admins', uid)), 3000);
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchAllComplaintsForAdmin(): Promise<ComplaintRecord[]> {
  const localAll = readLocalComplaints();
  const byId = new Map<string, ComplaintRecord>();

  if (!isOfflineBrowser()) {
    try {
      const q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'), limit(200));
      const snap = await withTimeout(getDocs(q), 4000);
      for (const d of snap.docs) {
        const rec = d.data() as ComplaintRecord;
        byId.set(rec.complaintId, rec);
      }
    } catch {
      // Proceed smoothly with local complaints when offline or unreachable
    }
  }

  for (const loc of localAll) {
    if (!byId.has(loc.complaintId) || loc.pendingAdminUpdate) {
      byId.set(loc.complaintId, localToComplaintRecord(loc));
    }
  }

  return Array.from(byId.values()).sort((a, b) => {
    const ta = a.createdAt && typeof a.createdAt.toMillis === 'function' ? a.createdAt.toMillis() : 0;
    const tb = b.createdAt && typeof b.createdAt.toMillis === 'function' ? b.createdAt.toMillis() : 0;
    return tb - ta;
  });
}

export async function fetchComplaintImageForAdmin(
  complaintId: string,
): Promise<ComplaintImageRecord | null> {
  const local = findLocalComplaintById(complaintId);
  if (local?.imageData) {
    return {
      complaintId: local.complaintId,
      trackerHash: local.trackerHash,
      imageData: local.imageData,
      mimeType: (local.imageMimeType || 'image/jpeg') as 'image/jpeg' | 'image/png' | 'image/webp',
      fileName: local.imageName || 'evidence.jpg',
      createdAt: isoToTimestamp(local.createdAtISO),
    };
  }

  if (isOfflineBrowser()) return null;

  try {
    const snap = await withTimeout(getDoc(doc(db, 'complaintImages', complaintId)), 3500);
    if (!snap.exists()) return null;
    return snap.data() as ComplaintImageRecord;
  } catch {
    return null;
  }
}

export async function updateComplaintStatusByAdmin(params: {
  complaint: ComplaintRecord;
  newStatus: ComplaintStatus;
  adminRemarks: string;
  officerName: string;
}): Promise<StatusHistoryEntry[]> {
  const { complaint, newStatus, adminRemarks, officerName } = params;
  const trimmedRemarks = adminRemarks.trim().slice(0, 1000);
  const existingHistory = Array.isArray(complaint.statusHistory) ? complaint.statusHistory : [];
  const nowISO = new Date().toISOString();
  const nextEntry: StatusHistoryEntry = {
    status: newStatus,
    remark: trimmedRemarks || `Status updated to ${newStatus}.`,
    timestampISO: nowISO,
    updatedBy: officerName || 'Gram Panchayat Officer',
  };
  const updatedHistory = [...existingHistory.slice(-19), nextEntry];

  const existingLocal = findLocalComplaintById(complaint.complaintId);
  const updatedLocal: LocalComplaintRecord = {
    complaintId: complaint.complaintId,
    trackerHash: complaint.trackerHash,
    fullName: complaint.fullName,
    mobileNumber: complaint.mobileNumber,
    village: complaint.village,
    gramPanchayat: complaint.gramPanchayat,
    district: complaint.district,
    taluk: complaint.taluk,
    category: complaint.category,
    description: complaint.description,
    hasImage: complaint.hasImage,
    imageName: complaint.imageName,
    imageMimeType: complaint.imageMimeType,
    imageData: existingLocal?.imageData,
    status: newStatus,
    adminRemarks: trimmedRemarks,
    statusHistory: updatedHistory,
    createdAtISO: existingLocal?.createdAtISO || nowISO,
    updatedAtISO: nowISO,
    synced: existingLocal?.synced ?? true,
    pendingAdminUpdate: false,
  };

  if (isOfflineBrowser() || (existingLocal && !existingLocal.synced)) {
    saveLocalComplaint({ ...updatedLocal, pendingAdminUpdate: true });
    return updatedHistory;
  }

  try {
    const batch = writeBatch(db);

    batch.update(doc(db, 'complaints', complaint.complaintId), {
      status: newStatus,
      adminRemarks: trimmedRemarks,
      statusHistory: updatedHistory,
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'complaintTrackers', complaint.trackerHash), {
      status: newStatus,
      adminRemarks: trimmedRemarks,
      statusHistory: updatedHistory,
      updatedAt: serverTimestamp(),
    });

    if (newStatus !== complaint.status) {
      const oldField = statusToCounterField(complaint.status);
      const newField = statusToCounterField(newStatus);
      batch.update(doc(db, 'stats', 'summary'), {
        [oldField]: increment(-1),
        [newField]: increment(1),
        updatedAt: serverTimestamp(),
      });
    }

    await withTimeout(batch.commit(), 4500);
    saveLocalComplaint(updatedLocal);
    return updatedHistory;
  } catch {
    saveLocalComplaint({ ...updatedLocal, pendingAdminUpdate: true });
    return updatedHistory;
  }
}

export async function fetchAdminsList(): Promise<AdminUserRecord[]> {
  if (isOfflineBrowser()) return [];
  const path = 'admins';
  try {
    const snap = await withTimeout(getDocs(query(collection(db, path), limit(50))), 3500);
    return snap.docs.map((d) => d.data() as AdminUserRecord);
  } catch {
    return [];
  }
}

export async function addAdminOfficer(params: {
  uid: string;
  email: string;
  name: string;
  addedByUid: string;
}): Promise<void> {
  const path = `admins/${params.uid}`;
  try {
    await setDoc(doc(db, 'admins', params.uid), {
      uid: params.uid.trim(),
      email: params.email.trim().slice(0, 120),
      name: params.name.trim().slice(0, 100),
      role: 'admin',
      addedBy: params.addedByUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminOfficer(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedSampleComplaintsForAdmin(officerName: string): Promise<number> {
  const samples: Array<{
    fullName: string;
    mobileNumber: string;
    village: string;
    gramPanchayat: string;
    district: string;
    taluk: string;
    category: ComplaintCategory;
    description: string;
    status: ComplaintStatus;
    adminRemarks: string;
  }> = [
    {
      fullName: 'Ramesh Gowda',
      mobileNumber: '9845012341',
      village: 'Hinkal',
      gramPanchayat: 'Hinkal Gram Panchayat',
      district: 'Mysuru',
      taluk: 'Mysuru',
      category: 'Water Supply',
      description:
        'Overhead water tank pipeline near Ward 3 bus stop has been leaking since two days causing low pressure.',
      status: 'In Progress',
      adminRemarks: 'Junior engineer and plumber team dispatched to replace the damaged valve.',
    },
    {
      fullName: 'Lakshmi Devi',
      mobileNumber: '9845012342',
      village: 'Bogadi',
      gramPanchayat: 'Bogadi Gram Panchayat',
      district: 'Mysuru',
      taluk: 'Mysuru',
      category: 'Street Lights',
      description:
        'Four LED street lights along the school approach road are not turning on after sunset.',
      status: 'Resolved',
      adminRemarks: 'Faulty timer switch and two LED bulbs replaced. Lights verified working.',
    },
    {
      fullName: 'Manjunath Kulkarni',
      mobileNumber: '9845012343',
      village: 'Srirangapatna Rural',
      gramPanchayat: 'Ganjam Gram Panchayat',
      district: 'Mandya',
      taluk: 'Srirangapatna',
      category: 'Road Problems',
      description:
        'Deep potholes near the cooperative milk dairy turn are creating trouble for two-wheelers.',
      status: 'Under Review',
      adminRemarks: 'Site inspection scheduled for Monday with PDO and PWD supervisor.',
    },
    {
      fullName: 'Kavitha Shetty',
      mobileNumber: '9845012344',
      village: 'Kundapura Rural',
      gramPanchayat: 'Koteshwara Gram Panchayat',
      district: 'Udupi',
      taluk: 'Kundapura',
      category: 'Drainage',
      description:
        'Stormwater drain near temple main lane is blocked with silt and overflowing during rain.',
      status: 'Submitted',
      adminRemarks: '',
    },
    {
      fullName: 'Basavaraj Patil',
      mobileNumber: '9845012345',
      village: 'Alnavar',
      gramPanchayat: 'Alnavar Gram Panchayat',
      district: 'Dharwad',
      taluk: 'Dharwad',
      category: 'Waste Management',
      description:
        'Dry and wet waste collection vehicle has missed Ward 5 street for the past three mornings.',
      status: 'Resolved',
      adminRemarks: 'Route schedule corrected and Swachh Bharat supervisor briefed.',
    },
  ];

  const nowISO = new Date().toISOString();
  const builtLocals: LocalComplaintRecord[] = [];

  for (const s of samples) {
    const complaintId = generateComplaintId();
    const trackerHash = await computeTrackerHash(complaintId, s.mobileNumber);
    const history: StatusHistoryEntry[] = [
      {
        status: 'Submitted',
        remark: 'Complaint registered online by citizen.',
        timestampISO: nowISO,
        updatedBy: 'Citizen Portal',
      },
    ];
    if (s.status !== 'Submitted') {
      history.push({
        status: s.status,
        remark: s.adminRemarks || `Status updated to ${s.status}.`,
        timestampISO: nowISO,
        updatedBy: officerName,
      });
    }

    builtLocals.push({
      complaintId,
      trackerHash,
      fullName: s.fullName,
      mobileNumber: s.mobileNumber,
      village: s.village,
      gramPanchayat: s.gramPanchayat,
      district: s.district,
      taluk: s.taluk,
      category: s.category,
      description: s.description,
      hasImage: false,
      imageName: '',
      imageMimeType: '',
      status: s.status,
      adminRemarks: s.adminRemarks,
      statusHistory: history,
      createdAtISO: nowISO,
      updatedAtISO: nowISO,
      synced: false,
    });
  }

  if (!isOfflineBrowser()) {
    try {
      const statsRef = doc(db, 'stats', 'summary');
      const existingStatsSnap = await withTimeout(getDoc(statsRef), 3500);
      const statsExists = existingStatsSnap.exists();
      const counts = {
        totalComplaints: builtLocals.length,
        submittedCount: 0,
        underReviewCount: 0,
        inProgressCount: 0,
        resolvedCount: 0,
        rejectedCount: 0,
      };

      const batch = writeBatch(db);
      for (const rec of builtLocals) {
        counts[statusToCounterField(rec.status)] += 1;
        batch.set(doc(db, 'complaints', rec.complaintId), {
          complaintId: rec.complaintId,
          trackerHash: rec.trackerHash,
          fullName: rec.fullName,
          mobileNumber: rec.mobileNumber,
          village: rec.village,
          gramPanchayat: rec.gramPanchayat,
          district: rec.district,
          taluk: rec.taluk,
          category: rec.category,
          description: rec.description,
          hasImage: false,
          imageName: '',
          imageMimeType: '',
          status: rec.status,
          adminRemarks: rec.adminRemarks,
          statusHistory: rec.statusHistory,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        batch.set(doc(db, 'complaintTrackers', rec.trackerHash), {
          complaintId: rec.complaintId,
          citizenName: rec.fullName,
          mobileLast4: rec.mobileNumber.slice(-4),
          village: rec.village,
          gramPanchayat: rec.gramPanchayat,
          taluk: rec.taluk,
          district: rec.district,
          category: rec.category,
          description: rec.description,
          hasImage: false,
          status: rec.status,
          adminRemarks: rec.adminRemarks,
          statusHistory: rec.statusHistory,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      if (statsExists) {
        batch.update(statsRef, {
          totalComplaints: increment(counts.totalComplaints),
          submittedCount: increment(counts.submittedCount),
          underReviewCount: increment(counts.underReviewCount),
          inProgressCount: increment(counts.inProgressCount),
          resolvedCount: increment(counts.resolvedCount),
          rejectedCount: increment(counts.rejectedCount),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(statsRef, {
          ...counts,
          updatedAt: serverTimestamp(),
        });
      }

      await withTimeout(batch.commit(), 5000);
      for (const rec of builtLocals) {
        saveLocalComplaint({ ...rec, synced: true });
      }
      return builtLocals.length;
    } catch {
      // Fallback to local sample records
    }
  }

  for (const rec of builtLocals) {
    saveLocalComplaint(rec);
  }
  return builtLocals.length;
}
