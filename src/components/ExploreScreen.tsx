import React, { useMemo, useState } from 'react';
import { CampusItem, SafeHub } from '../types/neednear.ts';
import { ItemMedia } from './ItemMedia.tsx';

const CATEGORIES = [
  { id: 'all', label: 'All Items', icon: 'grid_view' },
  { id: 'textbooks', label: 'Textbooks & Notes', icon: 'menu_book' },
  { id: 'calculators', label: 'Calculators & Tech', icon: 'devices' },
  { id: 'lab', label: 'Lab Gear & Models', icon: 'biotech' },
  { id: 'sports', label: 'Sports & Outdoors', icon: 'sports_tennis' },
  { id: 'media', label: 'Creative & Media', icon: 'palette' },
  { id: 'dorm', label: 'Dorm Essentials', icon: 'coffee_maker' },
];

const TRENDING_TAGS = [
  { label: 'Due for Midterms', icon: 'schedule', colorClass: 'text-primary' },
  { label: 'Free Lend (100%)', icon: 'volunteer_activism', colorClass: 'text-secondary' },
  { label: 'Graphing Calculators', icon: 'calculate', colorClass: 'text-tertiary' },
  { label: 'Lab Equipment & Coats', icon: 'science', colorClass: 'text-primary' },
  { label: 'Engineering Books', icon: 'shelves', colorClass: 'text-on-surface-variant' },
];

interface ExploreScreenProps {
  items: CampusItem[];
  hubs: SafeHub[];
  loading: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedHubFilter: string;
  onSelectHubFilter: (hubId: string) => void;
  onOpenItem: (item: CampusItem) => void;
  onNavigate: (screen: 'list' | 'safety') => void;
  onOpenSafeZones: () => void;
  savedIds: string[];
  onToggleSave: (itemId: string) => void;
  heroSearchInputRef: React.RefObject<HTMLInputElement | null>;
}

export const ExploreScreen: React.FC<ExploreScreenProps> = ({
  items,
  hubs,
  loading,
  searchQuery,
  onSearchChange,
  selectedHubFilter,
  onSelectHubFilter,
  onOpenItem,
  onNavigate,
  onOpenSafeZones,
  savedIds,
  onToggleSave,
  heroSearchInputRef,
}) => {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState('all');
  const [conditionFilter, setConditionFilter] = useState('Any Condition');
  const [radiusFilter, setRadiusFilter] = useState('1km');
  const [sortBy, setSortBy] = useState<'distance' | 'price-asc' | 'newest'>('distance');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(8);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      if (categoryFilter !== 'all' && item.categoryId !== categoryFilter) return false;
      if (modeFilter !== 'all' && item.sharingMode !== modeFilter) return false;
      if (conditionFilter !== 'Any Condition' && item.conditionFilter !== conditionFilter) return false;
      if (selectedHubFilter !== 'all' && item.hubId !== selectedHubFilter) return false;
      if (radiusFilter === '500m' && item.distanceMiles > 0.31) return false;

      if (activeTag) {
        if (activeTag === 'Free Lend (100%)') {
          if (item.sharingMode !== 'lend' && item.sharingMode !== 'give') return false;
        } else if (!item.tags.includes(activeTag)) {
          return false;
        }
      }

      if (q) {
        const hay = `${item.title} ${item.subtitle} ${item.description} ${item.categoryBadge} ${item.department} ${item.hubName} ${item.owner.name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'distance') return a.distanceMiles - b.distanceMiles;
      if (sortBy === 'price-asc') return a.priceRon - b.priceRon;
      return b.createdAtOrder - a.createdAtOrder;
    });
  }, [items, searchQuery, categoryFilter, modeFilter, conditionFilter, selectedHubFilter, radiusFilter, activeTag, sortBy]);

  const visibleItems = filteredItems.slice(0, visibleCount);
  const activeHubObj = hubs.find((h) => h.id === selectedHubFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-8 space-y-8">
      {/* Hero Section */}
      <section className="relative rounded-3xl bg-gradient-to-br from-[#00453b] via-[#0b6b5d] to-[#005941] text-white p-6 sm:p-10 overflow-hidden shadow-lg">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary-fixed">
              <span className="material-symbols-outlined text-[16px]">verified_user</span>
              Verified Student Peer Exchange · North Campus
            </span>
            <h1 className="font-display text-3xl sm:text-[40px] font-bold leading-tight tracking-tight [text-wrap:balance]">
              Borrow calculators, textbooks &amp; lab gear right across your quad.
            </h1>
            <p className="text-sm sm:text-base text-[#b8f5e6] max-w-xl leading-relaxed">
              Skip expensive single-semester purchases. Reserve study gear from verified classmates and exchange safely at CCTV-monitored campus hubs.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <div className="flex-1 flex items-center gap-2 bg-surface-container-lowest text-on-surface rounded-full px-4 py-2.5 shadow-sm">
                <span className="material-symbols-outlined text-[20px] text-primary">search</span>
                <input
                  ref={heroSearchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Try “TI-84”, “Calculus”, or “Molecular Kit”..."
                  className="flex-1 bg-transparent text-sm focus:outline-none min-w-0"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="text-outline hover:text-on-surface"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('list')}
                className="px-6 py-3 rounded-full bg-[#6cf8bb] text-[#00453b] text-xs sm:text-sm font-bold hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              >
                + Share Study Gear
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 space-y-1">
              <span className="material-symbols-outlined text-secondary-fixed text-[24px]">pin_drop</span>
              <div className="font-display text-2xl font-bold tabular-nums">{hubs.length || 6}</div>
              <div className="text-xs text-[#b8f5e6]">Monitored Safe Hubs</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 space-y-1">
              <span className="material-symbols-outlined text-secondary-fixed text-[24px]">inventory_2</span>
              <div className="font-display text-2xl font-bold tabular-nums">{items.length}</div>
              <div className="text-xs text-[#b8f5e6]">Live Campus Listings</div>
            </div>
            <div className="col-span-2 bg-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-white">Need a safe meetup point?</div>
                <div className="text-[11px] text-[#b8f5e6]">Filter gear by building &amp; hub hours</div>
              </div>
              <button
                type="button"
                onClick={onOpenSafeZones}
                className="px-4 py-2 rounded-full bg-white text-[#005146] text-xs font-bold hover:bg-[#eff4ff] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Hub Map
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Category & Filter Controls */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-primary-container text-on-primary shadow-sm'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container-lowest rounded-2xl p-3.5 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Modes' },
              { id: 'lend', label: 'Free Lend' },
              { id: 'rent', label: 'Low-Cost Rent' },
              { id: 'give', label: 'Pass-It-On Free' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setModeFilter(m.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  modeFilter === m.id
                    ? 'bg-primary-container text-on-primary'
                    : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {m.label}
              </button>
            ))}

            {activeHubObj && (
              <button
                type="button"
                onClick={() => onSelectHubFilter('all')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary-container text-on-secondary-container text-xs font-semibold"
              >
                <span>Hub: {activeHubObj.shortName}</span>
                <span className="material-symbols-outlined text-[14px]">close</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={conditionFilter}
              onChange={(e) => setConditionFilter(e.target.value)}
              aria-label="Filter by condition"
              className="px-3 py-1.5 rounded-lg bg-surface-container-low text-xs font-semibold text-on-surface focus:outline-none"
            >
              <option>Any Condition</option>
              <option>Like New (Mint)</option>
              <option>Good (Minor wear)</option>
            </select>

            <select
              value={radiusFilter}
              onChange={(e) => setRadiusFilter(e.target.value)}
              aria-label="Filter by walking distance"
              className="px-3 py-1.5 rounded-lg bg-surface-container-low text-xs font-semibold text-on-surface focus:outline-none"
            >
              <option value="1km">Within 1 km</option>
              <option value="500m">Within 500 m</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'distance' | 'price-asc' | 'newest')}
              aria-label="Sort listings"
              className="px-3 py-1.5 rounded-lg bg-surface-container-low text-xs font-semibold text-on-surface focus:outline-none"
            >
              <option value="distance">Nearest First</option>
              <option value="price-asc">Free &amp; Lowest Rate</option>
              <option value="newest">Recently Added</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-on-surface-variant">Quick filters:</span>
          {TRENDING_TAGS.map((tag) => {
            const active = activeTag === tag.label;
            return (
              <button
                key={tag.label}
                type="button"
                onClick={() => setActiveTag(active ? null : tag.label)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-primary-container text-on-primary'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                <span className={`material-symbols-outlined text-[15px] ${active ? 'text-on-primary' : tag.colorClass}`}>
                  {tag.icon}
                </span>
                <span>{tag.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-on-surface">
              Available Across North Campus ({filteredItems.length})
            </h2>
            <p className="text-xs text-on-surface-variant">
              Click any item to inspect specs, safe hub handoff window, and send an encrypted request.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm animate-pulse space-y-3">
                <div className="aspect-[4/3] rounded-xl bg-surface-container" />
                <div className="h-4 w-2/3 bg-surface-container rounded" />
                <div className="h-3 w-full bg-surface-container-low rounded" />
              </div>
            ))}
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-2xl p-10 text-center shadow-sm space-y-3">
            <span className="material-symbols-outlined text-[36px] text-outline">search_off</span>
            <h3 className="font-display text-lg font-bold text-on-surface">No matching campus items</h3>
            <p className="text-sm text-on-surface-variant">Try clearing a filter or searching a broader course code.</p>
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('all');
                setModeFilter('all');
                setConditionFilter('Any Condition');
                setRadiusFilter('1km');
                setActiveTag(null);
                onSelectHubFilter('all');
                onSearchChange('');
              }}
              className="px-5 py-2.5 rounded-full bg-primary-container text-on-primary text-xs font-semibold hover:bg-[#095a4e] dark:hover:bg-[#108271]"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {visibleItems.map((item) => {
              const isSaved = savedIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  onClick={() => onOpenItem(item)}
                  className="bg-surface-container-lowest rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col overflow-hidden group"
                >
                  <div className="relative aspect-[4/3] bg-surface-container overflow-hidden">
                    <ItemMedia
                      imageUrl={item.imageUrl}
                      svgKey={item.svgKey}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <button
                      type="button"
                      aria-label={isSaved ? 'Remove bookmark' : 'Save item'}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSave(item.id);
                      }}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-surface-container-lowest/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
                    >
                      <span
                        className={`material-symbols-outlined text-[18px] ${
                          isSaved ? 'text-error material-symbols-filled' : 'text-on-surface-variant'
                        }`}
                      >
                        favorite
                      </span>
                    </button>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-on-surface-variant">
                        <span className="truncate">
                          {item.categoryBadge} · {item.department}
                        </span>
                        <span className="text-primary shrink-0 tabular-nums">{item.distanceMiles.toFixed(2)} mi</span>
                      </div>
                      <h3 className="font-display text-[15px] font-bold text-on-surface line-clamp-2 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs text-on-surface-variant line-clamp-2">{item.subtitle}</p>
                    </div>

                    <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-primary tabular-nums">{item.priceLabel}</span>
                      <span className="text-[11px] text-on-surface-variant truncate max-w-[145px]">
                        {item.owner.name} · ★ {item.owner.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {filteredItems.length > visibleCount && (
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 8)}
              className="px-6 py-2.5 rounded-full bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high transition-colors"
            >
              Load More Campus Gear ({filteredItems.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
