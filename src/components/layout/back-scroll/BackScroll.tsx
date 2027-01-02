'use client';

import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';

export const BackScroll = (): null => {
  // Renders this again on every page change.
  usePathname();

  // On Back, Firefox starts its smooth scroll with the last page's height; measuring applies the new one first.
  useLayoutEffect(() => {
    document.documentElement.getBoundingClientRect();
  });

  return null;
};
