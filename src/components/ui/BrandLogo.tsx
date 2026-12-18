interface BrandLogoProps {
  className?: string;
  dotColor?: string;
}

export function BrandLogo({ className = 'size-5', dotColor = '#38bdf8' }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M13 47L29.6 14H33.8L50.4 47H42L38.4 39.4H25L21.4 47H13ZM28.3 32.6H35.1L31.7 25L28.3 32.6Z"
        fill="currentColor"
      />
      <circle cx="51" cy="43" r="4.8" fill={dotColor} />
    </svg>
  );
}
