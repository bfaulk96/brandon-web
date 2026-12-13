// Coordinates are percentages of the course width, measured from the floor.
export const runner = { x: 13, width: 7.5, height: 10 };
export const jumpSpeed = 64;
const stump = { kind: 'stump', y: 0, width: 5, height: 6.5 };
const lowBat = { kind: 'bat', y: 11, width: 8, height: 6 };
const highBat = { ...lowBat, y: 24 };
const patterns = {
  stump: [stump],
  single: [stump, highBat],
  duck: [lowBat],
  double: [stump, lowBat],
};
type Pattern = keyof typeof patterns;
const intro: Pattern[] = ['stump', 'single', 'duck', 'double'];
const sequence: Pattern[] = ['single', 'duck', 'double', 'stump', 'double', 'single', 'double', 'duck'];

function gate(id: number, x: number, pattern: Pattern) {
  return { id, x, pattern, obstacles: patterns[pattern] };
}

export function newRun() {
  return { phase: 0, y: 0, velocity: 0, jumps: 0, score: 0, over: false, gates: [gate(0, 100, 'stump')] };
}
export type Run = ReturnType<typeof newRun>;

export function jump(run: Run): Run {
  if (run.over || run.jumps === 2) return run;
  return { ...run, velocity: jumpSpeed, jumps: run.jumps + 1 };
}

// Each half-stride starts at foot contact. A second kick swaps the leading leg.
export function landingPhase({ phase, jumps }: Pick<Run, 'phase' | 'jumps'>) {
  const nearFootForward = phase < 0.25 || phase >= 0.75;
  return nearFootForward !== (jumps === 2) ? 0 : 0.5;
}

export function courseSpeed(score: number) {
  return Math.min(78, 49 + score * 1.65);
}

export function advance(run: Run, dt: number, random: number): Run {
  if (run.over || dt <= 0) return run;
  // A single jump peaks at 12.2 units, a second jump at its apex reaches 24.4.
  const gravity = 168;
  const y = Math.max(0, run.y + run.velocity * dt - (gravity * dt * dt) / 2);
  const speed = courseSpeed(run.score);
  const gates = run.gates.map((g) => ({ ...g, x: g.x - speed * dt }));
  const over = gates.some((g) =>
    g.obstacles.some(
      (o) =>
        g.x < runner.x + runner.width - 1 &&
        g.x + o.width > runner.x + 1 &&
        y + runner.height - 0.5 > o.y &&
        y + 0.5 < o.y + o.height,
    ),
  );
  const last = gates[gates.length - 1];
  const id = last.id + 1;
  // Leave enough time to land before a new double jump, even at top speed.
  const spacing = last.pattern === 'double' ? 1.48 : 1.18;
  if (gates.length === 1) {
    const pattern = intro[id] ?? sequence[Math.floor(random * sequence.length)];
    gates.push(gate(id, last.x + speed * spacing, pattern));
  }
  const first = gates[0];
  const score = first.x + lowBat.width < runner.x ? first.id + 1 : run.score;
  if (first.x + lowBat.width < 0) gates.shift();
  // Advance the stride only on the ground. Touch down on the leading foot.
  let phase = run.phase;
  if (y === 0) phase = run.jumps ? landingPhase(run) : (phase + (dt * speed) / 24) % 1;
  return {
    phase,
    y,
    velocity: y > 0 ? run.velocity - gravity * dt : 0,
    jumps: y > 0 ? run.jumps : 0,
    gates,
    score,
    over,
  };
}
