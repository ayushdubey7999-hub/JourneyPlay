"use client";

import type { OttContent } from "@/lib/ott-data";

type TrendingSection = {
  title: string;
  label: string;
  items: OttContent[];
};

type TrendingTravelContentProps = {
  sections: TrendingSection[];
  onPlay: (contentId: string) => void;
};

export function TrendingTravelContent({ sections, onPlay }: TrendingTravelContentProps) {
  return (
    <section className="section stack">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow accent">Trending During Travel</span>
          <h2 className="section-title">Popular watches by time and language</h2>
        </div>
        <p className="section-note">These shelves highlight what fits the travel window right now.</p>
      </div>

      <div className="stack">
        {sections.map((section) => (
          <article key={section.title} className="panel group-panel">
            <div className="section-heading compact">
              <div>
                <span className="pill strong">{section.label}</span>
                <h3>{section.title}</h3>
              </div>
            </div>
            <div className="shelf-row slim">
              {section.items.map((item) => (
                <button key={item.id} type="button" className="content-card trending-card" onClick={() => onPlay(item.id)}>
                  <div className="card-topline">
                    <span className="pill">{item.durationMinutes}m</span>
                    <span className="muted">{item.language}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p className="muted">{item.description}</p>
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
