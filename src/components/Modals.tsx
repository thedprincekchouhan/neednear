import React, { useState } from 'react';
import { BorrowRequestItem, ChatMessage, SafeHub } from '../types/neednear.ts';
import { SafeHubMap } from './SafeHubMap.tsx';

export const SafeZonesModal: React.FC<{
  isOpen: boolean;
  hubs: SafeHub[];
  onClose: () => void;
  onFilterByHub: (hub: SafeHub) => void;
}> = ({ isOpen, hubs, onClose, onFilterByHub }) => {
  const [selectedId, setSelectedId] = useState(hubs[1]?.id || hubs[0]?.id || 'student-union');
  if (!isOpen || hubs.length === 0) return null;
  const activeHub = hubs.find((h) => h.id === selectedId) || hubs[0];

  return (
    <div className="fixed inset-0 z-50 bg-[#060d18]/65 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-surface-container-lowest rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
              CCTV-Monitored Campus Exchange Points
            </span>
            <h2 className="font-display text-xl font-bold text-on-surface">Select a Campus Safe Hub</h2>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <SafeHubMap hubs={hubs} activeHubId={activeHub.id} onSelectHub={(h) => setSelectedId(h.id)} heightClass="h-56 sm:h-64" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {hubs.map((hub) => {
            const selected = hub.id === activeHub.id;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => setSelectedId(hub.id)}
                className={`p-3 rounded-xl text-left transition-all flex items-center justify-between gap-2 ${
                  selected
                    ? 'bg-primary-container text-on-primary shadow-sm'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{hub.name}</div>
                  <div className={`text-[11px] truncate ${selected ? 'text-on-primary-container' : 'text-on-surface-variant'}`}>
                    {hub.hoursWeekday}
                  </div>
                </div>
                <span className="text-[11px] font-semibold shrink-0">{hub.distanceLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-outline-variant/25">
          <div className="text-xs text-on-surface-variant">
            Selected: <strong className="text-on-surface">{activeHub.name}</strong> ({activeHub.zoneCode})
          </div>
          <button
            type="button"
            onClick={() => {
              onFilterByHub(activeHub);
              onClose();
            }}
            className="px-5 py-2.5 rounded-full bg-primary-container text-on-primary text-xs font-semibold hover:bg-[#095a4e] dark:hover:bg-[#108271] transition-colors"
          >
            Show Items at {activeHub.shortName}
          </button>
        </div>
      </div>
    </div>
  );
};

export const ChatDrawer: React.FC<{
  isOpen: boolean;
  peerName: string;
  peerRole: string;
  itemTitle: string;
  messages: ChatMessage[];
  sending: boolean;
  onSendMessage: (text: string) => Promise<void>;
  onClose: () => void;
}> = ({ isOpen, peerName, peerRole, itemTitle, messages, sending, onSendMessage, onClose }) => {
  const [draft, setDraft] = useState('');
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#060d18]/60 backdrop-blur-xs flex justify-end" onClick={onClose}>
      <div
        className="w-full max-w-md bg-surface-container-lowest h-full shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-outline-variant/25 flex items-center justify-between gap-3 bg-surface-container-low">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-xs shrink-0">
              {peerName
                .split(' ')
                .map((s) => s[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-on-surface truncate">{peerName}</div>
              <div className="text-[11px] text-on-surface-variant truncate">
                {peerRole} · {itemTitle}
              </div>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close chat"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-surface">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-[11px] font-semibold text-on-surface-variant">
              <span className="material-symbols-outlined text-[13px] text-secondary">lock</span>
              Encrypted Storage · Protected by NeedNear Student ID Escrow
            </span>
          </div>

          {messages.map((m) => (
            <div key={m.id} className={`flex flex-col ${m.sender === 'me' ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed ${
                  m.sender === 'me'
                    ? 'bg-primary-container text-on-primary rounded-br-sm'
                    : 'bg-surface-container-lowest text-on-surface shadow-xs rounded-bl-sm'
                }`}
              >
                {m.text}
              </div>
              <span className="text-[10px] text-on-surface-variant mt-1 px-1">{m.timestamp}</span>
            </div>
          ))}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!draft.trim() || sending) return;
            const text = draft.trim();
            setDraft('');
            await onSendMessage(text);
          }}
          className="p-3 border-t border-outline-variant/25 bg-surface-container-lowest flex items-center gap-2"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Message ${peerName.split(' ')[0]} about safe hub handoff...`}
            className="flex-1 px-3.5 py-2.5 rounded-full bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <button
            type="submit"
            disabled={sending || !draft.trim()}
            aria-label="Send message"
            className="w-10 h-10 rounded-full bg-primary-container text-on-primary flex items-center justify-center hover:bg-[#095a4e] dark:hover:bg-[#108271] transition-colors shrink-0 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">send</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export const PickupPassModal: React.FC<{
  request: BorrowRequestItem | null;
  hubs: SafeHub[];
  onClose: () => void;
}> = ({ request, hubs, onClose }) => {
  if (!request) return null;
  const matchedHub =
    hubs.find(
      (h) =>
        request.pickupLocation.toLowerCase().includes(h.shortName.toLowerCase()) ||
        request.pickupLocation.toLowerCase().includes(h.name.toLowerCase())
    ) || hubs[1] || hubs[0];

  return (
    <div className="fixed inset-0 z-50 bg-[#060d18]/65 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-surface-container-lowest rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
              Verified Handoff Pass · {request.loanRef}
            </span>
            <h2 className="font-display text-xl font-bold text-on-surface">{request.itemTitle}</h2>
          </div>
          <button
            type="button"
            aria-label="Close pass"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {hubs.length > 0 && matchedHub && (
          <SafeHubMap hubs={hubs} activeHubId={matchedHub.id} heightClass="h-44" />
        )}

        <div className="p-4 rounded-2xl bg-surface-container-low flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold text-on-surface">{request.pickupLocation}</div>
            <div className="text-xs text-on-surface-variant">{request.pickupSlot}</div>
            <div className="text-[11px] font-mono font-bold text-primary pt-1">
              ENCRYPTED PIN: {request.handoffPin || '4829'} · SHOW TO DESK
            </div>
          </div>
          <div className="w-20 h-20 rounded-xl bg-white p-2 shadow-sm shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 64 64" className="w-full h-full" fill="#0d1c2f">
              <rect x="4" y="4" width="18" height="18" rx="2" fill="none" stroke="#0d1c2f" strokeWidth="4" />
              <rect x="10" y="10" width="6" height="6" />
              <rect x="42" y="4" width="18" height="18" rx="2" fill="none" stroke="#0d1c2f" strokeWidth="4" />
              <rect x="48" y="10" width="6" height="6" />
              <rect x="4" y="42" width="18" height="18" rx="2" fill="none" stroke="#0d1c2f" strokeWidth="4" />
              <rect x="10" y="48" width="6" height="6" />
              <rect x="28" y="8" width="6" height="6" />
              <rect x="28" y="20" width="6" height="10" />
              <rect x="28" y="36" width="10" height="6" />
              <rect x="44" y="30" width="6" height="12" />
              <rect x="34" y="48" width="10" height="8" />
              <rect x="50" y="48" width="10" height="10" fill="#005146" />
            </svg>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-full bg-primary-container text-on-primary text-xs font-semibold hover:bg-[#095a4e] dark:hover:bg-[#108271] transition-colors"
        >
          Done
        </button>
      </div>
    </div>
  );
};

export const AuthPromptModal: React.FC<{
  isOpen: boolean;
  reason: string;
  signingIn: boolean;
  onSignIn: () => Promise<void>;
  onClose: () => void;
}> = ({ isOpen, reason, signingIn, onSignIn, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 bg-[#060d18]/65 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-surface-container-lowest rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[26px]">verified_user</span>
          </div>
          <button
            type="button"
            aria-label="Close sign in prompt"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <h2 className="font-display text-xl font-bold text-on-surface">Sign in to continue</h2>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            {reason || 'Authenticate with your Google account to unlock encrypted reservations, peer chat, and campus listings.'}
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-surface-container-low text-xs text-on-surface-variant flex items-center gap-2.5">
          <span className="material-symbols-outlined text-[18px] text-secondary">enhanced_encryption</span>
          <span>All reservations, handoff PINs, and messages are stored with AES-256-GCM encryption.</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-full bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSignIn}
            disabled={signingIn}
            className="flex-1 py-2.5 rounded-full bg-primary-container text-on-primary text-xs font-semibold hover:bg-[#095a4e] dark:hover:bg-[#108271] transition-colors disabled:opacity-60"
          >
            {signingIn ? 'Connecting...' : 'Sign In with Google'}
          </button>
        </div>
      </div>
    </div>
  );
};
