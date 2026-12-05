import React, { useState } from 'react';

export const SvgItemArtwork: React.FC<{ kind: string }> = ({ kind }) => {
  switch (kind) {
    case 'arduino':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="300" fill="#e6eeff" />
          <rect x="65" y="75" width="140" height="150" rx="12" fill="#005146" />
          <rect x="82" y="96" width="52" height="32" rx="4" fill="#0d1c2f" />
          <rect x="155" y="98" width="32" height="80" rx="4" fill="#233144" />
          <circle cx="95" cy="185" r="12" fill="#6cf8bb" />
          <circle cx="130" cy="185" r="12" fill="#ffb95f" />
          <rect x="225" y="75" width="110" height="150" rx="8" fill="#ffffff" stroke="#bec9c5" strokeWidth="2" />
          <g fill="#0d1c2f" opacity="0.5">
            <circle cx="250" cy="105" r="3" />
            <circle cx="270" cy="105" r="3" />
            <circle cx="290" cy="105" r="3" />
            <circle cx="310" cy="105" r="3" />
            <circle cx="250" cy="130" r="3" />
            <circle cx="270" cy="130" r="3" />
            <circle cx="290" cy="130" r="3" />
            <circle cx="310" cy="130" r="3" />
          </g>
          <path d="M187 125 C215 125 210 105 248 105" fill="none" stroke="#ba1a1a" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M187 148 C215 148 215 130 248 130" fill="none" stroke="#006c49" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'badminton':
    case 'tennis':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="300" fill="#eff4ff" />
          <g transform="translate(155, 135) rotate(-22)">
            <ellipse cx="0" cy="-42" rx="44" ry="56" fill="none" stroke="#005146" strokeWidth="7" />
            <line x1="-14" y1="-94" x2="-14" y2="10" stroke="#6f7976" strokeWidth="1.2" opacity="0.6" />
            <line x1="0" y1="-98" x2="0" y2="14" stroke="#6f7976" strokeWidth="1.2" opacity="0.6" />
            <line x1="14" y1="-94" x2="14" y2="10" stroke="#6f7976" strokeWidth="1.2" opacity="0.6" />
            <line x1="-42" y1="-24" x2="42" y2="-24" stroke="#6f7976" strokeWidth="1.2" opacity="0.6" />
            <rect x="-4" y="14" width="8" height="72" fill="#0d1c2f" />
            <rect x="-7" y="80" width="14" height="44" rx="4" fill="#006c49" />
          </g>
          <g transform="translate(245, 135) rotate(24)">
            <ellipse cx="0" cy="-42" rx="44" ry="56" fill="none" stroke="#0b6b5d" strokeWidth="7" />
            <line x1="-14" y1="-94" x2="-14" y2="10" stroke="#6f7976" strokeWidth="1.2" opacity="0.6" />
            <line x1="0" y1="-98" x2="0" y2="14" stroke="#6f7976" strokeWidth="1.2" opacity="0.6" />
            <line x1="14" y1="-94" x2="14" y2="10" stroke="#6f7976" strokeWidth="1.2" opacity="0.6" />
            <line x1="-44" y1="-42" x2="44" y2="-42" stroke="#6f7976" strokeWidth="1.2" opacity="0.6" />
            <rect x="-4" y="14" width="8" height="72" fill="#233144" />
            <rect x="-7" y="80" width="14" height="44" rx="4" fill="#ffb95f" />
          </g>
          <g transform="translate(300, 215)">
            <polygon points="-16,-24 16,-24 8,0 -8,0" fill="#ffffff" stroke="#bec9c5" strokeWidth="1.5" />
            <circle cx="0" cy="6" r="8" fill="#005146" />
          </g>
        </svg>
      );
    case 'caliper':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="300" fill="#eff4ff" />
          <rect x="40" y="65" width="320" height="170" rx="16" fill="#233144" />
          <rect x="70" y="138" width="265" height="22" rx="3" fill="#e2e8f0" />
          <polygon points="70,138 92,138 92,205 78,205" fill="#cbd5e1" />
          <polygon points="70,138 86,138 86,105 74,105" fill="#cbd5e1" />
          <polygon points="145,160 165,160 165,205 152,205" fill="#94a3b8" />
          <rect x="135" y="122" width="104" height="48" rx="6" fill="#0d1c2f" stroke="#6f7976" strokeWidth="2" />
          <rect x="145" y="131" width="84" height="22" rx="3" fill="#a1f2e0" />
          <text x="187" y="147" textAnchor="middle" fontFamily="monospace" fontSize="13" fontWeight="700" fill="#00201b">
            24.65 mm
          </text>
          <circle cx="155" cy="162" r="3.5" fill="#6cf8bb" />
          <circle cx="172" cy="162" r="3.5" fill="#ffb95f" />
        </svg>
      );
    case 'multimeter':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="300" fill="#e6eeff" />
          <rect x="125" y="38" width="150" height="224" rx="18" fill="#005146" />
          <rect x="135" y="48" width="130" height="204" rx="12" fill="#233144" />
          <rect x="148" y="62" width="104" height="54" rx="6" fill="#a1f2e0" />
          <text x="200" y="96" textAnchor="middle" fontFamily="monospace" fontSize="20" fontWeight="700" fill="#00201b">
            5.02 V
          </text>
          <circle cx="200" cy="168" r="32" fill="#0d1c2f" stroke="#6f7976" strokeWidth="3" />
          <line x1="200" y1="168" x2="218" y2="146" stroke="#6cf8bb" strokeWidth="5" strokeLinecap="round" />
          <circle cx="162" cy="226" r="9" fill="#ba1a1a" stroke="#ffffff" strokeWidth="2" />
          <circle cx="200" cy="226" r="9" fill="#0d1c2f" stroke="#ffffff" strokeWidth="2" />
          <circle cx="238" cy="226" r="9" fill="#ffb95f" stroke="#ffffff" strokeWidth="2" />
          <path d="M162 235 Q120 275 80 215" fill="none" stroke="#ba1a1a" strokeWidth="4" strokeLinecap="round" />
          <path d="M200 235 Q260 280 315 210" fill="none" stroke="#0d1c2f" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'calculus':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="300" fill="#eff4ff" />
          <rect x="95" y="42" width="210" height="216" rx="10" fill="#005146" />
          <rect x="112" y="42" width="193" height="216" rx="8" fill="#0b6b5d" />
          <rect x="132" y="68" width="152" height="58" rx="6" fill="#ffffff" />
          <text x="208" y="92" textAnchor="middle" fontFamily="sans-serif" fontSize="13" fontWeight="700" fill="#0d1c2f">
            THOMAS&apos; CALCULUS
          </text>
          <text x="208" y="112" textAnchor="middle" fontFamily="monospace" fontSize="11" fill="#006c49">
            14th Edition · Integral
          </text>
          <path d="M145 198 Q185 138 220 182 T275 148" fill="none" stroke="#6cf8bb" strokeWidth="4" strokeLinecap="round" />
          <text x="208" y="232" textAnchor="middle" fontFamily="serif" fontSize="22" fontStyle="italic" fill="#ffddb8">
            ∫ f(x) dx
          </text>
        </svg>
      );
    case 'usbc_hub':
    default:
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="300" fill="#eff4ff" />
          <rect x="95" y="110" width="210" height="78" rx="14" fill="#233144" />
          <rect x="108" y="122" width="184" height="54" rx="8" fill="#334155" />
          <rect x="122" y="138" width="32" height="20" rx="3" fill="#0d1c2f" stroke="#85d5c4" strokeWidth="1.5" />
          <rect x="166" y="138" width="32" height="20" rx="3" fill="#0d1c2f" stroke="#85d5c4" strokeWidth="1.5" />
          <rect x="210" y="140" width="22" height="16" rx="4" fill="#0d1c2f" stroke="#6cf8bb" strokeWidth="1.5" />
          <rect x="244" y="138" width="34" height="20" rx="2" fill="#0d1c2f" stroke="#ffb95f" strokeWidth="1.5" />
          <path d="M95 149 C55 149 45 205 90 220" fill="none" stroke="#005146" strokeWidth="8" strokeLinecap="round" />
          <rect x="82" y="210" width="28" height="18" rx="4" fill="#0b6b5d" />
          <circle cx="280" cy="128" r="4" fill="#6cf8bb" />
        </svg>
      );
  }
};

export const ItemMedia: React.FC<{
  imageUrl?: string;
  svgKey?: string;
  alt: string;
  className?: string;
}> = ({ imageUrl, svgKey, alt, className = 'w-full h-full object-cover' }) => {
  const [imgError, setImgError] = useState(false);

  if (imageUrl && !imgError) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={className}
      />
    );
  }

  if (svgKey) {
    return (
      <div className="w-full h-full overflow-hidden" role="img" aria-label={alt}>
        <SvgItemArtwork kind={svgKey} />
      </div>
    );
  }

  return (
    <div
      className="w-full h-full bg-gradient-to-br from-surface-container-low via-surface-container to-surface-container-high flex flex-col items-center justify-center p-4 text-center"
      role="img"
      aria-label={alt}
    >
      <span className="material-symbols-outlined text-[40px] text-primary mb-2">inventory_2</span>
      <span className="text-xs font-semibold text-on-surface line-clamp-2">{alt}</span>
    </div>
  );
};
