import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { apiRequest } from './lib/api.ts';
import {
  ActivityTab,
  BorrowRequestItem,
  CampusItem,
  ChatMessage,
  DraftListing,
  LendingListingItem,
  SafeHub,
  ScreenName,
  StudentVault,
  UserProfile,
} from './types/neednear.ts';
import { Header } from './components/Header.tsx';
import { ExploreScreen } from './components/ExploreScreen.tsx';
import { ItemDetailScreen } from './components/ItemDetailScreen.tsx';
import { ListItemScreen } from './components/ListItemScreen.tsx';
import { ActivityScreen } from './components/ActivityScreen.tsx';
import { SafetyScreen } from './components/SafetyScreen.tsx';
import { ProfileScreen } from './components/ProfileScreen.tsx';
import { Footer, MobileBottomNav } from './components/FooterAndNav.tsx';
import { AuthPromptModal, ChatDrawer, PickupPassModal, SafeZonesModal } from './components/Modals.tsx';

function NeedNearAppShell() {
  const {
    firebaseUser,
    profile,
    vault,
    savedIds,
    notifications,
    signingIn,
    signInWithGoogle,
    logout,
    setSavedIds,
    setNotifications,
    setProfile,
    setVault,
  } = useAuth();

  const [screen, setScreen] = useState<ScreenName>('explore');
  const [activityTab, setActivityTab] = useState<ActivityTab>('borrowing');
  const [hubs, setHubs] = useState<SafeHub[]>([]);
  const [items, setItems] = useState<CampusItem[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [selectedItemId, setSelectedItemId] = useState<string>('casio-fx-991ex');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHubFilter, setSelectedHubFilter] = useState('all');
  const [activeHubName, setActiveHubName] = useState('North Campus Hub');

  const [borrows, setBorrows] = useState<BorrowRequestItem[]>([]);
  const [lendingListings, setLendingListings] = useState<LendingListingItem[]>([]);
  const [drafts, setDrafts] = useState<DraftListing[]>([]);
  const [chatThreads, setChatThreads] = useState<Record<string, ChatMessage[]>>({});

  const [safeZonesOpen, setSafeZonesOpen] = useState(false);
  const [pickupPassRequest, setPickupPassRequest] = useState<BorrowRequestItem | null>(null);
  const [chatModal, setChatModal] = useState<{
    open: boolean;
    peerName: string;
    peerRole: string;
    itemTitle: string;
  }>({ open: false, peerName: '', peerRole: '', itemTitle: '' });
  const [sendingChat, setSendingChat] = useState(false);
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [authPrompt, setAuthPrompt] = useState<{ open: boolean; reason: string }>({ open: false, reason: '' });
  const [toast, setToast] = useState<{ message: string; icon?: string } | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark';
    }
    return 'light';
  });

  const heroSearchRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('neednear_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const notify = useCallback((message: string, icon = 'check_circle') => {
    setToast({ message, icon });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4000);
  }, []);

  const loadPublicData = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const [hubsRes, itemsRes] = await Promise.all([
        apiRequest<{ hubs: SafeHub[] }>('/api/hubs'),
        apiRequest<{ items: CampusItem[]; savedIds: string[] }>('/api/items'),
      ]);
      setHubs(hubsRes.hubs);
      setItems(itemsRes.items);
      if (itemsRes.items.length > 0) {
        setSelectedItemId((prev) => (itemsRes.items.some((i) => i.id === prev) ? prev : itemsRes.items[0].id));
      }
      if (itemsRes.savedIds?.length) {
        setSavedIds(itemsRes.savedIds);
      }
    } catch (err) {
      console.error('Failed to load marketplace:', err);
      notify('Could not load campus marketplace right now.', 'error');
    } finally {
      setLoadingCatalog(false);
    }
  }, [notify, setSavedIds]);

  const loadUserWorkspace = useCallback(async () => {
    if (!firebaseUser) {
      setBorrows([]);
      setLendingListings([]);
      setDrafts([]);
      setChatThreads({});
      return;
    }
    try {
      const [borrowsRes, lendingRes, draftsRes, msgsRes] = await Promise.all([
        apiRequest<{ borrows: BorrowRequestItem[] }>('/api/borrows', { requireAuth: true }),
        apiRequest<{ listings: LendingListingItem[] }>('/api/lending', { requireAuth: true }),
        apiRequest<{ drafts: DraftListing[] }>('/api/drafts', { requireAuth: true }),
        apiRequest<{ threads: Record<string, ChatMessage[]> }>('/api/messages', { requireAuth: true }),
      ]);
      setBorrows(borrowsRes.borrows);
      setLendingListings(lendingRes.listings);
      setDrafts(draftsRes.drafts);
      setChatThreads(msgsRes.threads);
    } catch (err) {
      console.error('Failed to load user workspace:', err);
    }
  }, [firebaseUser]);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    void loadUserWorkspace();
  }, [loadUserWorkspace]);

  const navigate = useCallback((nextScreen: ScreenName, opts?: { tab?: ActivityTab }) => {
    setScreen(nextScreen);
    if (opts?.tab) setActivityTab(opts.tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const requireSignedIn = useCallback(
    (reason: string): boolean => {
      if (firebaseUser) return true;
      setAuthPrompt({ open: true, reason });
      return false;
    },
    [firebaseUser]
  );

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) || items[0],
    [items, selectedItemId]
  );

  const relatedItems = useMemo(
    () => items.filter((i) => i.id !== selectedItem?.id),
    [items, selectedItem]
  );

  const savedItemObjects = useMemo(
    () => items.filter((i) => savedIds.includes(i.id)),
    [items, savedIds]
  );

  const handleOpenItem = (item: CampusItem) => {
    setSelectedItemId(item.id);
    navigate('detail');
    apiRequest(`/api/items/${item.id}`).catch(() => {});
  };

  const handleOpenItemById = (itemId: string) => {
    const found = items.find((i) => i.id === itemId);
    if (found) handleOpenItem(found);
  };

  const handleToggleSave = async (itemId: string) => {
    if (!requireSignedIn('Sign in with Google to bookmark campus gear to your profile.')) return;
    try {
      const res = await apiRequest<{ saved: boolean; savedIds: string[] }>(`/api/saved/${itemId}`, {
        method: 'POST',
        requireAuth: true,
      });
      setSavedIds(res.savedIds);
      notify(res.saved ? 'Saved to your campus bookmarks' : 'Removed from saved items', 'favorite');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to update bookmark', 'error');
    }
  };

  const handleSubmitBooking = async (payload: {
    item: CampusItem;
    monthLabel: string;
    startDay: number;
    endDay: number;
    totalDays: number;
    pickupSlot: string;
    purposeNote: string;
  }) => {
    if (!requireSignedIn('Sign in with Google to send an encrypted borrow request and receive a Handoff PIN.')) return;
    setSubmittingBooking(true);
    try {
      const res = await apiRequest<{ borrow: BorrowRequestItem }>('/api/borrows', {
        method: 'POST',
        requireAuth: true,
        body: JSON.stringify({
          itemId: payload.item.id,
          datesLabel: `${payload.monthLabel} ${payload.startDay} – ${payload.monthLabel} ${payload.endDay} (${payload.totalDays} Days)`,
          durationLabel: `${payload.totalDays} Days Proposed`,
          pickupSlot: payload.pickupSlot,
          purposeNote: payload.purposeNote,
        }),
      });
      setBorrows((prev) => [res.borrow, ...prev]);
      notify(`Encrypted reservation transmitted to ${payload.item.owner.name.split(' ')[0]}!`, 'mark_email_read');
      navigate('activity', { tab: 'borrowing' });
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to submit request', 'error');
    } finally {
      setSubmittingBooking(false);
    }
  };

  const handlePublishListing = async (payload: {
    title: string;
    category: string;
    department: string;
    condition: string;
    notes: string;
    sharingMode: 'lend' | 'rent' | 'give';
    price: string;
    priceUnit: string;
    deposit: string;
    pickupLocation: string;
    customRules: string;
    imageUrl?: string;
    svgKey?: string;
  }) => {
    if (!requireSignedIn('Sign in with Google to publish study gear to the campus marketplace.')) return;
    try {
      const res = await apiRequest<{ item: CampusItem }>('/api/items', {
        method: 'POST',
        requireAuth: true,
        body: JSON.stringify(payload),
      });
      setItems((prev) => [res.item, ...prev]);
      await loadUserWorkspace();
      notify('Listing published live to Cloud SQL!', 'check_circle');
      navigate('activity', { tab: 'lending' });
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to publish listing', 'error');
    }
  };

  const handleSaveDraft = async (draft: Omit<DraftListing, 'id' | 'savedAt'>) => {
    if (!requireSignedIn('Sign in with Google to save encrypted listing drafts.')) return;
    try {
      const res = await apiRequest<{ draft: DraftListing }>('/api/drafts', {
        method: 'POST',
        requireAuth: true,
        body: JSON.stringify(draft),
      });
      setDrafts((prev) => [res.draft, ...prev]);
      notify('Saved encrypted draft to Cloud SQL', 'drafts');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save draft', 'error');
    }
  };

  const handleDeleteDraft = async (draftId: string) => {
    if (!requireSignedIn('Sign in required.')) return;
    try {
      await apiRequest(`/api/drafts/${draftId}`, { method: 'DELETE', requireAuth: true });
      setDrafts((prev) => prev.filter((d) => d.id !== draftId));
      notify('Draft deleted', 'delete');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to delete draft', 'error');
    }
  };

  const handleBorrowAction = async (
    borrowId: string,
    action: 'mark_received' | 'update_dates' | 'cancel' | 'fast_track_approve' | 'accept' | 'decline' | 'mark_returned',
    datesLabel?: string
  ) => {
    try {
      await apiRequest(`/api/borrows/${borrowId}`, {
        method: 'PATCH',
        requireAuth: true,
        body: JSON.stringify({ action, datesLabel }),
      });
      await Promise.all([loadUserWorkspace(), loadPublicData()]);
      const messagesByAction: Record<string, string> = {
        mark_received: 'Pickup confirmed! Loan marked in your possession.',
        update_dates: `Proposed dates updated to ${datesLabel}`,
        cancel: 'Borrow request retracted.',
        fast_track_approve: 'Campus peer approved! Encrypted Handoff PIN unlocked.',
        accept: 'Request accepted! Borrower notified with encrypted Handoff PIN.',
        decline: 'Request declined.',
        mark_returned: 'Item verified returned!',
      };
      notify(messagesByAction[action] || 'Updated successfully', 'task_alt');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Action failed', 'error');
    }
  };

  const handleBoostListing = async (itemId: string) => {
    try {
      await apiRequest(`/api/items/${itemId}/boost`, { method: 'POST', requireAuth: true });
      await Promise.all([loadUserWorkspace(), loadPublicData()]);
      notify('Listing visibility boosted for 24h!', 'bolt');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to boost listing', 'error');
    }
  };

  const handleOpenChat = (peerName: string, peerRole: string, itemTitle: string) => {
    if (!requireSignedIn('Sign in with Google to message peers via encrypted campus chat.')) return;
    setChatModal({ open: true, peerName, peerRole, itemTitle });
  };

  const handleSendMessage = async (text: string) => {
    const peerName = chatModal.peerName;
    setSendingChat(true);
    try {
      const res = await apiRequest<{ message: ChatMessage }>('/api/messages', {
        method: 'POST',
        requireAuth: true,
        body: JSON.stringify({
          peerName,
          itemTitle: chatModal.itemTitle,
          text,
        }),
      });
      setChatThreads((prev) => ({
        ...prev,
        [peerName]: [...(prev[peerName] || []), res.message],
      }));
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to send encrypted message', 'error');
    } finally {
      setSendingChat(false);
    }
  };

  const handleSaveVault = async (updates: {
    displayName: string;
    major: string;
    year: string;
    homeHubId: string;
    studentIdCode: string;
    emergencyHubNote: string;
  }) => {
    try {
      const res = await apiRequest<{ profile: UserProfile; vault: StudentVault }>('/api/me/vault', {
        method: 'PUT',
        requireAuth: true,
        body: JSON.stringify(updates),
      });
      setProfile(res.profile);
      setVault(res.vault);
      notify('Profile and encrypted student vault saved!', 'enhanced_encryption');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save vault', 'error');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiRequest('/api/notifications/read-all', { method: 'POST', requireAuth: true });
      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    } catch {
      // ignore
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      setAuthPrompt({ open: false, reason: '' });
      notify('Signed in securely with Google!', 'verified_user');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Sign-in cancelled or failed', 'error');
    }
  };

  const handleChangeTheme = (nextTheme: 'light' | 'dark') => {
    if (nextTheme === theme) return;
    setTheme(nextTheme);
    notify(
      nextTheme === 'dark' ? 'Switched to Dark Mode' : 'Switched to Light Mode',
      nextTheme === 'dark' ? 'dark_mode' : 'light_mode'
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Header
        currentScreen={screen}
        onNavigate={navigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeHubName={activeHubName}
        onSelectHub={() => setSafeZonesOpen(true)}
        notifications={notifications}
        onMarkAllNotificationsRead={handleMarkAllRead}
        profile={profile}
        isSignedIn={Boolean(firebaseUser)}
        signingIn={signingIn}
        onSignIn={handleGoogleSignIn}
      />

      <main className="w-full pt-16 md:pt-20 flex-1 bg-surface">
        {screen === 'explore' && (
          <ExploreScreen
            items={items}
            hubs={hubs}
            loading={loadingCatalog}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedHubFilter={selectedHubFilter}
            onSelectHubFilter={setSelectedHubFilter}
            onOpenItem={handleOpenItem}
            onNavigate={(s) => navigate(s)}
            onOpenSafeZones={() => setSafeZonesOpen(true)}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            heroSearchInputRef={heroSearchRef}
          />
        )}

        {screen === 'detail' && selectedItem && (
          <ItemDetailScreen
            item={selectedItem}
            hubs={hubs}
            relatedItems={relatedItems}
            isSaved={savedIds.includes(selectedItem.id)}
            submitting={submittingBooking}
            onToggleSave={handleToggleSave}
            onBackToExplore={() => navigate('explore')}
            onSelectItem={handleOpenItem}
            onSubmitBooking={handleSubmitBooking}
            onOpenChat={handleOpenChat}
            onOpenSafeZones={() => setSafeZonesOpen(true)}
            onNotify={notify}
          />
        )}

        {screen === 'list' && (
          <ListItemScreen
            hubs={hubs}
            drafts={drafts}
            onSaveDraft={handleSaveDraft}
            onDeleteDraft={handleDeleteDraft}
            onPublishListing={handlePublishListing}
            onNavigate={navigate}
            onNotify={notify}
          />
        )}

        {screen === 'activity' && (
          <ActivityScreen
            activeTab={activityTab}
            onTabChange={setActivityTab}
            borrowRequests={borrows}
            lendingListings={lendingListings}
            isSignedIn={Boolean(firebaseUser)}
            onSignIn={handleGoogleSignIn}
            onOpenItemById={handleOpenItemById}
            onNavigate={navigate}
            onMarkReceived={(id) => handleBorrowAction(id, 'mark_received')}
            onUpdateRequestDates={(id, dates) => handleBorrowAction(id, 'update_dates', dates)}
            onCancelRequest={(id) => handleBorrowAction(id, 'cancel')}
            onApproveSeedRequest={(id) => handleBorrowAction(id, 'fast_track_approve')}
            onAcceptIncoming={(id) => handleBorrowAction(id, 'accept')}
            onDeclineIncoming={(id) => handleBorrowAction(id, 'decline')}
            onMarkReturned={(id) => handleBorrowAction(id, 'mark_returned')}
            onBoostListing={handleBoostListing}
            onOpenChat={handleOpenChat}
            onOpenPickupPass={(req) => setPickupPassRequest(req)}
          />
        )}

        {screen === 'safety' && (
          <SafetyScreen hubs={hubs} onNavigate={navigate} onFilterByHub={setSelectedHubFilter} />
        )}

        {screen === 'profile' && (
          <ProfileScreen
            profile={profile}
            vault={vault}
            hubs={hubs}
            savedItems={savedItemObjects}
            borrowCount={borrows.filter((b) => b.status !== 'cancelled').length}
            lendingCount={lendingListings.length}
            isSignedIn={Boolean(firebaseUser)}
            theme={theme}
            onChangeTheme={handleChangeTheme}
            onSignIn={handleGoogleSignIn}
            onLogout={async () => {
              await logout();
              notify('Signed out securely', 'logout');
            }}
            onSaveVault={handleSaveVault}
            onOpenItem={handleOpenItem}
            onNavigate={navigate}
            onNotify={notify}
          />
        )}
      </main>

      <Footer onNavigate={navigate} onOpenSafeZones={() => setSafeZonesOpen(true)} />
      <MobileBottomNav currentScreen={screen} onNavigate={navigate} />

      <SafeZonesModal
        isOpen={safeZonesOpen}
        hubs={hubs}
        onClose={() => setSafeZonesOpen(false)}
        onFilterByHub={(hub) => {
          setSelectedHubFilter(hub.id);
          setActiveHubName(hub.shortName);
          navigate('explore');
          notify(`Showing items near ${hub.shortName}`, 'pin_drop');
        }}
      />

      <ChatDrawer
        isOpen={chatModal.open}
        peerName={chatModal.peerName}
        peerRole={chatModal.peerRole}
        itemTitle={chatModal.itemTitle}
        messages={
          chatThreads[chatModal.peerName] || [
            {
              id: 'welcome-thread',
              sender: 'peer',
              text: `Hi! Feel free to ask anything about "${chatModal.itemTitle}" or coordinate a safe hub handoff time.`,
              timestamp: 'Today',
            },
          ]
        }
        sending={sendingChat}
        onSendMessage={handleSendMessage}
        onClose={() => setChatModal((prev) => ({ ...prev, open: false }))}
      />

      <PickupPassModal
        request={pickupPassRequest}
        hubs={hubs}
        onClose={() => setPickupPassRequest(null)}
      />

      <AuthPromptModal
        isOpen={authPrompt.open}
        reason={authPrompt.reason}
        signingIn={signingIn}
        onSignIn={handleGoogleSignIn}
        onClose={() => setAuthPrompt({ open: false, reason: '' })}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 max-w-sm w-[calc(100%-2rem)] bg-inverse-surface text-inverse-on-surface p-4 rounded-xl shadow-xl flex items-center gap-3 transition-all"
        >
          <span className="material-symbols-outlined text-secondary-fixed dark:text-[#006c49] text-[22px]">
            {toast.icon || 'check_circle'}
          </span>
          <p className="text-[13px] font-medium flex-1">{toast.message}</p>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
            className="text-inverse-on-surface/70 hover:text-inverse-on-surface"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NeedNearAppShell />
    </AuthProvider>
  );
}
