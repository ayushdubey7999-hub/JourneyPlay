"use client";

import type { OttContent } from "@/lib/ott-data";

type ContinueWatchingItem = OttContent & {
  progressSeconds: number;
  resumeLabel: string;
  remainingLabel: string;
  progressPercent: number;
  isCurrent: boolean;
};

type ContinueWatchingRowProps = {
  items: ContinueWatchingItem[];
  onResume: (contentId: string) => void;
};

export function ContinueWatchingRow({ items, onResume }: ContinueWatchingRowProps) {
  return (
    <section className="section stack">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow accent">Continue Watching</span>
          <h2 className="section-title">Pick up exactly where you stopped</h2>
        </div>
        <p className="section-note">Horizontal shelf layout keeps the resume action fast for travelers.</p>
      </div>

      <div className="shelf-row">
        {items.map((item) => (
          <article key={item.id} className={`shelf-card ${item.isCurrent ? "current" : ""}`}>
            <div className="shelf-card-top">
              <span className="pill strong">{item.language}</span>
              <span className="muted">{item.category}</span>
            </div>
            <h3>{item.title}</h3>
            <p className="muted">{item.description}</p>
            <div className="progress neon">
              <span style={{ width: `${item.progressPercent}%` }} />
            </div>
            <div className="resume-meta">
              <span>{item.resumeLabel}</span>
              <span>{item.remainingLabel} left</span>
            </div>
            <button type="button" className="button secondary full-width" onClick={() => onResume(item.id)}>
              Resume
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
