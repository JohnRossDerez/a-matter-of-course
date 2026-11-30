export function VehicleGlyph({ vehicle }: { vehicle: 'car' | 'bus' }) {
  return vehicle === 'bus' ? (
    <g aria-hidden="true">
      <rect x="-19" y="-10" width="38" height="18" rx="4" fill="currentColor" />
      <path d="M-15-6h7v7h-7zM-5-6h7v7h-7zM5-6h9v7H5z" fill="#fff" />
      <circle cx="-12" cy="8" r="3" fill="#293039" /><circle cx="12" cy="8" r="3" fill="#293039" />
    </g>
  ) : (
    <g aria-hidden="true">
      <path d="M-16 1l4-2 5-7H5l7 7 4 2v6h-32Z" fill="currentColor" />
      <path d="M-8-2l3-4h8l4 4Z" fill="#fff" />
      <circle cx="-9" cy="7" r="3" fill="#293039" /><circle cx="9" cy="7" r="3" fill="#293039" />
    </g>
  );
}
