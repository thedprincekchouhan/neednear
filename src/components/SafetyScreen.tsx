import React, { useState } from 'react';
import { SafeHub, ScreenName } from '../types/neednear.ts';
import { SafeHubMap } from './SafeHubMap.tsx';

export const SafetyScreen: React.FC<{
  hubs: SafeHub[];
  onNavigate: (screen: ScreenName) => void;
  onFilterByHub: (hubId: string) => void;
}> = ({ hubs, onNavigate, onFilterByHub }) => {
  const [selectedId, setSelectedId] = useState(hubs[1]?.id || hubs[0]?.id || 'student-union');
  const activeHub = hubs.find((h) => h.id === selectedId) || hubs[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            NeedNear Trust &amp; Safety Protocol
          </span>
          <h1 className="font-display text-3xl text-on-surface font-bold tracking-tight">
            Campus Safety Rules &amp; Approved Safe Hubs
          </h1>
          <p className="text-sm text-on-surface-variant max-w-2xl">
            Every physical exchange on NeedNear is protected by university ID escrow and takes place exclusively at CCTV-monitored public campus desks.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('explore')}
          className="px-5 py-2.5 rounded-full bg-primary-container text-on-primary text-xs font-semibold hover:bg-[#095a4e] dark:hover:bg-[#108271] transition-colors self-start md:self-auto"
        >
          Back to Marketplace
        </button>
      </div>

      {activeHub && (
        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-on-surface">{activeHub.name}</h2>
                <p className="text-xs text-on-surface-variant">
                  {activeHub.building} · {activeHub.floorDetail}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-semibold">
                {activeHub.zoneCode}
              </span>
            </div>

            <SafeHubMap hubs={hubs} activeHubId={activeHub.id} onSelectHub={(h) => setSelectedId(h.id)} heightClass="h-72" />

            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-surface-container-low">
              <div className="text-xs text-on-surface space-y-0.5">
                <div className="font-semibold">Hours: {activeHub.hoursWeekday}</div>
                <div className="text-on-surface-variant">{activeHub.hoursWeekend}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onFilterByHub(activeHub.id);
                  onNavigate('explore');
                }}
                className="px-4 py-2 rounded-xl bg-primary-container text-on-primary text-xs font-semibold hover:bg-[#095a4e] dark:hover:bg-[#108271] transition-colors"
              >
                Browse Items at This Hub
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2">
              All {hubs.length} Monitored Exchange Hubs
            </h3>
            {hubs.map((hub) => {
              const selected = hub.id === activeHub.id;
              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => setSelectedId(hub.id)}
                  className={`w-full text-left p-3.5 rounded-xl transition-all flex items-center justify-between gap-3 ${
                    selected
                      ? 'bg-primary-container text-on-primary shadow-sm'
                      : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{hub.name}</div>
                    <div className={`text-[11px] truncate ${selected ? 'text-on-primary-container' : 'text-on-surface-variant'}`}>
                      {hub.floorDetail}
                    </div>
                  </div>
                  <span className={`text-[11px] font-semibold shrink-0 ${selected ? 'text-secondary-fixed' : 'text-primary'}`}>
                    {hub.distanceLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-secondary-container/40 text-on-secondary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-[22px]">verified_user</span>
          </div>
          <h3 className="font-display text-lg font-bold text-on-surface">Encrypted Student Escrow</h3>
          <p className="text-[13px] text-on-surface-variant leading-relaxed">
            Student ID verification metadata and handoff PINs are encrypted at rest with AES-256-GCM. Zero cash deposits are required for standard student gear.
          </p>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-surface-container text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[22px]">qr_code_scanner</span>
          </div>
          <h3 className="font-display text-lg font-bold text-on-surface">Mutual QR Handoff Verification</h3>
          <p className="text-[13px] text-on-surface-variant leading-relaxed">
            At pickup and return, scan your peer&apos;s NeedNear QR pass at the safe desk to verify the encrypted 4-digit PIN and log condition cleanly.
          </p>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-error-container/40 text-error flex items-center justify-center">
            <span className="material-symbols-outlined text-[22px]">policy</span>
          </div>
          <h3 className="font-display text-lg font-bold text-on-surface">Zero Dorm-Room Meetups</h3>
          <p className="text-[13px] text-on-surface-variant leading-relaxed">
            Private residential rooms and off-campus addresses are strictly off-limits. Keep all exchanges in well-lit, staffed campus lobbies during operating hours.
          </p>
        </div>
      </div>
    </div>
  );
};
