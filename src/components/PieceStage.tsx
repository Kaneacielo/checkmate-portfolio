import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import type { PieceColor, PieceState, PieceType } from "../data/position";

/**
 * A transparent 3D layer that sits exactly on top of the 2D board.
 * When a piece is selected, a real 3D copy of it takes the place of the flat one,
 * lifts off its square, flies to the middle of the board and turns on a small plinth.
 * Drag to turn it. When it is deselected it flies back to its square.
 */

/* ---------- Piece shapes (turned profiles: [radius, height]) ---------- */

type Pt = [number, number];

const arc = (cx: number, cy: number, r: number, from: number, to: number, step = 12): Pt[] => {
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
    [0.3, 1.1],
    [0.22, 1.1],
    [0.22, 1.0],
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
    [0.2, 1.5],
    [0.001, 1.49],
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
    [0.001, 1.6],
  ],
  N: [...FOOT, [0.26, 0.3], [0.23, 0.45], [0.27, 0.54], [0.29, 0.6], [0.001, 0.6]],
};

/** Total height of each piece in model units. */
const HEIGHT: Record<PieceType, number> = { P: 0.95, R: 1.22, N: 1.4, B: 1.6, Q: 1.66, K: 2.0 };

/** How big the pieces get when they are shown (all pieces use the same scale, so sizes stay true). */
const SHOW_SCALE = 2.5;

/* ---------- Shared geometry and materials (built once) ---------- */

const lathes: Partial<Record<PieceType, THREE.LatheGeometry>> = {};
function getLathe(type: PieceType) {
  lathes[type] ??= new THREE.LatheGeometry(PROFILES[type].map(([r, y]) => new THREE.Vector2(r, y)), 96);
  return lathes[type]!;
}

let knightGeometry: THREE.ExtrudeGeometry | null = null;
function getKnightGeometry() {
  if (knightGeometry) return knightGeometry;

  const s = new THREE.Shape();
  s.moveTo(-0.26, 0);
  s.bezierCurveTo(-0.28, 0.25, -0.22, 0.55, -0.12, 0.8);
  s.lineTo(-0.1, 0.95);
  s.lineTo(-0.02, 0.86);
  s.lineTo(0.03, 0.97);
  s.lineTo(0.08, 0.84);
  s.bezierCurveTo(0.2, 0.8, 0.38, 0.7, 0.52, 0.56);
  s.bezierCurveTo(0.56, 0.52, 0.55, 0.45, 0.5, 0.43);
  s.bezierCurveTo(0.42, 0.43, 0.32, 0.5, 0.24, 0.5);
  s.bezierCurveTo(0.26, 0.35, 0.34, 0.2, 0.28, 0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 5,
    curveSegments: 28,
  });
  geo.translate(0, 0, -0.12);
  geo.scale(0.85, 0.85, 0.85);
  geo.computeVertexNormals();
  knightGeometry = geo;
  return geo;
}

const materials: Partial<Record<PieceColor, THREE.MeshPhysicalMaterial>> = {};
/** Satin white for white pieces, glossy graphite for black. */
function getMaterial(color: PieceColor) {
  materials[color] ??=
    color === "white"
      ? new THREE.MeshPhysicalMaterial({
          color: "#eceff3",
          roughness: 0.36,
          clearcoat: 0.6,
          clearcoatRoughness: 0.25,
        })
      : new THREE.MeshPhysicalMaterial({
          color: "#14171c",
          roughness: 0.22,
          metalness: 0.25,
          clearcoat: 1,
          clearcoatRoughness: 0.12,
        });
  return materials[color]!;
}

const DARK = new THREE.MeshStandardMaterial({ color: "#0b0705", roughness: 0.6 });

let shadowTexture: THREE.CanvasTexture | null = null;
function getShadowTexture() {
  if (shadowTexture) return shadowTexture;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(0,0,0,0.6)");
  grad.addColorStop(0.5, "rgba(0,0,0,0.3)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  shadowTexture = new THREE.CanvasTexture(c);
  return shadowTexture;
}

/** The piece model, standing on y = 0 and centred on x = z = 0. */
function PieceModel({ type, color }: { type: PieceType; color: PieceColor }) {
  const material = getMaterial(color);
  const crenels = Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2);
  const crownBeads = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);

  return (
    <>
      <mesh geometry={getLathe(type)} material={material} />

      {type === "R" &&
        crenels.map((a) => (
          <mesh
            key={a}
            position={[Math.cos(a) * 0.26, 1.16, Math.sin(a) * 0.26]}
            rotation={[0, -a, 0]}
            material={material}
          >
            <boxGeometry args={[0.09, 0.12, 0.15]} />
          </mesh>
        ))}

      {type === "B" && (
        <>
          <mesh position={[0, 1.53, 0]} material={material}>
            <sphereGeometry args={[0.065, 24, 24]} />
          </mesh>
          <mesh position={[0, 1.3, 0.12]} rotation={[0, 0, 0.75]} material={DARK}>
            <boxGeometry args={[0.3, 0.022, 0.2]} />
          </mesh>
        </>
      )}

      {type === "Q" && (
        <>
          {crownBeads.map((a) => (
            <mesh key={a} position={[Math.cos(a) * 0.28, 1.51, Math.sin(a) * 0.28]} material={material}>
              <sphereGeometry args={[0.05, 16, 16]} />
            </mesh>
          ))}
          <mesh position={[0, 1.57, 0]} material={material}>
            <sphereGeometry args={[0.09, 24, 24]} />
          </mesh>
        </>
      )}

      {type === "K" && (
        <>
          <mesh position={[0, 1.82, 0]} material={material}>
            <boxGeometry args={[0.08, 0.34, 0.08]} />
          </mesh>
          <mesh position={[0, 1.87, 0]} material={material}>
            <boxGeometry args={[0.26, 0.08, 0.08]} />
          </mesh>
        </>
      )}

      {type === "N" && (
        <group position={[0, 0.58, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh geometry={getKnightGeometry()} material={material} />
          {[-1, 1].map((side) => (
            <mesh key={side} position={[0.2, 0.6, side * 0.13]} material={DARK}>
              <sphereGeometry args={[0.022, 12, 12]} />
            </mesh>
          ))}
        </group>
      )}
    </>
  );
}

/* ---------- Animation ---------- */

type DragState = { yaw: number; pitch: number; active: boolean };
type Actor = { key: string; piece: PieceState; leaving: boolean };

const lerp = THREE.MathUtils.lerp;

type PieceActorProps = {
  actor: Actor;
  drag: React.MutableRefObject<DragState>;
  onShown: (id: string) => void;
  onGone: (actor: Actor) => void;
};

/** One piece travelling between its square and the showcase spot in the middle. */
function PieceActor({ actor, drag, onShown, onGone }: PieceActorProps) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { piece } = actor;
  const H = HEIGHT[piece.type];

  const root = useRef<THREE.Group>(null);
  const model = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const plinth = useRef<THREE.Group>(null);
  const progress = useRef(0);
  const idleSpin = useRef(0);
  const announced = useRef(false);
  const finished = useRef(false);

  // The flat piece's base point on the board, found by shooting a ray from the camera
  // through that spot and hitting the z = 0 plane. This lines the 3D piece up with the 2D one.
  const { start, unit } = useMemo(() => {
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld(true);
    camera.updateProjectionMatrix();

    const ndc = new THREE.Vector3((piece.file - 3.5) / 4, (piece.rank - 3.5 - 0.43) / 4, 0.5).unproject(camera);
    const dir = ndc.sub(camera.position).normalize();
    const point = camera.position.clone().addScaledVector(dir, -camera.position.z / dir.z);

    // World size of one board square at the middle of the scene
    const distance = camera.position.length();
    const square = (2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / 8;
    return { start: point, unit: square };
  }, [camera, piece.file, piece.rank]);

  const endY = -(H * SHOW_SCALE) / 2;
  // The flat white knight faces right and the black one faces left
  const baseYaw = piece.type === "N" ? (piece.color === "white" ? Math.PI / 2 : -Math.PI / 2) : 0;

  useFrame((state, delta) => {
    const r = root.current;
    const m = model.current;
    const s = spin.current;
    const pl = plinth.current;
    if (!r || !m || !s || !pl || finished.current) return;

    progress.current = THREE.MathUtils.damp(progress.current, actor.leaving ? 0 : 1, actor.leaving ? 6 : 4.2, delta);
    const p = progress.current;

    if (!announced.current && p > 0.03) {
      announced.current = true;
      onShown(piece.id);
    }
    if (actor.leaving && p < 0.01) {
      finished.current = true;
      onGone(actor);
      return;
    }

    const e = p * p * (3 - 2 * p);
    const t = state.clock.elapsedTime;

    // Fly from the square to the middle, with a little hop on the way
    r.position.set(
      lerp(start.x, 0, e),
      lerp(start.y, endY, e) + Math.sin(Math.PI * e) * 1.1,
      lerp(start.z, 0.5, e)
    );

    // Grow from the flat piece's proportions to the full model
    const sx = lerp(0.62 * unit, SHOW_SCALE, e);
    const sy = lerp(0.4 * unit, SHOW_SCALE, e);
    m.scale.set(sx, sy, sx);
    m.position.y = Math.sin(t * 1.5) * 0.04 * e;
    m.rotation.x = drag.current.pitch * e;

    // Spin once while arriving, then turn slowly. Dragging adds to the angle.
    if (!drag.current.active) idleSpin.current += delta * 0.4 * e;
    s.rotation.y = (1 - e) * (baseYaw - Math.PI * 2) + idleSpin.current + drag.current.yaw;

    pl.scale.setScalar(Math.max(e, 0.001));
  });

  return (
    <group ref={root} position={[start.x, start.y, start.z]}>
      {/* Plinth */}
      <group ref={plinth} scale={0.001}>
        <mesh position={[0, -0.07, 0]}>
          <cylinderGeometry args={[1.7, 1.8, 0.14, 64]} />
          <meshPhysicalMaterial color="#12151a" roughness={0.4} metalness={0.7} clearcoat={0.5} clearcoatRoughness={0.3} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
          <torusGeometry args={[1.7, 0.02, 12, 96]} />
          <meshBasicMaterial color="#6bf2b1" toneMapped={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
          <circleGeometry args={[1.6, 48]} />
          <meshBasicMaterial map={getShadowTexture()} transparent depthWrite={false} />
        </mesh>
      </group>

      <group ref={model} scale={0.001}>
        <group ref={spin}>
          <PieceModel type={piece.type} color={piece.color} />
        </group>
      </group>
    </group>
  );
}

/** Drag on the canvas to turn the piece. */
function DragControls({ drag }: { drag: React.MutableRefObject<DragState> }) {
  const gl = useThree((s) => s.gl);

  useEffect(() => {
    const el = gl.domElement;
    let down = false;
    let lastX = 0;
    let lastY = 0;

    const onDown = (e: PointerEvent) => {
      down = true;
      drag.current.active = true;
      lastX = e.clientX;
      lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      drag.current.yaw += (e.clientX - lastX) * 0.012;
      drag.current.pitch = THREE.MathUtils.clamp(drag.current.pitch + (e.clientY - lastY) * 0.006, -0.35, 0.35);
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      down = false;
      drag.current.active = false;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      el.style.cursor = "";
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, [gl, drag]);

  return null;
}

/* ---------- The layer ---------- */

type PieceStageProps = {
  pieces: PieceState[];
  selected: PieceState | null;
  /** A click on the board while a piece is showing: the piece under the pointer, or null */
  onPick: (id: string | null) => void;
  /** Tells the board when to hide or show the flat version of a piece */
  onAway: (id: string, away: boolean) => void;
};

export default function PieceStage({ pieces, selected, onPick, onAway }: PieceStageProps) {
  const drag = useRef<DragState>({ yaw: 0, pitch: 0, active: false });
  const dom = useRef<HTMLCanvasElement | null>(null);
  const [actors, setActors] = useState<Actor[]>([]);

  // Bring the selected piece in, send everything else back to its square.
  useEffect(() => {
    drag.current.yaw = 0;
    drag.current.pitch = 0;
    setActors((prev) => {
      const next = prev.map((a) => ({ ...a, leaving: a.piece.id !== selected?.id }));
      if (selected && !next.some((a) => a.piece.id === selected.id)) {
        next.push({ key: `${selected.id}-${performance.now()}`, piece: selected, leaving: false });
      }
      return next;
    });
  }, [selected]);

  const handleShown = useCallback((id: string) => onAway(id, true), [onAway]);
  const handleGone = useCallback(
    (actor: Actor) => {
      onAway(actor.piece.id, false);
      setActors((prev) => prev.filter((a) => a.key !== actor.key));
    },
    [onAway]
  );

  return (
    <div className="stage-layer">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 4, 13.2], fov: 30, near: 1, far: 60 }}
        gl={{ alpha: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
        style={{ pointerEvents: selected ? "auto" : "none", cursor: selected ? "grab" : "default" }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 0.9;
          dom.current = gl.domElement;
        }}
        onPointerMissed={(e) => {
          const el = dom.current;
          if (!el || !selected) return;
          // Which square was clicked? If it holds a piece, show that one; otherwise put the piece back.
          const rect = el.getBoundingClientRect();
          const file = Math.floor(((e.clientX - rect.left) / rect.width) * 8);
          const rank = 7 - Math.floor(((e.clientY - rect.top) / rect.height) * 8);
          onPick(pieces.find((p) => p.file === file && p.rank === rank)?.id ?? null);
        }}
      >
        {/* Lighting: change the intensity values if it looks too bright or too dark. */}
        <ambientLight intensity={0.06} />
        <spotLight position={[-3, 6, 8]} angle={0.6} penumbra={1} intensity={80} color="#f2f6ff" />

        <Environment resolution={256} environmentIntensity={0.6} frames={1}>
          <Lightformer form="rect" intensity={2.2} color="#f4f8ff" position={[0, 9, 3]} scale={[14, 8, 1]} onUpdate={(self) => self.lookAt(0, 0, 0)} />
          <Lightformer form="rect" intensity={0.9} color="#cfe0ec" position={[-9, 3, 2]} scale={[3, 6, 1]} onUpdate={(self) => self.lookAt(0, 0, 0)} />
          <Lightformer form="rect" intensity={0.8} color="#8aa3c8" position={[9, 4, -6]} scale={[3, 6, 1]} onUpdate={(self) => self.lookAt(0, 0, 0)} />
          <Lightformer form="rect" intensity={0.5} color="#ffffff" position={[0, 2, 10]} scale={[10, 3, 1]} onUpdate={(self) => self.lookAt(0, 0, 0)} />
        </Environment>

        {actors.map((a) => (
          <PieceActor key={a.key} actor={a} drag={drag} onShown={handleShown} onGone={handleGone} />
        ))}

        <DragControls drag={drag} />
      </Canvas>
    </div>
  );
}