import { IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google';
import localFont from 'next/font/local';
import './font-fallbacks.css';

// Google's file with weight 700 and every optical size: half the bytes, but next/font/google can't ask for it.
const display = localFont({
  src: '../../assets/fonts/BricolageGrotesque-Bold.woff2',
  weight: '700',
  variable: '--font-bricolage',
});
const sans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-sans',
  fallback: ['IBM Plex Sans Local Fallback'],
});
const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-plex-mono',
  // Labels and captions only, never the LCP element: don't compete with it for bandwidth.
  preload: false,
});

export const fontVariables = `${display.variable} ${sans.variable} ${mono.variable}`;
