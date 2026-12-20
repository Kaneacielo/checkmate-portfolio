import type { CSSProperties } from "react";
import EntryCard from "./EntryCard";
import { CHAPTERS, GLYPHS } from "../data/story";

type DetailsPanelProps = {
  selectedId: string | null;
  readIds: string[];
  onSelect: (id: string) => void;
  onClose: () => void;
};

const STATS = [
  { value: "2022 to 2026", label: "BS Information Technology" },
  { value: "Feb to May 2026", label: "Hardware and support intern" },
  { value: "2", label: "Projects built" },
];

const SKILLS = ["IT support", "Networking", "Excel", "Power BI", "SQL basics", "React.js", "Figma", "Canva"];

/** Chapters grouped by act, in reading order. */
const ACTS = CHAPTERS.reduce<{ act: string; items: { chapter: (typeof CHAPTERS)[number]; n: number }[] }[]>(
  (groups, chapter, i) => {
    const last = groups[groups.length - 1];
    if (last && last.act === chapter.act) last.items.push({ chapter, n: i + 1 });
    else groups.push({ act: chapter.act, items: [{ chapter, n: i + 1 }] });
    return groups;
  },
  []
);

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The left side. The name always stays in place.
 * With nothing selected it shows the landing details; after a piece is clicked it shows that chapter.
 * Only the area under the name scrolls; the page and the board never do.
 */
export default function DetailsPanel({ selectedId, readIds, onSelect, onClose }: DetailsPanelProps) {
  const index = selectedId ? CHAPTERS.findIndex((c) => c.id === selectedId) : -1;
  const chapter = index >= 0 ? CHAPTERS[index] : null;
  const prev = index > 0 ? CHAPTERS[index - 1] : null;
  const next = index >= 0 && index < CHAPTERS.length - 1 ? CHAPTERS[index + 1] : null;

  return (
    <div className="details">
      <h1 className="name">
        Kane Paul <em>Acielo</em>
      </h1>

      {chapter ? (
        // The key makes the scroller start at the top for every new chapter
        <div className="scroller" key={chapter.id}>
          <EntryCard
            chapter={chapter}
            index={index}
            total={CHAPTERS.length}
            prevLabel={prev?.nav}
            nextLabel={next?.nav}
            onPrev={prev ? () => onSelect(prev.id) : undefined}
            onNext={next ? () => onSelect(next.id) : undefined}
            onRestart={() => onSelect(CHAPTERS[0].id)}
            onClose={onClose}
          />
        </div>
      ) : (
        <div className="scroller landing" key="landing">
          <p className="lead">
            IT graduate from Lipa City, Batangas. Hands-on IT support and networking, with a growing focus on data
            and the web.
          </p>

          <p className="status">
            <span className="status-dot" aria-hidden />
            Open to IT support, networking and business analytics roles
          </p>

          <dl className="stats">
            {STATS.map((s) => (
              <div key={s.label}>
                <dt>{s.value}</dt>
                <dd>{s.label}</dd>
              </div>
            ))}
          </dl>

          <div className="skill-row" aria-label="Skills">
            {SKILLS.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>

          <section className="toc" aria-labelledby="toc-title">
            <div className="toc-head">
              <h2 id="toc-title">The story</h2>
              <span>
                {readIds.length} of {CHAPTERS.length} read
              </span>
            </div>
            <p className="toc-hint">Click a piece on the board, or start from any chapter below.</p>

            {ACTS.map((group) => (
              <div className="toc-act" key={group.act}>
                <h3>{group.act}</h3>
                <ol>
                  {group.items.map(({ chapter: c, n }) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        className={`toc-item ${readIds.includes(c.id) ? "is-read" : ""}`}
                        style={{ "--i": n } as CSSProperties}
                        onClick={() => onSelect(c.id)}
                      >
                        <span className="toc-n">{pad(n)}</span>
                        <span className="toc-title">{c.title}</span>
                        <span className="toc-nav">{c.nav}</span>
                        <span className="toc-glyph" aria-hidden>
                          {GLYPHS[c.color][c.type]}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
