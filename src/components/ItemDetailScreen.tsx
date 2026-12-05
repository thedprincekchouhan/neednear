import React, { useMemo, useState } from 'react';
import { CampusItem, SafeHub } from '../types/neednear.ts';
import { ItemMedia } from './ItemMedia.tsx';
import { SafeHubMap } from './SafeHubMap.tsx';

const MONTHS = [
  { label: 'December 2026', shortLabel: 'Dec', daysInMonth: 31, offset: 1 },
  { label: 'January 2027', shortLabel: 'Jan', daysInMonth: 31, offset: 4 },
];

const PICKUP_SLOTS = [
  'Tomorrow · 11:00 AM (Mid-Morning Break)',
  'Tomorrow · 13:00 PM (Lunch Window)',
  'Friday · 16:30 PM (After Labs)',
  'Saturday · 10:30 AM (Weekend Hub)',
];

interface ItemDetailScreenProps {
  item: CampusItem;
  hubs: SafeHub[];
  relatedItems: CampusItem[];
  isSaved: boolean;
  submitting: boolean;
  onToggleSave: (itemId: string) => void;
  onBackToExplore: () => void;
  onSelectItem: (item: CampusItem) => void;
  onSubmitBooking: (payload: {
    item: CampusItem;
    monthLabel: string;
    startDay: number;
    endDay: number;
    totalDays: number;
    pickupSlot: string;
    purposeNote: string;
  }) => Promise<void>;
  onOpenChat: (peerName: string, peerRole: string, itemTitle: string) => void;
  onOpenSafeZones: () => void;
  onNotify: (msg: string, icon?: string) => void;
}

export const ItemDetailScreen: React.FC<ItemDetailScreenProps> = ({
  item,
  hubs,
  relatedItems,
  isSaved,
  submitting,
  onToggleSave,
  onBackToExplore,
  onSelectItem,
  onSubmitBooking,
  onOpenChat,
  onOpenSafeZones,
  onNotify,
}) => {
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [monthIdx, setMonthIdx] = useState(0);
  const [startDay, setStartDay] = useState(6);
  const [endDay, setEndDay] = useState(10);
  const [selectingEnd, setSelectingEnd] = useState(false);
  const [pickupSlot, setPickupSlot] = useState(PICKUP_SLOTS[0]);
  const [purposeNote, setPurposeNote] = useState(
    item.categoryId === 'calculators'
      ? 'Calculus II final exam prep and morning exam session.'
      : `Coursework & studio session prep for ${item.department}.`
  );
  const [copied, setCopied] = useState(false);

  const hub = useMemo(() => hubs.find((h) => h.id === item.hubId) || hubs[1] || hubs[0], [hubs, item.hubId]);
  const currentMonth = MONTHS[monthIdx];
  const totalDays = Math.max(1, endDay - startDay);
  const totalCost = item.sharingMode === 'rent' ? totalDays * item.priceRon : 0;
  const savedDisplay = item.savedCount + (isSaved ? 1 : 0);

  const handleDayClick = (day: number) => {
    if (!selectingEnd) {
      setStartDay(day);
      setEndDay(Math.min(currentMonth.daysInMonth, day + Math.max(1, item.minDays)));
      setSelectingEnd(true);
    } else {
      if (day <= startDay) {
        setStartDay(day);
        setEndDay(Math.min(currentMonth.daysInMonth, day + 1));
      } else {
        setEndDay(day);
      }
      setSelectingEnd(false);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      onNotify('Listing link copied to clipboard', 'link');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Share link ready in browser bar', 'link');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-8 space-y-10">
      {/* Breadcrumb + Save/Share */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-on-surface-variant min-w-0">
          <a
            href="#explore"
            onClick={(e) => {
              e.preventDefault();
              onBackToExplore();
            }}
            className="hover:text-primary transition-colors whitespace-nowrap"
          >
            Study Supplies
          </a>
          <span className="material-symbols-outlined text-[14px] text-outline-variant">chevron_right</span>
          <a
            href="#explore"
            onClick={(e) => {
              e.preventDefault();
              onBackToExplore();
            }}
            className="hover:text-primary transition-colors whitespace-nowrap"
          >
            {item.categoryBadge}
          </a>
          <span className="material-symbols-outlined text-[14px] text-outline-variant">chevron_right</span>
          <span className="text-on-surface font-semibold truncate max-w-xs sm:max-w-md">{item.title}</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onToggleSave(item.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-xs font-semibold transition-all shadow-sm"
          >
            <span className={`material-symbols-outlined text-[16px] ${isSaved ? 'text-error material-symbols-filled' : 'text-on-surface-variant'}`}>
              favorite
            </span>
            <span className="tabular-nums">{isSaved ? `Saved (${savedDisplay})` : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface text-xs font-semibold transition-all"
          >
            <span className="material-symbols-outlined text-[16px]">{copied ? 'check' : 'share'}</span>
            <span>{copied ? 'Copied!' : 'Share'}</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-8 min-w-0">
          <div className="relative bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm p-4 sm:p-6">
            <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-xl overflow-hidden bg-surface-container-low">
              {galleryIndex === 2 && hub ? (
                <SafeHubMap hubs={hubs} activeHubId={hub.id} heightClass="w-full h-full" />
              ) : galleryIndex === 3 ? (
                <div className="w-full h-full bg-gradient-to-br from-[#0b6b5d] to-[#00453b] text-white p-6 sm:p-8 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-secondary-fixed">
                      NeedNear Quick Handoff Guide
                    </span>
                    <span className="material-symbols-outlined text-[24px] text-secondary-fixed">menu_book</span>
                  </div>
                  <div className="space-y-3 max-w-lg">
                    <h3 className="font-display text-2xl font-bold">{item.title}</h3>
                    <p className="text-sm text-[#b8f5e6] leading-relaxed">{item.conditionNotes}</p>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-secondary-fixed font-semibold">
                    <span>✓ Inspect at {hub?.shortName || item.hubName}</span>
                    <span>✓ Scan Encrypted Student QR Escrow</span>
                  </div>
                </div>
              ) : (
                <div className={`w-full h-full transition-transform duration-300 ${galleryIndex === 1 ? 'scale-110' : 'scale-100'}`}>
                  <ItemMedia imageUrl={item.imageUrl} svgKey={item.svgKey} alt={item.title} className="w-full h-full object-cover" />
                </div>
              )}

              {galleryIndex < 2 && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d1c2f]/80 via-transparent to-black/15 pointer-events-none" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between flex-wrap gap-2 text-white">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#dde9ff]">
                        {item.sharingMode === 'rent' ? 'Rental Rate' : 'Sharing Terms'}
                      </p>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-2xl sm:text-3xl font-bold tabular-nums">
                          {item.sharingMode === 'rent'
                            ? `${item.priceRon} RON`
                            : item.sharingMode === 'give'
                              ? 'Free Forever'
                              : 'Free Lend'}
                        </span>
                        {item.sharingMode === 'rent' && <span className="text-sm text-[#dde9ff]">/ day</span>}
                      </div>
                    </div>
                    <div className="bg-[#0d1c2f]/85 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-semibold text-white">
                      {hub?.shortName || item.hubName}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="grid grid-cols-4 gap-3 mt-3">
              {[
                { idx: 0, label: 'Main Photo' },
                { idx: 1, label: 'Detail Zoom' },
              ].map((btn) => (
                <button
                  key={btn.idx}
                  type="button"
                  onClick={() => setGalleryIndex(btn.idx)}
                  className="relative rounded-lg overflow-hidden h-16 sm:h-20 bg-surface-container cursor-pointer shadow-sm"
                >
                  <ItemMedia
                    imageUrl={item.imageUrl}
                    svgKey={item.svgKey}
                    alt={`${item.title} ${btn.label}`}
                    className={`w-full h-full object-cover ${btn.idx === 1 ? 'scale-125' : ''}`}
                  />
                  {galleryIndex === btn.idx && <span className="absolute inset-0 bg-primary/15 ring-inset ring-2 ring-primary rounded-lg" />}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setGalleryIndex(2)}
                className={`rounded-lg h-16 sm:h-20 bg-surface-container flex flex-col items-center justify-center text-center p-1 text-on-surface-variant hover:bg-surface-container-high transition-colors ${
                  galleryIndex === 2 ? 'ring-2 ring-primary' : ''
                }`}
              >
                <span className="material-symbols-outlined text-[20px] text-primary">pin_drop</span>
                <span className="text-[11px] font-semibold leading-tight mt-0.5">Safe Hub Map</span>
              </button>
              <button
                type="button"
                onClick={() => setGalleryIndex(3)}
                className={`rounded-lg h-16 sm:h-20 bg-surface-container flex flex-col items-center justify-center text-center p-1 text-on-surface-variant hover:bg-surface-container-high transition-colors ${
                  galleryIndex === 3 ? 'ring-2 ring-primary' : ''
                }`}
              >
                <span className="material-symbols-outlined text-[20px] text-primary">menu_book</span>
                <span className="text-[11px] font-semibold leading-tight mt-0.5">Quick Guide</span>
              </button>
            </div>
          </div>

          {/* Item Overview & Specs */}
          <div className="bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
            <div>
              <div className="text-xs font-semibold text-on-surface-variant mb-1.5">
                {item.categoryBadge} · Condition: {item.condition} · Campus Verified
              </div>
              <h1 className="font-display text-2xl sm:text-3xl text-on-surface font-bold tracking-tight">{item.title}</h1>
              <p className="text-sm text-on-surface-variant mt-1">{item.subtitle}</p>
            </div>

            <p className="text-sm text-on-surface leading-relaxed">{item.description}</p>

            {item.specs.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {item.specs.map((spec, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-surface-container-low space-y-1">
                    <span className="material-symbols-outlined text-[18px] text-primary">{spec.icon}</span>
                    <div className="text-[11px] text-on-surface-variant">{spec.label}</div>
                    <div className="text-xs font-bold text-on-surface">{spec.value}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="p-4 rounded-xl bg-surface-container-low space-y-1">
              <div className="text-xs font-bold text-on-surface">Owner Condition Notes</div>
              <p className="text-xs text-on-surface-variant leading-relaxed">{item.conditionNotes}</p>
            </div>

            {item.lendingRules.length > 0 && (
              <div className="space-y-3">
                <h2 className="font-display text-lg font-bold text-on-surface">Lending Rules &amp; Handoff</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {item.lendingRules.map((rule, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-surface-container-low flex items-start gap-3">
                      <span className="material-symbols-outlined text-[20px] text-primary shrink-0">{rule.icon}</span>
                      <div>
                        <div className="text-xs font-bold text-on-surface">{rule.title}</div>
                        <p className="text-[11px] text-on-surface-variant leading-relaxed mt-0.5">{rule.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Booking & Owner Column */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-6 lg:sticky lg:top-24">
          <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-outline-variant/25">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Reserve at {hub?.zoneCode || 'Safe Hub'}
                </div>
                <div className="font-display text-2xl font-bold text-primary tabular-nums">{item.priceLabel}</div>
              </div>
              <button
                type="button"
                onClick={onOpenSafeZones}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Hub Hours →
              </button>
            </div>

            {/* Mini Calendar */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface">{currentMonth.label}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setMonthIdx(0)}
                    disabled={monthIdx === 0}
                    className="p-1 rounded hover:bg-surface-container disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMonthIdx(1)}
                    disabled={monthIdx === 1}
                    className="p-1 rounded hover:bg-surface-container disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-on-surface-variant">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <div key={i}>{d}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: currentMonth.offset }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {Array.from({ length: currentMonth.daysInMonth }).map((_, idx) => {
                  const day = idx + 1;
                  const inRange = day >= startDay && day <= endDay;
                  const isEdge = day === startDay || day === endDay;
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleDayClick(day)}
                      className={`h-8 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                        isEdge
                          ? 'bg-primary-container text-on-primary'
                          : inRange
                            ? 'bg-primary/15 text-primary'
                            : 'hover:bg-surface-container text-on-surface'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
              <div className="text-[11px] text-on-surface-variant flex items-center justify-between">
                <span>
                  Selected: <strong className="text-on-surface">{currentMonth.shortLabel} {startDay} – {currentMonth.shortLabel} {endDay}</strong>
                </span>
                <span className="font-semibold text-primary tabular-nums">{totalDays} days</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-on-surface">Safe Hub Pickup Window</label>
              <select
                value={pickupSlot}
                onChange={(e) => setPickupSlot(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-xs font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                {PICKUP_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-on-surface">
                Coursework Purpose Note <span className="text-secondary font-normal">(AES-256 encrypted)</span>
              </label>
              <textarea
                rows={2}
                value={purposeNote}
                onChange={(e) => setPurposeNote(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-surface-container-low space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Estimated total ({totalDays} days)</span>
                <span className="font-bold text-on-surface tabular-nums">
                  {item.sharingMode === 'rent' ? `${totalCost} RON` : '0.00 RON (Free)'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Security escrow</span>
                <span className="font-semibold text-secondary">{item.depositHold}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={() =>
                onSubmitBooking({
                  item,
                  monthLabel: currentMonth.shortLabel,
                  startDay,
                  endDay,
                  totalDays,
                  pickupSlot: `${pickupSlot} @ ${hub?.name || item.hubName}`,
                  purposeNote,
                })
              }
              className="w-full py-3.5 rounded-full bg-primary-container text-on-primary text-xs sm:text-sm font-bold hover:bg-[#095a4e] dark:hover:bg-[#108271] transition-colors shadow-md cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Encrypting & Sending Request...' : 'Send Borrow Request'}
            </button>
          </div>

          {/* Owner Card */}
          <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                {item.owner.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-on-surface truncate">{item.owner.name}</div>
                <div className="text-xs text-on-surface-variant truncate">{item.owner.major}</div>
                <div className="text-[11px] font-semibold text-tertiary mt-0.5 tabular-nums">
                  ★ {item.owner.rating.toFixed(1)} · {item.owner.loansCount} loans · {item.owner.responseTime}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenChat(item.owner.name, item.owner.major, item.title)}
              className="w-full py-2.5 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">chat</span>
              <span>Message {item.owner.name.split(' ')[0]}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Related Items */}
      {relatedItems.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-on-surface">More Gear Nearby</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedItems.slice(0, 4).map((rel) => (
              <div
                key={rel.id}
                onClick={() => onSelectItem(rel)}
                className="bg-surface-container-lowest rounded-2xl p-3.5 shadow-sm hover:shadow-md transition-all cursor-pointer space-y-3"
              >
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-surface-container">
                  <ItemMedia imageUrl={rel.imageUrl} svgKey={rel.svgKey} alt={rel.title} />
                </div>
                <div>
                  <div className="text-xs font-bold text-primary tabular-nums">{rel.priceLabel}</div>
                  <h3 className="text-sm font-bold text-on-surface truncate">{rel.title}</h3>
                  <p className="text-[11px] text-on-surface-variant truncate">{rel.hubName}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
