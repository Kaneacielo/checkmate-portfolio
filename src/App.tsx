import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import ChessBoard from "./components/ChessBoard";
import DetailsPanel from "./components/DetailsPanel";
import { CHAPTERS, PIECES } from "./data/story";
import "./App.css";

// The 3D code downloads in the background, so the first click is quick.
const loadStage = () => import("./components/PieceStage");
const PieceStage = lazy(loadStage);

/** Which side of the page the board is on. Change to "left" to swap the two sides. */
const BOARD_SIDE: "left" | "right" = "right";

function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [stageOn, setStageOn] = useState(false);
  /** Pieces whose flat version is hidden because the 3D one is out */
  const [awayIds, setAwayIds] = useState<string[]>([]);

  const selectedPiece = useMemo(() => PIECES.find((p) => p.id === selectedId) ?? null, [selectedId]);

  const select = useCallback((id: string) => {
    setStageOn(true);
    setSelectedId(id);
    setReadIds((r) => (r.includes(id) ? r : [...r, id]));
  }, []);

  const close = useCallback(() => setSelectedId(null), []);

  // Clicking the board while a piece is out: another piece switches to it, the same piece or an empty square puts it back.
  const pick = useCallback(
    (id: string | null) => {
      if (id && id !== selectedId) select(id);
      else close();
    },
    [selectedId, select, close]
  );

  const setAway = useCallback((id: string, away: boolean) => {
    setAwayIds((cur) => (away ? (cur.includes(id) ? cur : [...cur, id]) : cur.filter((x) => x !== id)));
  }, []);

  // Story progress
  const nextUnread = CHAPTERS.find((c) => !readIds.includes(c.id)) ?? null;
  const reached = Math.max(0, ...readIds.map((id) => CHAPTERS.findIndex((c) => c.id === id) + 1));

  // Esc puts the piece back. Left and right arrows turn the pages.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedId(null);
      if (!selectedId) return;
      const i = CHAPTERS.findIndex((c) => c.id === selectedId);
      if (e.key === "ArrowRight" && i < CHAPTERS.length - 1) select(CHAPTERS[i + 1].id);
      if (e.key === "ArrowLeft" && i > 0) select(CHAPTERS[i - 1].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, select]);

  useEffect(() => {
    const t = window.setTimeout(() => void loadStage(), 1200);
    return () => window.clearTimeout(t);
  }, []);

  const begin = () => select((nextUnread ?? CHAPTERS[0]).id);
  const beginLabel = readIds.length === 0 ? "Begin the story" : nextUnread ? "Continue the story" : "Read it again";

  return (
    <div className={`page board-${BOARD_SIDE}`}>
      <header className="topbar">
        <div className="brand">
          Checkmate<span>.</span>
        </div>
        <div className="byline">The game of Kane Paul Acielo</div>
      </header>

      <main className="layout">
        <DetailsPanel selectedId={selectedId} readIds={readIds} onSelect={select} onClose={close} />

        <section className="board-side" aria-label="Chessboard">
          <div className="board-wrap">
            <ChessBoard
              pieces={PIECES}
              selectedId={selectedId}
              onSelect={select}
              focused={selectedId !== null}
              awayIds={awayIds}
              readIds={readIds}
              nextId={nextUnread?.id ?? null}
              reached={reached}
              overlay={
                stageOn ? (
                  <Suspense fallback={null}>
                    <PieceStage pieces={PIECES} selected={selectedPiece} onPick={pick} onAway={setAway} />
                  </Suspense>
                ) : null
              }
            />

            <div className="board-actions">
              <p className="caption">
                {selectedId
                  ? "Drag to turn it. Click the board to put it back."
                  : `Every piece is a chapter. Follow the trail from 1 to ${CHAPTERS.length}.`}
              </p>
              {!selectedId && (
                <button type="button" className="begin" onClick={begin}>
                  {beginLabel}
                </button>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>Batangas, Philippines</span>
        <span>Est. 2026</span>
      </footer>
    </div>
  );
}

export default App;
