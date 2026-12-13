import { useEffect, useEffectEvent, useState } from 'react';
import { createPortal } from 'react-dom';
import { jumpSpeed } from '../game/ghostRun';
import { useMediaQuery } from './useMediaQuery';
import { GhostRunner } from './GhostRunner';

export const runnerThreshold = 5;

// Cross the wallpaper once, or jog in the tab bar when the ridge is hidden.
export function DesktopRunner({
  onHill,
  cat,
  tabBar,
}: {
  onHill: boolean;
  cat: boolean;
  tabBar: HTMLDivElement | null;
}) {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [distance, setDistance] = useState<number | null>(0);
  const finished = distance === null;
  // Read the current finish line without resetting the clock when the layout changes.
  const finishLine = useEffectEvent(() => (onHill ? window.innerWidth + 48 : 480));
  useEffect(() => {
    if (reduced || finished) return;
    const start = performance.now();
    let frame: number;
    function tick(now: number) {
      const pixels = Math.max(0, (now - start) * 0.12);
      if (pixels >= finishLine()) {
        setDistance(null);
        return;
      }
      setDistance(pixels);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [finished, reduced]);
  if (finished) return null;

  const phase = (distance / 104) % 1;
  const viewportFraction = (distance - 24) / window.innerWidth;
  // The sleeping cat is centered at 6.5vw. Clear its ears, then land by the edge of the window.
  const t = (viewportFraction - 0.065) / 0.085;
  const lift = onHill && !reduced && cat ? Math.max(0, 1 - t * t) : 0;
  const ridge = viewportFraction < 0.5 ? 58.4 + 40 * (viewportFraction - 0.065) ** 2 : 67 - 53 * viewportFraction ** 6;
  const style =
    onHill && !reduced
      ? {
          left: distance - 42,
          top: 'calc(' + ridge + '% - ' + lift * Math.min(128, window.innerWidth * 0.08) + 'px)',
        }
      : undefined;
  const jump = lift ? { phase, jumps: 1, y: lift * 12, velocity: -jumpSpeed * t } : null;
  const sprite = (
    <div className="desktop-runner" style={style} aria-hidden="true">
      <GhostRunner phase={phase} run={jump} />
    </div>
  );
  // Only move the artwork. The same run survives switching between the hill and the tab bar.
  return onHill ? sprite : tabBar && createPortal(sprite, tabBar);
}
