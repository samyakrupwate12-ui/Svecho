import { ImageResponse } from 'next/og';

export const alt = 'Svecho by Svest — honest customer reviews';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', height: '100%', background: '#fbf9f5', color: '#171717', padding: '64px', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '20px' }}>
        <span style={{ fontSize: 64, fontWeight: 700 }}>svecho</span>
        <span style={{ fontSize: 24, color: '#525252' }}>by Svest</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.1 }}>Genuine visits. Honest reviews.</div>
        <div style={{ fontSize: 30, color: '#525252' }}>QR review codes for local businesses</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 24 }}>
        <span style={{ background: '#bef264', padding: '14px 24px', borderRadius: 32 }}>English · Hindi · Marathi</span>
        <span>www.svecho.in</span>
      </div>
    </div>,
    size,
  );
}
