import React from 'react';
import { CupSpec } from '../types';

interface Props {
  spec: CupSpec;
  className?: string;
}

export const CupIllustration: React.FC<Props> = ({ spec, className = '' }) => {
  // Calculate relative SVG visual dimensions based on real mm dimensions
  const scale = 1.3;
  const topW = spec.dimensions.topDiaMm * scale;
  const btmW = spec.dimensions.bottomDiaMm * scale;
  const height = spec.dimensions.heightMm * scale;

  const svgWidth = 140;
  const svgHeight = 150;
  const centerX = svgWidth / 2;
  const startY = 22;
  const endY = startY + height;

  const topLeftX = centerX - topW / 2;
  const topRightX = centerX + topW / 2;
  const btmLeftX = centerX - btmW / 2;
  const btmRightX = centerX + btmW / 2;

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      <svg
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="drop-shadow-lg"
      >
        <defs>
          <linearGradient id={`cupGrad-${spec.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="30%" stopColor="#3b82f6" />
            <stop offset="70%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
          <linearGradient id="rimGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="50%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <linearGradient id="innerGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>

        {/* Cup Inner Depth */}
        <ellipse
          cx={centerX}
          cy={startY}
          rx={topW / 2}
          ry={6}
          fill="url(#innerGrad)"
          stroke="#94a3b8"
          strokeWidth="0.75"
        />

        {/* Cup Body Polygon */}
        <path
          d={`M ${topLeftX} ${startY} L ${btmLeftX} ${endY} Q ${centerX} ${endY + 6} ${btmRightX} ${endY} L ${topRightX} ${startY} Z`}
          fill={`url(#cupGrad-${spec.id})`}
          stroke="#2563eb"
          strokeWidth="1.2"
        />

        {/* Decorative branding stripe on cup */}
        <path
          d={`M ${topLeftX + (btmLeftX - topLeftX) * 0.4} ${startY + height * 0.4} 
              L ${topLeftX + (btmLeftX - topLeftX) * 0.6} ${startY + height * 0.6} 
              Q ${centerX} ${startY + height * 0.6 + 4} 
              ${topRightX + (btmRightX - topRightX) * 0.6} ${startY + height * 0.6} 
              L ${topRightX + (btmRightX - topRightX) * 0.4} ${startY + height * 0.4} 
              Q ${centerX} ${startY + height * 0.4 + 4} 
              ${topLeftX + (btmLeftX - topLeftX) * 0.4} ${startY + height * 0.4} Z`}
          fill="#ffffff"
          opacity="0.15"
        />

        {/* Cup Base Bottom Rim */}
        <ellipse
          cx={centerX}
          cy={endY}
          rx={btmW / 2}
          ry={3.5}
          fill="#1e293b"
          stroke="#475569"
          strokeWidth="0.8"
        />

        {/* Cup Rolled Top Rim */}
        <ellipse
          cx={centerX}
          cy={startY}
          rx={topW / 2 + 1.5}
          ry={6.5}
          fill="none"
          stroke="url(#rimGrad)"
          strokeWidth="2.5"
        />

        {/* Dimensions annotations */}
        {/* Height dimension line */}
        <line
          x1={topRightX + 10}
          y1={startY}
          x2={topRightX + 10}
          y2={endY}
          stroke="#93c5fd"
          strokeWidth="1"
          strokeDasharray="2,2"
        />
        <text
          x={topRightX + 13}
          y={startY + height / 2 + 3}
          fill="#bfdbfe"
          fontSize="9"
          fontWeight="600"
          fontFamily="JetBrains Mono"
        >
          {spec.dimensions.heightMm}mm
        </text>

        {/* Top diameter line */}
        <line
          x1={topLeftX}
          y1={startY - 10}
          x2={topRightX}
          y2={startY - 10}
          stroke="#93c5fd"
          strokeWidth="1"
          strokeDasharray="2,2"
        />
        <text
          x={centerX}
          y={startY - 13}
          fill="#bfdbfe"
          fontSize="9"
          fontWeight="600"
          textAnchor="middle"
          fontFamily="JetBrains Mono"
        >
          Ø {spec.dimensions.topDiaMm}mm
        </text>

        {/* Capacity badge */}
        <text
          x={centerX}
          y={startY + height / 2 + 4}
          fill="#ffffff"
          fontSize="11"
          fontWeight="800"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans"
          letterSpacing="0.5px"
        >
          {spec.capacityOz}oz
        </text>
        <text
          x={centerX}
          y={startY + height / 2 + 16}
          fill="#93c5fd"
          fontSize="8.5"
          fontWeight="600"
          textAnchor="middle"
          fontFamily="JetBrains Mono"
        >
          {spec.capacityMl}ml
        </text>
      </svg>
      <div className="text-[10px] text-slate-400 font-mono mt-1 text-center">
        Base Ø {spec.dimensions.bottomDiaMm}mm
      </div>
    </div>
  );
};
