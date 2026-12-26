"use client";

import React from "react";

interface RTMonogramProps {
  size?: number;
  variant?: "header" | "orbital";
  className?: string;
}

export function RTMonogram({
  size = 32,
  variant = "header",
  className = "",
}: RTMonogramProps) {
  if (variant === "orbital") {
    return (
      <svg
        width={size}
        height={Math.round(size * 0.72)}
        viewBox="0 0 180 130"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="RT Monogram"
      >
        <ellipse
          cx="90"
          cy="70"
          rx="68"
          ry="24"
          transform="rotate(-22 90 70)"
          stroke="var(--accent-cyan)"
          strokeWidth="2.2"
          strokeOpacity="0.88"
        />
        <circle cx="150" cy="44" r="3.6" fill="var(--accent-cyan)" />
        <text
          x="90"
          y="88"
          textAnchor="middle"
          fill="var(--text)"
          fontFamily="var(--font-editorial), Georgia, serif"
          fontWeight="700"
          fontSize="74"
          letterSpacing="-3"
        >
          RT
        </text>
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="RT"
    >
      <text
        x="32"
        y="46"
        textAnchor="middle"
        fill="var(--text)"
        fontFamily="var(--font-editorial), Georgia, serif"
        fontWeight="700"
        fontSize="40"
        letterSpacing="-2"
      >
        RT
      </text>
    </svg>
  );
}
