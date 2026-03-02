import { ImageResponse } from 'next/og';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 9,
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
            fontSize: 20,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: '-0.5px',
            marginTop: 1,
          }}
        >
          D
        </div>
        {/* small accent dot bottom-right */}
        <div
          style={{
            position: 'absolute',
            bottom: 5,
            right: 5,
            width: 5,
            height: 5,
            borderRadius: '50%',
            background: '#6b8cff',
          }}
        />
      </div>
    ),
    { ...size }
  );
}
