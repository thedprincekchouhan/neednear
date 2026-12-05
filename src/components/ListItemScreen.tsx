import React, { useState } from 'react';
import { DraftListing, SafeHub, ScreenName } from '../types/neednear.ts';
import { apiRequest } from '../lib/api.ts';

const PRESETS = [
  {
    id: 'textbook',
    icon: 'menu_book',
    title: 'Course Textbook',
    subtitle: '7-day study lend, library front desk pickup, no pencil marks.',
    footerLabel: 'Lend Free · 7 Days',
    preset: {
      title: 'Organic Chemistry 9th Edition (Vollhardt)',
      category: 'Books & Notes',
      department: 'CHEM 201 / Pre-Med',
      sharingMode: 'lend' as const,
      price: '0',
      priceUnit: 'per day',
      notes: 'Hardcover in clean shape. 7-day initial loan. Please do not mark pages with pens or markers.',
      pickupLocation: 'Main University Library (Atrium)',
      customRules: 'No highlighters on reaction diagrams.',
      imageUrl: '/assets/images/textbook.jpg',
    },
  },
  {
    id: 'calculator',
    icon: 'calculate',
    title: 'Scientific Calculator / Tech',
    subtitle: '3-day midterm rental, battery-checked, Engineering lobby.',
    footerLabel: '5 RON / Day · Rental',
    preset: {
      title: 'Texas Instruments TI-84 Plus CE Color',
      category: 'Electronics & Tech',
      department: 'MATH / ENGR Exams',
      sharingMode: 'rent' as const,
      price: '5',
      priceUnit: 'per day',
      notes: 'Fully charged with USB sync cable. Approved for SAT and campus calculus tests.',
      pickupLocation: 'Engineering Hall Cafe',
      customRules: 'Recharge battery before return.',
      imageUrl: '/assets/images/calculator.jpg',
    },
  },
  {
    id: 'labcoat',
    icon: 'science',
    title: 'Lab Coat & Chem Kit',
    subtitle: 'Semester pass-down or give away, Science Cafe handover.',
    footerLabel: 'Free Forever · Pass-it-on',
    preset: {
      title: 'White Cotton Lab Coat (Size M) + ANSI Safety Goggles',
      category: 'Lab & Sci Supplies',
      department: 'BIO / CHEM LAB',
      sharingMode: 'give' as const,
      price: '0',
      priceUnit: 'per day',
      notes: 'Finished my Chem sequence! Coat is freshly washed and goggles have no scratches.',
      pickupLocation: 'Chemistry Wing East Safe Hub',
      customRules: 'Pass forward to another student next semester.',
      imageUrl: '/assets/images/chemistry.jpg',
    },
  },
  {
    id: 'sports',
    icon: 'sports_tennis',
    title: 'Sports Equipment',
    subtitle: 'Weekend tournament, Sports Hall reception, clean return.',
    footerLabel: 'Free Lend · Weekend',
    preset: {
      title: 'Wilson Pro Staff Tennis Racket + 3-Ball Can',
      category: 'Sports & Rec',
      department: 'Club Sports / Rec',
      sharingMode: 'lend' as const,
      price: '0',
      priceUnit: 'per 3 days',
      notes: 'Great tension strings (grip size 4 3/8). Ideal for intramural matches or weekend drills.',
      pickupLocation: 'Sports Complex Info Hub',
      customRules: 'Store in protective thermal sleeve when not on court.',
      svgKey: 'tennis',
    },
  },
];

interface ListItemScreenProps {
  hubs: SafeHub[];
  drafts: DraftListing[];
  onSaveDraft: (draft: Omit<DraftListing, 'id' | 'savedAt'>) => Promise<void>;
  onDeleteDraft: (id: string) => Promise<void>;
  onPublishListing: (payload: {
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
  }) => Promise<void>;
  onNavigate: (screen: ScreenName) => void;
  onNotify: (msg: string, icon?: string) => void;
}

export const ListItemScreen: React.FC<ListItemScreenProps> = ({
  hubs,
  drafts,
  onSaveDraft,
  onDeleteDraft,
  onPublishListing,
  onNavigate,
  onNotify,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Books & Notes');
  const [department, setDepartment] = useState('MATH / CS');
  const [condition, setCondition] = useState('Like New');
  const [notes, setNotes] = useState('');
  const [sharingMode, setSharingMode] = useState<'lend' | 'rent' | 'give'>('lend');
  const [price, setPrice] = useState('5');
  const [priceUnit, setPriceUnit] = useState('per day');
  const [deposit, setDeposit] = useState('0.00 RON (ID Verified)');
  const [availStart, setAvailStart] = useState('2026-12-06');
  const [availEnd, setAvailEnd] = useState('2026-12-22');
  const [pickupLocation, setPickupLocation] = useState(hubs[1]?.name || 'Student Union Info Desk');
  const [customRules, setCustomRules] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [svgKey, setSvgKey] = useState<string | undefined>(undefined);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const applyPreset = (p: (typeof PRESETS)[number]['preset']) => {
    setTitle(p.title);
    setCategory(p.category);
    setDepartment(p.department);
    setSharingMode(p.sharingMode);
    setPrice(p.price);
    setPriceUnit(p.priceUnit);
    setNotes(p.notes);
    setPickupLocation(p.pickupLocation);
    setCustomRules(p.customRules);
    setImageUrl('imageUrl' in p ? p.imageUrl : undefined);
    setSvgKey('svgKey' in p ? p.svgKey : undefined);
    onNotify(`Loaded preset: ${p.title}`, 'auto_fix_high');
  };

  const applyDraft = (d: DraftListing) => {
    setTitle(d.title);
    setCategory(d.category);
    setDepartment(d.department);
    setCondition(d.condition);
    setNotes(d.notes);
    setSharingMode(d.sharingMode);
    setPrice(d.price);
    setPriceUnit(d.priceUnit);
    setDeposit(d.deposit);
    setAvailStart(d.availStart);
    setAvailEnd(d.availEnd);
    setPickupLocation(d.pickupLocation);
    setCustomRules(d.customRules);
    onNotify(`Loaded draft "${d.title}"`, 'drafts');
  };

  const handlePhotoUpload = async (file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      onNotify('Image must be 2 MB or smaller.', 'error');
      return;
    }
    setUploadingPhoto(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });
      const res = await apiRequest<{ file: { url: string } }>('/api/storage/upload', {
        method: 'POST',
        requireAuth: true,
        body: JSON.stringify({
          filename: file.name,
          dataUrl,
          scope: 'public_listing',
        }),
      });
      setImageUrl(res.file.url);
      setSvgKey(undefined);
      onNotify('Photo encrypted and uploaded to cloud storage!', 'enhanced_encryption');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload failed';
      onNotify(message === 'AUTH_REQUIRED' ? 'Please sign in first to upload encrypted photos.' : message, 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !notes.trim()) {
      onNotify('Please add an item title and description.', 'warning');
      return;
    }
    setPublishing(true);
    try {
      await onPublishListing({
        title: title.trim(),
        category,
        department,
        condition,
        notes: notes.trim(),
        sharingMode,
        price,
        priceUnit,
        deposit,
        pickupLocation,
        customRules,
        imageUrl,
        svgKey,
      });
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 py-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            Share Study Gear with Peers
          </span>
          <h1 className="font-display text-3xl font-bold text-on-surface tracking-tight">Publish a Campus Listing</h1>
          <p className="text-sm text-on-surface-variant">
            List textbooks, calculators, lab kits, or gear. Photos and owner rules are stored securely in Cloud SQL.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('explore')}
          className="px-4 py-2 rounded-full bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high transition-colors"
        >
          Back to Marketplace
        </button>
      </div>

      {/* Quick Presets */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Quick-Fill Templates</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.preset)}
              className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm hover:shadow-md text-left transition-all flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">{p.icon}</span>
                </div>
                <div className="text-sm font-bold text-on-surface">{p.title}</div>
                <p className="text-xs text-on-surface-variant line-clamp-2">{p.subtitle}</p>
              </div>
              <div className="text-[11px] font-bold text-primary">{p.footerLabel} →</div>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="block text-xs font-bold text-on-surface">Item Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Casio fx-991EX ClassWiz or Linear Algebra Textbook"
                className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-on-surface">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none"
              >
                <option>Books &amp; Notes</option>
                <option>Electronics &amp; Tech</option>
                <option>Lab &amp; Sci Supplies</option>
                <option>Sports &amp; Rec</option>
                <option>Creative &amp; Media</option>
                <option>Dorm Essentials</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-on-surface">Course / Department</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g., MATH 241, CHEM 202"
                className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-on-surface">Condition</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none"
              >
                <option>Like New</option>
                <option>Mint</option>
                <option>Good</option>
                <option>Complete</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-on-surface">Campus Safe Hub</label>
              <select
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none"
              >
                {hubs.map((h) => (
                  <option key={h.id} value={h.name}>
                    {h.name} ({h.zoneCode})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-on-surface">Sharing Mode</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'lend' as const, label: 'Free Lend', desc: 'Return after loan' },
                { id: 'rent' as const, label: 'Low-Cost Rent', desc: 'Daily student rate' },
                { id: 'give' as const, label: 'Pass-It-On', desc: 'Free to keep' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSharingMode(m.id)}
                  className={`p-3 rounded-xl text-left transition-all cursor-pointer ${
                    sharingMode === m.id
                      ? 'bg-primary-container text-on-primary shadow-sm'
                      : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                  }`}
                >
                  <div className="text-xs font-bold">{m.label}</div>
                  <div className={`text-[11px] ${sharingMode === m.id ? 'text-on-primary-container' : 'text-on-surface-variant'}`}>
                    {m.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {sharingMode === 'rent' && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-on-surface">Rate (RON)</label>
                <input
                  type="number"
                  min="1"
                  max="200"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-on-surface">Billing Unit</label>
                <select
                  value={priceUnit}
                  onChange={(e) => setPriceUnit(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none"
                >
                  <option value="per day">per day</option>
                  <option value="per 3 days">per 3 days</option>
                  <option value="per week">per week</option>
                </select>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-on-surface">Description &amp; Included Accessories</label>
            <textarea
              rows={3}
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe item condition, included cables/cases, and compatible courses..."
              className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-on-surface">
              Custom Handoff Rules <span className="text-secondary font-normal">(AES-256 encrypted in drafts)</span>
            </label>
            <input
              type="text"
              value={customRules}
              onChange={(e) => setCustomRules(e.target.value)}
              placeholder="e.g., Please keep inside protective sleeve; bring student ID."
              className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none"
            />
          </div>

          {/* Encrypted Photo Upload */}
          <div className="p-4 rounded-xl bg-surface-container-low flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-on-surface flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-secondary">enhanced_encryption</span>
                <span>Encrypted Item Photo Upload</span>
              </div>
              <p className="text-[11px] text-on-surface-variant">
                {imageUrl ? `Attached: ${imageUrl}` : 'Optional JPEG, PNG, or WebP up to 2 MB (encrypted at rest).'}
              </p>
            </div>
            <label className="px-4 py-2 rounded-full bg-surface-container-lowest text-primary text-xs font-bold shadow-sm hover:bg-surface-container cursor-pointer">
              {uploadingPhoto ? 'Encrypting...' : 'Upload Photo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={uploadingPhoto}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handlePhotoUpload(file);
                }}
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                onSaveDraft({
                  title: title || 'Untitled Study Gear',
                  category,
                  department,
                  condition,
                  notes,
                  sharingMode,
                  price,
                  priceUnit,
                  deposit,
                  availStart,
                  availEnd,
                  pickupLocation,
                  customRules,
                })
              }
              className="px-5 py-2.5 rounded-full bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high transition-colors"
            >
              Save Encrypted Draft
            </button>
            <button
              type="submit"
              disabled={publishing}
              className="px-6 py-2.5 rounded-full bg-primary-container text-on-primary text-xs font-bold hover:bg-[#095a4e] dark:hover:bg-[#108271] transition-colors shadow-sm disabled:opacity-60"
            >
              {publishing ? 'Publishing...' : 'Publish Listing'}
            </button>
          </div>
        </form>

        {/* Drafts Sidebar */}
        <aside className="lg:col-span-4 bg-surface-container-lowest rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-on-surface">Saved Drafts ({drafts.length})</h2>
            <span className="material-symbols-outlined text-[18px] text-secondary">lock</span>
          </div>
          {drafts.length === 0 ? (
            <p className="text-xs text-on-surface-variant leading-relaxed">
              No saved drafts yet. Save an incomplete listing at any time to resume later.
            </p>
          ) : (
            <div className="space-y-3">
              {drafts.map((d) => (
                <div key={d.id} className="p-3.5 rounded-xl bg-surface-container-low space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-on-surface truncate">{d.title}</div>
                      <div className="text-[11px] text-on-surface-variant">
                        {d.category} · {d.savedAt}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Delete draft"
                      onClick={() => onDeleteDraft(d.id)}
                      className="text-outline hover:text-error p-1"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => applyDraft(d)}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Load into form →
                  </button>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
