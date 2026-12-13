import { useEffect, useState } from 'react';
import { jumpSpeed } from '../game/ghostRun';
import { useMediaQuery } from './useMediaQuery';
import { GhostRunner } from './GhostRunner';

export const runnerThreshold = 5;

// Cross the wallpaper once, or jog in the tab bar when the ridge is hidden.
export function DesktopRunner({ onHill, cat }: { onHill: boolean; cat: boolean }) {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [distance, setDistance] = useState(0);
  const finish = onHill ? window.innerWidth + 48 : 480;
  useEffect(() => {
    if (reduced) return;
    const start = performance.now();
    let frame: number;
    function tick(now: number) {
      const x = Math.max(0, (now - start) * 0.12);
      setDistance(x);
      if (x < finish) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [finish, reduced]);
  if (!reduced && distance >= finish) return null;

  const phase = (distance / 104) % 1;
  const x = (distance - 24) / window.innerWidth;
  // The sleeping cat is centered at 6.5vw. Clear its ears, then land by the edge of the window.
  const t = (x - 0.065) / 0.085;
  const lift = onHill && !reduced && cat ? Math.max(0, 1 - t * t) : 0;
  const ridge = x < 0.5 ? 58.4 + 40 * (x - 0.065) ** 2 : 67 - 53 * x ** 6;
  const style =
    onHill && !reduced
      ? {
          left: distance - 42,
          top: 'calc(' + ridge + '% - ' + lift * Math.min(128, window.innerWidth * 0.08) + 'px)',
        }
      : undefined;
  const jump = lift ? { phase, jumps: 1, y: lift * 12, velocity: -jumpSpeed * t } : null;
  return (
    <div className="desktop-runner" style={style} aria-hidden="true">
      <GhostRunner phase={phase} run={jump} />
    </div>
  );
}
