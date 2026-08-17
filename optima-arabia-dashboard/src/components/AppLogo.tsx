import React from 'react';

interface AppLogoProps {
  className?: string;
  logoUrl?: string;
  alt?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({ 
  className = "w-8 h-8", 
  logoUrl, 
  alt = "Optima Arabia Logo" 
}) => {
  // If user has uploaded or set a custom logo URL, render it
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={alt}
        className={`${className} object-contain rounded shrink-0`}
        referrerPolicy="no-referrer"
      />
    );
  }

  // High-Fidelity Vector Representation of the Cyber Circuit "A" Emblem
  return (
    <svg 
      viewBox="0 0 120 120" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} shrink-0 select-none`}
      aria-label={alt}
    >
      <defs>
        {/* Metallic Blue Circuit Ribbon Gradient */}
        <linearGradient id="cyberBlueGradient" x1="10" y1="10" x2="105" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0055b8" />
          <stop offset="25%" stopColor="#0077e6" />
          <stop offset="55%" stopColor="#00a3ff" />
          <stop offset="85%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>

        {/* Silver Metallic Bevel (Light facet) */}
        <linearGradient id="silverMetallicLight" x1="30" y1="20" x2="70" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#e2e8f0" />
          <stop offset="70%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>

        {/* Silver Metallic Bevel (Dark facet) */}
        <linearGradient id="silverMetallicDark" x1="60" y1="20" x2="90" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="40%" stopColor="#94a3b8" />
          <stop offset="75%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>

        {/* Outer Silver Ring Gradient */}
        <linearGradient id="silverRingGrad" x1="15" y1="75" x2="105" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="30%" stopColor="#e2e8f0" />
          <stop offset="70%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>

        {/* 3D Drop Shadow for Depth */}
        <filter id="logoShadow" x="-10%" y="-10%" width="125%" height="125%">
          <feDropShadow dx="1" dy="2" stdDeviation="2" floodColor="#000000" floodOpacity="0.45" />
        </filter>

        <filter id="glowCyan" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="0" stdDeviation="1.5" floodColor="#38bdf8" floodOpacity="0.8" />
        </filter>
      </defs>

      {/* 1. OUTER SILVER BASE RING (Lower arc and right sweeping arc) */}
      <path
        d="M 28 92 C 37 104 53 109 70 106 C 88 102 103 88 107 70 C 111 50 102 30 88 18"
        stroke="url(#silverRingGrad)"
        strokeWidth="6.5"
        strokeLinecap="round"
        fill="none"
        filter="url(#logoShadow)"
      />

      {/* 2. MAIN BLUE CIRCUIT SWOOSH LOOP */}
      {/* Starts from bottom-left, loops over top in an expansive arc, and weaves across to the right */}
      <path
        d="M 23 88 C 8 72 7 42 22 23 C 35 7 57 2 76 9 C 94 17 101 32 94 48 C 88 61 74 72 59 81 L 46 90"
        stroke="url(#cyberBlueGradient)"
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        filter="url(#logoShadow)"
      />

      {/* High-gloss highlight line on Blue Swoosh */}
      <path
        d="M 23 88 C 9 72 8 43 22 24 C 35 8 57 3 75 10 C 93 18 100 32 93 47 C 87 60 74 71 60 80"
        stroke="#ffffff"
        strokeWidth="1.2"
        strokeOpacity="0.65"
        strokeLinecap="round"
        fill="none"
      />

      {/* 3. PCB CIRCUIT BOARD PATTERNS & NODES ON BLUE SWOOSH */}
      {/* Circuit Trace 1 */}
      <path
        d="M 17 65 C 15 54 17 44 22 35 L 29 27 L 39 23 L 49 19"
        stroke="#ffffff"
        strokeWidth="1.3"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
        filter="url(#glowCyan)"
      />
      {/* Circuit Trace 2 */}
      <path
        d="M 12 50 C 12 40 16 32 24 23 L 34 16 L 47 13 L 60 14"
        stroke="#e0f2fe"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
        opacity="0.85"
      />
      {/* Circuit Branch 3 */}
      <path
        d="M 19 72 L 23 60 L 30 50"
        stroke="#ffffff"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
        opacity="0.8"
      />
      {/* Circuit Branch 4 (Over the top) */}
      <path
        d="M 50 12 L 62 14 L 73 20 L 82 28 L 84 36"
        stroke="#ffffff"
        strokeWidth="1.3"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
        filter="url(#glowCyan)"
      />

      {/* Circuit Solder Nodes (Dots) */}
      {/* Node 1 */}
      <circle cx="17" cy="65" r="2.2" fill="#38bdf8" stroke="#ffffff" strokeWidth="1" />
      {/* Node 2 */}
      <circle cx="29" cy="27" r="2" fill="#0284c7" stroke="#ffffff" strokeWidth="0.9" />
      {/* Node 3 */}
      <circle cx="49" cy="19" r="2.2" fill="#38bdf8" stroke="#ffffff" strokeWidth="1" />
      {/* Node 4 */}
      <circle cx="12" cy="50" r="1.8" fill="#e0f2fe" stroke="#0284c7" strokeWidth="0.8" />
      {/* Node 5 */}
      <circle cx="34" cy="16" r="2.2" fill="#38bdf8" stroke="#ffffff" strokeWidth="1" />
      {/* Node 6 */}
      <circle cx="60" cy="14" r="2.2" fill="#38bdf8" stroke="#ffffff" strokeWidth="1" />
      {/* Node 7 */}
      <circle cx="73" cy="20" r="2" fill="#ffffff" stroke="#0284c7" strokeWidth="0.9" />
      {/* Node 8 */}
      <circle cx="84" cy="36" r="2.4" fill="#38bdf8" stroke="#ffffff" strokeWidth="1" />
      {/* Node 9 */}
      <circle cx="23" cy="60" r="1.8" fill="#38bdf8" stroke="#ffffff" strokeWidth="0.8" />

      {/* 4. SHARP METALLIC 3D LETTER "A" */}
      {/* Left Facet of 'A' (Light silver with sheen) */}
      <polygon
        points="60,22 61,28 32,87 25,93 30,78 57,25"
        fill="url(#silverMetallicLight)"
        filter="url(#logoShadow)"
      />

      {/* Right Facet of 'A' (Deep metallic chrome shadow) */}
      <polygon
        points="60,22 61,28 85,82 89,84 81,66 61,26"
        fill="url(#silverMetallicDark)"
        filter="url(#logoShadow)"
      />

      {/* Inner Triangular Bevel of 'A' Apex */}
      <polygon
        points="60,22 55,42 66,42"
        fill="#e2e8f0"
      />

      {/* Dynamic Blue Weaving Crossbar of 'A' */}
      <path
        d="M 37 68 C 45 61 55 54 67 47 L 76 40 C 83 48 88 59 86 69 L 75 80 C 70 70 56 65 37 68 Z"
        fill="url(#cyberBlueGradient)"
        filter="url(#logoShadow)"
      />
      {/* Gloss edge on crossbar */}
      <path
        d="M 37 68 C 45 61 55 54 67 47"
        stroke="#ffffff"
        strokeWidth="1.2"
        fill="none"
        opacity="0.8"
      />

      {/* Lower Right Segment of 'A' Leg */}
      <polygon
        points="68,64 74,75 86,91 78,92 64,68"
        fill="url(#silverMetallicLight)"
      />

      {/* 5. DIGITAL ACCENT DATA SQUARES (Bottom Right) */}
      <rect x="106" y="93" width="4.5" height="4.5" fill="#0284c7" rx="0.5" />
      <rect x="112" y="87" width="3.5" height="3.5" fill="#0369a1" rx="0.5" />
      <rect x="100" y="100" width="3.5" height="3.5" fill="#38bdf8" rx="0.5" />
    </svg>
  );
};
