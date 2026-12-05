import React from 'react';
import { SafeHub } from '../types/neednear.ts';

interface SafeHubMapProps {
  hubs: SafeHub[];
  activeHubId: string;
  onSelectHub?: (hub: SafeHub) => void;
  heightClass?: string;
}

export const SafeHubMap: React.FC<SafeHubMapProps> = ({
  hubs,
  activeHubId,
  onSelectHub,
  heightClass = 'h-64',
}) => {
  return (
    <div className={`relative w-full ${heightClass} rounded-2xl overflow-hidden bg-surface-container-low border border-outline-variant/30`}>
      <svg viewBox="0 0 800 360" className="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="campus-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="var(--color-outline-variant)" strokeOpacity="0.45" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="800" height="360" fill="var(--color-surface-container-low)" />
        <rect width="800" height="360" fill="url(#campus-grid)" />

        {/* Campus lawns & quad paths */}
        <path d="M 80 120 Q 260 90 430 165 T 730 190" fill="none" stroke="var(--color-surface-container-lowest)" strokeWidth="16" strokeLinecap="round" />
        <path d="M 220 40 L 290 320" fill="none" stroke="var(--color-surface-container-lowest)" strokeWidth="12" strokeLinecap="round" />
        <path d="M 520 50 L 580 330" fill="none" stroke="var(--color-surface-container-lowest)" strokeWidth="12" strokeLinecap="round" />
        <ellipse cx="400" cy="175" rx="95" ry="52" fill="var(--color-secondary-container)" opacity="0.32" />
        <rect x="230" y="95" width="60" height="40" rx="6" fill="var(--color-surface-container-high)" />
        <rect x="515" y="88" width="66" height="44" rx="6" fill="var(--color-surface-container-high)" />
        <rect x="135" y="205" width="58" height="38" rx="6" fill="var(--color-surface-container-high)" />
        <rect x="555" y="260" width="64" height="38" rx="6" fill="var(--color-surface-container-high)" />

        {hubs.map((hub) => {
          const active = hub.id === activeHubId;
          return (
            <g
              key={hub.id}
              transform={`translate(${hub.mapX}, ${hub.mapY})`}
              onClick={() => onSelectHub?.(hub)}
              className={onSelectHub ? 'cursor-pointer' : undefined}
            >
              {active && <circle r="24" fill="var(--color-secondary)" opacity="0.22" />}
              <circle
                r={active ? 14 : 10}
                fill={active ? '#005146' : 'var(--color-surface-container-lowest)'}
                stroke={active ? '#6cf8bb' : 'var(--color-primary)'}
                strokeWidth="3"
              />
              <circle r={active ? 4.5 : 3.5} fill={active ? '#6cf8bb' : 'var(--color-primary)'} />
              <g transform="translate(0, 26)">
                <rect
                  x="-54"
                  y="-11"
                  width="108"
                  height="20"
                  rx="10"
                  fill={active ? '#005146' : 'var(--color-surface-container-lowest)'}
                  stroke="var(--color-outline-variant)"
                  strokeWidth="1"
                />
                <text
                  textAnchor="middle"
                  y="3"
                  fontSize="10"
                  fontWeight="700"
                  fill={active ? '#ffffff' : 'var(--color-on-surface)'}
                  fontFamily="DM Sans, sans-serif"
                >
                  {hub.zoneCode} · {hub.distanceLabel}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
