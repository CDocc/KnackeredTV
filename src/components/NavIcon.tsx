import React from 'react';
import type { LucideIcon } from 'lucide-react';

const GRADIENT_ID = 'tv-icon-gradient';

// Render once near the app root; NavIcon strokes reference this gradient (blue to purple, see DESIGN.md)
export const IconGradientDefs = () => (
  <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={GRADIENT_ID} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="24" y2="24">
        <stop offset="0%" className="text-tv-icon-blue" style={{ stopColor: 'currentColor' }} />
        <stop offset="100%" className="text-tv-accent" style={{ stopColor: 'currentColor' }} />
      </linearGradient>
    </defs>
  </svg>
);

interface NavIconProps {
  icon: LucideIcon;
  // Active items sit on the primary gradient, so the icon turns plain white there
  active?: boolean;
  size?: number;
}

export const NavIcon = ({ icon: Icon, active = false, size = 20 }: NavIconProps) => (
  <Icon
    size={size}
    strokeWidth={1.75}
    className={`flex-shrink-0 ${active ? 'text-white' : ''}`}
    stroke={active ? 'currentColor' : `url(#${GRADIENT_ID})`}
    aria-hidden="true"
  />
);
