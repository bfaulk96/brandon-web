import { expect, test } from 'bun:test';
import { suggest } from '../src/terminal/suggest';
import { fitFrame } from '../src/components/useWindowFrame';

test('suggestions handle transposed letters and missing spaces without guessing unrelated commands', () => {
  const choices = ['projects', 'contact', 'git log', 'copy email', 'help'];
  expect(suggest('proejcts', choices)).toBe('projects');
  expect(suggest('gitlog', choices)).toBe('git log');
  expect(suggest('copy emal', choices)).toBe('copy email');
  expect(suggest('he', choices)).toBeUndefined();
  expect(suggest('unknown', choices)).toBeUndefined();
  expect(suggest('x'.repeat(50000), choices)).toBeUndefined();
});

const bounds = { left: 30, top: 70, width: 1100, height: 670 };
const frame = { left: 150, top: 160, width: 810, height: 420 };

test('dragging keeps the title bar and resize handles inside the available desktop', () => {
  expect(fitFrame(frame, bounds, 'move', -600, -300)).toEqual({ ...frame, left: 30, top: 70 });
  expect(fitFrame(frame, bounds, 'move', 900, 900)).toEqual({ ...frame, left: 320, top: 320 });
  expect(fitFrame(frame, { left: 0, top: 10, width: 680, height: 400 })).toEqual({
    left: 0,
    top: 10,
    width: 680,
    height: 400,
  });
});

test('resizing anchors the opposite corner and respects minimum size', () => {
  expect(fitFrame(frame, bounds, 'nw', 400, 400)).toEqual({ left: 400, top: 240, width: 560, height: 340 });
  expect(fitFrame(frame, bounds, 'se', 900, 900)).toEqual({ ...frame, width: 980, height: 580 });
  expect(fitFrame(frame, bounds, 'ne', -600, -300)).toEqual({ left: 150, top: 70, width: 560, height: 510 });
  expect(fitFrame(frame, bounds, 'sw', -600, -300)).toEqual({ left: 30, top: 160, width: 930, height: 340 });
});
