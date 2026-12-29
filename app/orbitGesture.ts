// Some engines ignore touch-action on SVG descendants. Keep a one-finger
// drag on the narrow track while allowing swipes through its centre.
export function reserveOrbit(ring: SVGGeometryElement | null) {
  if (!ring) return;
  function start(event: TouchEvent) {
    if (event.touches.length === 1 && event.cancelable) event.preventDefault();
  }
  ring.addEventListener('touchstart', start, { passive: false });
  return () => ring.removeEventListener('touchstart', start);
}
