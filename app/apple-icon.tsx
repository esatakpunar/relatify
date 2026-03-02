import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 180,
          height: 180,
          borderRadius: 40,
          background: '#1c1e2d',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        {/* D letter */}
        <div
          style={{
            color: 'white',
            fontSize: 110,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: '-2px',
            marginTop: 4,
          }}
        >
          D
        </div>
        {/* accent dot */}
        <div
          style={{
            position: 'absolute',
            bottom: 26,
            right: 26,
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: '#6b8cff',
          }}
        />
      </div>
    ),
    { ...size }
  );
}
