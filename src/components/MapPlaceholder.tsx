import React from 'react';
import { MapPin } from 'lucide-react';

interface MapPlaceholderProps {
  businessName?: string;
  city?: string;
  className?: string;
}

export function MapPlaceholder({
  businessName = 'Sai Furniture',
  city = 'Nashik, Maharashtra',
  className = ''
}: MapPlaceholderProps) {
  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden border border-neutral-200/80 bg-[#eef4ea] select-none shadow-inner ${className}`}
      style={{ aspectRatio: '16/9' }}
      role="img"
      aria-label={`Illustrative preview map for ${businessName} in ${city}`}
    >
      {/* Map Graphic SVG */}
      <svg
        className="w-full h-full object-cover"
        viewBox="0 0 600 340"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Subtle grid pattern for streets */}
          <pattern id="streetGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e0e8db" strokeWidth="2" />
          </pattern>
          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodOpacity="0.15" />
          </filter>
        </defs>

        {/* Base terrain */}
        <rect width="600" height="340" fill="#f1f5ee" />
        <rect width="600" height="340" fill="url(#streetGrid)" opacity="0.65" />

        {/* Diagonal Arterial Roads */}
        <path d="M -50 80 L 650 260" stroke="#ffffff" strokeWidth="16" />
        <path d="M 220 -20 L 380 360" stroke="#ffffff" strokeWidth="14" />
        <path d="M 50 360 L 550 -20" stroke="#ffffff" strokeWidth="12" />
        <path d="M -20 220 L 620 120" stroke="#ffffff" strokeWidth="10" />

        {/* Godavari River - realistic curved stream */}
        <path
          d="M -20 180 C 150 160, 200 240, 360 210 C 450 190, 520 230, 620 220 L 620 270 C 510 280, 430 250, 340 265 C 190 295, 120 215, -20 235 Z"
          fill="#cbe3f7"
          opacity="0.85"
        />

        {/* Godavari River text label */}
        <text
          x="270"
          y="238"
          fill="#5b86a8"
          fontSize="13"
          fontStyle="italic"
          fontWeight="500"
          transform="rotate(6, 270, 238)"
          letterSpacing="0.08em"
        >
          Godavari River
        </text>

        {/* Bridge across the river */}
        <g transform="translate(340, 215) rotate(25)">
          <rect x="-8" y="-12" width="16" height="42" fill="#78909c" rx="2" />
          <line x1="-6" y1="-8" x2="-6" y2="26" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="3,3" />
          <line x1="6" y1="-8" x2="6" y2="26" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="3,3" />
        </g>

        {/* Neighborhood text labels */}
        <text
          x="75"
          y="295"
          fill="#8d9d88"
          fontSize="24"
          fontFamily="serif"
          fontStyle="italic"
          fontWeight="bold"
          opacity="0.6"
        >
          Nashik
        </text>

        <text
          x="430"
          y="300"
          fill="#8d9d88"
          fontSize="14"
          fontWeight="600"
          letterSpacing="0.05em"
          opacity="0.8"
        >
          Panchavati
        </text>

        {/* Temple Landmark doodle in Panchavati area */}
        <g transform="translate(440, 235)" stroke="#7e8f7a" strokeWidth="1.5" fill="none">
          <path d="M 25 5 L 20 20 L 30 20 Z" fill="#e2ebd9" />
          <path d="M 17 20 L 33 20 L 35 38 L 15 38 Z" fill="#e2ebd9" />
          <line x1="25" y1="2" x2="25" y2="5" />
          <line x1="10" y1="38" x2="40" y2="38" />
          <path d="M 20 38 Q 25 28 30 38" />
        </g>

        {/* Sai Furniture Location Marker */}
        <g transform="translate(305, 115)" filter="url(#softShadow)">
          {/* Lime radiant doodle rays over the pin */}
          <path d="M -4 -28 L -7 -36" stroke="#84cc16" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 4 -28 L 7 -36" stroke="#84cc16" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 0 -30 L 0 -39" stroke="#84cc16" strokeWidth="2.5" strokeLinecap="round" />

          {/* Pulse ring */}
          <circle cx="0" cy="0" r="16" fill="#84cc16" opacity="0.25" />

          {/* Map Pin Shape */}
          <path
            d="M 0 0 C -12 -12 -12 -28 0 -28 C 12 -28 12 -12 0 0 Z"
            fill="#65a30d"
          />
          <circle cx="0" cy="-18" r="5" fill="#ffffff" />
          <circle cx="0" cy="-18" r="2.5" fill="#1e293b" />

          {/* Name Pill Tag */}
          <g transform="translate(14, -26)">
            <rect
              x="0"
              y="-10"
              width={Math.max(90, businessName.length * 8.5 + 20)}
              height="24"
              rx="12"
              fill="#ffffff"
              stroke="#e2e8f0"
              strokeWidth="1"
            />
            <text
              x="12"
              y="6"
              fill="#0f172a"
              fontSize="12"
              fontWeight="600"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              {businessName}
            </text>
          </g>
        </g>
      </svg>

      {/* Clear Preview Label Badge */}
      <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-xs text-[10px] font-semibold tracking-wider text-neutral-600 border border-neutral-200 shadow-xs uppercase">
        <MapPin className="w-2.5 h-2.5 text-lime-600" />
        Preview Map
      </div>
    </div>
  );
}
