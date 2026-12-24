const SEEN_RATIO = 0.5;

// Ref callback: holds off-screen children at data-seen="false" until each is half visible.
export const trackSeen = (list: HTMLElement | null): (() => void) | undefined => {
  if (!list) return undefined;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, intersectionRatio }) => {
        const isWaiting = target.getAttribute('data-seen') === 'false';

        if (!isWaiting && intersectionRatio === 0) {
          target.setAttribute('data-seen', 'false');
          return;
        }

        if (isWaiting && intersectionRatio < SEEN_RATIO) return;

        // A stat already on screen gets no attribute: CSS measured it on first paint.
        if (isWaiting) target.setAttribute('data-seen', 'true');

        observer.unobserve(target);
      });
    },
    { threshold: SEEN_RATIO },
  );
  [...list.children].forEach((child) => observer.observe(child));
  return () => observer.disconnect();
};
