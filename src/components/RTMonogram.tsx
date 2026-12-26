export default function RTMonogram({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="RT Monogram"
    >
      <rect x="2" y="2" width="60" height="60" rx="14" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" />
      {/* Architectural R */}
      <path
        d="M16 46V18H27.5C32.2 18 35.5 21 35.5 25.4C35.5 29.5 32.5 32.2 28 32.7L36.5 46"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M16 32.8H27.2" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      {/* Kinetic T + Vermilion trajectory node */}
      <path d="M37 18H51" stroke="#E05A33" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M44 18V46" stroke="#E05A33" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="44" cy="18" r="2.8" fill="#E05A33" />
    </svg>
  );
}
