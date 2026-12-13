import { useEffect, useRef, useState } from 'react';
import { Ghost } from './PixelArt';

// The course is 100 units wide. Both sprites use the same scale at every viewport size.
export function GhostRun() {
  const player = useRef<HTMLSpanElement>(null);
  const stump = useRef<HTMLSpanElement>(null);
  const jump = useRef(false);
  const [state, setState] = useState<'ready' | 'running' | 'over'>('ready');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);

  useEffect(() => {
    if (state !== 'running') return;
    let frame: number;
    let previous = performance.now();
    let y = 0,
      speed = 0,
      x = 100,
      passed = 0;
    function step(now: number) {
      const dt = Math.min(0.04, (now - previous) / 1000);
      previous = now;
      if (jump.current && y === 0) speed = 67;
      jump.current = false;
      speed -= dt * 156;
      y = Math.max(0, y + dt * speed);
      x -= dt * Math.min(82, 45 + passed * 2);
      if (x < -5) {
        setScore(++passed);
        x = 90 + Math.random() * 15;
      }
      player.current!.style.bottom = y + 'cqw';
      stump.current!.style.left = x + '%';
      if (x < 19 && x > 10 && y < 5) {
        setBest((last) => Math.max(last, passed));
        setState('over');
        return;
      }
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [state]);

  function play() {
    if (state === 'running') jump.current = true;
    else {
      setScore(0);
      setState('running');
    }
  }

  return (
    <>
      <p>Tap the trail or press Space to jump over the stumps.</p>
      <button
        className="trail"
        type="button"
        data-initial-focus
        onClick={play}
        onKeyDown={(event) => {
          if (event.key === ' ') {
            event.preventDefault();
            if (!event.repeat) play();
          }
        }}>
        <span className="score">
          Score {score} · Best {best}
        </span>
        {state !== 'running' && <strong>{state === 'ready' ? 'Start run' : 'Run again'}</strong>}
        <span ref={player} className="runner">
          <Ghost />
        </span>
        <span ref={stump} className="stump" />
      </button>
    </>
  );
}
