import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#141a3a' }}>
        <svg width="180" height="180" viewBox="0 0 64 64">
          <path d="M17 20 C30 20 30 32 44 32 M17 44 C30 44 30 32 44 32" fill="none" stroke="#5b9df0" strokeWidth="4" strokeLinecap="round" />
          <circle cx="16" cy="20" r="6" fill="#ece8ff" />
          <circle cx="16" cy="44" r="6" fill="#ece8ff" />
          <circle cx="46" cy="32" r="9" fill="#ffe9a8" />
        </svg>
      </div>
    ),
    size,
  );
}
