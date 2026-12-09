import { useCallback, useRef } from 'react';

/**
 * Guard against opening multiple external windows from rapid clicks.
 *
 * Browsers open `target="_blank"` links asynchronously, so a slow new-tab
 * spawn lets a user fire several clicks that each open a separate window.
 * Opening via window.open() inside the click handler is synchronous and a
 * short cooldown blocks any further clicks during that window.
 *
 * Returns a click handler that calls preventDefault() and opens the URL
 * once; further clicks during the cooldown are ignored.
 *
 * @param {string} url  External URL to open.
 * @param {number} cooldownMs  How long to block repeat clicks (default 1500ms).
 */
export function useExternalLinkOpen(url, cooldownMs = 1500) {
  const cooldownRef = useRef(false);

  return useCallback(
    (event) => {
      if (cooldownRef.current) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      cooldownRef.current = true;
      // Open synchronously; allow the popup to spawn within the user gesture.
      window.open(url, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => {
        cooldownRef.current = false;
      }, cooldownMs);
    },
    [url, cooldownMs]
  );
}
