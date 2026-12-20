import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  addAdminOfficer,
  fetchAdminsList,
  fetchAllComplaintsForAdmin,
  fetchComplaintImageForAdmin,
  removeAdminOfficer,
  seedSampleComplaintsForAdmin,
  updateComplaintStatusByAdmin,
} from '../lib/complaints';
import { auth, googleProvider } from '../lib/firebase';
import { TRANSLATIONS } from '../lib/i18n';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  type AdminUserRecord,
  type ComplaintCategory,
  type ComplaintRecord,
  type ComplaintStatus,
  type Language,
} from '../lib/types';
import { StatusBadge } from './StatusBadge';

interface AdminViewProps {
  lang: Language;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminCheckLoading: boolean;
  onStatsChanged: () => void;
}

function formatDate(ts: { toDate?: () => Date } | null | undefined, lang: Language): string {
  if (!ts || typeof ts.toDate !== 'function') return '—';
  return ts.toDate().toLocaleDateString(lang === 'kn' ? 'kn-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function AdminView({
  lang,
  user,
  authReady,
  isAdmin,
  adminCheckLoading,
  onStatsChanged,
}: AdminViewProps) {
  const t = TRANSLATIONS[lang];

  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<'complaints' | 'officers'>('complaints');

  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ComplaintCategory>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ComplaintStatus>('ALL');
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState('');

  // Modal state
  const [selected, setSelected] = useState<ComplaintRecord | null>(null);
  const [modalStatus, setModalStatus] = useState<ComplaintStatus>('Submitted');
  const [modalRemarks, setModalRemarks] = useState('');
  const [modalImage, setModalImage] = useState<string | null>(null);
  const [modalImageLoading, setModalImageLoading] = useState(false);
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [modalError, setModalError] = useState('');

  // Officers state
  const [officers, setOfficers] = useState<AdminUserRecord[]>([]);
  const [newOfficerUid, setNewOfficerUid] = useState('');
  const [newOfficerEmail, setNewOfficerEmail] = useState('');
  const [newOfficerName, setNewOfficerName] = useState('');
  const [officerError, setOfficerError] = useState('');
  const [addingOfficer, setAddingOfficer] = useState(false);

  const loadComplaints = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingList(true);
    setListError('');
    try {
      const items = await fetchAllComplaintsForAdmin();
      setComplaints(items);
    } catch (err) {
      console.error('Admin load complaints error:', err);
      setListError('Unable to load complaints from Firestore. Please check your permissions.');
    } finally {
      setLoadingList(false);
    }
  }, [isAdmin]);

  const loadOfficers = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const list = await fetchAdminsList();
      setOfficers(list);
    } catch (err) {
      console.error('Load officers error:', err);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadComplaints();
      void loadOfficers();
    }
  }, [authReady, isAdmin, loadComplaints, loadOfficers]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in was cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setComplaints([]);
    setSelected(null);
  };

  const openComplaintModal = async (item: ComplaintRecord) => {
    setSelected(item);
    setModalStatus(item.status);
    setModalRemarks(item.adminRemarks || '');
    setModalError('');
    setModalImage(null);

    if (item.hasImage) {
      setModalImageLoading(true);
      try {
        const imgDoc = await fetchComplaintImageForAdmin(item.complaintId);
        setModalImage(imgDoc?.imageData || null);
      } catch {
        setModalImage(null);
      } finally {
        setModalImageLoading(false);
      }
    }
  };

  const handleSaveUpdate = async () => {
    if (!selected || !user) return;
    setSavingUpdate(true);
    setModalError('');
    try {
      const officerName = user.displayName || user.email || 'Gram Panchayat Officer';
      const updatedHistory = await updateComplaintStatusByAdmin({
        complaint: selected,
        newStatus: modalStatus,
        adminRemarks: modalRemarks,
        officerName,
      });

      setComplaints((prev) =>
        prev.map((c) =>
          c.complaintId === selected.complaintId
            ? {
                ...c,
                status: modalStatus,
                adminRemarks: modalRemarks.trim(),
                statusHistory: updatedHistory,
              }
            : c,
        ),
      );
      setSelected((prev) =>
        prev
          ? {
              ...prev,
              status: modalStatus,
              adminRemarks: modalRemarks.trim(),
              statusHistory: updatedHistory,
            }
          : null,
      );
      onStatsChanged();
      showToast(t.admin.modal.savedToast);
      setSelected(null);
    } catch (err) {
      console.error('Update complaint failed:', err);
      setModalError('Unable to save status update. Please try again.');
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleSeed = async () => {
    if (!user || seeding) return;
    setSeeding(true);
    try {
      await seedSampleComplaintsForAdmin(user.displayName || user.email || 'Gram Panchayat Officer');
      await loadComplaints();
      onStatsChanged();
      showToast(t.admin.seedDone);
    } catch (err) {
      console.error('Seed failed:', err);
      setListError('Unable to add sample complaints.');
    } finally {
      setSeeding(false);
    }
  };

  const handleAddOfficer = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setOfficerError('');
    if (!/^[a-zA-Z0-9_-]{4,128}$/.test(newOfficerUid.trim())) {
      setOfficerError('Please enter a valid Firebase User UID.');
      return;
    }
    if (!newOfficerEmail.includes('@')) {
      setOfficerError('Please enter a valid officer email address.');
      return;
    }
    if (newOfficerName.trim().length < 2) {
      setOfficerError('Please enter the officer name.');
      return;
    }
    setAddingOfficer(true);
    try {
      await addAdminOfficer({
        uid: newOfficerUid.trim(),
        email: newOfficerEmail.trim(),
        name: newOfficerName.trim(),
        addedByUid: user.uid,
      });
      setNewOfficerUid('');
      setNewOfficerEmail('');
      setNewOfficerName('');
      await loadOfficers();
      showToast('Officer authorized successfully.');
    } catch (err) {
      console.error('Add officer error:', err);
      setOfficerError('Unable to add officer.');
    } finally {
      setAddingOfficer(false);
    }
  };

  const handleRemoveOfficer = async (uid: string) => {
    try {
      await removeAdminOfficer(uid);
      await loadOfficers();
      showToast('Officer access removed.');
    } catch (err) {
      console.error('Remove officer error:', err);
    }
  };

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return complaints.filter((c) => {
      if (categoryFilter !== 'ALL' && c.category !== categoryFilter) return false;
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.complaintId.toLowerCase().includes(q) ||
        c.fullName.toLowerCase().includes(q) ||
        c.village.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.gramPanchayat.toLowerCase().includes(q)
      );
    });
  }, [complaints, searchTerm, categoryFilter, statusFilter]);

  const kpis = useMemo(() => {
    let pending = 0;
    let inProgress = 0;
    let resolved = 0;
    for (const c of complaints) {
      if (c.status === 'Submitted' || c.status === 'Under Review') pending += 1;
      else if (c.status === 'In Progress') inProgress += 1;
      else if (c.status === 'Resolved') resolved += 1;
    }
    return {
      total: complaints.length,
      pending,
      inProgress,
      resolved,
    };
  }, [complaints]);

  if (!authReady || adminCheckLoading) {
    return (
      <section className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-[#D5E5DA] bg-white p-8 shadow-sm">
          <p className="text-sm font-medium text-[#43574B]">Checking session…</p>
        </div>
      </section>
    );
  }

  // Not signed in
  if (!user) {
    return (
      <section className="mx-auto max-w-md px-4 py-14 sm:px-6 lg:py-20">
        <div className="rounded-2xl border border-[#D5E5DA] bg-white p-7 text-center shadow-sm sm:p-9">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-[#EBF6EE] text-[#14532D] border border-[#CBE4D3]">
            <ShieldCheck className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-[#14532D]">{t.admin.loginTitle}</h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#43574B]">{t.admin.loginDesc}</p>

          {authError && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#F5C2C2] bg-[#FEECEC] px-3.5 py-2.5 text-left text-xs text-[#991B1B]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={signingIn}
            className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-lg bg-[#14532D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#166534] disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{signingIn ? t.admin.signingIn : t.admin.signInGoogle}</span>
          </button>
        </div>
      </section>
    );
  }

  // Signed in, but not an authorized admin
  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-lg px-4 py-14 sm:px-6 lg:py-20">
        <div className="rounded-2xl border border-[#F3D9A4] bg-white p-7 text-center shadow-sm sm:p-9">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF8EC] text-[#92400E]">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#143322]">{t.admin.unauthorizedTitle}</h1>
          <p className="mt-2 text-sm text-[#43574B]">{t.admin.unauthorizedDesc}</p>
          <div className="mt-4 rounded-lg border border-[#E6F0E9] bg-[#F6FBF7] px-3.5 py-2.5 text-left text-xs text-[#374151]">
            <p className="font-semibold text-[#143322]">{user.email}</p>
            <p className="mt-1 break-all font-mono text-[#5B6E62]">
              {t.admin.officers.yourUidLabel}: {user.uid}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-6 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#C6DBD0] bg-white px-5 py-2 text-sm font-semibold text-[#143322] hover:bg-[#F3F9F4]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{t.admin.signOut}</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#14532D] sm:text-3xl">
            {t.admin.dashboardTitle}
          </h1>
          <p className="mt-1 text-sm text-[#43574B]">
            {t.admin.dashboardSubtitle} · {user.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadComplaints()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#C6DBD0] bg-white px-3.5 py-1.5 text-sm font-medium text-[#143322] hover:bg-[#F3F9F4]"
          >
            <RefreshCw className={`h-4 w-4 ${loadingList ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{t.admin.refreshBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleSeed}
            disabled={seeding}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#15803D] bg-[#EBF6EE] px-3.5 py-1.5 text-sm font-semibold text-[#14532D] hover:bg-[#DCFCE7] disabled:opacity-60"
          >
            <Database className="h-4 w-4" aria-hidden="true" />
            <span>{seeding ? t.admin.seedingBtn : t.admin.seedBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#C6DBD0] bg-white px-3.5 py-1.5 text-sm font-medium text-[#43574B] hover:bg-[#FEECEC] hover:text-[#991B1B] hover:border-[#F5C2C2]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{t.admin.signOut}</span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#B6E2C5] bg-[#E7F6EC] px-4 py-2.5 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex items-center gap-1 border-b border-[#D5E5DA]">
        <button
          type="button"
          onClick={() => setActiveTab('complaints')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'complaints'
              ? 'border-[#14532D] text-[#14532D]'
              : 'border-transparent text-[#5B6E62] hover:text-[#14532D]'
          }`}
        >
          {t.admin.officers.tabComplaints}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('officers')}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'officers'
              ? 'border-[#14532D] text-[#14532D]'
              : 'border-transparent text-[#5B6E62] hover:text-[#14532D]'
          }`}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>{t.admin.officers.tabOfficers}</span>
        </button>
      </div>

      {activeTab === 'complaints' ? (
        <div className="mt-6 space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-[#D5E5DA] bg-white px-5 py-4 shadow-xs">
              <p className="tabular-nums text-2xl font-bold text-[#14532D]">{kpis.total}</p>
              <p className="mt-1 text-xs font-medium text-[#43574B]">{t.admin.kpis.total}</p>
            </div>
            <div className="rounded-xl border border-[#D5E5DA] bg-white px-5 py-4 shadow-xs">
              <p className="tabular-nums text-2xl font-bold text-[#92400E]">{kpis.pending}</p>
              <p className="mt-1 text-xs font-medium text-[#43574B]">{t.admin.kpis.pending}</p>
            </div>
            <div className="rounded-xl border border-[#D5E5DA] bg-white px-5 py-4 shadow-xs">
              <p className="tabular-nums text-2xl font-bold text-[#1E40AF]">{kpis.inProgress}</p>
              <p className="mt-1 text-xs font-medium text-[#43574B]">{t.admin.kpis.inProgress}</p>
            </div>
            <div className="rounded-xl border border-[#D5E5DA] bg-white px-5 py-4 shadow-xs">
              <p className="tabular-nums text-2xl font-bold text-[#15803D]">{kpis.resolved}</p>
              <p className="mt-1 text-xs font-medium text-[#43574B]">{t.admin.kpis.resolved}</p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col gap-3 rounded-xl border border-[#D5E5DA] bg-white p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7C71]" aria-hidden="true" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.admin.searchPlaceholder}
                className="w-full rounded-lg border border-[#C6DBD0] py-2 pl-9 pr-3 text-sm text-[#1A2E22] placeholder:text-[#7A8C80] focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/20"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | ComplaintCategory)}
              aria-label="Filter by category"
              className="rounded-lg border border-[#C6DBD0] bg-white px-3 py-2 text-sm text-[#1A2E22] focus:border-[#15803D] focus:outline-none"
            >
              <option value="ALL">{t.admin.allCategories}</option>
              {COMPLAINT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.categories[cat]}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ComplaintStatus)}
              aria-label="Filter by status"
              className="rounded-lg border border-[#C6DBD0] bg-white px-3 py-2 text-sm text-[#1A2E22] focus:border-[#15803D] focus:outline-none"
            >
              <option value="ALL">{t.admin.allStatuses}</option>
              {COMPLAINT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {t.statuses[st]}
                </option>
              ))}
            </select>
          </div>

          {listError && (
            <div className="flex items-start gap-2 rounded-lg border border-[#F5C2C2] bg-[#FEECEC] px-4 py-3 text-sm text-[#991B1B]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{listError}</span>
            </div>
          )}

          {/* Table (Desktop) & Cards (Mobile) */}
          <div className="rounded-xl border border-[#D5E5DA] bg-white shadow-xs overflow-hidden">
            {loadingList ? (
              <div className="p-8 text-center text-sm text-[#5B6E62]">Loading complaints…</div>
            ) : filtered.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-medium text-[#43574B]">
                  {complaints.length === 0 ? t.admin.table.empty : t.admin.table.emptyFiltered}
                </p>
              </div>
            ) : (
              <>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#E6F0E9] bg-[#F5FBF6] text-xs font-semibold text-[#14532D]">
                      <tr>
                        <th className="px-4 py-3">{t.admin.table.id}</th>
                        <th className="px-4 py-3">{t.admin.table.citizen}</th>
                        <th className="px-4 py-3">{t.admin.table.location}</th>
                        <th className="px-4 py-3">{t.admin.table.category}</th>
                        <th className="px-4 py-3">{t.admin.table.date}</th>
                        <th className="px-4 py-3">{t.admin.table.status}</th>
                        <th className="px-4 py-3 text-right">{t.admin.table.action}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EDF4EF]">
                      {filtered.map((item) => (
                        <tr key={item.complaintId} className="hover:bg-[#F8FCF9]">
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-[#14532D] tabular-nums whitespace-nowrap">
                            {item.complaintId}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-[#143322]">{item.fullName}</p>
                            <p className="font-mono text-xs text-[#5B6E62] tabular-nums">
                              {item.mobileNumber}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-[#374151]">
                            <p>{item.village}</p>
                            <p className="text-xs text-[#5B6E62]">{item.district}</p>
                          </td>
                          <td className="px-4 py-3 text-[#374151] whitespace-nowrap">
                            {t.categories[item.category]}
                          </td>
                          <td className="px-4 py-3 text-xs text-[#5B6E62] tabular-nums whitespace-nowrap">
                            {formatDate(item.createdAt, lang)}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={item.status} lang={lang} />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => void openComplaintModal(item)}
                              className="rounded-md border border-[#C6DBD0] bg-white px-3 py-1.5 text-xs font-semibold text-[#14532D] hover:border-[#15803D] hover:bg-[#EBF6EE] whitespace-nowrap"
                            >
                              {t.admin.table.manageBtn}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="divide-y divide-[#EDF4EF] md:hidden">
                  {filtered.map((item) => (
                    <div key={item.complaintId} className="space-y-2.5 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-xs font-bold text-[#14532D] tabular-nums">
                            {item.complaintId}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-[#143322]">
                            {item.fullName}
                          </p>
                        </div>
                        <StatusBadge status={item.status} lang={lang} />
                      </div>
                      <p className="text-xs text-[#43574B]">
                        {t.categories[item.category]} · {item.village}, {item.district}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-[#5B6E62] tabular-nums">
                          {formatDate(item.createdAt, lang)}
                        </span>
                        <button
                          type="button"
                          onClick={() => void openComplaintModal(item)}
                          className="rounded-md border border-[#C6DBD0] bg-white px-3 py-1.5 text-xs font-semibold text-[#14532D] hover:bg-[#EBF6EE]"
                        >
                          {t.admin.table.manageBtn}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        /* Authorized Officers Tab */
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#D5E5DA] bg-white p-6 shadow-xs lg:col-span-7">
            <h2 className="text-lg font-bold text-[#14532D]">{t.admin.officers.title}</h2>
            <p className="mt-1 text-sm text-[#43574B]">{t.admin.officers.desc}</p>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between rounded-lg border border-[#CBE4D3] bg-[#F3F9F4] px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-[#14532D]">{BOOTSTRAPPED_ADMIN_EMAIL}</p>
                  <p className="text-xs text-[#15803D]">{t.admin.officers.primaryAdminLabel}</p>
                </div>
              </div>

              {officers.map((off) => (
                <div
                  key={off.uid}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E6F0E9] px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#143322]">{off.name}</p>
                    <p className="text-xs text-[#43574B]">{off.email}</p>
                    <p className="mt-0.5 break-all font-mono text-[11px] text-[#5B6E62]">
                      {off.uid}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRemoveOfficer(off.uid)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#F5C2C2] bg-white px-3 py-1.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEECEC]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.admin.officers.removeBtn}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleAddOfficer}
            className="rounded-xl border border-[#D5E5DA] bg-white p-6 shadow-xs lg:col-span-5"
          >
            <h3 className="flex items-center gap-2 text-base font-bold text-[#14532D]">
              <UserPlus className="h-4.5 w-4.5" aria-hidden="true" />
              <span>{t.admin.officers.addBtn}</span>
            </h3>

            {officerError && (
              <p className="mt-3 rounded-md border border-[#F5C2C2] bg-[#FEECEC] px-3 py-2 text-xs text-[#991B1B]">
                {officerError}
              </p>
            )}

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#143322]">
                  {t.admin.officers.uidLabel}
                </label>
                <input
                  type="text"
                  value={newOfficerUid}
                  onChange={(e) => setNewOfficerUid(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#C6DBD0] px-3 py-2 font-mono text-xs focus:border-[#15803D] focus:outline-none"
                  placeholder="Firebase User UID"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#143322]">
                  {t.admin.officers.emailLabel}
                </label>
                <input
                  type="email"
                  value={newOfficerEmail}
                  onChange={(e) => setNewOfficerEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#C6DBD0] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
                  placeholder="officer@example.gov.in"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#143322]">
                  {t.admin.officers.nameLabel}
                </label>
                <input
                  type="text"
                  value={newOfficerName}
                  onChange={(e) => setNewOfficerName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#C6DBD0] px-3 py-2 text-sm focus:border-[#15803D] focus:outline-none"
                  placeholder="PDO Officer Name"
                />
              </div>
              <button
                type="submit"
                disabled={addingOfficer}
                className="w-full rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#166534] disabled:opacity-60"
              >
                {t.admin.officers.addBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Detail & Update Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gc-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#D5E5DA] bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-[#E6F0E9] bg-white px-6 py-4">
              <div>
                <h2 id="gc-modal-title" className="text-lg font-bold text-[#14532D]">
                  {t.admin.modal.title}
                </h2>
                <p className="font-mono text-xs font-semibold text-[#15803D] tabular-nums">
                  {selected.complaintId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-md p-2 text-[#5B6E62] hover:bg-[#F3F9F4] hover:text-[#143322]"
                aria-label={t.admin.modal.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium text-[#5B6E62]">{t.track.details.citizenName}</dt>
                  <dd className="text-sm font-semibold text-[#143322]">{selected.fullName}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#5B6E62]">{t.admin.modal.mobile}</dt>
                  <dd className="font-mono text-sm font-semibold text-[#143322] tabular-nums">
                    {selected.mobileNumber}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#5B6E62]">{t.admin.modal.village}</dt>
                  <dd className="text-sm text-[#143322]">{selected.village}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#5B6E62]">{t.admin.modal.gp}</dt>
                  <dd className="text-sm text-[#143322]">{selected.gramPanchayat}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#5B6E62]">{t.admin.modal.talukDistrict}</dt>
                  <dd className="text-sm text-[#143322]">
                    {selected.taluk}, {selected.district}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#5B6E62]">{t.admin.modal.category}</dt>
                  <dd className="text-sm font-semibold text-[#143322]">
                    {t.categories[selected.category]}
                  </dd>
                </div>
              </dl>

              <div className="border-t border-[#E6F0E9] pt-4">
                <h3 className="text-xs font-medium text-[#5B6E62]">{t.admin.modal.description}</h3>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#1F2937]">
                  {selected.description}
                </p>
              </div>

              <div className="border-t border-[#E6F0E9] pt-4">
                <h3 className="text-xs font-medium text-[#5B6E62]">{t.admin.modal.evidencePhoto}</h3>
                {!selected.hasImage ? (
                  <p className="mt-1 text-sm text-[#5B6E62]">{t.admin.modal.noPhoto}</p>
                ) : modalImageLoading ? (
                  <p className="mt-1 text-sm text-[#5B6E62]">{t.admin.modal.loadingPhoto}</p>
                ) : modalImage ? (
                  <img
                    src={modalImage}
                    alt={`Evidence for complaint ${selected.complaintId}`}
                    className="mt-2 max-h-72 w-full rounded-xl border border-[#D5E5DA] bg-[#F5FBF6] object-contain"
                  />
                ) : (
                  <p className="mt-1 text-sm text-[#5B6E62]">{t.admin.modal.noPhoto}</p>
                )}
              </div>

              <div className="space-y-4 rounded-xl border border-[#CBE4D3] bg-[#F3F9F4] p-4">
                <div>
                  <label htmlFor="modal-status" className="block text-sm font-semibold text-[#14532D]">
                    {t.admin.modal.updateStatus}
                  </label>
                  <select
                    id="modal-status"
                    value={modalStatus}
                    onChange={(e) => setModalStatus(e.target.value as ComplaintStatus)}
                    className="mt-1.5 w-full rounded-lg border border-[#C6DBD0] bg-white px-3.5 py-2.5 text-sm text-[#1A2E22] focus:border-[#15803D] focus:outline-none"
                  >
                    {COMPLAINT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {t.statuses[st]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="modal-remarks" className="block text-sm font-semibold text-[#14532D]">
                    {t.admin.modal.remarksLabel}
                  </label>
                  <textarea
                    id="modal-remarks"
                    rows={3}
                    maxLength={1000}
                    value={modalRemarks}
                    onChange={(e) => setModalRemarks(e.target.value)}
                    placeholder={t.admin.modal.remarksPlaceholder}
                    className="mt-1.5 w-full rounded-lg border border-[#C6DBD0] bg-white px-3.5 py-2.5 text-sm text-[#1A2E22] placeholder:text-[#7A8C80] focus:border-[#15803D] focus:outline-none"
                  />
                </div>

                {modalError && (
                  <p className="text-xs font-medium text-[#991B1B]">{modalError}</p>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="rounded-lg border border-[#C6DBD0] bg-white px-4 py-2 text-sm font-semibold text-[#43574B] hover:bg-[#F8FCF9]"
                  >
                    {t.admin.modal.close}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSaveUpdate()}
                    disabled={savingUpdate}
                    className="rounded-lg bg-[#14532D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#166534] disabled:opacity-60"
                  >
                    {savingUpdate ? t.admin.modal.savingBtn : t.admin.modal.saveBtn}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
