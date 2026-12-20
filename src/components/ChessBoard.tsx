import type { CSSProperties, ReactNode } from "react";
import PieceArt, { PieceDefs } from "./PieceArt";
import { FILES, type PieceState } from "../data/position";
import { PIECE_NAMES } from "../data/story";

type ChessBoardProps = {
  pieces: PieceState[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** A piece is out, so dim the board */
  focused?: boolean;
  /** Pieces whose flat version should be hidden (their 3D copy is showing) */
  awayIds?: string[];
  /** The 3D layer, drawn over the board */
  overlay?: ReactNode;
  /** Chapters that have been read */
  readIds?: string[];
  /** The next unread chapter, which pulses to say "read me next" */
  nextId?: string | null;
  /** The highest chapter number read so far: the trail lights up to here */
  reached?: number;
};

/** The curved trail that joins the chapters in reading order. */
function Trail({ pieces, reached }: { pieces: PieceState[]; reached: number }) {
  const ordered = [...pieces].sort((a, b) => a.chapter - b.chapter);
  const point = (p: PieceState) => ({ x: p.file + 0.5, y: 7 - p.rank + 0.5 });

  const segments = ordered.slice(1).map((b, i) => {
    const A = point(ordered[i]);
    const B = point(b);
    const dx = B.x - A.x;
    const dy = B.y - A.y;
    const len = Math.hypot(dx, dy) || 1;
    // Bend each leg a little, alternating sides, so the trail reads as a path rather than a ruler line
    const bend = (i % 2 === 0 ? 1 : -1) * len * 0.18;
    const cx = (A.x + B.x) / 2 - (dy / len) * bend;
    const cy = (A.y + B.y) / 2 + (dx / len) * bend;
    return { key: b.id, read: b.chapter <= reached, d: `M${A.x} ${A.y}Q${cx} ${cy} ${B.x} ${B.y}` };
  });

  return (
    <svg className="trail" viewBox="0 0 8 8" preserveAspectRatio="none" aria-hidden focusable="false">
      {segments.map((s) => (
        <path key={`dots-${s.key}`} d={s.d} pathLength={1} className="trail-dots" />
      ))}
      {segments.map((s) => (
        <path key={`line-${s.key}`} d={s.d} pathLength={1} className={`trail-line ${s.read ? "is-read" : ""}`} />
      ))}
    </svg>
  );
}

export default function ChessBoard({
  pieces,
  selectedId,
  onSelect,
  focused = false,
  awayIds = [],
  overlay = null,
  readIds = [],
  nextId = null,
  reached = 0,
}: ChessBoardProps) {
  const selected = pieces.find((p) => p.id === selectedId) ?? null;

  const squares = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const rank = 7 - row;
      const light = (col + rank) % 2 === 1;
      const isSelected = selected !== null && selected.file === col && selected.rank === rank;

      squares.push(
        <div
          key={`${col}-${rank}`}
          className={`square ${light ? "light" : "dark"} ${isSelected ? "is-selected" : ""}`}
        >
          {col === 0 && <span className="coord coord-rank">{rank + 1}</span>}
          {row === 7 && <span className="coord coord-file">{FILES[col]}</span>}
        </div>
      );
    }
  }

  return (
    <div className="board-frame">
      <PieceDefs />
      <div className={`board ${focused ? "is-focused" : ""}`}>
        <div className="squares">{squares}</div>

        <Trail pieces={pieces} reached={reached} />

        <div className="pieces">
          {pieces.map((p) => {
            const style = {
              left: `${p.file * 12.5}%`,
              top: `${(7 - p.rank) * 12.5}%`,
              "--i": p.order,
            } as CSSProperties;
            const className = [
              "piece",
              p.color,
              "is-playable",
              p.id === selectedId ? "is-selected" : "",
              p.id === nextId ? "is-next" : "",
              readIds.includes(p.id) ? "is-read" : "",
              awayIds.includes(p.id) ? "is-away" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <button
                key={p.id}
                type="button"
                className={className}
                style={style}
                onClick={() => onSelect(p.id)}
                aria-label={`Chapter ${p.chapter}: ${p.label}. ${p.color} ${PIECE_NAMES[p.type]} on ${FILES[p.file]}${p.rank + 1}`}
                aria-pressed={p.id === selectedId}
              >
                <span className="lift">
                  <span className="drop">
                    <PieceArt type={p.type} color={p.color} />
                  </span>
                </span>
                <span className="badge" aria-hidden>
                  {p.chapter}
                </span>
              </button>
            );
          })}
        </div>

        <div className="board-dim" />
        {overlay}
      </div>
    </div>
  );
}
