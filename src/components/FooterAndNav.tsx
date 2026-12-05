import React from 'react';
import { ScreenName } from '../types/neednear.ts';

export const Footer: React.FC<{
  onNavigate: (screen: ScreenName) => void;
  onOpenSafeZones: () => void;
}> = ({ onNavigate, onOpenSafeZones }) => (
  <footer className="bg-surface-container-low border-t border-outline-variant/25 mt-12 pb-20 md:pb-8">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-10 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-2">
          <div className="font-display text-lg font-bold text-on-surface">NeedNear</div>
          <p className="text-[13px] text-on-surface-variant leading-relaxed">
            Peer-to-peer collegiate sharing across monitored campus safe hubs with encrypted student escrow.
          </p>
        </div>
        <div>
          <h4 className="text-xs font-semibold text-on-surface uppercase tracking-wider mb-3">Marketplace</h4>
          <ul className="space-y-2 text-[13px] text-on-surface-variant">
            <li>
              <a
                href="#explore"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('explore');
                }}
                className="hover:text-on-surface transition-colors"
              >
                Browse Tech &amp; Calculators
              </a>
            </li>
            <li>
              <a
                href="#list"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('list');
                }}
                className="hover:text-on-surface transition-colors"
              >
                Share Study Gear
              </a>
            </li>
            <li>
              <a
                href="#activity"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('activity');
                }}
                className="hover:text-on-surface transition-colors"
              >
                Current Loans &amp; Returns
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-semibold text-on-surface uppercase tracking-wider mb-3">Safety Disclaimer</h4>
          <p className="text-[13px] text-on-surface-variant leading-relaxed">
            All exchanges must occur at designated university monitored hubs during daylight hours. University ID validation required prior to physical escrow release.
          </p>
        </div>
      </div>

      <div className="pt-6 border-t border-outline-variant/25 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-on-surface-variant">
        <p>© 2026 NeedNear Campus Exchange. Built for verified students.</p>
        <div className="flex items-center gap-6">
          <a
            href="#safety"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('safety');
            }}
            className="hover:text-on-surface transition-colors"
          >
            Campus Safety Policy
          </a>
          <button type="button" onClick={onOpenSafeZones} className="hover:text-on-surface transition-colors">
            Safe Zones
          </button>
        </div>
      </div>
    </div>
  </footer>
);

export const MobileBottomNav: React.FC<{
  currentScreen: ScreenName;
  onNavigate: (screen: ScreenName) => void;
}> = ({ currentScreen, onNavigate }) => {
  const navItems: Array<{ id: ScreenName; icon: string; label: string }> = [
    { id: 'explore', icon: 'explore', label: 'Explore' },
    { id: 'list', icon: 'add_circle', label: 'List' },
    { id: 'activity', icon: 'swap_horiz', label: 'Activity' },
    { id: 'safety', icon: 'verified_user', label: 'Hubs' },
    { id: 'profile', icon: 'person', label: 'Profile' },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-surface/95 backdrop-blur-md border-t border-outline-variant/25 flex items-center justify-around px-2">
      {navItems.map((item) => {
        const active = currentScreen === item.id || (item.id === 'explore' && currentScreen === 'detail');
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-xl ${
              active ? 'text-primary font-bold' : 'text-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
            <span className="text-[10px]">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
