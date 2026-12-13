import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GhostRunner } from './GhostRunner';
import { advance, jump, newRun, runner, type Run } from '../game/ghostRun';

function hasShortcutModifier(event: Pick<KeyboardEvent, 'altKey' | 'ctrlKey' | 'metaKey'>) {
  return event.altKey || event.ctrlKey || event.metaKey;
}

function Bat() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 18" shapeRendering="crispEdges">
      <path fill="#ff9778" d="M0 1h4v2h3v2h1V0h2v3h4V0h2v5h1V3h3V1h4v12h-4v-2h-2v3h-3v2h-2v2h-2v-2H9v-2H6v-3H4v2H0z" />
      <path fill="#251633" d="M1 2h2v2h3v2h3V3h1v1h4V3h1v3h3V4h3V2h2v9h-2v-1h-4v3h-3v2h-4v-2H7v-3H3v1H1z" />
      <path fill="#ff5537" d="M2 5h2v1h2v2H4V7H2zM22 5h-2v1h-2v2h2V7h2z" />
      <path fill="#fff092" d="M8 8h3v2H8zm5 0h3v2h-3z" />
      <path fill="#fff" d="M10 12h1v2h-1zm3 0h1v2h-1z" />
    </svg>
  );
}

export function GhostRun({ best, onRecord }: { best: number; onRecord: (score: number) => void }) {
  const [run, setRun] = useState<Run | null>(null);
  const [previousBest, setPreviousBest] = useState(best);
  const score = run?.score ?? 0;
  const newRecord = score > previousBest;
  useEffect(() => {
    if (score > best) onRecord(score);
  }, [best, score, onRecord]);
  const running = run !== null && !run.over;

  useEffect(() => {
    if (!running) return;
    let frame: number;
    let previous = performance.now();
    function step(now: number) {
      const dt = Math.max(0, Math.min(0.04, (now - previous) / 1000));
      previous = now;
      const random = Math.random();
      setRun((current) => current && advance(current, dt, random));
      frame = requestAnimationFrame(step);
    }
    function onJump(event: KeyboardEvent) {
      if (event.defaultPrevented || hasShortcutModifier(event)) return;
      if (event.key !== 'ArrowUp' && event.key !== ' ') return;
      // Keep native Space activation on other controls, including Close.
      if (event.key === ' ' && event.target instanceof Element && event.target.closest('button,a')) return;
      event.preventDefault();
      if (!event.repeat) setRun((current) => current && jump(current));
    }
    frame = requestAnimationFrame(step);
    window.addEventListener('keydown', onJump);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onJump);
    };
  }, [running]);

  // Allow a late jump to land without dismissing the game-over menu.
  const replayAfter = useRef(0);
  useLayoutEffect(() => {
    if (run?.over) replayAfter.current = performance.now() + 450;
  }, [run?.over]);

  function play() {
    if (performance.now() < replayAfter.current) return;
    if (!running) {
      setPreviousBest(best);
      setRun(newRun());
    } else setRun((current) => current && jump(current));
  }

  return (
    <>
      <p>Tap or press Space to jump. Jump again in midair to go higher. Clear the stumps and avoid the bats.</p>
      <div className="run-stats">
        <span>
          Score {score} ·{' '}
          <span className={newRecord ? 'record' : undefined}>
            {newRecord ? 'New best' : 'Best'} {Math.max(best, score)}
          </span>
        </span>
        <span>Jumps {2 - (run?.jumps ?? 0)}/2</span>
      </div>
      <div className="trail">
        <span
          className="runner"
          style={{
            left: runner.x + '%',
            width: runner.width + '%',
            height: runner.height + 'cqw',
            bottom: (run?.y ?? 0) + 'cqw',
          }}>
          <GhostRunner run={run} />
        </span>
        {run?.gates.map((g) =>
          g.obstacles.map((o) => (
            <span
              key={g.id + '-' + o.kind}
              className={o.kind}
              style={{ left: g.x + '%', bottom: o.y + 'cqw', height: o.height + 'cqw', width: o.width + '%' }}>
              {o.kind === 'bat' && <Bat />}
            </span>
          )),
        )}
        <div className={run?.over ? 'run-menu' : 'run-control'}>
          {run?.over && <h3>Game over</h3>}
          <button
            type="button"
            data-initial-focus
            aria-label={running ? 'Jump' : undefined}
            onClick={(event) => {
              if (!hasShortcutModifier(event)) play();
            }}
            onKeyDown={(event) => {
              if (event.defaultPrevented || hasShortcutModifier(event)) return;
              if (event.key === ' ' || event.key === 'ArrowUp' || event.key === 'Enter') {
                event.preventDefault();
                if (!event.repeat) play();
              }
            }}>
            {run?.over && <RotateCcw size={18} aria-hidden="true" />}
            {!running && <span>{run ? 'Run again' : 'Start run'}</span>}
          </button>
          {run?.over && (
            <a
              href="https://podcasts.apple.com/us/podcast/ghostrunners/id1463229926"
              target="_blank"
              rel="noopener noreferrer">
              <span>
                Check out the Ghostrunners podcast <ArrowUpRight size={15} aria-hidden="true" />
              </span>
              <small>(not my podcast, not about ghosts)</small>
            </a>
          )}
        </div>
      </div>
    </>
  );
}
