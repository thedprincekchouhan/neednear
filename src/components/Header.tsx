import React, { useEffect, useRef, useState } from 'react';
import { ScreenName, NotificationItem, UserProfile } from '../types/neednear.ts';

interface HeaderProps {
  currentScreen: ScreenName;
  onNavigate: (screen: ScreenName, opts?: { tab?: 'borrowing' | 'lending' }) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeHubName: string;
  onSelectHub: () => void;
  notifications: NotificationItem[];
  onMarkAllNotificationsRead: () => void;
  profile: UserProfile | null;
  isSignedIn: boolean;
  signingIn: boolean;
  onSignIn: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentScreen,
  onNavigate,
  searchQuery,
  onSearchChange,
  activeHubName,
  onSelectHub,
  notifications,
  onMarkAllNotificationsRead,
  profile,
  isSignedIn,
  signingIn,
  onSignIn,
}) => {
  const searchRef = useRef<HTMLInputElement>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const navLinkClass = (active: boolean) =>
    `text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors px-2 py-1 rounded-lg ${
      active ? 'text-primary bg-primary/10' : 'text-on-surface-variant hover:text-on-surface'
    }`;

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-16 md:h-20 bg-surface/90 backdrop-blur-md border-b border-outline-variant/25">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-12 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <a
            href="#explore"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('explore');
            }}
            className="flex items-center gap-2.5 shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-primary-container text-on-primary flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-[20px]">handshake</span>
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-on-surface whitespace-nowrap">
              NeedNear
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-2">
            <a
              href="#explore"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('explore');
              }}
              className={navLinkClass(currentScreen === 'explore' || currentScreen === 'detail')}
            >
              Explore
            </a>
            <a
              href="#list"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('list');
              }}
              className={navLinkClass(currentScreen === 'list')}
            >
              List Item
            </a>
            <a
              href="#activity"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('activity');
              }}
              className={navLinkClass(currentScreen === 'activity')}
            >
              My Activity
            </a>
            <a
              href="#safety"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('safety');
              }}
              className={navLinkClass(currentScreen === 'safety')}
            >
              Safe Hubs
            </a>
          </nav>
        </div>

        <div className="hidden lg:flex items-center gap-2 flex-1 max-w-md bg-surface-container-low rounded-full px-3 py-1.5 border border-outline-variant/25">
          <span className="material-symbols-outlined text-[18px] text-outline">search</span>
          <input
            ref={searchRef}
            type="text"
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              if (currentScreen !== 'explore') onNavigate('explore');
            }}
            placeholder="Search calculators, textbooks, lab kits..."
            className="flex-1 bg-transparent text-xs text-on-surface focus:outline-none min-w-0"
          />
          <button
            type="button"
            onClick={onSelectHub}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-lowest text-[11px] font-semibold text-primary hover:bg-surface-container transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[14px]">pin_drop</span>
            <span className="max-w-[140px] truncate">{activeHubName}</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isSignedIn && (
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative p-2 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-on-surface transition-colors"
              >
                <span className="material-symbols-outlined text-[22px]">notifications</span>
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-error text-on-error text-[10px] flex items-center justify-center font-bold tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-surface-container-lowest shadow-xl border border-outline-variant/40 p-3 z-50">
                  <div className="flex items-center justify-between px-2 pb-2 border-b border-outline-variant/30">
                    <span className="text-xs font-bold text-on-surface">Campus Updates</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={onMarkAllNotificationsRead}
                        className="text-[11px] font-semibold text-primary hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-outline-variant/20 max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-on-surface-variant p-4 text-center">No notifications yet.</p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            onNavigate(n.targetScreen, { tab: n.targetTab });
                          }}
                          className={`w-full text-left p-2.5 rounded-xl mt-1 transition-colors hover:bg-surface-container-low ${
                            n.unread ? 'bg-surface-container-low/70' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-on-surface">{n.title}</span>
                            <span className="text-[11px] text-on-surface-variant shrink-0">{n.timeAgo}</span>
                          </div>
                          <p className="text-xs text-on-surface-variant mt-0.5 line-clamp-2">{n.body}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {isSignedIn && profile ? (
            <a
              href="#profile"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('profile');
              }}
              className="flex items-center gap-2 p-1 sm:p-1.5 sm:pr-3 rounded-full bg-surface-container hover:bg-surface-container-high transition-colors shrink-0"
            >
              <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-xs shadow-sm">
                {profile.initials}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-semibold text-on-surface leading-tight whitespace-nowrap max-w-[120px] truncate">
                  {profile.displayName}
                </span>
                <span className="text-[11px] font-semibold text-tertiary flex items-center gap-0.5 leading-tight tabular-nums">
                  ★ {profile.rating.toFixed(1)}
                </span>
              </div>
            </a>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-container text-on-primary text-xs font-semibold hover:bg-[#095a4e] dark:hover:bg-[#108271] transition-colors shadow-sm whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[16px]">login</span>
              <span>{signingIn ? 'Signing in...' : 'Sign In with Google'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
