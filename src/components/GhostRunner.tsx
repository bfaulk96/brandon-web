import { jumpSpeed, landingPhase, type Run } from '../game/ghostRun';

// Ankle x, ankle y and shoe angle for a full stride in the 120 × 160 viewBox.
// The foot plants, pushes off, folds back, then swings through to the next step.
type Foot = [ankleX: number, ankleY: number, angle: number];
const stride: Foot[] = [
  [94, 150, 0],
  [63, 150, 0],
  [33, 143, 29],
  [16, 130, 64],
  [12, 119, 84],
  [17, 116, 91],
  [33, 116, 76],
  [60, 125, 40],
  [90, 124, 2],
  [107, 133, -13],
];
const ink = '#282c38';

function mix(a: Foot, b: Foot, t: number): Foot {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function groundFoot(phase: number) {
  const frame = (phase % 1) * stride.length;
  const i = Math.floor(frame);
  return mix(stride[i], stride[(i + 1) % stride.length], frame - i);
}

// Two equal-length bones. Solve the knee forward of the hip-to-ankle line
// so the knee flexes as the body passes over a planted foot.
function Leg({ foot: [x, y, angle], hipY, near }: { foot: Foot; hipY: number; near: boolean }) {
  const dx = x - 63,
    dy = y - hipY;
  const bend = Math.sqrt(Math.max(0, 33 ** 2 / (dx * dx + dy * dy) - 0.25));
  const kneeX = 63 + dx / 2 + dy * bend,
    kneeY = hipY + dy / 2 - dx * bend;
  const path = `M63 ${hipY} L${kneeX} ${kneeY} L${x} ${y}`;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d={path} stroke={ink} strokeWidth="17" fill="none" />
      <path d={path} stroke={near ? '#9dbbc7' : '#7694a5'} strokeWidth="12" fill="none" />
      <g transform={`translate(${x} ${y}) rotate(${angle})`}>
        <path
          d="M-7 -2 L5 -2 Q16 1 16 6 Q16 9 11 9 H-5 Q-8 9 -7 -2Z"
          fill={near ? '#efeeee' : '#c7c7c9'}
          stroke={ink}
          strokeWidth="2.5"
        />
        <path d="M-5 6H13" stroke="#9da1a9" strokeWidth="2" />
      </g>
    </g>
  );
}

function Arm({ swing, near }: { swing: number; near: boolean }) {
  const angle = -34 + (near ? 1 : -1) * swing * 49;
  const x = near ? 53 : 93;
  const color = near ? '#efefef' : '#dddfe4';
  return (
    <g
      transform={`translate(${x} 53) rotate(${angle})`}
      fill={color}
      stroke={ink}
      strokeWidth="2.6"
      strokeLinejoin="round">
      <path d="M-2 -4 Q-24 5 -19 15 L-4 31 L3 25 L-10 11 Q-8 9 3 4" />
      <path d="M-5 29L0 34Q3 37 4 33Q9 36 8 31Q13 31 9 27Q12 22 3 25L1 23" />
    </g>
  );
}

// Redrawn from the supplied Ghostrunners artwork with separate, articulated limbs.
export function GhostRunner({
  run,
  phase = run?.phase ?? 0,
}: {
  run: Pick<Run, 'phase' | 'jumps' | 'y' | 'velocity'> | null;
  phase?: number;
}) {
  let front = groundFoot(phase);
  let rear = groundFoot(phase + 0.5);
  let swing = Math.cos(2 * Math.PI * phase);
  let bob = 4 * Math.sin(4 * Math.PI * phase);
  if (run && run.jumps > 0) {
    const push = Math.min(1, (jumpSpeed - run.velocity) / 24);
    const tuck = Math.min(1, run.y / 12) * (1 + Math.min(0, run.velocity) / 200);
    const lead = mix(stride[0], [96, 117, -14], tuck);
    const trail = mix(stride[5], [28, 122, 75], tuck);
    const nearLeads = landingPhase(run) === 0;
    const direction = nearLeads ? 1 : -1;
    if (run.jumps === 2) {
      // Start the second kick in the previous midair pose.
      front = nearLeads ? trail : lead;
      rear = nearLeads ? lead : trail;
      swing = -direction;
      bob = 0;
    }
    front = mix(front, nearLeads ? lead : trail, push);
    rear = mix(rear, nearLeads ? trail : lead, push);
    swing += (direction - swing) * push;
    bob *= 1 - push;
  }
  return (
    <svg className="ghost-runner" viewBox="0 0 120 160" aria-hidden="true">
      <Leg foot={rear} hipY={95 + bob} near={false} />
      <Leg foot={front} hipY={95 + bob} near />
      <g transform={`translate(0 ${bob})`}>
        <Arm swing={swing} near={false} />
        <path
          d="M15 106 C37 75 47 23 58 13 Q66 4 84 5 C103 6 107 16 106 43 L101 100 Q99 123 83 108 C70 114 54 122 49 105 Q4 122 15 106Z"
          fill="#efefef"
          stroke={ink}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M15 107Q28 86 36 65Q21 109 24 109L46 105Q11 118 15 107M49 103Q55 117 73 111Q51 122 49 103M83 106Q96 114 100 97Q98 119 83 106"
          fill="#ceced1"
        />
        <path d="M57 14 Q78 13 103 17 L105 23 Q76 20 53 20Z" fill="#cb7014" />
        <g fill={ink}>
          <ellipse cx="78" cy="34" rx="4.6" ry="6.1" transform="rotate(12 78 34)" />
          <ellipse cx="93" cy="34" rx="4.6" ry="6.1" transform="rotate(12 93 34)" />
        </g>
        <Arm swing={swing} near />
      </g>
    </svg>
  );
}
