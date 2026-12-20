import type { PieceColor, PieceType } from "../data/position";

/**
 * 2D chess pieces drawn as SVG. Each piece is a "turned" silhouette (a profile mirrored
 * around its centre line) with a gradient across it so it reads as rounded wood.
 * Drawing area: 100 x 100 per square, base line at y = 93.
 */

type Pt = [number, number]; // [radius, height], in "piece units"

const SX = 62; // horizontal scale
const SY = 40; // vertical scale
const CX = 50;
const BASE = 93;

const px = (r: number) => CX + r * SX;
const py = (h: number) => BASE - h * SY;

/** Points along a circle in (radius, height) space, for beads and ball heads. */
const arc = (cx: number, cy: number, r: number, from: number, to: number, step = 14): Pt[] => {
  const pts: Pt[] = [];
  for (let a = from; a < to; a += step) {
    const rad = (a * Math.PI) / 180;
    pts.push([Math.max(0.001, cx + r * Math.cos(rad)), cy + r * Math.sin(rad)]);
  }
  const rad = (to * Math.PI) / 180;
  pts.push([Math.max(0.001, cx + r * Math.cos(rad)), cy + r * Math.sin(rad)]);
  return pts;
};

const FOOT: Pt[] = [
  [0.001, 0],
  [0.38, 0],
  [0.4, 0.015],
  [0.405, 0.04],
  [0.395, 0.065],
  [0.36, 0.08],
  [0.33, 0.095],
  [0.31, 0.125],
  [0.33, 0.14],
  [0.345, 0.165],
  [0.33, 0.19],
  [0.29, 0.205],
  [0.25, 0.23],
];

const PROFILES: Record<PieceType, Pt[]> = {
  P: [
    ...FOOT,
    [0.2, 0.3],
    [0.15, 0.4],
    [0.12, 0.5],
    [0.11, 0.56],
    [0.16, 0.575],
    [0.2, 0.595],
    [0.2, 0.625],
    [0.16, 0.64],
    ...arc(0, 0.78, 0.17, -50, 90),
  ],
  R: [
    ...FOOT,
    [0.24, 0.3],
    [0.2, 0.5],
    [0.18, 0.75],
    [0.19, 0.85],
    [0.27, 0.9],
    [0.3, 0.935],
    [0.3, 1.0],
    [0.001, 1.0],
  ],
  B: [
    ...FOOT,
    [0.24, 0.3],
    [0.18, 0.5],
    [0.13, 0.72],
    [0.12, 0.84],
    [0.2, 0.86],
    [0.22, 0.9],
    [0.2, 0.94],
    [0.13, 0.97],
    [0.12, 1.02],
    [0.18, 1.07],
    [0.22, 1.14],
    [0.225, 1.22],
    [0.2, 1.3],
    [0.15, 1.38],
    [0.09, 1.44],
    [0.04, 1.48],
    [0.001, 1.49],
  ],
  Q: [
    ...FOOT,
    [0.27, 0.3],
    [0.2, 0.5],
    [0.15, 0.8],
    [0.13, 1.0],
    [0.16, 1.04],
    [0.25, 1.07],
    [0.27, 1.1],
    [0.25, 1.13],
    [0.17, 1.16],
    [0.14, 1.2],
    [0.18, 1.27],
    [0.25, 1.35],
    [0.3, 1.43],
    [0.3, 1.47],
    [0.26, 1.5],
    [0.001, 1.5],
  ],
  K: [
    ...FOOT,
    [0.28, 0.3],
    [0.21, 0.55],
    [0.16, 0.9],
    [0.14, 1.1],
    [0.17, 1.15],
    [0.27, 1.18],
    [0.29, 1.22],
    [0.27, 1.25],
    [0.18, 1.28],
    [0.16, 1.34],
    [0.22, 1.42],
    [0.3, 1.52],
    [0.31, 1.58],
    [0.28, 1.62],
    [0.001, 1.62],
  ],
  N: [...FOOT, [0.26, 0.3], [0.23, 0.45], [0.27, 0.54], [0.29, 0.6], [0.001, 0.6]],
};

/** Mirror a profile around the centre line to get a closed outline. */
function turned(profile: Pt[]) {
  const right = profile.map(([r, h]) => `${px(r).toFixed(1)} ${py(h).toFixed(1)}`);
  const left = [...profile].reverse().map(([r, h]) => `${px(-r).toFixed(1)} ${py(h).toFixed(1)}`);
  return `M${[...right, ...left].join("L")}Z`;
}

const BODIES: Record<PieceType, string> = {
  P: turned(PROFILES.P),
  R: turned(PROFILES.R),
  B: turned(PROFILES.B),
  Q: turned(PROFILES.Q),
  K: turned(PROFILES.K),
  N: turned(PROFILES.N),
};

// Knight head: a side silhouette sitting on the body, facing right.
const KX = 56;
const KY = 38;
const KBASE = py(0.58);
const kp = (x: number, y: number) => `${(CX + x * KX).toFixed(1)} ${(KBASE - y * KY).toFixed(1)}`;
const KNIGHT_HEAD =
  `M${kp(-0.26, 0)}` +
  `C${kp(-0.28, 0.25)} ${kp(-0.22, 0.55)} ${kp(-0.12, 0.8)}` +
  `L${kp(-0.1, 0.95)}L${kp(-0.02, 0.86)}L${kp(0.03, 0.97)}L${kp(0.08, 0.84)}` +
  `C${kp(0.2, 0.8)} ${kp(0.38, 0.7)} ${kp(0.52, 0.56)}` +
  `C${kp(0.56, 0.52)} ${kp(0.55, 0.45)} ${kp(0.5, 0.43)}` +
  `C${kp(0.42, 0.43)} ${kp(0.32, 0.5)} ${kp(0.24, 0.5)}` +
  `C${kp(0.26, 0.35)} ${kp(0.34, 0.2)} ${kp(0.28, 0)}Z`;
const KNIGHT_MANE = [
  `M${kp(-0.17, 0.3)}Q${kp(-0.21, 0.5)} ${kp(-0.11, 0.74)}`,
  `M${kp(-0.1, 0.25)}Q${kp(-0.14, 0.45)} ${kp(-0.05, 0.7)}`,
];

/**
 * Shared gradients. Render this once on the page; every piece refers to it by id.
 * The gradient runs left to right so each piece is lit from the upper left.
 */
export function PieceDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false">
      <defs>
        <linearGradient id="grad-white" gradientUnits="userSpaceOnUse" x1="24" y1="0" x2="76" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.35" stopColor="#e9ecf0" />
          <stop offset="0.72" stopColor="#bcc3cc" />
          <stop offset="1" stopColor="#848c97" />
        </linearGradient>
        <linearGradient id="grad-black" gradientUnits="userSpaceOnUse" x1="24" y1="0" x2="76" y2="0">
          <stop offset="0" stopColor="#4a505a" />
          <stop offset="0.3" stopColor="#242830" />
          <stop offset="0.72" stopColor="#101216" />
          <stop offset="1" stopColor="#050607" />
        </linearGradient>
        <radialGradient id="piece-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

type PieceArtProps = { type: PieceType; color: PieceColor };

export default function PieceArt({ type, color }: PieceArtProps) {
  const white = color === "white";
  const shape = {
    fill: white ? "url(#grad-white)" : "url(#grad-black)",
    stroke: white ? "#5b6470" : "rgba(255,255,255,0.3)",
    strokeWidth: 1,
    strokeLinejoin: "round" as const,
  };
  const ink = white ? "#4b5360" : "rgba(255,255,255,0.4)";

  return (
    <svg className="piece-art" viewBox="0 0 100 100" aria-hidden focusable="false">
      <ellipse cx={CX} cy={BASE + 1} rx={31} ry={5} fill="url(#piece-shadow)" />

      <g transform={type === "N" && !white ? "translate(100 0) scale(-1 1)" : undefined}>
        <path d={BODIES[type]} {...shape} />

        {type === "R" &&
          [-0.3, -0.09, 0.12].map((x) => (
            <rect
              key={x}
              x={px(x)}
              y={py(1.13)}
              width={0.18 * SX}
              height={0.13 * SY + 0.6}
              rx={0.8}
              {...shape}
            />
          ))}

        {type === "B" && (
          <>
            <circle cx={CX} cy={py(1.54)} r={0.065 * SX} {...shape} />
            <path
              d={`M${px(-0.13)} ${py(1.22)}L${px(0.1)} ${py(1.38)}`}
              stroke={ink}
              strokeWidth={1.6}
              strokeLinecap="round"
              fill="none"
            />
          </>
        )}

        {type === "Q" && (
          <>
            {[-0.26, -0.13, 0, 0.13, 0.26].map((x) => (
              <circle key={x} cx={px(x)} cy={py(1.53)} r={0.055 * SX} {...shape} />
            ))}
            <circle cx={CX} cy={py(1.6)} r={0.09 * SX} {...shape} />
          </>
        )}

        {type === "K" && (
          <>
            <rect x={px(-0.04)} y={py(1.99)} width={0.08 * SX} height={0.4 * SY} rx={0.8} {...shape} />
            <rect x={px(-0.13)} y={py(1.91)} width={0.26 * SX} height={0.08 * SY} rx={0.8} {...shape} />
          </>
        )}

        {type === "N" && (
          <>
            <path d={KNIGHT_HEAD} {...shape} />
            {KNIGHT_MANE.map((d) => (
              <path key={d} d={d} stroke={ink} strokeWidth={1} fill="none" strokeLinecap="round" opacity={0.7} />
            ))}
            <circle cx={CX + 0.2 * KX} cy={KBASE - 0.68 * KY} r={1.5} fill={white ? "#1c2027" : "#e9ecef"} />
          </>
        )}
      </g>
    </svg>
  );
}