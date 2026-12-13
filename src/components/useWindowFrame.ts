import { useEffect, useRef, useState, type PointerEvent } from 'react';

type Frame = { left: number; top: number; width: number; height: number };
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

export function fitFrame(frame: Frame, bounds: Frame, edge = '', dx = 0, dy = 0): Frame {
  const right = bounds.left + bounds.width;
  const bottom = bounds.top + bounds.height;
  const width = Math.min(frame.width, bounds.width);
  const height = Math.min(frame.height, bounds.height);
  let left = clamp(frame.left + (edge ? 0 : dx), bounds.left, right - width);
  let top = clamp(frame.top + (edge ? 0 : dy), bounds.top, bottom - height);
  let x = left + width;
  let y = top + height;
  const minW = Math.min(560, width);
  const minH = Math.min(340, height);
  if (edge.includes('w')) left = clamp(left + dx, bounds.left, x - minW);
  if (edge.includes('e')) x = clamp(x + dx, left + minW, right);
  if (edge.includes('n')) top = clamp(top + dy, bounds.top, y - minH);
  if (edge.includes('s')) y = clamp(y + dy, top + minH, bottom);
  return { left, top, width: x - left, height: y - top };
}

export const edges = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];

export function useWindowFrame(expanded: boolean) {
  const element = useRef<HTMLElement>(null);
  const [frame, setFrame] = useState<Frame>();
  const drag = useRef<{ start: Frame; bounds: Frame; edge: string; x: number; y: number; id: number } | null>(null);

  useEffect(() => {
    const main = element.current!.parentElement!;
    const observer = new ResizeObserver(() => {
      drag.current = null;
      const bounds = main.getBoundingClientRect();
      setFrame((current) =>
        current && bounds.width >= 660 && bounds.height >= 380 ? fitFrame(current, bounds) : undefined,
      );
    });
    observer.observe(main);
    return () => observer.disconnect();
  }, []);

  function start(event: PointerEvent<HTMLElement>, edge = '') {
    if (expanded || event.button !== 0 || !event.isPrimary || event.target !== event.currentTarget) return;
    const node = element.current!;
    const bounds = node.parentElement!.getBoundingClientRect();
    if (bounds.width < 660 || bounds.height < 380) return;
    drag.current = {
      start: node.getBoundingClientRect(),
      bounds,
      edge,
      x: event.clientX,
      y: event.clientY,
      id: event.pointerId,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLElement>) {
    const state = drag.current;
    if (!state || state.id !== event.pointerId) return;
    setFrame(fitFrame(state.start, state.bounds, state.edge, event.clientX - state.x, event.clientY - state.y));
  }

  return {
    start,
    reset: () => setFrame(undefined),
    props: {
      ref: element,
      style: expanded || !frame ? undefined : { ...frame, position: 'absolute' as const },
      onPointerMove: move,
      onLostPointerCapture: () => {
        drag.current = null;
      },
    },
  };
}
