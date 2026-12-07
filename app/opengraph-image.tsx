import { ImageResponse } from 'next/og';

export const alt = 'Aman Singh Chandel · Engineering Leader · Try live demos of what I built';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const STATS = [
  ['12+', 'years'],
  ['2×', 'VP Technology'],
  ['40+', 'engineers led'],
];

const CHIPS = ['Offline payments', 'Data platform', 'Train a model', 'AI agents'];

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: 'radial-gradient(120% 90% at 50% -10%, #2b3466 0%, #1a2048 45%, #10153a 100%)',
          color: '#ece8ff',
          fontFamily: 'serif',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 24, letterSpacing: 6, color: '#ffe9a8', textTransform: 'uppercase' }}>aman0x.com · the playable resume</div>
          <div style={{ fontSize: 84, fontWeight: 700, marginTop: 24 }}>Aman Singh Chandel</div>
          <div style={{ fontSize: 36, color: '#a59fd6', marginTop: 8 }}>Engineering leader. Zero to real users.</div>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          {CHIPS.map((c) => (
            <div key={c} style={{ display: 'flex', fontSize: 24, padding: '10px 20px', borderRadius: 999, border: '1px solid rgba(255,233,168,.4)', color: '#ffe9a8' }}>
              ▶ {c}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 56 }}>
          {STATS.map(([v, l]) => (
            <div key={l} style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: 64, fontWeight: 700, color: '#ffe9a8' }}>{v}</div>
              <div style={{ fontSize: 24, color: '#a59fd6' }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
