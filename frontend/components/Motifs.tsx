import React from "react";

export function MaaDurgaEmblem({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" stroke="#D7A441" strokeWidth="1.6" strokeDasharray="3 3" />
      <circle cx="32" cy="32" r="26" fill="#781525" stroke="#E9C878" strokeWidth="1.2" />
      {/* Crown / Mukut arch */}
      <path
        d="M16 32C16 20 23 13 32 10C41 13 48 20 48 32"
        stroke="#E9C878"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Third Eye / Trinayana */}
      <path
        d="M32 16C34 19.5 34 22.5 32 25C30 22.5 30 19.5 32 16Z"
        fill="#E9C878"
      />
      {/* Expressive Eyes */}
      <path d="M20 29C23 26.5 27 26.5 29.5 29.5C27 31 23 31 20 29Z" fill="#FFF7E8" />
      <path d="M44 29C41 26.5 37 26.5 34.5 29.5C37 31 41 31 44 29Z" fill="#FFF7E8" />
      <circle cx="25" cy="28.8" r="1.4" fill="#420A15" />
      <circle cx="39" cy="28.8" r="1.4" fill="#420A15" />
      {/* Sindoor Bindu */}
      <circle cx="32" cy="28" r="2.2" fill="#C8102E" stroke="#E9C878" strokeWidth="0.7" />
      {/* Subtle Nose Ring (Noth) & Lotus base */}
      <circle cx="34.5" cy="35" r="2.3" stroke="#E9C878" strokeWidth="1" />
      <path d="M21 44C25 40 39 40 43 44C39 48 25 48 21 44Z" fill="#D7A441" fillOpacity="0.25" stroke="#E9C878" strokeWidth="1.2" />
    </svg>
  );
}

export function AlpanaDivider({ className = "w-full max-w-md mx-auto h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 28" fill="none" className={className} aria-hidden="true">
      <line x1="8" y1="14" x2="132" y2="14" stroke="#D7A441" strokeOpacity="0.65" strokeWidth="1.2" />
      <line x1="228" y1="14" x2="352" y2="14" stroke="#D7A441" strokeOpacity="0.65" strokeWidth="1.2" />
      <circle cx="144" cy="14" r="2.5" fill="#C8102E" />
      <circle cx="216" cy="14" r="2.5" fill="#C8102E" />
      <path d="M180 3L187 10L198 14L187 18L180 25L173 18L162 14L173 10L180 3Z" stroke="#781525" strokeWidth="1.3" fill="#FFF1D9" />
      <circle cx="180" cy="14" r="3.2" fill="#C8102E" />
      <circle cx="158" cy="14" r="1.6" fill="#D7A441" />
      <circle cx="202" cy="14" r="1.6" fill="#D7A441" />
    </svg>
  );
}

export function KashphoolAccent({ className = "w-16 h-20" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 100" fill="none" className={className} aria-hidden="true">
      <path d="M40 96C39 68 35 45 24 22" stroke="#D7A441" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M40 96C42 66 47 42 57 18" stroke="#D7A441" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M24 22C18 16 17 8 22 4C27 8 29 15 24 22Z" fill="#FFF7E8" fillOpacity="0.7" stroke="#E9C878" strokeWidth="1" />
      <path d="M57 18C52 12 53 4 59 2C63 7 63 13 57 18Z" fill="#FFF7E8" fillOpacity="0.7" stroke="#E9C878" strokeWidth="1" />
      <path d="M40 96C40 74 40 54 41 34" stroke="#E9C878" strokeOpacity="0.6" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M41 34C36 27 37 20 42 16C46 21 46 28 41 34Z" fill="#FFF7E8" fillOpacity="0.6" stroke="#D7A441" strokeWidth="1" />
    </svg>
  );
}

export function ShankhaIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M6 20C6 13 12 6 20 6C24 6 27 9 27 13C27 18 22 24 15 25C10 25.7 6 23.5 6 20Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M12 19C14 14 19 10 25 11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M16 22C18 18 21 15 26 15" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function CornerAlpona({ className = "w-14 h-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path d="M4 60V12C4 7.5 7.5 4 12 4H60" stroke="#D7A441" strokeOpacity="0.65" strokeWidth="1.4" />
      <path d="M10 42V14C10 11.8 11.8 10 14 10H42" stroke="#E9C878" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 3" />
      <circle cx="10" cy="10" r="2.6" fill="#C8102E" stroke="#E9C878" strokeWidth="0.9" />
      <path d="M16 16C20 12 24 12 28 16C24 20 20 20 16 16Z" fill="#D7A441" fillOpacity="0.35" />
    </svg>
  );
}

export function AlponaMandalaWatermark({ className = "w-72 h-72" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 240" fill="none" className={className} aria-hidden="true">
      <circle cx="120" cy="120" r="110" stroke="#E9C878" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="4 5" />
      <circle cx="120" cy="120" r="92" stroke="#D7A441" strokeOpacity="0.28" strokeWidth="1.2" />
      <circle cx="120" cy="120" r="68" stroke="#E9C878" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="2 4" />
      <circle cx="120" cy="120" r="42" stroke="#D7A441" strokeOpacity="0.3" strokeWidth="1.1" />
      {Array.from({ length: 12 }).map((_, i) => {
        const deg = i * 30;
        return (
          <g key={deg} transform={`rotate(${deg} 120 120)`}>
            <path
              d="M120 28 C128 46 128 62 120 76 C112 62 112 46 120 28 Z"
              stroke="#E9C878"
              strokeOpacity="0.26"
              strokeWidth="1"
              fill="#D7A441"
              fillOpacity="0.06"
            />
            <circle cx="120" cy="19" r="2.2" fill="#E9C878" fillOpacity="0.4" />
          </g>
        );
      })}
    </svg>
  );
}

export function SectionOrnament({ className = "w-48 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 16" fill="none" className={className} aria-hidden="true">
      <line x1="0" y1="8" x2="86" y2="8" stroke="#D7A441" strokeOpacity="0.7" strokeWidth="1.1" />
      <line x1="134" y1="8" x2="220" y2="8" stroke="#D7A441" strokeOpacity="0.7" strokeWidth="1.1" />
      <path d="M110 2L116 8L110 14L104 8L110 2Z" fill="#C8102E" stroke="#D7A441" strokeWidth="1" />
      <circle cx="95" cy="8" r="2" fill="#D7A441" />
      <circle cx="125" cy="8" r="2" fill="#D7A441" />
    </svg>
  );
}
