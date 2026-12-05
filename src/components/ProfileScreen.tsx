import React, { useEffect, useState } from 'react';
import {
  CampusItem,
  EncryptedBlobMeta,
  SafeHub,
  ScreenName,
  StudentVault,
  UserProfile,
} from '../types/neednear.ts';
import { apiRequest, fetchAuthorizedBlobUrl } from '../lib/api.ts';
import { ItemMedia } from './ItemMedia.tsx';

interface ProfileScreenProps {
  profile: UserProfile | null;
  vault: StudentVault | null;
  hubs: SafeHub[];
  savedItems: CampusItem[];
  borrowCount: number;
  lendingCount: number;
  isSignedIn: boolean;
  theme: 'light' | 'dark';
  onChangeTheme: (theme: 'light' | 'dark') => void;
  onSignIn: () => void;
  onLogout: () => Promise<void>;
  onSaveVault: (updates: {
    displayName: string;
    major: string;
    year: string;
    homeHubId: string;
    studentIdCode: string;
    emergencyHubNote: string;
  }) => Promise<void>;
  onOpenItem: (item: CampusItem) => void;
  onNavigate: (screen: ScreenName) => void;
  onNotify: (msg: string, icon?: string) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  profile,
  vault,
  hubs,
  savedItems,
  borrowCount,
  lendingCount,
  isSignedIn,
  theme,
  onChangeTheme,
  onSignIn,
  onLogout,
  onSaveVault,
  onOpenItem,
  onNavigate,
  onNotify,
}) => {
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [major, setMajor] = useState(profile?.major || '');
  const [year, setYear] = useState(profile?.year || 'Junior');
  const [homeHubId, setHomeHubId] = useState(profile?.homeHubId || 'north-quad');
  const [studentIdCode, setStudentIdCode] = useState(vault?.studentIdCode || '');
  const [emergencyHubNote, setEmergencyHubNote] = useState(vault?.emergencyHubNote || '');
  const [savingVault, setSavingVault] = useState(false);

  const [vaultFiles, setVaultFiles] = useState<EncryptedBlobMeta[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setMajor(profile.major);
      setYear(profile.year);
      setHomeHubId(profile.homeHubId);
    }
    if (vault) {
      setStudentIdCode(vault.studentIdCode);
      setEmergencyHubNote(vault.emergencyHubNote);
    }
  }, [profile, vault]);

  useEffect(() => {
    if (!isSignedIn) return;
    apiRequest<{ files: EncryptedBlobMeta[] }>('/api/storage', { requireAuth: true })
      .then((res) => setVaultFiles(res.files))
      .catch(() => {});
  }, [isSignedIn]);

  const renderThemeSwitcher = () => (
    <section className="bg-surface-container-lowest rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-outline-variant/25">
      <div className="flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[22px]">
            {theme === 'dark' ? 'dark_mode' : 'light_mode'}
          </span>
        </div>
        <div>
          <h2 className="font-display text-base font-bold text-on-surface">Appearance &amp; Theme</h2>
          <p className="text-xs text-on-surface-variant">
            Choose Light Mode or Dark Mode for comfortable browsing day or night.
          </p>
        </div>
      </div>

      <div
        role="group"
        aria-label="Theme selection"
        className="inline-flex items-center gap-1.5 p-1.5 rounded-xl bg-surface-container-low self-start sm:self-auto shrink-0"
      >
        <button
          type="button"
          onClick={() => onChangeTheme('light')}
          aria-pressed={theme === 'light'}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
            theme === 'light'
              ? 'bg-primary-container text-on-primary shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">light_mode</span>
          <span>Light Mode</span>
        </button>
        <button
          type="button"
          onClick={() => onChangeTheme('dark')}
          aria-pressed={theme === 'dark'}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
            theme === 'dark'
              ? 'bg-primary-container text-on-primary shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">dark_mode</span>
          <span>Dark Mode</span>
        </button>
      </div>
    </section>
  );

  if (!isSignedIn || !profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
        <div className="bg-surface-container-lowest rounded-3xl p-8 sm:p-10 text-center shadow-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-[30px]">account_circle</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-on-surface">Student Profile &amp; Encrypted Vault</h1>
          <p className="text-sm text-on-surface-variant max-w-md mx-auto">
            Sign in with Google to verify your student account, manage encrypted ID documents, and access your saved campus gear.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="px-6 py-3 rounded-full bg-primary-container text-on-primary text-xs font-bold hover:bg-[#095a4e] dark:hover:bg-[#108271] transition-colors cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>

        {renderThemeSwitcher()}
      </div>
    );
  }

  const handleVaultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingVault(true);
    try {
      await onSaveVault({
        displayName,
        major,
        year,
        homeHubId,
        studentIdCode,
        emergencyHubNote,
      });
    } finally {
      setSavingVault(false);
    }
  };

  const handleUploadEncryptedFile = async (file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      onNotify('Encrypted vault files must be 2 MB or smaller.', 'error');
      return;
    }
    setUploadingFile(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });
      const res = await apiRequest<{ file: EncryptedBlobMeta }>('/api/storage/upload', {
        method: 'POST',
        requireAuth: true,
        body: JSON.stringify({
          filename: file.name,
          dataUrl,
          scope: 'private_vault',
        }),
      });
      setVaultFiles((prev) => [res.file, ...prev]);
      onNotify('File encrypted with AES-256-GCM and stored in cloud vault.', 'enhanced_encryption');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleOpenEncryptedFile = async (file: EncryptedBlobMeta) => {
    try {
      const blobUrl = await fetchAuthorizedBlobUrl(file.url);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = file.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
    } catch {
      onNotify('Unable to decrypt file right now.', 'error');
    }
  };

  const handleDeleteEncryptedFile = async (fileId: string) => {
    try {
      await apiRequest(`/api/storage/${fileId}`, { method: 'DELETE', requireAuth: true });
      setVaultFiles((prev) => prev.filter((f) => f.id !== fileId));
      onNotify('Encrypted file removed from storage.', 'delete');
    } catch {
      onNotify('Could not delete file.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8 space-y-8">
      {/* Profile Hero */}
      <div className="bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-display text-2xl font-bold shadow-md">
              {profile.initials}
            </div>
            <span className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-[14px] font-bold">check</span>
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-display text-2xl font-bold text-on-surface">{profile.displayName}</h1>
              <span className="text-xs font-semibold text-secondary">Student Account Verified</span>
            </div>
            <p className="text-sm text-on-surface-variant mt-0.5">
              {profile.year} · {profile.major}
            </p>
            <p className="text-xs text-outline mt-1">
              {profile.email} · Member since {profile.memberSince}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="grid grid-cols-3 gap-4 p-4 rounded-xl bg-surface-container-low text-center min-w-[260px]">
            <div>
              <div className="font-display text-xl font-bold text-primary tabular-nums">{profile.rating.toFixed(1)} ★</div>
              <div className="text-[11px] text-on-surface-variant font-medium">Peer Rating</div>
            </div>
            <div>
              <div className="font-display text-xl font-bold text-on-surface tabular-nums">{borrowCount}</div>
              <div className="text-[11px] text-on-surface-variant font-medium">Active Borrows</div>
            </div>
            <div>
              <div className="font-display text-xl font-bold text-secondary tabular-nums">{lendingCount}</div>
              <div className="text-[11px] text-on-surface-variant font-medium">Items Shared</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2.5 rounded-full bg-surface-container text-on-surface text-xs font-semibold hover:bg-error-container hover:text-on-error-container transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>

      {renderThemeSwitcher()}

      {/* Encrypted Profile Vault & Encrypted File Storage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleVaultSubmit} className="lg:col-span-6 bg-surface-container-lowest rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-on-surface">Encrypted Student Vault</h2>
              <p className="text-xs text-on-surface-variant">
                Student badge &amp; campus contact metadata encrypted at rest with AES-256-GCM.
              </p>
            </div>
            <span className="material-symbols-outlined text-[22px] text-secondary">enhanced_encryption</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-xs font-bold text-on-surface">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low text-sm text-on-surface"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-on-surface">Academic Year</label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low text-sm text-on-surface"
              >
                <option>Freshman</option>
                <option>Sophomore</option>
                <option>Junior</option>
                <option>Senior</option>
                <option>Grad</option>
              </select>
            </div>
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-bold text-on-surface">Department / Major</label>
              <input
                type="text"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low text-sm text-on-surface"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-on-surface">Encrypted Student ID Code</label>
              <input
                type="text"
                value={studentIdCode}
                onChange={(e) => setStudentIdCode(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low text-sm font-mono text-on-surface"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-on-surface">Home Campus Safe Hub</label>
              <select
                value={homeHubId}
                onChange={(e) => setHomeHubId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low text-sm text-on-surface"
              >
                {hubs.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.shortName}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-bold text-on-surface">Encrypted Preferred Escrow Desk Note</label>
              <input
                type="text"
                value={emergencyHubNote}
                onChange={(e) => setEmergencyHubNote(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low text-sm text-on-surface"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingVault}
            className="w-full py-2.5 rounded-full bg-primary-container text-on-primary text-xs font-bold hover:bg-[#095a4e] dark:hover:bg-[#108271] transition-colors disabled:opacity-60"
          >
            {savingVault ? 'Encrypting & Saving...' : 'Save Encrypted Vault'}
          </button>
        </form>

        {/* Encrypted File Storage */}
        <div className="lg:col-span-6 bg-surface-container-lowest rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-on-surface">Encrypted Document &amp; Receipt Storage</h2>
              <p className="text-xs text-on-surface-variant">
                Upload student ID scans, lab clearance cards, or gear receipts (AES-256-GCM + SHA-256).
              </p>
            </div>
            <label className="px-4 py-2 rounded-full bg-primary-container text-on-primary text-xs font-bold hover:bg-[#095a4e] dark:hover:bg-[#108271] cursor-pointer shrink-0">
              {uploadingFile ? 'Encrypting...' : '+ Upload File'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="hidden"
                disabled={uploadingFile}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUploadEncryptedFile(file);
                }}
              />
            </label>
          </div>

          {vaultFiles.length === 0 ? (
            <div className="p-6 rounded-xl bg-surface-container-low text-center space-y-1">
              <span className="material-symbols-outlined text-[28px] text-outline">folder_lock</span>
              <p className="text-xs font-semibold text-on-surface">No encrypted files stored yet</p>
              <p className="text-[11px] text-on-surface-variant">
                Files uploaded here are encrypted before saving to Cloud SQL and decrypted only for your authenticated session.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {vaultFiles.map((f) => (
                <div key={f.id} className="p-3.5 rounded-xl bg-surface-container-low flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-on-surface truncate">{f.filename}</div>
                    <div className="text-[11px] text-on-surface-variant font-mono truncate">
                      {(f.byteSize / 1024).toFixed(1)} KB · {f.scope === 'private_vault' ? 'Private Vault' : 'Listing Media'} · SHA256:{f.sha256.slice(0, 10)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenEncryptedFile(f)}
                      className="px-3 py-1.5 rounded-lg bg-surface-container-lowest text-primary text-xs font-semibold hover:bg-surface-container"
                    >
                      Decrypt
                    </button>
                    <button
                      type="button"
                      aria-label="Delete encrypted file"
                      onClick={() => handleDeleteEncryptedFile(f.id)}
                      className="p-1.5 rounded-lg text-outline hover:text-error"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Saved Items */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-on-surface">Saved Study Gear ({savedItems.length})</h2>
            <p className="text-xs text-on-surface-variant">Bookmarked items you can reserve quickly before midterms.</p>
          </div>
          <button type="button" onClick={() => onNavigate('explore')} className="text-xs font-semibold text-primary hover:underline">
            Browse Marketplace →
          </button>
        </div>

        {savedItems.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-2xl p-8 text-center shadow-sm space-y-3">
            <p className="text-sm font-semibold text-on-surface">No saved items yet</p>
            <p className="text-xs text-on-surface-variant">Tap the heart icon on any item to bookmark it here.</p>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="px-4 py-2 rounded-full bg-primary-container text-on-primary text-xs font-semibold"
            >
              Explore Gear
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {savedItems.map((item) => (
              <div
                key={item.id}
                onClick={() => onOpenItem(item)}
                className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center gap-4"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-surface-container shrink-0">
                  <ItemMedia imageUrl={item.imageUrl} svgKey={item.svgKey} alt={item.title} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold text-primary">{item.priceLabel}</div>
                  <h3 className="text-sm font-bold text-on-surface truncate">{item.title}</h3>
                  <p className="text-xs text-on-surface-variant truncate">{item.hubName}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
