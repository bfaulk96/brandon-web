import { expect, test } from 'bun:test';
import { advance, courseSpeed, jump, newRun, runner, type Run } from '../src/game/ghostRun';

test('the stride pauses on takeoff and a double jump changes the landing foot', () => {
  for (const phase of [0.12, 0.62]) {
    const airborne = advance(jump({ ...newRun(), phase }), 0.35, 0);
    expect(airborne.phase).toBe(phase);
    const single = advance(airborne, 0.45, 0);
    const double = advance(jump(airborne), 0.95, 0);
    expect(single.phase).toBe(phase < 0.5 ? 0 : 0.5);
    expect(Math.abs(double.phase - single.phase)).toBe(0.5);
    expect(advance(double, 1 / 60, 0).phase).toBeGreaterThan(double.phase);
  }
});

test('a second jump adds height, a third is ignored, and landing resets the count', () => {
  let run = jump(newRun());
  for (let i = 0; i < 22; i++) run = advance(run, 1 / 60, 0);
  expect(run.y).toBeCloseTo(12, 0);
  run = jump(run);
  expect(jump(run)).toBe(run);
  for (let i = 0; i < 22; i++) run = advance(run, 1 / 60, 0);
  expect(run.y).toBeGreaterThan(24);
  for (let i = 0; i < 35; i++) run = advance(run, 1 / 60, 0);
  expect(run.jumps).toBe(0);
  expect(jump(run).jumps).toBe(1);
});

type Move = 'single' | 'double' | 'duck';
function simulate(override: Partial<Record<number, Move>>, fps = 60, target = 4) {
  let run: Run = newRun();
  let started = -1;
  let secondAt = -1;
  for (let frame = 0; frame < fps * target * 3 && run.score < target && !run.over; frame++) {
    const gate = run.gates.find((g) => g.id === run.score);
    if (!gate) throw new Error('No next obstacle');
    const action = override[gate.id] ?? (gate.pattern === 'stump' ? 'single' : gate.pattern);
    const speed = courseSpeed(run.score);
    const seconds = (gate.x + 3 - runner.x - runner.width / 2) / speed;
    if (gate.id !== started && seconds <= (action === 'double' ? 0.73 : 0.38)) {
      started = gate.id;
      if (action !== 'duck') run = jump(run);
      if (action === 'double') secondAt = frame + Math.round(fps * 0.35);
    }
    if (frame === secondAt) run = jump(run);
    run = advance(run, 1 / fps, (frame % 101) / 101);
  }
  return run;
}

test('the high bat catches a double jump and the low bat catches a single jump', () => {
  expect(simulate({ 1: 'double' })).toMatchObject({ score: 1, over: true });
  expect(simulate({ 2: 'single' })).toMatchObject({ score: 2, over: true });
  expect(simulate({ 3: 'single' })).toMatchObject({ score: 3, over: true });
  expect(simulate({ 3: 'duck' })).toMatchObject({ score: 3, over: true });
});

for (const fps of [30, 60, 120]) {
  test(`mixed obstacles remain clearable through top speed at ${fps} fps`, () => {
    expect(simulate({}, fps, 100)).toMatchObject({ score: 100, over: false });
  });
}
