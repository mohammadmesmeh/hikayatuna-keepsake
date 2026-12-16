import { ImageResponse } from 'next/og';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background:
            'radial-gradient(circle at 50% 45%, #5C242B 0%, #2B1A14 55%, #1E1410 100%)',
          color: '#F5EBDC',
          padding: '48px',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: '28px',
            border: '1px solid rgba(180, 150, 100, 0.45)',
            borderRadius: '20px',
            display: 'flex',
          }}
        />
        <div
          style={{
            width: '72px',
            height: '72px',
            borderRadius: '9999px',
            background: 'linear-gradient(135deg, #8E303B, #5C242B)',
            border: '2px solid rgba(212, 175, 112, 0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '32px',
            color: '#D4AF70',
            marginBottom: '26px',
          }}
        >
          ♥
        </div>
        <div
          style={{
            fontSize: '20px',
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: '#D4AF70',
            marginBottom: '18px',
          }}
        >
          HIKAYATUNA · PRIVATE KEEPSAKE
        </div>
        <div
          style={{
            fontSize: '60px',
            fontWeight: 700,
            color: '#F5EBDC',
            textAlign: 'center',
            marginBottom: '14px',
          }}
        >
          Our Story
        </div>
        <div
          style={{
            fontSize: '24px',
            color: 'rgba(245, 235, 220, 0.78)',
            textAlign: 'center',
          }}
        >
          A private collection of memories &amp; letters
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
