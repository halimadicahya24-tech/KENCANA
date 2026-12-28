"use client";

import React from "react";

interface QrCodeSvgProps {
  value: string;
  size?: number;
  className?: string;
  id?: string;
}

/**
 * Generates a deterministic, high-contrast QR-style SVG matrix
 * with standard 3-corner finder patterns for crisp display & print.
 */
export function QrCodeSvg({ value, size = 160, className = "", id }: QrCodeSvgProps) {
  const modules = 21;
  const cells: boolean[][] = Array.from({ length: modules }, () =>
    Array.from({ length: modules }, () => false)
  );

  // Place 7x7 finder pattern at (row, col)
  const drawFinder = (startR: number, startC: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isOuter = r === 0 || r === 6 || c === 0 || c === 6;
        const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        cells[startR + r][startC + c] = isOuter || isInner;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, modules - 7);
  drawFinder(modules - 7, 0);

  // Timing patterns
  for (let i = 8; i < modules - 8; i++) {
    cells[6][i] = i % 2 === 0;
    cells[i][6] = i % 2 === 0;
  }

  // Deterministic hash from value for data modules
  let seed = 2166136261;
  for (let i = 0; i < value.length; i++) {
    seed ^= value.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }

  const isFinderZone = (r: number, c: number) => {
    const topLeft = r < 8 && c < 8;
    const topRight = r < 8 && c >= modules - 8;
    const bottomLeft = r >= modules - 8 && c < 8;
    const timing = r === 6 || c === 6;
    return topLeft || topRight || bottomLeft || timing;
  };

  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      if (!isFinderZone(r, c)) {
        seed ^= (r * 31 + c * 17) & 0xff;
        seed = Math.imul(seed, 16777619);
        cells[r][c] = ((seed >>> 0) % 100) < 48;
      }
    }
  }

  const cellSize = 10;
  const padding = 20;
  const viewBoxSize = modules * cellSize + padding * 2;

  return (
    <svg
      id={id}
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      className={className}
      role="img"
      aria-label={`QR Code untuk ${value}`}
    >
      <rect width={viewBoxSize} height={viewBoxSize} rx={12} fill="#FFFFFF" />
      {cells.map((row, rIdx) =>
        row.map((filled, cIdx) =>
          filled ? (
            <rect
              key={`${rIdx}-${cIdx}`}
              x={padding + cIdx * cellSize}
              y={padding + rIdx * cellSize}
              width={cellSize}
              height={cellSize}
              rx={1.5}
              fill="#191C1B"
            />
          ) : null
        )
      )}
    </svg>
  );
}
