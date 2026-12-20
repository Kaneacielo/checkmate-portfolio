import { useState } from "react";
import { GLYPHS, PIECE_NAMES, type Chapter, type ChapterImage } from "../data/story";

/** One picture. If the file is not there yet, a placeholder tells you where to put it. */
function Shot({ image, hero }: { image: ChapterImage; hero: boolean }) {
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");

  return (
    <figure className={`shot ${hero ? "is-hero" : ""} is-${state}`}>
      <div className="shot-frame">
        {state === "missing" ? (
          <div className="shot-missing">
            <span>Add your image</span>
            <code>public{image.src}</code>
          </div>
        ) : (
          <img
            src={image.src}
            alt={image.alt}
            loading="lazy"
            onLoad={() => setState("ok")}
            onError={() => setState("missing")}
          />
        )}
      </div>
      {image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>
  );
}

type EntryCardProps = {
  chapter: Chapter;
  /** Position in the story, starting at 0 */
  index: number;
  total: number;
  prevLabel?: string;
  nextLabel?: string;
  onPrev?: () => void;
  onNext?: () => void;
  /** Shown on the last chapter */
  onRestart?: () => void;
  onClose: () => void;
};

export default function EntryCard({
  chapter,
  index,
  total,
  prevLabel,
  nextLabel,
  onPrev,
  onNext,
  onRestart,
  onClose,
}: EntryCardProps) {
  return (
    <article className="card">
      <div className="card-head">
        <span className="card-glyph" aria-hidden>
          {GLYPHS[chapter.color][chapter.type]}
        </span>
        <div>
          <div className="card-piece">
            The {chapter.color} {PIECE_NAMES[chapter.type]}
          </div>
          <div className="card-act">
            Chapter {String(index + 1).padStart(2, "0")} of {String(total).padStart(2, "0")}, {chapter.act}
          </div>
        </div>
      </div>

      <h2 className="card-title">{chapter.title}</h2>
      {chapter.meta && <p className="card-meta">{chapter.meta}</p>}
      <p className="card-story">{chapter.story}</p>

      {chapter.images && chapter.images.length > 0 && (
        <div className="shots">
          {chapter.images.map((img, i) => (
            <Shot key={img.src} image={img} hero={i === 0} />
          ))}
        </div>
      )}

      {chapter.groups && (
        <div className="groups">
          {chapter.groups.map((g) => (
            <div className="group" key={g.label}>
              <h3>{g.label}</h3>
              <ul>
                {g.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {chapter.bullets && (
        <ul className="facts">
          {chapter.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      )}

      {chapter.tags && (
        <div className="tags">
          {chapter.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      )}

      {chapter.hint && <p className="card-hint">{chapter.hint}</p>}

      {chapter.links && (
        <div className="links">
          {chapter.links.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noreferrer">
              {l.label}
            </a>
          ))}
        </div>
      )}

      <div className="nav-row">
        {onPrev && (
          <button type="button" className="prev" onClick={onPrev}>
            Back{prevLabel ? `: ${prevLabel}` : ""}
          </button>
        )}
        {onNext && (
          <button type="button" className="next" onClick={onNext}>
            Next chapter{nextLabel ? `: ${nextLabel}` : ""}
          </button>
        )}
        {!onNext && onRestart && (
          <button type="button" className="next" onClick={onRestart}>
            Read the story again
          </button>
        )}
      </div>

      <button type="button" className="card-close" onClick={onClose} aria-label="Close details">
        ×
      </button>
    </article>
  );
}
