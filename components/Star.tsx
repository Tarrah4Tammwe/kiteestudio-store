// The ten-point star from the KiTee Studio logo.
export default function Star({ className, style, size }: { className?: string; style?: React.CSSProperties; size?: number | string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      style={{ width: size ?? '1em', height: size ?? '1em', ...style }}
      aria-hidden="true"
      focusable="false"
    >
      <polygon
        fill="currentColor"
        points="34.8,2.8 50,36.5 65.2,2.8 57.9,39.1 90.4,20.6 62.8,45.8 99.6,49.6 62.9,54.1 90.4,79.1 57.9,60.9 65.2,97.5 50,63.5 34.8,97.5 42.1,60.9 9.6,79.1 37.1,54.1 0,49.6 37.2,45.8 9.6,20.6 42.1,39.1"
      />
    </svg>
  );
}
