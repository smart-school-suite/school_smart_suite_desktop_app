import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

// Returns a number that glides to `target` over `duration` ms, starting from
// whatever it currently shows (so a new target mid-animation never jumps).
// The first render starts at `from` when given, which animates a chart
// filling up on mount. `enabled: false` (and reduced motion) follows the
// target immediately, e.g. while the user drags a value.
export function useAnimatedNumber(target, { duration = 900, enabled = true, from, easing = easeOutCubic } = {}) {
  const reduced = usePrefersReducedMotion();
  const animate = enabled && !reduced && duration > 0;
  const [display, setDisplay] = useState(() => (animate && from !== undefined ? from : target));
  const displayRef = useRef(display);
  displayRef.current = display;

  useEffect(() => {
    if (!animate || !Number.isFinite(target)) {
      setDisplay(target);
      return undefined;
    }
    const start = displayRef.current;
    if (start === target) return undefined;
    let frame;
    let startedAt;
    const step = (now) => {
      startedAt ??= now;
      const t = Math.min(1, (now - startedAt) / duration);
      setDisplay(start + (target - start) * easing(t));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, animate, duration, easing]);

  return display;
}
