/* oxlint-disable react-perf/jsx-no-new-object-as-prop -- Satori renders this once into a PNG; nothing re-renders */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { profile } from 'content-collections';

export const alt = `${profile.name} — ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Static TTF instances: Satori reads neither woff2 nor variable fonts.
const [display, mono] = await Promise.all([
  readFile(join(process.cwd(), 'assets/fonts/BricolageGrotesque-ExtraBold.ttf')),
  readFile(join(process.cwd(), 'assets/fonts/IBMPlexMono-Regular.ttf')),
]);

// Light-theme GV tokens as hex: Satori can't resolve CSS variables or oklch.
const COLORS = {
  bg: '#f9f5ee',
  fg: '#261d17',
  muted: '#65584d',
  brandInk: '#2454b3',
  border: '#d7d0c6',
  titleBlockBg: '#fefcf9',
  grid: 'rgba(38, 29, 23, 0.06)',
} as const;

const TITLE_BLOCK = [
  ['PROJECT', new URL(profile.links.website).hostname],
  ['REV', '4'],
] as const;

const cellStyle = { padding: '8px 14px', border: `1px solid ${COLORS.border}` } as const;

export default function OpengraphImage(): ImageResponse {
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        padding: 40,
        backgroundColor: COLORS.bg,
        backgroundImage: `linear-gradient(${COLORS.grid} 1px, transparent 1px), linear-gradient(90deg, ${COLORS.grid} 1px, transparent 1px)`,
        backgroundSize: '24px 24px',
        color: COLORS.fg,
        fontFamily: 'IBM Plex Mono',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flex: 1,
          padding: '48px 56px',
          border: `1.5px solid ${COLORS.fg}`,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div style={{ display: 'flex', fontSize: 24, color: COLORS.muted }}>
            <span style={{ color: COLORS.brandInk }}>Fig. 0 —</span>&nbsp;{profile.role}
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontFamily: 'Bricolage Grotesque',
              fontWeight: 800,
              fontSize: 132,
              lineHeight: 0.9,
              letterSpacing: '-0.05em',
            }}
          >
            {profile.name.split(' ').map((word) => (
              <span key={word}>{word}</span>
            ))}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignSelf: 'flex-end',
            fontSize: 20,
            backgroundColor: COLORS.titleBlockBg,
            border: `1.5px solid ${COLORS.fg}`,
          }}
        >
          {TITLE_BLOCK.map(([label, value]) => (
            <div
              key={label}
              style={{ display: 'flex' }}
            >
              <span style={{ ...cellStyle, width: 130, color: COLORS.muted }}>{label}</span>
              <span style={{ ...cellStyle, width: 330 }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: 'Bricolage Grotesque', data: display, weight: 800, style: 'normal' },
        { name: 'IBM Plex Mono', data: mono, weight: 400, style: 'normal' },
      ],
    },
  );
}
