import React, { useState } from 'react';
import { ActivityTab, BorrowRequestItem, LendingListingItem, ScreenName } from '../types/neednear.ts';
import { ItemMedia } from './ItemMedia.tsx';

interface ActivityScreenProps {
  activeTab: ActivityTab;
  onTabChange: (tab: ActivityTab) => void;
  borrowRequests: BorrowRequestItem[];
  lendingListings: LendingListingItem[];
  isSignedIn: boolean;
  onSignIn: () => void;
  onOpenItemById: (itemId: string) => void;
  onNavigate: (screen: ScreenName) => void;
  onMarkReceived: (borrowId: string) => Promise<void>;
  onUpdateRequestDates: (borrowId: string, newDates: string) => Promise<void>;
  onCancelRequest: (borrowId: string) => Promise<void>;
  onApproveSeedRequest: (borrowId: string) => Promise<void>;
  onAcceptIncoming: (borrowRequestId: string) => Promise<void>;
  onDeclineIncoming: (borrowRequestId: string) => Promise<void>;
  onMarkReturned: (borrowRequestId: string) => Promise<void>;
  onBoostListing: (itemId: string) => Promise<void>;
  onOpenChat: (peerName: string, peerRole: string, itemTitle: string) => void;
  onOpenPickupPass: (req: BorrowRequestItem) => void;
}

export const ActivityScreen: React.FC<ActivityScreenProps> = ({
  activeTab,
  onTabChange,
  borrowRequests,
  lendingListings,
  isSignedIn,
  onSignIn,
  onOpenItemById,
  onNavigate,
  onMarkReceived,
  onUpdateRequestDates,
  onCancelRequest,
  onApproveSeedRequest,
  onAcceptIncoming,
  onDeclineIncoming,
  onMarkReturned,
  onBoostListing,
  onOpenChat,
  onOpenPickupPass,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'action-needed'>('all');
  const [editingDatesId, setEditingDatesId] = useState<string | null>(null);
  const [draftDates, setDraftDates] = useState('');

  if (!isSignedIn) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-surface-container-lowest rounded-3xl p-8 sm:p-10 text-center shadow-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-[30px]">lock</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-on-surface">Sign in to view your campus activity</h1>
          <p className="text-sm text-on-surface-variant max-w-md mx-auto">
            Your borrow requests, encrypted Handoff PINs, and shared campus listings are tied securely to your authenticated account.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="px-6 py-3 rounded-full bg-primary-container text-on-primary text-xs font-bold hover:bg-[#095a4e] dark:hover:bg-[#108271] transition-colors"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  const activeBorrows = borrowRequests.filter((b) => b.status !== 'cancelled' && b.status !== 'declined');
  const visibleBorrows =
    statusFilter === 'action-needed'
      ? activeBorrows.filter((b) => b.status === 'accepted' || b.status === 'pending')
      : activeBorrows;

  const visibleLendings =
    statusFilter === 'action-needed'
      ? lendingListings.filter((l) => l.status === 'pending-request' || l.status === 'active-loan')
      : lendingListings;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            Encrypted Peer-to-Peer Ledger
          </span>
          <h1 className="font-display text-3xl font-bold text-on-surface tracking-tight">My Campus Activity</h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('list')}
          className="px-5 py-2.5 rounded-full bg-primary-container text-on-primary text-xs font-semibold hover:bg-[#095a4e] dark:hover:bg-[#108271] transition-colors"
        >
          + List Study Gear
        </button>
      </div>

      {/* Tabs + Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container-low p-2 rounded-2xl">
        <div role="tablist" className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'borrowing'}
            onClick={() => onTabChange('borrowing')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'borrowing'
                ? 'bg-primary-container text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
            <span className="whitespace-nowrap">My Requests ({activeBorrows.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'lending'}
            onClick={() => onTabChange('lending')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'lending'
                ? 'bg-primary-container text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">outbox</span>
            <span className="whitespace-nowrap">My Listings ({lendingListings.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setStatusFilter((s) => (s === 'all' ? 'action-needed' : 'all'))}
          className="px-3.5 py-2 rounded-full bg-surface-container-lowest text-on-surface text-xs font-semibold shadow-sm"
        >
          {statusFilter === 'all' ? 'Filter: All Statuses' : 'Filter: Action Needed'}
        </button>
      </div>

      {/* Borrowing Tab */}
      {activeTab === 'borrowing' && (
        <div className="space-y-5">
          {visibleBorrows.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-2xl p-10 text-center shadow-sm space-y-3">
              <p className="text-base font-bold text-on-surface">No active borrow requests</p>
              <p className="text-sm text-on-surface-variant">
                Reserve a calculator, textbook, or lab kit on the Marketplace to generate an encrypted Handoff Pass.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="px-5 py-2.5 rounded-full bg-primary-container text-on-primary text-xs font-semibold hover:bg-[#095a4e] dark:hover:bg-[#108271]"
              >
                Explore Marketplace
              </button>
            </div>
          ) : (
            visibleBorrows.map((req) => {
              const ready = req.status === 'accepted' || req.status === 'received' || req.status === 'returned';
              const isSeedOwner = req.ownerUid.startsWith('seed-');
              return (
                <div key={req.id} className="bg-surface-container-lowest rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div
                      onClick={() => onOpenItemById(req.itemId)}
                      className="lg:col-span-3 relative rounded-xl overflow-hidden aspect-[4/3] bg-surface-container cursor-pointer"
                    >
                      <ItemMedia imageUrl={req.imageUrl} svgKey={req.svgKey} alt={req.itemTitle} />
                    </div>

                    <div className="lg:col-span-6 space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-on-surface-variant">
                        <span className="text-primary font-mono">{req.loanRef}</span>
                        <span>·</span>
                        <span>
                          {req.status === 'received'
                            ? 'In Your Possession'
                            : req.status === 'accepted'
                              ? 'Accepted — Ready for Pickup'
                              : req.status === 'returned'
                                ? 'Returned & Verified'
                                : 'Pending Owner Review'}
                        </span>
                        <span>·</span>
                        <span>{req.requestedAgo}</span>
                      </div>

                      <h3
                        onClick={() => onOpenItemById(req.itemId)}
                        className="font-display text-xl font-bold text-on-surface hover:text-primary cursor-pointer"
                      >
                        {req.itemTitle}
                      </h3>
                      <p className="text-xs text-on-surface-variant">{req.itemDescription}</p>

                      <div className="p-3.5 rounded-xl bg-surface-container-low space-y-1 text-xs">
                        <div className="font-semibold text-on-surface">
                          Dates: {req.datesLabel} · {req.pickupSlot}
                        </div>
                        <div className="text-on-surface-variant flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[14px] text-secondary">lock</span>
                          <span>Encrypted Purpose Note: {req.purposeNote}</span>
                        </div>
                        <div className="text-[11px] text-primary font-semibold">{req.securityNote}</div>
                      </div>
                    </div>

                    <div className="lg:col-span-3 flex flex-col gap-2.5">
                      {ready && (
                        <button
                          type="button"
                          onClick={() => onOpenPickupPass(req)}
                          className="w-full py-2.5 rounded-full bg-primary-container text-on-primary text-xs font-bold hover:bg-[#095a4e] dark:hover:bg-[#108271] transition-colors"
                        >
                          View Handoff QR &amp; PIN
                        </button>
                      )}

                      {req.status === 'accepted' && (
                        <button
                          type="button"
                          onClick={() => onMarkReceived(req.id)}
                          className="w-full py-2.5 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold hover:opacity-90"
                        >
                          Confirm Pickup Received
                        </button>
                      )}

                      {req.status === 'pending' && isSeedOwner && (
                        <button
                          type="button"
                          onClick={() => onApproveSeedRequest(req.id)}
                          className="w-full py-2.5 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold hover:opacity-90"
                        >
                          Simulate Campus Peer Approval
                        </button>
                      )}

                      {req.status === 'pending' && (
                        <>
                          {editingDatesId === req.id ? (
                            <div className="flex gap-1.5">
                              <input
                                type="text"
                                value={draftDates}
                                onChange={(e) => setDraftDates(e.target.value)}
                                placeholder="e.g., Dec 12 – Dec 16"
                                className="flex-1 px-3 py-1.5 rounded-lg bg-surface-container-low text-xs text-on-surface"
                              />
                              <button
                                type="button"
                                onClick={async () => {
                                  if (draftDates.trim()) {
                                    await onUpdateRequestDates(req.id, draftDates.trim());
                                    setEditingDatesId(null);
                                  }
                                }}
                                className="px-3 py-1.5 rounded-lg bg-primary-container text-on-primary text-xs font-semibold hover:bg-[#095a4e] dark:hover:bg-[#108271]"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingDatesId(req.id);
                                setDraftDates(req.datesLabel);
                              }}
                              className="w-full py-2 rounded-full bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high"
                            >
                              Update Dates
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onCancelRequest(req.id)}
                            className="w-full py-2 rounded-full bg-error-container/50 text-on-error-container text-xs font-semibold hover:bg-error-container"
                          >
                            Retract Request
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenChat(req.ownerName, req.ownerDepartment, req.itemTitle)}
                        className="w-full py-2 rounded-full bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high"
                      >
                        Message {req.ownerName.split(' ')[0]}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Lending Tab */}
      {activeTab === 'lending' && (
        <div className="space-y-5">
          {visibleLendings.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-2xl p-10 text-center shadow-sm space-y-3">
              <p className="text-base font-bold text-on-surface">You haven&apos;t listed any gear yet</p>
              <p className="text-sm text-on-surface-variant">
                Publish a textbook, calculator, or lab kit to help nearby students and track incoming requests here.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('list')}
                className="px-5 py-2.5 rounded-full bg-primary-container text-on-primary text-xs font-semibold hover:bg-[#095a4e] dark:hover:bg-[#108271]"
              >
                + Publish First Listing
              </button>
            </div>
          ) : (
            visibleLendings.map((listing) => (
              <div key={listing.id} className="bg-surface-container-lowest rounded-2xl p-5 sm:p-6 shadow-sm">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div
                    onClick={() => onOpenItemById(listing.itemId)}
                    className="lg:col-span-3 rounded-xl overflow-hidden aspect-[4/3] bg-surface-container cursor-pointer"
                  >
                    <ItemMedia imageUrl={listing.imageUrl} svgKey={listing.svgKey} alt={listing.title} />
                  </div>

                  <div className="lg:col-span-6 space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-on-surface-variant">
                      <span>{listing.categoryBadge}</span>
                      <span>·</span>
                      <span className="text-primary">{listing.priceLabel}</span>
                      <span>·</span>
                      <span className="tabular-nums">{listing.views} views</span>
                      <span>·</span>
                      <span>{listing.listedAgo}</span>
                    </div>

                    <h3
                      onClick={() => onOpenItemById(listing.itemId)}
                      className="font-display text-xl font-bold text-on-surface hover:text-primary cursor-pointer"
                    >
                      {listing.title}
                    </h3>
                    <p className="text-xs text-on-surface-variant">{listing.description}</p>

                    {listing.inboundRequest && (
                      <div className="p-4 rounded-xl bg-surface-container-low space-y-2">
                        <div className="text-xs font-bold text-on-surface">
                          Incoming Request from {listing.inboundRequest.borrowerName} ({listing.inboundRequest.dateRange})
                        </div>
                        <p className="text-xs text-on-surface-variant">{listing.inboundRequest.message}</p>
                      </div>
                    )}

                    {listing.activeBorrower && (
                      <div className="p-4 rounded-xl bg-secondary-container/20 space-y-1 text-xs">
                        <div className="font-bold text-on-surface">
                          Active Loan to {listing.activeBorrower.name} · {listing.activeBorrower.handoffDate}
                        </div>
                        <div className="text-on-surface-variant">{listing.activeBorrower.hubLocation}</div>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-3 flex flex-col gap-2.5">
                    {listing.inboundRequest && (
                      <>
                        <button
                          type="button"
                          onClick={() => onAcceptIncoming(listing.inboundRequest!.borrowRequestId)}
                          className="w-full py-2.5 rounded-full bg-primary-container text-on-primary text-xs font-bold hover:bg-[#095a4e] dark:hover:bg-[#108271]"
                        >
                          Accept Request
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeclineIncoming(listing.inboundRequest!.borrowRequestId)}
                          className="w-full py-2 rounded-full bg-error-container/50 text-on-error-container text-xs font-semibold hover:bg-error-container"
                        >
                          Decline
                        </button>
                      </>
                    )}

                    {listing.activeBorrower && (
                      <>
                        <button
                          type="button"
                          onClick={() => onMarkReturned(listing.activeBorrower!.borrowRequestId)}
                          className="w-full py-2.5 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold hover:opacity-90"
                        >
                          Confirm Returned
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenChat(
                              listing.activeBorrower!.name,
                              listing.activeBorrower!.major,
                              listing.title
                            )
                          }
                          className="w-full py-2 rounded-full bg-surface-container text-on-surface text-xs font-semibold"
                        >
                          Message Borrower
                        </button>
                      </>
                    )}

                    {listing.status === 'available' && (
                      <button
                        type="button"
                        disabled={listing.boosted}
                        onClick={() => onBoostListing(listing.itemId)}
                        className="w-full py-2.5 rounded-full bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high disabled:opacity-60"
                      >
                        {listing.boosted ? 'Boost Active (24h)' : 'Boost Listing Visibility'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
