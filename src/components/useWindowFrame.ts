import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useMediaQuery } from './useMediaQuery';

type Frame = { left: number; top: number; width: number; height: number };
export const edges = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as const;
type Action = 'move' | (typeof edges)[number];
type Drag = { start: Frame; bounds: Frame; action: Action; x: number; y: number; id: number };
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

export function fitFrame(frame: Frame, bounds: Frame, action: Action = 'move', dx = 0, dy = 0): Frame {
  const maxRight = bounds.left + bounds.width;
  const maxBottom = bounds.top + bounds.height;
  const width = Math.min(frame.width, bounds.width);
  const height = Math.min(frame.height, bounds.height);
  let left = clamp(frame.left + (action === 'move' ? dx : 0), bounds.left, maxRight - width);
  let top = clamp(frame.top + (action === 'move' ? dy : 0), bounds.top, maxBottom - height);
  if (action === 'move') return { left, top, width, height };

  let right = left + width;
  let bottom = top + height;
  const minW = Math.min(560, width);
  const minH = Math.min(340, height);
  if (action.includes('w')) left = clamp(left + dx, bounds.left, right - minW);
  if (action.includes('e')) right = clamp(right + dx, left + minW, maxRight);
  if (action.includes('n')) top = clamp(top + dy, bounds.top, bottom - minH);
  if (action.includes('s')) bottom = clamp(bottom + dy, top + minH, maxBottom);
  return { left, top, width: right - left, height: bottom - top };
}

export function useWindowFrame(expanded: boolean) {
  const desktop = useMediaQuery('(min-width: 710px) and (min-height: 500px)');
  const enabled = desktop && !expanded;
  const element = useRef<HTMLElement>(null);
  const [frame, setFrame] = useState<Frame>();
  const drag = useRef<Drag | null>(null);

  useEffect(() => {
    if (!desktop) {
      setFrame(undefined);
      return;
    }
    const main = element.current!.parentElement!;
    const observer = new ResizeObserver(() => {
      drag.current = null;
      const bounds = main.getBoundingClientRect();
      setFrame((current) => current && fitFrame(current, bounds));
    });
    observer.observe(main);
    return () => {
      observer.disconnect();
      drag.current = null;
    };
  }, [desktop]);

  function start(event: PointerEvent<HTMLElement>, action: Action = 'move') {
    if (!enabled || event.button !== 0 || !event.isPrimary || event.target !== event.currentTarget) return;
    const node = element.current!;
    drag.current = {
      start: node.getBoundingClientRect(),
      bounds: node.parentElement!.getBoundingClientRect(),
      action,
      x: event.clientX,
      y: event.clientY,
      id: event.pointerId,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLElement>) {
    const state = drag.current;
    if (!enabled || !state || state.id !== event.pointerId) return;
    setFrame(fitFrame(state.start, state.bounds, state.action, event.clientX - state.x, event.clientY - state.y));
  }

  return {
    enabled,
    start,
    reset: () => setFrame(undefined),
    props: {
      ref: element,
      'data-resizable': enabled || undefined,
      style: enabled && frame ? { ...frame, position: 'absolute' as const } : undefined,
      onPointerMove: move,
      onLostPointerCapture: () => {
        drag.current = null;
      },
    },
  };
}
